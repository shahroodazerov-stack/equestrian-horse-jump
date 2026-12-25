// The picture before the bell: one long lens at the side of the ring. He trots out of what
// the place is known for, and at first the picture has all of it, high over the two of them.
// It comes down to the pair while he comes nearer, he halts, and while he takes one hand off
// the reins and bows his head the operator goes in on the rider. One take, no cut in it.
import {PerspectiveCamera} from 'three'
import type {Course} from '../../../content/courses'
import {app} from '../../app/state'
import {ownBody} from '../../ride/core'
import {carriage} from '../../view/tv'
import {panning} from '../pan'
import {through} from '../replay/film'
import {onWall} from '../wall'
import type {RideEvent} from '../../sim'
import type {Run} from '../../run'
import {Arrive} from './arrive'
import type {Mark} from './mark'
const {hypot,abs,atan,atan2,min,max,sin,cos,PI}=Math
// Metres from the lower to the upper edge of the picture where he halts, first with the
// whole pair in it, then with the rider and the head of his horse. `sure` is how long the
// operator needs from the one to the other, in seconds.
const wide=3.9,near=2.35,sure=2.1
// The first picture: so much of the slope below the lens, and air over the roof. It stays for so many
// seconds and takes so long to come down.
const below=.125,air=.025,stays=1.5,comes=3.4
// He trots in from the side, so the first picture lies between him and what the place is known
// for. He goes no farther to the left than beside his name, in shares of half the picture, and
// where the two are too far apart the lens opens by a quarter at most.
const beside=.12,yonder=.5,whole=.62
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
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
  const {crown,sight}=this.mark,first=crown?1-ease((this.time-stays)/comes):0,high=(crown??0)+air
  let tall=mix(wide+(near-wide)*k,max(wide,(high+below)*rest),first)*slim;const to:[number,number,number]=[x,mix(1.42+.58*k,max(1.42,lens[1]+(high-below)/2*away),first),z]
  if(sight&&first){
   const him=atan2(x-lens[0],lens[2]-z),over=(atan2(sight[0]-lens[0],lens[2]-sight[2])-him+3*PI)%(2*PI)-PI,most=over>0?beside:yonder
   let half=atan(tall/2/rest*innerWidth/innerHeight);const more=1+(min(1.25,max(1,abs(over)/half/(most+whole)))-1)*first
   tall*=more;half*=more
   const a=him+min(beside*half,max(-yonder*half,over/2))*first;to[0]=lens[0]+away*sin(a);to[2]=lens[2]-away*cos(a)
  }
  through(this.eye,{at:lens,to,fov:2*atan(tall/2/rest)*180/PI,open:.02},0)
  // The big screen takes the face as soon as the lens is close to it.
  if(k>.6)onWall(this.eye)
  app.view.lend(this.eye,{focus:hypot(away,to[1]-lens[1]),aperture:app.cfg.reduced?0:(.03-.022*first)*Number(app.cfg.depth),...this.runs(this.eye,s,cut)})
  return s
 }
}
