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
// 1 for who comes down on his feet, down to 0 for who has just gone on his nose: he can't sit down behind, nor throw up his neck, while he is down in front.
export function upright(tick:number,events:readonly Told[]=[]){
 let on=1
 for(let i=events.length-1;i>=0;i--){
  const e=events[i],t=(tick-e.tick)/120;if(t<0)continue;if(t>1.2)break
  if(e.type===Happens.Stumble&&(e.limb??1)%2)on=Math.min(on,1-smooth((e.value??0)/.35)*smooth((t+.03)/.05)*(1-smooth((t-.8)/.4)))
 }
 return on
}
// ---- What it does to him ---------------------------------------------------------------
// The body goes down by the size of the stumble. The fright does not: a nose at the sand is a fright, however small the core calls
// it. Both ears fall back while he hangs there, and the everyday life of his ears is out of it: one of them stood pricked before.
// When he has his feet again one ear stays with his rider for a good second, the other goes ahead to what comes next, his eye is
// wide, and he blows out once. With the next take-off he has forgotten it.
export type Fright={much:number,ears:readonly [left:number,right:number],lid:number,white:number,nostril:number,heave:number,puff:number}
const swell=(t:number,a:number,b:number,c:number)=>t<=0?0:smooth(t/a)*(1-smooth((t-a-b)/c))
export function fright(time:number,size:number,left:boolean):Fright{
 const f=smooth(size/.45),d=down(size),low=swell(time,.11,d-.18,.26),later=time-d,on=1-smooth((later-1.15)/.6),listens=-.72*low-.50*(1-low),ahead=-.72*low+.55*(1-low)
 return {much:f*smooth(time/.08)*on,ears:left?[listens,ahead]:[ahead,listens],lid:-.45*f*swell(time-.04,.12,d+.15,.8),white:.8*f*swell(time-.04,.12,d,.7),
  nostril:.85*f*swell(later+.10,.25,.5,.9),heave:.55*f*swell(later+.15,.3,1.1,1.2),puff:.9*f*swell(later-.42,.05,.10,.30)}
}
// The last one of the ride at this tick, if he still feels it.
export function scared(tick:number,events:readonly Told[]=[]):Fright|undefined{
 let again=1
 for(let i=events.length-1;i>=0;i--){
  const e=events[i],t=(tick-e.tick)/120;if(t<0)continue;if(t>3)break
  if(e.type===Happens.TakeOff)again=Math.min(again,1-smooth(t/.12))
  if(e.type===Happens.Stumble&&(e.limb??1)%2){const f=fright(t,e.value??0,(e.limb??1)<2);return f.much&&again?{...f,much:f.much*again}:undefined}
 }
 return undefined
}
