// WHAT STANDS WITHIN REACH OF THE RIDER: tables, casks, baskets of fruit, cloth. Scans and things
// built in Blender (tools/assets/props/build.py), each in a near and a far form. All of a land lie on
// one pair of sheets and go to the card in one call. Everything here is life-size, in metres.
//   s.prop('cask',x,z,turn,{up,size,dye,tip})            beside a flag, x and z as in s.put
//   s.lay(x,z,turn,p=>{p('table',0,0);p('jug',.2,.1,0,{up:.746})})   a group: places in metres round its middle
//   placeProp(root,'cask',X,y,Z,turn,more)                anywhere else in the world
import * as T from 'three'
import {picture} from '../view/textures'
import {due} from '../cells'
import {noiseShader} from '../wild-ground'

type Part=[corner:number,corners:number,index:number,indices:number]
export type Told={corners:number,things:Record<string,{size:number,box:[[number,number,number],[number,number,number]],near:Part,far:Part}>}
type Size=number|readonly [number,number,number]
export type More={up?:number,size?:Size,dye?:readonly [number,number,number],tip?:number}
type Piece={name:string,m:T.Matrix4,size:number,up:number,dye:readonly [number,number,number]}
let told:Told|undefined,blob:ArrayBuffer|undefined,sheets:[T.Texture,T.Texture]|undefined,going:Promise<void>|undefined
export const loadProps=()=>going??=Promise.all([fetch('./props/shapes.json').then(r=>r.json() as Promise<Told>).then(t=>told=t),fetch('./props/shapes.bin').then(r=>r.arrayBuffer()),picture('props/sheet',{srgb:true,layers:8}),picture('props/sheet-n',{layers:8})]).then(([,b,c,d])=>{blob=b;sheets=[c,d]}).catch(e=>{going=undefined;throw e})
// The list of the things, for another core that has not loaded it.
export const toldProps=()=>told
export const tellProps=(t:Told|undefined)=>{told??=t}
// Half the width of a thing, for whoever wants to keep clear of it.
// Length, height and depth of a thing, or nothing where the pictures are not there (in a test, for example).
export const sizeOf=(name:string):readonly [number,number,number]|undefined=>{const b=told?.things[name]?.box;return b&&[b[1][0]-b[0][0],b[1][1]-b[0][1],b[1][2]-b[0][2]]}
export const breadthOf=(name:string)=>{const b=told?.things[name]?.box;return b?Math.max(-b[0][0],b[1][0],-b[0][2],b[1][2]):.4}
const books=new WeakMap<T.Object3D,Piece[]>(),up_=new T.Vector3(0,1,0),side_=new T.Vector3(1,0,0),q1=new T.Quaternion(),q2=new T.Quaternion()
export function placeProp(root:T.Object3D,name:string,x:number,y:number,z:number,turn:number,{up=0,size=1,dye=[1,1,1],tip=0}:More={}){
 let l=books.get(root);if(!l)books.set(root,l=[])
 q1.setFromAxisAngle(up_,turn);if(tip)q1.multiply(q2.setFromAxisAngle(side_,tip))
 const [a,b,c]=typeof size==='number'?[size,size,size]:size;l.push({name,size:Math.max(a,b,c),up,dye,m:new T.Matrix4().compose(new T.Vector3(x,y+up,z),q1,new T.Vector3(a,b,c))})
}
export const propsOf=(root:T.Object3D):readonly Piece[]=>books.get(root)??[]

function skin(low:boolean){
 const m=new T.MeshStandardMaterial({roughness:.8,side:T.DoubleSide}),[pic,rel]=sheets!
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{sheet:{value:pic},slopes:{value:rel}})
  s.vertexShader='attribute vec2 place;attribute vec4 tone,mark;varying vec3 where_,dye_,wide_;varying vec4 tone_,mark_;varying vec2 foot_;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   {int id_=int(getIndirectIndex(gl_DrawID)),n_=textureSize(batchingColorTexture,0).x;vec4 own=texelFetch(batchingColorTexture,ivec2(id_%n_,id_/n_),0);
    where_=vec3(place,mark.x*255.);tone_=vec4(tone.rgb*tone.rgb*4.,tone.a);mark_=mark;dye_=mix(vec3(1.),own.rgb,mark.y);
    vec4 w_=batchingMatrix*vec4(transformed,1.);wide_=w_.xyz;foot_=vec2(w_.y-batchingMatrix[3].y+own.a,fract(batchingMatrix[3].x*.37+batchingMatrix[3].z*.71));}`)
  s.fragmentShader=`precision highp sampler2DArray;varying vec3 where_,dye_,wide_;varying vec4 tone_,mark_;varying vec2 foot_;uniform sampler2DArray sheet,slopes;${noiseShader}
   vec3 slope_,thin_;float rough_,metal_,shade_;
`+s.fragmentShader.replace('#include <color_fragment>',`{
    vec3 at=vec3(where_.xy,floor(where_.z+.5));vec4 c=texture(sheet,at),n=texture(slopes,at);
    slope_=vec3(n.xy*2.-1.,1.);rough_=n.z;metal_=clamp((1.-c.a)*2.,0.,1.);shade_=n.w*tone_.a;
    // No two of a kind are alike: one has stood in the sun, one in the shed.
    vec3 col=c.rgb*tone_.rgb*dye_*mix(vec3(.80,.82,.86),vec3(1.14,1.10,1.02),foot_.y);
    // What stands in the grass is wet and earthy at the foot.
    float h=foot_.x+.10*(noise(wide_.xz*9.+wide_.y*5.)-.5)+.05*(noise(wide_.xz*31.)-.5),soil=smoothstep(.17,-.02,h)*(1.-.6*metal_);
    col=mix(col*mix(vec3(1.),vec3(.60,.58,.50),smoothstep(.34,.02,h)),vec3(.105,.082,.048),soil*.62);rough_=mix(rough_,.95,soil);
    diffuseColor.rgb=col;thin_=mark_.z>.5?col:vec3(0.);}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(rough_,.08,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=metal_;')
   .replace('#include <normal_fragment_maps>',`{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 ux=dFdx(where_.xy),uy=dFdy(where_.xy);float det=ux.x*uy.y-ux.y*uy.x;if(abs(det)>1e-14){vec3 t=normalize((px*uy.y-py*ux.y)*sign(det)),b=normalize((py*ux.x-px*uy.x)*sign(det));normal=normalize(normal+t*slope_.x+b*slope_.y);}}`)
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=shade_;reflectedLight.indirectSpecular*=shade_*shade_;reflectedLight.directDiffuse*=.55+.45*smoothstep(.0,.55,shade_);')
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS>0
   if(mark_.z>.5){float back=max(0.,-dot(normal,directionalLights[0].direction));reflectedLight.directDiffuse+=pow(max(thin_,vec3(1e-4)),vec3(.85))*directionalLights[0].color*RECIPROCAL_PI*back*.42;}
   #endif`)
 }
 m.customProgramCacheKey=()=>'props'+(low?1:0);return m
}
// Called once, when everything of the land has found its place. `held` is for things inside a body that is itself
// shown from near by only: they always have their near form.
const most=30000
export function drawProps(root:T.Object3D,low:boolean,held=false){
 const list=propsOf(root).filter(p=>told?.things[p.name]);if(!list.length||!told||!blob||!sheets)return
 const names=[...new Set(list.map(p=>p.name))],shapes=names.flatMap(n=>{const t=told!.things[n];return low?[t.far]:held?[t.near]:[t.near,t.far]}),sum=(i:number)=>shapes.reduce((s,p)=>s+p[i],0)
 const o=new T.BatchedMesh(list.length,sum(1),sum(3),skin(low)),v=blob,first=told.corners*18
 const cut=([c,n,i,k]:Part)=>{
  const g=new T.BufferGeometry(),d=new DataView(v,c*18,n*18),P=new Int16Array(n*4),N=new Int8Array(n*4),U=new Uint16Array(n*2),C=new Uint8Array(n*4),K=new Uint8Array(n*4)
  for(let j=0;j<n;j++){const a=j*18,k=d.getUint8(a+9);for(let e=0;e<3;e++){P[4*j+e]=d.getInt16(a+2*e,true);N[4*j+e]=d.getInt8(a+6+e)}for(let e=0;e<4;e++)C[4*j+e]=d.getUint8(a+14+e);U[2*j]=d.getUint16(a+10,true);U[2*j+1]=d.getUint16(a+12,true);K[4*j]=k&15;K[4*j+1]=k&16?255:0;K[4*j+2]=k&32?255:0}
  for(const [name,a,s] of [['position',P,4],['normal',N,4],['place',U,2],['tone',C,4],['mark',K,4]] as const)g.setAttribute(name,new T.BufferAttribute(a,s,true))
  g.setIndex(new T.BufferAttribute(new Uint16Array(v.slice(first+i*2,first+(i+k)*2)),1));const id=o.addGeometry(g);g.dispose();return id
 }
 const forms=new Map(names.map(n=>{const t=told!.things[n],far=cut(held&&!low?t.near:t.far);return [n,{near:low||held?far:cut(t.near),far,few:t.far[3]/3,more:(t.near[3]-t.far[3])/3,size:t.size,reach:Math.hypot(...[0,1,2].map(i=>t.box[1][i]-t.box[0][i]))/2}]})),m=new T.Matrix4(),tone=new T.Color()
 const pieces=list.map((p,i)=>{const f=forms.get(p.name)!,id=o.addInstance(f.far);o.setMatrixAt(id,m.copy(p.m).scale(new T.Vector3(f.size,f.size,f.size)));o.setColorAt(id,tone.setRGB(...p.dye as [number,number,number]));void i;return {id,f,x:p.m.elements[12],y:p.m.elements[13],z:p.m.elements[14],r:f.reach*p.size,d:0,on:true,near:false}})
 // The fourth number of a colour is free: how high above the grass the thing stands.
 const tints=(o as unknown as {_colorsTexture:T.DataTexture})._colorsTexture;list.forEach((p,i)=>{(tints.image.data as Float32Array)[pieces[i].id*4+3]=p.name==='rug'?.4:p.up});tints.needsUpdate=true
 o.name='Props';o.castShadow=o.receiveShadow=true;o.frustumCulled=held;o.sortObjects=false
 if(held){o.computeBoundingSphere();root.add(o);return o}
 const last=new T.Vector3(1e9,0,0),shown:typeof pieces=[]
 // Near form where its edges can be told apart, nothing at all where it would be two pixels wide. All that is drawn from
 // one place stays under `most` triangles, twice that with its shadow: the nearest things get the fine form first.
 o.userData.select=(from:T.Vector3,busy=false)=>{
  if(!due(last,from,.4,busy))return false
  last.copy(from);let left=most;shown.length=0;for(const p of pieces){p.d=Math.sqrt((p.x-from.x)**2+(p.y-from.y)**2+(p.z-from.z)**2);const on=p.d<Math.min(low?90:170,p.r*(low?170:300)*(p.on?1.05:1));if(on!==p.on)o.setVisibleAt(p.id,p.on=on);if(on){left-=p.f.few;shown.push(p)}else if(p.near)o.setGeometryIdAt(p.id,(p.near=false,p.f.far))}
  if(!low)shown.sort((a,b)=>a.d-b.d);for(const p of shown){const near=!low&&p.d<Math.min(24,5+p.r*24)*(p.near?1.08:1)&&left>=p.f.more;if(near)left-=p.f.more;if(near!==p.near)o.setGeometryIdAt(p.id,(p.near=near)?p.f.near:p.f.far)}
  return true
 }
 root.add(o);return o
}
