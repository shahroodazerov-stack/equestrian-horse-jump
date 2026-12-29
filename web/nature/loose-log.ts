// The log of a cross-country fence that hangs on clips (fence-names.ts). While they hold it is a piece of the fence like any other.
// When they have given way it lies as the ride's engine says. Winding back hangs it up again.
import * as T from 'three'
import type {Gate} from '../../content/courses'
import type {Rails} from '../rail-motion'
import {hangOf} from './fence-names'
// `userData.follow` is set where one call draws the pieces of many fences (venue/gather.ts): it takes the place in the world.
export function looseLog(local:T.Object3D,i:number,hang:NonNullable<ReturnType<typeof hangOf>>){
 const pieces:T.Mesh[]=[];local.traverse(o=>{if(o instanceof T.Mesh&&o.userData.loose)pieces.push(o)})
 const back=new T.Matrix4().makeTranslation(0,-(hang.high-hang.thick/2),hang.deep),to=new T.Matrix4(),at=new T.Vector3(),q=new T.Quaternion(),one=new T.Vector3(1,1,1)
 for(const o of pieces){o.matrixAutoUpdate=false;o.updateWorldMatrix(true,false);o.userData.home=o.matrixWorld.clone()}
 let was='rest'
 return (rails:Rails|undefined,tick:number)=>{
  const p=rails?.at(i,0,tick),now=p?`${p.x} ${p.y} ${p.z} ${p.q}`:'rest';if(now===was)return
  was=now
  // The page draws z the other way round.
  if(p)to.compose(at.set(p.x,p.y,-p.z),q.set(-p.q[0],-p.q[1],p.q[2],p.q[3]),one).multiply(back);else to.identity()
  for(const o of pieces){
   if(o.userData.follow)o.userData.follow(o.matrixWorld.multiplyMatrices(o.userData.home,to))
   else{o.matrix.copy(to);o.matrixWorldNeedsUpdate=true}
  }
 }
}
