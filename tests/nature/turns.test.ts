// What stands along a ride chooses its forms by the place of the lens. They take turns: seldom two in one picture, none later
// than two metres, and each ends with the forms that belong to the place where it chose.
import assert from 'node:assert/strict'
import * as T from 'three'
import {due,nearRows,sight} from '../../web/cells'
import {Pieces} from '../../web/nature/batch'
const root=new T.Group(),mat=new T.MeshBasicMaterial(),box=()=>new T.BoxGeometry(1,1,1),at=Array.from({length:400},(_,i)=>new T.Matrix4().setPosition(i*1.7,0,i%7*3-9))
const kinds=6;for(let k=0;k<kinds;k++)nearRows(root,mat,at,'Wall '+k,[{g:box(),to:20},{g:box(),from:20,to:90}],{g:box(),to:60,near:30})
const pieces=new Pieces('Stones',mat);const s=pieces.shape([{g:box(),to:12},{g:box(),to:60}]);for(const m of at)pieces.put(s,m);const stones=pieces.raise(root,true)!
let chosen=0,most=0,twice=0,pictures=0;const last=new Map<T.Object3D,T.Vector3>(),eye=new T.Vector3()
root.traverse(o=>{const f=o.userData.select as undefined|((from:T.Vector3,busy:boolean)=>boolean);if(!f)return
 o.userData.select=(from:T.Vector3,busy:boolean)=>{const was=last.get(o);const did=f(from,busy);if(did){chosen++;last.set(o,from.clone())}else assert.ok(was!.distanceTo(from)<(o===stones?1.2:10.1));return did}})
const see=sight(root);see(eye);assert.equal(chosen,kinds+1,'at first all of them')
// A canter at sixty pictures a second.
for(let i=1;i<3000;i++){eye.x=i*.13;chosen=0;see(eye);pictures++;most=Math.max(most,chosen);if(chosen>1)twice++}
console.log(`${pictures} pictures: at most ${most} chose in one, more than one in ${twice}`)
assert.ok(most<=2&&twice<pictures*.02)
// The rows of each form are those that lie so far from where it chose, near and far ones apart.
for(const [o,from] of last){if(o===stones)continue;const m=o as T.InstancedMesh;let want=0;for(const a of at)if(Math.hypot(a.elements[12]-from.x,a.elements[14]-from.z)<20)want++;assert.equal(m.count,want)}
// After a cut to another place nobody waits.
eye.set(300,2,40);chosen=0;see(eye);assert.equal(chosen,kinds+1)
assert.ok(due(new T.Vector3(1e9,0,0),eye,8,true))
