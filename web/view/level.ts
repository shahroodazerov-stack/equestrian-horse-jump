// A bank or a drop is an edge in the ground: under the horse it rises or falls by a metre
// within a fifth of a second. He himself goes over it in one clean arc, but his height is
// told in two numbers, the ground under him and how high he is above it, and the lenses
// followed the first of the two at seven metres a second. Here the edge is drawn out into a
// slope for them, and what that takes from the ground is given to his height above it. It
// follows from the place alone, so a replay may seek anywhere.
import {stepsAt,terrain,type Course} from '../../content/courses'
import {heightOn,liftOn} from '../wild-relief'
export const slope={
 long:23,    // metres that the lens takes for an edge: he gallops at ten a second from riding 27 on
 calm:52,    // the same with reduced motion, long enough for a horse who gallops at ten metres a second
 behind:4,   // metres that the middle of them lies behind the horse, on the way to the lens
 still:0,    // the same with reduced motion, where the lens doesn't look down after him
 eye:14,     // metres that its look takes for the edge, around the horse himself
 look:[.8,.2] // how much of the way it looks after him while he is lower than it thinks, and higher. High up he is in the picture anyway
}
// So many places are asked, and each one takes in the ground up to the next, or the lens would climb a stair.
const parts=16,share=Array.from({length:parts},(_,i)=>(1-Math.cos(2*Math.PI*(i+.5)/parts))/parts)
const after=(d:number)=>d*slope.look[d<0?0:1]
// Only riding since version 25 knows steps, and only its courses have any.
export function level(c:Course,s:Float32Array,calm=false):{s:Float32Array,look:number}{
 const long=calm?slope.calm:slope.long,behind=calm?slope.still:slope.behind
 if(!c.steps?.length)return {s,look:0}
 const x=s[1],v=s[2],dx=Math.sin(s[3]),dv=Math.cos(s[3]),reach=behind+long*(.5+1.6/parts)+.5
 const near=c.steps.some(q=>{const a=(x-q.p[0])*q.d[0]+(v-q.p[1])*q.d[1],b=Math.abs((x-q.p[0])*q.d[1]-(v-q.p[1])*q.d[0]);return a>-reach&&a<q.l+q.flat+q.back+reach&&b<q.w/2+1.5*Math.abs(q.h)+.3+reach})
 if(!near)return {s,look:0}
 const wide=(long:number,behind:number)=>{let sum=0;for(let i=0;i<parts;i++){const m=((i+.5)/parts-.5)*long-behind;sum+=share[i]*stepsAt(c,x+dx*m,v+dv*m,1.6*long/parts)}return sum}
 const ground=wide(long,behind),off=terrain(x,v)+liftOn(c,x,v)+ground-s[33],out=s.slice()
 out[33]+=off;out[17]-=off
 return {s:out,look:calm?0:after(wide(slope.eye,0)-ground)}
}
// The ground under the lens and on the way to him, with every edge drawn out by three
// metres to both sides, or the lens would hop as the edge passes below it.
export const rounded=(c:Course,x:number,v:number)=>heightOn(c,x,v)+(c.steps?.length?stepsAt(c,x,v,3)-stepsAt(c,x,v):0)
