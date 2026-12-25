// The rail of the ring goes on round the posts of the gate and out beside the lane, up to
// the edge of the way through the forecourt (web/passage.ts) or the mouth of the hall.
// Places that are not in `outside` have ropes, boards or poles there (gate-posts.ts),
// because their own rail is made of just those.
import type {Craft} from './fences-craft'
import {frameLeaf,makeRail} from './rail-kinds'
import type {Run} from './rail-parts'
import {railOf} from './rail-table'
import {ageOf} from './wear'
const {PI}=Math
const way=4.34,hall=13.9
const outside:Record<number,number>={3:way,4:way,5:hall,7:way,8:hall,9:way,10:way,11:way,12:way,13:way,14:way,15:way,16:way,17:way,18:way,19:way,20:way,21:way,22:way,23:way,24:way,25:way,26:way,27:way,28:way,29:way,30:way,31:way}
export const goesOut=(site:number)=>outside[site]??0
// Its face stands where the boards of the lane stood, 2.79 m from the middle.
const face=2.732
// Up to here every joint is worked out.
const close=3.4
export function railOut(k:Craft,site:number,low:boolean,from:number,open:boolean,r:()=>number,green:(x0:number,z0:number,x1:number,z1:number,y:number,h:number,w:number)=>void){
 const row=railOf(site),L=outside[site];if(!L||row.kind==='tube')return
 const plain=low?.3:.5
 for(const s of [-1,1]){
  // Local x runs out of the ring on the right and into it on the left, z looks into the lane.
  const at=(x:number,z:number)=>[s*(face-z),s*x],[a,b]=s>0?[from,L]:[-L,-from]
  const run:Run={k,row,site,side:4,low,age:ageOf(site),r,a,b,shutA:s>0&&!open,shutB:s<0&&!open,
   at:x=>{const near=!low&&Math.abs(x)<close;k.fine=near?.95:plain;return near},
   green:(x0,x1,z,y,h,w)=>{const p=at(x0,z),q=at(x1,z);green(p[0],p[1],q[0],q[1],y,h,w)}}
  k.in(s*face,0,0,()=>makeRail(row.kind as Exclude<typeof row.kind,'tube'>,run),{ry:-s*PI/2})
 }
}
// Where a jacket hangs on it: how far from the middle, how high.
export const hangs=(site:number):[number,number]=>goesOut(site)?({leather:[2.85,1.122],running:[2.85,1.178],boards:[2.88,1.142]} as Partial<Record<string,[number,number]>>)[railOf(site).kind]??[2.86,1.12]:[2.82,1.135]
// The leaf along +x from its hinge, 5.3 m, a hand above the ground.
export function railLeaf(k:Craft,site:number){
 const row=railOf(site);if(row.kind==='tube')return
 let q=site*7919+13;const r=()=>(q=(q*16807)%2147483647)/2147483647,fine=k.fine
 const run:Run={k,row:{...row,pitch:2.6},site,side:4,low:k.low,age:ageOf(site),r,a:.10,b:5.30,shutA:true,shutB:true,at:()=>{k.fine=k.low?fine:.95;return !k.low},green(){}}
 k.in(0,.075,.15,()=>makeRail(row.kind as Exclude<typeof row.kind,'tube'>,run));frameLeaf(k,row)
}
