// Where a blow has put a wing, as a matrix in the space of its fence: x to the right, y up, and the horse goes the way of
// minus z. Up to riding 35 a wing only rocks about the edge of its foot, sim/world/fence.h says how far. From 36 on it is
// a thing with weight of its own: it may slide, turn, go over and stay down. Undefined: it stands as it was built.
import * as T from 'three'
import type {Rails} from '../rail-motion'
const {abs}=Math
// From the middle of the foot to the edge it tips over, and from the end of the poles to the middle of the wing, as in
// sim/world/fence.h and planOf() in engine/physics/src/course.cpp.
const edge=.30,beside=.153
const axis=new T.Vector3(1,0,0),q=new T.Quaternion(),one=new T.Matrix4()
export function wingAt(rails:Rails|undefined,i:number,which:number,tick:number,width:number,spread:number):T.Matrix4|undefined{
 const back=which>1?spread:0,put=rails?.stand?.(i,which,tick)
 if(put){
  const [x,y,z,a,b,c,d]=put;if(abs(x)+abs(y)+abs(z)<1e-3&&abs(a)+abs(b)+abs(c)<1e-3)return
  const h=(which%2?1:-1)*(width/2+beside)
  return new T.Matrix4().makeRotationFromQuaternion(q.set(-a,-b,c,d)).setPosition(h+x,y,-back-z).multiply(one.makeTranslation(-h,0,back))
 }
 const lean=rails?.wing(i,which,tick)??0;if(abs(lean)<=2e-5)return
 const foot=back+(lean<0?-edge:edge)
 return new T.Matrix4().makeRotationAxis(axis,-lean).setPosition(0,0,-foot).multiply(one.makeTranslation(0,0,foot))
}
