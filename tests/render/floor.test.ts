// The floor of a ring as the card gets it, against the net that footing.ts keeps.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {floorOf} from '../../web/engine/render/floor'
import {surfaceView} from '../../web/surface-view'
const nx=120,nz=90,g=new T.PlaneGeometry(nx*.4,nz*.4,nx,nz).rotateX(-Math.PI/2).translate(0,0,-7),n=g.attributes.position.count,colour=new T.BufferAttribute(new Float32Array(n*3),3)
for(let i=0;i<n;i++){const x=g.attributes.position.getX(i),z=g.attributes.position.getZ(i),l=.95+.02*Math.sin(x*.4)-.1*Math.exp(-((x-20)**2)*3);colour.setXYZ(i,l,l,l+.01*Math.cos(z*.2))}
g.setAttribute('color',colour);g.userData.floorIndex=g.index!.array.slice()
assert.equal(floorOf(g),undefined,'without the engine it stays as it was')
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')));setEngine(e)
const mesh=new T.Mesh(g,new T.MeshStandardMaterial()),scene=new T.Scene(),view=surfaceView(),camera=new T.PerspectiveCamera(47,16/9,.1,500)
mesh.userData.groundGrid='court';mesh.position.set(3,0,1);scene.add(mesh)
const frustum=new T.Frustum(),point=new T.Vector3(),holes=new Set<number>()
function dig(q:number,open:boolean){const k=q*6;g.index!.array.set(open?[0,0,0,0,0,0]:g.userData.floorIndex.subarray(k,k+6),k);g.index!.needsUpdate=true;open?holes.add(q):holes.delete(q)}
// Which squares the list covers, asked at a point of each.
function covered(list:T.BufferGeometry){
 const hit=new Uint8Array(nx*nz),i=list.index!.array
 for(let k=0;k<list.drawRange.count;k+=3){
  const [x0,z0,x1,z1,x2,z2]=[0,1,2].flatMap(j=>[i[k+j]%(nx+1),Math.floor(i[k+j]/(nx+1))]),a=(x1-x0)*(z2-z0)-(x2-x0)*(z1-z0);assert(a<0,'looks down')
  for(let z=Math.min(z0,z1,z2);z<Math.max(z0,z1,z2);z++)for(let x=Math.min(x0,x1,x2);x<Math.max(x0,x1,x2);x++){
   const u=x+.46-x0,w=z+.53-z0,v=(u*(z2-z0)-(x2-x0)*w)/a,t=((x1-x0)*w-u*(z1-z0))/a;if(v>=0&&t>=0&&v+t<=1)hit[z*nx+x]++
  }
 }
 return hit
}
let versions=0,last=-1,most=0
function look(yaw:number){
 camera.position.set(0,2,-5);camera.lookAt(Math.sin(yaw)*9,.5,-5+Math.cos(yaw)*9);camera.updateMatrixWorld();camera.updateProjectionMatrix()
 frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 view.begin(scene,camera);const drawn=mesh.geometry as T.BufferGeometry,hit=mesh.visible?covered(drawn):new Uint8Array(nx*nz);if(drawn.index!.version!==last)versions++,last=drawn.index!.version
 assert.notEqual(drawn,g);most=Math.max(most,drawn.drawRange.count/3);view.end();assert.equal(mesh.geometry,g)
 for(let q=0;q<hit.length;q++){
  assert(hit[q]<2,'covered twice');if(holes.has(q)){assert.equal(hit[q],0,'over a hole');continue}
  point.set((q%nx+.46-nx/2)*.4+3,0,(Math.floor(q/nx)+.53-nz/2)*.4-7+1);if(frustum.containsPoint(point))assert.equal(hit[q],1,`square ${q} is missing at ${yaw}`)
 }
}
look(0);const grown=e.x.memory.buffer.byteLength
for(let k=0;k<300;k++)look(k*.004)
assert(versions<12,`${versions} lists for 300 pictures of a slow turn`)
for(let k=0;k<200;k++){dig(3000+k*7,true);if(k>30)dig(3000+(k-31)*7,false);look(k*.03)}
assert(most<nx*nz*.8,`${most} triangles of ${2*nx*nz}`)
colour.setX(4000,.2);colour.needsUpdate=true;const before=last;look(1);assert.notEqual(last,before,'a new shade is a new list')
assert.equal(e.x.memory.buffer.byteLength,grown)
g.dispose()
console.log(`Floor: at most ${most} triangles of ${2*nx*nz}, ${versions} lists`)
