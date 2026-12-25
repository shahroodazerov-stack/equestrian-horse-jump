// The last one has crossed the line, and the class is decided. The lens leaves him and is on
// the one who has waited: you, on horseback in the mouth of the lane, with the hall behind and
// your groom at your knee. For a moment neither of you knows it yet, and then one sees in two
// faces what the board says. After that the lens goes in on yours.
import {PerspectiveCamera,Vector3,type Object3D} from 'three'
import type {Course} from '../../../content/courses'
import {app} from '../../app/state'
import {low} from '../../app/apply'
import {entryOf} from '../../arena/entry'
import {bell} from '../../horse/reactions'
import {natureOf} from '../../faces/close-up'
import {clip} from '../../mesh'
import {blank,type Face} from '../../people/ride-face'
import {coreOf} from '../../riding-core'
import {bare,standing} from '../honour/march'
import {postOf} from '../opening/post'
import {through} from '../replay/film'
import {between} from '../ground'
import {Soft} from '../soft'
import {Groom,comes} from './groom'
import type {At} from '../replay/stock'
const {sin,cos,hypot,atan,max,PI}=Math
// Seconds, and how many of them pass until it has arrived.
export const stays=4.2,knows=.75
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// `won` when nobody has passed you. The eyes are on the board first, and the breath is held.
export function verdictFace(t:number,won:boolean,name:string):Face{
 const f=blank(),n=natureOf(name),lead=n.left?1:.8,other=n.left?.8:1,own=t-knows,tense=1-smooth((own+.05)/.3),out=bell(own-.05,.16,.22,.6)
 f.browDownL+=.30*tense*lead;f.browDownR+=.30*tense*other;f.press+=.34*tense;f.cheekL+=.14*tense;f.cheekR+=.14*tense
 f.raise+=.12*tense;f.gaze+=.16*tense*(n.left?-1:1);f.nod+=.04*tense
 // The breath that was held goes out in both cases, and only then the two faces part.
 f.jaw+=.13*out;f.blow+=.34*out;f.browIn+=.16*out
 if(won){
  // The eyes shut for a moment. Then it is all over the face, and it stays there.
  const eyes=smooth((own-.12)/.4),mouth=smooth((own-.38)/.7)*n.much,up=bell(own,.14,.3,.8)
  f.close=max(f.close,bell(own-.10,.12,.24,.22));f.cheekL+=.66*eyes*lead;f.cheekR+=.66*eyes*other;f.smileL+=.64*mouth*lead;f.smileR+=.64*mouth*other;f.grin+=.92*max(0,mouth-.25)/.75
  f.browOut+=.24*up;f.nod-=.07*bell(own-.1,.18,.3,.6);f.jaw+=.03*mouth
 }else{
  // A look down at the neck of the horse, the lips together, and a nod: that is how it is.
  const down=bell(own-.30,.45,1.0,.8),lips=smooth((own-.5)/.5)
  f.raise-=.40*down;f.close+=.24*down;f.nod-=.15*down;f.press+=.34*lips;f.browIn+=.24*smooth(own/.6);f.down+=.12*lips;f.smileL+=.12*lips*(n.left?1:0);f.smileR+=.12*lips*(n.left?0:1)
 }
 // Nobody looks at a board for four seconds without a blink.
 if(t>.3&&t<.54)f.close=max(f.close,sin(PI*(t-.3)/.24)**.7)
 f.blinks=t>2.6
 return f
}
// Metres from the eyes to the lens, how far round it stands from the nose, and half the height
// of the picture where the face is: a little wider than the face of the rival, and it comes closer.
const alone={away:1.62,round:30*PI/180,half:.27}
// With the groom: the same for the first picture, which holds both of them, and how far below your
// eyes its middle is. The lens stands as far round as the first of these with nobody before the two.
// It begins to go in when both have known it for a while.
const both={away:4.3,round:[24,14,34,4,44].map(q=>q*PI/180),half:.95,below:.66},goes=2.0,takes=1.9,ends={away:3.3,half:.44,below:.13}
// The two notice each other: seconds after the news from which and until which you look down at him,
// how far round and how far down.
const glance={from:1.35,to:3.1,head:.62,nod:.20}
// The lamp stands on the other side of his nose and above it, so that the face keeps its shape.
const lamp={much:3.2,round:.2,high:.45}
export class Verdict{
 time=0
 private readonly s:Float32Array
 private readonly eye=new PerspectiveCamera(16,1,.05,1800)
 private readonly face=new Vector3()
 private readonly soft=new Soft(app.view.scene)
 // 1 when the middle of the lane is to the right of the horse, -1 when it is to the left: the lens stands
 // there and so does the groom, because on the other side there is a wall.
 private readonly side:number
 private readonly groom?:Groom
 private round=alone.round
 constructor(c:Course,private readonly won:boolean,private readonly name:string,private readonly version:number){
  const at=postOf(c)??[0,-50] as [number,number]
  this.s=standing(coreOf(version),bare(c),0,version,{at,yaw:PI});this.side=at[0]<entryOf(c)?-1:1;app.view.reset()
  if(!comes())return
  this.groom=new Groom(app.view.scene,this.side,won,knows,low())
  const [x,v]=at,free=both.round.map(round=>{const a=PI+this.side*round;return between(c,[x+sin(a)*both.away,0,-v-cos(a)*both.away],[x,0,-v],both.half*1.78)})
  this.round=both.round[free.indexOf(Math.min(...free))]
 }
 // Draws the picture. False when it is over.
 draw(dt:number):boolean{
  const {s,eye,face:f,side,groom}=this,{actor}=app.view,t=this.time+=dt,own=t-knows,back=smooth(own/.5),board=side*(1-back)*.3,at_=groom?smooth((own-glance.from)/.5)*(1-smooth((own-glance.to)/.6)):0;s[0]+=dt*120
  const mien=verdictFace(t,this.won,this.name);mien.nod-=glance.nod*at_;actor.root.userData.mien=mien;(actor.face as Object3D).getWorldPosition(f)
  // The first picture is drawn before he sits there.
  if(this.time===dt||hypot(f.x-s[1],f.z+s[2])>3)f.set(s[1],2.55,-s[2])
  const near=app.cfg.reduced?0:smooth((own-goes)/takes),slim=innerWidth<innerHeight?1.5:1,go=(a:number,b:number)=>a+(b-a)*near
  const [round,d,tall,under]=groom?[this.round,go(both.away,ends.away),go(both.half,ends.half),go(both.below,ends.below)]:[alone.round,alone.away-.2*smooth(t/stays),alone.half,.03]
  const a=s[3]+side*round,at:At=[f.x+sin(a)*d,f.y-.04-(groom?.16*(1-near):0),f.z-cos(a)*d],to:At=[f.x-side*cos(a)*.07,f.y-under,f.z-side*sin(a)*.07]
  const b=s[3]-side*lamp.round,n=hypot(1,lamp.high);this.soft.from(sin(b)/n,lamp.high/n,-cos(b)/n,lamp.much)
  through(eye,{at,to,fov:2*atan(tall*slim/d)*180/PI,open:.02},0)
  groom?.pose(t,{x:s[1],z:-s[2],turn:PI/2-s[3]},at,f.y)
  app.view.lend(eye,{focus:hypot(at[0]-f.x,at[1]-f.y,at[2]-f.z)-.06,aperture:(groom?.006:.02)*Number(app.cfg.depth),travel:undefined})
  app.view.draw(s,dt,s[0]/120,5,true,app.cfg.dist,app.cfg.fov,0,0,Infinity,false,false,1,0,{head:board,eye:board,...(groom?{rider:{head:side*glance.head*at_,chest:side*.12*at_,hips:0}}:{})},this.version)
  return t<(groom?knows+goes+takes+.7:stays)
 }
 drop(){this.soft.off();this.groom?.drop();delete app.view.actor.root.userData.mien}
}
