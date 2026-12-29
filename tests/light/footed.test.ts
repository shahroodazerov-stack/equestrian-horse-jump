// The blades before a hoof stand where the hoof stands, and only as long as it does.
import assert from 'node:assert/strict'
import {schooling} from '../../content/courses'
import {covers,footIn,noFeet,soles,treadAt} from '../../web/light/footed'

const course=schooling,s=new Float32Array(64)
footIn(course)
assert.equal(soles.soleIn.value.x,covers.ring)
s[1]=12;s[2]=-7;s[3]=.6
for(let i=0;i<4;i++){s[48+4*i]=i%2?.7:-.6;s[49+4*i]=i===2?.11:0;s[50+4*i]=i<2?-.15:.15}
treadAt(course,s)
const at=soles.soleAt.value.map(v=>v.toArray())
// Turned with the horse, on the ground of the ring.
assert.ok(Math.abs(Math.hypot(at[1][0]-12,at[1][2]-7)-Math.hypot(.7,.15))<1e-5)
assert.ok(at.every(v=>v[1]===0))
assert.deepEqual(at.map(v=>v[3]),[1,1,0,1],'a lifted hoof closes nothing')
// The same moment gives the same blades.
s[1]=3;treadAt(course,s);s[1]=12;treadAt(course,s)
assert.deepEqual(soles.soleAt.value.map(v=>v.toArray()),at)
// Never higher than the coronet, some eight centimetres up.
assert.ok(Math.max(...Object.values(covers))*1.1<.08)
noFeet();assert.ok(soles.soleAt.value.every(v=>v.y<-50&&!v.w))
console.log('hoofs stand in the ground')

// A hoof that rolls over its toe: the edge stays on the ground, the heel is up, and the shade of web/light/contact.ts has to know.
{
 const T=await import('three'),{leaning,solesOf}=await import('../../web/light/contact')
 const g=new T.BufferGeometry(),p=[-.05,0,-.07,.05,0,-.07,-.05,0,.07,.05,0,.07,0,.09,0],n=p.length/3
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Array(4*n).fill(0),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(Array.from({length:4*n},(_,i)=>i%4?0:1),4))
 const bone=new T.Bone();bone.name='LHFoot';const m=new T.SkinnedMesh(g,new T.MeshBasicMaterial());m.add(bone);m.bind(new T.Skeleton([bone]))
 const list=solesOf(m);assert.ok(list[0]&&!list[1]);soles.soleAt.value[0].set(0,0,0,1)
 leaning(list);assert.deepEqual(soles.soleLean.value[0].toArray(),[0,0,0])
 bone.rotation.x=.6;bone.updateMatrixWorld(true);leaning(list);const l=soles.soleLean.value[0]
 assert.ok(Math.abs(l.x)<1e-6&&Math.abs(l.z-.07*Math.sin(.6))<.004&&Math.abs(Math.abs(l.y)-Math.tan(.6))<1e-3,l.toArray().join())
 noFeet();assert.equal(l.length(),0)
}
