// Prams stand all over a cross-country course. Each is there in full where the lens sees it, and costs nothing where it does not.
import assert from 'node:assert/strict'
import * as T from 'three'
import {parked} from '../../web/people/crowd-pram'

const eye=new T.PerspectiveCamera(45,16/9,.1,900);eye.position.set(0,1.6,0);eye.lookAt(0,1,-10);eye.updateMatrixWorld()
// Close by, further off, behind the lens, and too far away to be seen.
const mesh=parked([[0,0,-8,0],[4,0,-70,1],[0,0,12,2],[-5,0,-300,0]],160) as T.BatchedMesh&{_multiDrawCount:number,_multiDrawCounts:Int32Array}
const drawn=()=>Array.from(mesh._multiDrawCounts.slice(0,mesh._multiDrawCount),n=>n/3).sort((a,b)=>b-a)
mesh.onBeforeRender(null!,null!,eye,mesh.geometry,mesh.material as T.Material,null!)
const seen=drawn();assert.equal(seen.length,2,'Two of four are in sight');assert(seen[0]>7000,'The one close by has its spokes');assert(seen[1]>3000&&seen[1]<4000,'The other has the outline of a pram')
// A shadow has no spokes, and only those the light looks at throw one.
const sun=new T.OrthographicCamera(-6,6,6,-6,.1,60);sun.position.set(0,30,-8);sun.lookAt(0,0,-8);sun.updateMatrixWorld()
mesh.onBeforeShadow(null!,mesh,eye,sun,mesh.geometry,mesh.material as T.Material,null!)
assert.deepEqual(drawn(),[seen[1]])
console.log({close:seen[0],further:seen[1]})
