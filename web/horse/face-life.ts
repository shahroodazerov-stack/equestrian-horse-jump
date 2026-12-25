// What never stops in the face of a horse that breathes and has a bit in his mouth. The nostrils open with
// every breath, at the canter one breath to a stride, and stay wide and red long after the finish. When he snorts the wing of
// the nostril flutters. He chews, and the muscle on the cheek draws together under the skin
// while the hollow over the eye fills, for the end of the lower jaw moves up into it. Now and then the upper
// lip twitches by itself. Everything is a function of clock, stride and mood: a seek shows the same face.
//  x  nostril  0 shut to a comma, .25 as it is built, 1 round and wide
//  y  flutter  of its wing, -1 to 1
//  z  lip      the upper one is drawn up, below nought to the side
//  w  chew     how hard he bites just now
import * as T from 'three'
import {clip} from '../mesh'
import type {Mood} from './reactions'

const smooth=(x:number)=>{const t=clip(x);return t*t*(3-2*t)},die=(a:number,b:number)=>{const x=Math.sin(a*12.9898+b*78.233+2.9)*43758.5453;return x-Math.floor(x)}
export const still=()=>new T.Vector4(.25,0,0,0)
// breath from coat.ts, blown from sweat.ts, chew from attention.ts.
export function living(out:T.Vector4,t:number,seed:number,{breath,speed,blown,chew,mood,air}:{breath:number,speed:number,blown:number,chew:number,mood:Readonly<Mood>,air:number}){
 const run=smooth((speed-2.6)/2.4),deep=.5+.5*breath,tired=blown*(1-.6*run)
 // At rest hardly to be seen, in the canter a third of the way at every stride, and afterwards he pumps.
 let wide=.17+.13*deep+run*(.20+.42*deep)+tired*(.34+.34*deep)+.42*mood.nostril+.30*mood.heave*deep+.10*clip(air)
 wide-=.35*mood.puff*(.5+.5*Math.sin(2*Math.PI*11*t))
 const flap=mood.puff*(.75*Math.sin(2*Math.PI*17*t)+.25*Math.sin(2*Math.PI*29*t+1))
 // Every few seconds two or three quick pulls of the lip, on the move half as often.
 const every=6.7,x=t/every+die(seed,3),n=Math.floor(x),age=(x-n)*every-die(seed+.4,n)*(every-1.2),on=die(seed+.8,n)>.35+.35*run&&age>0&&age<.95?Math.sin(Math.PI*age/.95):0
 out.set(clip(wide,0,1.2),flap,on*Math.sin(2*Math.PI*(2.7+die(seed+.1,n))*age)*(1-.4*run),clip(chew,0,1.2));return out
}
