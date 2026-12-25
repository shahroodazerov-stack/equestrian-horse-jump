// How one walks towards a place, for approach.ts and its test.
import type {Course,P} from '../../../content/courses'
import {neutral} from '../../../content/horse'
import {Run} from '../../run'
import type {Controls} from '../../sim'
import {bare} from '../honour/march'
// A ride of its own that nobody sees or keeps. No fence stands in it, and he goes round and round
// on a large volte from where the ride begins, so that no board stops him.
const wide=11
export function walker(core:WebAssembly.Module,c:Course,horse:number,version:number):Run{
 const run=new Run(core,bare(c),horse,1,0,0,undefined,{version,mount:neutral}),[x,y]=c.spawn,line:P[]=[]
 const side=x>0?-1:1,to=c.yaw+side*Math.PI/2,mid=[x+wide*Math.sin(to),y+wide*Math.cos(to)]
 for(let a=0;a<6*Math.PI;a+=.06){const b=to+Math.PI+side*a;line.push([mid[0]+wide*Math.sin(b),mid[1]+wide*Math.cos(b)])}
 run.follow=true;run.line=line;run.j=0;return run
}
// `s` is the state of the horse. He is asked to walk until he does, and up a
// hill he feels the leg.
export const walk=(s:ArrayLike<number>):Controls=>[s[4]<1.3?.5:0,0,0,0,0,s[0]%12||s[5]===1?0:s[5]<1?1:2,1,0]
// How far the gate is open for the ear after so many seconds, from 0 to 1. Behind the gate the
// stand is as loud as it gets after twelve.
export const near=(t:number)=>.55*Math.min(1,Math.max(0,t/12))**1.5
