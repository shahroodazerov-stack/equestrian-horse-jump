// Render named broadcast views of the current source at full detail.
// node tools/shoot/shoot.mjs OUT_DIR "site:tick:cam[:night|:evening][:mount]" ...
// Site 10 is the dressage court and 11 the cross-country field. Add
// eye=ahead,up,side,ahead,up,side,fov for a free camera around the horse,
// world=x,y,z,x,y,z,fov for a fixed one, or gate=n,ahead,up,side,fov to look
// at jump n (aim at half its height). near=n,metres rides on to jump n, at=n,metres stands the pair before jump n, ring=n takes the nth championship course, title takes the picture on the home screen, done=n
// shows the crowd n seconds after a clear round. LOOK=contrast,colour,exposure.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
const [out='shots',...views]=process.argv.slice(2)
mkdirSync(out,{recursive:true})
const gpu=process.env.GPU==='1',W=Number(process.env.W||1280),H=Number(process.env.H||720)
// RICH=0 draws the Balanced picture and LOW=1 the Performance one.
const rich=process.env.RICH!=='0'
// YARD holds the wardrobe of a save as JSON, so that :m0 to :m5 show six looks.
// Pictures gather over successive frames. FRAMES=1 takes a single one.
const frames=Number(process.env.FRAMES||12),pace=Number(process.env.PACE||2)
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader',...flags]})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}})
 p.setDefaultTimeout(600000)
 if(process.env.TRACE)await p.addInitScript(()=>{const e=console.error;console.error=(...a)=>e(a.map(String).join(' '),new Error().stack.split('\n').slice(2,9).join(' | '))})
 p.on('pageerror',e=>console.log('PAGE',e.message))
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.type(),m.text().slice(0,900))})
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><link rel="stylesheet" href="/node_modules/@fontsource/barlow-condensed/latin-600.css"><link rel="stylesheet" href="/node_modules/@fontsource/barlow-condensed/latin-700.css"><body style="margin:0"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://127.0.0.1:5173/')+'ride.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async([rich,look,frames,pace,low,yard])=>{
  if(yard)(await import('/web/wardrobe.ts')).hang(yard)
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,tracks,stops}=await import('/content/circuit.ts'),{schooling:source,dressage,xc,terrain}=await import('/content/courses.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const {empty}=await import('/web/sim.ts')
  const {look:grade}=await import('/web/broadcast.ts')
  if(look){grade.contrast=look[0];grade.colour=look[1]}
  const {travel}=await import('/web/travel.ts'),{trails}=await import('/content/country.ts'),trails_={}
  const schooling=tracks.find(t=>t.id===source.id)
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rides=await (await fetch('/rounds.json')).json()
  const data=rides.find(r=>r.id==='balanced')
  data.c=schooling;data.version=14
  const arena=new Run(wasm,schooling,0,data.help,0,0,data)
  const test=rides.find(r=>r.id==='salute')
  test.c=dressage('test','Halt at X')
  const court=new Run(wasm,test.c,0,test.help,0,0,test)
  window.view=view
  const trace=await (await fetch('/tests/traces/xc.json')).json();trace.c=xc
  // A guided round of a cross-country track, recorded so that any moment can be shown.
  const ridden=(c,mount)=>{const r=new Run(wasm,c,mount,0);while(!r.finished&&r.s[0]<120*c.limit*1.8){const m=empty();m[6]=0;if(r.s[0]<4)m[5]=1;m[1]=.12;r.step(m)}const d=structuredClone(r.rec);d.c=c;d.ticks=r.s[0];return new Run(wasm,c,mount,0,0,0,d)}
  let field
  let key='',run=arena
  const rings=[]
  const tall=innerWidth<innerHeight*1.1
  window.shoot=async({site,tick,cam,night,evening,mount,eye,near,ring,title,at:at_,home,herd,flock,done})=>{
   const next=[site,night,evening,mount,ring].join()
   const t0=performance.now()
   if(next!==key){
    run=site===10?court:site===11?(field??=new Run(wasm,xc,0,trace.help,0,0,trace)):site>=200?(trails_[site+':'+mount]??=ridden(trails[site-200],mount%3)):ring===undefined?arena:(rings[ring]??=new Run(wasm,tracks[ring],0,1))
    // Bypass the software compaction so this matches a real GPU.
    const place=site>=200?trails[site-200]:site===11?xc:site===10?test.c:visit(ring===undefined?schooling:tracks[ring],site>99?site-90:site,mount,site>99?stops[site-90].sand:night||site>=5,night,evening)
    await travel(place)
    view.prepare(place,mount%3,low,rich&&!low,false)
    key=next
   }
   const t1=performance.now()
   view.resize(1)
   await new Promise(requestAnimationFrame)
   run.seek(tick)
   let s=run.s
   // Ride on until this many metres are left to a numbered jump.
   if(near){
    const g=run.course.g[near[0]]
    while((g.p[0]-s[1])**2+(g.p[1]-s[2])**2>near[1]**2&&s[0]<run.rec.ticks-20)run.seek(s[0]+20)
   }
   // Ride on until a flock takes off, then for this many seconds. A negative time looks at it at rest.
   let stride=pace
   if(flock){
    const k=view.scene.getObjectByName('Countryside').userData.flocks[flock[0]];if(!k)return {png:'',prep:0,ms:0,calls:0,tris:0,horse:[]}
    if(flock[1]>=0){run.seek(0);s=run.s;while(Math.hypot(k.x-s[1]-.9*s[4]*Math.sin(s[3]),k.v-s[2]-.9*s[4]*Math.cos(s[3]))>k.alarm*.8&&s[0]<run.rec.ticks-20){run.seek(s[0]+8);s=run.s};stride=Math.round(flock[1]*120/(frames-1));run.seek(s[0]+stride*(frames-1));s=run.s}
    else{const n=flock[2]??5,a=flock[3]??0,{relief}=await import('/web/wild-relief.ts'),R_=relief(run.course),x=k.x+n*Math.cos(a),v=k.v+n*Math.sin(a);at_??=[14,20];eye={world:true,v:[x,Math.max(R_.height(x,v),-.1)+1.2,-v,k.x,Math.max(R_.height(k.x,k.v),-.1)+.2,-k.v,flock[4]??40]}}
   }
   // Stand the pair in stride this many metres before any jump of the field.
   if(at_){
    s=s.slice();const g=run.course.g[at_[0]],[u,v]=g.d
    s[1]=g.p[0]-u*at_[1];s[2]=g.p[1]-v*at_[1];s[3]=Math.atan2(u,v);s[33]=run.course.mode===2?terrain(s[1],s[2]):0
   }
   // Pretend that the round ended clear this many seconds ago.
   const over=v=>{if(done===undefined)return v;v=v.slice();v[24]=run.course.g.length-1;v[19]=-1;v.fill(0,64,64+run.course.g.length);return v};s=over(s)
   if(title){s=s.slice();s.set(new Run(wasm,schooling,0,1).s);s[1]=-12;s[2]=-7;s[3]=window.heading??1.9;eye??={title,v:[2.44,1.81,-2.05,tall?1.035:1.161,1.795,-.02,tall?42:Math.min(37,45*innerHeight/innerWidth)]}}
   if(look?.[2])view.scene.userData.exposure*=look[2]/(view.scene.userData.rated??1),view.scene.userData.rated=look[2]
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS',run===court?'HALT AT X':'NEXT   '+s[24])
   const go=()=>view.draw(s,1/120,s[0]/120,cam,false,6.1,47,0,0,done??run.landingAt(s),false,false,run.prepared,run.leanAt(s),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt())
   if(eye?.gate){
    const [n,ahead,up,side,fov,aim=.6]=eye.v,g=run.course.g[n%run.course.g.length],[u,v]=g.d
    const y=run===field?terrain(...g.p):0
    eye.world=true;eye.v=[g.p[0]-u*ahead+v*side,up+y,-(g.p[1]-v*ahead-u*side),g.p[0],aim+y,-g.p[1],fov]
   }
   if(herd){
    const h=view.scene.getObjectByName('Countryside').userData.herds[herd[0]],n=herd[1]??18,{relief}=await import('/web/wild-relief.ts'),R_=relief(run.course),a=herd[2]??0,x=h.x+n*Math.cos(a),v=h.v+n*Math.sin(a);eye={world:true,v:[x,R_.height(x,v)+1.7,-v,h.x,R_.height(h.x,h.v)+.8,-h.v,herd[3]??38]}
   }
   if(home){
    // Stand in front of a house beside the track: which one, how far off, how far to the side.
    const R=run.course.route,list=view.scene.getObjectByName('Countryside').userData.homes.map(h=>{let d=1e9,at;for(const [x,v] of R){const q=Math.hypot(x-h.x,v+h.z);if(q<d){d=q;at=[x,-v]}}return {...h,d,at}}).sort((a,b)=>a.d-b.d)
    const h=list[home[0]],n=home[1]??26,o=home[2]??8,ux=Math.sin(h.turn),uz=Math.cos(h.turn),x=h.x+ux*n-uz*o,z=h.z+uz*n+ux*o,{relief}=await import('/web/wild-relief.ts'),R_=relief(run.course)
    eye={world:true,v:[x,R_.height(x,-z)+1.9,z,h.x,h.y+3,h.z,home[3]??52]}
   }
   const lens=eye&&new PerspectiveCamera(eye.v[6],innerWidth/innerHeight,.03,1800)
   if(eye?.title)lens.setViewOffset(innerWidth,innerHeight,-innerWidth*(tall?.117:.191),tall?innerHeight*.248:0,innerWidth,innerHeight)
   const end=s[0],still=at_||title
   window.again=go
   // The trees beside the horse arrive after the first look at them.
   go();await (await import('/web/near-trees.ts')).nearSettled();await new Promise(requestAnimationFrame)
   for(let f=frames-1;f>=0;f--){
    if(!still){
     run.seek(end-stride*f)
     // Water, sand and turf thrown up in the last half second.
     if(f===frames-1){
      const to=run.s[0];run.seek(Math.max(0,to-66))
      while(run.s[0]<to)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)})
     }
     s=over(run.s)
    }
    if(eye){
     const e=eye.v,fx=Math.sin(s[3]),fz=-Math.cos(s[3])
     const at=(d,u,l)=>eye.world?[d,u,l]:[s[1]+fx*d-fz*l,s[33]+u,-s[2]+fz*d+fx*l]
     lens.position.set(...at(e[0],e[1],e[2]));lens.lookAt(...at(e[3],e[4],e[5]))
     const to=at(e[3],e[4],e[5])
     view.lend(lens,{focus:Math.hypot(...to.map((v,i)=>v-lens.position.toArray()[i])),aperture:e[7]??.02,...(e[8]?{travel:undefined}:{})})
    }
    go()
   }
   view.lend()
   const png=canvas.toDataURL('image/png').split(',')[1]
   const info=view.r.info.render
   return {png,prep:Math.round(t1-t0),ms:Math.round(performance.now()-t1),calls:info.drawCalls??info.calls,tris:info.triangles,horse:[s[1],s[33],-s[2],s[3]]}
  }
 },[rich,process.env.LOOK?.split(',').map(Number),frames,pace,process.env.LOW==='1',process.env.YARD&&JSON.parse(process.env.YARD)])
 for(const v of views){
  const [name,...opts]=v.includes('@')?v.split('@'):[v.replaceAll(':','-').replaceAll('=','').replaceAll(',','_'),v]
  const parts=opts.join('@').split(':')
  const o={site:Number(parts[0]),tick:Number(parts[1]),cam:Number(parts[2]||0),night:false,evening:false,mount:0}
  for(const q of parts.slice(3)){
   if(q==='night')o.night=true
   else if(q==='evening')o.evening=true
   else if(q==='title')o.title=true
   else if(q.startsWith('m'))o.mount=Number(q.slice(1))
   else if(q.startsWith('eye='))o.eye={v:q.slice(4).split(',').map(Number)}
   else if(q.startsWith('near='))o.near=q.slice(5).split(',').map(Number)
   else if(q.startsWith('at='))o.at=q.slice(3).split(',').map(Number)
   else if(q.startsWith('flock='))o.flock=q.slice(6).split(',').map(Number)
   else if(q.startsWith('herd='))o.herd=q.slice(5).split(',').map(Number)
   else if(q.startsWith('home='))o.home=q.slice(5).split(',').map(Number)
   else if(q.startsWith('done='))o.done=Number(q.slice(5))
   else if(q.startsWith('ring='))o.ring=Number(q.slice(5))
   else if(q.startsWith('gate='))o.eye={gate:true,v:q.slice(5).split(',').map(Number)}
   else if(q.startsWith('world='))o.eye={world:true,v:q.slice(6).split(',').map(Number)}
  }
  const {png,...info}=await p.evaluate(o=>window.shoot(o),o)
  writeFileSync(out+'/'+name+'.png',Buffer.from(png,'base64'))
  console.log(name,JSON.stringify(info))
  if(process.env.ASK)console.log(JSON.stringify(await p.evaluate(process.env.ASK)))
 }
}finally{await browser.close()}
