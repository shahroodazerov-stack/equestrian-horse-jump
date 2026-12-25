// What stands in sight of the lens or of the sun is always drawn, whatever
// happened before, and every plant keeps its own colours when rows change places.
import assert from 'node:assert/strict'
import * as T from 'three'
import {onlySeen} from '../../web/in-sight'
let seed=7
const q=()=>(seed=Math.imul(seed^seed>>>15,seed|1),seed^=seed+Math.imul(seed^seed>>>7,seed|61),((seed^seed>>>14)>>>0)/4294967296)
const count=3000,sc=new T.Scene(),key=new T.DirectionalLight(),camera=new T.PerspectiveCamera(47,16/9,.04,1800),other=new T.PerspectiveCamera()
Object.assign(key.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.5,far:98});sc.add(key,key.target)
const shape=new T.ConeGeometry(.6,1.4,5).translate(0,.7,0),dye=new T.InstancedBufferAttribute(new Float32Array(3*count),3)
shape.setAttribute('dye',dye)
const m=new T.InstancedMesh(shape,new T.MeshBasicMaterial(),count);m.name='Planting · test';m.castShadow=true;m.frustumCulled=false;sc.add(m)
const at=new Map<number,T.Vector3>()
// The owner writes its rows in its own order, as flora.ts does.
function plant(n:number){
 at.clear()
 for(let i=0;i<n;i++){const p=new T.Vector3(160*(q()-.5),0,160*(q()-.5)),id=i+1;at.set(id,p);m.setMatrixAt(i,new T.Matrix4().makeTranslation(p).scale(new T.Vector3().setScalar(.5+q())));dye.setXYZ(i,id,2*id,3*id)}
 m.count=n;m.instanceMatrix.needsUpdate=dye.needsUpdate=true
}
plant(count)
const seen=onlySeen(sc,key),shade=sc.children.find(o=>o!==m&&o.name===m.name) as T.InstancedMesh
assert(shade&&!m.castShadow&&shade.castShadow,'the sun has a mesh of its own')
const call=(o:any,hook:string,...a:any[])=>o[hook](undefined,hook==='onBeforeShadow'?o:sc,...a)
const drawn=(o:T.InstancedMesh)=>{const out=new T.Matrix4(),set=new Set<string>();for(let i=0;i<o.count;i++){o.getMatrixAt(i,out);set.add(out.elements[12].toFixed(3)+' '+out.elements[14].toFixed(3))}return set}
const ball=new T.Sphere(),cone=new T.Frustum(),grid=new T.Matrix4()
function check(o:T.InstancedMesh,eye:T.Camera,rows:Set<string>,name:string){
 cone.setFromProjectionMatrix(grid.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
 for(let i=0;i<m.count;i++){m.getMatrixAt(i,grid);ball.copy(shape.boundingSphere!).applyMatrix4(grid);if(cone.intersectsSphere(ball))assert(rows.has(grid.elements[12].toFixed(3)+' '+grid.elements[14].toFixed(3)),name+': a plant in sight is missing')}
}
let total=0,least=Infinity,moved=0,spent=0,shadows=0
for(let f=0;f<240;f++){
 // A walk, then a turn by half a circle in half a second, then jumps from place to place.
 const cut=f>=180,yaw=f<90?f*.004:f<120?.36+(f-90)*Math.PI/30:q()*6.28,x=cut?100*(q()-.5):f*.05,z=cut?100*(q()-.5):-f*.02
 camera.position.set(x,2.7,z);camera.lookAt(x+Math.sin(yaw),2.5,z-Math.cos(yaw));camera.updateMatrixWorld()
 key.target.position.set(x,0,z);key.position.set(x+20,31,z+12)
 if(f===150)plant(1800)
 if(f===200)plant(40)
 const version=m.instanceMatrix.version,t0=performance.now();seen.arrange(camera);spent+=performance.now()-t0;if(m.instanceMatrix.version!==version)moved++
 const n=m.count
 // The big screen sees the whole map, the lens only what the sun throws into its picture.
 call(shade,'onBeforeShadow',other,key.shadow.camera);check(shade,key.shadow.camera,drawn(shade),'shadow '+f)
 call(shade,'onBeforeShadow',camera,key.shadow.camera);const dark=drawn(shade),map=new T.Frustum().setFromProjectionMatrix(grid.multiplyMatrices(key.shadow.camera.projectionMatrix,key.shadow.camera.matrixWorldInverse)),ray=new T.Vector3().subVectors(key.position,key.target.position).normalize()
 cone.setFromProjectionMatrix(grid.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));shadows+=dark.size
 for(let i=0;i<n;i++){m.getMatrixAt(i,grid);ball.copy(shape.boundingSphere!).applyMatrix4(grid);if(!map.intersectsSphere(ball))continue;for(let h=0;h<3;h+=.25){const p=ball.clone();p.center.addScaledVector(ray,-h/ray.y);if(p.center.y>-.5&&cone.intersectsSphere(p))assert(dark.has(grid.elements[12].toFixed(3)+' '+grid.elements[14].toFixed(3)),'a shadow in the picture is missing '+f)}}
 call(shade,'onBeforeShadow',camera,other);assert.equal(shade.count,n,'the distant shadow draws all');assert.equal(drawn(shade).size,drawn(m).size)
 call(shade,'onBeforeRender',camera);assert.equal(shade.count,0,'the mesh of the sun is not in the picture')
 call(m,'onBeforeRender',camera);const rows=drawn(m);total+=m.count/n;least=Math.min(least,m.count);call(m,'onAfterRender',camera);assert.equal(m.count,n)
 check(m,camera,rows,'picture '+f)
 call(m,'onBeforeRender',other);assert.equal(m.count,n,'another camera draws all');call(m,'onAfterRender',other)
 for(let i=0;i<n;i++){m.getMatrixAt(i,grid);const id=dye.getX(i),p=at.get(id);assert(p&&Math.abs(p.x-grid.elements[12])<1e-3&&dye.getZ(i)===3*id,'each row keeps its colours')}
}
assert(total/240<.45,'only a part is drawn: '+(total/240).toFixed(2))
console.log('in sight: ok,',(100*total/240).toFixed(0)+'% of the plants drawn, sorted in',moved,'of 240 frames,',(1000*spent/240).toFixed(0),'microseconds a frame for',count+',',(shadows/240).toFixed(0),'shadows')
// What is lower than a knee throws nothing into the distant map, but all of it into the near one.
{const sc=new T.Scene();sc.add(key,key.target);key.target.position.set(0,0,0);key.position.set(20,31,12)
 const of=(name:string)=>{const m=new T.InstancedMesh(shape,new T.MeshBasicMaterial(),count);m.name=name;m.castShadow=true;m.frustumCulled=false;for(let i=0;i<count;i++)m.setMatrixAt(i,new T.Matrix4().makeTranslation((i%60)-30,0,Math.floor(i/60)-25));sc.add(m);return m}
 const names=['Undergrowth · fern','Wild grass · reed','Planting · bed1','Planting · brush','Planting · tall'],ms=names.map(of),seen=onlySeen(sc,key);camera.position.set(0,2.7,0);camera.lookAt(0,2.5,-9);camera.updateMatrixWorld();seen.arrange(camera)
 names.forEach((n,i)=>{const o=sc.children.find(o=>o!==ms[i]&&o.name===n) as T.InstancedMesh;call(o,'onBeforeShadow',camera,other);assert.equal(o.count,i<3?0:count,n+' in the distant map');call(o,'onBeforeShadow',camera,key.shadow.camera);assert(o.count>0,n+' in the near map')})}
