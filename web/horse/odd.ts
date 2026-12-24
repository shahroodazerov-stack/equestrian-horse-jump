// No two strides alike. A machine repeats itself, a horse never: one stride comes up higher, in
// the next the head goes a little deeper, an ear wanders off, and all his life he is stiffer on
// one side and drags the toe of the same hind foot. Every one of these is too small to be
// named. Taken away together they leave a loop, and everybody sees a loop.
//
// Chance comes from the clock and the number of the horse, as in life.ts: a slow curve that
// goes from one throw of the dice to the next and never keeps step with the stride. A replay
// and a seek throw the same dice.
import {clip} from '../mesh'
import type {Course} from '../../content/courses'
import {add,bell,stumble,type Mood} from './reactions'
import {study} from './pace-change'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const die=(a:number,b:number)=>{const x=Math.sin(a*12.9898+b*78.233+4.1)*43758.5453;return x-Math.floor(x)}
// From -1 to 1, a new throw every `every` seconds.
export const drift=(t:number,every:number,seed:number,kind:number)=>{
 const x=t/every+die(seed+kind,.7),n=Math.floor(x);return 2*(die(seed+kind*1.7,n)*(1-smooth(x-n))+die(seed+kind*1.7,n+1)*smooth(x-n))-1
}
// What this horse was born with: which side is the stiff one and by how much, which ear is never
// quite with him and which hind foot is lazy.
export function habits(seed:number){
 const side=die(seed,11)<.5?-1:1
 return {stiff:side*(.45+.55*die(seed,12)),ear:die(seed,13)<.5?0:1,foot:die(seed,14)<.62?(side>0?2:0):(side>0?0:2),lazy:.35+.65*die(seed,15)}
}
export function uneven(m:Mood,s:Float32Array,free:number,t:number,seed:number,c:Course,version:number){
 if(study.off||c.mode===1||version<22&&c.mode!==2)return
 const v=s[4],w=free*smooth(v/1.2);if(!w)return
 const {stiff,ear,foot,lazy}=habits(seed),near=1-.7*smooth(clip(s[36])/.5),phase=2*Math.PI*s[7],d=(every:number,kind:number)=>drift(t,every,seed,kind)
 // From one stride to the next.
 m.bounce+=.17*w*d(.71,1);m.nod+=.36*w*d(.83,2);m.lilt+=.17*w*d(.93,3);m.late+=.13*w*d(1.13,4)
 m.neck+=.027*w*d(1.9,5);m.head+=.018*w*d(1.4,6);m.step+=.075*w*near*d(.67,7);m.up+=.004*w*d(1.6,8)
 m.bend+=.032*w*near*d(2.7,9);m.face+=.020*w*d(1.7,10);m.swing+=.008*w*near*d(3.1,11);m.bank+=.007*w*d(1.5,12)
 m.swish+=.20*w*d(1.2,13);m.flag+=.07*w*d(2.3,14)
 // For life. The stiff side is the one he will not bend: he carries his head a little across.
 m.bend-=.020*w*stiff;m.tilt+=.012*w*stiff;m.swing+=.007*w*stiff;m.roll+=.011*w*stiff*Math.cos(phase-1.1);m.curl[foot]-=.16*w*lazy
 // The ear.
 m.ears[ear]-=near*w*(.10+.32*smooth(.5+1.2*d(1.7,15)));m.ears[1-ear]-=near*w*.16*smooth(.3+1.2*d(2.2,16))
 // Once in a while. A thing happens in a stretch of so many seconds, or it does not.
 const once=(every:number,takes:number,kind:number)=>{const x=t/every+die(seed,kind),n=Math.floor(x);return {age:(x-n)*every-die(seed+kind,n)*(every-takes),a:die(seed+kind+.31,n),b:die(seed+kind+.73,n)}}
 const calmly=w*(1-smooth(clip(s[36])/.25))
 // A half step where the ground is not level: that shoulder drops for a moment, and it is over.
 const trip=once(c.mode===2?19:31,1.2,21);if(trip.age>0&&trip.age<1.2&&trip.a<(c.mode===2?.75:.30))add(m,stumble(trip.age,.10+.12*trip.b,trip.b*7%1<.6?(trip.b<.5?1:3):(trip.b<.5?0:2)),calmly)
 // A fly on the neck: he shakes it off without missing a beat.
 const fly=once(37,1.6,22),on=fly.a<.65?calmly*bell(fly.age,.16,.34,.45):0
 if(on){const q=Math.sin(21*fly.age),late=Math.sin(21*fly.age-1.1);m.tilt+=.085*on*q;m.bend+=.020*on*late;m.neck-=.045*on;m.lid+=.4*on;m.ears[0]+=on*(-.25+.30*late);m.ears[1]+=on*(-.25-.30*late)}
}
