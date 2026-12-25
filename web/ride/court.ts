// The way round a dressage court from version 28 on. The horse goes sideways there in
// earnest, so whoever follows the line for the rider steers by where he goes and not by
// where he looks. The same line serves the help of the game and the test riders.
import {ahead,angle} from '../sim'
import {packAssists,unpackAssists} from '../../content/ride-events'
import type {Movement} from '../../content/tests'
export const court=28 // the first version with a schooled horse, sim/old/29/ride29.cpp now
const clip=(x:number,a=-1,b=1)=>Math.min(b,Math.max(a,x))
// Which side of him the middle of the court is on, 1 right.
export const insideAt=(s:Float32Array,u=s[1],v=s[2])=>-u*Math.cos(s[3])-(30-v)*Math.sin(s[3])>0?1:-1
// What the word for a turn is worth in the simulation, radians a second.
const full=(speed:number)=>Math.min(1.21,5.95/Math.max(1,speed))
// The help with the hands holds a little on every rein, and a horse that stands does not walk
// on while a rein is held: whoever halted with it could not leave X again. So the help
// rests until he is on his way. Each step of a ride keeps its own help, and a replay does the same.
export function helpInTest(help:number,s:Float32Array){
 if(s[6]!>1||s[6]===1&&s[4]!>1)return help
 const a=unpackAssists(help);return a.takeOff||!a.balance?help:packAssists({...a,balance:false},court)
}
// Metres from the letter of a halt within which it counts.
export const atLetter=4
export function followTest(s:Float32Array,m:Movement,j:number){
 // About the inner hind foot there is no line to follow: he turns until he is round.
 if(m.special===3)return s[45]===3||s[4]<3.3?m.lead:m.lead*.25
 const d=Math.max(2.2,s[4]*.85),p=ahead(m.path,j,d),far=Math.hypot(p[0]-s[1],p[1]-s[2])
 if(far<.6)return 0
 const goes=s[3]+Math.atan2(s[39],Math.max(1.2,s[4])),off=angle(Math.atan2(p[0]-s[1],p[1]-s[2])-goes)
 return clip(2*Math.sin(clip(off,-1.4,1.4))/Math.max(d,far)*s[4]/full(s[4]))
}
