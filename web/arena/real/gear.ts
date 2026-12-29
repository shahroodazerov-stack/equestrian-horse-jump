// WHAT STANDS AND LIES ROUND A RING: television cameras, flight cases, the white chairs of the judges, crates, hoses, a wheelbarrow,
// a quad, loudspeakers, moving heads. Real models of other people (tools/assets/gear/list.json, all CC0 or CC BY), each in a near and a
// far form, all on one pair of pictures: one draw for a whole ring. Everything is life-size and looks towards +z.
//
//   gear(s,[{kind:'camera',x:-22,z:14,yaw:1.2},{kind:'case',x:-23,z:15.1,yaw:.4,tint:0x8a1f22}])
//
// Whoever stands with it comes from k.person. Turn nothing quite square to its neighbour, and lay the cables where feet do not go.
import * as T from 'three'
import {MeshoptDecoder} from 'meshoptimizer'
import {picture} from '../../view/textures'
import {forRing} from '../../view/ring-files'
import type {Stage} from './stage'
import {aside} from './yard'
import {crate} from './crate'
import {coolbox} from './coolbox'

export type Gear='camera'|'tripod'|'case'|'trunk'|'chair'|'director'|'stool'|'bag'|'crate'|'carton'|'cart'|'truck'|'generator'|'hose'|'hose-flat'|'extinguisher'|'barrow'|'broom'|'quad'|'golf'|'ambulance'|'head'|'array'|'speaker'|'cooler'|'cone'|'cable'|'can'|'toolbox'|'pot'|'terrace'
export type Put={kind:Gear,x:number,y?:number,z:number,yaw?:number,
 // Tipped forward and to the side, in radians: a broom against the rail, a barrow on its nose.
 lean?:readonly [number,number],size?:number,
 // Takes the place of white: a chair in another colour, a case with a red back.
 tint?:number}
type Part={name:Gear,far:number,n:number,t:number,at:[number,number,number],s:number,a:number,b:number}
let file:ArrayBuffer|undefined,skin:[T.Texture,T.Texture]|undefined,going:Promise<void>|undefined
export const loadGear=()=>going??=Promise.all([picture('gear/sheet',{srgb:true,up:false}),picture('gear/sheet-n',{up:false}),fetch('./gear/gear.bin').then(r=>{if(!r.ok)throw Error('gear.bin '+r.status);return r.arrayBuffer()})]).then(([a,b,c])=>{skin=[a,b];file=c},e=>{going=undefined;throw e})
forRing(loadGear)

const shapes=new Map<string,T.BufferGeometry>()
function shape(name:Gear,far:number){
 const key=name+far;let g=shapes.get(key);if(g)return g
 const size=new DataView(file!).getUint32(0,true),parts=JSON.parse(new TextDecoder().decode(new Uint8Array(file!,4,size))) as Part[];let at=4+size
 for(const p of parts){
  const v=new Uint8Array(p.n*16),i=new Uint8Array(p.t*12);MeshoptDecoder.decodeVertexBuffer(v,p.n,16,new Uint8Array(file!,at,p.a));MeshoptDecoder.decodeIndexBuffer(i,p.t*3,4,new Uint8Array(file!,at+p.a,p.b));at+=p.a+p.b
  const d=new DataView(v.buffer),P=new Float32Array(3*p.n),N=new Int8Array(4*p.n),U=new Uint16Array(2*p.n)
  for(let k=0;k<p.n;k++){for(let j=0;j<3;j++){P[3*k+j]=p.at[j]+d.getUint16(16*k+2*j,true)/65535*p.s;N[4*k+j]=d.getInt8(16*k+8+j)}N[4*k+3]=v[16*k+6]*127;U[2*k]=d.getUint16(16*k+12,true);U[2*k+1]=d.getUint16(16*k+14,true)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(P,3));q.setAttribute('normal',new T.BufferAttribute(N,4,true));q.setAttribute('uv',new T.BufferAttribute(U,2,true));q.setIndex(new T.BufferAttribute(new Uint32Array(i.buffer),1));q.computeBoundingSphere();q.computeBoundingBox();shapes.set(p.name+p.far,q)
 }
 for(const f of [0,1]){for(const k of ['crate','cooler'])shapes.get(k+f)?.dispose();shapes.set('crate'+f,crate(f)).set('cooler'+f,coolbox(f))}
 return shapes.get(key)!
}
// How wide, high and deep a thing is, or nothing where the file is not there (in a test, for example).
export const extent=(name:Gear)=>{if(!file)return;const b=shape(name,0).boundingBox!;return b.getSize(new T.Vector3())}

let cloth:T.MeshStandardMaterial|undefined
function coat(){
 if(cloth)return cloth
 const m=cloth=new T.MeshStandardMaterial({map:skin![0],normalMap:skin![1],roughness:1,metalness:1,side:T.DoubleSide});m.name='Gear'
 m.onBeforeCompile=q=>{
  q.fragmentShader='vec2 worn_;vec4 own_;\n'+q.fragmentShader
   // One metre away a texel is as large as a thumb, and the blocks the picture was packed in showed on every plain panel. There the hue
   // comes from the next smaller picture, which is smooth, and a little grain of old paint lies on it.
   .replace('#include <map_fragment>',`#include <map_fragment>
   {vec2 t_=vMapUv*vec2(textureSize(map,0)),d_=fwidth(t_);float big_=smoothstep(.9,.35,max(d_.x,d_.y));if(big_>0.){vec3 s_=textureLod(map,vMapUv,2.).rgb,m_=mix(diffuseColor.rgb,textureLod(map,vMapUv,1.).rgb,.6);const vec3 y_=vec3(.2126,.7152,.0722);
    float g_=fract(sin(dot(floor(t_*7.),vec2(12.9898,78.233)))*43758.5453)-.5;diffuseColor.rgb=mix(diffuseColor.rgb,s_*clamp(dot(m_,y_)/max(dot(s_,y_),.003),.35,2.2)*(1.+.07*g_),big_);}}
   // The empty foot of the picture stands for plain plastic, in four colours: the first takes the tint, the others keep their own. Rubbed
   // here and there, and the dust of the ring sits low down.
   own_=vec4(0.);if(vMapUv.y>.80){float i_=floor(vMapUv.x*8.);vec2 f_=vec2(fract(vMapUv.x*8.),(vMapUv.y-.81)/.18),q_=f_*vec2(9.,5.),k_=floor(q_),e_=fract(q_);e_=e_*e_*(3.-2.*e_);
    #define H_(a) fract(sin(dot(a,vec2(12.9898,78.233)))*43758.5453)
    float n_=mix(mix(H_(k_),H_(k_+vec2(1.,0.)),e_.x),mix(H_(k_+vec2(0.,1.)),H_(k_+1.),e_.x),e_.y);
    vec3 c_=i_<.5?vec3(.86):i_<1.5?vec3(.74,.74,.715):i_<2.5?vec3(.22,.23,.24):vec3(.02);c_*=.90+.16*n_;c_=mix(c_,vec3(.36,.31,.24),.42*smoothstep(.42,.0,f_.y+.30*n_-.08));own_=vec4(c_,i_<.5?.5:1.);worn_.x=n_;diffuseColor.rgb=c_;}`)
   .replace('#include <color_fragment>','#include <color_fragment>\n if(own_.a>.9)diffuseColor.rgb=own_.rgb;')
   // The second picture: slope across and up, roughness, metal.
   .replace('#include <roughnessmap_fragment>','if(own_.a>0.)worn_=vec2(.36+.22*worn_.x,0.);else worn_=texture2D(normalMap,vNormalMapUv).ba;float roughnessFactor=clamp(worn_.x,worn_.y<.3?.42:.09,1.);/* a garden chair is dull plastic: polished it showed the clouds like chrome */')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=worn_.y;')
   .replace('#include <normal_fragment_maps>','if(own_.a<=0.){vec3 e_;e_.xy=texture2D(normalMap,vNormalMapUv).xy*2.-1.;e_.z=sqrt(max(.05,1.-dot(e_.xy,e_.xy)));normal=normalize(tbn*e_);}')
 }
 m.customProgramCacheKey=()=>'gear';return m
}
const shade=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
export function gear(s:Pick<Stage,'sc'|'root'|'low'>,list:readonly Put[]){
 if(!file||!skin||!list.length)return
 const forms=s.low?[1]:[0,1],kinds=[...new Set(list.map(p=>p.kind))],all=kinds.flatMap(k=>forms.map(f=>shape(k,f)))
 const mesh=new T.BatchedMesh(list.length,all.reduce((a,g)=>a+g.getAttribute('position').count,0),all.reduce((a,g)=>a+g.index!.count,0),coat()),ids=new Map<Gear,number[]>()
 for(const k of kinds)ids.set(k,forms.map(f=>mesh.addGeometry(shape(k,f))))
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),hue=new T.Color(),stand:number[]=[],index:number[]=[],v=new T.Vector3()
 list.forEach((p,i)=>{
  mesh.addInstance(ids.get(p.kind)!.at(-1)!);e.set(p.lean?.[0]??0,p.yaw??0,p.lean?.[1]??0,'YXZ');mesh.setMatrixAt(i,m.compose(new T.Vector3(p.x,p.y??0,p.z),q.setFromEuler(e),new T.Vector3().setScalar(p.size??1)))
  // No two things of a kind have stood in the sun for as long.
  hue.set(p.tint??(p.kind==='cooler'?0xb0201e:0xffffff)).multiplyScalar(.90+.10*Math.abs(Math.sin(p.x*3.1+p.z*7.7)));mesh.setColorAt(i,hue)
  const g=shape(p.kind,1),at=g.getAttribute('position'),from=stand.length/3;for(let j=0;j<at.count;j++){v.fromBufferAttribute(at,j).applyMatrix4(m);stand.push(v.x,v.y,v.z)}for(const j of g.index!.array)index.push(from+j)
 })
 // Near forms within 18 metres of the lens; a longer lens comes nearer.
 if(!s.low){
  const eye=new T.Vector3(),seen=new T.Vector3(1e9,0,0),at=new Uint8Array(list.length).fill(1);let lens=0
  const draw=T.BatchedMesh.prototype.onBeforeRender as (...of:unknown[])=>void
  mesh.onBeforeRender=function(this:T.BatchedMesh,r,sc,camera,g,mat){
   if(camera instanceof T.PerspectiveCamera){
    eye.setFromMatrixPosition(camera.matrixWorld);const wide=.5206*camera.projectionMatrix.elements[5]
    if(eye.distanceToSquared(seen)>.8||Math.abs(wide/lens-1)>.06){seen.copy(eye);lens=wide;list.forEach((p,i)=>{const d=Math.hypot(p.x-eye.x,(p.y??0)+.7-eye.y,p.z-eye.z)/wide/(reach[p.kind]??1),w=d<18*(at[i]?1:1.12)?0:1;if(w!==at[i]){at[i]=w;mesh.setGeometryIdAt(i,ids.get(p.kind)![w])}})}
   }
   draw.call(this,r,sc,camera,g,mat)
  } as typeof mesh.onBeforeRender
 }
 mesh.sortObjects=false;mesh.castShadow=mesh.receiveShadow=true;mesh.customDepthMaterial=shade;mesh.name='Gear round the ring';mesh.computeBoundingSphere()
 mesh.userData.stand=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(stand),3)).setIndex(index)
 aside(s as Stage).add(mesh);return mesh
}
// What is large shows its corners from further away.
const reach:Partial<Record<Gear,number>>={quad:1.8,golf:2,ambulance:3,camera:1.3,tripod:1.3,array:2,generator:1.3,cart:1.3,director:.55}
