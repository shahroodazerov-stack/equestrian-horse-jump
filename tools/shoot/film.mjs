// A film of a round as the game draws it, 30 pictures a second, to judge how the
// lens moves. A strip shows where it stands, only a film shows whether it shakes.
//   node tools/shoot/film.mjs OUT.mp4 '{"site":1,"cam":0,"near":[4,28],"rider":"near"}' 8 ...
// Several films: OUT.mp4 VIEW SECONDS OUT2.mp4 VIEW2 SECONDS2. The words of a view
// are in Reel in strip-page.ts. The place is prepared once for all films of one site.
// every = ticks between two pictures, 4 unless it is said, and size = [1280,720] for one film.
// The pictures lie in a folder of their own, whose name is printed, until the film is made.
// Beside the film stands OUT.json with the place of the lens and the state in each picture.
// The render lock is held for a minute at a time. A picture takes one to two seconds here. W and H are the size, 854 x 480 without them, FFMPEG is the program.
// film-look.mjs reads the film again and says where neighbours differ too much.
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {listen,page,serve,start} from './host.mjs'
import {heldByCaller,take} from './lock.mjs'
const args=process.argv.slice(2),mine=heldByCaller()
// The lock is held for a minute at most, then somebody else gets a turn.
let free,since=0
const rest=async()=>{await free?.();free=undefined}
const alone=async act=>{
 if(free&&Date.now()-since>55000)await rest()
 if(!free){free=mine?()=>{}:await take(()=>console.log('waiting for the render lock'));since=Date.now()}
 return act()
}
const {vite,base}=await serve(text=>console.log(text),5291),browser=await start()
try{
 const p=await browser.newPage({viewport:{width:Number(process.env.W||854),height:Number(process.env.H||480)}})
 p.setDefaultTimeout(600000);listen(p,text=>{if(!/websocket/i.test(text))console.log(text)})
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas>')}))
 await p.goto(base+'ride.html?graphics=gl')
 await alone(()=>p.evaluate(async()=>{await (await import('/tools/shoot/strip-page.ts')).open(document.querySelector('canvas'))}))
 for(let i=0;i+2<args.length;i+=3){
  const [out,view,seconds]=args.slice(i,i+3),o=JSON.parse(view),rate=120/(o.every??4),n=Math.round(rate*Number(seconds)),box=mkdtempSync(join(tmpdir(),'film-')),track=[],began=Date.now()
  if(o.size)await p.setViewportSize({width:o.size[0],height:o.size[1]})
  console.log(out,'pictures in',box)
  await alone(()=>p.evaluate(o=>window.reel(o),o))
  let drawing=0
  for(let k=0;k<n;){
   const got=await alone(async()=>{const t=Date.now(),r=await p.evaluate(m=>window.more(m),Math.min(10,n-k));drawing+=Date.now()-t;return r})
   for(const jpg of got.out)writeFileSync(join(box,String(k++).padStart(5,'0')+'.jpg'),Buffer.from(jpg,'base64'))
   track.push(...got.track);console.log(out,k+'/'+n,((Date.now()-began)/1000).toFixed(0)+' s, of them',(drawing/1000).toFixed(0),'drawing')
  }
  mkdirSync(dirname(out),{recursive:true})
  const made=spawnSync(process.env.FFMPEG||'ffmpeg',['-y','-loglevel','error','-framerate',String(rate),'-i',join(box,'%05d.jpg'),'-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:'inherit'})
  writeFileSync(out.replace(/\.\w+$/,'')+'.json',JSON.stringify(track))
  if(made.status)console.log('no film, the pictures are in',box);else rmSync(box,{recursive:true})
 }
}finally{await rest();await browser.close();await vite.close()}
