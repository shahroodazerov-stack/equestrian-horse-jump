// The end of the lap. Whoever is in front has waited, the others come up beside him, and they
// greet the stand together: that is the last picture of the evening. It begins with a cut, so they
// are where the ring has room for it. Pure geometry, tried on every course.
import type {Course,P} from '../../../content/courses'
import {free,open} from '../ground'
import type {At} from '../replay/stock'
import {straightened,type Emptied} from './crew'
import {along,stride,type Lane} from './place'
const {sin,cos,tan,min,max,abs,hypot,atan,atan2,PI}=Math
// Metres from one horse to the one beside him, and how much free ground there has to be round each.
export const apart=2.3,wants=1.25
// So many metres they canter in this picture, and want free ground on.
export const needs=45
// How far the others are behind him when it begins, and how far they stay: nobody rides level like
// soldiers. And whoever is not one of them follows at a distance.
export const late=1.7,follows=8
const behind=.45
// How fast: whoever is in front sits a little deeper, and the others come up beside him.
export const abreast=(first:boolean,most:number,own:number)=>({most:first?min(most,-.35):min(1,most+.5),gap:behind,level:!first,own})
// The last seconds of your ride: he sits down and lets you come up to so many metres.
export const wait={seconds:4.5,gap:4.2,pace:-.5}
// Seconds of this picture: he thanks you with his hand on his heart, you answer, and then all of them
// have an arm up for the stand.
export const says={first:.4,answer:.9,all:4.75}
// How long the ride before it is at most, and after how many seconds of it without a greeting he greets the
// stand by himself.
export const rode=30,quiet=[6,13] as const
// Who rides beside whom, by his place in the line: from the stand inwards, and you are always on the
// side of the lens. The second comes up to you if you have won, and the third has both beside him.
export const company=(mine:number,all:number):number[]=>all<2?[]:mine===0?[1,0]:mine===2?[1,0,2]:[mine-1,mine]
// The first place on the way where so many have room beside each other and the lens before them, and how far in from
// them it goes: over the ears of the horse and past them, or they would hide the rider with every stride. Where the
// ring is narrow it has to stay nearer.
export type Spot={at:number,inside:number}
export function place(c:Course,l:Lane,n:number):Spot|undefined{
 const last=end(l);for(const inside of [1.8,.9])for(let at=first;at<last;at+=2)if(fits(c,l,n,at,inside))return {at,inside}
}
const first=late+follows*2+1,end=(l:Lane)=>l.way.length*stride-needs-ahead-3,spot=(l:Lane,d:number,k:number):P=>{const {p,yaw}=along(l.way,d);return [p[0]-k*cos(yaw),p[1]+k*sin(yaw)]}
// In a bend the one outside would have to run, and the one inside to stand. Only the last metres may begin to turn,
// where the lens is already: many a real ring has no more than fifty metres that are straight. A slant round a fence, twelve degrees over
// all of the picture, nobody sees from in front of them.
const level=(l:Lane,from:number)=>{const yaw=along(l.way,from).yaw;for(let d=from;d<=from+needs+ahead;d+=3)if(abs(sin(along(l.way,d).yaw-yaw))>(d<from+needs-4?.22:.40))return false;return true}
const fits=(c:Course,l:Lane,n:number,from:number,inside:number)=>{
 if(!level(l,from))return false
 for(let d=from-late;d<=from+needs+2;d+=1)for(let k=1;k<n;k++){const p=spot(l,d,k*apart);if(free(c,p[0],p[1])<wants)return false}
 for(let d=from-1;d<=from+needs+1;d+=.5){const [x,v]=spot(l,d+ahead,(n-1)*apart+inside),p=spot(l,d,(n-1)*apart/2);if(free(c,x,v)<.55||!(open(c,[x,tall,-v],[p[0],1.9,-p[1]])>.05))return false}
 return true
}
// The same where the fences of the class stand in the way: the crew takes away as few of them as it can.
export function made(c:Course,e:Emptied,l:Lane,n:number):{crew:Emptied,spot:Spot}|undefined{
 const all:{at:number,all:P[]}[]=[];for(let at=first;at<end(l);at+=4)if(level(l,at)){const q:P[]=[];for(let d=at-late;d<=at+needs+2;d+=2)for(let k=0;k<n;k++)q.push(spot(l,d,k*apart));for(let d=at-1;d<=at+needs+1;d+=2)q.push(spot(l,d+ahead,(n-1)*apart+.9));all.push({at,all:q})}
 return straightened(c,e,all,(course,at)=>[1.8,.9].map(inside=>fits(course,l,n,at,inside)?{at,inside}:undefined).find(q=>q))
}
// The lens goes along before them, so many metres ahead and up.
const ahead=7.4,tall=1.8
export function picture(l:Lane,at:number,all:readonly ArrayLike<number>[],aspect:number,t:number,inside:number):{at:At,to:At,fov:number,open:number}{
 const n=all.length,{p,yaw}=along(l.way,at+ahead-.5*t),side=(n-1)*apart+inside,eye:At=[p[0]-side*cos(yaw),tall,-(p[1]+side*sin(yaw))]
 // Whoever is nearer takes more of the picture, so it is measured in angles: from the breast and the nose of each of them on
 // one side to those on the other. On an upright screen the riders are enough.
 const back=yaw+PI,turned=(x:number,v:number)=>{const a=atan2(x-eye[0],v+eye[2])-back;return atan2(sin(a),cos(a))}
 const spots=all.flatMap(q=>(aspect<1?[.1]:[-.2,1.45]).map(d=>{const x=q[1]+d*sin(q[3]),v=q[2]+d*cos(q[3]);return {a:turned(x,v),away:hypot(x-eye[0],v+eye[2])}}))
 const left=min(...spots.map(q=>q.a-.6/q.away)),right=max(...spots.map(q=>q.a+.6/q.away)),near=min(...all.map(q=>hypot(q[1]-eye[0],q[2]+eye[2])))
 // From the knees up, with a hand's breadth over the raised arms.
 const low=atan2(.75-eye[1],near),high=atan2(3.02-eye[1],near),half=max((high-low)/2,atan(tan((right-left)/2)/aspect)),turn=back+(left+right)/2,up=min((low+high)/2,high-half*.86),far=near+.6
 return {at:eye,to:[eye[0]+far*sin(turn),eye[1]+far*tan(up),eye[2]-far*cos(turn)],fov:min(66,2*half*180/PI),open:.014}
}
