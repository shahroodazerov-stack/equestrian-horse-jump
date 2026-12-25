// The box at a show, in the evening. One lamp, the door is open, and the horse
// stands across the box with its head to you. You kneel, and a hand goes down each leg. Before and
// after that it does the small thing that it does every evening.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {ease,type Loose,type Temper,type Wish} from '../loose'
import type {Horse} from '../../../content/wardrobe'
import type {Build} from '../../horse/build'
import type {Daylight} from '../../stable-set'
import type {Lens,Stage} from '../barn/stage'
import {box} from '../barn/door'
import {eye,nearness} from '../barn/eye'
import {grip,roundLeg} from '../barn/grip'
import {metered} from '../barn/key'
import {lantern} from '../barn/hour'
import {ticking,type Hand} from '../barn/input'
import {settle} from '../barn/settle'
import {doorway,indoors} from '../barn/things'
import {touch,type Hit} from '../barn/touch'
import type {Care,Find,Habit} from '../evening'
import {lyingCoat} from '../homecoming/lying-coat'
import {trodden} from '../homecoming/trodden'
import {deed,type Taking} from './deed'

const {sin,max,min,PI,floor}=Math
// Where it stands, in metres of the box: to the right of the door and behind it.
const stand={x:-.58,z:-1.70,turn:.20},feel={hold:.60,arrive:3.6,arm:1.06}
const night:Daylight={tone:[.085,.080,.090],pane:[.006,.008,.018],around:[.36,.32,.32],sun:[0,0,0],from:[0,1],lamp:.9}
export type Dusk=ReturnType<typeof dusk>
export function dusk(set:Stage,light:T.Object3D,o:{horse:{look:Horse,who:Temper,body?:Readonly<Build>},find:Find,leg:number,habit:Habit,near:0|1|2,other?:Horse,few?:boolean,felt?:(leg:number)=>void,hears?:(k:'thud'|'blow'|'sniff')=>void}){
 const b=box(set),l:Loose=set.add(o.horse.look,o.horse.who,undefined,0,o.horse.body),body=touch(l,light,l.limber),hand=grip(set.world,set.camera,l,{few:o.few,cloth:'wool'}),head=eye(3),calm=settle(4.2,10),ticks=ticking()
 // One kneels before his legs here, and a leg ends in a hoof.
 trodden(b.root)
 // One lamp hangs right over him, as in his own box at home: a black mane was blond in it, and his shoulder a white patch.
 const coat=lyingCoat(l);coat.box(true);coat.under(1.4)
 // Tonight the light is inside. One lamp over the horse, and it throws a shadow.
 doorway.value.set(0,0,0,99);indoors(l.root);set.shine(night);set.sun.visible=false
 // A grey burns out in the light that a bay needs, so the lamp and the lens know the coat.
 const meter=metered(o.horse.look.coat),lamp=lantern(),hangs=b.at(.30,2.42,-.95),spot=new T.SpotLight(new T.Color(1,.80,.58),60*meter.power,8,1.05,1,1.7)
 lamp.root.position.set(.30,2.42,-.95);b.root.add(lamp.root);lamp.burn(.7);set.hangLamp(hangs.clone().setY(2.32))
 spot.position.copy(hangs).y-=.03;spot.target.position.copy(b.at(.05,.35,-1.66));spot.castShadow=true;spot.shadow.mapSize.setScalar(o.few?512:1536);spot.shadow.camera.near=.25;spot.shadow.camera.far=6;spot.shadow.bias=-.0012;spot.shadow.normalBias=.02;spot.shadow.radius=o.few?2:4
 set.world.add(spot,spot.target);lamp.root.traverse(q=>{q.castShadow=false})
 // The lamp of the aisle behind you, weak and wide, so that legs in the shade of the belly can be seen.
 const aisle=new T.PointLight(new T.Color(1,.88,.74),5.5*Math.sqrt(meter.power),7,1.6);aisle.position.copy(b.at(.55,1.75,.55));set.world.add(aisle)
 const heading=b.heading+PI/2-stand.turn,at=b.at(stand.x,0,stand.z),root=new T.Matrix4().makeRotationY(heading).setPosition(at)
 const s={t:0,phase:'comes' as 'comes'|'legs'|'film'|'after',since:0,bent:0,goal:0,held:[0,0,0,0],press:0,led:-1,ledFor:0,side:0,low:0,grab:-1,ran:0,was:false,care:'peace' as Care,good:true,beat:9,over:-1}
 const lens:Lens={from:V(),to:V(),fov:40,open:.010,bright:1.16*meter.lens},ray=new T.Raycaster(),at_=V(),normal=V(0,0,1),spare=V(),shin=V(),tip=V(),aside=V();let now:Hit|undefined,stamp=0,pose:ReturnType<Loose['pose']>|undefined
 hand.take('hand');b.open(1.25)
 // The middle of each cannon bone, on the side that faces the lamp.
 const then=deed(set,b,l,{spot,aisle,lamp,night,meter,stand:{at,heading},other:o.other,few:o.few})
 const cannon=[0,1,2,3].map(k=>{const all=(body.samples.legs??[]).filter(p=>p.y>.24&&p.y<.44&&(p.x>0)===(k%2===1)&&(p.z>0)===(k>1)),m=V();for(const p of all)m.add(p);return m.multiplyScalar(1/max(1,all.length))})
 function view(w:number,h:number,still:boolean){
  const a=w/h,tall=clip((1.2-a)/.6),u=ease(s.bent),home=still?1:ease(s.t/2.6)
  // First you stand in the open door and have the whole head in front of you. Then
  // you kneel in the straw, and move over to the leg that the hand goes to.
  const x=s.side*mix(.46,.22,tall)
  lens.from.copy(b.at(mix(-.30,.10,tall),1.48,mix(.55,.95,tall))).lerp(b.at(mix(-.02,.0,tall)+x,mix(.86,1.0,tall),mix(-.44,.35,tall)),u);lens.to.copy(b.at(mix(.30,.34,tall),mix(1.13,.62,tall),-1.60)).lerp(b.at(mix(-.44,-.30,tall)+.7*x,mix(.42,.02,tall),-1.66),u);lens.fov=mix(mix(50,62,tall),mix(60,80,tall),u)
  // Whoever takes a leg bends down to it, no further away than his own arm is long.
  if(s.low>0){const q=ease(s.low),d=tip.subVectors(lens.from,shin).setY(0).setLength(mix(.44,.74,tall)).add(shin).setY(mix(.68,.92,tall));lens.from.lerp(d,q);lens.to.lerp(tip.copy(shin).setY(mix(.36,.34,tall)).add(aside.set(-.10,0,0).applyQuaternion(set.camera.quaternion)),q);lens.focus=undefined;lens.fov=mix(lens.fov,mix(44,64,tall),q)}
  if(home<1){lens.from.lerp(b.at(-.05,1.62,1.95),1-home);lens.to.lerp(b.at(.15,1.30,-1.4),1-home)}
    lens.focus=u<.5&&pose?lens.from.distanceTo(nose())+.12:undefined
 }
 // The letters stand in the left third, so the middle of the picture lies a little right of the middle of the screen.
 const side=(w:number,h:number,fov:number,share=.15)=>w>h?-share*Math.tan(fov*PI/360)*w/h*35:0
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
 const side_=[-1,1,-1,1]
 // The leg next to a pointer that has just missed it, for thumbs and arrow keys.
 function next(h:Hand,wide:number){let best=-1,least=.24;for(let k=0;k<4;k++)for(const y of [.24,.40,.56]){const q=body.carried(spare.copy(cannon[k]).setY(y)).applyMatrix4(root).project(set.camera),d=Math.hypot((q.x-h.x)*wide,q.y-h.y);if(d<least){least=d;best=k}}return best}
 function tick(dt:number,h:Hand,w:number,H:number,still:boolean){
  s.t+=dt;s.since+=dt;stamp++;s.beat+=dt
  if(s.phase==='comes'&&s.t>feel.arrive+1.6)begin()
  s.goal=s.phase==='legs'?1:0;s.bent=still?s.goal:clip(s.bent+Math.sign(s.goal-s.bent)*min(Math.abs(s.goal-s.bent),dt*1.25))
  // You move over to the leg that you have taken, and stay there until the next.
  if(s.phase==='film'&&then.over&&s.care==='walk')rests()
  const to_=s.phase!=='legs'?0:s.led>=0?side_[[3,2,1,0][s.led]]:s.grab>=0?side_[s.grab]:s.side;s.side=still?to_:s.side+(to_-s.side)*min(1,dt*2.6)
  const leg_=s.phase!=='legs'?-1:s.led>=0?[3,2,1,0][s.led]:s.grab
  if(leg_>=0){const at=body.carried(spare.copy(cannon[leg_]).setY(.40)).applyMatrix4(root);if(s.low<.02||still)shin.copy(at);else shin.lerp(at,min(1,dt*2.6))}
  s.low=still?+(leg_>=0):clip(s.low+(leg_>=0?dt/1.0:-dt/(s.phase==='legs'?2.6:1.2)))
  const seen_=s.phase==='film'?then.tick(dt,w,H,still):undefined;if(seen_)Object.assign(lens,then.lens,{roll:0});else{view(w,H,still);head.see(dt,lens,{...(now?{hand:at_}:{}),mind:s.press*.7,still});head.close(dt,lens,{hand:s.low>.02&&s.phase==='legs'?(now&&s.press>.05?at_:shin):undefined,by:ease(s.low),...nearness(.46,39,w/H),turns:.85,quick:1,still})}
  const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=w/H;c.filmOffset=side(w,H,c.fov,seen_?s.care==='peace'?.22:s.care==='walk'?.34:.10:mix(.15,.03,ease(s.bent)));c.lookAt(lens.to);if(lens.roll)c.rotateZ(lens.roll);c.updateProjectionMatrix();c.updateMatrixWorld()
  if(o.habit==='bang'&&s.t<1.9&&sin(s.t*7.4)<0&&sin((s.t-dt)*7.4)>=0)o.hears?.('thud')
  if(s.phase==='after'&&s.since>1.3&&s.since-dt<=1.3)o.hears?.(s.good?'blow':'thud')
  if(seen_){hand.show(false);pose=l.pose(s.t,calm(dt,seen_));then.after(dt,pose);return}
  now=undefined;let down=h.down,on=h.on
  if(s.phase==='legs'&&s.bent>.55){
   const holds=s.led<0&&h.down
   // Whoever presses takes a leg, and the hand goes down it for as long as he holds.
   if(!holds)s.grab=-1
   else if(!s.was){ray.setFromCamera(new T.Vector2(h.x,h.y),c);const q=body.hit(ray.ray,stamp);s.grab=q&&q.leg>=0&&q.rest.y<1?q.leg:next(h,w/H);s.ran=0}
   s.was=holds
   const k=s.led>=0?[3,2,1,0][s.led]:s.grab
   if(k>=0){
    const gone=s.led>=0?s.ledFor+=dt:s.ran+=dt,to=body.carried(spare.copy(cannon[k]).setY(mix(.52,.20,clip(gone/.75)))).applyMatrix4(root).clone();ray.set(lens.from,V().subVectors(to,lens.from).normalize());on=true;down=gone>.08
    now=body.hit(ray.ray,stamp)
    // A leg behind another one is felt all the same.
    if(now&&now.leg!==k)now={...now,leg:k,at:to.addScaledVector(ray.ray.direction,-.05)}
    if(s.led<0){const was=s.held[k];s.held[k]=was+dt/feel.hold;if(was<1&&s.held[k]>=1)done(k)}
    else if(s.ledFor>.85||s.held[k]>=1){s.held[k]=max(s.held[k],1);if(s.ledFor>.62){done(k);s.ledFor=0;s.led=s.led<3?s.led+1:-1}}
   }else{down=false;ray.setFromCamera(new T.Vector2(h.x,h.y),c);if(on)now=body.hit(ray.ray,stamp)}
  }else s.was=false
  const lies=!!now&&down;s.press+=((lies?1:0)-s.press)*min(1,dt*12)
  if(now){
   at_.lerp(now.at,at_.lengthSq()?min(1,dt*18):1);normal.lerp(now.normal,min(1,dt*12)).normalize()
  }
  // An arm is as long as an arm. To a hind leg on the far side a grey sleeve went right across the picture; now the hand is there when you are.
  const seen=(!!now||s.press>.05)&&s.bent>.4&&at_.distanceTo(lens.from)<feel.arm;hand.show(seen)
  if(seen)hand.lay(at_,normal,s.press,{dt,hit:now,around:roundLeg(now,s.press)});else hand.rest(dt)
  pose=l.pose(s.t,calm(dt,wish()))
 }
 const told=new Set<number>()
 function done(k:number){if(told.has(k))return;told.add(k);o.felt?.(k)}
 // Back in its box after the walk, with the lamp on and everything done.
 function rests(){s.phase='after';s.since=0;then.home()}
 function begin(){if(s.phase==='comes'){s.phase='legs';s.since=0}}
 return {
  horse:l,get state(){return s},get lens(){return lens},get last(){return now},begin,
  // The groom does it, for whoever would rather look on.
  all(){begin();if(s.led<0){s.led=0;s.ledFor=0}},
  // What was chosen, seen. `how` is what this horse thinks of it.
  after(care:Care,how:Taking){s.phase='film';s.since=0;s.care=care;s.good=how!=='minds';s.led=-1;then.begin(care,how)},
  get gone(){return s.phase==='after'?1:then.gone},get over(){return s.phase==='after'||then.over},
  // What one hears of it: at the hay before you come, and after you have gone.
  get chews(){return s.phase==='film'?s.care==='peace'&&then.state.t>2&&then.state.how==='takes':o.find==='well'&&s.phase!=='after'},skip(){then.skip()},
  step(dt:number,h:Hand,w:number,H:number,still=false){ticks(dt,h,(d,q)=>tick(d,q,w,H,still));if(pose)set.ground(l,pose)},
  // Where the cannon bone of a leg is in the picture, for the tests.
  where(k:number){body.hit(ray.ray,stamp);const q=body.carried(cannon[k]).applyMatrix4(root).project(set.camera);return [q.x,q.y] as const},
  draw(w:number,h:number,cut=false){set.draw(lens,w,h,cut)},
  dispose(){set.camera.filmOffset=0;then.dispose();coat.dispose();hand.dispose();set.world.remove(spot,spot.target,aisle);spot.dispose();aisle.dispose();lamp.dispose();set.sun.visible=true;set.remove(l);b.dispose()}
 }
}

