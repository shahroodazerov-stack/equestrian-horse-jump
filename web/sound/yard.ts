// What is heard at the ring at home, besides the birds: somebody with a broom, a bolt and
// a bucket at the half doors, the smith on some days, a tractor behind the wood, and the
// horses in the barn, who call after the one that has just left them. Each thing comes
// from where it stands (web/home/plan.ts). Plain numbers by the second of the ride, so
// that a seek hears the same yard again. nature.ts plays it.
import {barn,doors} from '../home/plan'
import {mix} from './takes'
export type Noise='sweep'|'latch'|'bucket'|'hammer'|'tractor'|'neigh'
export type Sound={at:number,sound:Noise,take:number,db:number,pan:number,near:number}
// Something may happen every so many seconds. After 18 of them the round begins again.
export const beat=3.6
const round=18
type Source={sound:Noise,x:number,z:number,
 // How loud it is ten metres away.
 db:number}
const {hypot,log10,max,min}=Math
// Somebody works for a while and stops for longer. A noise that never ends is a machine.
export function sourceOf(k:number):Source|undefined{
 const n=k%round,turn=Math.floor(k/round),h=mix(k*4241+977),door=doors[(h>>>5)%doors.length],face=barn.x1+.6
 // He rides in, and one of his friends lets him know.
 if(!k||n===16&&turn%2)return {sound:'neigh',x:face,z:door,db:-23}
 if(n>1&&n<8)return {sound:'sweep',x:barn.door+2.9,z:barn.z1+3.1,db:-29}
 if(n===9)return {sound:'latch',x:face,z:door,db:-27}
 if(n===10)return {sound:'bucket',x:face-1.5,z:door+1,db:-26}
 if(n>11&&n<15&&turn%3===1)return {sound:'hammer',x:barn.x0-14,z:barn.z0-9,db:-23}
 if(n===12&&turn%3===2)return {sound:'tractor',x:-120,z:150,db:-19}
}
// How something at x and z sounds from the saddle: the half of its level with every
// doubling of the distance, and on which side of the horse it is.
export function from(s:ArrayLike<number>,x:number,z:number){
 const dx=x-s[1],dv=-z-s[2],d=hypot(dx,dv)
 return {d,db:-20*log10(max(8,d)/10),pan:d<1?0:(dx*Math.cos(s[3])-dv*Math.sin(s[3]))/d*.8*min(1,d/9)}
}
// Number k of a ride. `small` is what the wind of the pace and the rain cover.
export function yardOf(k:number,s:ArrayLike<number>,small:number,rain:number):Sound|undefined{
 const q=sourceOf(k);if(!q||rain>.35&&q.sound!=='neigh'&&q.sound!=='hammer')return
 const h=mix(k*7013+31),f=from(s,q.x,q.z)
 // A broom keeps its beat. Everything else comes when it comes.
 return {at:(k+(q.sound==='sweep'?.1:.1+.6*((h>>>8)%64)/63))*beat,sound:q.sound,take:(h>>>16)%24,db:q.db+f.db+small,pan:f.pan,near:max(0,1-f.d/110)}
}
// The trainer calls across the ring. At eight metres she is as loud as on the page of a
// lesson, at sixty she is still understood, but one hears where she stands.
export function calls(s:ArrayLike<number>,x:number,z:number){
 const {d,pan}=from(s,x,z),t=min(1,max(0,(d-8)/62))
 return {pan:pan*.75,db:-7.5*t**.7,cut:9000-4800*t}
}
