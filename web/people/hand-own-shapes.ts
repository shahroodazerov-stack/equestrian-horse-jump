// What each joint of the hand does in each shape. Degrees: a finger closes with
// plus, `Out` spreads it to the side of the thumb, `Roll` turns it about itself.
// 0 is a straight finger in line with the hand. The three joints of a finger are
// the knuckle, the middle and the end. What holds a thing is worked out by
// tools/assets/yard/hand-poses.py against the thing itself, the rest is by eye.
// The next four say which spot of the hand lies on `at`, in millimetres, and how
// far a thing lies aslant in it. The last one: how much of the sky it takes away.
import {solved,wrapRounds,flatRounds} from './hand-own-poses'
export const fingers=['thumb','index','middle','ring','little'] as const
export const joints:string[]=[...fingers.flatMap(k=>[k+'1',k+'2',k+'3',k+'Out',k+'Roll']),'cup','roll','seatX','seatY','seatZ','skew','near']
export type Pose=number[]
export type Shape='rest'|'flat'|'wrap'|'brush'|'strap'|'pick'|'clip'|'rope'|'offer'|'under'|'rein'|'hook'|'feel'
type Row=[knuckle:number,middle:number,end:number,out:number,roll?:number]
const pose=(thumb:Row,index:Row,middle:Row,ring:Row,little:Row,cup=0,near=.15,seat=[58,-24,4]):Pose=>[...[thumb,index,middle,ring,little].flatMap(r=>[r[0],r[1],r[2],r[3],r[4]??0]),cup,0,...seat,0,near]
const table=(rounds:readonly number[],name:string,last?:string)=>(round:number):Pose=>{
 const list=rounds.map(r=>[...solved[name+r],.9]);let i=0;while(i<rounds.length-1&&round>rounds[i+1])i++
 const a=list[i],b=list[i+1]??(last?[...solved[last],1]:a),end=i+1<rounds.length?rounds[i+1]:rounds[i]*4,t=Math.min(1,Math.max(0,(round-rounds[i])/(end-rounds[i])));return a.map((x,k)=>x+(b[k]-x)*t)
}
const wrap=table(wrapRounds,'wrap'),bent=table(flatRounds,'flat','flat')
// Pressed on the coat the fingers lie straighter and spread a little.
const with_=(name:string,near:number):Pose=>[...solved[name],near]
const pressed=(p:Pose,press:number)=>{const q=[...p];q[8]+=2*press;q[18]-=1.5*press;q[23]-=3*press;return q}
const rest=pose([6,10,14,-2,-6],[14,26,13,3],[21,32,17,0],[27,37,19,-3],[31,33,15,-8],5),offer=pose([-2,5,3,-15,16],[-4,3,1,3],[-3,5,2,0],[-1,6,3,-3],[2,8,3,-8],10,.04)
// Round a strap that lies on something: the fingers go in behind it, their middles lie flat under it, the tips come
// out on the other side and close to the palm, as a fist does round something thin, and the thumb lies across them.
const hook=pose([22,26,28,8,-32],[58,99,60,1],[62,101,64,0],[60,105,60,-1],[47,108,50,-4],13,.5,[92,-33,3])
// The search for `under` bent the end of the thumb back against the strap as no thumb does.
const beneath=(()=>{const p=with_('under',.7);p[0]=-14;p[1]=6;p[2]=18;return p})()
// On the back of a brush it bent the end of the thumb by seventy degrees, and from above one saw a stump. A thumb lies along the
// wood, nearly straight, with its nail to be seen.
const onWood=(()=>{const p=with_('brush',.85);p[0]=-15;p[1]=20;p[2]=17;p[3]=13;p[4]=-27;return p})()
// A hand that lies on him and feels what is under it. No finger lies like its neighbour: they are a little apart, each sinks into the
// coat by its own few degrees, and they knead, from the first to the last, slowly, as one does without thinking of it.
const feels=(round:number|undefined,seconds:number):Pose=>{const p=[...(round?bent(round):with_('flat',1))],w=(k:number)=>Math.sin(2*Math.PI*(seconds*.21-.14*k))
 for(const [f,out,knuckle,middle,end] of [[1,6.5,-1,5,3],[2,1.5,1,7,4],[3,-4,2,8,4],[4,-11,-2,6,2]]){const i=f*5,k=w(f);p[i]+=knuckle+2.4*k;p[i+1]+=middle+4.5*k;p[i+2]+=end+2.5*k;p[i+3]+=out}
 p[3]+=7;p[1]+=6+2*w(0);p[2]+=5;p[25]+=3;return p}
export const shapes:Record<Shape,(round?:number,press?:number,seconds?:number)=>Pose>={
 rest:()=>rest,
 // With a radius the fingers follow a round shoulder or neck.
 flat:(round,press=0)=>pressed(round?bent(round):with_('flat',1),press),
 wrap:(round=.035)=>wrap(round),
 brush:()=>onWood,strap:()=>with_('strap',0.9),pick:()=>with_('pick',0.4),clip:()=>with_('clip',0.8),rope:()=>with_('rope',0.4),rein:()=>with_('rein',0.4),under:()=>beneath,
 offer:()=>offer,hook:()=>hook,feel:(round,_press,seconds=0)=>feels(round,seconds)
}
