// The wings of a fence rock on their feet after a blow. sim/world/fence.h says how far.
// What is built is one mesh for each paint, so the corners that belong to a wing are
// looked up the first time it moves, and a fence that stands still costs nothing. The
// flag stands on a post of its own behind the wing and stays where it is.
import * as T from 'three'
import type {Rails} from '../rail-motion'
import {lean,leans,moves,turned,wingsOf} from './lean'
type Part={at:T.BufferAttribute,built:Float32Array,to:T.Matrix4,back:T.Matrix4,which:Uint8Array}
export function rocking(local:T.Object3D,i:number,width:number,spread:number,top:number){
 let parts:Part[]|undefined;const was=[0,0,0,0],m=moves()
 const find=()=>{
  const list:Part[]=[];local.updateWorldMatrix(true,true);const home=local.matrixWorld.clone().invert()
  const visit=(o:T.Object3D)=>{
   if(o.userData.jumpingPole||!o.visible)return
   o.children.forEach(visit)
   if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||Array.isArray(o.material)||o.material.transparent)return
   const now=o.geometry.getAttribute('position');if(!(now instanceof T.BufferAttribute)||!(now.array instanceof Float32Array))return
   const to=home.clone().multiply(o.matrixWorld),which=new Uint8Array(now.count)
   if(!wingsOf(now.array,to,width,spread,top,which))return
   // Another fence may share this shape. It stands still.
   o.geometry=o.geometry.clone();const at=o.geometry.getAttribute('position') as T.BufferAttribute;at.setUsage(T.DynamicDrawUsage)
   list.push({at,built:now.array.slice(),to,back:to.clone().invert(),which})
  }
  visit(local);return list
 }
 return (rails:Rails|undefined,tick:number)=>{
  let same=true,moving=0
  for(let k=0;k<4;k++){const q=rails?.wing(i,k,tick)??0,a=leans(q)?q:0;if(a!==was[k])same=false;was[k]=a;if(a)moving|=1<<k}
  if(same)return
  parts??=find()
  for(const {at,built,to,back,which} of parts){
   for(let k=0;k<4;k++)if(moving>>k&1)lean(m,k,to,back,k,was[k],spread)
   turned(built,which,m,moving,at.array as Float32Array);at.needsUpdate=true
  }
 }
}
