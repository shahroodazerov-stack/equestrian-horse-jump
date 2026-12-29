// Hired stands of steel tube, as they are put up for one summer: plywood decks, folded seats, steps of
// aluminium, a bent tube beside every step, guard rails with bars, and scaffolding where it shows.
//
//   const t=new Tiers(stage,{x:41.5,z:0,yaw:-PI/2},7)   its x runs along the stand, its z towards the ring
//   t.rows({edges:every(-43,6,17),aisle:1,gap:.5,tier:{z:-7.25,y:2.5,rows:6,tread:.8,rise:.42},colour:()=>0x26304c,full:.5})
//   t.guard([-43,2.5,-7.2],[59,2.5,-7.2]) ; t.stair(...) ; t.scaffold(...)
//   t.end()
import * as T from 'three'
import {pieces} from './pieces'
import {group,rand} from '../../mesh'
import type {Patron} from '../../terrace'
import {Body,along,type P3} from '../body'
import {paint,settle,structure} from '../surfaces'
import type {Role} from '../../crowd'
import type {Stage} from './stage'
import {waving} from '../../people/crowd-wardrobe'

const {sin,cos,PI,hypot,abs,max,min,round,floor}=Math
// Where the first tread begins and how high it lies, how many rows, how deep and how high each.
export const every=(x0:number,pitch:number,blocks:number)=>Array.from({length:blocks+1},(_,i)=>x0+i*pitch)
export type Tier={z:number,y:number,rows:number,tread:number,rise:number}
// Rows without seats or deck between two points: a way out, a camera, a desk.
export type Cut={x0:number,x1:number,from:number,to:number,deck?:boolean}
// `edges` are the middles of the steps between the blocks, the first and the last the ends of the stand.
export type Rows={edges:readonly number[],aisle:number,gap:number,tier:Tier,cuts?:readonly Cut[],
 colour:(x:number,row:number)=>number,full:number|((x:number,row:number)=>number),
 // On which side of the steps the tubes stand, and whether the outer ends have half a stair.
 hoops?:-1|1|0,ends?:boolean,deck?:number,
 // Steps cast in concrete of this colour. Without it they are ribbed aluminium.
 // The sheets that close a row at its back, in this colour. Without it one looks into the dark under the seats.
 back?:number,
 steps?:number,
 // Seats of one piece that do not fold, and up to which row the taken ones are drawn whole: behind those one sees no more than a back.
 // Whoever asks for them puts them up himself with `shells`, as the seats that fold are put up by the place.
 shell?:boolean,whole?:number,
 // Fronts of those steps, where they are darker than the treads.
 nose?:number}
const hash=(a:number,b=0,c=0)=>{const s=sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return s-floor(s)}
// Tubes and treads fresh from the hire yard are nearly white in the sun: no share of metal, or they mirror the dark ground.
export const galv=()=>paint('steel',0xccd1d2),alu=()=>paint('steel',0xdadcdb),night=()=>paint('render',0x15161a),black=()=>paint('steel',0x1b1d20)

// A seat that has folded itself up: the pan stands in front of the back, both a little rounded.
// 26 triangles, 12 from afar. Its origin is the tread under its front edge.
function folded(low:boolean){
 // Height, half the width, front, back. The step between pan and back is where the third row meets the fourth.
 const rows=low?[[.36,.2,.03,-.06],[.8,.215,-.02,-.13]]:[[.34,.175,.0,-.05],[.44,.215,.055,-.075],[.73,.218,.03,-.115],[.755,.215,-.045,-.12],[.86,.185,-.085,-.13]]
 const p:number[]=[],n:number[]=[],q:number[]=[],put=(a:P3,b:P3,c:P3,d:P3,na:P3,nb:P3,shade:number)=>{for(const [v,m] of [[a,na],[b,nb],[c,nb],[a,na],[c,nb],[d,na]] as const){const l=hypot(...m);p.push(...v);n.push(m[0]/l,m[1]/l,m[2]/l);q.push(shade)}}
 for(let i=1;i<rows.length;i++){
  const [y0,w0,f0,b0]=rows[i-1],[y1,w1,f1,b1]=rows[i],up=(f0-f1)/max(.01,y1-y0),k=rows.length>2&&i===3?.55:i===1&&!low?.72:1
  put([-w0,y0,f0-.02],[0,y0,f0],[0,y1,f1],[-w1,y1,f1-.02],[-.35,min(1.4,up),1],[0,min(1.4,up),1],k)
  put([0,y0,f0],[w0,y0,f0-.02],[w1,y1,f1-.02],[0,y1,f1],[0,min(1.4,up),1],[.35,min(1.4,up),1],k)
  if(!low||i===1){put([-w0,y0,b0],[-w0,y0,f0-.02],[-w1,y1,f1-.02],[-w1,y1,b1],[-1,.1,-.2],[-1,.1,.3],.8);put([w0,y0,f0-.02],[w0,y0,b0],[w1,y1,b1],[w1,y1,f1-.02],[1,.1,.3],[1,.1,-.2],.8)}
 }
 const [y0,w0,,b0]=rows[0],[y1,w1,f1,b1]=rows[rows.length-1]
 put([w0,y0,b0],[-w0,y0,b0],[-w1,y1,b1],[w1,y1,b1],[0,0,-1],[0,0,-1],.7)
 if(!low)put([-w1,y1,f1-.02],[w1,y1,f1-.02],[w1,y1,b1],[-w1,y1,b1],[0,1,.2],[0,1,.2],1.05)
 const k=p.length/3,g=new T.BufferGeometry(),ink=new Uint8Array(4*k),lay=new Int8Array(4*k)
 for(let i=0;i<k;i++){const v=min(255,round(235*Math.sqrt(q[i])));ink.set([v,v,v,10],4*i);lay.set([127,0,0,p[3*i+1]<.5?88:124],4*i)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('ink',new T.BufferAttribute(ink,4,true));g.setAttribute('lay',new T.BufferAttribute(lay,4,true));g.computeBoundingSphere()
 return g
}
// A seat of one piece that does not fold: the pan runs up into a back with round shoulders, hollow like a hand. 34 triangles, 12 from
// afar. Its origin is the tread under its front edge, as above.
function moulded(low:boolean){
 // Height, front face, half the width, how far the sides come forward.
 const rows=low?[[.41,0,.20,0],[.42,-.36,.205,.03],[.80,-.47,.18,.05]]:[[.375,.012,.185,.0],[.425,-.03,.205,.012],[.415,-.335,.205,.045],[.62,-.415,.222,.075],[.77,-.455,.212,.07],[.825,-.475,.145,.035]]
 const p:number[]=[],q:number[]=[],to=(r:readonly number[],t:number,back:number):P3=>[r[2]*t,r[0]+(r===rows[0]||r===rows[1]?.012*t*t:0),r[1]+r[3]*t*t-back],put=(a:P3,b:P3,c:P3,d:P3,s:number,flip:boolean)=>{for(const v of flip?[a,c,b,a,d,c]:[a,b,c,a,c,d]){p.push(...v);q.push(s)}}
 const T_=low?[-1,1]:[-1,0,1]
 for(let i=1;i<rows.length;i++)for(let k=1;k<T_.length;k++){const [r,u]=[rows[i-1],rows[i]],[a,b]=[T_[k-1],T_[k]],s=i===1?.9:i===2&&!low?.93:1
  put(to(r,a,0),to(r,b,0),to(u,b,0),to(u,a,0),s,false)
  if(i>(low?1:2))put(to(r,a,.022),to(r,b,.022),to(u,b,.022),to(u,a,.022),.78,true)}
 // Under the pan it is dark, and one bracket carries it.
 const lip=rows[low?0:1],heel=rows[low?1:2];put([-lip[2],lip[0]-.03,-.02],[lip[2],lip[0]-.03,-.02],[heel[2],heel[0]-.03,heel[1]],[-heel[2],heel[0]-.03,heel[1]],.12,true);if(!low)put([-.03,0,-.20],[.03,0,-.20],[.03,.40,-.17],[-.03,.40,-.17],.10,false)
 const k=p.length/3,g=new T.BufferGeometry(),ink=new Uint8Array(4*k),lay=new Int8Array(4*k)
 for(let i=0;i<k;i++){const v=min(255,round(235*Math.sqrt(q[i])));ink.set([v,v,v,10],4*i);lay.set([127,0,0,p[3*i+1]<.5?96:124],4*i)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();smooth(g);g.setAttribute('ink',new T.BufferAttribute(ink,4,true));g.setAttribute('lay',new T.BufferAttribute(lay,4,true));g.computeBoundingSphere()
 return g
}
// One normal wherever faces of the same side meet at less than sixty degrees.
function smooth(g:T.BufferGeometry){
 const p=g.attributes.position,n=g.attributes.normal,own=Float32Array.from(n.array)
 for(let i=0;i<p.count;i++){let x=0,y=0,z=0;for(let j=0;j<p.count;j++)if(hypot(p.getX(i)-p.getX(j),p.getY(i)-p.getY(j),p.getZ(i)-p.getZ(j))<1e-4){const d=own[3*i]*own[3*j]+own[3*i+1]*own[3*j+1]+own[3*i+2]*own[3*j+2];if(d>.5){x+=own[3*j];y+=own[3*j+1];z+=own[3*j+2]}}const l=hypot(x,y,z)||1;n.setXYZ(i,x/l,y/l,z/l)}
}
export const mouldedSeats=(root:T.Object3D,list:readonly Place[],low:boolean)=>foldedSeats(root,list,low,52,moulded(low))
export type Place=readonly [x:number,y:number,z:number,turn:number,colour:number,open:number]
// All seats of a ring in blocks of a few metres, so that what is behind the camera costs nothing.
export function foldedSeats(root:T.Object3D,list:readonly Place[],low:boolean,span=52,form:T.BufferGeometry=folded(low)){
 const blocks=new Map<string,Place[]>();for(const s of list){const k=floor(s[0]/span)+'/'+floor(s[2]/span);blocks.set(k,[...blocks.get(k)??[],s])}
 const c=new T.Color(),to=new T.Matrix4()
 for(const part of blocks.values()){
  const g=form.clone(),m=new T.InstancedMesh(g,structure(low),part.length),dim=new Float32Array(part.length)
  part.forEach(([x,y,z,turn,colour,open],i)=>{m.setMatrixAt(i,to.makeRotationY(turn).setPosition(x,y,z));m.setColorAt(i,c.set(colour));dim[i]=1-open})
  g.setAttribute('dim',new T.InstancedBufferAttribute(dim,1));m.name='Folded seats';m.castShadow=false;m.receiveShadow=true;m.computeBoundingSphere();root.add(m)
 }
}

export class Tiers{
 readonly b=new Body();readonly root:T.Group;readonly r:()=>number;readonly seats:Place[]=[];readonly plain:Place[]=[];readonly low:boolean
 private readonly c:number;private readonly s:number
 constructor(readonly stage:Stage,readonly at:{x:number,z:number,yaw:number},seed:number){
  this.root=group(stage.root,at.x,0,at.z);this.root.rotation.y=at.yaw;this.root.name='Hired stand';this.r=rand(9001+seed*77);this.c=cos(at.yaw);this.s=sin(at.yaw);this.low=stage.low
 }
 // From the frame of the stand to the world.
 world([x,y,z]:P3):P3{const {c,s}=this;return [this.at.x+c*x+s*z,y,this.at.z-s*x+c*z]}
 // Somebody of the public. One in ninety, or what the place says, has brought a flag and sits in a block that waves.
 person(x:number,y:number,z:number,sit:boolean,turn=0,role?:Role){
  const {r,stage}=this,[X,,Z]=this.world([x,y,z]),p:Patron={x:X,y,z:Z,yaw:this.at.yaw+turn+(r()-.5)*(sit?.3:.9),size:.92+.14*r(),width:.86+.2*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.283,lean:0,shade:1.02-.26*r(),row:0,seated:sit,...(role?{role}:{})}
  if(!role&&sit&&p.phase*97%1<waving(stage.site)){p.team=[5,5,5,0,1,2][floor(p.phase*31)%6];if(!stage.bays.length)stage.bays.push({x:0,z:0,people:[]});stage.bays[0].people.push(p)}else stage.guests.push(p)
 }
 seat(x:number,y:number,z:number,colour:number,open=1,turn=0){const [X,,Z]=this.world([x,y,z]);this.seats.push([X,y,Z,this.at.yaw+turn,colour,open])}
 rows(o:Rows){
  const {b,low,r}=this,{tier:t,edges,aisle,gap}=o,cuts=o.cuts??[],blocks=edges.length-1,x0=edges[0],x1=edges[blocks],ply=o.deck??0x5a5450,full=typeof o.full==='number'?()=>o.full as number:o.full
  const hold=o.hoops??1,plank=()=>o.steps?paint('concrete',o.steps):alu(),nose=()=>o.steps?paint('concrete',o.nose??o.steps):paint('zinc',0xa2a5a6)
  for(let j=0;j<t.rows;j++){
   const Y=t.y+j*t.rise,Z=t.z-j*t.tread;let part:[number,number][]=[[x0,x1]]
   for(const c of cuts)if(!c.deck&&j>=c.from&&j<=c.to)part=part.flatMap(([p,q])=>c.x1<=p||c.x0>=q?[[p,q]]:[[p,c.x0],[c.x1,q]].filter(([m,k])=>k-m>.05) as [number,number][])
   for(const [p,q] of part){
    // Sheets of plywood between the frames, each worn by its own summer.
    const step=low?q-p:3,m=max(1,round((q-p)/step));for(let i=0;i<m;i++){const a=p+(q-p)*i/m,c=p+(q-p)*(i+1)/m,k=.82+.3*hash(a,j,t.y);if(!low)b.hue=[k,k*(.985+.02*hash(j,a)),k*.98];b.quad(paint('timber',ply),[a,Y,Z],[c,Y,Z],[c,Y,Z-t.tread],[a,Y,Z-t.tread],[1,0,0])}
    b.hue=undefined
    b.quad(alu(),[p,Y-.045,Z+.004],[q,Y-.045,Z+.004],[q,Y+.004,Z+.004],[p,Y+.004,Z+.004],[1,0,0]);b.quad(alu(),[p,Y+.004,Z+.004],[q,Y+.004,Z+.004],[q,Y+.004,Z-.035],[p,Y+.004,Z-.035],[1,0,0])
    b.quad(o.back?paint('zinc',o.back):night(),[p,Y-t.rise,Z-.03],[q,Y-t.rise,Z-.03],[q,Y-.045,Z-.03],[p,Y-.045,Z-.03],[1,0,0])
   }
  }
  // The underside, for whoever stands behind the stand or looks through a way out.
  const e=t.rows-1,Y1=t.y+e*t.rise,Z1=t.z-t.rows*t.tread;b.quad(paint('timber',0x3a3633),[x1,t.y-.3,t.z],[x0,t.y-.3,t.z],[x0,Y1-.3,Z1],[x1,Y1-.3,Z1],[1,0,0])
  for(let i=0;i<blocks;i++){
   const l=edges[i]+(i||o.ends?aisle/2:.1),e=edges[i+1]-(i<blocks-1||o.ends?aisle/2:.1),c=(l+e)/2,n=floor((e-l+.03)/gap)
   for(let j=0;j<t.rows;j++){
    const Y=t.y+j*t.rise,Z=t.z-j*t.tread;let here=r()<full(c,j),left=1+floor(r()*3)
    for(let s=0;s<n;s++){
     const x=c+(s-(n-1)/2)*gap;if(cuts.some(q=>j>=q.from&&j<=q.to&&x>q.x0-gap*.55&&x<q.x1+gap*.55))continue
     if(--left<0){left=floor(r()*3.4);here=r()<full(x,j)}
     // Nobody's seat is folded up under him: the crowd covers it, so only free ones are drawn.
     if(o.shell){if(here)this.person(x,Y,Z-.42,true);if(!here||!low){const to=here&&j>=(o.whole??99)?this.plain:this.seats,[X,,W]=this.world([x,Y,Z-.26]);to.push([X,Y,W,this.at.yaw,o.colour(x,j),here?.66:.84+.14*j/t.rows])}}
     else if(here){this.person(x,Y,Z-.42,true);if(!low)this.seat(x,Y,Z-.6,o.colour(x,j),.55)}
     else this.seat(x,Y,Z-.52,o.colour(x,j),.86+.14*j/t.rows)
    }
   }
  }
  // Steps: half a riser each, ribbed aluminium, with a strip of grit at the edge.
  for(let i=o.ends?0:1;i<=blocks-(o.ends?0:1);i++){
   const x=edges[i]+(i?i===blocks?-aisle/2:0:aisle/2)
   for(let j=0;j<t.rows;j++){
    const Y=t.y+j*t.rise,Z=t.z-j*t.tread;if(cuts.some(q=>!q.deck&&j>=q.from&&j<=q.to&&x>q.x0-.1&&x<q.x1+.1))continue
    b.slab(plank(),x,Y+.012,Z-t.tread*.25,aisle-.04,.03,t.tread*.52,'bk',[1,0,0])
    if(j<t.rows-1)b.slab(plank(),x,Y+t.rise/2,Z-t.tread*.75,aisle-.04,.035,t.tread*.52,low?'bk':'k',[1,0,0])
    // Pale sheets close the front of each step.
    for(const [y,z] of j<t.rows-1?[[Y,Z-.005],[Y+t.rise/2,Z-t.tread*.5]]:[[Y,Z-.005]])b.quad(nose(),[x-aisle/2+.02,y-t.rise/2,z],[x+aisle/2-.02,y-t.rise/2,z],[x+aisle/2-.02,y,z],[x-aisle/2+.02,y,z],[1,0,0])
    if(!low&&!o.steps){b.quad(black(),[x-aisle*.42,Y+.029,Z-.012],[x+aisle*.42,Y+.029,Z-.012],[x+aisle*.42,Y+.029,Z-.05],[x-aisle*.42,Y+.029,Z-.05],[1,0,0])}
    // The tube starts on one row and ends on the next.
    if(hold&&j<t.rows-1&&(!low||j%2===0))this.hoop(x+hold*(aisle/2-.07),Y,Z-.12,Y+t.rise,Z-t.tread-.08)
   }
  }
 }
 hoop(x:number,y0:number,z0:number,y1:number,z1:number,h=.94){
  const p:P3[]=this.low?[[x,y0,z0],[x,y0+h,z0],[x,y1+h,z1],[x,y1,z1]]:[[x,y0,z0],[x,y0+h-.14,z0],[x,y0+h-.03,z0-.05],[x,y0+h+.03,z0-.16],[x,y1+h-.03,z1+.12],[x,y1+h-.1,z1+.02],[x,y1+h-.2,z1],[x,y1,z1]]
  this.b.pipe(this.low?alu():galv(),p,.022,this.low?3:5)
 }
 // A guard rail: posts, a tube on top, one at the foot, bars between.
 guard(p:P3,q:P3,h=1.1,{skin=galv(),every=2,bars=.115,side=1}:{skin?:T.Material,every?:number,bars?:number,side?:number}={}){
  const {b,low}=this,l=hypot(q[0]-p[0],q[2]-p[2]),n=max(1,round(l/every)),up=(o:P3,y:number):P3=>[o[0],o[1]+y,o[2]],d:P3=[(q[0]-p[0])/l,0,(q[2]-p[2])/l];void side
  for(let i=0;i<=n;i++)b.pipe(skin,[along(p,q,i/n),up(along(p,q,i/n),h)],.024,low?3:5)
  b.pipe(skin,[up(p,h),up(q,h)],.024,low?3:6);b.pipe(skin,[up(p,.09),up(q,.09)],.018,low?3:4)
  if(low){b.pipe(skin,[up(p,h*.55),up(q,h*.55)],.014,3);return}
  const m=round(l/bars);for(let i=1;i<m;i++){const o=along(p,q,i/m),w=.0085;b.leaf(skin,[o[0]-d[0]*w,o[1]+.09,o[2]-d[2]*w],[o[0]+d[0]*w,o[1]+.09,o[2]+d[2]*w],[o[0]+d[0]*w,o[1]+h,o[2]+d[2]*w],[o[0]-d[0]*w,o[1]+h,o[2]-d[2]*w],[0,1,0])}
 }
 // A flight of steel steps from a to c, the middle of its lower and of its upper edge.
 stair(a:P3,c:P3,w:number,{skin=galv(),rails=[-1,1],tread=alu()}:{skin?:T.Material,rails?:readonly number[],tread?:T.Material}={}){
  const {b,low}=this,rise=c[1]-a[1],run=hypot(c[0]-a[0],c[2]-a[2]),n=max(2,round(rise/.19)),d:P3=[(c[0]-a[0])/run,0,(c[2]-a[2])/run],s:P3=[-d[2],0,d[0]],off=(o:P3,k:number,y=0):P3=>[o[0]+s[0]*k,o[1]+y,o[2]+s[2]*k]
  for(const q of [-1,1])b.bar(skin,off(a,q*w/2,-.03),off(c,q*w/2,-.03),.045,.22)
  for(const q of rails){const e=(o:P3,y:number)=>off(o,q*(w/2+.02),y),m=max(1,round(run/1.1));b.pipe(skin,[e(a,0),e(a,.98),e(c,.98),e(c,0)],.022,low?3:5);b.pipe(skin,[e(a,.5),e(c,.5)],.015,low?3:4);if(!low)for(let i=1;i<m;i++){const o=along(a,c,i/m);b.pipe(skin,[e(o,0),e(o,.98)],.018,4)}}
  for(let i=0;i<n;i++){const o=along(a,c,(i+.5)/n),y=rise/n/2-.02;if(low){b.quad(tread,off([o[0]-d[0]*run/n/2,o[1]+y,o[2]-d[2]*run/n/2],-w/2),off([o[0]-d[0]*run/n/2,o[1]+y,o[2]-d[2]*run/n/2],w/2),off([o[0]+d[0]*run/n/2,o[1]+y,o[2]+d[2]*run/n/2],w/2),off([o[0]+d[0]*run/n/2,o[1]+y,o[2]+d[2]*run/n/2],-w/2));continue}b.bar(tread,off(o,-w/2,y),off(o,w/2,y),run/n+.02,.035)}
 }
 // Scaffolding in one plane from p to q: standards, ledgers and a brace in every second bay. top says how high it reaches at t from 0 to 1.
 scaffold(p:readonly [number,number],q:readonly [number,number],top:(t:number)=>number,{bay=2.5,lift=2,foot=0}:{bay?:number,lift?:number,foot?:number}={}){
  const {b,low}=this,l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/bay)),at=(t:number,y:number):P3=>[p[0]+(q[0]-p[0])*t,y,p[1]+(q[1]-p[1])*t],m=galv(),s=low?3:5
  for(let i=0;i<=n;i++){const h=top(i/n);if(h-foot<.6)continue;b.pipe(m,[at(i/n,foot),at(i/n,h)],.024,s);if(!low)b.slab(paint('timber',0x7a6a52),...at(i/n,foot+.03),.3,.06,.3,'b')}
  for(let y=foot+.35;y<max(top(0),top(1),top(.5));y+=lift)for(let i=0;i<n;i++){
   const a=i/n,c=(i+1)/n,A=top(a),C=top(c);if(min(A,C)>y)b.pipe(m,[at(a,y),at(c,y)],.024,s)
   if(!low&&(i+round(y))%2===0&&min(A,C)>y+lift)b.pipe(m,i%4<2?[at(a,y),at(c,y+lift)]:[at(c,y),at(a,y+lift)],.02,4)
  }
 }
 // The seats of one piece, all of them in one go.
 shells(){const {low}=this;if(this.seats.length)foldedSeats(this.stage.root,this.seats,low,52,moulded(low));if(this.plain.length)foldedSeats(this.stage.root,this.plain,low,52,moulded(true))}
 // How much of the sky a point sees: little under the decks, all of it above.
 end(open:(x:number,y:number,z:number,nx:number,ny:number,nz:number)=>number=()=>1){
  const frame=group(this.root);this.b.into(frame);pieces(settle(frame,{cell:56,open}))
 }
}
