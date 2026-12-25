// Where the vessels beside the fences stand: in line with the poles, wherever the
// horses never pass. Pure, because the planting and the ways through the ring both ask.
import type {Course,Gate} from '../../content/courses'
import {floorOf,inside} from '../../content/small'
const {hypot}=Math
export type Spot={g:Gate,side:number,x:number,v:number}
export function borderSpots(c:Course):Spot[]{
 const out:Spot[]=[],floor=floorOf(c)
 for(const g of c.g)if(g.k){
  let done=0
  for(const side of g.num%2?[-1,1]:[1,-1]){
   if(done&&g.num>1)break
   const d=side*(g.w/2+3.05)
   const x=g.p[0]+d*g.d[1],v=g.p[1]-d*g.d[0]
   if(inside(floor,x,-v)<1.6||c.route.some(p=>hypot(x-p[0],v-p[1])<2.8))continue
   if(c.g.some(other=>other!==g&&hypot(x-other.p[0],v-other.p[1])<other.w/2+2.6))continue
   if(out.some(o=>hypot(x-o.x,v-o.v)<2.6))continue
   out.push({g,side,x,v});done++
  }
 }
 return out
}
