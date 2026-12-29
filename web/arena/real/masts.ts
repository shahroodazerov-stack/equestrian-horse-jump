// Floodlight masts as they stand beside real rings: a round steel shaft or a lattice, a head of
// lamps bolted to a frame, a ladder, a cable tray. All masts of one ring are two meshes, steel and glass.
//
//   masts(scene,[{x:-50,z:-52,h:31,lamps:{cols:8,rows:5}}],{lit:night,low})
import * as T from 'three'
import {group} from '../../mesh'
import {Body,type P3} from '../body'
import {paint,settle} from '../surfaces'

const {sin,cos,PI,hypot,atan2,max,min,round}=Math
export type MastPlan={
 x:number,z:number
 // Height of the middle of the lamps, and of the ground the mast stands on.
 h:number,ground?:number
 pole?:'tube'|'lattice'|'square'|'none'
 // Diameter at the foot and under the head.
 foot?:number,neck?:number
 colour?:number
 // Colour of the frame that carries the lamps, if it is not that of the pole.
 frame?:number
 // Lamps across and up. gap is the distance between them, size the width of one.
 lamps:{cols:number,rows:number,gap?:readonly [number,number],size?:number,form?:'round'|'led',staggered?:boolean,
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
 face(at:(u:number,v:number,d?:number)=>P3,n:P3,u:number,v:number,r:number,tint:P3,sides:number,form:'round'|'led',yaw:number){
  const push=(q:P3,k:number,m:P3=n)=>{this.p.push(...q);this.n.push(...m);this.c.push(tint[0]*k,tint[1]*k,tint[2]*k)}
  if(form==='led'){
   // Three slim modules side by side, each a grid of small lenses that blur into one bright band.
   for(let i=-1;i<2;i++){const w=r*.29,x=u+i*r*.66,q=(s:number,t:number)=>at(x+s*w,v+t*r*.86,.01),A=q(-1,-1),B=q(1,-1),C=q(1,1),D=q(-1,1),M=q(0,0);for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]]){push(M,1);push(a,.5);push(b,.5)}}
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

function lattice(b:Body,at:(x:number,y:number,z:number)=>P3,y0:number,y1:number,w0:number,w1:number,low:boolean){
 const n=round((y1-y0)/((w0+w1)*(low?1.1:.62))),half=(y:number)=>(w0+(w1-w0)*(y-y0)/(y1-y0))/2,m=zinc(),p=(i:number,y:number)=>{const s=half(y),[a,c]=[[-1,-1],[1,-1],[1,1],[-1,1]][i%4];return at(a*s,y,c*s)},sides=low?4:6
 for(let i=0;i<4;i++){
  b.pipe(m,[p(i,y0),p(i,y1)],.07,sides)
  for(let k=0;k<n;k++){const a=y0+(y1-y0)*k/n,c=y0+(y1-y0)*(k+1)/n;b.pipe(m,k%2?[p(i,a),p(i+1,c)]:[p(i+1,a),p(i,c)],.03,low?3:5);if(k%2===0)b.pipe(m,[p(i,a),p(i+1,a)],.03,low?3:5)}
 }
}
// `up` is the body of the head, `b` that of the pole and of everything if there is only one.
export function buildMast(b:Body,g:Lens,k:MastPlan,low:boolean,up=b){
 const [ax,az]=k.aim??[0,0],yaw=atan2(ax-k.x,az-k.z),s=sin(yaw),c=cos(yaw),G=k.ground??0,at=(x:number,y:number,z:number):P3=>[k.x+x*c+z*s,G+y,k.z-x*s+z*c]
 const {cols,rows,form='round',size=form==='led'?.62:.56,staggered=false}=k.lamps,gx=k.lamps.gap?.[0]??size*1.22,gy=k.lamps.gap?.[1]??size*1.3
 const H=k.h-G,W=(cols-1)*gx/2+size*.62,V=(rows-1)*gy/2+size*.3,neckY=H+(k.pole==='lattice'?-V-.3:k.lamps.under?-V-size*1.5:V*.72),foot=k.foot??.42+H*.013,neck=k.neck??foot*.5,skin=paint('steel',k.colour??0xa9b0b3),n=low?8:18
 if(k.pole!=='none'){
 // Footing: a round concrete collar that stands out of the paving, holding-down bolts, a base plate.
 b.turn(paint('concrete',0xb4b0a6),k.x,k.z,[[foot*1.25,G],[foot*1.25,G+.22],[foot*1.1,G+.26],[0,G+.26]],low?8:16)
 if(k.pole==='lattice')lattice(b,at,.2,neckY,foot*3.4,neck*3.2,low)
 else{
  const R=(y:number)=>(foot+(neck-foot)*y/neckY)/2
  if(k.pole==='square')b.bar(skin,at(0,.2,0),at(0,neckY,0),foot*.8,foot*.8)
  else b.turn(skin,k.x,k.z,[[R(0),G+.26],[R(neckY*.5),G+neckY*.5],[R(neckY),G+neckY],[0,G+neckY+.03]],n)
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
 const run=hypot(ax-k.x,az-k.z),lean=min(.62,.5*atan2(H,run)),ca=cos(lean),sa=sin(lean),off=.36+neck/2,face=(u:number,v:number,d=0):P3=>at(u,H+v*ca-d*sa,off+v*sa+d*ca),N:P3=[s*ca,-sa,c*ca]
 const steel=k.frame!==undefined?paint('steel',k.frame):skin,shell=k.lamps.body!==undefined?paint('steel',k.lamps.body):drum()
 for(let j=0;j<rows;j++){const v=(j-(rows-1)/2)*gy-size*.55;b.bar(steel,face(-W,v,-.12),face(W,v,-.12),.07,.07);if(!low)b.bar(steel,face(-W,v,-.42),face(W,v,-.42),.05,.05)}
 const posts=max(2,round(W/1.1)+1);for(let i=0;i<posts;i++){const u=-W+2*W*i/(posts-1);b.bar(steel,face(u,-V-size*.45,-.27),face(u,V,-.27),.08,.08)}
 if(k.pole!=='none'&&!k.lamps.under)for(const y of [-.45,.35])for(const q of [-1,1])b.bar(steel,at(q*neck*.3,H+V*y,neck*.2),face(q*W*.42,V*y,-.3),.09,.09)
 if(k.deck){const y=-V-1.05,w=W*1.02;b.slab(zinc(),...at(0,H+y,off-.4),.01,.01,.01);const D=(x:number,z:number,h=0)=>at(x,H+y+h,off-.4+z);b.leaf(zinc(),D(-w,-.5),D(w,-.5),D(w,.5),D(-w,.5));for(const [x0,z0,x1,z1] of [[-w,-.5,w,-.5],[-w,.5,w,.5],[-w,-.5,-w,.5],[w,-.5,w,.5]]){b.bar(zinc(),D(x0,z0),D(x1,z1),.05,.12);if(!low){for(const h of [.55,1.08])b.pipe(zinc(),[D(x0,z0,h),D(x1,z1,h)],.02,4);const m=max(1,round(hypot(x1-x0,z1-z0)/1.3));for(let i=0;i<=m;i++){const x=x0+(x1-x0)*i/m,z=z0+(z1-z0)*i/m;b.pipe(zinc(),[D(x,z),D(x,z,1.08)],.02,4)}}}}
 if(k.rod!==0&&k.pole!=='none')b.pipe(zinc(),[at(0,neckY,0),at(0,neckY+(k.rod??2.6),0)],.03,low?3:5,.012)
 const r=size/2,white=k.white??5600,few=low||!!k.plain
 for(let j=0;j<rows;j++)for(let i=0;i<cols-(staggered&&j%2?1:0);i++){
  const u=(i-(cols-1)/2)*gx+(staggered&&j%2?gx/2:0),v=(j-(rows-1)/2)*gy,id=j*cols+i,own=hash(id+k.x*3.1,k.z)
  // Each lamp is set to its own spot. toe spreads the head over the ring.
  const a=(k.toe??.05)*u*.16+(own-.5)*.06,e=(hash(id,k.x)-.5)*.07,lamp=(x:number,y:number,d=0):P3=>face(u+x*cos(a)+d*sin(a),v+y+d*e,d*cos(a)-x*sin(a))
  const tint=kelvin(white+(own-.5)*(k.uneven??(form==='led'?120:700))),off_=k.dead?.includes(id),q:P3=off_?[.03,.03,.03]:tint.map(t=>t*(.86+.2*hash(id,7+k.z))) as unknown as P3
  if(form==='led'){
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
// A bank that looks into the lens is no picture of forty lamps any more: they run into one white patch with a short halo, the more so
// the straighter it looks at one. Its edge stays that of the lamps, row by row, and it leans and narrows with the bank. One card for each head, all in one call.
function glare(list:readonly MastPlan[],level:number){
 const p:number[]=[],at:number[]=[],way:number[]=[],size:number[]=[],grid:number[]=[]
 for(const k of list){
  const [ax,az]=k.aim??[0,0],l=hypot(ax-k.x,k.h,az-k.z),{cols,rows,form='round',size:s=form==='led'?.62:.56}=k.lamps,share=1-(k.dead?.length??0)/(cols*rows)
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){p.push(a,b,0);at.push(k.x,k.h,k.z);way.push((ax-k.x)/l,-k.h/l,(az-k.z)/l);size.push(k.lamps.gap?.[0]??s*1.22,k.lamps.gap?.[1]??s*1.3,share);grid.push(cols,rows,s)}
 }
 const g=new T.BufferGeometry();for(const [name,list_] of [['position',p],['at',at],['way',way],['head',size],['grid',grid]] as const)g.setAttribute(name,new T.Float32BufferAttribute(list_,3))
 const m=new T.ShaderMaterial({name:'Glare of the banks',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{level:{value:level}},
  vertexShader:`attribute vec3 at,way,head,grid;varying vec2 on;varying vec3 lamp_;varying vec4 lie;varying vec2 many;uniform float level;
   void main(){vec3 at_=(modelMatrix*vec4(at,1.)).xyz,to=cameraPosition-at_,look=mat3(modelMatrix)*way;float far=length(to);to/=far;vec4 q=viewMatrix*vec4(at_+to*(grid.x*head.x*.5+.6),1.);
    // Where one lamp to the right and one row up lie in the picture.
    vec3 flat_=normalize(vec3(look.x,0.,look.z)),along_=vec3(flat_.z,0.,-flat_.x);float lean=min(.62,.5*asin(-look.y));vec3 up_=flat_*sin(lean)+vec3(0.,cos(lean),0.);lie=vec4((viewMatrix*vec4(along_*head.x,0.)).xy,(viewMatrix*vec4(up_*head.y,0.)).xy);many=(grid.xy-1.)*.5;
    // From beside one sees the bowls and no light.
    float seen=smoothstep(.05,.75,dot(to,look));vec2 half_=(grid.xy-1.)*.5*head.xy+vec2(7.+.02*far);on=position.xy*half_;lamp_=vec3(grid.z*.50+.0032*far,seen*seen*head.z*level,at_.x*.37+at_.z*.11);q.xy+=on;gl_Position=projectionMatrix*q;}`,
  fragmentShader:`varying vec2 on;varying vec3 lamp_;varying vec4 lie;varying vec2 many;uniform float level;
   void main(){float det=lie.x*lie.w-lie.y*lie.z;det=abs(det)<.02?.02:det;vec2 cell=vec2(on.x*lie.w-on.y*lie.z,on.y*lie.x-on.x*lie.y)/det;
    vec2 near_=clamp(floor(cell+many+.5)-many,-many,many);float d=length(on-near_.x*lie.xy-near_.y*lie.zw),k=d/lamp_.x,core=exp(-k*k*.8),halo=pow(max(0.,1.-d/8.4),3.2),own=fract(sin(dot(near_,vec2(12.99,78.23))+lamp_.z)*4375.85);
    // No two lamps of a bank look the same way: those at its edge show as single ones, and the patch has no square corners.
    gl_FragColor=vec4((vec3(1.,.985,.95)*5.5*core*level*mix(1.,.10+.9*own,smoothstep(.55,1.,max(abs(near_.x)/max(.5,many.x),abs(near_.y)/max(.5,many.y))*.62+.38*length(near_/max(vec2(.5),many))/1.41))+vec3(.80,.90,1.12)*.34*halo)*lamp_.y,1.);}`})
 m.userData.emitter=true
 const o=new T.Mesh(g,m);o.name='Glare of the banks';o.frustumCulled=false;o.renderOrder=7;o.userData.noShadow=true;return o
}
export function masts(parent:T.Object3D,list:readonly MastPlan[],{lit=false,low=false,level=1}:{lit?:boolean,low?:boolean,level?:number}={}){
 const b=new Body(),up=new Body(),g=new Lens(),hold=group(parent);hold.name='Floodlight masts';for(const k of list)buildMast(b,g,k,low,up)
 b.into(hold);settle(hold)
 // Forty metres up the sun is wider than a lamp: on the sand lies the shadow of the pole, and of the head hardly more than a haze.
 const heads=group(hold);up.into(heads);settle(heads);heads.traverse(o=>{o.castShadow=false;o.userData.noShadow=true})
 const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(g.p,3));f.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));f.setAttribute('heart',new T.Float32BufferAttribute(g.c,3))
 const lamps=new T.Mesh(f,glass(lit,level));lamps.name='Floodlights';lamps.castShadow=lamps.receiveShadow=false;lamps.userData.noShadow=true;hold.add(lamps)
 if(lit)hold.add(glare(list,level))
 return hold
}
