// Models from outside: each one has an owner in the credits, is no heavier than a place can bear, and
// went through tools/assets/bring.mjs. And whoever stands far away gets the shape for far away.
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import * as T from 'three'
import {credit} from '../../tools/credits.mjs'
import {nearest,standing,stepAt,type Model} from '../../web/view/models'
const at=new URL('../../public/models/',import.meta.url).pathname
for(const f of existsSync(at)?readdirSync(at,{recursive:true}).map(String).filter(f=>f.endsWith('.glb')):[]){
 const b=readFileSync(at+f),j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
 assert.ok(credit('models/'+f)?.rights,f+' has nobody in the credits: bring it in with tools/assets/bring.mjs')
 assert.ok(b.length<12e6,`${f} has ${(b.length/1e6).toFixed(1)} MB: take fewer triangles or smaller pictures`)
 assert.ok((j.images??[]).every((i:{mimeType:string})=>i.mimeType==='image/ktx2'),f+' carries pictures that take four bytes a pixel on the card')
 assert.ok((j.materials??[]).length<=8,f+' has '+j.materials.length+' materials, and each is a draw of its own')
 assert.ok(j.scenes[0].extras?.from,f+' does not say from where on each of its shapes is good enough')
}
const box=new T.BoxGeometry();box.userData.placed=new T.Matrix4()
const m:Model={name:'box',size:[1,1,1],steps:[0,20,80].map(from=>({from,parts:[{geometry:box,material:new T.MeshStandardMaterial()}]}))}
const ring={x:-45,z:-60,w:90,l:120}
assert.equal(nearest({x:0,z:0},ring),0);assert.equal(nearest({x:55,z:0},ring),10);assert.equal(nearest({x:48,z:-64},ring),5)
assert.equal(stepAt(m,0),0);assert.equal(stepAt(m,19.9),0);assert.equal(stepAt(m,20),1);assert.equal(stepAt(m,500),2)
assert.equal(stepAt(m,30,2),0,'twice as large has to be twice as far')
const all=standing(m,[{x:0,z:0},{x:50,z:0},{x:0,z:-90},{x:300,z:0,turn:1,size:2}]),rows=all.children as T.InstancedMesh[]
assert.deepEqual(rows.map(r=>r.count),[2,1,1]);assert.deepEqual(rows.map(r=>r.castShadow),[true,true,false])
const last=new T.Matrix4();rows[2].getMatrixAt(0,last);assert.ok(Math.abs(new T.Vector3().setFromMatrixPosition(last).x-300)<1e-6);assert.ok(Math.abs(last.getMaxScaleOnAxis()-2)<1e-6)
console.log('Models from outside: owners, weight and distance')
