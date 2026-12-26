// The jump-off begins with whoever leads it. They wait in the mouth of the lane with the hall
// behind them, and the long lens has the face: three seconds, a name and a time. Then you
// come down the lane, and they stand there as you go by.
import {PerspectiveCamera,Vector3,type Data3DTexture,type Object3D} from 'three'
import type {Course} from '../../../content/courses'
import {closeUp} from '../../faces/close-up'
import {contactShadows} from '../../venue/shade'
import {coreOf} from '../../riding-core'
import {teamFlag} from '../../app/format'
import {app} from '../../app/state'
import {rider as named,seconds} from '../../interface/names'
import {el} from '../../ui'
import {fetching,fine,friend,type Friend} from '../honour/company'
import {bare,standing} from '../honour/march'
import {through} from '../replay/film'
import type {Face} from '../../people/ride-face'
import type {Soft} from '../soft'
import type {At} from '../replay/stock'
import type {Leader} from './leader'
import {postOf} from './post'
const {sin,cos,atan2,hypot,min,PI}=Math
export const lasts=3
// Metres from the eyes to the lens, how far round it stands from the nose, how far below the
// eyes, and half the height of the picture where the face is.
const away=1.42,round=33*PI/180,under=.03,half=.21
const placed=(q:Leader)=>({place:1,name:q.name,team:q.team,horse:q.horse})
export const waits=(c:Course)=>!!c.circuit
// The body may have to come over the network first. Asked for early, it is there in time.
export const invite=(q:Leader|undefined)=>!!q&&fetching(placed(q),app.course.entry?.rider)
export class RivalShot{
 time=0
 private readonly friend:Friend
 private readonly s:Float32Array
 private readonly shade?:(s:Float32Array)=>void
 private readonly marks:Object3D[]
 private readonly eye=new PerspectiveCamera(16,1,.05,1800)
 private readonly face=new Vector3()
 // `mien` is what goes on in the face, instead of the breath and the look at whoever comes.
 constructor(c:Course,readonly leader:Leader,own:string,version:number,private readonly mien?:(t:number)=>Face){
  const view=app.view,models=view.models(),who=placed(leader)
  this.friend=friend(view.scene,models.light??models.full,c,who,[own],view.land.indirect as Data3DTexture|undefined,true,fine(view.actor))
  const from=view.scene.children.length;this.shade=contactShadows(view.scene,c,c.mode!==2,!!view.land.court);this.marks=view.scene.children.slice(from)
  this.s=standing(coreOf(version),bare(c),0,version,{at:postOf(c)!,yaw:PI})
 }
 // Somebody who sits still breathes, and looks at whoever comes.
 private pose(dt:number,to?:readonly number[]){
  const {s,friend:{actor}}=this;this.time+=dt;s[0]+=dt*120
  // Before you come the lens has the face alone: a breath, and then the look comes up.
  actor.root.userData.mien=to?undefined:this.mien?.(this.time)??closeUp(this.time,this.leader.name)
  const off=to?atan2(to[0]-s[1],to[1]-s[2])-s[3]:0,turn=to?Math.max(-1,Math.min(1,atan2(sin(off),cos(off))))*.5:0
  actor.pose(s,s[0]/120,0,Infinity,false,1,0,{head:turn,eye:turn*.5},app.run.rec.version);this.shade?.(s);actor.root.updateMatrixWorld(true)
 }
 // The picture of the face. The state of the horse comes back, so that light and shadow are there.
 // `tall` is half the height of the picture there, in metres.
 close(dt:number,soft?:Soft,tall=half):Float32Array{
  this.pose(dt);const t=min(1.4,this.time/lasts),s=this.s,face=this.friend.actor.face as Object3D
  face.getWorldPosition(this.face)
  const f=this.face,a=s[3]-round+.05*t,d=away-.10*t,slim=innerWidth<innerHeight?1.5:1
  const at:At=[f.x+sin(a)*d,f.y-under,f.z-cos(a)*d]
  // The face stands a little beside the middle, and looks into the room that is left.
  const r=[cos(a),sin(a)],to:At=[f.x+r[0]*.06,f.y-.015,f.z+r[1]*.06]
  soft?.beside(at,[f.x,f.y,f.z],2.6,-.75)
  through(this.eye,{at,to,fov:2*Math.atan(tall*slim/d)*180/PI,open:.02},0)
  app.view.lend(this.eye,{focus:hypot(at[0]-f.x,at[1]-f.y,at[2]-f.z)-.06,aperture:.02*Number(app.cfg.depth),travel:undefined})
  return s
 }
 // They are still there while you go by.
 stand(dt:number,you:Float32Array){this.pose(dt,[you[1],you[2]])}
 plate(on:boolean){
  document.getElementById('leads')?.remove();if(!on)return
  const q=this.leader;el('hud').insertAdjacentHTML('beforeend',`<div id="leads" role="status">${teamFlag(q.team)}<b>${named(q.name)}</b><span>${q.faults?q.faults+" / ":""}${seconds(q.time)}</span>${q.word?`<q>${q.word}</q>`:''}</div>`)
 }
 drop(){this.plate(false);this.friend.drop();for(const m of this.marks as (Object3D&{geometry?:{dispose():void},material?:{dispose():void}})[]){app.view.scene.remove(m);m.geometry?.dispose();m.material?.dispose()}}
}
