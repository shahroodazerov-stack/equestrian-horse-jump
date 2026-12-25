// Where the land ends: a point by bearing and distance, a walk along a bank, and the wall of a bank with
// the ground behind it.
import {part,type Kit} from './kit'

const {sin,cos,hypot,PI}=Math
export type XZ=[number,number]
export const ground=1.4
export const polar=(deg:number,d:number):XZ=>[d*sin(deg*PI/180),-d*cos(deg*PI/180)]
export function shoreAt(poly:XZ[],from:number,to:number,k:number):XZ{
 let l=0;const seg:number[]=[];for(let i=from;i<to;i++)seg.push(hypot(poly[i+1][0]-poly[i][0],poly[i+1][1]-poly[i][1]));const all=seg.reduce((a,b)=>a+b,0);k*=all;for(let i=0;i<seg.length;i++){if(l+seg[i]>=k||i===seg.length-1){const t=(k-l)/seg[i],a=poly[from+i],b=poly[from+i+1];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}l+=seg[i]}return poly[to]
}
export function banks(k:Kit,all:XZ[][],stone:number){
 for(const p of all){
  const n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];k.wall([[a[0],-2.4,a[1]],[b[0],-2.4,b[1]],[b[0],ground,b[1]],[a[0],ground,a[1]]],stone);k.wall([[b[0],-2.4,b[1]],[a[0],-2.4,a[1]],[a[0],ground,a[1]],[b[0],ground,b[1]]],stone)}
  let cx=0,cz=0;for(const [x,z] of p){cx+=x/n;cz+=z/n}for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];k.wall([[a[0],ground,a[1]],[b[0],ground,b[1]],[cx,ground,cz]],stone,part.plain,0x4e4c48);k.wall([[b[0],ground,b[1]],[a[0],ground,a[1]],[cx,ground,cz]],stone,part.plain,0x4e4c48)}
 }
}
