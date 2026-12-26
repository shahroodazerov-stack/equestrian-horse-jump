// The sound of one whole ride, through the engine of the game, as a file.
//
//   node tools/sound/round.mjs OUT.mp3 '{"site":1,"course":0,"seed":1,"rubs":1,"rails":1}'
//
// The page below runs the ride, collects every hit on its tick, and lets
// ArenaAudio play it on an OfflineAudioContext. Nothing is copied from the engine.
// Beside OUT.mp3 it writes OUT.txt, one line per sound with time, take, level,
// place and bus, between the moments of the ride, and OUT.wav with --wav.
// More to set: "wetness" 0 to 1, "packs":false for the computed sounds alone,
// "solo":"ground" for one bus or "voice" for the commentators, "bare":true without the open air, "rain" 0 to 1, "from" and "to" in seconds for a part of the ride,
// "end":{"lead":true,"home":true} for what the game adds to the applause,
// "open":true for a landscape without its woods, lanes and walls.
// "voices":true lets the commentators speak, as far as public/sound/voice has them.
// "build":3 for the feet and the breath of another horse, 0 to 5, see web/sound/tread.ts.
// "home":7 for a lesson at home, the last one here.
// "hand":"good", "idle" or "rush" for a ride of today's riding, "saddle":true for the
// mix from the saddle, "stand":true for that of somebody who watches, "behind" for the listener in metres, "round":8 for the ninth of the class
// whatever happens in it, "trace":"xc" for a ride in tests/traces, "file":"a.json"
// for any stored ride.
// A server on port 5181 is used if one runs. To render several at once, start it
// first: npx vite --port 5181
import {execFileSync,spawn} from 'node:child_process'
import {writeFileSync,rmSync} from 'node:fs'
import {chromium} from 'playwright'
const [out,json='{}',...flags]=process.argv.slice(2),o={behind:6.1,wetness:0,packs:true,solo:'',from:0,to:1e9,...JSON.parse(json)},port=o.port??5181
const ride=JSON.parse(execFileSync('npx',['--no-install','tsx','tools/sound/ride.ts',json],{encoding:'utf8',maxBuffer:1e9,stdio:['ignore','pipe','inherit']}))
const up=()=>fetch(`http://localhost:${port}/`).then(()=>true,()=>false)
let server
if(!await up()){
 server=spawn('npx',['--no-install','vite','--port',String(port),'--strictPort'],{stdio:'ignore',detached:true})
 for(let i=0;i<60&&!await up();i++)await new Promise(ok=>setTimeout(ok,250))
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/opt/pw-browsers/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(String(e)))
 // An empty page on the same origin: the game itself stays asleep.
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
 await page.goto(`http://localhost:${port}/blank`)
 const {wav,text}=await page.evaluate(render,{...ride,o})
 const file=out.replace(/\.\w+$/,'')
 writeFileSync(file+'.txt',text)
 writeFileSync(file+'.wav',Buffer.from(wav,'base64'))
 execFileSync('ffmpeg',['-v','error','-y','-i',file+'.wav','-b:a','192k',file+'.mp3'])
 if(!flags.includes('--wav'))rmSync(file+'.wav')
 console.log(text.split('\n').slice(0,3).join('\n'))
}finally{
 await browser.close()
 if(server)try{process.kill(-server.pid)}catch{}
}

async function render({ride,site,course,o}){
 const [{ArenaAudio},{Run},{Reader},{empty},{defaults},{coursesAt,visit,stops},{coreFile},{dry},{placeOf}]=await Promise.all(['web/audio','web/run','web/show/moments','web/sim','web/controls','content/circuit','web/riding-core','web/light/conditions','web/sound/place'].map(f=>import(`/${f}.ts`)))
 const {intro,schooling,ring,xc}=await import('/content/courses.ts')
 let c=site<0?ride.c.g?ride.c:[intro,schooling,xc,...ring].find(x=>x.id===ride.c):visit(coursesAt(site)[course],site,0,stops[site].sand)
 // A stored ride does not say where it was ridden. With "site" it goes back to that ring.
 if(site<0&&!c.circuit&&o.site!==undefined)c={...c,circuit:{site:o.site,mount:0,sand:stops[o.site].sand}}
 const wasm=new WebAssembly.Module(await (await fetch('/'+coreFile(ride.version))).arrayBuffer())
 await (await import('/web/physics/module.ts')).loadWorld()
 ride.c=c
 if(o.rain)c.conditions={...dry,rain:o.rain,cloud:1,wet:.5}
 const run=new Run(wasm,c,ride.horse,ride.help,ride.fatigue,ride.start,ride),s=run.s,audio=new ArenaAudio(),reader=new Reader(c)
 audio.impacts.wetness=o.wetness
 // The follow camera: behind and above him, a little late in the turns.
 const states=[],signals=[],moments=[];let yaw=s[3]
 while(!run.finished&&s[0]<Math.min(ride.ticks,o.to*120)){
  yaw+=Math.atan2(Math.sin(s[3]-yaw),Math.cos(s[3]-yaw))*.035
  audio.impacts.listen({u:s[1]-o.behind*Math.sin(yaw),v:s[2]-o.behind*Math.cos(yaw),rightX:Math.cos(yaw),rightV:-Math.sin(yaw)})
  run.step(empty(),e=>{
   audio.impacts.event(e,c,s);reader.event(e,s)
   if([2,3,9,11,12,17].includes(e.type))signals.push({e:{...e},s:s.slice()})
  })
  reader.step(s);audio.impacts.step(c,s,run.rails)
  if(s[0]%12===0)states.push(s.slice())
 }
 const kept=list=>list.filter(x=>x.tick>=o.from*120),time=x=>x.tick/120-o.from
 const seconds=s[0]/120-o.from+(run.finished?17:1),rate=44100,a=new OfflineAudioContext(2,Math.ceil(seconds*rate),rate),lines=[]
 const note=(at,...cells)=>lines.push([at,cells.join('  ')])
 audio.heard=h=>note(h.at,h.sound.padEnd(14),(h.db.toFixed(1)+' dB').padStart(9),('pan '+h.pan.toFixed(2)).padStart(10),h.bus.padEnd(7),'rate '+h.rate.toFixed(2))
 if(!o.packs)audio.packs.load=()=>Promise.resolve()
 await audio.build(a)
 if(o.bare){audio.amb.disconnect();audio.nature.ride=()=>{}}
 audio.set(o.solo?{...defaults,...Object.fromEntries(['horse','ground','space','bell','cue'].map(k=>[k+'Mix',k===o.solo?1:0])),voiceMix:o.solo==='voice'?defaults.voiceMix:0}:defaults)
 if(c.land&&!o.open)audio.places=(await import('/web/nature/rooms.ts')).roomsOf
 audio.enter(c);if(o.build!==undefined){const {treadOf}=await import('/web/sound/tread.ts'),{lungsOf}=await import('/web/sound/lungs.ts');audio.tread=()=>treadOf(o.build,'');audio.whose=()=>lungsOf(o.build,'')}audio.from(o.saddle?'saddle':o.stand?'stand':'mounted')
 const hits=kept(audio.impacts.hits),answers=kept(audio.impacts.answers.list)
 audio.takes.start(signals.find(x=>x.e.type===2)?.e.tick??0)
 audio.schedule(hits,()=>hits.map(time))
 audio.respond(answers,()=>answers.map(time))
 // What follows the clock instead of a tick: beds ten times a second, and the bell.
 const jobs=new Map(),at=(t,f)=>{if(t>=seconds-.1)return;const frame=Math.ceil(t*rate/128);if(!jobs.has(frame))jobs.set(frame,[]);jobs.get(frame).push(f)}
 for(const x of states)if(x[0]>=o.from*120)at(x[0]/120-o.from,()=>audio.loop(false,x,false,c))
 for(const x of signals)if(x.e.tick>=o.from*120)at(time(x.e),()=>{if([2,9].includes(x.e.type)&&!placeOf(c).alone)note(a.currentTime,'bell'.padEnd(14));audio.leap(x.e,x.s);if(x.e.type!==3&&x.e.type!==12)audio.signal(x.e,c,x.s);if(o.end&&![2,3,12].includes(x.e.type))audio.farewell({clean:x.e.type===9&&!x.s[27],faults:x.s[27],out:x.e.type!==9,...o.end})})
 if(o.voices){
  const [{Shelf},{comment},{en},{fromSingle}]=await Promise.all(['web/show/voice/shelf','web/show/commentary','web/show/lines/en','web/show/from-single'].map(f=>import('/'+f+'.ts')))
  const shelf=new Shelf('/sound/voice/');await shelf.open()
  const said=comment({...en,spoken:shelf.spoken},c,fromSingle(c,ride.horse,{name:'Robin Hale',team:'CAN',horse:'Thalia'},[],'only'),o.seed??1,reader.moments,undefined,9,8).said
  for(const x of said){
   const t=x.at/120-o.from,clips=shelf.find(x.voice,x.pieces??[x.text]);if(t<0)continue
   note(t,(x.voice==='caller'?'CALLER ':'EXPERT ')+x.text+(clips?'':'  (caption only)'))
   if(!clips)continue
   for(const c of clips){const node=a.createBufferSource();node.buffer=await shelf.read(c.clip);node.connect(audio.voice);node.start(t+c.at);if(x.cut)node.stop(x.until/120-o.from+.09)}
   const last=clips.at(-1);at(t,()=>audio.under(last.at+last.clip.seconds,5))
  }
 }
 for(const [frame,list] of jobs)a.suspend(frame*128/rate).then(()=>{for(const f of list)f();a.resume()})
 const sound=await a.startRendering()
 // Everything that was counted, and what the ride says happened.
 const later=['look','spook','chip','long','runout','stumble','slip','stirrup','found','unseated','fall','buck']
 for(const m of kept(reader.moments))if(!['approach','clock','home','judged'].includes(m.kind))note(time(m)-1e-6,`-- ${m.kind}${m.gate?' '+m.gate:''}${m.kind==='rub'||m.kind==='knock'?' '+(m.value*100).toFixed(1)+' cm deep, '+(c.g[m.gate].l>.01?'oxer':'vertical'):later.includes(m.kind)?' '+m.value.toFixed(2)+(m.side?m.side<0?' left':' right':''):''}`)
 lines.sort((x,y)=>x[0]-y[0])
 const n=sound.length,l=sound.getChannelData(0),r=sound.getChannelData(1),pcm=new DataView(new ArrayBuffer(44+n*4))
 let peak=0;for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
 const head=[0x52494646,36+n*4,0x57415645,0x666d7420,16,0x00020001,rate,rate*4,0x00100004,0x64617461,n*4]
 head.forEach((v,i)=>pcm.setUint32(i*4,v,![0,2,3,9].includes(i)))
 for(let i=0;i<n;i++){const q=v=>Math.round(Math.max(-1,Math.min(1,v))*32767);pcm.setInt16(44+i*4,q(l[i]),true);pcm.setInt16(46+i*4,q(r[i]),true)}
 const url=await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(new Blob([pcm]))})
 const count=k=>lines.filter(x=>x[1].startsWith(k)).length
 return {wav:url.slice(url.indexOf(',')+1),text:`${c.name}, ${ride.horse}, ${(s[0]/120).toFixed(1)} s, ${ride.result?.score??0} faults, wetness ${o.wetness}
${hits.length} hits, ${answers.length} answers of the stand, ${lines.length-count('--')} sounds, peak ${(20*Math.log10(peak)).toFixed(1)} dBFS
Levels are the loudest 50 ms of each sound, K-weighted, before the bus. Times in seconds${o.from?', from '+o.from+' s of the ride':' of the ride'}.

`+lines.map(([t,x])=>t.toFixed(3).padStart(8)+'  '+x).join('\n')+'\n'}
}
