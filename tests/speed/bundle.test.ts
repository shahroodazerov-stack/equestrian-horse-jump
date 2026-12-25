// The pieces of a horse that go to the card in one call are the pieces he is made of: every
// corner of every triangle at the same place, on the same bones, with the same weight.
import assert from 'node:assert/strict'
import * as T from 'three'
import {together} from '../../web/view/bundle'
const r=(n:number)=>{let s=n;return ()=>(s=Math.imul(s,1664525)+1013904223|0,(s>>>0)/2**32)}
function piece(seed:number,points:number,weights:'byte'|'word'|'float',lite=false){
 const d=r(seed),g=new T.BufferGeometry(),kind={byte:Uint8Array,word:Uint16Array,float:Float32Array}[weights],most={byte:255,word:65535,float:1}[weights]
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from({length:points*3},()=>d()*2-1),3))
 g.setAttribute('skinIndex',new T.BufferAttribute(Uint8Array.from({length:points*4},()=>d()*50|0),4))
 g.setAttribute('skinWeight',new T.BufferAttribute(kind.from(Array.from({length:points*4},()=>weights==='float'?d():Math.floor(d()*most))) as Float32Array,4,weights!=='float'))
 g.setIndex(Array.from({length:90},()=>d()*points|0));if(lite)g.userData.lite=new T.BufferAttribute(Uint16Array.from({length:30},()=>d()*points|0),1)
 return new T.Mesh(g)
}
const corners=(g:T.BufferGeometry,list:T.BufferAttribute,from:number,to:number)=>{const out:number[][]=[],{position:p,skinIndex:b,skinWeight:w}=g.attributes;for(let i=from;i<to;i++){const k=list.getX(i);out.push([p.getX(k),p.getY(k),p.getZ(k),b.getX(k),b.getY(k),b.getZ(k),b.getW(k),w.getX(k),w.getY(k),w.getZ(k),w.getW(k)])}return out}
const same=(a:number[][],b:number[][],why:string)=>{assert.equal(a.length,b.length,why);a.forEach((q,i)=>q.forEach((v,k)=>assert.ok(Math.abs(v-b[i][k])<1e-5,`${why}: corner ${i}, ${k}`)))}
const all=[piece(1,60,'byte'),piece(2,80,'word'),piece(3,40,'float',true)],shape=together(all,true),lists=all.map(o=>(o.geometry.userData.lite??o.geometry.index) as T.BufferAttribute)
const now=()=>corners(shape.geometry,shape.geometry.index!,0,shape.geometry.drawRange.count),want=(on:number[])=>on.flatMap(k=>corners(all[k].geometry,lists[k],0,lists[k].count))
assert.ok(shape.show(()=>true));same(now(),want([0,1,2]),'all of them')
assert.ok(shape.show(k=>k!==1));same(now(),want([0,2]),'one is hidden')
assert.ok(!shape.show(()=>false),'nothing to see, nothing to draw')
// The mane is laid down again for another horse, and the points of a piece are new.
const p=all[0].geometry.attributes.position as T.BufferAttribute;p.array[0]+=.5;p.needsUpdate=true;shape.show(()=>true);same(now(),want([0,1,2]),'a piece has changed')
all[1].geometry.setDrawRange(0,30);shape.show(()=>true);assert.equal(shape.geometry.drawRange.count,90+30+30,'only as much as is drawn of it')
assert.equal(together(all,true),shape,'the same pieces, the same shape');assert.notEqual(together(all.slice(1),true),shape)
const stiff=[piece(4,30,'byte'),piece(5,30,'byte')],two=together(stiff,false);two.show(()=>true)
const g=two.geometry,i=g.index!;for(let k=0;k<180;k++)assert.equal(g.attributes.piece.getX(i.getX(k)),k<90?0:1,'each corner knows its piece')
console.log('bundle: ok')
