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
type Part={name:Body,far:number,n:number,t:number,at:[number,number,number],s:number,a:number,b:number}
const wanted=new Set(['alula','sydney','shanghai','vejer','cascais','tokyo','athens','hickstead','hamburg','stgallen','calgary','dublin']);let file:ArrayBuffer|undefined,skin:T.Texture|undefined
export async function loadVehicles(place:string){
 if(!wanted.has(place)||file&&skin||typeof Image==='undefined')return
 [skin,file]=await Promise.all([picture('cars/cars',{srgb:true,up:false}),fetch('./cars/cars.bin').then(r=>r.arrayBuffer())])
}
function coat(){
 const m=new T.MeshStandardMaterial({map:skin!,roughness:1,metalness:0,envMapIntensity:1.15});m.name='Cars'
 m.onBeforeCompile=q=>{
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
 m.customProgramCacheKey=()=>'cars that stand near';return m
}
export function vehicles(root:T.Object3D,list:readonly Car[],{low}:{low:boolean}){
 if(!file||!skin||!list.length)return
 const size=new DataView(file).getUint32(0,true),parts=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size))) as Part[];let at=4+size
 const use=new Map<Part,Car[]>();for(const c of list){const p=parts.find(p=>p.name===c.kind&&!!p.far===(low||!!c.far))!;use.set(p,[...use.get(p)??[],c])}
 const n=[...use].reduce((a,[p,q])=>a+p.n*q.length,0),t=[...use].reduce((a,[p,q])=>a+p.t*q.length,0)
 const P=new Float32Array(3*n),N=new Int8Array(4*n),U=new Uint16Array(2*n),O=new Uint8Array(4*n),K=new Uint8Array(4*n),I=new Uint32Array(3*t),hue=new T.Color();let v=0,f=0
 for(const p of parts){
  const cars=use.get(p);if(cars){
   const b=new Uint8Array(p.n*16),i=new Uint8Array(p.t*12);MeshoptDecoder.decodeVertexBuffer(b,p.n,16,new Uint8Array(file,at,p.a));MeshoptDecoder.decodeIndexBuffer(i,p.t*3,4,new Uint8Array(file,at+p.a,p.b))
   const d=new DataView(b.buffer),tri=new Uint32Array(i.buffer)
   for(const c of cars){
    // Each stands on its own springs: a finger lower at one end.
    const co=Math.cos(c.yaw),si=Math.sin(c.yaw),nod=.006*Math.sin(c.x*7+c.z*3);hue.set(c.paint);const rgb=[hue.r,hue.g,hue.b].map(x=>Math.round(255*Math.min(1,x)))
    for(let k=0;k<p.n;k++){const x=p.at[0]+d.getUint16(16*k,true)/65535*p.s,y=p.at[1]+d.getUint16(16*k+2,true)/65535*p.s,z=p.at[2]+d.getUint16(16*k+4,true)/65535*p.s,nx=d.getInt8(16*k+8),nz=d.getInt8(16*k+10),o=v+k
     P[3*o]=c.x+x*co+z*si;P[3*o+1]=(c.y??0)+y+nod*z;P[3*o+2]=c.z-x*si+z*co;N[4*o]=Math.round(nx*co+nz*si);N[4*o+1]=d.getInt8(16*k+9);N[4*o+2]=Math.round(-nx*si+nz*co);U[2*o]=d.getUint16(16*k+12,true);U[2*o+1]=d.getUint16(16*k+14,true);O.set([...rgb,Math.round(255*(c.dust??.35))],4*o);K[4*o]=b[16*k+6]}
    for(let k=0;k<tri.length;k++)I[f++]=tri[k]+v
    v+=p.n
   }
  }
  at+=p.a+p.b
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('uv',new T.BufferAttribute(U,2,true));g.setAttribute('own',new T.BufferAttribute(O,4,true));g.setAttribute('part',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(K,4),1,0,false));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere()
 const e=new T.Mesh(g,coat());e.name='Cars';e.castShadow=!low;e.receiveShadow=true;root.add(e);return e
}
