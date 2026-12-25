// What each joint of the hand does in each shape. Degrees: a finger closes with
// plus, `Out` spreads it to the side of the thumb, `Roll` turns it about itself.
// 0 is a straight finger in line with the hand. The three joints of a finger are
// the knuckle, the middle and the end. What holds a thing is worked out by
// tools/assets/yard/hand-poses.py against the thing itself, the rest is by eye.
// The last four say which spot of the hand lies on `at`, in millimetres, and how
// far a thing lies aslant in it.
import {solved,wrapRounds,flatRounds} from './hand-own-poses'
export const fingers=['thumb','index','middle','ring','little'] as const
export const joints:string[]=[...fingers.flatMap(k=>[k+'1',k+'2',k+'3',k+'Out',k+'Roll']),'cup','roll','seatX','seatY','seatZ','skew']
export type Pose=number[]
export type Shape='rest'|'flat'|'wrap'|'brush'|'strap'|'pick'|'clip'|'rope'|'offer'|'under'|'rein'
type Row=[knuckle:number,middle:number,end:number,out:number,roll?:number]
const pose=(thumb:Row,index:Row,middle:Row,ring:Row,little:Row,cup=0,seat=[58,-24,4]):Pose=>[...[thumb,index,middle,ring,little].flatMap(r=>[r[0],r[1],r[2],r[3],r[4]??0]),cup,0,...seat,0]
const table=(rounds:readonly number[],name:string,last?:string)=>(round:number):Pose=>{
 const list=rounds.map(r=>solved[name+r]);let i=0;while(i<rounds.length-1&&round>rounds[i+1])i++
 const a=list[i],b=list[i+1]??(last?solved[last]:a),end=i+1<rounds.length?rounds[i+1]:rounds[i]*4,t=Math.min(1,Math.max(0,(round-rounds[i])/(end-rounds[i])));return a.map((x,k)=>x+(b[k]-x)*t)
}
const wrap=table(wrapRounds,'wrap'),bent=table(flatRounds,'flat','flat')
// Pressed on the coat the fingers lie straighter and spread a little.
const pressed=(p:Pose,press:number)=>{const q=[...p];q[8]+=2*press;q[18]-=1.5*press;q[23]-=3*press;return q}
const rest=pose([6,10,14,-2,-6],[14,26,13,3],[21,32,17,0],[27,37,19,-3],[31,33,15,-8],5),offer=pose([-24,4,-4,-26,22],[-4,3,1,3],[-3,5,2,0],[-1,6,3,-3],[2,8,3,-8],10)
export const shapes:Record<Shape,(round?:number,press?:number)=>Pose>={
 rest:()=>rest,
 // With a radius the fingers follow a round shoulder or neck.
 flat:(round,press=0)=>pressed(round?bent(round):[...solved.flat],press),
 wrap:(round=.035)=>wrap(round),
 brush:()=>[...solved.brush],strap:()=>[...solved.strap],pick:()=>[...solved.pick],clip:()=>[...solved.clip],rope:()=>[...solved.rope],rein:()=>[...solved.rein],under:()=>[...solved.under],
 offer:()=>offer
}
