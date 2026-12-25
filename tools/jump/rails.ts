// Does a drawn leg go through a rail that the core says he has cleared? For every jump of a round the smallest
// distance of forearm, cannon, pastern and hoof from the rails, in centimetres, and what the core said about it.
//   npx tsx tools/jump/rails.ts '{"rider":"good","tall":150}'
// A leg is a chain of round bars here, so two or three centimetres below nought are still a brush and no cut.
import type {Vector3} from 'three'
import {Happens} from '../../content/ride-events'
import type {Run} from '../../web/run'
import {skeleton} from './joints'
import {kept} from './rides'

const legs=['LH','LF','RH','RF'],parts=['forearm','cannon','pastern','hoof'],thick=[.05,.035,.035,.045],pole=.05
export type Brush={jump:number,fence:number,high:number,wide:number,gap:number,where:string,said:string}
export function brushes(run:Run,k:Awaited<ReturnType<typeof skeleton>>):Brush[]{
 const out:Brush[]=[],events=run.rec.events
 for(const [jump,e] of events.filter(q=>q.type===Happens.TakeOff).entries()){
  const g=run.course.g[e.index!];if(g?.k!==1)continue
  const end=events.find(q=>q.type===Happens.Landing&&q.tick>e.tick)?.tick??e.tick+110
  let gap=9,where=''
  for(let t=e.tick;t<end;t++){
   const j=k.at(t,(t-e.tick)/120),s=run.s,sin=Math.sin(s[3]),cos=Math.cos(s[3])
   // Along the way of the fence from its front rail, and up.
   const at=(p:Vector3)=>({a:(s[1]+sin*p.x+cos*p.z-g.p[0])*g.d[0]+(s[2]+cos*p.x-sin*p.z-g.p[1])*g.d[1],y:p.y})
   j.legs.forEach((l,i)=>{for(let q=1;q<5;q++){
    const a=at(l[q]),b=at(l[q+1]),X=b.a-a.a,Y=b.y-a.y
    for(const back of g.l?[0,1]:[0]){
     // The front rail of an oxer lies eleven centimetres lower, in the core and in the picture.
     const rail=back*g.l,mid=g.h-(g.l&&!back?.11:0),u=Math.max(0,Math.min(1,((rail-a.a)*X+(mid-a.y)*Y)/(X*X+Y*Y||1)))
     const over=(a.a-rail)*(b.a-rail)<=0?a.y+Y*((rail-a.a)/(X||1))-mid:9,near=(over<0?over:Math.hypot(a.a+u*X-rail,a.y+u*Y-mid))-pole-thick[q-1]
     if(near<gap){gap=near;where=`${legs[i]} ${parts[q-1]} at the ${back?'back':'front'} rail, ${((t-e.tick)/120).toFixed(2)} s`}
    }
   }})
  }
  const said=events.filter(q=>(q.type===Happens.Rattle||q.type===Happens.Rail)&&q.tick>=e.tick&&q.tick<=end+5).map(q=>`${q.type===Happens.Rattle?'touch':'DOWN'} ${legs[q.limb??0]}`).join(', ')
  out.push({jump,fence:g.num,high:g.h,wide:g.l,gap,where,said})
 }
 return out
}
if(process.argv[1]?.endsWith('rails.ts')){
 const o={rider:'good',seed:1,site:5,tall:150,horse:0,most:14000,...JSON.parse(process.argv[2]??'{}')},run=kept(o)
 for(const b of brushes(run,await skeleton(run,o.horse)))console.log(`${String(b.jump).padStart(2)} fence ${String(b.fence).padEnd(2)} ${b.high.toFixed(2)} x ${b.wide.toFixed(2)} ${(100*b.gap).toFixed(1).padStart(6)} cm  ${b.where.padEnd(42)} ${b.said}`)
}
