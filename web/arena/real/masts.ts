// Floodlight masts as they stand beside real rings: a round steel shaft or a lattice, a head of
// lamps bolted to a frame, a ladder, a cable tray. All masts of one ring are two meshes, steel and glass.
//
//   masts(scene,[{x:-50,z:-52,h:31,lamps:{cols:8,rows:5}}],{lit:night,low})
import * as T from 'three'
import {group} from '../../mesh'
import {Body,type P3} from '../body'
import {paint,settle} from '../surfaces'

type Paint=ReturnType<typeof paint>

const {sin,cos,PI,hypot,atan2,max,min,round,floor}=Math
export type MastPlan={
 x:number,z:number
 // Height of the middle of the lamps, and of the ground the mast stands on.
 h:number,ground?:number
 pole?:'tube'|'lattice'|'square'|'none'
 // How thick the steel of a lattice is, 1 for corner bars of 14 cm.
 bulk?:number
 // Diameter at the foot and under the head.
 foot?:number,neck?:number
 colour?:number
 // Paint on parts of a tube: from and to as shares of its height.
 bands?:readonly (readonly [from:number,to:number,colour:number])[]
 // Colour of the frame that carries the lamps, if it is not that of the pole.
 frame?:number
 // The head as an open cage that stands on the end of the pole: two frames an arm's length apart, laced together at both sides, on a deep
 // box of dark steel, and the sky between the lamps (Aachen, 0291 and 1435).
 rim?:boolean
 // A round gallery with a rail on the pole, so many metres under the head.
 round?:number
 // Lamps across and up. gap is the distance between them, size the width of one.
 lamps:{cols:number,rows:number,gap?:readonly [number,number],size?:number,form?:'round'|'led'|'bars',staggered?:boolean,
  // Lamps laid flat on the top rail, and lamps that hang under the frame at its two ends, on a fork.
  top?:number,under?:number,
  // Grey housings instead of black ones, as on cheap floods whose glass takes most of the face.
  body?:number}
 // The point on the sand they look at, and lamps that look elsewhere: [column, row, x, z].
 aim?:readonly [number,number],toe?:number
 deck?:boolean,ladder?:boolean,rod?:number
 // Lamps that are off or burnt out, counted from the lower left.
 dead?:readonly number[]
 // Lamps without yoke, ballast and bolts: for masts that nobody comes near.
 plain?:boolean
 // Kelvin, 5600 if not given. Old metal halide lamps differ from each other.
 white?:number,uneven?:number
}
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)}
// Colour of a lamp near daylight: warmer below 5600 K, bluer above.
const kelvin=(k:number):P3=>{const t=(k-5600)/1000;return t<0?[1,1+.085*t,1+.2*t]:[1-.075*t,1-.03*t,1]}

// What the glass does: `heart` is the light of a point, already coloured.
class Lens{
 p:number[]=[];n:number[]=[];c:number[]=[]
 face(at:(u:number,v:number,d?:number)=>P3,n:P3,u:number,v:number,r:number,tint:P3,sides:number,form:'round'|'led'|'bars',yaw:number){
  const push=(q:P3,k:number,m:P3=n)=>{this.p.push(...q);this.n.push(...m);this.c.push(tint[0]*k,tint[1]*k,tint[2]*k)}
  if(form!=='round'){
   // Three slim modules side by side, or one over the other (`bars`), each a grid of small lenses that blur into one bright band.
   for(let i=-1;i<2;i++){const w=r*.29,x=u+i*r*.66,q=(s:number,t:number)=>form==='bars'?at(u+s*r*.86,v+i*r*.66+t*w,.01):at(x+s*w,v+t*r*.86,.01),A=q(-1,-1),B=q(1,-1),C=q(1,1),D=q(-1,1),M=q(0,0);for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]]){push(M,1);push(a,.5);push(b,.5)}}
   return
  }
  // A bowl: its foot faces the sky, its brow the ground.
  const o=at(u,v),ring=(a:number,k:number)=>at(u+r*k*cos(a),v+r*k*sin(a),-(1-k)*r*.42),turn=(q:P3,k:number)=>{const m=[0,1,2].map(i=>n[i]-(q[i]-o[i])/r*k),l=hypot(...m);return m.map(t=>t/l) as unknown as P3}
  for(let i=0;i<sides;i++){
   const a=2*PI*i/sides,b=2*PI*(i+1)/sides,A=ring(a,.42),B=ring(b,.42),C=ring(a,1),D=ring(b,1),low=(e:number)=>.16+.13*max(0,-sin(e+yaw))
   const nA=turn(A,.7),nB=turn(B,.7),nC=turn(C,.8),nD=turn(D,.8);push(at(u,v,-r*.42),1);push(A,.55,nA);push(B,.55,nB);push(A,.55,nA);push(C,low(a),nC);push(D,low(b),nD);push(A,.55,nA);push(D,low(b),nD);push(B,.55,nB)
  }
 }
}
function glass(lit:boolean,level:number){
 const m=new T.MeshStandardMaterial({color:lit?0x77756e:0xd8dee0,roughness:.16,metalness:lit?.2:.75,emissive:0xffffff})
 m.name='Lamp glass';const power={value:level}
 m.onBeforeCompile=s=>{
  s.uniforms.power_=power
  s.vertexShader='attribute vec3 heart;varying vec3 vHeart;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHeart=heart;')
  s.fragmentShader='varying vec3 vHeart;uniform float power_;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',lit?'totalEmissiveRadiance=vHeart*(1.5+34.*dot(vHeart,vHeart)*.333)*power_;':'diffuseColor.rgb*=.12+.55*vHeart.g;totalEmissiveRadiance=vec3(0.);')
 }
 m.customProgramCacheKey=()=>'real-mast'+lit;return m
}
const zinc=()=>paint('zinc',0xb9bfc1),drum=()=>paint('steel',0x4b5257),cable=()=>paint('steel',0x1a1c1e)

function lattice(b:Body,at:(x:number,y:number,z:number)=>P3,y0:number,y1:number,w0:number,w1:number,low:boolean,bulk=1){
 const n=round((y1-y0)/((w0+w1)*(low?1.1:.62))),half=(y:number)=>(w0+(w1-w0)*(y-y0)/(y1-y0))/2,m=zinc(),p=(i:number,y:number)=>{const s=half(y),[a,c]=[[-1,-1],[1,-1],[1,1],[-1,1]][i%4];return at(a*s,y,c*s)},sides=low?4:6
 for(let i=0;i<4;i++){
  b.pipe(m,[p(i,y0),p(i,y1)],.07*bulk,sides)
  for(let k=0;k<n;k++){const a=y0+(y1-y0)*k/n,c=y0+(y1-y0)*(k+1)/n;b.pipe(m,k%2?[p(i,a),p(i+1,c)]:[p(i+1,a),p(i,c)],.03*bulk,low?3:5);if(k%2===0)b.pipe(m,[p(i,a),p(i+1,a)],.03*bulk,low?3:5)}
 }
}
// `up` is the body of the head, `b` that of the pole and of everything if there is only one.
export function buildMast(b:Body,g:Lens,k:MastPlan,low:boolean,up=b){
 const [ax,az]=k.aim??[0,0],yaw=atan2(ax-k.x,az-k.z),s=sin(yaw),c=cos(yaw),G=k.ground??0,at=(x:number,y:number,z:number):P3=>[k.x+x*c+z*s,G+y,k.z-x*s+z*c]
 const {cols,rows,form='round',size=form!=='round'?.62:.56,staggered=false}=k.lamps,gx=k.lamps.gap?.[0]??size*1.22,gy=k.lamps.gap?.[1]??size*1.3
 const H=k.h-G,W=(cols-1)*gx/2+size*.62,V=(rows-1)*gy/2+size*.3,neckY=H+(k.pole==='lattice'?-V-.3:k.rim?-V-size*.62-.55:k.lamps.under?-V-size*1.5:V*.72),foot=k.foot??.42+H*.013,neck=k.neck??foot*.5,skin=paint('steel',k.colour??0xa9b0b3),n=low?8:18
 if(k.pole!=='none'){
 // Footing: a round concrete collar that stands out of the paving, holding-down bolts, a base plate.
 b.turn(paint('concrete',0xb4b0a6),k.x,k.z,[[foot*1.25,G],[foot*1.25,G+.22],[foot*1.1,G+.26],[0,G+.26]],low?8:16)
 if(k.pole==='lattice')lattice(b,at,.2,neckY,foot*3.4,neck*3.2,low,k.bulk)
 else{
  const R=(y:number)=>(foot+(neck-foot)*y/neckY)/2
  if(k.pole==='square')b.bar(skin,at(0,.2,0),at(0,neckY,0),foot*.8,foot*.8)
  else{
   // Painted parts are pieces of the pole and no sleeves over it: from across the ring the steel under a sleeve came through in dashes.
   const piece=(m:Paint,u:number,v:number)=>b.turn(m,k.x,k.z,[[R(neckY*u),G+max(.26,neckY*u)],...(v-u>.3?[[R(neckY*(u+v)/2),G+neckY*(u+v)/2] as [number,number]]:[]),[R(neckY*v),G+neckY*v],...(v>.999?[[0,G+neckY+.03] as [number,number]]:[])],n)
   let u=0;for(const [a,c,colour] of [...k.bands??[]].sort((p,q)=>p[0]-q[0])){if(a>u+1e-4)piece(skin,u,a);piece(paint('steel',colour),max(a,u),c);u=c}
   if(u<1)piece(skin,u,1)
  }
  if(!low){
   b.turn(skin,k.x,k.z,[[R(0),G+.27],[foot*.92,G+.28],[foot*.92,G+.32],[R(0),G+.33]],n)
   for(let i=0;i<10;i++){const a=2*PI*i/10+.2;b.slab(zinc(),k.x+foot*.8*sin(a),G+.36,k.z+foot*.8*cos(a),.05,.1,.05,'b')}
   // Sections are bolted together where a lorry could carry no longer piece.
   for(let y=9.4+hash(k.x)*1.2;y<neckY-2;y+=9.6)b.turn(skin,k.x,k.z,[[R(y),G+y-.1],[R(y)+.07,G+y-.09],[R(y)+.07,G+y-.01],[R(y)+.07,G+y+.01],[R(y)+.07,G+y+.09],[R(y),G+y+.1]],n)
   // The door to the switchgear, the tray that takes the cables up, and its brackets.
   b.slab(paint('steel',0x8f979a),...at(0,1.35,-R(1.3)-.02),.32,.9,.08)
   for(let i=0;i<4;i++)b.pipe(cable(),[at(-.09+i*.06,1.8,-R(1.8)-.035),at(-.09+i*.06,neckY,-R(neckY)-.035)],.017,3)
   if(k.ladder!==false){const q=(x:number,y:number)=>at(x,y,-R(y)-.2);for(const x of [-.2,.2])b.pipe(zinc(),[q(x,3.2),q(x,neckY)],.02,4);for(let y=3.4;y<neckY;y+=.6)b.bar(zinc(),q(-.2,y),q(.2,y),.024,.024,false);for(let y=3.4;y<neckY;y+=2.4)b.bar(zinc(),at(0,y,-R(y)),q(0,y),.36,.05,false)}
  }
 }
 }
 b=up
 // The head leans towards the sand, but never so far that a lamp could blind the far stand.
 const run=hypot(ax-k.x,az-k.z),lean=min(.62,.5*atan2(H,run)),ca=cos(lean),sa=sin(lean),off=k.rim?.45:.36+neck/2,face=(u:number,v:number,d=0):P3=>at(u,H+v*ca-d*sa,off+v*sa+d*ca),N:P3=[s*ca,-sa,c*ca]
 const steel=k.frame!==undefined?paint('steel',k.frame):skin,shell=k.lamps.body!==undefined?paint('steel',k.lamps.body):drum()
 for(let j=0;j<rows;j++){const v=(j-(rows-1)/2)*gy-size*.55;b.bar(steel,face(-W,v,-.12),face(W,v,-.12),.07,.07);if(!low)b.bar(steel,face(-W,v,-.42),face(W,v,-.42),.05,.05)}
 const posts=max(2,round(W/1.1)+1);for(let i=0;i<posts;i++){const u=-W+2*W*i/(posts-1);b.bar(steel,face(u,-V-size*.45,-.27),face(u,V,-.27),.08,.08)}
 if(k.rim){
  const w=W+.16,o=V+.12,u=-V-size*.62,deep=low?0:1.05
  for(const q of [-1,1])for(const d of deep?[-.10,-.10-deep]:[-.10])b.bar(steel,face(q*w,u,d),face(q*w,o,d),.13,.13)
  for(const d of deep?[-.10,-.10-deep]:[-.10])b.bar(steel,face(-w-.06,o,d),face(w+.06,o,d),.13,.13)
  b.bar(steel,face(-w-.10,u-.24,-.10-deep/2),face(w+.10,u-.24,-.10-deep/2),.46,deep+.45)
  if(deep){
   const n=6,y=(i:number)=>u+(o-u)*i/n;for(const q of [-1,1])for(let i=0;i<n;i++){b.bar(steel,face(q*w,y(i+1),-.10),face(q*w,y(i+1),-.10-deep),.06,.06);b.bar(steel,face(q*w,y(i+i%2),-.10),face(q*w,y(i+1-i%2),-.10-deep),.06,.06)}
   // Behind the lamps two long diagonals and the middle post.
   b.bar(steel,face(-w,u,-.10-deep),face(0,o,-.10-deep),.07,.07);b.bar(steel,face(w,u,-.10-deep),face(0,o,-.10-deep),.07,.07);b.bar(steel,face(0,u,-.10-deep),face(0,o,-.10-deep),.09,.09)
  }
  // The collar where the pole ends.
  b.turn(skin,k.x,k.z,[[neck/2,G+neckY-.75],[neck/2+.16,G+neckY-.6],[neck/2+.24,G+neckY-.2],[neck/2+.24,G+neckY+.12],[0,G+neckY+.12]],low?8:16)
 }
 if(k.round){
  const y=neckY-k.round,R=1.85,n=low?8:16,q=(i:number,r:number,h:number):P3=>at(r*cos(2*PI*i/n),y+h,r*sin(2*PI*i/n))
  for(let i=0;i<n;i++){b.leaf(steel,q(i,neck/2,0),q(i+1,neck/2,0),q(i+1,R,0),q(i,R,0));b.bar(steel,q(i,R,.02),q(i+1,R,.02),.08,.26);b.bar(steel,q(i,R,1.12),q(i+1,R,1.12),.06,.06);if(!low){b.bar(steel,q(i,R,.58),q(i+1,R,.58),.04,.04);b.bar(steel,q(i,R,0),q(i,R,1.12),.05,.05);if(i%4===0)b.bar(steel,q(i,neck/2,-.95),q(i,R-.1,-.08),.08,.08)}}
 }
 if(k.pole!=='none'&&!k.lamps.under&&!k.rim)for(const y of [-.45,.35])for(const q of [-1,1])b.bar(steel,at(q*neck*.3,H+V*y,neck*.2),face(q*W*.42,V*y,-.3),.09,.09)
 if(k.deck){const y=-V-1.05,w=W*1.02;b.slab(zinc(),...at(0,H+y,off-.4),.01,.01,.01);const D=(x:number,z:number,h=0)=>at(x,H+y+h,off-.4+z);b.leaf(zinc(),D(-w,-.5),D(w,-.5),D(w,.5),D(-w,.5));for(const [x0,z0,x1,z1] of [[-w,-.5,w,-.5],[-w,.5,w,.5],[-w,-.5,-w,.5],[w,-.5,w,.5]]){b.bar(zinc(),D(x0,z0),D(x1,z1),.05,.12);if(!low){for(const h of [.55,1.08])b.pipe(zinc(),[D(x0,z0,h),D(x1,z1,h)],.02,4);const m=max(1,round(hypot(x1-x0,z1-z0)/1.3));for(let i=0;i<=m;i++){const x=x0+(x1-x0)*i/m,z=z0+(z1-z0)*i/m;b.pipe(zinc(),[D(x,z),D(x,z,1.08)],.02,4)}}}}
 if(k.rod!==0&&k.pole!=='none'&&!k.rim)b.pipe(zinc(),[at(0,neckY,0),at(0,neckY+(k.rod??2.6),0)],.03,low?3:5,.012)
 const r=size/2,white=k.white??5600,few=low||!!k.plain
 for(let j=0;j<rows;j++)for(let i=0;i<cols-(staggered&&j%2?1:0);i++){
  const u=(i-(cols-1)/2)*gx+(staggered&&j%2?gx/2:0),v=(j-(rows-1)/2)*gy,id=j*cols+i,own=hash(id+k.x*3.1,k.z)
  // Each lamp is set to its own spot. toe spreads the head over the ring.
  const a=(k.toe??.05)*u*.16+(own-.5)*.06,e=(hash(id,k.x)-.5)*.07,lamp=(x:number,y:number,d=0):P3=>face(u+x*cos(a)+d*sin(a),v+y+d*e,d*cos(a)-x*sin(a))
  const tint=kelvin(white+(own-.5)*(k.uneven??(form!=='round'?120:700))),off_=k.dead?.includes(id),q:P3=off_?[.03,.03,.03]:tint.map(t=>t*(.86+.2*hash(id,7+k.z))) as unknown as P3
  if(form!=='round'){
   b.bar(shell,lamp(0,0,-.13),lamp(0,0,-.01),size,size*.9)
   if(!few){for(let f=-3;f<4;f++)b.bar(shell,lamp(f*size*.13,0,-.21),lamp(f*size*.13,0,-.13),.012,size*.8,false);b.bar(steel,lamp(-size*.54,-size*.55,-.1),lamp(-size*.54,.03,-.1),.05,.02);b.bar(steel,lamp(size*.54,-size*.55,-.1),lamp(size*.54,.03,-.1),.05,.02)}
  }else if(few)b.pipe(drum(),[lamp(0,0,-.34),lamp(0,0,0)],r*.45,6,r*1.03,true)
  else{
   // A spun aluminium bowl, its lamp housing behind, a yoke, the ballast box on the frame, a short hood.
   b.pipe(drum(),[lamp(0,0,-.5),lamp(0,0,-.3)],r*.42,8,r*.5,true);b.pipe(paint('zinc',0x9da5a8),[lamp(0,0,-.3),lamp(0,0,-.2),lamp(0,0,-.07),lamp(0,0,.02)],r*.5,12,r*1.05)
   for(const q of [-1,1])b.bar(steel,lamp(q*r*1.12,-r*1.05,-.12),lamp(q*r*1.12,.02,-.12),.012,.05);b.bar(steel,lamp(-r*1.12,-r*1.08,-.12),lamp(r*1.12,-r*1.08,-.12),.05,.012)
   b.slab(paint('steel',0x7d8589),...face(u,v-size*.45,-.42),.2,.12,.1)
  }
  g.face((x,y,d=0)=>lamp(x-u,y-v,d),N,u,v,r,q,few?7:12,form,0)
 }
 // Three more on the top rail that look steeply down, two under the frame on a fork.
 const more=(u:number,y:number,z:number,t:number,id:number)=>{
  const st=sin(t),ct=cos(t),on=(x:number,q:number,d=0):P3=>at(u+x,y+q*ct-d*st,z+q*st+d*ct),tint=kelvin(white).map(q=>q*(.86+.2*hash(id,k.z))) as unknown as P3
  b.bar(shell,on(0,0,-.13),on(0,0,-.01),size,size*.9);g.face(on,[s*ct,-st,c*ct],0,0,r,tint,few?7:12,form,0)
 }
 const {top=0,under=0}=k.lamps
 for(let i=0;i<top;i++){const u=(i-(top-1)/2)*gx;more(u,H+V*ca+size*.55,off+V*sa,1.12+.16*hash(i,k.x),30+i);b.bar(steel,face(u,V,-.27),at(u,H+V*ca+size*.5,off+V*sa),.05,.05)}
 for(let i=0;i<under;i++){const u=(i-(under-1)/2)*(cols-1)*gx,y=H-V*ca-size*1.15;more(u,y,off-V*sa,.42+.12*hash(i,k.z),40+i);b.bar(steel,face(u,-V-size*.45,-.27),at(u,y,off-V*sa-.16),.05,.05)}
 if(under)for(const q of [-1,1])b.bar(skin,at(0,neckY-.1,0),face(q*W*.62,-V-size*.45,-.27),.09,.09)
 return {top:H+V}
}
// What a lens makes of a bank that burns. No lamp of a mast looks where its neighbour looks: those that are set to the far end of the ring
// under the camera run into one ragged white patch, the others stay single points beside it, and what is switched off stays dark in its
// frame (Tokyo, August 2021, from the top of the west stand). One card for each head, all in one call.
// `spread` below 1: the lens is stopped down for a lit ring, and the lamps stay single points, each with little round it (Stockholm).
function glare(list:readonly MastPlan[],level:number,spread:number){
 const p:number[]=[],at:number[]=[],way:number[]=[],size:number[]=[],grid:number[]=[],bits:number[]=[]
 for(const k of list){
  const [ax,az]=k.aim??[0,0],l=hypot(ax-k.x,k.h,az-k.z),{cols,rows,form='round',size:s=form!=='round'?.62:.56}=k.lamps,on=[0,0,0],seed=6.28*hash(k.x*1.7,k.z)
  for(let i=0;i<cols*rows&&i<72;i++)if(!k.dead?.includes(i))on[floor(i/24)]+=2**(i%24)
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){p.push(a,b,0);at.push(k.x,k.h,k.z);way.push((ax-k.x)/l,-k.h/l,(az-k.z)/l);size.push(k.lamps.gap?.[0]??s*1.22,k.lamps.gap?.[1]??s*1.3,seed);grid.push(cols,rows,s);bits.push(...on)}
 }
 const g=new T.BufferGeometry();for(const [name,list_] of [['position',p],['at',at],['way',way],['head',size],['grid',grid],['bits',bits]] as const)g.setAttribute(name,new T.Float32BufferAttribute(list_,3))
 const m=new T.ShaderMaterial({name:'Glare of the banks',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{level:{value:level},spread:{value:spread}},
  vertexShader:`attribute vec3 at,way,head,grid,bits;varying vec2 on;flat varying vec4 lamp_,lie;flat varying vec3 bits_,grid_;
   void main(){vec3 at_=(modelMatrix*vec4(at,1.)).xyz,to=cameraPosition-at_,look=mat3(modelMatrix)*way;float far=length(to);to/=far;vec4 q=viewMatrix*vec4(at_+to*(grid.x*head.x*.5+.6),1.);
    // Where one lamp to the right and one row up lie in the picture.
    vec3 flat_=normalize(vec3(look.x,0.,look.z)),along_=vec3(flat_.z,0.,-flat_.x);float lean=min(.62,.5*asin(-look.y));vec3 up_=flat_*sin(lean)+vec3(0.,cos(lean),0.);lie=vec4((viewMatrix*vec4(along_*head.x,0.)).xy,(viewMatrix*vec4(up_*head.y,0.)).xy);
    // From beside one sees the bowls and no light.
    float into=dot(to,look);vec2 half_=(grid.xy-1.)*.5*head.xy+vec2(5.+.012*far);on=position.xy*half_;lamp_=vec4(grid.z*.40+.0009*far,smoothstep(.02,.40,into),smoothstep(.25,.95,into),head.z);bits_=bits;grid_=vec3(grid.xy,max(head.x,head.y));q.xy+=on;gl_Position=projectionMatrix*q;}`,
  fragmentShader:`varying vec2 on;flat varying vec4 lamp_,lie;flat varying vec3 bits_,grid_;uniform float level,spread;
   bool burns(float n){float w=n<24.?bits_.x:n<48.?bits_.y:bits_.z;return mod(floor(w/exp2(mod(n,24.))),2.)>.5;}
   void main(){float det=lie.x*lie.w-lie.y*lie.z;det=abs(det)<.02?.02:det;vec2 many=(grid_.xy-1.)*.5,cell=vec2(on.x*lie.w-on.y*lie.z,on.y*lie.x-on.x*lie.y)/det,near_=floor(cell+many+.5);
    float light=0.,halo=0.,end_=2.4*grid_.z;
    for(int j=-2;j<3;j++)for(int i=-2;i<3;i++){vec2 c=clamp(near_,vec2(0.),grid_.xy-1.)+vec2(i,j);if(c.x<0.||c.y<0.||c.x>=grid_.x||c.y>=grid_.y||!burns(c.y*grid_.x+c.x))continue;
     vec2 o=c-many;float d=length(on-o.x*lie.xy-o.y*lie.zw),own=fract(sin(c.x*12.9+c.y*78.2+lamp_.w)*43758.5),set_=.5+.5*sin(c.x*.95+lamp_.w)*cos(c.y*1.25+lamp_.w*1.7);
     // How straight this one looks at us.
     float full=lamp_.z*smoothstep(.46,.78,set_+.40*(own-.5))*spread,k=d/(lamp_.x*(.74+.42*full)*mix(1.,spread,.5));
     light+=lamp_.y*(3.4+3.2*full)*exp(-k*k*1.35)+lamp_.z*full*.62/(1.+pow(d/(lamp_.x*1.30),3.2))*smoothstep(end_,.35*end_,d);halo+=full*pow(max(0.,1.-d/4.6),3.);}
    float turn=atan(on.y,on.x),rays=.72+.28*sin(turn*19.+lamp_.w)*sin(turn*31.+2.3*lamp_.w);
    gl_FragColor=vec4(vec3(1.,.985,.95)*(light*level*1.6+.034*halo*rays*lamp_.y),1.);}`})
 m.userData.emitter=true
 const o=new T.Mesh(g,m);o.name='Glare of the banks';o.frustumCulled=false;o.renderOrder=7;o.userData.noShadow=true;return o
}
export function masts(parent:T.Object3D,list:readonly MastPlan[],{lit=false,low=false,level=1,spread=1}:{lit?:boolean,low?:boolean,level?:number,spread?:number}={}){
 const b=new Body(),up=new Body(),g=new Lens(),hold=group(parent);hold.name='Floodlight masts';for(const k of list)buildMast(b,g,k,low,up)
 b.into(hold);settle(hold)
 // Forty metres up the sun is wider than a lamp: on the sand lies the shadow of the pole, and of the head hardly more than a haze.
 const heads=group(hold);up.into(heads);settle(heads);heads.traverse(o=>{o.castShadow=false;o.userData.noShadow=true})
 const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(g.p,3));f.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));f.setAttribute('heart',new T.Float32BufferAttribute(g.c,3))
 const lamps=new T.Mesh(f,glass(lit,level));lamps.name='Floodlights';lamps.castShadow=lamps.receiveShadow=false;lamps.userData.noShadow=true;hold.add(lamps)
 if(lit)hold.add(glare(list,level,spread))
 return hold
}
