import {inWater} from '../../content/country'
import {strewn} from '../nature/apron'
import type {Course} from '../../content/courses'
// Ground that is neither grass, sand nor track. No course has either today.
// When one does, answer here for the place of the hoof and nothing else has to
// change: web/impacts.ts asks for every contact, and the takes are in the pack.
export const bridge=(_c:Course,_u:number,_v:number)=>false
export const road=(_c:Course,_u:number,_v:number)=>false
// What is spread where they take off and land in front of a cross-country fence and behind
// it: nothing, woodchip (1) or grit (2). Every other fence has it, and none in the water or
// on a step. The picture lays it down in web/nature/apron.ts, a load or two at each place.
export function spread(c:Course,u:number,v:number):0|1|2{
 const kind=c.mode===2&&c.land?strewn[c.land]?.kind??1:0
 if(!kind)return 0
 for(const g of c.g){
  if(!g.k||!g.num||g.num%2===0)continue
  const x=u-g.p[0],y=v-g.p[1];if(x*x+y*y>90)continue
  const z=-(x*g.d[0]+y*g.d[1]),a=Math.abs(x*g.d[1]-y*g.d[0])
  if(a>g.w*.42||!(z>.2&&z<3.9||z<-g.l-.8&&z>-g.l-4.6))continue
  if(c.fords?.includes(g.num)||c.steps?.some(q=>Math.hypot(q.p[0]-g.p[0],q.p[1]-g.p[1])<g.l+3)||inWater(c,g.p[0]+3*g.d[0],g.p[1]+3*g.d[1]))continue
  return kind
 }
 return 0
}
