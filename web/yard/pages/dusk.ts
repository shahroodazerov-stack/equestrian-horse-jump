// The box at a show, in the evening. One lamp, and the horse stands across the
// box with its head to you. You kneel, and a hand goes down each leg. Before and
// after that it does the small thing that it does every evening.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {ease,type Loose,type Temper,type Wish} from '../loose'
import type {Horse} from '../../../content/wardrobe'
import type {Build} from '../../horse/build'
import type {Daylight} from '../../stable-set'
import type {Lens,Stage} from '../barn/stage'
import {box} from '../barn/door'
import {grip} from '../barn/grip'
import {lantern} from '../barn/hour'
import {ticking,type Hand} from '../barn/input'
import {settle} from '../barn/settle'
import {doorway,indoors} from '../barn/things'
import {touch,type Hit} from '../barn/touch'
import type {Care,Find,Habit} from '../evening'

const {sin,max,min,PI,floor}=Math
// Where it stands, in metres of the box: to the right of the door and behind it.
const stand={x:-.42,z:-1.62},feel={hold:.55,knee:.80,arrive:3.6}
const night:Daylight={tone:[.085,.080,.090],pane:[.006,.008,.018],around:[.36,.32,.32],sun:[0,0,0],from:[0,1],lamp:.9}
export type Dusk=ReturnType<typeof dusk>
export function dusk(set:Stage,light:T.Object3D,o:{horse:{look:Horse,who:Temper,body?:Readonly<Build>},find:Find,leg:number,habit:Habit,near:0|1|2,few?:boolean,page?:()=>number,felt?:(leg:number)=>void,hears?:(k:'thud'|'blow'|'sniff')=>void}){
 const b=box(set),l:Loose=set.add(o.horse.look,o.horse.who,undefined,0,o.horse.body),body=touch(l,light,l.limber),hand=grip(set.world),calm=settle(4.2,10),ticks=ticking()
 // Tonight the light is inside. One lamp over the horse, and it throws a shadow.
 doorway.value.set(0,0,0,99);indoors(l.root);set.shine(night);set.sun.visible=false
 const lamp=lantern(),hangs=b.at(.30,2.42,-.95),spot=new T.SpotLight(new T.Color(1,.80,.58),64,8,1.05,1,1.7)
 lamp.root.position.set(.30,2.42,-.95);b.root.add(lamp.root);lamp.burn(.7);set.hangLamp(hangs.clone().setY(2.32))
 spot.position.copy(hangs).y-=.03;spot.target.position.copy(b.at(.05,.35,-1.66));spot.castShadow=true;spot.shadow.mapSize.setScalar(o.few?512:1536);spot.shadow.camera.near=.25;spot.shadow.camera.far=6;spot.shadow.bias=-.0012;spot.shadow.normalBias=.02;spot.shadow.radius=o.few?2:4
 set.world.add(spot,spot.target);lamp.root.traverse(q=>{q.castShadow=false})
 // The lamp of the aisle behind you, weak and wide, so that legs in the shade of the belly can be seen.
 const aisle=new T.PointLight(new T.Color(1,.88,.74),5.5,7,1.6);aisle.position.copy(b.at(.55,1.75,.55));set.world.add(aisle)
 const heading=b.heading+PI/2,at=b.at(stand.x,0,stand.z),root=new T.Matrix4().makeRotationY(heading).setPosition(at)
 const s={t:0,phase:'comes' as 'comes'|'legs'|'after',since:0,bent:0,goal:0,held:[0,0,0,0],press:0,led:-1,ledFor:0,care:'peace' as Care,good:true,beat:9,over:-1}
 const lens:Lens={from:V(),to:V(),fov:40,open:.010,bright:1.3},ray=new T.Raycaster(),at_=V(),normal=V(0,0,1),elbow=V(),shoulder=V(),spare=V();let now:Hit|undefined,stamp=0,pose:ReturnType<Loose['pose']>|undefined
 hand.take('hand')
 // The middle of each cannon bone, on the side that faces the lamp.
 const cannon=[0,1,2,3].map(k=>{const all=(body.samples.legs??[]).filter(p=>p.y>.24&&p.y<.44&&(p.x>0)===(k%2===1)&&(p.z>0)===(k>1)),m=V();for(const p of all)m.add(p);return m.multiplyScalar(1/max(1,all.length))})
 function view(w:number,h:number,still:boolean){
  const a=w/h,tall=clip((1.2-a)/.6),u=ease(s.bent),home=still?1:ease(s.t/2.6)
  lens.from.copy(b.at(mix(.86,.60,tall),1.60,mix(-.06,.30,tall))).lerp(b.at(mix(.72,.40,tall),.86,mix(.16,.75,tall)),u);lens.to.copy(b.at(mix(.02,.40,tall),1.40,-1.66)).lerp(b.at(mix(-.50,-.26,tall),mix(.47,.30,tall),-1.62),u);lens.fov=mix(mix(46,58,tall),mix(50,62,tall),u)
  if(home<1){lens.from.lerp(b.at(.1,1.62,1.5),1-home);lens.to.lerp(b.at(.1,1.35,-1.2),1-home)}
  if(!still){lens.from.add(spare.set(.005*sin(s.t*.71),.005*sin(s.t*1.13+1)+.012*sin(s.t*6.4)*(1-home)*home*3,.005*sin(s.t*.57+2)))}
  lens.focus=u<.5&&pose?lens.from.distanceTo(nose())+.12:undefined
 }
 // On a wide screen the left third belongs to the page, so the picture has its middle right of it.
 const side=(w:number,h:number,fov:number)=>o.page&&w>h?-o.page()*Math.tan(fov*PI/360)*w/h*35:0
 const nose=()=>pose?V().copy(l.lips).applyMatrix4(pose.face).applyMatrix4(pose.root):b.at(.8,1.4,-1.5)
 const cam=(x:number,y:number,z:number)=>V(x,y,z).applyQuaternion(set.camera.quaternion).add(lens.from)
 // How much of its habit is on just now: when you come in, and when all is done.
 function shows(){
  const come=ease((s.t-1.1)/1.3)*(1-ease((s.t-feel.arrive-2.2)/1.2)),end=s.phase==='after'?ease((s.since-2.2)/1.6):0
  return max(come*(1-ease(s.bent*1.6)),end*(s.good||o.near>0?1:.5))
 }
 function habit(k:number):Wish{
  const t=s.t,far=[.42,.72,1][o.near],you=lens.from
  switch(o.habit){
   // Its chin on your shoulder, and then it sighs. Who does not know you yet stops at your arm.
   case 'chin':return {reach:o.near>1?cam(.30,-.13+.006*sin(t*1.1),-.16):o.near?cam(.24,-.30,-.46):cam(.10,-.22,-.80),near:k*far,doze:.55*k*(o.near>1?1:.2),lip:.2*k,level:-.25*k}
   // The left pocket. It has been there before.
   case 'pocket':return {reach:cam(-.10+.03*sin(t*2.3),-.52+.03*sin(t*3.1),o.near?-.50:-.80),near:k*far,lip:.75*k*(.6+.4*sin(t*5.2)),flare:.5*k}
   case 'sleeve':return {reach:cam(.17+.02*sin(t*1.7),-.34-.05*max(0,sin(t*2.1))*o.near,o.near?-.52:-.78),near:k*far,lip:.65*k,chew:.25*k}
   // Asleep on its feet, and the lower lip hangs. With somebody it trusts it goes on sleeping.
   case 'lip':return {doze:k*[.35,.7,.95][o.near],level:mix(0,-.85,k),lip:.5*k,open:.10*k,heed:.35*(1-k)}
   // The foot goes against the door until you are there.
   case 'bang':{const early=s.t<1.9,u=early?max(0,sin(t*7.4)):0;return {stamp:[3,u],level:early?.5:.05,reach:cam(.10,-.24,-.62),near:early?0:k*far,flare:.4*k}}
   // At the back of the box, and one ear is with you. Later it comes a step nearer.
   case 'far':return {look:o.near?you.clone():b.at(-2,1.0,-2.6),heed:mix(.55,.30+.25*o.near,k),level:-.15,pin:o.near?0:.22*k,...(o.near>1?{reach:cam(.12,-.25,-.75),near:k*.8}:{})}
  }
 }
 function wish():Wish{
  const t=s.t,you=lens.from,k=shows(),legs=s.phase==='legs'?ease(s.bent):0,after=s.phase==='after',u=after?ease(s.since/1.4):0,n=floor((t+1)/3.7),look=n%3===1?b.at(1.9,1.4,.9):n%3===2?b.at(-1.4,.6,-.4):you.clone()
  const base:Wish={place:at,heading,look,heed:.42,level:-.08,hark:[you,n%2?undefined:you],still:1}
  // What the day has left stands there to be seen, not to be read.
  const ill=after?s.good?1-u:1:1
  if(o.find==='hot'){base.level=.42*ill;base.flare=.5*ill;base.heed=.75;base.look=floor(t/1.4)%2?b.at(2.2,1.5,1.6):b.at(-2.3,1.3,-.5);const beat=t%2.6;if(beat<.5&&ill>.4)base.stamp=[1,.7*sin(PI*beat/.5)*ill]}
  if(o.find==='stiff'){base.level=-.30*ill;const beat=t%4.4;if(beat<1.8)base.stamp=[beat<.9?0:2,.32*sin(PI*((beat%.9)/.9))*ill];base.lean=.5*sin(t*.5)*ill}
  if(o.find==='leg'&&now?.leg!==o.leg)base.stamp=[o.leg,.42*ill*(.8+.2*sin(t*.6))]
  if(o.find==='well'){base.chew=t%9<5?.7:.1;base.level=-.2;base.doze=.2}
  // A hand on a warm leg, and the foot comes up and the head comes round.
  if(legs>.3&&now&&now.leg===o.leg&&o.find==='leg'&&s.press>.5){base.stamp=[o.leg,.85];base.look=you.clone();base.heed=.95;base.level=.15;base.flare=.5}
  // Content: a hind leg rests, the lids come down, it licks. Or not.
  if(after&&s.good){base.doze=.5*u;base.level=mix(base.level??0,-.35,u);base.chew=.55*u*(s.since<4?1:.2);base.lip=.3*u;base.heed=.3;base.look=you.clone()}
  if(after&&!s.good){base.heed=.6;base.look=b.at(2.4,1.3,1.8);base.pin=.25*u;base.level=.15}
  if(k<.02)return base
  const h=habit(k),out:Wish={...base,...h};out.look=h.look??(o.habit==='lip'?base.look:you.clone());out.heed=h.heed??mix(base.heed??0,.7,k);out.level=mix(base.level??0,h.level??base.level??0,k);if(o.habit!=='bang'&&k>.4)delete out.stamp;return out
 }
 function tick(dt:number,h:Hand,w:number,H:number,still:boolean){
  s.t+=dt;s.since+=dt;stamp++;s.beat+=dt
  if(s.phase==='comes'&&s.t>feel.arrive+1.6)begin()
  s.goal=s.phase==='legs'?1:0;s.bent=still?s.goal:clip(s.bent+Math.sign(s.goal-s.bent)*min(Math.abs(s.goal-s.bent),dt*1.25))
  view(w,H,still);const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=w/H;c.filmOffset=side(w,H,c.fov);c.lookAt(lens.to);c.updateProjectionMatrix();c.updateMatrixWorld()
  if(o.habit==='bang'&&s.t<1.9&&sin(s.t*7.4)<0&&sin((s.t-dt)*7.4)>=0)o.hears?.('thud')
  if(s.phase==='after'&&s.since>1.3&&s.since-dt<=1.3)o.hears?.(s.good?'blow':'thud')
  now=undefined;let down=h.down,on=h.on
  if(s.phase==='legs'&&s.bent>.55){
   if(s.led>=0){
    // Somebody who has done it a thousand times: two legs on this side, two behind them.
    const k=[3,2,1,0][s.led],p=spare.copy(cannon[k]).setY(mix(.52,.20,clip(s.ledFor/.75)));s.ledFor+=dt;const to=body.carried(p).applyMatrix4(root);ray.set(lens.from,to.sub(lens.from).normalize());on=true;down=s.ledFor>.08
    now=body.hit(ray.ray,stamp);if(now&&now.leg!==k)now={...now,leg:k}
    if(s.ledFor>.85||s.held[k]>=1){s.held[k]=max(s.held[k],1);if(s.ledFor>.62){done(k);s.ledFor=0;s.led=s.led<3?s.led+1:-1}}
   }else{ray.setFromCamera(new T.Vector2(h.x,h.y),c);if(on)now=body.hit(ray.ray,stamp)}
  }
  const lies=!!now&&down;s.press+=((lies?1:0)-s.press)*min(1,dt*12)
  if(now){
   at_.lerp(now.at,at_.lengthSq()?min(1,dt*18):1);normal.lerp(now.normal,min(1,dt*12)).normalize()
   if(lies&&s.led<0&&now.leg>=0&&now.rest.y<feel.knee){const k=now.leg,was=s.held[k];s.held[k]=was+dt/feel.hold;if(was<1&&s.held[k]>=1)done(k)}
  }
  const seen=(!!now||s.press>.05)&&s.bent>.4;hand.show(seen)
  if(seen){shoulder.set(.44,-.60,-.36).applyQuaternion(c.quaternion).add(lens.from);elbow.set(.13,-.26,.20).applyQuaternion(c.quaternion).add(at_).lerp(shoulder,.14);hand.lay(at_,normal,elbow,shoulder,s.press,.08)}
  pose=l.pose(s.t,calm(dt,wish()))
 }
 const told=new Set<number>()
 function done(k:number){if(told.has(k))return;told.add(k);o.felt?.(k)}
 function begin(){if(s.phase==='comes'){s.phase='legs';s.since=0}}
 return {
  horse:l,get state(){return s},get lens(){return lens},get last(){return now},begin,
  // The groom does it, for whoever would rather look on.
  all(){begin();if(s.led<0){s.led=0;s.ledFor=0}},
  after(care:Care,good:boolean){s.phase='after';s.since=0;s.care=care;s.good=good;s.led=-1},
  step(dt:number,h:Hand,w:number,H:number,still=false){ticks(dt,h,(d,q)=>tick(d,q,w,H,still));if(pose)set.ground(l,pose)},
  // Where the cannon bone of a leg is in the picture, for the tests.
  where(k:number){body.hit(ray.ray,stamp);const q=body.carried(cannon[k]).applyMatrix4(root).project(set.camera);return [q.x,q.y] as const},
  draw(w:number,h:number,cut=false){set.draw(lens,w,h,cut)},
  dispose(){set.camera.filmOffset=0;hand.dispose();set.world.remove(spot,spot.target,aisle);spot.dispose();aisle.dispose();lamp.dispose();set.sun.visible=true;set.remove(l);b.dispose()}
 }
}

