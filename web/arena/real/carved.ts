// What a carver, a roofer or a storm has left at a real ring: heads of oak, a roof of shingles, a trunk with its bark on. It wears
// the photographed surfaces of the fences (fences-craft.ts), all of it in one mesh for each call.
import * as T from 'three'
import {forRing} from '../../view/ring-files'
import {Craft,craftMaterial} from '../fences-craft'
import type {Stage} from './stage'

let file:ArrayBuffer|undefined
// Made by tools/assets/places/carved-head.mts from the horse of the game: +x is where it looks, 0 the foot of the neck.
forRing(async()=>{if(file)return;const r=await fetch('./places/carved-head.bin');if(!r.ok)throw Error('carved-head.bin '+r.status);file=await r.arrayBuffer()})
export function carvedHead(low:boolean){
 if(!file)return
 const v=new DataView(file);let o=0,g:T.BufferGeometry|undefined
 for(let level=0;level<(low?2:1);level++){
  const n=v.getUint32(o,true),m=v.getUint32(o+4,true);o+=8;g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(file,o,3*n),q=>q/8192),3));o+=6*n
  const q=new Int8Array(file,o,4*n),N=new Float32Array(3*n);for(let i=0;i<n;i++)for(let c=0;c<3;c++)N[3*i+c]=q[4*i+c]/127
  g.setAttribute('normal',new T.BufferAttribute(N,3));o+=4*n;g.setIndex(new T.BufferAttribute(new Uint16Array(file.slice(o,o+2*m)),1));o+=2*m+(10*n+2*m)%4
 }
 return g
}
export function crafted(s:Pick<Stage,'root'|'low'|'site'>,name:string,seed:number,draw:(k:Craft)=>void){
 const k=new Craft(s.low,seed,s.low?.35:.7);draw(k);const m=k.build(craftMaterial(s.site,s.low,false));m.name=name
 // In a group of its own: what lies in the root itself is melted down into the large batches, and they have no grain.
 const to=new T.Group();to.name=name;to.add(m);s.root.add(to);return m
}
