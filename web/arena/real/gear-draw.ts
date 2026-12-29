// How the fences of a show are drawn whose set stands in gear.ts: printed panels, the board or the wall under the
// poles, a tray of water, the block with the number, and what the gardener sets at both feet.
import * as T from 'three'
import {wayIn,type Course} from '../../../content/courses'
import {floorOf,inside} from '../../../content/small'
import {fern as houseFern} from '../fence-plants'
import type {Design} from '../fence-style'
import {planOf} from '../ring-plan'
import {Craft,M,painted,type Mat,type P2} from '../fences-craft'
import {londonForms} from '../london-forms'
import {stockholmForms} from '../stockholm-forms'
import {palexpoForms} from '../palexpo-forms'
import {shaqabForms} from '../shaqab-forms'
import {figure} from '../numbers'
import {ringLot} from '../planters-lot'
import {Leaves} from '../planters-leaves'
import {plate,print,type Forms} from './forms'
import type {Gear,Piece} from './show-fences'

const drawn:Record<number,Forms>={7:shaqabForms,8:palexpoForms,9:londonForms,15:stockholmForms}

const {PI,cos,sin,max,min}=Math
const steel=painted(0x1b1c1e,{rough:.55,wear:.05}),white=0xf4f2ec
// The panel: how wide, how high, how thick, and how far off the poles it begins.
const W=.76,D=.10,gap=.022,round=.52
type Sketch={k:Craft,l:Leaves}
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
 // Flat iron across the front, a strut to each side, and the bolts that everyone trips over.
 for(const u of [.07,W-.09]){k.box(steel,o(u),.022,z,.05,.044,.92,{b:.004});if(!low)for(const b of [-1,1]){k.box(steel,o(u),.13,z+b*(D_/2+.115),.012,.032,.30,{b:0,rx:b*.72});k.box(steel,o(u),.052,z+b*.43,.085,.022,.05,{b:.003})}}
 // A flag of cloth on a wire: red to the right, white to the left. It stands in a slow fold, no two alike.
 const f=M('canvas',side>0?0xd0201c:white,{rough:.9,wear:0}),turn_=(Math.sin(z*9.1+W*31+side*2)+.3)*.22;k.rod(steel,[o(.03),H-.02,z],[o(.03),H+.185,z],.0035,.0035,5)
 k.in(o(.03),H+.118,z,()=>{const n=low?2:5,l=.175/n;let u=0,v=0;for(let i=0;i<n;i++){const a=.42*Math.sin(i*1.5+z*3+W*7),du=l*cos(a),dv=l*Math.sin(a);for(const b of [0,PI])k.in(side*(u+du/2),-.004*i,v+dv/2,()=>k.face(f,0,0,.0005,l*1.02,.122),{ry:b-side*a});u+=du;v+=dv}},{ry:turn_})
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
  for(let i=0;i<5;i++)k.box(painted(0xe9e8e4,{wear:.15}),(i-2)*W_/5,F-.018,0,W_/5-.004,.036,.225,{b:.005})
  // It stands on short timbers, black like its feet.
  if(!k.low)for(const u of [-.42,-.14,.17,.44])k.box(steel,u*W_,.022,.10,.13,.044,.34,{b:.004});return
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
function tray(k:Craft,w:number,deep:number,site:number){
 const b=painted(site===7?0x2f8fae:0x1552c8,{wear:.05,rough:.5}),x=w-.02,z=.10+deep/2
 k.box(b,0,.012,z,2*x,.024,deep,{b:0});k.raw(painted(site===7?0x2f8297:0x2a78d2,{rough:.02,wear:0}),[-x+.05,.034,z+deep/2-.05,x-.05,.034,z+deep/2-.05,x-.05,.034,z-deep/2+.05,-x+.05,.034,z-deep/2+.05],[0,1,0,0,1,0,0,1,0,0,1,0],[0,1,2,0,2,3])
 for(const s of [-1,1]){k.box(b,0,.03,z+s*(deep/2-.025),2*x,.06,.05);k.box(b,s*(x-.025),.03,z,.05,.06,deep-.1)}
}
// House ferns in black pots, as the florist lends them out by the hundred. Two pots grow into each other, and nobody
// sees the pot: the old fronds hang over its rim down to the sand.
const leaf=[new T.Color(.54,.49,.45),new T.Color(.34,.35,.35),new T.Color(.72,.61,.46),new T.Color(.44,.43,.43)],milk=[new T.Color(1.02,1.0,.93),new T.Color(.95,.96,.84)]
function fern(k:Craft,l:Leaves,x:number,z:number,s:number){
 const r=l.r;houseFern(l,r,.13*s,(.46+.08*r())*s,l.low?40:190,x,z,[.34,.44,.66],l.low?1.3:1)
 k.turn(M('clay',0x1a1b1c,{rough:.62}),[[.105*s,0],[.135*s,.13*s],[.128*s,.145*s],[.09*s,.12*s]],x,0,z,{n:l.low?6:10})
}
// White hydrangeas in one pot: a cushion of heads that touch, a few dark leaves between them.
function cushion(l:Leaves,x:number,z:number,s:number,h=.40){
 const r=l.r,n=l.low?5:9,w=r()*6.3
 for(let i=0;i<n;i++){
  const a=i*2.39996+w,q=(i?.052*Math.sqrt(i)+.022:0)*s*(.92+.2*r()),R=(.078+.020*r())*s,y=(h+.115)*s-q*q*2.6+.022*(r()-.5),N:[number,number,number]=[cos(a)*q*5.2,1,sin(a)*q*5.2]
  l.low?l.knob('hydrangeas',x+q*cos(a),y,z+q*sin(a),R*1.1,N,{tint:milk[i&1],sway:.06}):l.mophead(x+q*cos(a),y,z+q*sin(a),R,N,milk,.34+.24*r(),{sway:.06})
 }
 for(let i=0,m=l.low?4:11;i<m;i++){const a=i*2.4+w,q=(.13+.07*r())*s;l.card('bigleaf',x+q*cos(a),(h-.06+.06*r())*s,z+q*sin(a),.15*s,.15*s,{yaw:PI/2-a,pitch:.5+.5*r(),tint:leaf[1],ao:.62,sway:.1})}
}
// One pot, or a fern with flowers behind it.
export function clump(k:Craft,l:Leaves,x:number,z:number,s:number,flowers:number){fern(k,l,x,z,s);if(flowers)cushion(l,x,z,s,.42)}
// A camera of the television on a low tripod, as they stand between the leaves.
export function tripod(k:Craft,x:number,z:number,h:number,yaw:number){
 k.in(x,0,z,()=>{for(let i=0;i<3;i++){const a=i*2.09+.3;k.rod(steel,[.16*cos(a),0,.16*sin(a)],[0,h-.06,0],.007,.009,4)}k.box(steel,0,h,0,.05,.07,.11);k.rod(steel,[0,h,.05],[0,h,.12],.022,.026,6)},{ry:yaw})
}
export function gearNumber(k:Craft,g:Gear,label:string,x:number,z:number,ry=0){
 const s_=g.number.tall??1;k.in(x,0,z,()=>{
  const b=painted(g.number.block,{wear:.2}),h=.34,a=.155,c=.105,d=.085,e=.05
  const v=[[-a,0,d],[a,0,d],[c,h,e],[-c,h,e],[a,0,-d],[-a,0,-d],[-c,h,-e],[c,h,-e]],quad=(...i:number[])=>{const p=i.map(n=>new T.Vector3(...v[n] as [number,number,number])),n=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();k.raw(b,p.flatMap(q=>[q.x,q.y,q.z]),p.flatMap(()=>[n.x,n.y,n.z]),[0,1,2,0,2,3])}
  quad(0,1,2,3);quad(4,5,6,7);quad(1,4,7,2);quad(5,0,3,6);quad(3,2,7,6)
  const t=label.replace(' • wide','+');for(const s of [0,PI])k.in(0,0,0,()=>k.in(0,h*.50,(d+e)/2,()=>figure(k,t,painted(g.number.ink,{wear:.05}),0,0,.001,t.length>1?.19:.15,.20,.003),{rx:-Math.atan2(d-e,h)}),{ry:s})
 },{ry,s:s_})
}
export type Part={s:Sketch,which?:number,side:number}
// What fills it below its poles.
export function gearFill(d:Design,w:number,low:boolean):Sketch{
 const p=d.gear!,seed=d.make*3+1,k=new Craft(low,seed+50,low?.5:.75),l=new Leaves(low,seed+60),fill=p.filler?drawn[d.site]?.fills[p.filler]:undefined
 if(d.room)fill?fill(k,d.site,w,d.room,l):filling(k,d.site,p,w,d.room);return {k,l}
}
// All that stands still at one fence, in the parts that fences.ts sets down.
export function gearParts(d:Design,g:{w:number,l:number},low:boolean):Part[]{
 const {gear:p,set,site}=d,w=g.w/2;if(!p||!set)return []
 const H=max(1.76,d.level+(g.l?.11:0)+.14),seed=d.make*3+1,parts:Part[]=[]
 for(const side of [-1,1]){
  const front={k:new Craft(low,seed+side,low?.5:.75),l:new Leaves(low,seed*5+side)},own=p.form?drawn[site]?.wings[p.form]:undefined
  own?own({...front,side,w,z:0,H,site,low,back:false}):wing(front.k,site,p,side,w,0,H,low)
  if(set.firs&&!d.bare){
   // More on one side than on the other, and not at every fence.
   const r=front.l.r,much=side*(d.make%2?1:-1)>0,n=much?3:r()<.5?2:r()<.6?1:0;if(n)drawn[site]?.foot?.(front.k,front.l,side*(w+(p.form==='moon'?1.35:1.22)+.12*r()),.02+(r()-.5)*.24-(g.l?g.l*.35:0),n,side,seed+(side>0?1:0),p.form)
  }
  if(set.green&&!d.bare){
   // At the outer foot, a little before or behind it, never where he takes off.
   // Three or four large ferns that have grown into one bank as wide as two panels, a smaller one on the other side.
   const r=front.l.r,u=w+W+.34,z=(r()-.5)*.24-(g.l?g.l*.4:0),rich_=side*(d.make%2?1:-1)>0,n=rich_?3:r()<.6?2:1
   for(let i=0;i<n;i++)fern(front.k,front.l,side*(u+[0,.36,.17][i]+.10*r()),z+[-.08,.02,.32][i]*(rich_?1:.8)+.10*(r()-.5),(i?.80:.92)+.14*r())
   // The flowers stand behind the leaves, against the panel.
   for(let i=0,m=rich_?3:r()<.65?1:0;i<m;i++)cushion(front.l,side*(u+.06+.25*i+.05*r()),z-.24+.10*(i&1)+.05*r(),.98+.12*r())
   if(r()<.42)tripod(front.k,side*(u+.12),z-.05,.86+.16*r(),r()*6.3)
  }
  parts.push({s:front,side,which:side>0?1:0})
  if(g.l){const k=new Craft(low,seed+side+90,low?.5:.75),l=new Leaves(low,1);own?own({k,l,side,w,z:-g.l,H,site,low,back:true}):wing(k,site,p,side,w,-g.l,H,low);parts.push({s:{k,l},side,which:side>0?3:2})}
 }
 const {k,l}=gearFill(d,w,low);if(p.tray)tray(k,w,p.tray,d.site)
 if(d.label)gearNumber(k,set,d.label,w+.20+.12*((d.num??1)%3),.36,-.08+.05*((d.num??1)%4))
 parts.push({s:{k,l},side:0});return parts
}
// Where the time begins and ends: a bed of leaves at each end of the line, a dark box with the word, and the cell.
export function gearLine(local:T.Object3D,site:number,set:Gear,x:number,side:number,end:boolean,low:boolean){
 const lot=ringLot(local);if(!lot)return false
 const k=new Craft(low,site*7+side+(end?4:0),low?.5:.75),l=new Leaves(low,site*3+side+(end?9:0)),X=x+side*.36,ink=painted(0x131417,{wear:.15})
 if(drawn[site]?.line){drawn[site]!.line!(k,l,x,side,end,site);local.updateWorldMatrix(true,false);lot.craft.take(k,local.matrixWorld);lot.leaves.take(l,local.matrixWorld);return true}
 k.box(ink,x+side*.05,.34,0,.30,.68,.13,{b:.006});for(const b of [1,-1])k.in(x+side*.05,.34,b*.0665,()=>k.face(print(site,end?'finish':'start'),0,0,0,.296,.672),{ry:b<0?PI:0})
 k.rod(steel,[x-side*.02,.66,0],[x-side*.02,1.06,0],.014,.012,6);k.box(steel,x-side*.02,1.08,0,.10,.13,.08);k.rod(steel,[x-side*.07,1.09,0],[x-side*.12,1.09,0],.026,.03,8)
 const f=painted(side>0?0xd0201c:white,{wear:.1});k.rod(steel,[x-side*.02,1.14,0],[x-side*.02,1.42,0],.005,.005,5);for(const b of [0,PI])k.in(x-side*.02,1.35,0,()=>k.face(f,.09,0,.002,.18,.14),{ry:b+(b?PI:0)*(side>0?0:0)+(side>0?0:PI)})
 if(set.firs)drawn[site]?.foot?.(k,l,X+side*.25,-.05,2,side,end?6:3)
 if(set.green){clump(k,l,X+side*.04,.28,.96,0);clump(k,l,X+side*.10,-.26,.92,5);clump(k,l,X+side*.52,.06,.98,0);tripod(k,X+side*.30,-.02,.95,1.2*side)}
 local.updateWorldMatrix(true,false);lot.craft.take(k,local.matrixWorld);lot.leaves.take(l,local.matrixWorld);return true
}
// Where a fence that is not jumped can stand: its own place, or the nearest one beside the way of this class. The way
// needs a horse and a half to each side of it, and the next fence somebody who carries its poles.
const waits=(c:Course,x:number,z:number,ry:number,w:number):[number,number,number]|undefined=>{
 const L=w+W+.1,way=[...c.route,...wayIn(c)].map(p=>[p[0],-p[1]] as const),feet=c.g.filter(g=>g.k).flatMap(g=>[0,...g.l?[g.l]:[]].flatMap(l=>[-1,-.5,0,.5,1].map(j=>[g.p[0]+g.d[0]*l+g.d[1]*j*(g.w/2+W),-g.p[1]-g.d[1]*l+g.d[0]*j*(g.w/2+W)] as const))),floor=floorOf(c)
 const fits=(X:number,Z:number,a:number)=>{for(let k=-4;k<=4;k++){const u=X+k/4*L*cos(a),v=Z-k/4*L*sin(a);if(inside(floor,u,v)<1.2||way.some(p=>Math.hypot(p[0]-u,p[1]-v)<1.7)||feet.some(p=>Math.hypot(p[0]-u,p[1]-v)<1.1))return false}return true}
 for(let i=0;i<70;i++){const a=i*2.39996,q=.6*Math.sqrt(i),X=x+q*cos(a),Z=z+q*sin(a);for(const t of [0,.25,-.25])if(fits(X,Z,ry+t))return [X,Z,ry+t]}
}
// The beds along the boards. One that would stand in the way of this class is left out.
export function gearBeds(sc:T.Object3D,c:Course,set:Gear,low:boolean){
 const lot=ringLot(sc),own=drawn[c.circuit?.site??0];if(!lot||!set.beds)return
 const plan=planOf(c),k=new Craft(low,41,low?.5:.75),l=new Leaves(low,43)
 // Things by themselves come first, for they need the most room; one that has none here steps aside a little or stays away.
 const held=[...own?.taken?.(c)??[]]
 for(const [what,x,z] of set.stand??[]){
  const R=own?.room[what]??1;let at:[number,number]|undefined;for(let i=0,m=own?.roam?(own.roam/.55)**2:40;i<m&&!at;i++){const a=i*2.39996,q=.55*Math.sqrt(i),X=x+q*cos(a),Z=z+q*sin(a);if(plan.free({x:X,z:Z,r:R,h:1.2})>=0&&held.every(d=>Math.hypot(d.x-X,d.z-Z)>d.r+R))at=[X,Z]}
  if(at){held.push({x:at[0],z:at[1],r:R,h:1.2});const p=new Craft(low,x*3+z,low?.5:.75),q=new Leaves(low,z+7);own?.set[what]?.(p,q,c.circuit?.site??0,low);const m=new T.Matrix4().makeRotationY(Math.atan2(-at[0],-at[1]-6)).setPosition(at[0],0,at[1]);k.take(p,m);l.take(q,m)}
 }
 // Pots may stand close against the boards, where nothing else would have room, as long as no horse comes by.
 const way=[...c.route,...wayIn(c)],close=(x:number,z:number)=>!!own?.foot&&plan.free({x,z,r:-.45,h:.5})>=0&&!way.some(p=>Math.hypot(p[0]-x,-p[1]-z)<2.9)
 for(const [i,[x,z,n]] of set.beds.entries()){if(held.some(d=>Math.hypot(d.x-x,d.z-z)<d.r+.8)||plan.free({x,z,r:.8,h:1})<0&&!close(x,z))continue;if(own?.foot){own.foot(k,l,x,z,n,x>0?1:-1,i*5+3);continue}for(let i=0;i<n;i++){const a=i*2.3+x,q=i?.34+.13*Math.floor(i/3):0;clump(k,l,x+q*cos(a),z+q*sin(a),.9+.2*l.r(),i%3===0?5:0)}}
 for(const [n,x,z,ry] of set.aside??[]){
  const p=set.pieces[n],w=1.5,at=waits(c,x,z,ry,w);if(!p||!at)continue
  k.in(at[0],0,at[1],()=>{for(const s of [-1,1])wing(k,(c.circuit?.site??0),p,s,w,0,1.76,low);filling(k,(c.circuit?.site??0),p,w,p.high??1)
   // Two white poles over it, a pot of flowers at one foot and ferns at the other.
   for(const y of [1.16,1.40])k.rod(painted(white,{wear:.2}),[-w-.02,y,.05],[w+.02,y,.05],.05,.05,low?6:10)
  },{ry:at[2]})
  const q=(u:number,v:number)=>[at[0]+u*cos(at[2])+v*sin(at[2]),at[1]-u*sin(at[2])+v*cos(at[2])] as const;clump(k,l,...q(-w-W-.45,.1),1,0);cushion(l,...q(w+W+.35,.15),1,.36)
 }
 lot.craft.take(k,new T.Matrix4());lot.leaves.take(l,new T.Matrix4())
}
