// A forefoot gives way as he comes down, and he pecks: the nose goes to the ground, the knees with it, and for a moment
// he carries himself on nothing. reactions.ts (stumble) shows that. What comes after it is here. The core calls him all on
// the forehand and strung out for two seconds more, and both signs together held his withers 30 cm down: he crept on
// over bent knees like a cat. A real horse gets his forelegs in front of him and throws himself up in the very next stride,
// or he falls. So the two signs let go of him while he gets up, and come back when he has found his canter.
import {clip} from '../mesh'
import {Happens} from '../../content/ride-events'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Seconds for which a stumble of this size, 0 to 1, has him down. The core counts the same.
export const down=(size:number)=>.34+.5*size
// How far the signs have let go, 0 to 1, so many seconds after the stumble began. The trunk comes up on the forelegs first,
// forty kilos of head and neck swing up after it: all at once and the poll flew up at 8 m/s.
const goes=(time:number,size:number,from:number,long:number)=>smooth(size/.35)*smooth((time-from*down(size))/long)*(1-smooth((time-2)/1.4))
export const getsUp=(time:number,size:number)=>goes(time,size,.45,.40),liftsHead=(time:number,size:number)=>goes(time,size,.60,.80)
type Told={type:number,tick:number,limb?:number,value?:number}
// The same for the state: what is left of the signs in his trunk and in his neck, 1 for all of it. A hind leg that gives way
// is only a hip and never takes his forehand down.
export function left(tick:number,events:readonly Told[]=[]){
 let body=0,neck=0
 for(let i=events.length-1;i>=0;i--){
  const e=events[i],t=(tick-e.tick)/120;if(t<0)continue;if(t>3.4)break
  if(e.type===Happens.Stumble&&(e.limb??1)%2){body=Math.max(body,getsUp(t,e.value??0));neck=Math.max(neck,liftsHead(t,e.value??0))}
 }
 return {body:1-.85*body,neck:1-.85*neck}
}
