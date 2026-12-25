// An open jaw parts the lips: no skin is drawn out between them, and what lies behind
// moves with the bone it grows on.
import assert from 'node:assert/strict'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {pair} from '../../web/pair'

// Below the ear bonnet, which leaves out skin as well (web/costume/bonnet.ts).
const below=(g:T.BufferGeometry)=>{let n=0;const p=g.attributes.rest??g.attributes.position,q=g.index!;for(let i=0;i<q.count;i+=3)if(p.getY(q.getX(i))<1.8)n++;return n}
const model=await mare(false),before=below((model.getObjectByName('Thalia') as T.SkinnedMesh).geometry)
const {horse,mane}=pair(model,0,0,false) as unknown as {horse:T.SkinnedMesh,mane:T.Group},g=horse.geometry
const names=horse.skeleton.bones.map(b=>b.name),jaw=names.indexOf('Jaw'),skull=names.indexOf('Poll')
const cut=before-below(g)
assert.ok(cut>150&&cut<900,`${cut} triangles left out between the lips`)
const inside=mane.getObjectByName('Mouth') as T.SkinnedMesh
assert.ok(inside&&inside.geometry.index!.count/3<4000)
// The jaw drops by eight degrees about its hinge, all else stays.
const open=new T.Matrix4().makeTranslation(1.1409,1.8475,0).multiply(new T.Matrix4().makeRotationZ(-.14)).multiply(new T.Matrix4().makeTranslation(-1.1409,-1.8475,0))
const put=(geo:T.BufferGeometry,i:number)=>{
 const p=new T.Vector3().fromBufferAttribute(geo.attributes.position,i),q=p.clone().applyMatrix4(open);let w=0
 for(let k=0;k<4;k++)if(geo.attributes.skinIndex.getComponent(i,k)===jaw)w+=geo.attributes.skinWeight.getComponent(i,k)
 return {p,q:p.clone().lerp(q,w),w}
}
let worst=0
for(let i=0;i<g.index!.count;i+=3){
 const t=[0,1,2].map(k=>g.index!.getX(i+k));if(g.attributes.position.getX(t[0])<1.334||g.attributes.position.getY(t[0])>1.56)continue
 const [a,b,c]=t.map(k=>put(g,k))
 for(const [u,v] of [[a,b],[b,c],[c,a]])worst=Math.max(worst,u.q.distanceTo(v.q)-u.p.distanceTo(v.p))
}
assert.ok(worst<.004,`the skin in front of the corner is drawn out by ${(1e3*worst).toFixed(1)} mm`)
// Every point of skin still adds up to one, and teeth above go with the skull.
for(let i=0;i<g.attributes.position.count;i+=7){let s=0;for(let k=0;k<4;k++)s+=g.attributes.skinWeight.getComponent(i,k);assert.ok(Math.abs(s-1)<.02,'weights '+s)}
let up=0,down=0;const w=inside.geometry.attributes.skinWeight;for(let i=0;i<w.count;i++){if(w.getX(i)<.01)up++;if(w.getX(i)>.99)down++}
assert.ok(up>300&&down>300);assert.equal(inside.geometry.attributes.skinIndex.getY(0),skull)
// A second horse shares the same lips and is not cut twice.
assert.equal(pair(model,0,0,false).horse.geometry.index!.count/3,before-cut)
assert.ok(!pair(await mare(true),0,0,true).mane.getObjectByName('Mouth'),'a mouth on low')
console.log('mouth ok:',cut,'triangles out,',(1e3*worst).toFixed(2),'mm drawn at most')
