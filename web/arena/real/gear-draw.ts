// How the fences of a show are drawn whose set stands in gear.ts: printed panels, the board or the wall under the
// poles, a tray of water, the block with the number, and what the gardener sets at both feet.
import * as T from 'three'
import type {Course} from '../../../content/courses'
import type {Design} from '../fence-style'
import {planOf} from '../isle'
import {Craft,iron,M,painted,type Mat,type P2} from '../fences-craft'
import {pic} from '../fences-paint'
import {figure} from '../numbers'
import {ringLot} from '../planters-lot'
import {Leaves} from '../planters-leaves'
import type {Gear,Piece} from './gear'

const {PI,cos,sin,max,min}=Math
const steel=iron(0x17181a,{rough:.5,wear:.05}),white=0xf4f2ec
// The panel: how wide, how high, how thick, and how far off the poles it begins.
const W=.76,D=.10,gap=.022,round=.52
type Sketch={k:Craft,l:Leaves}
const print=(site:number,name:string,part?:readonly [number,number,number,number]):Mat=>M('paint',undefined,{art:pic(site,name,part),rough:.46,wear:0})
// A picture on a board of any outline, looking to +z or away from the rider. It reads the right way from both.
function plate(k:Craft,m:Mat,o:readonly P2[],z:number,back:boolean){
 const xs=o.map(p=>p[0]),ys=o.map(p=>p[1]),x0=Math.min(...xs),x1=max(...xs),y0=Math.min(...ys),y1=max(...ys),[a,b,c,d]=m.art!,idx:number[]=[]
 for(let i=1;i<o.length-1;i++)back?idx.push(0,i+1,i):idx.push(0,i,i+1)
 k.raw(m,o.flatMap(([x,y])=>[x,y,z]),o.flatMap(()=>[0,0,back?-1:1]),idx,o.flatMap(([x,y])=>{const t=(x-x0)/(x1-x0);return [a+(c-a)*(back?1-t:t),b+(d-b)*(y-y0)/(y1-y0)]}))
}
// One wing. `side` 1 is on the right of the rider, x runs along the poles from the middle of the fence.
function wing(k:Craft,site:number,p:Piece,side:number,w:number,z:number,H:number,low:boolean){
 const at=w+gap,o=(u:number)=>side*(at+u),y0=.055,D_=p.block??D
 // From the lower inner corner outwards. The upper outer one is round where the show has it so.
 const line:P2[]=[[o(0),y0],[o(W),y0]]
 if(p.round){const n=low?4:9;for(let i=0;i<=n;i++){const a=PI/2*i/n;line.push([o(W-round+round*cos(a)),H-round+round*sin(a)])}}else line.push([o(W),H])
 line.push([o(0),H]);const list=side>0?line:[...line].reverse(),ink=painted(p.ink,{wear:.05,rough:.5})
 // The edge of the panel, all the way round, and its two printed faces.
 const pos:number[]=[],nor:number[]=[],idx:number[]=[]
 for(let i=0;i<list.length;i++){const a=list[i],b=list[(i+1)%list.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l],e=pos.length/3;pos.push(a[0],a[1],z+D_/2,b[0],b[1],z+D_/2,b[0],b[1],z-D_/2,a[0],a[1],z-D_/2);for(let q=0;q<4;q++)nor.push(n[0],n[1],0);idx.push(e,e+2,e+1,e,e+3,e+2)}
 k.raw(ink,pos,nor,idx)
 // From behind the other one of the pair faces him, so that the round corner stays outside.
 plate(k,print(site,p.wing[side<0?0:1]),list,z+D_/2,false);plate(k,print(site,p.wing[side<0?1:0]),list,z-D_/2,true)
 // The strip with its holes, white, as high as the panel, and the feet.
 const strip=print(site,'strip');k.box(painted(white,{wear:.3}),side*(w+.004),(H+.06)/2,z,.034,H-.07,.046,{b:0})
 for(const b of [1,-1])k.in(side*(w+.004),(H+.06)/2,z+b*.0242,()=>k.face(strip,0,0,0,.034,H-.09),{ry:b<0?PI:0})
 for(const u of [.10,W-.12]){k.box(steel,o(u),.028,z,.075,.056,.66,{b:.008});if(!low)for(const b of [-1,1])k.box(steel,o(u),.10,z+b*(D_/2+.035),.055,.10,.05,{b:.006,rx:b*.5})}
 // A small square flag on a wire: red to the right, white to the left.
 const f=painted(side>0?0xd0201c:white,{wear:.1});k.rod(steel,[o(.03),H-.02,z],[o(.03),H+.19,z],.005,.005,5);k.in(o(.03),H+.115,z,()=>{for(const b of [0,PI])k.face(f,side*.075*(b?-1:1),0,.002,.15,.13,{ry:b})},{ry:.18*side})
}
const letterbox=(k:Craft,site:number,m:Mat,x:number,y:number,z:number,w:number,h:number,d:number,ink:number,name:string)=>{k.box(painted(ink,{wear:.25}),x,y,z,w,h,d,{b:.006});for(const b of [1,-1])k.in(x,y,z+b*(d/2+.0015),()=>k.face(m,0,0,0,w-.004,h-.004),{ry:b<0?PI:0})}
// What stands between the wings on the ground. F is how high it may be.
function filling(k:Craft,site:number,p:Piece,w:number,F:number){
 if(p.fill==='arcs'){
  const h=Math.min(F,p.high??.5),W_=Math.min(1.62,1.9*w),r=.86*h,n=k.low?4:8,y0=.075,o:P2[]=[[-W_/2,y0],[W_/2,y0]]
  for(let i=0;i<=n;i++){const a=PI/2*i/n;o.push([W_/2-r+r*cos(a),h-r+r*sin(a)*1])}for(let i=n;i>=0;i--){const a=PI/2*i/n;o.push([-W_/2+r-r*cos(a),h-r+r*sin(a)])}
  k.cut(painted(white,{wear:.2}),o,0,.04,{b:0});const m=print(site,p.face??'arcs');plate(k,m,o,.0212,false);plate(k,m,o,-.0212,true)
  k.box(painted(0xd6331f,{wear:.4}),0,.038,0,W_+.24,.076,.12);return
 }
 if(p.fill==='wall'){
  const h=F-.045,n=2,W_=2*w-.03
  for(let i=0;i<n;i++){const x=(i-(n-1)/2)*W_/n,m=print(site,p.face??'wall',[i/n,0,(i+1)/n,1]);k.box(painted(p.ink,{wear:.25}),x,h/2,0,W_/n-.004,h,.20,{b:0});for(const b of [1,-1])k.in(b*x,h/2,b*.1015,()=>k.face(m,0,0,0,W_/n-.006,h-.004),{ry:b<0?PI:0})}
  // Its coping comes in blocks that fall, white like the wall of a real ring.
  for(let i=0;i<5;i++)k.box(painted(0xf1efe8,{wear:.3}),(i-2)*W_/5,F-.022,0,W_/5-.006,.044,.27,{b:.008});return
 }
 if(p.fill==='letters'){
  const h=F-.05,W_=2*w-.10,m=print(site,p.face??'letters');k.box(steel,0,.03,0,W_*.96,.05,.30)
  // Its outline follows the letters: each stands a little higher or lower than the next.
  const tops=[1,.93,.98,.95,1],n=tops.length,o:P2[]=[[-W_/2,.05],[W_/2,.05]];for(let i=n-1;i>=0;i--){const x0=-W_/2+W_*i/n,x1=x0+W_/n,y=.05+h*tops[i],c=.05;o.push([x1-(i===n-1?c:0),y-(i===n-1?0:0)],[x0+(i?0:c),y])}
  k.cut(painted(0x17181b,{wear:.2}),o,0,.12,{b:.004});plate(k,m,o,.0615,false);plate(k,m,o,-.0615,true);return
 }
 if(p.fill==='plank')letterbox(k,site,print(site,p.face??'plank'),0,.05+Math.min(F-.05,.15)/2,0,2*w-.16,Math.min(F-.05,.15),.035,p.ink,'plank')
}
// Blue canvas over a low frame, with water in it that a horse sees and does not touch.
function tray(k:Craft,w:number,deep:number){
 const b=painted(0x1552c8,{wear:.2,rough:.5}),x=w-.02,z=.10+deep/2
 k.box(b,0,.012,z,2*x,.024,deep,{b:0});k.raw(M('glaze',0x2f86ee,{rough:.10,wear:0}),[-x+.05,.034,z+deep/2-.05,x-.05,.034,z+deep/2-.05,x-.05,.034,z-deep/2+.05,-x+.05,.034,z-deep/2+.05],[0,1,0,0,1,0,0,1,0,0,1,0],[0,1,2,0,2,3])
 for(const s of [-1,1]){k.box(b,0,.03,z+s*(deep/2-.025),2*x,.06,.05);k.box(b,s*(x-.025),.03,z,.05,.06,deep-.1)}
}
// A pot of long leaves. In the hall they were set down three and four together, white hydrangeas among them.
const leaf=[new T.Color(.33,.355,.44),new T.Color(.25,.29,.34),new T.Color(.43,.44,.44)],milk=[new T.Color(1.35,1.34,1.28),new T.Color(1.28,1.29,1.18)]
export function clump(k:Craft,l:Leaves,x:number,z:number,s:number,flowers:number){
 const r=l.r,n=Math.round((l.low?30:74)*(.85+.3*r())*min(1.15,s))
 // House ferns in their black pots. The young fronds stand in the middle, the old ones hang over the rim to the sand.
 for(let i=0;i<n;i++){
  const t=(i+.5)/n,a=i*2.39996+r()*.8,rise=1.45-1.12*t+.26*(r()-.5),len=(.38+.18*r()+.06*t)*s,q=.02+.06*t
  l.pinnate(x+q*sin(a),.15*s-.05*t,z+q*cos(a),len,(.060+.024*r())*s*(l.low?1.3:1),a,rise,(.75+.95*t)*(.8+.45*r()),{tint:leaf[(r()*3)|0],ao:.98-.28*t,sway:.16})
 }
 k.turn(M('clay',0x1c1d1e,{rough:.7}),[[.10*s,0],[.13*s,.16*s],[.09*s,.16*s]],x,0,z,{n:l.low?6:9})
 // White hydrangeas, stuck in close together on one side of the middle.
 const w=r()*6.3
 for(let i=0;i<flowers;i++){
  const a=i*2.4+w,q=(i?.085+.055*Math.sqrt(i):0)*s,R=(.066+.020*r())*s,px=x+q*cos(a)+.05*cos(w),pz=z+q*sin(a)+.05*sin(w),y=(.475+.05*r())*s-q*.42,N:[number,number,number]=[cos(a)*q*4.5,1,sin(a)*q*4.5]
  l.low?l.knob('hydrangeas',px,y,pz,R,N,{tint:milk[i&1],sway:.1}):l.mophead(px,y,pz,R,N,milk,.22+.30*r(),{sway:.1})
 }
}
// A camera of the television on a low tripod, as they stand between the leaves.
export function tripod(k:Craft,x:number,z:number,h:number,yaw:number){
 k.in(x,0,z,()=>{for(let i=0;i<3;i++){const a=i*2.09+.3;k.rod(steel,[.16*cos(a),0,.16*sin(a)],[0,h-.06,0],.007,.009,4)}k.box(steel,0,h,0,.05,.07,.11);k.rod(steel,[0,h,.05],[0,h,.12],.022,.026,6)},{ry:yaw})
}
export function gearNumber(k:Craft,g:Gear,label:string,x:number,z:number,ry=0){
 k.in(x,0,z,()=>{
  const b=painted(g.number.block,{wear:.2}),h=.34,a=.155,c=.105,d=.085,e=.05
  const v=[[-a,0,d],[a,0,d],[c,h,e],[-c,h,e],[a,0,-d],[-a,0,-d],[-c,h,-e],[c,h,-e]],quad=(...i:number[])=>{const p=i.map(n=>new T.Vector3(...v[n] as [number,number,number])),n=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();k.raw(b,p.flatMap(q=>[q.x,q.y,q.z]),p.flatMap(()=>[n.x,n.y,n.z]),[0,1,2,0,2,3])}
  quad(0,1,2,3);quad(4,5,6,7);quad(1,4,7,2);quad(5,0,3,6);quad(3,2,7,6)
  const t=label.replace(' • wide','+');for(const s of [0,PI])k.in(0,0,0,()=>k.in(0,h*.50,(d+e)/2,()=>figure(k,t,painted(g.number.ink,{wear:.05}),0,0,.001,t.length>1?.19:.15,.20,.003),{rx:-Math.atan2(d-e,h)}),{ry:s})
 },{ry})
}
export type Part={s:Sketch,which?:number,side:number}
// All that stands still at one fence, in the parts that fences.ts sets down.
export function gearParts(d:Design,g:{w:number,l:number},low:boolean):Part[]{
 const {gear:p,set,site}=d,w=g.w/2;if(!p||!set)return []
 const H=max(1.76,d.level+(g.l?.11:0)+.14),seed=d.make*3+1,parts:Part[]=[]
 for(const side of [-1,1]){
  const front={k:new Craft(low,seed+side,low?.5:.75),l:new Leaves(low,seed*5+side)};wing(front.k,site,p,side,w,0,H,low)
  if(set.green&&!d.bare){
   // At the outer foot, a little before or behind it, never where he takes off.
   const r=front.l.r,u=w+W+.34,z=(r()-.5)*.30-(g.l?g.l*.4:0);clump(front.k,front.l,side*u,z,1,side*(d.make%2?1:-1)>0||r()<.5?5:0);clump(front.k,front.l,side*(u+.20+.12*r()),z+(r()<.5?-1:1)*(.24+.10*r()),.94,r()<.4?4:0)
   if(r()<.42)tripod(front.k,side*(u+.12),z-.05,.86+.16*r(),r()*6.3)
  }
  parts.push({s:front,side,which:side>0?1:0})
  if(g.l){const k=new Craft(low,seed+side+90,low?.5:.75);wing(k,site,p,side,w,-g.l,H,low);parts.push({s:{k,l:new Leaves(low,1)},side,which:side>0?3:2})}
 }
 const k=new Craft(low,seed+50,low?.5:.75);if(d.room)filling(k,site,p,w,d.room);if(p.tray)tray(k,w,p.tray)
 if(d.label)gearNumber(k,set,d.label,w+.20+.12*((d.num??1)%3),.36,-.08+.05*((d.num??1)%4))
 parts.push({s:{k,l:new Leaves(low,1)},side:0});return parts
}
// Where the time begins and ends: a bed of leaves at each end of the line, a dark box with the word, and the cell.
export function gearLine(local:T.Object3D,site:number,set:Gear,x:number,side:number,end:boolean,low:boolean){
 const lot=ringLot(local);if(!lot)return false
 const k=new Craft(low,site*7+side+(end?4:0),low?.5:.75),l=new Leaves(low,site*3+side+(end?9:0)),X=x+side*.36,ink=painted(0x131417,{wear:.15})
 k.box(ink,x+side*.05,.34,0,.30,.68,.13,{b:.006});for(const b of [1,-1])k.in(x+side*.05,.34,b*.0665,()=>k.face(print(site,end?'finish':'start'),0,0,0,.296,.672),{ry:b<0?PI:0})
 k.rod(steel,[x-side*.02,.66,0],[x-side*.02,1.06,0],.014,.012,6);k.box(steel,x-side*.02,1.08,0,.10,.13,.08);k.rod(steel,[x-side*.07,1.09,0],[x-side*.12,1.09,0],.026,.03,8)
 const f=painted(side>0?0xd0201c:white,{wear:.1});k.rod(steel,[x-side*.02,1.14,0],[x-side*.02,1.42,0],.005,.005,5);for(const b of [0,PI])k.in(x-side*.02,1.35,0,()=>k.face(f,.09,0,.002,.18,.14),{ry:b+(b?PI:0)*(side>0?0:0)+(side>0?0:PI)})
 if(set.green){clump(k,l,X+side*.02,.26,1,5);clump(k,l,X+side*.10,-.28,.95,0);clump(k,l,X+side*.52,.02,.9,3);tripod(k,X+side*.30,-.02,.95,1.2*side)}
 local.updateWorldMatrix(true,false);lot.craft.take(k,local.matrixWorld);lot.leaves.take(l,local.matrixWorld);return true
}
// The beds along the boards. One that would stand in the way of this class is left out.
export function gearBeds(sc:T.Object3D,c:Course,set:Gear,low:boolean){
 const lot=ringLot(sc);if(!lot||!set.beds)return
 const plan=planOf(c),k=new Craft(low,41,low?.5:.75),l=new Leaves(low,43)
 for(const [x,z,n] of set.beds){if(plan.free({x,z,r:.8,h:1})<0)continue;for(let i=0;i<n;i++){const a=i*2.3+x,q=i?.34+.13*Math.floor(i/3):0;clump(k,l,x+q*cos(a),z+q*sin(a),.9+.2*l.r(),i%3===0?5:0)}}
 lot.craft.take(k,new T.Matrix4());lot.leaves.take(l,new T.Matrix4())
}
