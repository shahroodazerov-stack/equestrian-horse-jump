// MODELS FROM OUTSIDE, as tools/assets/bring.mjs leaves them in public/models.
//
//   const chair=await model('chair')                      once, before the place is built (onLoad or forRing)
//   scene.add(standing(chair,[{x:4,z:-70,turn:.3},…]))    as many as you like
//
// Each has up to three shapes on the same corners. What stands still in an arena is always about as far
// from the rider, so its shape is chosen once, when the place is built, from the nearest point he can
// reach. A thousand chairs are then as many draws as a chair has materials, times the shapes in use,
// and nothing is worked out in a picture.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pictureReader} from './textures'
export type Step={from:number,parts:{geometry:T.BufferGeometry,material:T.Material}[]}
export type Model={name:string,size:readonly [number,number,number],steps:Step[]}
export type Spot={x:number,z:number,y?:number,turn?:number,size?:number}
type Reach={x:number,z:number,w:number,l:number}
// The rideable ground, 90 by 120 metres round the middle. In the country everybody can come close: say {x,z,w:0,l:0} of the track.
const ring:Reach={x:-45,z:-60,w:90,l:120}
const known=new Map<string,Promise<Model>>()
export function model(name:string){
 let going=known.get(name)
 // One that did not come is asked for again by the next who wants it.
 if(!going)known.set(name,going=fetched(name).catch(e=>{known.delete(name);throw e}))
 return going
}
async function fetched(name:string):Promise<Model>{
 const {scene}=await new GLTFLoader().setKTX2Loader(await pictureReader()).loadAsync('./models/'+name+'.glb'),from=scene.userData.from as Record<string,number>|undefined,steps=new Map<string,Step>()
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  let top:T.Object3D=o;while(top.parent&&top.parent!==scene)top=top.parent
  // three adds numbers to names that it has seen before.
  const step=top.name.replace(/_?\d+$/,''),known_=steps.get(step)??{from:from?.[step]??0,parts:[]};steps.set(step,known_)
  const geometry=o.geometry as T.BufferGeometry,material=o.material as T.Material;geometry.userData.placed=o.matrixWorld.clone()
  geometry.computeBoundingSphere();known_.parts.push({geometry,material})
 })
 return {name,size:scene.userData.size??[1,1,1],steps:[...steps.values()].sort((a,b)=>a.from-b.from)}
}
// How far a spot is from where somebody can ride.
export const nearest=(s:Spot,reach:Reach)=>Math.hypot(Math.max(reach.x-s.x,0,s.x-reach.x-reach.w),Math.max(reach.z-s.z,0,s.z-reach.z-reach.l))
export const stepAt=(m:Model,distance:number,size=1)=>m.steps.reduce((best,s,i)=>s.from*size<=distance?i:best,0)
export function standing(m:Model,spots:readonly Spot[],{reach=ring,shadow=true}:{reach?:Reach,shadow?:boolean}={}){
 const all=new T.Group(),sorted=m.steps.map(()=>[] as Spot[]),at=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0),where=new T.Vector3(),large=new T.Vector3();all.name='Model '+m.name
 for(const s of spots)sorted[stepAt(m,nearest(s,reach),s.size)].push(s)
 for(const [i,own] of sorted.entries())if(own.length)for(const {geometry,material} of m.steps[i].parts){
  const many=new T.InstancedMesh(geometry,material,own.length);many.name=all.name
  for(const [k,s] of own.entries()){at.compose(where.set(s.x,s.y??0,s.z),turn.setFromAxisAngle(up,s.turn??0),large.setScalar(s.size??1)).multiply(geometry.userData.placed as T.Matrix4);many.setMatrixAt(k,at)}
  // The far ones stand behind the stands, where no shadow is looked at.
  many.castShadow=shadow&&i<2;many.receiveShadow=true;many.matrixAutoUpdate=false;many.computeBoundingSphere();all.add(many)
 }
 return all
}
