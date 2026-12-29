// Puts a city together: the walls that lie ahead in one mesh, those behind the gate in
// another, the lamps, the steam, the glow, and the picture that the water shows. A place hands
// over a function that raises its buildings, see newyork.ts.
import * as T from 'three'
import {facade,type Light} from './facade'
import {Kit} from './kit'
import {glow,lamps} from './lamps'
import {reflection,sunMap} from './shade'
import {steam} from './steam'
import {streaks} from './streaks'

export type City={mirror:T.Texture,dry?:boolean,step:(t:number)=>void}
export type Plan=(low:boolean)=>Kit
// The sun of the ring stands where it is good for the horse. On the city it shines from further round to
// its own side, so that every tower has one face in the light and one in the shade. Nobody can see both. A town drawn after
// photographs (plain) keeps the sun of its ring: there one can.
const aside=(l:Light):Light=>{const a=(l.sun.x<0?-1:1)*(l.evening?1:.8),s=Math.sin(a),c=Math.cos(a);return {...l,sun:new T.Vector3(l.sun.x*c-l.sun.z*s,l.sun.y,l.sun.x*s+l.sun.z*c)}}
// The half behind the gate has a side of its own: there the same turn would put him in the rider's eyes.
const round=(l:Light,deg:number):Light=>{const r=Math.hypot(l.sun.x,l.sun.z),a=deg*Math.PI/180;return {...l,sun:new T.Vector3(r*Math.sin(a),l.sun.y,-r*Math.cos(a))}}
function geometry(k:Kit,keep:(z:number)=>boolean){
 // The triangles of one half, without copying what stays unused.
 const map=new Map<number,number>(),i:number[]=[],from:number[]=[]
 for(let t=0;t<k.i.length;t+=3){const a=k.i[t],b=k.i[t+1],c=k.i[t+2];if(!keep((k.p[3*a+2]+k.p[3*b+2]+k.p[3*c+2])/3))continue;for(const v of [a,b,c]){let q=map.get(v);if(q===undefined){q=from.length;map.set(v,q);from.push(v)}i.push(q)}}
 const g=new T.BufferGeometry(),n=from.length,pull=<A extends Float32Array|Int8Array|Uint8Array|Uint16Array>(out:A,src:number[],s:number)=>{for(let q=0;q<n;q++)for(let e=0;e<s;e++)out[q*s+e]=src[from[q]*s+e];return out}
 g.setAttribute('position',new T.BufferAttribute(pull(new Float32Array(3*n),k.p,3),3));g.setAttribute('normal',new T.BufferAttribute(pull(new Int8Array(4*n),k.n,4),4,true))
 g.setAttribute('at_',new T.BufferAttribute(pull(new Float32Array(4*n),k.at,4),4));g.setAttribute('dye',new T.BufferAttribute(pull(new Uint8Array(4*n),k.tint,4),4));g.setAttribute('kind',new T.BufferAttribute(pull(new Uint16Array(2*n),k.kind,2),2));g.setIndex(i);g.computeBoundingSphere();return g
}
export function raise(root:T.Object3D,plan:Plan,at:Light):City{
 const k=plan(at.low),l=at.night||k.plain?at:k.ahead===undefined?aside(at):round(at,k.ahead),m:T.ShaderMaterial[]=[]
 for(const [name,side,sun] of [['Skyline ahead',(z:number)=>z<0,l],['Skyline behind',(z:number)=>z>=0,!at.night&&k.back?round(at,k.back[at.evening?1:0]):l]] as const){
  const g=geometry(k,side);if(!g.index?.count)continue
  const q=sun===l&&m[0]?m[0]:facade(k,sun,l.night?undefined:sunMap(k.back?k.solids.filter(o=>side(o.c[0][2])):k.solids,sun.sun,l.low?512:1024));m.push(q)
  const o=new T.Mesh(g,q);o.name=name;o.userData.noShadow=true;root.add(o)
 }
 const small=k.lamps.length?lamps(k,l):undefined,air=!k.plain||l.night?glow(l,k):k.ice&&!l.low?streaks(l,k):undefined,white=k.steam.length?steam(k,l):undefined,more=[small,air,white].filter(o=>o!==undefined);if(more.length)root.add(...more)
 // The painted hills would stand in the middle of the bay. This town has its own far shore.
 const hills=l.sc.getObjectByName('Surveyed horizon');if(hills&&(!k.plain||k.dry))hills.visible=false
 const times=[...m,...more.map(o=>o.material as T.ShaderMaterial)].map(q=>q.uniforms.time)
 return {mirror:reflection(k,l.night),dry:k.dry,step(t){for(const q of times)q.value=t}}
}
