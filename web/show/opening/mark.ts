// Where a rider greets the jury before the bell, and the tripod that films it: he comes
// towards the lens from what the place is known for, halts, and has it behind him. Pure
// geometry, tried on every course.
import type {Course,P} from '../../../content/courses'
import {free,open,things} from '../ground'
import {sight as over} from '../replay/shots'
import type {At} from '../replay/stock'
import {landmark,sightOf} from './sights'
const {sin,cos,atan2,hypot,min,max,abs,PI}=Math
// `at` and `yaw` are where he stands, `way` is how he gets there, `lens` where the camera is.
// `sight` is what stands behind him, and `crown` how steep the lens looks up to its top, 1 for
// 45 degrees.
export type Mark={at:P,yaw:number,way:P[],lens:At,room:number,cost:number,crown?:number,sight?:At}
// Metres that he trots in the picture.
export const run=11
// What it costs to see him from the left, where the hand goes down behind the horse.
const left=.5,rad=PI/180,turn=(a:number)=>a-2*PI*Math.round(a/2/PI)
const clear=(c:Course,from:At,to:At)=>min(over(c,from,to),open(c,from,to))
// How far fences stand in the picture, before him or behind him. They hide nobody, but one
// looks at them. The nearer to the middle, the more.
function clutter(c:Course,lens:At,p:P,far:number){
 const yaw=atan2(p[0]-lens[0],p[1]+lens[2]),d=hypot(p[0]-lens[0],p[1]+lens[2]);let sum=0
 for(const g of c.g){
  if(!g.k)continue
  const x=g.p[0]-lens[0],v=g.p[1]+lens[2],away=hypot(x,v),off=abs(turn(atan2(x,v)-yaw));if(away>far||off>.3+2.2/away)continue
  sum+=(away<d?2.2:.55)*(1-off/(.34+2.2/away))
 }
 return sum
}
// What stands behind the two heads when he halts, the horse's and his own. A clipped tree there looks as
// if it grew out of the ears, or as if he ate it. The further behind, the softer it is, and the less it costs.
const heads=[[1.3,1.35,.55,1],[0,2.2,.4,.6]] as const // metres before him, how high, half as wide, what it costs
function tangled(tall:readonly {x:number,z:number,r:number,h:number}[],lens:At,p:P,yaw:number){
 let sum=0
 for(const [fore,high,half,much] of heads){
  const x=p[0]+fore*sin(yaw)-lens[0],v=p[1]+fore*cos(yaw)+lens[2],d=hypot(x,v),a=atan2(x,v)
  for(const t of tall){
   const tx=t.x-lens[0],tv=lens[2]-t.z,away=hypot(tx,tv);if(away<d||(t.h-lens[1])/away<(high-lens[1])/d)continue
   const off=(abs(turn(atan2(tx,tv)-a))-t.r/away)*d/half;if(off<1.5)sum+=much*min(1,1.5-off)*min(1,24/away)
  }
 }
 return sum
}
// How far off it has to stand: in Paris as tall as the pair, elsewhere so that the first picture
// of greet.ts has all of it over his head, sixteen degrees at the most.
// Where nothing is known the stand on the long side is behind him. `side` 1 is where x is above zero.
export function mark(c:Course,side:1|-1=1):Mark|undefined{
 const known=landmark(c),tall=known?.tall??8,own=!known||!!sightOf(c),top=own?0:known.at[1]+tall/2-1.35
 const high=things(c).filter(t=>t.h>1.4);let best:Mark|undefined,price=Infinity
 for(let u=-34;u<=34;u+=2)for(let v=-50;v<=50;v+=2){
  const room=free(c,u,v);if(room<1.5)continue
  const l:At=known?.at??[side*62,5,-v],back=atan2(u-l[0],v+l[2]),deep=hypot(u-l[0],v+l[2])
  for(const lean of [0,-9,9,-18,18])for(const away of [13.5,11.5,15.5]){
   const a=back+lean*rad,x=u+away*sin(a),y=v+away*cos(a),want=own?tall/3.35:top/.28/away,base=abs((deep+away)/away/want-1)*3.4+abs(lean)*.035+abs(away-13.5)*.12+.012*hypot(u,v)
   if(base>=price||free(c,x,y)<.6)continue
   for(const up of [1.35,1.9]){
    const lens:At=[x,up,-y],sum=base+(up-1.35)*1.5+clutter(c,lens,[u,v],away+deep);if(sum>=price)continue
    // Best from his right: that is the hand which leaves the reins.
    for(const off of [-36,36,-26,26,-48,48]){
     const yaw=turn(a+off*rad);let cost=sum+abs(abs(off)-36)*.02+(off>0?left:0);if(cost>=price)continue
     cost+=tangled(high,lens,[u,v],yaw);if(cost>=price)continue
     const way:P[]=[];for(let d=run+2;d>=-6;d-=.5)way.push([u-sin(yaw)*d,v-cos(yaw)*d])
     const least=min(...way.slice(0,-9).map(p=>free(c,p[0],p[1])));if(least<1.05)continue
     const seen=min(...way.filter((_,i)=>i%3===1).slice(0,-3).flatMap(p=>[.7,2.2].map(h=>clear(c,lens,[p[0],h,-p[1]]))));if(seen<.12)continue
     price=cost;best={at:[u,v],yaw,way,lens,room:min(least,seen+1),cost}
    }
   }
  }
 }
 if(best&&known&&!own){best.sight=known.at;best.crown=min(.47,(known.at[1]+tall/2-best.lens[1])/hypot(known.at[0]-best.lens[0],known.at[2]-best.lens[2]))}
 return best
}
