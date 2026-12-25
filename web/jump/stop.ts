// How he stops when he says no at speed. The core slows him down by up to one and a half times his weight and lets the
// hind feet stand where they happen to be, so he came to a halt over two hind legs that lay two metres
// behind him. A horse does it the other way round: he throws both hocks under his belly in one hop, sits down
// on them, plants the forelegs in front of him and hangs back while all four plough through the sand. When it is over
// his weight swings forward again. Where he stands in the end is where the core has him.
import {clip} from '../mesh'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// t: seconds since the refusal. until: how many he needs to stand. hard: 0 to 1, how much way there was to lose.
export type Halt={t:number,until:number,hard:number}
// from: metres a second at the refusal, far: metres to the fence. The rate is the one of the core.
export function halt(t:number,from:number,far:number):Halt|undefined{
 if(far>20)return
 const until=from/clip(from*from/(2*Math.max(.36,far-1.05)),4.8,15),hard=smooth((from-2.6)/2)
 return hard&&t>=0&&t<until+.8?{t,until,hard}:undefined
}
// How far a hind foot is where he throws it, and how high it is carried there: metres ahead of the core's place, up, and a
// share of the whole way. One comes a twentieth of a second after the other. first: the one that has to go the shorter way.
export function tucks({t,until,hard}:Halt,ahead:number,first:boolean){
 const goes=smooth((t-(first?.01:.05))/.17),w=hard*goes*(1-smooth((t-until-.10)/.45)),way=(first?-.36:-.44)-ahead
 return {ahead:way*w,up:hard*.17*4*goes*(1-goes)*smooth((Math.abs(way)-.08)/.5),share:w}
}
// Metres that his weight hangs behind his feet, below nought, and a hand's breadth past them when it comes forward.
export const hangs=({t,until,hard}:Halt)=>hard*(-.17*smooth((t-.03)/.18)*(1-smooth((t-until+.03)/.36))+.03*smooth((t-until-.12)/.25)*(1-smooth((t-until-.36)/.42)))
// ---- What it does to the ground ----------------------------------------------------
// A hoof that slides: from where and when, which way, how fast, how much slower every second, and for how long.
export type Furrow={x:number,v:number,dir:number,tick:number,limb:number,speed:number,rate:number,seconds:number}
export type Slide={tick:number,x:number,v:number,dir:number,from:number,far:number}
// The hind feet plough until he stands. A forefoot digs in where it comes down and gives way for a hand's breadth. On top of the brake the sand
// takes 1.7 m/s from him in every second: without that the furrow ran 28 cm out ahead of the hoof that makes it.
const SAND=1.7
export function furrows(slide:Slide,step?:{x:number,v:number,tick:number,limb:number}):Furrow[]{
 const {tick,x,v,dir,from,far}=slide,all=halt(0,from,far);if(!all||all.hard<.25)return []
 const rate=from/all.until+SAND,f=Math.sin(dir),b=Math.cos(dir),after=(t:number)=>from*t-.5*rate*t*t
 if(step){const t=(step.tick-tick)/120,speed=from-rate*t;return t<0||speed<.8?[]:[{...step,dir,speed:speed*.8,rate:speed*.8/.14,seconds:.14}]}
 return ([[0,.19,-.36,-.167],[2,.22,-.44,.167]] as const).flatMap(([limb,starts,ahead,side])=>{
  const on=after(starts)+ahead,seconds=from/rate-starts
  return seconds<.03?[]:[{x:x+f*on+b*side,v:v+b*on-f*side,dir,tick:tick+120*starts,limb,speed:from-rate*starts,rate,seconds}]
 })
}
