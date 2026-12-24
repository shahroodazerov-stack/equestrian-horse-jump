// The gardener's half: sprigs and flowers of one sheet, set on balls, cones,
// tufts and long trails. All plants of a ring end in one mesh.
import * as T from 'three'
import {picture} from '../view/textures'
import {stirred} from '../flora'
import {rand} from '../mesh'
import type {P3} from './fences-craft'
// Order of public/arena/greens.webp, see tools/assets/greens.py. Petals are
// white on the sheet and take a dye here.
const cells=['box','olive','geranium','rose','trail','lavender','fir','pine','fern','bamboo','strap','grass','dune','reed','broad','croton','jungle','oleander','citrus','berry','pad','holly','rhodo','grape','moss','ivy','vine','cypress','feather','plume','frond',
 'geraniums','hydrangeas','roses','daisies','cornflowers','bracts','oleanders','lavenders','foxgloves','agapanthus','marigolds','dahlias','hibiscus','paws','heliconia','lotus','thrift','edelweiss','gentians','lantana','rhodos','parsley','lilacs','poppies'] as const
export type Sprig=typeof cells[number]
const at=new Map<Sprig,number>(cells.map((n,i)=>[n,i])),upright=new Set<Sprig>(['olive','lavender','fir','fern','bamboo','strap','grass','dune','reed','croton','jungle','oleander','holly','grape','feather','plume','frond','daisies','cornflowers','lavenders','foxgloves','agapanthus','paws','heliconia','lotus','thrift','parsley','lilacs'])
// A material made before the leaves arrive has none and takes them over then.
let sheet=new T.Texture();const early=new Set<T.MeshStandardMaterial|T.MeshDepthMaterial>();sheet.image=typeof ImageData==='undefined'?undefined:new ImageData(1,1);sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=8;if(sheet.image)sheet.needsUpdate=true
let waiting:Promise<void>|undefined
export const loadGreens=()=>waiting??=picture('arena/greens',{srgb:true}).then(t=>{sheet.dispose();sheet=t;for(const m of early)m.map=t;early.clear()},e=>{waiting=undefined;throw e})

// Heads that are balls, not discs: where they lie in their cell, and how large.
const heads:Partial<Record<Sprig,[number,number,number][]>>={hydrangeas:[[.31,.34,.27],[.72,.38,.26],[.43,.77,.24]],marigolds:[[.5,.52,.19],[.23,.23,.18],[.64,.19,.18]],rhodos:[[.26,.29,.24],[.72,.36,.23],[.45,.74,.21]],geraniums:[[.27,.32,.18],[.71,.28,.19],[.48,.65,.19]]}
const domed=new Set<Sprig>(['hydrangeas','marigolds','rhodos'])

const air={value:new T.Vector4(0,.5,1,0)}
const {sin,cos,PI,sqrt,max,min,round,atan2}=Math
function leafage(){
 const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.7,vertexColors:true,map:sheet});if(!sheet.name)early.add(m)
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{air,...stirred})
  s.vertexShader='attribute vec4 leaf;uniform vec4 air,landed,passing;varying vec4 vLeaf;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {
    // Stems bend from the foot. A horse drags its air along.
    vLeaf=leaf;float loose=leaf.y*leaf.y*.045*air.y,wave=air.x*2.1+dot(position.xz,vec2(.9,1.3));
    vec3 push_=vec3(cos(air.z),0.,sin(air.z))*loose*(.6+.4*sin(wave))+vec3(sin(wave*2.7),.35*sin(wave*3.3),cos(wave*2.3))*loose*.18;
    vec2 r_=position.xz-passing.xy;float k_=leaf.y*leaf.y*exp(-dot(r_,r_)/6.5);push_+=vec3(passing.z,0.,passing.w)*k_*(.013+.007*sin(wave*7.));
    vec2 g_=position.xz-landed.xy;float d_=length(g_);if(landed.z>=0.)push_+=vec3(g_.x,.35*d_,g_.y)/max(d_,.3)*leaf.y*leaf.y*landed.w*.11*exp(-d_*d_/16.-landed.z*2.5)*sin(landed.z*21.-d_*1.7);
    transformed+=push_;
   }`)
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vLeaf;')
   .replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
   void RE_Greens(const in IncidentLight directLight,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 cn,const in PhysicalMaterial material,inout ReflectedLight r){
    IncidentLight l=directLight;l.color*=mix(1.,vLeaf.x,.62);
    RE_Direct_Physical(l,p,n,v,cn,material,r);
    // Leaves and petals let light through, warmer than they reflect it.
    r.directDiffuse+=max(0.,.15-dot(n,l.direction))*.55*l.color*BRDF_Lambert(material.diffuseColor*vec3(1.05,1.18,.72));
   }
   #undef RE_Direct
   #define RE_Direct RE_Greens`)
   .replace('#include <map_fragment>',`
    vec4 c=texture2D(map,vMapUv);
    vec2 span=fwidth(vMapUv)*vec2(textureSize(map,0));float level=max(0.,log2(max(span.x,span.y)));
    float solid=c.a*(1.+.22*level),dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    if((solid-.42)/max(fwidth(solid),.1)+.5<.25+.5*dither)discard;
    // Petals are grey on the sheet: only what has no colour takes the dye.
    float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),petal=vLeaf.z*mix(1.-smoothstep(.22,.42,(hi-lo)/max(hi,.02)),1.,clamp((level-1.8)/2.6,0.,1.));
    c.rgb=mix(c.rgb*1.3*mix(vColor.rgb,vec3(1.),vLeaf.z),vColor.rgb*pow(hi,1.25)*1.25,petal);
    diffuseColor.rgb=c.rgb;`)
   .replace('#include <color_fragment>','')
   .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal),nonPerturbedNormal=normal;')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.60,.80,vLeaf.z)+vLeaf.w;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=vLeaf.x;reflectedLight.indirectSpecular*=vLeaf.x*vLeaf.x;')
 }
 m.customProgramCacheKey=()=>'greens';m.name='Greens'
 return m
}
let cloth:{lit:T.MeshStandardMaterial,cast:T.MeshDepthMaterial}|undefined
const material=()=>{
 if(!cloth){
  cloth={lit:leafage(),cast:new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,alphaTest:.4,side:T.DoubleSide,map:sheet})};if(!sheet.name)early.add(cloth.cast)
 }
 if(typeof fetch!=='undefined')loadGreens().catch(()=>{})
 return cloth
}
export type Card={yaw?:number,pitch?:number,roll?:number,tint?:T.Color,ao?:number,sway?:number,bloom?:boolean,n?:P3,dull?:number,bend?:number}
const q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),w=new T.Vector3(),white=new T.Color(1,1,1),palmGreen=new T.Color(.42,.66,.55)
export class Leaves{
 pos:number[]=[];nor:number[]=[];uv:number[]=[];col:number[]=[];leaf:number[]=[];idx:number[]=[]
 r:()=>number
 constructor(public low=false,seed=3,public fine=low?.5:1){this.r=rand(seed*6151+29)}
 get tris(){return this.idx.length/3}
 private strip(name:Sprig,rows:{p:T.Vector3,x:T.Vector3,t:number}[],o:Card){
  // Half a texel inside the cell, so that no neighbour shows at the edge.
  const i=at.get(name)!,E=.0035,u0=(i%8)/8+E,u1=(i%8+1)/8-E,v1=1-(i>>3)/8-E,v0=1-((i>>3)+1)/8+E,base=this.pos.length/3,c=o.tint??white,ao=o.ao??1,sw=o.sway??.3,n=o.n
  for(const {p,x,t} of rows)for(const s of [-1,1]){
   this.pos.push(p.x+s*x.x,p.y+s*x.y,p.z+s*x.z);
   // Each leaf of a sprig looks its own way: one flat card would shine like a plate.
   v.copy(x).multiplyScalar(s*.55/max(1e-4,x.length()));n?this.nor.push(n[0]+v.x,n[1]+v.y+(t-.5)*.5,n[2]+v.z):this.nor.push(v.x,1,v.z)
   this.uv.push(s<0?u0:u1,v0+(v1-v0)*t);this.col.push(c.r,c.g,c.b)
   this.leaf.push(ao*(upright.has(name)&&!o.bloom?.55+.45*t:1),sw*(upright.has(name)?t:1),o.bloom?1:0,o.dull??0)
  }
  for(let j=0;j<rows.length-1;j++){const a=base+2*j;this.idx.push(a,a+1,a+2,a+1,a+3,a+2)}
 }
 // One sprig. Upright kinds stand on their foot, the others hang on their middle.
 card(name:Sprig,x:number,y:number,z:number,width:number,height:number,o:Card={}){
  e.set(o.pitch??0,o.yaw??0,o.roll??0,'YXZ');q.setFromEuler(e)
  const foot=upright.has(name)?0:-.5,rows=[],n=o.bend?3:1
  for(let j=0;j<=n;j++){const t=j/n;v.set(0,(foot+t)*height,(o.bend??0)*t*t).applyQuaternion(q);rows.push({p:new T.Vector3(x+v.x,y+v.y,z+v.z),x:new T.Vector3(width/2,0,0).applyQuaternion(q),t})}
  this.strip(name,rows,o)
 }
 // A clump seen from every side: a few cards through one stalk.
 tuft(name:Sprig,x:number,y:number,z:number,width:number,height:number,n=4,o:Card={}){
  if(this.low)n=max(2,round(n*.5))
  const a=this.r()*PI
  for(let i=0;i<n;i++){const yaw=a+i*PI/n+(this.r()-.5)*.3,s=.86+.28*this.r();this.card(name,x+(this.r()-.5)*.12*width,y,z+(this.r()-.5)*.12*width,width*s,height*s,{sway:.7,...o,yaw,pitch:(this.r()-.5)*.25,n:[sin(yaw)*.35,.85,cos(yaw)*.35]})}
 }
 // One head of flowers, round, with its own shade at the rim. `whole` closes
 // it to a ball for a head that stands free on its stalk.
 knob(name:Sprig,x:number,y:number,z:number,r:number,n:P3,o:Card&{whole?:boolean}={}){
  const [cx,cy,cr]=heads[name]![(this.r()*3)|0],i=at.get(name)!,base=this.pos.length/3,N=this.fine<.9?5:7,c=o.tint??white,ao=o.ao??1,turn=this.r()*6.3,[F,H,U]=o.whole?[[0,.72,1,.62],[1,.68,-.02,-.76],[0,.52,.80,1]]:[[0,.62,1],[.92,.70,.05],[0,.62,1]],L=F.length
  q.setFromUnitVectors(v.set(0,0,1),w.set(...n).normalize())
  for(let j=0;j<L;j++)for(let k=0;k<(j?N:1);k++){
   const a=2*PI*(k+(j%2)*.5)/N,f=F[j],h=H[j],X=f*cos(a),Y=f*sin(a)
   v.set(r*X,r*Y,r*h).applyQuaternion(q);this.pos.push(x+v.x,y+v.y,z+v.z);v.set(X,Y,h).applyQuaternion(q);this.nor.push(v.x*.8+n[0]*.2,v.y*.8+n[1]*.2+.12,v.z*.8+n[2]*.2)
   const t=turn+a,uu=cx+cr*U[j]*cos(t),vv=cy+cr*U[j]*sin(t);this.uv.push((i%8+uu)/8,1-((i>>3)+vv)/8);this.col.push(c.r,c.g,c.b);this.leaf.push(ao*(o.whole?[1,.95,.78,.45]:[1,.93,.55])[j],o.sway??.25,1,o.dull??0)
  }
  for(let k=0;k<N;k++){this.idx.push(base,base+1+k,base+1+(k+1)%N);for(let j=1;j<L-1;j++){const s=base+1+(j-1)*N,a=s+k,b=s+(k+1)%N,c=a+N,d=b+N;j%2?this.idx.push(a,c,b,b,c,d):this.idx.push(a,c,d,a,d,b)}}
 }
 // Sprigs over a ball or a dome, faces outward, tips up. `from` is the lowest
 // latitude: -1 the whole ball, 0 half of it.
 dome(name:Sprig,[x,y,z]:P3,[rx,ry,rz]:P3,n:number,size:number,o:Card&{from?:number,tints?:T.Color[],lift?:number,shade?:number}={}){
  const from=o.from??-.2,balls=this.fine>.5&&domed.has(name);if(this.low)n=round(n*.45);else if(balls){n=round(n*1.5);size*=.34}else if(this.fine<=.5){n=round(n*.75);size*=1.12}
  for(let i=0;i<n;i++){
   const h=from+(1-from)*(1-(i+.5)/n),a=i*2.39996+this.r()*.7,c=sqrt(max(0,1-h*h)),d=.90+.16*this.r()
   const nx=c*cos(a),nz=c*sin(a),yaw=atan2(nx,nz)+(this.r()-.5)*.9,tilt=-Math.asin(h)*.8+(this.r()-.5)*.6,s=size*(.78+.44*this.r()),up=upright.has(name)
   const shade=o.shade??.45,ao=min(1,(shade+(1-shade)*(h-from)/(1-from))*(.86+.24*this.r()))
   v.set(nx/rx,h/ry,nz/rz).normalize()
   if(balls){this.knob(name,x+rx*nx*(d-.04),y+ry*h*(d-.04),z+rz*nz*(d-.04),s,[v.x,v.y,v.z],{...o,ao,tint:o.tints?o.tints[(this.r()*o.tints.length)|0]:o.tint});continue}
   this.card(name,x+rx*nx*d,y+ry*h*d-(up?s*.35:0),z+rz*nz*d,s,s,{sway:.35,...o,yaw,pitch:up?tilt+.7:tilt,roll:up?(this.r()-.5)*.6:this.r()*6.3,ao:ao*(o.ao??1),tint:o.tints?o.tints[(this.r()*o.tints.length)|0]:o.tint,n:[v.x*.75,v.y*.75+.35,v.z*.75]})
  }
 }
 // The same over a clipped cone or a straight hedge: points with their normal.
 skin(name:Sprig,n:number,size:number,place:(a:number,b:number)=>{p:P3,n:P3},o:Card={}){
  if(this.low)n=round(n*.4)
  for(let i=0;i<n;i++){
   const {p,n:m}=place((i*.754877)%1,(i*.569840)%1),yaw=atan2(m[0],m[2])+(this.r()-.5)*.8,s=size*(.8+.4*this.r())
   this.card(name,p[0],p[1],p[2],s,s,{sway:.1,...o,yaw,pitch:-Math.asin(max(-1,min(1,m[1])))*.9+(this.r()-.5)*.5,roll:this.r()*6.3,ao:(o.ao??1)*(.72+.28*this.r()),n:[m[0]*.8,m[1]*.8+.25,m[2]*.8]})
  }
 }
 // Hangs from a rim: a dome of trails, longest at the front.
 trail(name:Sprig,x:number,y:number,z:number,rx:number,rz:number,drop:number,n:number,o:Card&{arc?:[number,number],w?:number}={}){
  if(this.low)n=max(3,round(n*.6))
  const [a0,a1]=o.arc??[0,2*PI]
  for(let i=0;i<n;i++){
   const a=a0+(a1-a0)*(i+.5)/n+(this.r()-.5)*.2,nx=sin(a),nz=cos(a),l=drop*(.65+.55*this.r()),wd=o.w??l*.75
   this.card(name,x+nx*rx*(1.03+.05*this.r()),y+.10*l-l*.5,z+nz*rz*(1.03+.05*this.r()),wd,l,{sway:.4,...o,yaw:a+(this.r()-.5)*.4,pitch:-.10,ao:(o.ao??1)*(.75+.25*this.r()),n:[nx*.8,.5,nz*.8]})
  }
 }
 // A leaf that leaves the crown at an angle and arches under its weight.
 frond(name:Sprig,x:number,y:number,z:number,length:number,width:number,yaw:number,rise:number,droop:number,o:Card={}){
  const n=this.low?3:5,rows=[];let px=0,py=0,a=rise
  for(let j=0;j<=n;j++){
   const t=j/n
   v.set(x+sin(yaw)*px,y+py,z+cos(yaw)*px);w.set(cos(yaw)*width/2,0,-sin(yaw)*width/2)
   rows.push({p:v.clone(),x:w.clone(),t});const st=length/n;px+=st*cos(a);py+=st*sin(a);a-=droop/n
  }
  this.strip(name,rows,{sway:.8,tint:name==='frond'?palmGreen:undefined,...o,n:[sin(yaw)*.25,.95,cos(yaw)*.25]})
 }
 take(o:Leaves,m:T.Matrix4){
  const base=this.pos.length/3,n3=new T.Matrix3().getNormalMatrix(m)
  for(let i=0;i<o.pos.length;i+=3){v.set(o.pos[i],o.pos[i+1],o.pos[i+2]).applyMatrix4(m);this.pos.push(v.x,v.y,v.z);v.set(o.nor[i],o.nor[i+1],o.nor[i+2]).applyMatrix3(n3).normalize();this.nor.push(v.x,v.y,v.z)}
  for(const x of o.uv)this.uv.push(x);for(const x of o.col)this.col.push(x);for(const x of o.leaf)this.leaf.push(x);for(const x of o.idx)this.idx.push(base+x)
 }
 build(){
  const g=new T.BufferGeometry(),f=(a:number[],n:number)=>new T.BufferAttribute(new Float32Array(a),n)
  g.setAttribute('position',f(this.pos,3));g.setAttribute('normal',f(this.nor,3));g.setAttribute('uv',f(this.uv,2));g.setAttribute('color',f(this.col,3));g.setAttribute('leaf',f(this.leaf,4));g.setIndex(this.idx)
  const {lit,cast}=material(),m=new T.Mesh(g,lit);m.customDepthMaterial=cast;m.castShadow=m.receiveShadow=true;m.name='Greens'
  // The breeze runs on the clock of the room. It decides nothing.
  m.onBeforeRender=()=>{const t=performance.now()/1000;air.value.set(t,.51+.25*sin(1.92*t)+.09*cos(2.3*t),1.01+.15*sin(1.51*t),0)}
  return m
 }
}

