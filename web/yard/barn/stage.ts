// The barn of the first page, lent to the yard: its light, its walls and its
// camera, with a horse at liberty in place of the pair.
import * as T from 'three'
import {stableSet} from '../../stable-set'
import {thrifty,economy} from '../../lite'
import {withDetail} from '../../mesh'
import {subject} from '../../broadcast'
import {loose,type Build,type Loose,type Temper,type Wish} from '../loose'
import type {Horse} from '../../../content/wardrobe'
import type {Build as Frame} from '../../horse/build'

export type Models={full:T.Object3D,light?:T.Object3D}
// `bright` opens the lens for a dark corner, as a photographer would. `focus`
// is how far away it is sharp, if that is not the middle of the picture.
// `roll` is how far the head is tipped to one side, in radians.
export type Lens={from:T.Vector3,to:T.Vector3,fov:number,open:number,bright?:number,focus?:number,roll?:number}
export type Stage=Awaited<ReturnType<typeof stage>>
export async function stage(r:T.WebGLRenderer,models:Models,still:Float32Array,quality:{low:boolean,rich:boolean,software:boolean}){
 const {low}=quality,barn=await stableSet(r,models,still,quality),{world,camera}=barn,horses:Loose[]=[],gone:Loose[]=[],far:Loose[]=[]
 const target=new T.Vector3()
 return {
  r,world,camera,low,horses,shine:barn.shine,hangLamp:barn.hangLamp,hush:barn.hush,light:models.light,sun:barn.sun,way:barn.way,out:barn.out,heading:-barn.heading,
  // A second horse shares the maps of the first and nothing else.
  add(look:Horse,who:Temper,build?:Build,shape=0,body?:Readonly<Frame>){
   const h=withDetail(low,()=>loose(low&&models.light?models.light:models.full,{look,who,low,build,shape,body}))
   thrifty(h.root);subject(h.root);world.add(h.root);horses.push(h);return h
  },
  // One of the others in the yard. Seen from far away, so it is made of less.
  beside(look:Horse,who:Temper,body?:Readonly<Frame>){
   const h=withDetail(true,()=>loose(models.light??models.full,{look,who,low:true,body}))
   thrifty(h.root);subject(h.root);h.root.visible=false;world.add(h.root);far.push(h);return h
  },
  // Off it goes. What it wore is let go only after the next picture, so that no
  // shader is thrown away that the next horse is about to use.
  remove(h:Loose){world.remove(h.root);for(const list of [horses,far]){const i=list.indexOf(h);if(i>=0)list.splice(i,1)}gone.push(h)},
  // A pair with its rider that somebody has built for a film in here.
  release:barn.release,
  sleep:barn.sleep,wake:barn.wake,
  // Compile everything before it is shown.
  ready:()=>barn.ready(),
  // Four feet and a belly take the light of the windows off the floor.
  ground(h:Loose,c:ReturnType<Loose['pose']>){
   // A foal is smaller, and so is the shade it makes.
   const e=c.root.elements,k=Math.hypot(e[0],e[2]);barn.stood.underAt.value.set(e[12],e[14],e[0]/k,-e[2]/k)
   h.feet.forEach((f,i)=>{const m=f.matrix.elements;barn.stood.feetAt.value[i].set(m[12]*k,m[14]*k,Math.exp(-Math.max(0,m[13])*22))})
  },
  // Nobody stands there.
  bare(){barn.stood.underAt.value.set(99,99,1,0);for(const f of barn.stood.feetAt.value)f.z=0},
  draw(lens:Lens,width:number,height:number,cut=false){
   camera.position.copy(lens.from);camera.fov=lens.fov;camera.aspect=width/height;camera.clearViewOffset();camera.lookAt(target.copy(lens.to));if(lens.roll)camera.rotateZ(lens.roll)
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   const was=economy(low)
   try{barn.picture(world,camera,{focus:lens.focus??lens.from.distanceTo(lens.to),aperture:lens.open,exposure:lens.bright??1,pair:horses[0]?.root,...(cut?{cut:true}:{})})}
   finally{economy(was)}
   for(const h of gone.splice(0))h.dispose()
  },
  dispose(){for(const h of [...horses.splice(0),...far.splice(0),...gone.splice(0)]){world.remove(h.root);h.dispose()}barn.dispose()}
 }
}
export type {Wish}
