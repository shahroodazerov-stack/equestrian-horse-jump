// Parked cars that stand near enough to be looked at: off-roaders, pickups, estates, saloons. The shapes are the "Generic passenger car
// pack" by Comrade1280 and, for a car on show, "Generic Sedan Car" by mmcworks (both Sketchfab, CC Attribution). They copy no real make;
// tools/assets/cars packs them. All cars of a place are one draw. Give each its own colour, and turn none of them quite square to its neighbour.
//
//   vehicles(s.sc,[{kind:'SUV',x:-31,z:20,yaw:.1,paint:0x2b2d30}],{low})
import * as T from 'three'
import {MeshoptDecoder} from 'meshoptimizer'
import {picture} from '../../view/textures'

export type Body='SUV'|'Offroad'|'Pickup'|'Wagon'|'Sedan'|'minivan'|'Hatchback'|'Saloon'
export type Car={kind:Body,x:number,y?:number,z:number,yaw:number,
 paint:number,
 // Dust of the road on it, from 0 to 1.
 dust?:number,
 // True in the far rows: a tenth of the triangles.
 far?:boolean}
export type Part={name:Body,far:number,n:number,t:number,at:[number,number,number],s:number,a:number,b:number}
const wanted=new Set(['alula','sydney','shanghai','vejer','cascais','tokyo','athens','monaco','barcelona','falsterbo','ramatuelle','doha','stockholm','hickstead','hamburg','stgallen','calgary','dublin','aachen','rio','rome','rotterdam']);let file:ArrayBuffer|undefined,skin:T.Texture|undefined
export async function loadVehicles(place:string){
 if(!wanted.has(place)||file&&skin||typeof Image==='undefined')return
 [skin,file]=await Promise.all([picture('cars/cars',{srgb:true,up:false}),fetch('./cars/cars.bin').then(r=>r.arrayBuffer())])
}
// `drives` puts lines of its own into the vertex shader: web/arena/real/passing.ts moves the cars there.
export function coat(drives?:{name:string,head:string,normal:string,place:string,uniforms:Record<string,T.IUniform>}){
 const m=new T.MeshStandardMaterial({map:skin!,roughness:1,metalness:0,envMapIntensity:1.15});m.name='Cars'
 m.onBeforeCompile=q=>{
  if(drives){Object.assign(q.uniforms,drives.uniforms);q.vertexShader=drives.head+q.vertexShader.replace('#include <beginnormal_vertex>',drives.normal).replace('#include <begin_vertex>','#include <begin_vertex>\n'+drives.place)}
  q.vertexShader='attribute vec4 own;attribute float part;varying vec4 own_;varying float part_;varying vec2 up_;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nown_=own;part_=part;up_=vec2(position.y,normal.y);')
  q.fragmentShader='varying vec4 own_;varying float part_;varying vec2 up_;float gloss_,dusty_,metal_;\n'+q.fragmentShader.replace('#include <map_fragment>',`{
    vec4 c=texture2D(map,vMapUv);float pane=step(.5,part_)*step(part_,1.5),lens=step(1.5,part_)*step(part_,2.5),of_=step(2.5,part_);
    // The saloon has no place on the sheet: paint 3, rubber 4, bright metal 5, red lamps 6, dark metal 7.
    if(of_>.5)c=part_<3.5?vec4(vec3(.92),1.):part_<4.5?vec4(vec3(.016),0.):part_<5.5?vec4(vec3(.62,.63,.64),0.):part_<6.5?vec4(.20,.006,.008,0.):vec4(vec3(.035),0.);
    metal_=part_>4.5&&part_<5.5?.9:0.;
    /* The sheet carries the paint in half shade: brought up to white before the colour of this one goes on. */vec3 body=mix(c.rgb,min(c.rgb*2.3,vec3(1.))*own_.rgb,c.a);dusty_=own_.a*(1.-lens*.7)*clamp(.22+.75*smoothstep(.95,.15,up_.x)+.55*smoothstep(.75,1.,up_.y),0.,1.);
    diffuseColor=vec4(mix(mix(body,vec3(.012,.015,.017),pane),vec3(.44,.33,.22),dusty_*mix(.62,.34,pane)),1.);
    gloss_=mix(mix(mix(.52,.20,c.a),.05,pane),.18,lens);if(of_>.5)gloss_=part_<3.5?.09:part_<4.5?.62:part_<5.5?.22:part_<6.5?.12:.30;gloss_=mix(gloss_,.85,dusty_*.8);
   }`).replace('#include <roughnessmap_fragment>','float roughnessFactor=gloss_;').replace('#include <metalnessmap_fragment>','float metalnessFactor=metal_;')
 }
 m.customProgramCacheKey=()=>'cars that stand near'+(drives?.name??'');return m
}
// One shape of the file in metres, front towards +z.
export type Shape={n:number,P:Float32Array,N:Int8Array,U:Uint16Array,K:Uint8Array,I:Uint32Array}
const read=(p:Part,at:number):Shape=>{
 const b=new Uint8Array(p.n*16),i=new Uint8Array(p.t*12);MeshoptDecoder.decodeVertexBuffer(b,p.n,16,new Uint8Array(file!,at,p.a));MeshoptDecoder.decodeIndexBuffer(i,p.t*3,4,new Uint8Array(file!,at+p.a,p.b))
 const d=new DataView(b.buffer),P=new Float32Array(3*p.n),N=new Int8Array(3*p.n),U=new Uint16Array(2*p.n),K=new Uint8Array(p.n)
 for(let k=0;k<p.n;k++){for(let j=0;j<3;j++){P[3*k+j]=p.at[j]+d.getUint16(16*k+2*j,true)/65535*p.s;N[3*k+j]=d.getInt8(16*k+8+j)}U[2*k]=d.getUint16(16*k+12,true);U[2*k+1]=d.getUint16(16*k+14,true);K[k]=b[16*k+6]}
 return {n:p.n,P,N,U,K,I:new Uint32Array(i.buffer)}
}
const contents=()=>{const size=new DataView(file!).getUint32(0,true);return {parts:JSON.parse(new TextDecoder().decode(new Uint8Array(file!,4,size))) as Part[],from:4+size}}
export function shapes(kinds:readonly Body[],far=true):Map<Body,Shape>|undefined{
 if(!file||!skin)return
 const out=new Map<Body,Shape>(),{parts,from}=contents();let at=from
 for(const p of parts){if(!!p.far===far&&kinds.includes(p.name))out.set(p.name,read(p,at));at+=p.a+p.b}
 return out
}
export function vehicles(root:T.Object3D,list:readonly Car[],{low}:{low:boolean}){
 if(!file||!skin||!list.length)return
 const {parts,from}=contents();let at=from
 const use=new Map<Part,Car[]>();for(const c of list){const p=parts.find(p=>p.name===c.kind&&!!p.far===(low||!!c.far))!;use.set(p,[...use.get(p)??[],c])}
 const n=[...use].reduce((a,[p,q])=>a+p.n*q.length,0),t=[...use].reduce((a,[p,q])=>a+p.t*q.length,0)
 const P=new Float32Array(3*n),N=new Int8Array(4*n),U=new Uint16Array(2*n),O=new Uint8Array(4*n),K=new Uint8Array(4*n),I=new Uint32Array(3*t),hue=new T.Color();let v=0,f=0
 for(const p of parts){
  const cars=use.get(p);if(cars){
   const q=read(p,at)
   for(const c of cars){
    // Each stands on its own springs: a finger lower at one end.
    const co=Math.cos(c.yaw),si=Math.sin(c.yaw),nod=.006*Math.sin(c.x*7+c.z*3);hue.set(c.paint);const rgb=[hue.r,hue.g,hue.b].map(x=>Math.round(255*Math.min(1,x)))
    for(let k=0;k<p.n;k++){const x=q.P[3*k],y=q.P[3*k+1],z=q.P[3*k+2],nx=q.N[3*k],nz=q.N[3*k+2],o=v+k
     P[3*o]=c.x+x*co+z*si;P[3*o+1]=(c.y??0)+y+nod*z;P[3*o+2]=c.z-x*si+z*co;N[4*o]=Math.round(nx*co+nz*si);N[4*o+1]=q.N[3*k+1];N[4*o+2]=Math.round(-nx*si+nz*co);U[2*o]=q.U[2*k];U[2*o+1]=q.U[2*k+1];O.set([...rgb,Math.round(255*(c.dust??.35))],4*o);K[4*o]=q.K[k]}
    for(let k=0;k<q.I.length;k++)I[f++]=q.I[k]+v
    v+=p.n
   }
  }
  at+=p.a+p.b
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('uv',new T.BufferAttribute(U,2,true));g.setAttribute('own',new T.BufferAttribute(O,4,true));g.setAttribute('part',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(K,4),1,0,false));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere()
 const e=new T.Mesh(g,coat());e.name='Cars';e.castShadow=!low;e.receiveShadow=true;root.add(e);return e
}
