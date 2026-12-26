// Where the water that answers enters the materials of a landscape and of a ring. Each
// change hangs on a line of the shader that it finds; tests/nature/living-water.test.ts
// knows these lines, so that nobody loses them unseen.
import * as T from 'three'
import {cell,cells} from '../physics/water'
import {liveFlow,liveLevel,liveShader,living} from './living-water'

type Change=readonly (readonly [string,string])[]
// The same material with more in it. It runs behind what the material does itself.
export function rework(mat:T.Material,name:string,uniforms:Record<string,T.IUniform>,head:string,fragment:Change,vertex:Change=[]){
 const own=mat.onBeforeCompile.bind(mat),key=mat.customProgramCacheKey.bind(mat)
 mat.onBeforeCompile=(s,r)=>{
  own(s,r);Object.assign(s.uniforms,uniforms)
  const swap=(code:string,list:Change)=>{for(const [line,then] of list){if(!code.includes(line))(mat.userData.missing??=[]).push(line);code=code.replace(line,()=>then)}return code}
  s.vertexShader=swap(s.vertexShader,vertex);s.fragmentShader=head+swap(s.fragmentShader,fragment)
 }
 mat.customProgramCacheKey=()=>key()+' '+name
}
// The bed of a river below moving water: the ray bends at the wave, light gathers under a
// crest, and stirred-up mud hangs in it as a cloud. Splashed ground is dark.
export const bedChanges:Change=[
 ['    // Under water the eye does not look straight on.',`    vec4 stir_=vec4(0.);if(liveAt.w>0.&&still>-.5){depth+=liveOf(q).x;stir_=marksOf(q);}
    // Under water the eye does not look straight on.`],
 ['vec3 down=refract(ray,','{vec4 live_=liveOf(S);tilt_+=1.7*live_.zw;lift_=live_.x;stir_.x=marksOf(S).x;}\n     vec3 down=refract(ray,'],
 ['if(depth>0.)damp=1.;','damp=max(damp,.85*stir_.z*smoothstep(.12,.5,stir_.z+.35*(n1-.5)));if(depth>0.)damp=1.;'],
 ['     vec3 body=mix(shallow*.22,deep*.55,1.-exp(-depth*1.1));',`     web*=1.+clamp(lift_*20.,-.6,2.2);
     vec3 body=mix(shallow*.22,deep*.55,1.-exp(-depth*1.1));
     {vec2 z=at3.xz*.37+breath.yx*clock*.012;float curl=texture2D(laceMap,z+.06*texture2D(laceMap,z*.6).bb).b,mud_=smoothstep(.10,.95,stir_.x*(.62+.9*curl));body=mix(body,muddy_,mud_);through*=exp(-mud_*(2.2+26.*path));}`]
]
// net: how much of the net of light on the bed is left. Over a shallow beach the sun is broken by many small waves at once.
export function livingBed(root:T.Object3D,mud:T.Color,net=1){
 const changes=net===1?bedChanges:bedChanges.map(([line,then])=>[line,then.replace('     web*=1.',`     web=1.+(web-1.)*${net.toFixed(2)};web*=1.`)] as const)
 const seen=new Set<T.Material>()
 root.traverse(o=>{if(o instanceof T.Mesh&&!Array.isArray(o.material))seen.add(o.material)})
 for(const m of seen){
  const mat=m as T.Material
  if(!mat.customProgramCacheKey().startsWith('wild-ground-')||mat.userData.living)continue
  mat.userData.living=true
  rework(mat,'living'+(net===1?'':net),{...living,muddy_:{value:mud}},`${liveShader}float lift_=0.;uniform vec3 muddy_;\n`,changes)
 }
}
// The patch of river around the horse: one point for every cell of the physics, but for
// four rows along each edge, where the waves have faded.
export const spared=4
export function patch(){
 const n=cells-2*spared,g=new T.BufferGeometry(),along=new Float32Array(2*n*n),index=new Uint16Array(6*(n-1)*(n-1))
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++){along[k++]=10+spared+i;along[k++]=spared+j}
 for(let j=1,k=0;j<n;j++)for(let i=1;i<n;i++){const a=j*n+i;index.set((i+j)%2?[a-n-1,a-n,a-1,a-1,a-n,a]:[a-n-1,a-n,a,a-n-1,a,a-1],k);k+=6}
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(3*n*n),3));g.setAttribute('along',new T.BufferAttribute(along,2));g.setIndex(new T.BufferAttribute(index,1));return g
}
// For the vertices of both: points of the patch say 10 and more in \`along\`.
export const patchVertex=`
 uniform vec3 liveLevel;uniform vec2 liveFlow;varying float patch_;
 void patchAt(inout vec4 w){if(along.x<1.5){patch_=0.;return;}patch_=1.;w.xz=liveAt.xy+(along-vec2(${(10+cells/2-.5).toFixed(1)},${(cells/2-.5).toFixed(1)}))*${cell.toFixed(2)};vec2 o=w.xz-liveAt.xy;w.y=liveLevel.x+dot(liveLevel.yz,o)+liveOf(w.xz).x;flow_=liveFlow;}
`
export const patchUniforms=()=>({...living,liveLevel,liveFlow})
// What falls back into the water makes small rings, thick and fast at first.
export const ringShader=`
 vec2 rings(vec2 q,float t,float much){vec2 s=vec2(0.);
  for(int k=0;k<2;k++){float size=k==0?5.3:8.9;vec2 p=q*size+float(k)*3.7,c=floor(p);float h=windHash(ivec2(c)),b=t*(1.5+.9*h)+h*17.,n=floor(b),a=b-n;ivec2 e=ivec2(c)+ivec2(int(n)*7,int(n)*13+k*101);
   if(windHash(e)>much*1.15)continue;vec2 o=p-c-.5-.42*(vec2(windHash(e+31),windHash(e+77))-.5);float r=length(o),w=r-.40*a;s+=o/(r+.02)*sin(w*42.)*exp(-w*w*230.)*(1.-a)*smoothstep(.5,.36,r);}
  return s;}
`
// ---- the water of a ring and the pools of Attica
// Clear water over a blue liner. The mesh there is fine enough to rise and fall itself.
const lifted:Change=[['#include <project_vertex>',`{vec4 w=modelMatrix*vec4(transformed,1.);transformed.y+=liveOf(w.xz).x;livePlace=w.xz;liveTurn=normalize(vec2(modelMatrix[0][0],modelMatrix[0][2]));}
 #include <project_vertex>`]]
export const poolChanges:Change=[
 ['    // Follow the bent ray down to the vinyl.','    {vec4 L=liveOf(livePlace);live_=L;ripple+=vec2(dot(L.zw,liveTurn),dot(L.zw,vec2(-liveTurn.y,liveTurn.x)))*1.2;}\n    // Follow the bent ray down to the vinyl.'],
 ['froth=clamp(vColor.a*1.6,0.,1.)*','froth=clamp(vColor.a*1.6+live_.y*1.5,0.,1.)*'],
 ['    vinyl*=.62+.95*light+.18*wide;','    vinyl*=.62+.95*light*(1.+clamp(live_.x*14.,-.6,1.6))+.18*wide;']
]
// The brown pond of a crossing.
export const pondChanges:Change=[
 ['   wake=wakeAt(pondAt.xz,clock);','   wake=wakeAt(pondAt.xz,clock);{vec4 L=liveOf(livePlace);wake=mix(wake,vec3(0.),liveIn(livePlace)*.8);wake.xy+=L.zw;wake.z+=L.y*1.25;float mud_=marksOf(livePlace).x*wetness;diffuseColor=mix(diffuseColor,vec4(.120,.092,.054,.985),mud_*.75);}']
]
export function livingPools(root:T.Object3D){
 const seen=new Set<T.Material>(),head=`${liveShader}varying vec2 livePlace,liveTurn;vec4 live_=vec4(0.);\n`,top=`${liveShader}varying vec2 livePlace,liveTurn;\n`
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||Array.isArray(o.material)||seen.has(o.material))return
  const mat=o.material as T.Material,clear=mat.name==='Clear water';if(!clear&&mat.name!=='Pond water')return
  seen.add(mat);rework(mat,'living',{...living},head,clear?poolChanges:pondChanges,[lifted[0]])
  const own=mat.onBeforeCompile;mat.onBeforeCompile=(s,r)=>{own.call(mat,s,r);s.vertexShader=top+s.vertexShader}
 })
 return seen.size
}
