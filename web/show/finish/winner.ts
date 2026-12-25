// A rail of the last one has decided the class, and it is neither his nor yours. The lens is back
// where the jump-off began: on whoever has led it since then, in the mouth of the lane. Then one
// sees it arrive in that face. The same few seconds as in verdict.ts, with another pair.
// After your own round it is the same picture, also of a leader whom you have passed: at-gate.ts.
import type {Course} from '../../../content/courses'
import {app} from '../../app/state'
import type {Leader} from '../opening/leader'
import {RivalShot} from '../opening/rival'
import {Soft} from '../soft'
import type {Face} from '../../people/ride-face'
import {verdictFace} from './news'
import {stays} from './verdict'
// Half the height of the picture in metres, first and at the end: the shoulders are in it, and
// the ears of the horse, and it comes closer while it dawns.
const wide=.34,near=.25
export class Winner{
 private readonly shot:RivalShot
 private readonly soft=new Soft(app.view.scene)
 constructor(c:Course,readonly leader:Leader,own:string,private readonly version:number,mien=(t:number):Face=>verdictFace(t,true,leader.name)){
  this.shot=new RivalShot(c,leader,own,version,mien);app.view.reset()
 }
 get time(){return this.shot.time}
 // Draws the picture. False when it is over.
 draw(dt:number):boolean{
  app.view.actor.root.visible=false
  const k=Math.min(1,this.time/stays),s=this.shot.close(dt,this.soft,wide+(near-wide)*k*k*(3-2*k))
  app.view.draw(s,dt,s[0]/120,5,true,app.cfg.dist,app.cfg.fov,0,0,Infinity,false,false,1,0,{head:0,eye:0},this.version)
  return this.time<stays
 }
 drop(){this.soft.off();this.shot.drop();app.view.actor.root.visible=true}
}
