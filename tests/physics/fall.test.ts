// A pole that rolls out of its cups spins about its own length. The end that lets go first goes
// on dropping all the way: in the air nothing brings it back. So poles land one end first and
// come to rest crooked, and never level one after the other.
import {backlot} from '../rig-canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {raised} from '../../content/classes'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {setWorld} from '../../web/physics/module'
import {Run} from '../../web/run'
await backlot()
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const wasm=new WebAssembly.Module(readFileSync('public/ride30.wasm')),tilts:number[]=[];let back=0
for(const site of [3,4,5])for(const no of [0,1,2,3])for(const mount of [0,1]){
 const c=visit(raised(coursesAt(site)[no],160),site,0,stops[site].sand),who=skills.keyboard
 const run=new Run(wasm,c,mount,packAssists(who.help),0,3,undefined,{version:30,mount:{...neutral,...traitsOf(mount)}}),rider=new Rider(c,who,1)
 while(!run.finished&&run.s[0]<120*c.limit*1.8)run.step(rider.ride(run.s))
 c.g.forEach((g,i)=>{
  const called=Math.abs(run.s[64+i]);if(g.k!==1||!called)return
  const plan=run.rails.poles(i),e=plan.findIndex((_,e)=>run.rails.fallen(i,e,run.s[0]));if(e<0||plan[e].loose)return
  // How far the right end is above the left one, in degrees, while it falls free of everything.
  const tilt:number[]=[]
  for(let t=called;t<called+200;t++){
   const p=run.rails.at(i,e,t);if(!p)break
   const [x,y,z,w]=p.q,up=2*(x*y+w*z);tilt.push(Math.asin(up)*57.3)
   if(p.y-Math.abs(up)*plan[e].half<.12)break
  }
  const most=Math.max(...tilt.map(Math.abs));tilts.push(most)
  if(most>4&&Math.abs(tilt.at(-1)!)<.4*most)back++
 })
}
tilts.sort((a,b)=>a-b)
assert.ok(tilts.length>10,`${tilts.length} poles fell`)
const at=(k:number)=>tilts[Math.floor(k*tilts.length)]
assert.ok(at(.5)>1.5&&at(.8)>5,`They fall too level: half of them under ${at(.5).toFixed(1)} degrees, ${at(.8).toFixed(1)}`)
assert.ok(back<=tilts.length*.12,`${back} of ${tilts.length} tip and come back level in the air`)
console.log(`OK ${tilts.length} poles, half of them tilt more than ${at(.5).toFixed(1)} degrees, a fifth more than ${at(.8).toFixed(1)}, ${back} came back`)
