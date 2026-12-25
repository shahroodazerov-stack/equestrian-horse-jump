// The picture before the bell: one long lens at the side of the ring. He trots out of what
// the place is known for, halts, and while he takes one hand off the reins and bows his
// head the operator goes in on the rider. One take, no cut in it.
import {PerspectiveCamera} from 'three'
import type {Course} from '../../../content/courses'
import {app} from '../../app/state'
import {ownBody} from '../../ride/core'
import {carriage} from '../../view/tv'
import {panning} from '../pan'
import {through} from '../replay/film'
import type {RideEvent} from '../../sim'
import type {Run} from '../../run'
import {Arrive} from './arrive'
import type {Mark} from './mark'
const {hypot,atan,min,max,sin,cos,PI}=Math
// Metres from the lower to the upper edge of the picture where he halts, first with the
// whole pair in it, then with the rider and the head of his horse. `sure` is how long the
// operator needs from the one to the other, in seconds.
const wide=3.9,near=2.35,sure=2.1
const ease=(t:number)=>{t=min(1,max(0,t));return t*t*t*(t*(6*t-15)+10)}
export class Greet{
 private readonly way:Arrive
 private readonly eye=new PerspectiveCamera(16,1,.3,1800)
 private readonly pan=[carriage(),carriage()]
 private readonly runs=panning()
 private carry=0
 // Seconds since the first picture.
 time=0
 private since=-1
 // How far the lens has gone in on the man on the horse, from 0 to 1.
 near=0
 constructor(course:Course,horse:number,version:number,readonly mark:Mark,mount?:Run['rec']['mount']){this.way=new Arrive(course,horse,version,mark,mount)}
 get run(){return this.way.run}
 get salute(){return this.way.salute}
 get stands(){return this.way.stands}
 get over(){return this.way.greeted}
 // About how long the take is, in seconds.
 get lasts(){return this.run.version>=ownBody?8.3:6.9}
 // One picture. `heard` gets the hooves, and `skip` ticks more go by for a test.
 frame(dt:number,heard:(e:RideEvent,s:Float32Array)=>void,skip=0){
  const {way,mark:{lens}}=this,step=min(dt,.1);this.carry+=step*120+skip
  for(;this.carry>=1;this.carry--)way.tick(e=>heard(e,way.sample(1)))
  const s=way.sample(this.carry),cut=!this.time;this.time+=step+skip/120
  if(way.stands&&this.since<0)this.since=this.time
  // While he bows, the picture goes to the man on the horse and stays there.
  const k=this.since<0?0:ease((this.time-this.since-.15)/sure),lead=.25+.35*k;this.near=k
  const x=this.pan[0].to(s[1]+lead*sin(s[3]),step+skip/120,3.2,cut),z=this.pan[1].to(-s[2]-lead*cos(s[3]),step+skip/120,3.2,cut)
  const away=hypot(x-lens[0],z-lens[2]),rest=hypot(this.mark.at[0]-lens[0],this.mark.at[1]+lens[2]),slim=innerWidth<innerHeight?1.12:1
  const tall=(wide+(near-wide)*k)*slim,to:[number,number,number]=[x,1.42+.58*k,z]
  through(this.eye,{at:lens,to,fov:2*atan(tall/2/rest)*180/PI,open:.02},0)
  app.view.lend(this.eye,{focus:hypot(away,to[1]-lens[1]),aperture:app.cfg.reduced?0:.03*Number(app.cfg.depth),...this.runs(this.eye,s,cut)})
  return s
 }
}
