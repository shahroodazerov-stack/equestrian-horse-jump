// A horse that says no at a canter, on whatever riding the core is: somebody rides him well up to a fence of Paris and then
// steers beside it or lets everything go. With a horse that trusts nobody one of these ways always leads to a stop.
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {newest} from '../../web/riding-core'
import {Happens,packAssists} from '../../content/ride-events'
import {coursesAt} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {Rider,skills} from '../riding/players'

const ways=(['keyboard','near'] as const).flatMap(who=>[3,2,5,6].flatMap(fence=>[[9,1],[10,.5],[9,-1],[10,-.5],[7,1],[7,-1],[12,0]].map(([far,steer])=>({who,fence,far,steer}))))
// The first one with more than so many metres a second at that moment, straight in front of the fence and not beside it.
export const refusal=(wasm:WebAssembly.Module,version=newest(0),least=4.6)=>ridden(wasm,version,least,false)
// And the first one who ducks out beside it.
export const swerve=(wasm:WebAssembly.Module,version=newest(0))=>ridden(wasm,version,4,true)
function ridden(wasm:WebAssembly.Module,version:number,least:number,out:boolean):{run:Run,at:number}{
 for(const {who,fence,far,steer} of ways){
  const c=raised(coursesAt(5)[0],150),skill=skills[who],help=packAssists(skill.help),r=new Run(wasm,c,0,help,0,3,undefined,{version,mount:{...neutral,courage:5,trust:15}}),man=new Rider(c,skill,'1')
  const no=()=>r.rec.events.find(e=>e.type===(out?Happens.RunOut:Happens.Refusal))
  while(!r.finished&&r.s[0]<6000&&!no()&&r.s[24]<=fence){const k=man.ride(r.s);if(r.s[24]===fence&&r.s[21]<far&&r.s[19]<0){k[0]=steer;if(!steer)k.fill(0,1,4)}r.step(k)}
  const e=no();if(!e)continue
  if(!out){
   if(e.side||!e.approach||e.approach[0]<least||e.approach[2]>8)continue
   const g=c.g[e.index!],middle=(r.s[1]-g.p[0])*g.d[0]+(r.s[2]-g.p[1])*g.d[1];if(middle>-1.2)continue
  }else if(r.s[4]<least)continue
  while(!r.finished&&r.s[0]<e.tick+(out?420:240)){const k=empty();k[6]=help;r.step(k)}
  const d=structuredClone(r.finish(r.finished?0:6));d.c=c
  return {run:new Run(wasm,c,0,d.help,0,3,d),at:e.tick}
 }
 throw Error('He goes over everything')
}
