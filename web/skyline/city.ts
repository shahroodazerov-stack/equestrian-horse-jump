// Puts a city together: the walls that lie ahead in one mesh, those behind the gate in
// another, the lamps, the glow, and the picture that the water shows. A place hands
// over a function that raises its buildings, see newyork.ts.
import * as T from 'three'
import {facade,type Light} from './facade'
import {Kit} from './kit'
import {glow,lamps} from './lamps'
import {reflection,sunMap} from './shade'

export type City={mirror:T.Texture,step:(t:number)=>void}
export type Plan=(low:boolean)=>Kit
function geometry(k:Kit,keep:(z:number)=>boolean){
 // The triangles of one half, without copying what stays unused.
 const map=new Map<number,number>(),i:number[]=[],from:number[]=[]
 for(let t=0;t<k.i.length;t+=3){const a=k.i[t],b=k.i[t+1],c=k.i[t+2];if(!keep((k.p[3*a+2]+k.p[3*b+2]+k.p[3*c+2])/3))continue;for(const v of [a,b,c]){let q=map.get(v);if(q===undefined){q=from.length;map.set(v,q);from.push(v)}i.push(q)}}
 const g=new T.BufferGeometry(),n=from.length,pull=<A extends Float32Array|Int8Array|Uint8Array|Uint16Array>(out:A,src:number[],s:number)=>{for(let q=0;q<n;q++)for(let e=0;e<s;e++)out[q*s+e]=src[from[q]*s+e];return out}
 g.setAttribute('position',new T.BufferAttribute(pull(new Float32Array(3*n),k.p,3),3));g.setAttribute('normal',new T.BufferAttribute(pull(new Int8Array(4*n),k.n,4),4,true))
 g.setAttribute('at_',new T.BufferAttribute(pull(new Float32Array(4*n),k.at,4),4));g.setAttribute('dye',new T.BufferAttribute(pull(new Uint8Array(4*n),k.tint,4),4));g.setAttribute('kind',new T.BufferAttribute(pull(new Uint16Array(2*n),k.kind,2),2));g.setIndex(i);g.computeBoundingSphere();return g
}
export function raise(root:T.Object3D,plan:Plan,l:Light):City{
 const k=plan(l.low),m=facade(k,l,l.night?undefined:sunMap(k,l.sun,l.low?512:1024))
 for(const [name,side] of [['Skyline ahead',(z:number)=>z<0],['Skyline behind',(z:number)=>z>=0]] as const){const g=geometry(k,side);if(!g.index?.count)continue;const o=new T.Mesh(g,m);o.name=name;o.userData.noShadow=true;root.add(o)}
 const small=lamps(k.lamps,l),air=glow(l);root.add(small,air)
 // The painted hills would stand in the middle of the bay. This town has its own far shore.
 const hills=l.sc.getObjectByName('Surveyed horizon');if(hills)hills.visible=false
 const times=[m,small.material as T.ShaderMaterial,air.material as T.ShaderMaterial].map(q=>q.uniforms.time)
 return {mirror:reflection(k,l.night),step(t){for(const q of times)q.value=t}}
}
