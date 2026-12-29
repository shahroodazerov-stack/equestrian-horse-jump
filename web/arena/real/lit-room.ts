// Rooms behind a hall that none of its lamps reaches: the warm-up, the way from there to the gate. A great round begins there. Whatever stands
// in them shines by itself, so every corner carries the light that falls on it as a colour, worked out once when the place is built.
import * as T from 'three'
import {picture} from '../../view/textures'
import type {P3} from '../body'

const {PI,max,min,round,abs,cos,sin}=Math
export type Sand=(q:readonly [x:number,z:number][],k:readonly P3[])=>void
export type Pool=(x:number,z:number)=>number
export const dim=(p:P3,e:number):P3=>[p[0]*e,p[1]*e,p[2]*e]
// Quads that shine by themselves, a colour for every corner.
export function shining(){
 const p:number[]=[],c:number[]=[]
 return {quad:(q:readonly P3[],k:readonly P3[])=>{for(const i of [0,1,2,0,2,3]){p.push(...q[i]);c.push(...k[i%k.length])}},
  mesh:()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));m.name='Lit rooms';return m}}
}
export type Shine=ReturnType<typeof shining>
// A solid thing: brightest on top, darker on the sides that turn from the lamps.
export type Block=(a:P3,c:P3,k:P3)=>void
export const blocks=(lit:Shine):Block=>(a,c,k)=>{const [x,y,z]=a,[X,Y,Z]=c,t=dim(k,1.15),s=dim(k,.62),f=dim(k,.80);lit.quad([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],[t]);for(const q of [x,X])lit.quad([[q,y,z],[q,y,Z],[q,Y,Z],[q,Y,z]],[s]);for(const q of [z,Z])lit.quad([[x,y,q],[X,y,q],[X,Y,q],[x,Y,q]],[f])}
// Fences to practise over, as everywhere: a cross with a rail behind it when low, else an upright of three rails, and a rail on the ground before it.
export function practice(lit:Shine,block:Block,pool:Pool,list:readonly (readonly [x:number,z:number,hue:P3,high:number])[],low:boolean){
 const pale=(e:number):P3=>[e,e*.985,e*.95],w=3.4
 const pole=(a:P3,c:P3,hue:P3)=>{const m=low?3:7,at=(t:number):P3=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t];for(let i=0;i<m;i++){const p=at(i/m),q=at((i+1)/m),e=2.2*pool(p[0],p[2]),k=i%2?dim(hue,e):pale(.85*e);for(const [o,t] of [[-.05,.62],[.05,.62]] as const)lit.quad([[p[0],p[1]-.05,p[2]+o],[q[0],q[1]-.05,q[2]+o],[q[0],q[1]+.05,q[2]+o],[p[0],p[1]+.05,p[2]+o]],[dim(k,t)]);lit.quad([[p[0],p[1]+.05,p[2]-.05],[q[0],q[1]+.05,q[2]-.05],[q[0],q[1]+.05,q[2]+.05],[p[0],p[1]+.05,p[2]+.05]],[k])}}
 for(const [x,z,hue,high] of list){const K=pale(.22+1.0*pool(x,z))
  for(const q of [x-.12,x+w+.12]){block([q-.05,0,z-.05],[q+.05,1.75,z+.05],K);block([q-.30,0,z-.03],[q+.30,.09,z+.03],K);const o=q<x?-.42:.42;block([min(q,q+o),.35,z-.03],[max(q,q+o),.45,z+.03],K);block([min(q,q+o),1.25,z-.03],[max(q,q+o),1.35,z+.03],K);block([q+o-.04,0,z-.04],[q+o+.04,1.40,z+.04],K)}
  if(high<1.3){pole([x,.25,z],[x+w,.75,z],hue);pole([x,.75,z],[x+w,.25,z],hue);pole([x,high,z+1.1],[x+w,high,z+1.1],hue)}else for(const y of [.45,.92,high])pole([x,y,z],[x+w,y,z],hue)
  pole([x+.2,.05,z-2.6],[x+w-.1,.05,z-2.4],hue)}
}
// Trodden sand: one picture of 2.9 m, laid again and again, with the light of the place in its corners.
export function trodden(y=.003){
 const p:number[]=[],c:number[]=[],u:number[]=[]
 const quad:Sand=(q,k)=>{for(const i of [0,2,1,0,3,2]){p.push(q[i][0],y,q[i][1]);c.push(...k[i]);u.push(q[i][0]/2.9,q[i][1]/2.9)}}
 // What stands on it takes the light of the tubes from the sand at its foot: a soft disc, darkest in the middle.
 const at:[number,number,number][]=[]
 return {quad,stood:(list:readonly [number,number,number][])=>{at.push(...list)},mesh:()=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
  const m=shown(g,'Trodden sand','arena/trodden-sand',true)
  if(at.length){const q:number[]=[],a:number[]=[],n=10;for(const [x,z,r] of at)for(let i=0;i<n;i++){const t=(j:number)=>[x+r*cos(2*PI*j/n),z+r*sin(2*PI*j/n)] as const,h=(j:number)=>[x+r*.5*cos(2*PI*j/n),z+r*.5*sin(2*PI*j/n)] as const,[b,c,d,e]=[h(i),h(i+1),t(i+1),t(i)]
    const put=(p:readonly [number,number],k:number)=>{q.push(p[0],y+.0045,p[1]);a.push(.012,.010,.008,k)};put([x,z],.78);put(c,.46);put(b,.46);put(b,.46);put(c,.46);put(d,0);put(b,.46);put(d,0);put(e,0)}
   const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(q,3));f.setAttribute('color',new T.Float32BufferAttribute(a,4))
   const o=new T.Mesh(f,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide}));o.name='Shade at the foot of things';m.add(o)}
  return m
 }}
}
// Both pictures come with what every ring needs (web/view/ring-files.ts), so that a round never opens on grey boards.
const there=new Map<string,T.Texture>(),fetching=new Map<string,Promise<T.Texture>>()
const fetched=(file:string,repeat:boolean)=>{let p=fetching.get(file);if(!p)fetching.set(file,p=picture(file,{srgb:true,repeat}).then(t=>{there.set(file,t);return t},e=>{fetching.delete(file);throw e}));return p}
export const loadRooms=()=>Promise.all([fetched('arena/geneva-prints',false),fetched('arena/trodden-sand',true)])
// Where nobody waited for them a grey stands in until the picture is there, so that the shader is made once.
export function shown(g:T.BufferGeometry,name:string,file:string,repeat:boolean){
 const ready=there.get(file),m=new T.MeshBasicMaterial({map:ready??null,side:T.DoubleSide,vertexColors:repeat}),mesh=new T.Mesh(g,m);mesh.name=name
 if(!ready){
  const grey=new T.DataTexture(new Uint8Array(repeat?[212,210,204,255]:[92,95,98,255]),1,1);grey.colorSpace=T.SRGBColorSpace;grey.needsUpdate=true;m.map=grey
  if(typeof document!=='undefined')void fetched(file,repeat).then(t=>{m.map=t;grey.dispose()},e=>console.warn('Not on the way in: '+file,e))
 }
 return mesh
}
