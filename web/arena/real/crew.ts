// WHO WORKS ROUND THE FIVE RINGS and what they have put down there: Tokyo, Shanghai, Sydney, Athens and AlUla. Read off photographs of
// each ring: the bank of photographers in beige bibs at Baji Koen, the two men in black beside a rail of Shanghai, the buggy and the
// hose on the grass at Horsley Park, crates under the wall of Markopoulo, the scaffold and the cases behind the boards in the desert.
// The groups are those of ringside.ts. What stands inside the rail goes back as `things`, so that no horse is sent through it.
import {crewCorner,crane,edge,gear,mike,poles,press,ramp,remote,speaker,steward,tap,tv,backstage,type Put,type Stage} from './ringside'
import {yard} from './yard'
import type {Work} from '../parts'
import {lot} from '../lived'
import {paint} from '../surfaces'

type Thing={x:number,z:number,r:number,h:number}
type At=(x:number,z:number,by:number,turn?:number)=>[number,number,number]
type Row=(k:Work,G:Put[],at:At,s:Stage)=>Thing[]|void
const {PI,hypot,round,max}=Math
// A cable as it falls off the drum: long lazy bends that do not repeat, never a kink. The points are where it is made fast.
function cable({b,low}:Work,pts:readonly (readonly [number,number])[],{seed=1,y=0,r=.011}:{seed?:number,y?:number,r?:number}={}){
 const knots:[number,number][]=[];for(let i=1;i<pts.length;i++){
  const [a,c]=[pts[i-1],pts[i]],l=hypot(c[0]-a[0],c[1]-a[1]),n=max(2,round(l/2.1)),nx=(c[1]-a[1])/l,nz=(a[0]-c[0])/l
  for(let j=i>1?1:0;j<=n;j++){const t=(j+(j>0&&j<n?.5*(lot([seed,i,j],2)-.5):0))/n,w=j===0||j===n?0:.42*(lot([seed,i,j])-.5);knots.push([a[0]+(c[0]-a[0])*t+nx*w,a[1]+(c[1]-a[1])*t+nz*w])}
 }
 const line:[number,number,number][]=[],of=(i:number)=>knots[max(0,Math.min(knots.length-1,i))],m=low?2:6
 for(let i=0;i<knots.length-1;i++)for(let k=i?1:0;k<=m;k++){const t=k/m,[p,q,u,v]=[of(i-1),of(i),of(i+1),of(i+2)],at=(e:0|1)=>.5*(2*q[e]+(u[e]-p[e])*t+(2*p[e]-5*q[e]+4*u[e]-v[e])*t*t+(3*q[e]-p[e]-3*u[e]+v[e])*t*t*t);line.push([at(0),y+r*.8,at(1)])}
 b.pipe(paint('fibre',0x17181a),line,r,low?3:5)
}
const rings:Partial<Record<number,Row>>={
 // Baji Koen, August 2021. Seven metres of asphalt go round the sand. Photographers have the corner by the way in, the crew sits in the
 // shade of the stands, and every camera has a black umbrella against the heat.
 25(k,G,at){
  tv(k,G,...at(-41.5,-8,2.1,.3),3,{kind:'camera',shade:true});tv(k,G,...at(41.5,-22,2.2,-.2),8,{kind:'camera',shade:true});tv(k,G,...at(41.5,44,2.0,.35),12,{kind:'tripod',shade:true});tv(k,G,...at(-21,-42,1.0,.2),5,{kind:'tripod',alone:true})
  press(k,G,29.6,62.7,PI+.1,5,4);press(k,G,34.9,62.9,PI-.25,3,9);press(k,G,...at(-41.5,51,1.0,.2),3,21)
  crewCorner(k,G,...at(-41.5,20,4.6),6,{poles:[0x53308f,0xf2f1ec]});crewCorner(k,G,...at(41.5,10,4.7,.1),14,{poles:[0xc23a2e,0xf2f1ec],barrow:false});crewCorner(k,G,...at(-41.5,-30,4.4,-.1),17,{people:2,poles:[0x2f6fb8,0xf2f1ec]})
  steward(k,G,20.4,62.6,PI-.2,7);steward(k,G,...at(41.5,-39,2.4),11);steward(k,G,...at(-41.5,-39.5,2.2),15)
  for(const [x,z] of [[-41.5,12],[-41.5,-24],[41.5,-8],[41.5,28],[-8,-42],[18,-42]] as const)mike(k,...at(x,z,.55));for(const [x,z] of [[41.5,2],[6,-42]] as const)remote(k,...at(x,z,.18),1.12,x)
  G.push({kind:'golf',x:46.6,z:36.5,yaw:.12},{kind:'quad',x:-46.9,z:-19.2,yaw:3.0},{kind:'barrow',x:46.9,z:-31.8,yaw:.6},{kind:'cone',x:43.2,z:57.8,yaw:1},{kind:'cone',x:43.4,z:60.6,yaw:2},{kind:'extinguisher',x:-48.3,z:3.2,yaw:.4},{kind:'broom',x:-48.4,z:14.5,yaw:1.6,lean:[-.16,0]},{kind:'stool',x:44.1,z:42.1,yaw:.4})
  for(const [x,z,yaw] of [[-43.2,-41.2,.9],[43.4,-40.8,-.8]] as const)speaker(k,G,x,z,yaw);tap(G,48.1,-2.4,-PI/2+.1)
  cable(k,[at(-41.5,-8,2.6),at(-41.5,3,3.1),at(-41.5,20,2.7),at(-41.5,33,3.0)].map(p=>[p[0],p[1]] as const),{seed:4,y:.01});cable(k,[at(41.5,-22,2.8),at(41.5,-4,3.0),at(41.5,18,2.6),at(41.5,44,2.7)].map(p=>[p[0],p[1]] as const),{seed:6,y:.01});ramp(k,46.4,51.2,.05,3)
 },
 // The centre by the river in May. No way round between boards and seats, so everything that works stands on the sand in the corners.
 24(k,G,at){
  tv(k,G,28.2,-25.6,-1.1,3,{kind:'camera'});tv(k,G,28.0,54.6,-2.2,12,{kind:'camera'});tv(k,G,-28.3,54.8,2.35,5,{kind:'tripod'})
  crewCorner(k,G,27.6,-19.6,-PI/2,6,{people:2,poles:[0xb01c26,0xf0efe8],barrow:false});press(k,G,25.2,57.8,PI+.35,3,4)
  for(const [x,z] of [[30,-6],[30,30],[-30,26],[-30,-4],[2,-30],[-14,-30]] as const)mike(k,...at(x,z,-.45));for(const [x,z] of [[30,12],[-30,6],[-4,-30]] as const)remote(k,...at(x,z,.10),1.05,x)
  G.push({kind:'broom',x:29.5,z:-17.0,yaw:-1.4,lean:[-.14,0]},{kind:'crate',x:29.2,z:50.6,yaw:.5})
  return [{x:28.2,z:-25.6,r:2.4,h:1.9},{x:27.4,z:-19.4,r:3.1,h:1.8},{x:28,z:54.8,r:2.4,h:1.9},{x:-28.3,z:54.8,r:2.2,h:1.9},{x:25.2,z:57.6,r:1.7,h:1.8},
   // The two posts of the lit gate.
   {x:-21.6,z:60.6,r:.95,h:5.3},{x:-16.4,z:60.6,r:.95,h:5.3}]
 },
 // Horsley Park in October. A grass margin eight metres wide, where they drive a buggy and leave the hose.
 26(k,G,at){
  tv(k,G,...at(-40,-14,2.6,.3),3,{kind:'tripod',shade:true});tv(k,G,...at(40,-31,2.4,-.2),8,{kind:'camera',shade:true})
  crewCorner(k,G,...at(40,34,3.6),6,{poles:[0xc4582a,0xf2f1ec],barrow:true});crewCorner(k,G,...at(-40,36,4.2,.1),14,{people:2,poles:[0x2c4a86,0xf2f1ec]})
  press(k,G,...at(40,52,1.2,.2),2,4);steward(k,G,24.6,62.9,PI+.2,7,{shade:0x24406e});steward(k,G,-22.8,63.1,PI-.3,11)
  for(const [x,z] of [[-40,22],[40,-8],[2,-60]] as const)mike(k,...at(x,z,.6))
  G.push({kind:'golf',x:44.6,z:41.8,yaw:.5},{kind:'quad',x:-45.8,z:-28.6,yaw:2.7},{kind:'barrow',x:-45.2,z:44.1,yaw:-.7},{kind:'cone',x:30.4,z:63.0,yaw:1},{kind:'cone',x:18.9,z:62.6,yaw:2},{kind:'carton',x:-44.9,z:33.2,yaw:.4},{kind:'ambulance',x:47.6,z:-52.6,yaw:-1.9})
  tap(G,42.6,-44.2,-1.3);tap(G,-42.8,3.4,1.4);for(const [x,z,yaw] of [[44.6,-27.6,PI/2],[44.8,25.4,PI/2]] as const)speaker(k,G,x,z,yaw)
  cable(k,[at(40,-31,3.1),at(40,-20,3.8),at(40,-6,3.4),at(40,12,3.7)].map(p=>[p[0],p[1]] as const),{seed:5,y:.02})
 },
 // Markopoulo in July: the path before the stand on the right, the foot of the bank on the left, the wall with the screen at the gate.
 0(k,G,at){
  tv(k,G,...at(48.9,4,1.7,.25),3,{kind:'camera',shade:true});tv(k,G,...at(47.6,-34,1.6,-.2),8,{kind:'tripod',shade:true});tv(k,G,...at(-45.4,-6,2.2,.2),12,{kind:'camera',shade:true})
  crewCorner(k,G,...at(-43.4,29.5,3.0),6,{poles:[0x1f5fa8,0xf2f1ec]});crewCorner(k,G,...at(46.6,33,3.4),14,{people:2,poles:[0xc2392e,0xf2f1ec],barrow:false})
  press(k,G,17.2,62.0,PI+.15,3,4);press(k,G,...at(44.6,38,1.0,.3),2,9);steward(k,G,27.7,62.3,PI-.3,7,{shade:0xe9e4d6});steward(k,G,...at(43.4,-60,2.4),11)
  for(const [x,z] of [[49,-14],[47.8,22],[-45.2,-22],[-44.2,24],[-8,-62.4],[14,-62.4]] as const)mike(k,...at(x,z,.55))
  G.push({kind:'golf',x:46.2,z:-58.8,yaw:2.5},{kind:'quad',x:-48.4,z:16.6,yaw:.2},{kind:'ambulance',x:36.6,z:74.2,yaw:-2.75},{kind:'cone',x:29.8,z:70.4,yaw:1},{kind:'cone',x:26.6,z:70.1,yaw:2},{kind:'carton',x:-25.4,z:63.2,yaw:.7},{kind:'extinguisher',x:52.9,z:-20.6,yaw:0})
  tap(G,-41.6,-46.2,1.2);for(const [x,z,yaw] of [[52.6,-42.8,PI/2],[51.8,31.2,PI/2]] as const)speaker(k,G,x,z,yaw)
  cable(k,[at(48.9,4,2.4),at(49,-10,2.8),at(48.6,-22,2.5),at(47.6,-34,2.2)].map(p=>[p[0],p[1]] as const),{seed:5,y:.03});ramp(k,50.8,-28.4,.15,3)
 },
 // The desert in January. Television has a scaffold and a crane, the rest stands in the sand behind the boards.
 27(k,G,at){
  tv(k,G,...at(-22.3,7,1.7,.2),3,{kind:'camera',shade:true});tv(k,G,...at(-22.3,-37,1.6,-.2),8,{kind:'tripod',shade:true});crane(k,G,...at(-22.3,-14,2.4,.5),5,{lift:.26})
  crewCorner(k,G,...at(-22.3,33,2.8),6,{poles:[0x1c1d20,0xf2f1ec]});crewCorner(k,G,-19.6,-57.4,.35,14,{people:2,poles:[0x7a3b2a,0xf2f1ec],barrow:false})
  press(k,G,19.8,-56.8,-.6,3,4);backstage(k,G,-29.4,16.2,PI/2+.1,5)
  for(const [x,z] of [[-22.3,20],[-22.3,-24],[22.3,-18],[22.3,26],[3,-60.6]] as const)remote(k,...at(x,z,.12),1.18,z);for(const [x,z] of [[-22.3,0],[-22.3,-46],[8,-60.6]] as const)mike(k,...at(x,z,.7))
  G.push({kind:'golf',x:-27.6,z:44.4,yaw:.3},{kind:'quad',x:-28.8,z:-30.4,yaw:-2.6},{kind:'ambulance',x:-30.6,z:58.2,yaw:-.7},{kind:'can',x:-25.0,z:9.8,yaw:1},{kind:'cone',x:-15.7,z:64.6,yaw:1},{kind:'cone',x:-3.6,z:64.2,yaw:2})
  poles(k,-25.6,40.4,.1,5,[0x2d6a8c,0xf2f1ec],3);cable(k,[at(-22.3,7,2.3),at(-22.3,-6,2.9),at(-22.3,-20,2.4),at(-22.3,-37,2.3)].map(p=>[p[0],p[1]] as const),{seed:5,y:.02})
  return [{x:-19.4,z:-57.2,r:3.2,h:1.8},{x:19.8,z:-56.8,r:1.9,h:1.8}]
 }
}
export function atWork(s:Stage):Thing[]{
 const row=rings[s.site];if(!row)return []
 const y=yard(s,9),G:Put[]=[],e=edge(s.floor)
 const at:At=(x,z,by,turn=0)=>{let best=0,d=1e9;for(let t=0;t<e.long;t+=.5){const [a,b]=e.at(t),q=hypot(a-x,b-z);if(q<d){d=q;best=t}}return e.at(best,by,turn)}
 const things=row(y.k,G,at,s)??[];y.end();gear(s,G);return things
}
