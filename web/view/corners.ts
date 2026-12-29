// CORNERS THAT ARE THE SAME IN EVERYTHING ARE HELD ONCE. What is carved in script (wild-houses.ts, nature/crafted.ts) puts
// down three corners for every triangle, and more than half of them are there already: a landmark takes twice the room on the
// card, and the card works out twice as many corners, in the picture and in every map of the sun. A list of numbers says
// which corners a triangle takes. The triangles stay the same ones in the same order, so the picture is the same to the bit.
import * as T from 'three'
import {weld} from '../engine/weld'
let table=new Int32Array(0)
const plain=(g:T.BufferGeometry)=>!g.groups.length&&!(g as T.InstancedBufferGeometry).isInstancedBufferGeometry&&!Object.keys(g.morphAttributes).length&&g.drawRange.start===0&&g.drawRange.count===Infinity&&
 Object.values(g.attributes).every(a=>a instanceof T.BufferAttribute&&!(a instanceof T.InstancedBufferAttribute)&&a.usage===T.StaticDrawUsage&&a.array instanceof Float32Array)
// The same without an engine.
function found(list:readonly [string,T.BufferAttribute][],n:number){
 const words=list.map(([,a])=>new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length)),size=list.map(([,a])=>a.itemSize),kinds=words.length
 let room=16;while(room<n*2)room*=2;if(table.length<room)table=new Int32Array(room);else table.fill(0,0,room)
 const index=new Uint32Array(n),first=new Uint32Array(n),mask=room-1;let count=0
 for(let i=0;i<n;i++){
  let h=0x811c9dc5;for(let k=0;k<kinds;k++){const w=words[k],s=size[k];for(let j=i*s,e=j+s;j<e;j++){h=Math.imul(h^w[j],0x9e3779b1);h^=h>>>15}}
  h=Math.imul(h^h>>>13,0xc2b2ae35);h^=h>>>16
  for(let at=h&mask;;at=at+1&mask){
   const known=table[at]-1;if(known<0){table[at]=count+1;first[count]=i;index[i]=count++;break}
   const o=first[known];let same=true;for(let k=0;same&&k<kinds;k++){const w=words[k],s=size[k];for(let j=0;j<s;j++)if(w[o*s+j]!==w[i*s+j]){same=false;break}}
   if(same){index[i]=known;break}
  }
 }
 return {count,index,rows:list.map(([,a],k)=>{const s=size[k],from=a.array as Float32Array,to=new Float32Array(count*s);for(let i=0;i<count;i++)for(let j=0,o=first[i]*s;j<s;j++)to[i*s+j]=from[o+j];return to})}
}
// In place, before the shape goes to the card for the first time. `always`: also where little is gained, for a batch wants all
// of its shapes alike. A shape that has a list of triangles already is only looked at again with `listed`: for the shadow, that
// wants to know where a corner lies and nothing else.
export function joinCorners(g:T.BufferGeometry,always=false,listed=false){
 if(!plain(g)||!!g.index!==listed)return false
 const list=Object.entries(g.attributes) as [string,T.BufferAttribute][],n=list[0]?.[1].count??0;if(!n||list.some(([,a])=>a.count!==n))return false
 const {count,index,rows}=weld(list.map(([,a])=>({array:a.array as Float32Array,size:a.itemSize})),n)??found(list,n)
 if(!always&&count>n*.85)return false
 list.forEach(([name,a],k)=>{const b=new T.BufferAttribute(rows[k],a.itemSize,a.normalized);b.name=a.name;g.setAttribute(name,b)})
 const old=g.index?.array,tri=old?Uint32Array.from(old,i=>index[i]):index
 g.setIndex(new T.BufferAttribute(count<65536?Uint16Array.from(tri):tri,1));return true
}
// Everything carved that stands under `root`. What else is there may be written again by those who made it, and is left alone.
export function* joinPlace(root:T.Object3D):Generator<undefined,void,undefined>{
 const all=new Set<T.BufferGeometry>();root.traverse(o=>{const g=(o as T.Mesh).geometry as T.BufferGeometry|undefined;if(g?.attributes.matter&&!(o instanceof T.BatchedMesh)&&!(o instanceof T.SkinnedMesh)&&!o.userData.horizon)all.add(g)})
 let n=0;for(const g of all){n+=g.attributes.position.count;joinCorners(g);if(n>60000){n=0;yield}}
}
// Shapes for one batch: all of them, or none if one of them cannot.
export function joinAlike(list:readonly T.BufferGeometry[]){if(list.every(g=>!g.index&&plain(g)))for(const g of new Set(list))joinCorners(g,true)}
