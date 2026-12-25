// Your own bare hand: what its joints may do, that no finger does what its
// neighbour does, that it goes from shape to shape without a leap, and what it costs.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import test from 'node:test'
import {fingers,joints,shapes,type Shape} from '../../web/people/hand-own-shapes'

const at=(name:string)=>joints.indexOf(name),file='public/stable/hand-own.glb'
function model(){
 const b=readFileSync(file),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString());return {j,data:b.subarray(28+n)}
}
const all=Object.keys(shapes) as Shape[],poses=all.flatMap(k=>[[k,shapes[k]()] as const,[k+' pressed',shapes[k](undefined,1)] as const]).concat([.006,.01,.018,.03,.05,.09].map(r=>['wrap '+r,shapes.wrap(r)] as const),[.08,.15,.3,2].map(r=>['flat '+r,shapes.flat(r)] as const))
test('No joint goes farther than the joint of a hand',()=>{
 for(const [name,p] of poses){
  assert.equal(p.length,joints.length,name);assert.ok(p.every(Number.isFinite),name)
  for(const k of fingers.slice(1)){
   assert.ok(p[at(k+'1')]>=-15&&p[at(k+'1')]<=92,`${name} ${k} knuckle ${p[at(k+'1')]}`);assert.ok(p[at(k+'2')]>=-6&&p[at(k+'2')]<=112,`${name} ${k} middle ${p[at(k+'2')]}`);assert.ok(p[at(k+'3')]>=-8&&p[at(k+'3')]<=75,`${name} ${k} end ${p[at(k+'3')]}`)
   assert.ok(Math.abs(p[at(k+'Out')])<=18,`${name} ${k} spread`)
  }
  assert.ok(p[at('thumb2')]>=-11&&p[at('thumb2')]<=59&&p[at('thumb3')]>=-23&&p[at('thumb3')]<=71,name+' thumb')
 }
})
test('No two fingers do the same',()=>{
 for(const [name,p] of poses)for(let i=1;i<4;i++){
  const own=(k:string)=>['1','2','3','Out'].map(j=>p[at(k+j)]),a=own(fingers[i]),b=own(fingers[i+1]);assert.ok(Math.hypot(...a.map((x,k)=>x-b[k]))>3,`${name}: ${fingers[i]} and ${fingers[i+1]}`)
 }
})
test('The hand opens for a thicker thing, bit by bit',()=>{
 const shut=(r:number)=>{const p=shapes.wrap(r);return fingers.slice(1).reduce((s,k)=>s+p[at(k+'1')]+p[at(k+'2')]+p[at(k+'3')],0)}
 let was=shut(.008);for(let r=.010;r<=.08;r+=.002){const now=shut(r);assert.ok(now<was+4,`at ${r.toFixed(3)}: ${now} after ${was}`);assert.ok(was-now<130,`a leap at ${r.toFixed(3)}`);was=now}
})
test('The skeleton fits the table, every corner is held, and a pair stays within its budget',()=>{
 const {j,data}=model(),[skin,hair]=j.meshes.map((m:{primitives:object[]})=>m.primitives[0]),e=skin.extras,names=e.bones.map((b:{name:string})=>b.name)
 for(const k of fingers)for(const n of [1,2,3]){assert.ok(names.includes(k+n));assert.ok(Number.isFinite(e.bent[k+n]))}
 e.bones.forEach((b:{parent:number},i:number)=>assert.ok(b.parent<i))
 const count=(p:{indices:number})=>j.accessors[p.indices].count/3;assert.ok(2*(count(skin)+count(hair))<=40000,`${2*(count(skin)+count(hair))} triangles`)
 for(const p of [skin,hair]){
  const w=j.accessors[p.attributes.WEIGHTS_0],v=j.bufferViews[w.bufferView],b=j.accessors[p.attributes.JOINTS_0],u=j.bufferViews[b.bufferView]
  for(let i=0;i<w.count;i++){let s=0;for(let k=0;k<4;k++){s+=data[v.byteOffset+4*i+k];assert.ok(data[u.byteOffset+4*i+k]<names.length)}assert.equal(s,255)}
 }
 const size=[file,...['','-relief','-veins','-shade'].map(k=>`public/stable/hand-own${k}.ktx2`)].reduce((s,f)=>s+statSync(f).size,0);assert.ok(size<2e6,`${size} bytes`)
})
test('On a rope and on a rein every finger is closed, and the hand turns the same way for both',()=>{
 for(const k of ['rope','rein'] as const){
  const p=shapes[k]();for(const f of fingers.slice(1)){assert.ok(p[at(f+'2')]>=80,`${k}: ${f} stands off`);assert.ok(p[at(f+'1')]+p[at(f+'2')]+p[at(f+'3')]>135,`${k}: ${f} is open`)}
  assert.ok(Math.abs(p[at('skew')])<12&&p[at('seatY')]<-26,`${k} lies in the bend of the fingers and not in the palm`)
 }
 // The rein goes between ring and little finger, so there these two part.
 const gap=(k:'rope'|'rein')=>{const p=shapes[k]();return p[at('ringOut')]-p[at('littleOut')]};assert.ok(gap('rein')>gap('rope')+5)
})
test('A glove is thin, ends behind the wrist, and its picture is small',()=>{
 const text=readFileSync('web/people/hand-own-glove.ts','utf8')
 for(const [,thick,cuff] of text.matchAll(/thick:(\.\d+),cuff:(\.\d+)/g)){assert.ok(+thick>=.0008&&+thick<=.003);assert.ok(+cuff>.034&&+cuff<.046)}
 assert.ok(statSync('public/stable/hand-own-glove.ktx2').size<.6e6)
})
