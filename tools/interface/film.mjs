// The slow-motion films behind the menus, drawn by the game itself, picture by picture.
//   node tools/interface/film.mjs SHOTS.json OUT_DIR [name ...]     DRAFT=1 small and every fourth picture
// SHOTS.json: {"name":{"view":"8:0:0:ride=FILE","fence":16,"from":-40,"to":55,"eye":[ahead,up,side,ahead,up,side,fov],"end":[...]}}
//   fence  the number in course.g the lens stands beside. Metres are counted along and across the jump
//   from, to  ticks of the ride counted from the take-off there, 120 a second. One picture a tick,
//          so 30 pictures a second are four times slower than life
//   eye, end  where the lens is and looks at the first and at the last picture. It eases between them
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {plainPage,serve,start} from '../shoot/host.mjs'
import {parse} from '../shoot/views.mjs'
import {take} from '../shoot/lock.mjs'
const [file,out,...only]=process.argv.slice(2),shots=JSON.parse(readFileSync(file,'utf8')),draft=process.env.DRAFT==='1'
const W=Number(process.env.W||(draft?640:1920)),H=Number(process.env.H||(draft?360:1080)),pace=Number(process.env.PACE||(draft?6:1))
mkdirSync(out,{recursive:true})
const free=await take(()=>console.log('waiting for the render lock')),browser=await start(),{vite,base}=await serve(t=>{if(!/feature\.ts/.test(t))console.log(t)},Number(process.env.PORT||5196))
try{
 const p=await plainPage(browser,base,{width:W,height:H},t=>{if(!/feature\.ts/.test(t))console.log(t)})
 for(const [name,shot] of Object.entries(shots)){
  if(only.length&&!only.includes(name))continue
  const {o}=parse(shot.view),ride=o.saved,t=Date.now()
  const off=ride.events.find(e=>e.type===3&&e.index===shot.fence)
  if(!off)throw Error('Nobody jumps fence '+shot.fence)
  const g=ride.c.g[shot.fence],[u,v]=g.d,at=(a,h,s)=>[g.p[0]+u*a+v*s,h,-(g.p[1]+v*a-u*s)]
  const first=off.tick+shot.from,last=off.tick+shot.to
  // A first picture brings the arena, the light and the trees into place.
  await p.evaluate(([o,way])=>window.shoot(o,way),[{...o,tick:first,eye:{world:true,v:[...at(...shot.eye.slice(0,3)),...at(...shot.eye.slice(3,6)),shot.eye[6]]}},{W,H,rich:true,low:false,draft:false,frames:8,pace:1,times:0}])
  const dir=out+'/'+name;mkdirSync(dir,{recursive:true})
  let n=0
  for(let k=first;k<=last;k+=pace){
   const x=(k-first)/(last-first||1),e=shot.end??shot.eye,w=x*x*(3-2*x),m=shot.eye.map((a,i)=>a+(e[i]-a)*(shot.even?x:w))
   const jpg=await p.evaluate(([a,b,c])=>window.roll(a,b,c),[k===first?0:pace,[...at(...m.slice(0,3)),...at(...m.slice(3,6)),m[6]],k===first?first:undefined])
   writeFileSync(`${dir}/${String(n++).padStart(4,'0')}.jpg`,Buffer.from(jpg,'base64'))
  }
  execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(30/pace),'-i',dir+'/%04d.jpg','-c:v','libx264','-crf','14','-pix_fmt','yuv420p',`${out}/${name}.mp4`])
  console.log(name,n,'pictures',((Date.now()-t)/1000).toFixed(0)+' s')
 }
}finally{await browser.close();await vite.close();await free()}
process.exit(0)
