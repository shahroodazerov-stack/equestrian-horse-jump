// The lamps of the grandstands: plain diffusers by day, alight from the
// evening on. Collected while the stands are built, drawn in one call.
import * as T from 'three'
const places:T.Matrix4[]=[],at=new T.Vector3(),size=new T.Vector3(),still=new T.Quaternion()
export function lamp(o:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number){
 o.updateWorldMatrix(true,false)
 places.push(new T.Matrix4().compose(at.set(x,y,z),still,size.set(w,h,d)).premultiply(o.matrixWorld))
}
export function switchOn(sc:T.Scene,night:boolean){
 const n=places.length;if(!n)return
 const dusk=!!sc.userData.dusk,m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:night?new T.Color(1,.90,.74).multiplyScalar(5.5):dusk?new T.Color(1,.74,.42).multiplyScalar(4.6):new T.Color(.62,.61,.57)}),n)
 places.splice(0).forEach((p,i)=>m.setMatrixAt(i,p));m.name='Grandstand lamps';m.computeBoundingSphere();sc.add(m)
}
