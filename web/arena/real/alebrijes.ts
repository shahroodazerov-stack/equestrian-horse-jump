// The painted animals between the fences of Mexico City: scans of two alebrijes, a bird with the body of a jaguar and a coyote
// with the wings of an eagle (docs/assets.md, CC BY), made ready by tools/assets/alebrijes. On photographs of 2023 to 2026 such
// figures of paper and paste, three metres high, stand on the grass beside the fences. All of them are one draw. The file belongs to
// this ring alone and is fetched while the ring is built; the figures stand there as soon as it has come.
import * as T from 'three'
import {MeshoptDecoder} from 'meshoptimizer'
import {picture} from '../../view/textures'
import type {Stage} from './stage'
import {aside} from './yard'

export type Animal='bird'|'coyote'
export type Stands={kind:Animal,x:number,y?:number,z:number,yaw:number,size?:number}
type Part={name:Animal,far:number,n:number,t:number,at:[number,number,number],s:number,a:number,b:number}
// Corners as tools/assets/gear/pack.mjs writes them: place 3 x 16 bits, two bytes free, slope 3 x 8 and one free, place on the picture 2 x 16.
function build(file:ArrayBuffer,list:readonly Stands[],low:boolean){
 const size=new DataView(file).getUint32(0,true),parts=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size))) as Part[],P:number[]=[],N:number[]=[],U:number[]=[],I:number[]=[];let at=4+size
 for(const p of parts){
  if(p.far===(low?1:0))for(const q of list)if(q.kind===p.name){
   const v=new Uint8Array(p.n*16),i=new Uint8Array(p.t*12);MeshoptDecoder.decodeVertexBuffer(v,p.n,16,new Uint8Array(file,at,p.a));MeshoptDecoder.decodeIndexBuffer(i,p.t*3,4,new Uint8Array(file,at+p.a,p.b))
   const d=new DataView(v.buffer),from=P.length/3,s=Math.sin(q.yaw),c=Math.cos(q.yaw),k=q.size??1
   for(let j=0;j<p.n;j++){const o=16*j,[x,y,z]=[0,1,2].map(e=>(p.at[e]+d.getUint16(o+2*e,true)/65535*p.s)*k),[a,b,e]=[8,9,10].map(n=>d.getInt8(o+n)/127);P.push(q.x+c*x+s*z,(q.y??0)+y,q.z-s*x+c*z);N.push(c*a+s*e,b,-s*a+c*e);U.push(d.getUint16(o+12,true)/65535,d.getUint16(o+14,true)/65535)}
   for(const j of new Uint32Array(i.buffer))I.push(from+j)
  }
  at+=p.a+p.b
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();return g
}
export function alebrijes(s:Stage,list:readonly Stands[]){
 if(typeof fetch==='undefined'||typeof document==='undefined'||!list.length)return
 // House paint on paper, with a coat of varnish that the sun has dulled.
 const m=new T.MeshStandardMaterial({roughness:.56,side:T.DoubleSide}),none=new T.BufferGeometry();for(const [name,n] of [['position',3],['normal',3],['uv',2]] as const)none.setAttribute(name,new T.Float32BufferAttribute(Array.from({length:3*n},(_,i)=>name==='normal'&&i%3===1?1:0),n));const o=new T.Mesh(none,m);o.name='Alebrijes';o.visible=false;o.castShadow=o.receiveShadow=true;aside(s).add(o)
 void Promise.all([picture('arena/alebrijes',{srgb:true,up:false}),fetch('./arena/alebrijes.bin').then(r=>{if(!r.ok)throw Error('alebrijes.bin '+r.status);return r.arrayBuffer()}),MeshoptDecoder.ready]).then(([t,file])=>{m.map=t as T.Texture;m.needsUpdate=true;o.geometry=build(file,list,s.low);none.dispose();o.visible=true},e=>console.warn('No alebrijes in the ring',e))
 return o
}
