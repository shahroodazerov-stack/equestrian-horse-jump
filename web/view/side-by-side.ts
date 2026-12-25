// Two riders at once, each with half of the screen. There is one ring with both pairs in it, and
// it is looked at twice: every half has a camera of its own that follows its rider, and develops
// its own picture. So each sees the other one ride beside them, live.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {broadcast,subject,type Shot} from '../broadcast'
import {relief} from '../budget'
import {pupil} from '../lens'
import {economy} from '../lite'
import type {pair} from '../pair'
import type {Rails} from '../rail-motion'
import type {Run} from '../run'
import type {surfaceView} from '../surface-view'
import type {venueInParts} from '../venue'
import {cameraman,type Optics} from './cameras'
import type {Preset} from './presets'
import {shutter} from './shutter'
import type {Parts} from './parts'
type Pair=ReturnType<typeof pair>
type Land=ReturnType<typeof venueInParts> extends Parts<infer Q>?Q:never
// What one half shows: the ride, and its state between two ticks.
export type Half={run:Run,s:Float32Array,line:boolean,cam:number}
export type Place={r:T.WebGLRenderer,scene:T.Scene,land:Land,first:Pair,tier:Preset,rich:boolean,light:boolean,software:boolean,low:boolean,optics:Optics,surface:ReturnType<typeof surfaceView>,canvas:HTMLCanvasElement,sight?:{arrange:(eye:T.PerspectiveCamera)=>void},sync:(tick:number)=>void,wide:()=>number}
// Fences stand in the ring in the order of the lanes. This is where those of the second begin.
const states=64
export function sideBySide(at:Place,second:Pair,dist:()=>number,fov:()=>number){
 const {r,scene,land,first,optics,canvas}=at,pairs=[first,second] as const
 subject(second.root)
 const sides=pairs.map(()=>{
  const camera=new T.PerspectiveCamera(46,1,.04,1800)
  return {camera,crew:cameraman(camera,()=>optics),sweep:shutter(),picture:broadcast(r,at.rich,at.light,!(at.software&&at.light),at.tier.passes),warm:false}
 })
 const seen=[new Float32Array(0),new Float32Array(0)]
 // The poles of both lanes, for whoever asks by the number of a fence in the ring.
 const poles=(rides:readonly Half[]):Rails=>{
  const n=rides[0].run.course.g.length,of=(i:number)=>i<n?[rides[0].run,i] as const:[rides[1].run,i-n] as const
  return {at:(i:number,k:number,_:number)=>{const [q,j]=of(i);return q.rails.at(j,k,q.s[0])},wing:(i:number,k:number,_:number)=>{const [q,j]=of(i);return q.rails.wing(j,k,q.s[0])},get history(){return rides[0].run.rails.history||rides[1].run.rails.history}} as unknown as Rails
 }
 function draw(rides:readonly [Half,Half],dt:number){
  const rails=poles(rides),width=canvas.width>>1,height=canvas.height,lines=height/at.wide()
  rides.forEach(({run,s},i)=>pairs[i].pose(s,s[0]/120,0,run.sinceTouchdown(s),false,run.prepared,run.leanAt(s),run.lookAt(s),run.rec.version,run.shoesAt(s)))
  rides.forEach(({run,s,line,cam},i)=>{
   const side=sides[i],{camera}=side,course:Course=run.course,comfort=false
   camera.aspect=width/height
   // Everything in the ring reads one state: the horse of this half, and the fences of both.
   const q=seen[i].length===s.length?seen[i]:seen[i]=new Float32Array(s.length),n=rides[0].run.course.g.length
   q.set(s);rides.forEach((h,k)=>{for(let j=0;j<h.run.course.g.length;j++)q[states+k*n+j]=h.s[states+j]})
   land.update(q,cam,run.sinceTouchdown(s),run.shoesAt(s),rails)
   at.sync(s[0]);land.guide?.(line?run.path:undefined,run.j)
   const {pos,target,cut,x,z,lens,rest,fov:angle}=side.crew.frame(course,pairs[i],{s,dt,time:s[0]/120,cam,comfort,dist:dist(),fov:fov(),bottomInset:0,touchdown:run.sinceTouchdown(s),hindLens:false,turn:run.leanAt(s),look:run.lookAt(s),rails:run.rails})
   camera.near=.04;camera.fov=angle;camera.position.copy(pos);camera.lookAt(target);if(lens.roll)camera.rotateZ(lens.roll)
   camera.updateProjectionMatrix();camera.updateMatrix();camera.updateMatrixWorld()
   land.blades?.update(s,camera.position);land.beds.select(camera,lines*at.tier.plants);land.selectSockets(camera,lines);at.sight?.arrange(camera)
   land.distant?.render(r,[first.root,second.root],x,z)
   const shot:Shot={focus:pos.distanceTo(target),aperture:pupil(cam)*optics.depth,...side.sweep(camera,cam,s,!!course.night,cut,optics.blur*(1-rest)),pair:pairs[i].root,second:pairs[1-i].root,cut,dt:optics.still?0:dt,part:Math.max(.5,relief.part/at.wide())}
   at.surface.begin(scene,camera,at.light,false)
   economy(at.low||2000*shot.focus/(lines*camera.projectionMatrix.elements[5])>at.tier.brief)
   // The last pass goes to the screen, and only to this half of it.
   r.setViewport(i*(canvas.width-width),0,width,height);r.setScissor(i*(canvas.width-width),0,width,height);r.setScissorTest(true)
   try{side.picture(scene,camera,shot,{width,height});if(!side.warm&&!at.software){side.warm=true;side.picture.warm()}}
   finally{r.setScissorTest(false);r.setViewport(0,0,canvas.width,height);economy(false);at.surface.end()}
  })
 }
 return {draw,cameras:sides.map(q=>q.camera),reset(){for(const q of sides)q.crew.reset()},jolt:(i:number,much:number)=>sides[i].crew.jolt(much),dispose(){for(const q of sides)q.picture.dispose()}}
}
