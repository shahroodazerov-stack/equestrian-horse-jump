// A scene changes its mind from one moment to the next. A horse does not. All
// that a scene wishes for passes through here and arrives a little later.
import type * as T from 'three'
import type {Wish} from '../loose'

const slow=['heed','near','level','pin','lip','chew','open','doze','flare','blow','lean','stretch'] as const
export function settle(rate=6.5,ear=13){
 const now:Partial<Record<(typeof slow)[number],number>>={},at:{look?:T.Vector3,reach?:T.Vector3}={},heard:[number,number]=[0,0],from:[T.Vector3|undefined,T.Vector3|undefined]=[undefined,undefined]
 let first=true
 return (dt:number,w:Wish):Wish=>{
  const k=first?1:1-Math.exp(-dt*rate),e=first?1:1-Math.exp(-dt*ear),out:Wish={...w}
  for(const key of slow){const goal=w[key]??0;now[key]=(now[key]??0)+(goal-(now[key]??0))*k;out[key]=now[key]}
  for(const key of ['look','reach'] as const){
   // Where nothing drew it before, there is nothing to come from.
   const goal=w[key],idle=(key==='look'?now.heed:now.near)!<.02;if(goal)at[key]=at[key]&&!idle?at[key]!.lerp(goal,k):goal.clone()
   out[key]=at[key]?.clone()
  }
  for(const s of [0,1] as const){const p=w.hark?.[s];if(p)from[s]=p.clone();heard[s]+=((p?w.harken?.[s]??1:0)-heard[s])*e}
  out.hark=[from[0],from[1]];out.harken=[heard[0],heard[1]];first=false;return out
 }
}
