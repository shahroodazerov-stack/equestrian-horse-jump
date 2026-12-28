// The wings of a fence rock on their feet after a blow, or go over: standing.ts says where they are.
// What is built is one mesh for each paint, so the corners that belong to a wing are
// looked up the first time it moves, and a fence that stands still costs nothing. The
// flag stands on a post of its own behind the wing and stays where it is.
import * as T from 'three'
import type {Rails} from '../rail-motion'
import {moves,turned,wayOf,wingsOf} from './lean'
import {wingAt} from './standing'
type Part={at:T.BufferAttribute,built:Float32Array,to:T.Matrix4,back:T.Matrix4,which:Uint8Array}
export function rocking(local:T.Object3D,i:number,width:number,spread:number,top:number){
 let parts:Part[]|undefined,had:(T.Matrix4|undefined)[]=[];const m=moves()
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
  const put=[0,1,2,3].map(k=>wingAt(rails,i,k,tick,width,spread))
  // One that lies there after a crash costs as little as one that stands.
  if(put.every((q,k)=>q?had[k]?.equals(q):!had[k]))return
  parts??=find();had=put;const moving=put.reduce((all,q,k)=>q?all|1<<k:all,0)
  for(const {at,built,to,back,which} of parts){
   put.forEach((q,k)=>{if(q)wayOf(m,k,to,back,q)})
   turned(built,which,m,moving,at.array as Float32Array);at.needsUpdate=true
  }
 }
}
