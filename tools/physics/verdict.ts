// Would the pole have fallen? Scripted riders go round on the newest riding, and
// beside it every fence they touch is worked out with poles that nothing holds but
// their cups. Prints how often both say the same, by how deep the leg came.
//   npx tsx tools/physics/verdict.ts 1.4 12        height in metres, rounds for each rider
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {World} from '../../web/physics/world'
import {planOf} from '../../web/physics/plan'
import {Feet} from '../../web/physics/feet'
import {coursesAt} from '../../content/circuit'
import {raised} from '../../content/classes'
import {Core} from '../../web/ride/core'
import {Rider,skills} from '../riding/players'
import {wasm} from '../riding/round'
const tall=+(process.argv[2]??1.4),n=+(process.argv[3]??10),muscle=process.env.CUP?+process.env.CUP:0
const world=new World(new WebAssembly.Module(readFileSync('public/world.wasm')))
type Row={deep:number,ride:boolean,pole:boolean,rocked:number}
const rows:Row[]=[],rounds:Record<string,{ride:number,pole:number,n:number}>={}
for(const [name,skill] of Object.entries(skills))for(let k=0;k<n;k++){
 const base=coursesAt(k%20)[k%3],c=raised(base,100*tall),sim=new Core(wasm(),c,{traits:{...neutral},fatigue:0,start:3,ground:{grip:1,deep:0},seed:k+1}),s=sim.state,who=new Rider(c,skill,k+1),feet=new Feet(c)
 const down={ride:0,pole:0},at=new Map<number,{deep:number,tick:number}>(),stood=new Set<number>(),rocked=new Map<number,number>()
 const close=(i:number)=>{
  const t=at.get(i)!,p=planOf(c,c.g[i]),fell=p.rails.some((r,e)=>(e===0||r.plane&&!p.rails[e-1].plane)&&world.resting(i,e)<2)
  const ride=s[64+i]!==0;rows.push({deep:t.deep,ride,pole:fell,rocked:rocked.get(i)??0});if(ride)down.ride++;if(fell)down.pole++;at.delete(i)
 }
 while(!s[29]&&s[0]<120*c.limit*2.4){
  sim.step(who.ride(s),e=>{if(e.type===5){const h=at.get(e.index);if(h)h.deep=Math.max(h.deep,e.value);else at.set(e.index,{deep:e.value,tick:e.tick})}})
  c.g.forEach((g,i)=>{
   if(g.k!==1)return
   const near=feet.near(i,s);if(!near&&!at.has(i))return
   if(!stood.has(i)){const p=planOf(c,g);if(muscle)for(const r of p.rails)r.cup=muscle;world.set(i,p);world.hold(i,false);stood.add(i)}
   for(let j=0;j<4;j++)if(near)feet.put(world,i,j,s);else world.noLeg(i,j)
   if(world.step(i)){const p=world.pose(i,1);rocked.set(i,Math.max(rocked.get(i)??0,Math.hypot(p[1]-planOf(c,g).rails[0].y,p[2])))}
   const t=at.get(i);if(t&&s[0]-t.tick>150)close(i)
  })
 }
 for(const i of [...at.keys()])close(i)
 const r=rounds[name]??={ride:0,pole:0,n:0};r.n++;r.ride+=+!down.ride;r.pole+=+!down.pole
}
console.log(`${tall} m, touched fences: ${rows.length}`)
for(const [a,b] of [[0,.01],[.01,.02],[.02,.034],[.034,.05],[.05,.08],[.08,.15],[.15,2]]){
 const q=rows.filter(r=>r.deep>=a&&r.deep<b);if(!q.length)continue
 const share=(f:(r:Row)=>boolean)=>(100*q.filter(f).length/q.length).toFixed(0).padStart(4)+' %'
 console.log(`${(a*100).toFixed(1)} to ${(b*100).toFixed(1)} cm  ${String(q.length).padStart(4)} touched  ride says down ${share(r=>r.ride)}  pole falls ${share(r=>r.pole)}`)
}
for(const [k,r] of Object.entries(rounds))console.log(k.padEnd(9),'no rail down, by the ride',(100*r.ride/r.n).toFixed(0)+' %','by the poles',(100*r.pole/r.n).toFixed(0)+' %')
