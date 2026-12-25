// Where the music of the freestyle should be: with the figure that he rides, and with how long
// that still takes him, so that the bar that leads on can be played in time.
import type {Judge} from '../dressage'
import {partOf,parts} from '../score'
import type {Figure} from './freestyle'
export function figure(j?:Judge,s?:ArrayLike<number>):Figure{
 if(!j||!s)return {part:0,left:Infinity}
 const part=partOf(j.index),next=parts[part+1]?.from??Infinity;if(j.done||j.index<next-1)return {part,left:Infinity}
 const m=j.m;if(!m)return {part,left:Infinity}
 const speed=Math.max(.6,s[4])
 // A pirouette takes about five seconds, and a circle ends where it began.
 if(m.special===3)return {part,left:(1-Math.min(1,Math.abs(j.round)/6.1))*5}
 if(m.name.includes('20 m circle'))return {part,left:Math.max(0,1.9*Math.PI-j.travel)*9.2/speed}
 if(!m.gait)return {part,left:Infinity}
 const p=m.path;let way=Math.hypot(p[Math.min(j.j+1,p.length-1)][0]-s[1],p[Math.min(j.j+1,p.length-1)][1]-s[2])
 for(let i=j.j+1;i<p.length-1;i++)way+=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1])
 return {part,left:way/speed}
}
