// The single hairs below the helmet: tools/assets/people/groom.py and web/people/groom.ts.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {groomed,readGroom,shareAt} from '../../web/people/groom'
const folder=new URL('../../public/rider/',import.meta.url),names=['elena','marcus','marta','halvard','luana','valentin']
const file=(name:string)=>{const b=readFileSync(new URL(name+'-hair.bin',folder));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength) as ArrayBuffer}
// Corners of the smooth shell below them, as the game loads it.
function shell(name:string){
 const d=readFileSync(new URL(name+'.glb',folder)),size=d.readUInt32LE(12),doc=JSON.parse(d.toString('utf8',20,20+size)),a=doc.accessors[doc.meshes[0].primitives.find((q:{extras:{part:string}})=>q.extras.part==='hair').attributes.POSITION],v=doc.bufferViews[a.bufferView]
 return Array.from({length:a.count},(_,i)=>[0,1,2].map(c=>d.readFloatLE(28+size+(v.byteOffset??0)+(a.byteOffset??0)+i*(v.byteStride??12)+4*c)))
}
test('every rider has a head of single hairs that lies on the shell',()=>{
 for(const name of names){
  const g=readGroom(file(name)),[x,y,z]=g.mid,cells=new Map<string,number[][]>(),key=(p:number[])=>p.map(v=>Math.round(v/.008)).join(),lone=[0,0]
  for(const p of shell(name)){const k=key(p);const l=cells.get(k);if(l)l.push(p);else cells.set(k,[p])}
  // Of three kinds: what is combed, short ones past the hairline, and locks that have come loose, which stand first in the file.
  const kind=(i:number)=>Math.round(g.of.getZ(i)*255),free=g.first!,short=Array.from({length:g.hairs-free},(_,i)=>i+free).filter(i=>kind(i)===250).length,combed=g.hairs-free-short
  assert.ok(combed>7000&&combed<9000,name+' '+combed);assert.ok(free>500&&free<1200&&short>1200&&short<2200,name+' '+free+' '+short)
  for(let i=free;i<g.hairs;i+=7)if(kind(i)!==250)for(let k=0;k<g.points;k++){
   const at=[0,1,2].map((c)=>g.at[k].getComponent(i,c)*g.scale*32767+[x,y,z][c]),sky=g.at[k].getW(i);let near=9
   for(const a of [-1,0,1])for(const b of [-1,0,1])for(const c of [-1,0,1])for(const q of cells.get(key([at[0]+.008*a,at[1]+.008*b,at[2]+.008*c]))??[])near=Math.min(near,Math.hypot(...q.map((v,n)=>v-at[n])))
   assert.ok(sky>=0&&sky<=1,name);lone[near>.0075?1:0]++
  }
  assert.ok(lone[1]/(lone[0]+lone[1])<.01,name+': '+lone[1]+' of '+(lone[0]+lone[1])+' points hang in the air')
  // A loose one is as long as a lock and no longer, it begins at the hair and falls. None ends in the shirt or in the air a hand away.
  let falls=0;for(let i=0;i<free;i++){const p=(k:number)=>[0,1,2].map(c=>g.at[k].getComponent(i,c)*g.scale*32767);let long=0;for(let k=1;k<g.points;k++)long+=Math.hypot(...p(k).map((v,c)=>v-p(k-1)[c]))
   assert.ok(long>.003&&long<.09,name+' '+long);falls+=+(p(g.points-1)[1]<p(0)[1])}
  assert.ok(falls>.95*free,name+': '+falls+' of '+free+' fall')
 }
})
test('further off fewer hairs are drawn, and none from where nobody sees them',()=>{
 let last=2;for(let far=0;far<20;far+=.25){const s=shareAt(far);assert.ok(s<=last&&s>=0&&s<=1);last=s}
 assert.equal(shareAt(1),1);assert.equal(shareAt(9),0)
 const own=readGroom(file('elena')),head=new T.Bone(),o=groomed(own,head,new T.Bone(),{root:new T.Color(),tip:new T.Color(),shine:1}),g=o.geometry as T.InstancedBufferGeometry,lens=new T.PerspectiveCamera(47,1.6,.1,100),see=(far:number)=>{lens.position.set(own.mid[0]+far,own.mid[1],own.mid[2]);lens.updateMatrixWorld(true);o.onBeforeRender({} as never,{} as never,lens,g,o.material as T.Material,{} as never);return g.instanceCount}
 assert.equal(see(.5),own.hairs);assert.ok(see(4)<own.hairs*.4);assert.equal(see(12),0)
 // His own eye is .29 from it in the ring and .44 across the country, and draws none of the hair it sits in.
 assert.equal(see(.29),0);assert.equal(see(.44),0)
 // A plait goes with the back at its end, a knot does not.
 const back=(name:string)=>{const q=readGroom(file(name));let n=0;for(let i=0;i<q.hairs;i++)if(Math.round(q.of.getW(i)*255)%16>7)n++;return n};assert.ok(back('luana')>300);assert.equal(back('elena'),0)
})
