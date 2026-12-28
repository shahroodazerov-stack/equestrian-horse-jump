// The first look at a place, on every course: the lens stands free, sees what the take is
// about, goes smoothly, and the last take ends exactly where the crane of the page stands.
import {strict as assert} from 'node:assert'
import {coursesAt,stops,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import type {Course} from '../../content/courses'
import {heightOn} from '../../web/wild-relief'
import {standOf} from '../../web/interface/before-view'
import {free} from '../../web/show/ground'
import {knownAt} from '../../web/show/arrival/arenas'
import {country} from '../../web/show/arrival/country'
import {takes} from '../../web/show/arrival/takes'
import {plant} from './planted'
let all=0,courses=0,slowest=0;const none:string[]=[],odd:string[]=[]
const look=(c:Course,name:string,known=(c.circuit?knownAt(c.circuit.site):country[name])??[])=>{
 const wild=c.mode===2,floor=wild?(x:number,v:number)=>heightOn(c,x,v):()=>0
 for(const aspect of [16/9,.5]){
  const stand=standOf(c,aspect,floor),t0=performance.now(),list=takes(c,{known,stand,aspect,floor});slowest=Math.max(slowest,performance.now()-t0);courses++
  if(list.length<3)none.push(name+' '+c.id+' '+list.map(q=>q.name).join('+'))
  assert.equal(list.at(-1)!.name,'rise')
  for(const q of list){
   let was=q.see(0)
   for(let i=0;i<=40;i++){
    const e=q.see(i/40),[x,y,z]=e.at,where=`${name} ${c.id} ${q.name} at ${i/40}`
    assert.ok([...e.at,...e.to,e.fov,e.focus,e.open].every(Number.isFinite),where)
    assert.ok(y>floor(x,-z)+.6,`${where}: ${(y-floor(x,-z)).toFixed(2)} m over the ground`)
    assert.ok(e.fov>14&&e.fov<72&&e.focus>1.2,`${where}: ${e.fov.toFixed(0)} degrees, focus at ${e.focus.toFixed(1)}`)
    // No jump, and never faster than a crane goes.
    const step=Math.hypot(x-was.at[0],y-was.at[1],z-was.at[2])/(q.long/40);assert.ok(step<12,`${where}: ${step.toFixed(1)} m/s`)
    if(!wild&&q.name!=='rise'&&free(c,x,-z)<.4)odd.push(where)
    was=e
   }
  }
  const e=list.at(-1)!.see(1);for(let i=0;i<3;i++)assert.ok(Math.abs(e.at[i]-stand.at[i])<1e-6);assert.ok(Math.abs(e.fov-stand.fov)<1e-6)
  const a=[0,1,2].map(i=>e.to[i]-e.at[i]),b=[0,1,2].map(i=>stand.to[i]-stand.at[i]),n=Math.hypot(...a)*Math.hypot(...b);assert.ok(a.reduce((s,v,i)=>s+v*b[i],0)/n>1-1e-9)
 }
}
for(const site of stops.keys())for(const [k,plain] of coursesAt(site).entries()){
 if(all++%7&&site!==5)continue
 const c=visit(plain,site,0,stops[site].sand);if(c.mode!==0&&c.mode!==3||c.land)continue
 plant(c);free(c,0,0);look(c,stops[site].city)
}
for(const c of trails)look(c,c.land!)
console.log(`the first look at a place: ${courses} pictures of courses, slowest search ${slowest.toFixed(0)} ms, ${none.length} without all three takes`)
if(process.env.SAY)console.log(none.join('\n'),'\n',[...new Set(odd.map(o=>o.replace(/ at .*/,'')))].join('\n'))
assert.ok(!odd.length,odd[0]);assert.ok(none.length<=.1*courses,none.join(', '))
