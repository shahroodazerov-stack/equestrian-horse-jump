// The chain that hangs on the bolt from the week after somebody has opened it by himself.
// Iron links from an eye on the door to a hook on the post, with a bit of slack.
import * as T from 'three'
import {V} from '../../mesh'
import {made} from './things'

export function chain(root:T.Object3D){
 // From the eye on the leaf to the hook on the post, in metres of the door.
 const a=V(-.49,1.075,.046),b=V(-.700,1.105,.058),sag=.075,n=17,link=new T.TorusGeometry(.0078,.0021,7,14).scale(1.45,1,1),group=new T.Group(),p=V(),q=V(),x=V(1,0,0),roll=new T.Quaternion()
 const at=(u:number,to:T.Vector3)=>to.lerpVectors(a,b,u).setY(a.y+(b.y-a.y)*u-sag*4*u*(1-u)).setZ(a.z+(b.z-a.z)*u+.006*Math.sin(Math.PI*u))
 for(let i=0;i<n;i++){const u=(i+.5)/n,o=made(link,'iron',.85);at(u,p);at(u+.02,q);o.position.copy(p);o.quaternion.setFromUnitVectors(x,q.sub(p).normalize()).multiply(roll.setFromAxisAngle(x,i%2?Math.PI/2:.15));group.add(o)}
 for(const [e,r] of [[a,.012],[b,.014]] as const){const o=made(new T.TorusGeometry(r,.0030,8,18),'iron',.6);o.position.copy(e).add(V(0,.008,0));o.rotation.y=.9;const plate=made(new T.CylinderGeometry(.016,.016,.005,16).rotateX(Math.PI/2),'iron',.4);plate.position.copy(e).add(V(0,.008,-.014));group.add(o,plate)}
 // What is left over hangs down from the hook.
 for(let i=0;i<5;i++){const o=made(link,'iron',.85);o.position.set(b.x-.004,b.y-.018-.0195*i,b.z+.004);o.quaternion.setFromUnitVectors(x,V(0,-1,0)).multiply(roll.setFromAxisAngle(x,i%2?Math.PI/2:.2));group.add(o)}
 group.name='Chain';root.add(group)
 return {root:group,dispose(){group.removeFromParent();const seen=new Set<T.BufferGeometry>();group.traverse(o=>{if(o instanceof T.Mesh)seen.add(o.geometry)});for(const g of seen)g.dispose()}}
}
