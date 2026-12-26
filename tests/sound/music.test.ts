// The music: the numbers of the player are those of the score, the files are as long as
// they say and together small enough, a shortened prize-giving still ends on its last
// chord, and never do two pieces sound, or one that nobody has asked for.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {arrival,circle,close,closes,closing,hymn,lap,level,opening,prize,round,rounds,hands,lands,start,whole,type Name} from '../../web/music/pieces'
import {Programme} from '../../web/music/programme'
import {brief,full,lapping,lasts,still} from '../../web/show/honour/cuts'
import {lasts as rideIn} from '../../web/show/ride-in'

// --- The files. An mp3 is a row of frames of 1152 samples each.
const at='public/sound/music/',names=Object.keys(level) as Name[]
const seconds=(b:Buffer)=>{
 let i=b.toString('latin1',0,3)==='ID3'?10+((b[6]&127)<<21|(b[7]&127)<<14|(b[8]&127)<<7|b[9]&127):0,n=0,hz=0
 for(;i+4<b.length&&b[i]===255&&(b[i+1]&0xfe)===0xfa;n++){
  const rate=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320][b[i+2]>>4];hz=[44100,48000,32000][b[i+2]>>2&3];i+=Math.floor(144000*rate/hz)+(b[i+2]>>1&1)
 }
 return n*1152/hz
}
assert.deepEqual(readdirSync(at).sort(),names.map(n=>n+'.mp3').sort())
const long={menu:circle.long+2*circle.margin,opening:7.6,'opening-small':7.6,prize:whole,hymn:hymn[0].long,lap:round.long,arrival:arrival()[0].long,sting:1.5} as Record<Name,number>
let bytes=0
for(const n of names){
 bytes+=statSync(at+n+'.mp3').size;const s=seconds(readFileSync(at+n+'.mp3'))
 // The coder adds up to three frames of its own.
 assert.ok(s>=long[n]-.001&&s<long[n]+.11,`${n} is ${s.toFixed(3)} s and not ${long[n]}`)
}
assert.ok(bytes<5.5e6,`${bytes} bytes of music`)
for(const hz of [44100,48000])for(const t of [circle.long,circle.margin])assert.ok(Math.abs(t*hz-Math.round(t*hz))<1e-6,'The circle does not close on a sample')
assert.ok(circle.long>=100&&circle.long<=140&&circle.starts.every((t,i,a)=>t<circle.long&&(!i||t>a[i-1]+10)))

// --- The score, in its own words. The wipe brings a style sheet, so it is read and not loaded.
const meets=+readFileSync('web/show/replay/wipe.ts','utf8').match(/stays=(\d+)/)![1]
const score=readFileSync('tools/music/score.py','utf8')
assert.ok(score.includes('lap = 13.9 / 8')&&score.includes("[13.0 + lap * k for k in range(8)]")&&Math.abs(lap-13.9/8)<1e-9&&start===13)
assert.ok(score.includes("'at': [.12, .66]")&&Math.abs(.12+.54/2-meets/1000)<1e-9,'The third note falls where the plate gets small')
assert.equal(start,full.slice(0,3).reduce((t,c)=>t+c.long,0),'The lap begins with its first picture');assert.ok(lapping(full[3].shot))
assert.ok(opening(rideIn).from===0&&opening(rideIn).long<rideIn+1&&opening(3.6).long<3.6)

// --- A ceremony of any length ends on the last chord, near its last picture.
const without=(shot:string)=>full.filter(c=>c.shot!==shot)
for(const cuts of [full,without('post'),full.filter(c=>!lapping(c.shot)),brief,still]){
 const t=lasts(cuts),{parts,last}=prize(t),z=parts.at(-1)!
 assert.ok(last<=t+.05&&last>t-2.7,`${t} s: the last chord at ${last}`)
 assert.ok(Math.abs(z.from+z.long-whole)<1e-6&&Math.abs(z.at+close-z.from-last)<1e-6,`${t} s: it is not the last chord`)
 parts.forEach((p,i)=>{assert.ok(p.long>0&&p.from>=0&&p.from+p.long<=whole+1e-6);if(i)assert.ok(Math.abs(parts[i-1].at+parts[i-1].long-p.at)<1e-6,`${t} s: a hole`)})
}
for(let t=5;t<60;t+=.5){const {last}=prize(t);assert.ok(last<=t+.7,`${t} s`)}

// --- The lap that somebody rides. It is cut where four bars are the same on both sides,
// without a hole, and it closes on a bar line whenever they leave.
assert.ok(score.includes('return lambda a: join(a, b8, a, a[:4], a[7], ')&&score.includes("[lap * k for k in range(29)]"))
assert.ok(round.back===4&&round.out===28&&Math.abs(round.bar-lap)<1e-9)
{
 const parts=rounds(200);assert.ok(parts.at(-1)!.at+parts.at(-1)!.long>=200)
 parts.forEach((p,i)=>{if(i)assert.ok(Math.abs(parts[i-1].at+parts[i-1].long-p.at)<1e-6)})
 for(let t=0;t<100;t+=.37){const at=closes(t),bars=(at-round.lead)/round.bar;assert.ok(Math.abs(bars-Math.round(bars))<1e-6&&at>t+.2&&at<=Math.max(round.lead+round.bar,t+.26+round.bar)+1e-6,`${t} s: closes at ${at}`)}
}

// --- The player, on a desk that only keeps the books.
let clock=0;const timers:[number,()=>void][]=[],sounding=new Set<any>(),wires=new Set<any>()
const param=()=>({value:1,setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}})
const node=()=>{const n:any={connect(o:any){wires.add(n);return o},disconnect(){wires.delete(n);sounding.delete(n)}};return n}
const desk:any={state:'running',sampleRate:48000,get currentTime(){return clock},createGain:()=>({...node(),gain:param()}),
 createBufferSource(){const n=node();return Object.assign(n,{start(t:number){n.t=t;sounding.add(n)},stop(t:number){n.end=t}})},
 decodeAudioData:async(b:any)=>b}
const wall=globalThis.setTimeout
;(globalThis as any).setTimeout=(f:()=>void,ms=0)=>{timers.push([clock+ms/1000,f]);return 0}
let asked:string[]=[];(globalThis as any).fetch=async(url:string)=>{asked.push(url);return {ok:!url.includes('none'),arrayBuffer:async()=>({duration:30})}}
const settle=()=>new Promise(r=>setImmediate(r)),to=(t:number)=>{clock=t;for(const x of timers.splice(0))if(x[0]<=t)x[1]();else timers.push(x)}
{
 const m=new Programme(desk,node());assert.equal(asked.length,0,'Nothing is loaded before it is wanted')
 assert.ok(m.menu());await settle();m.menu();m.menu();assert.equal(m.playing,'menu');assert.equal(sounding.size,1);assert.equal(asked.length,1)
 // Away from the menu while it plays, and at once into the ring.
 to(5);m.clear();assert.equal(m.playing,undefined);await m.play('opening',[opening(7)]);assert.equal(m.playing,'opening')
 const [old,next]=[...sounding];assert.ok(next.t>=old.end-1&&next.t<5.4,'The opening does not wait for the menu');to(6.5);assert.equal(sounding.size,1,'The menu has left the desk')
 m.end(.45);to(7.2);assert.equal(sounding.size,0)
 // Skipped before the recording had come.
 const late=m.play('opening',[opening(7)]);m.clear();await late;assert.equal(m.playing,undefined);assert.equal(sounding.size,0)
 await m.play('opening',[opening(7)],Infinity,()=>false);assert.equal(sounding.size,0)
 // The ceremony, gone on early, and seen to its end.
 const {parts,last}=prize(21.8);await m.play('prize',parts,last);assert.equal(sounding.size,2);to(12);m.end(.9,true);to(13);assert.equal(sounding.size,0)
 await m.play('prize',parts,last);to(13+last+.4);m.end(.9,true);assert.equal(m.playing,'prize','The last chord rings');to(13+whole);assert.equal(m.playing,undefined)
 // The clock of the desk ends the sources here, as a sound card does.
 for(const s of [...sounding])s.onended?.()
 assert.equal(sounding.size,0)
 // A lap of two minutes and a half, left in the middle of a bar.
 {
  const t=clock+1;to(t);await m.play('lap',rounds(360));to(t+150.3);const was=[...sounding].filter(n=>n.t>clock);m.close();assert.equal(m.playing,'lap')
  const last=[...sounding].find(n=>!was.includes(n)&&n.t>clock);assert.ok(last&&last.t-clock<round.bar+.3,'The closing bar waits too long')
  to(t+153);assert.equal([...sounding].filter(n=>n!==last).length,0,'The rounds that are not ridden stay on the desk')
  to(t+150+closing(0).long+4);assert.equal(m.playing,undefined);for(const s of [...sounding])s.onended?.()
 }
 // One arrives at a show: the page asks for its music all the while, and gets it after the last chord.
 {
  for(const s of [...sounding])s.onended?.();const t=clock+1;to(t);const p=m.play('arrival',arrival());assert.ok(m.menu());await p;m.menu();assert.equal(m.playing,'arrival');assert.ok(m.arriving,'The loudspeaker may speak too soon')
  const [one]=[...sounding];void m.load('menu');await settle();to(t+lands);m.menu();assert.ok(m.arriving);to(t+lands+1.4);assert.ok(!m.arriving);assert.equal(m.playing,'arrival');to(t+hands+.2);m.menu();assert.equal(m.playing,'menu');assert.ok(sounding.has(one),'The last chord is cut');assert.equal(sounding.size,2)
  one.onended?.();m.end(.2);to(clock+2);const [short]=arrival(9);assert.ok(Math.abs(short.from+9-lands)<1e-9)
 }
 // The sting is not cut by the change that it belongs to.
 await m.play('sting',[{at:0,from:0,long:1.5}],0);m.clear();assert.equal(m.playing,'sting');for(const s of [...sounding])s.onended?.()
 to(60);m.menu();await settle();m.menu();assert.equal(m.playing,'menu');m.ride();assert.equal(m.playing,undefined);to(62);assert.equal(sounding.size,0)
 assert.equal(wires.size,1,'Something is still plugged in besides the way out')
 const none=new Programme(desk,node(),'none/');assert.ok(none.menu());await settle();await settle();assert.equal(none.menu(),false,'Without a file the computed chords play')
}
globalThis.setTimeout=wall
// The game is not packed while a piece has nobody in the credits.
{const {default:credit}=await import('../../tools/music/credits.mjs' as string);for(const f of readdirSync(at))if(!credit('sound/music/'+f))throw Error('Nobody stands in tools/music/credits.mjs for '+f)}
console.log(`Music: ${names.length} pieces, ${(bytes/1e6).toFixed(2)} MB, ${full.length} pictures of the ceremony end on their chord.`)
