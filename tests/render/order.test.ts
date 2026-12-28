// What is drawn before what.
import assert from 'node:assert/strict'
import * as T from 'three'
import {inOrder} from '../../web/engine/render/order'
let id=0
const item=(name:string,renderOrder=0,with_:T.MeshBasicMaterialParameters={},z=1)=>{const object=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial(with_));object.name=name;object.renderOrder=renderOrder;if(/surface|side$/.test(name))object.userData.groundGrid=true;return {id:id++,object,material:object.material,groupOrder:0,renderOrder,z}}
const all=[item('Surrounding ground'),item('Competition surface'),item('Hills',-19),item('Marks on the sand',0,{depthWrite:false}),item('Horse'),item('Standing blades',3),item('Sky',20),item('Pool of light',2,{depthWrite:false}),item('Stand')]
const names=[...all].reverse().sort(inOrder as never).map(i=>i.object.name)
assert.deepEqual(names,['Hills','Horse','Stand','Standing blades','Competition surface','Surrounding ground','Marks on the sand','Pool of light','Sky'])
// Two things with one material stay side by side, the near one first.
const shared=item('Fence a',0,{},5),near={...item('Fence b',0,{},2),material:shared.material};near.object.material=shared.material
assert.deepEqual([shared,near].sort(inOrder as never).map(i=>i.object.name),['Fence b','Fence a'])
