// The wings of a fence rock on their feet after a blow. sim/world/fence.h says how far.
// What is built is one mesh for each paint, so the corners that belong to a wing are
// looked up the first time it moves, and a fence that stands still costs nothing. The
// flag stands on a post of its own behind the wing and stays where it is.
import * as T from 'three'
import type {Rails} from '../rail-motion'
const {abs,cos,sin}=Math
// Metres from the middle of the foot to the edge it tips over, as in fence.h.
const edge=.30
type Part={at:T.BufferAttribute,rest:Float32Array,to:T.Matrix4,back:T.Matrix4,own:[number[],number[],number[],number[]]}
const p=new T.Vector3()
export function rocking(local:T.Object3D,i:number,width:number,spread:number,top:number){
 let parts:Part[]|undefined,moved=false
 const find=()=>{
  const list:Part[]=[];local.updateWorldMatrix(true,true);const home=local.matrixWorld.clone().invert()
  const visit=(o:T.Object3D)=>{
   if(o.userData.jumpingPole||!o.visible)return
   o.children.forEach(visit)
   if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||Array.isArray(o.material)||o.material.transparent)return
   const now=o.geometry.getAttribute('position');if(!(now instanceof T.BufferAttribute)||!(now.array instanceof Float32Array))return
   const to=home.clone().multiply(o.matrixWorld),own:Part['own']=[[],[],[],[]]
   for(let k=0;k<now.count;k++){
    p.fromBufferAttribute(now,k).applyMatrix4(to);const out=abs(p.x)-width/2
    if(out>-.012&&out<1.25&&p.y>.004&&p.y<top+.08)own[(p.x>0?1:0)+(spread>0&&-p.z>spread/2?2:0)].push(k)
   }
   if(!own.some(a=>a.length))return
   // Another fence may share this shape. It stands still.
   o.geometry=o.geometry.clone();const at=o.geometry.getAttribute('position') as T.BufferAttribute;at.setUsage(T.DynamicDrawUsage)
   list.push({at,rest:(at.array as Float32Array).slice(),to,back:to.clone().invert(),own})
  }
  visit(local);return list
 }
 return (rails:Rails|undefined,tick:number)=>{
  const lean=[0,1,2,3].map(k=>rails?.wing(i,k,tick)??0),moves=lean.some(a=>abs(a)>2e-5)
  if(!moves&&!moved)return
  parts??=find();moved=moves
  for(const {at,rest,to,back,own} of parts){
   own.forEach((list,k)=>{
    const a=lean[k],c=cos(a),s=sin(a),foot=(k>1?spread:0)+(a<0?-edge:edge)
    // The page draws the way of the horse as minus z.
    for(const n of list){p.fromArray(rest,3*n).applyMatrix4(to);const u=-p.z-foot,y=p.y;p.y=y*c-u*s;p.z=-(foot+u*c+y*s);p.applyMatrix4(back).toArray(at.array,3*n)}
   })
   at.needsUpdate=true
  }
 }
}
