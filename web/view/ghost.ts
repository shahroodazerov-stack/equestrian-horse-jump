// The player's best ride, drawn as a pale pair beside the live one.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {thrifty} from '../lite'
import {clip,withDetail} from '../mesh'
import {pair} from '../pair'
export function ghost(){
 let comparison:ReturnType<typeof pair>|undefined
 const ghostInk=new T.MeshBasicMaterial({color:0x87f7fc,transparent:true,opacity:.27,depthWrite:false})
 // A single, depth-tested material keeps the ghost visually distinct. Fade
 // it at overlap so the player and the flags stay legible during a jump.
 function show(sc:T.Scene,model:T.Object3D,course:Course,s?:Float32Array,player?:Float32Array,turn?:number){
  if(!s||!player||course.mode!==2){
   if(comparison)comparison.root.visible=false
   return
  }
  const gap=Math.hypot(s[1]-player[1],s[2]-player[2])
  if(!comparison)prepare(sc,model,course)
  const actor=comparison!
  actor.root.visible=gap>2.3&&gap<75
  if(!actor.root.visible)return
  ghostInk.opacity=.23*clip((gap-2.3)/2.2)*clip((75-gap)/25)
  actor.pose(s,s[0]/120,0,Infinity,false,1,turn)
 }
 function prepare(sc:T.Scene,model:T.Object3D,course:Course){
  if(comparison)return
  comparison=withDetail(true,()=>pair(model,0,2,true,course))
  comparison.root.visible=false;thrifty(comparison.root)
  comparison.root.traverse(o=>{
   if(o instanceof T.Mesh){o.material=ghostInk;o.castShadow=o.receiveShadow=false}
  })
  sc.add(comparison.root)
 }
 return {show,prepare,get root(){return comparison?.root},hide(){if(comparison)comparison.root.visible=false},gone(){comparison=undefined}}
}
