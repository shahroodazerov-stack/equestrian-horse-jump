// What each joint of the hand does in each shape. Degrees: a finger closes with
// plus, `Out` spreads it to the side of the thumb, `Roll` turns it about itself.
// 0 is a straight finger in line with the hand. The three joints of a finger are
// the knuckle, the middle and the end.
export const fingers=['thumb','index','middle','ring','little'] as const
export const joints:string[]=[...fingers.flatMap(k=>[k+'1',k+'2',k+'3',k+'Out',k+'Roll']),'cup','roll']
export type Pose=number[]
export type Shape='rest'|'flat'|'wrap'|'brush'|'pick'|'clip'|'rope'|'offer'|'under'|'rein'
type Row=[knuckle:number,middle:number,end:number,out?:number,roll?:number]
const pose=(thumb:Row,index:Row,middle:Row,ring:Row,little:Row,cup=0,roll=0):Pose=>[...[thumb,index,middle,ring,little].flatMap(r=>[r[0],r[1],r[2],r[3]??0,r[4]??0]),cup,roll]
// Between two poses, for a thing that is thicker or thinner.
const between=(a:Pose,b:Pose,t:number)=>a.map((x,i)=>x+(b[i]-x)*t)
const at=(x:number,a:number,b:number)=>Math.min(1,Math.max(0,(x-a)/(b-a)))
const wrapThin=pose([16,28,34,-14,-30],[70,82,42,2],[76,84,44,0],[80,84,44,-2],[82,80,42,-6],12),wrapThick=pose([4,14,18,2,-26],[34,34,20,5],[36,36,22,1],[38,36,22,-3],[40,34,20,-8],6)
export const shapes:Record<Shape,(round?:number,press?:number)=>Pose>={
 rest:()=>pose([0,10,12],[14,24,12,2],[20,30,15,0],[25,34,17,-1],[27,30,14,-4],4),
 flat:(_,press=0)=>pose([-4,2-4*press,4,8],[2,5-3*press,2-3*press,4],[3,6-3*press,3-4*press,0],[4,8-4*press,3-3*press,-3],[4,7-3*press,3-4*press,-9],0),
 wrap:(round=.035)=>between(wrapThin,wrapThick,at(round,.012,.05)),
 brush:()=>pose([6,16,20,-6,-24],[34,30,18,4],[38,30,20,1],[42,32,20,-2],[46,34,20,-6],8),
 pick:()=>pose([16,24,30,-16,-32],[74,84,46],[78,86,48],[82,86,48],[84,80,44,-3],14),
 clip:()=>pose([8,14,12,-4,-28],[42,38,22,4],[52,54,30,0],[56,56,30,-2],[58,52,28,-5],10),
 rope:()=>pose([18,30,34,-16,-32],[74,92,50],[80,92,52],[84,92,52],[84,86,46,-3],16),
 offer:()=>pose([-8,-4,-6,16],[-6,2,0,3],[-6,3,1,0],[-4,4,2,-2],[-3,5,2,-6],10),
 under:()=>pose([2,8,8,4,-10],[16,18,10,4],[20,20,11,1],[23,21,11,-2],[25,20,10,-6],12),
 rein:()=>pose([18,20,26,-18,-30],[62,88,44],[72,92,48],[78,90,48],[70,76,40,-8],14)
}
