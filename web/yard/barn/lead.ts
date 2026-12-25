// Leading out. Undo the box, rope in hand, and walk beside it to the light. A
// horse walks at a pace of its own. Whoever finds that pace has a loose rope.
// When it stops to look at something, one waits until it has seen enough.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {ease,type Loose,type Wish} from '../loose'
import type {Led,Manner} from '../hands'
import type {Lens,Stage} from './stage'
import {ticking,type Hand} from './input'
import {startling} from './fright'
import {box,doorLens,greeting} from './door'
import {led,onRope,shownOf,type Habits} from '../habits'
import {oneSided} from '../homecoming/one-sided'
import {gate} from './gate'
import {eye as eyeOf,steady} from './eye'
import {fist,ropeHands} from './rope-hands'
import {halt,track,trot,walk} from './gait'
import {lay} from './rope'
import {chin,thing} from './things'
import {motes} from './motes'
import {settle} from './settle'

const {PI,sin,abs,sign,exp,min,max}=Math
const feel={
 undo:1.5,                    // seconds to draw the bolt and swing the door
 own:[1.02,1.46],             // the pace of a lazy and of a forward horse, metres a second
 mine:[.80,1.70],             // yours, from the bottom to the top of the picture
 gain:1.5,brake:1.6,          // how quickly either of you gets going and stops
 loose:.34,                   // so far apart, more than usual, until the rope is tight
 rope:1.42,                   // metres of it between the ring and the hand
 look:[1.7,3.6],              // seconds it wants to look at the least and at the worst of its fears
 pulled:.8,                   // seconds of pulling while it looks until it feels hurried
 square:2.2,                  // seconds to put its feet under itself
 let:1.0                      // seconds to undo the snap
}
export type LeadSay='undo'|'fright'|'wait'|'tight'|'door'|'free'
export type Lead=Awaited<ReturnType<typeof lead>>
export async function lead(set:Stage,l:Loose,m:Manner,{field=0,say=()=>{},habit,seed=0}:{field?:0|1|2,say?:(what:LeadSay,at?:string)=>void,habit?:Partial<Habits>,seed?:number}={}){
 const b=box(set),g=await gate(set),{u,v,middle}=g,air=motes(set.world,set.sun);b.shade(l)
 // What his riders have made of him is on the rope as well, before one sits on him.
 const kept=shownOf(habit),rein=onRope(kept);if(kept?.falls)oneSided(l,kept.falls)
 const from=(a:number,c:number)=>middle.clone().addScaledVector(u,a).addScaledVector(v,c),flat=(p:T.Vector3)=>[p.x,p.z] as [number,number]
 const way=track([flat(b.at(0,0,-.94)),flat(b.at(0,0,1.5)),flat(b.at(.55,0,3.0)),flat(b.at(1.95,0,3.55)),flat(b.at(3.4,0,2.75)),flat(from(-4.6,.42)),flat(from(-1.75,.32)),flat(from(1.6,.3)),flat(from(5.0,.9)),flat(from(9,3.4)),flat(from(12.5,8)),flat(from(14.5,14)),flat(from(15,24))])
 // Where the way reaches the door.
 let door=0,near=1e9;for(let s=0;s<way.length;s+=.02){const d=way.at(s).distanceTo(from(-1.75,.32).setY(0));if(d<near){near=d;door=s}}
 door=halt(door)
 const spots=[{at:door-1.15,look:from(3.3,-1.55).setY(.5)},{at:door*.52,look:V(-2.1,.8,-5.6)},{at:door*.76,look:from(-2.75,-1.35).setY(.4)}]
 const frights=m.startles.slice(0,3).map((id,i)=>({id,...spots[i],hard:1-i*.35,seen:0,pulled:0,met:false,done:false,thing:startling(id)})).sort((a,c)=>a.at-c.at)
 for(const f of frights)if(f.thing){f.thing.root.position.copy(f.look).setY(0);f.thing.root.rotation.y=2.2-f.at*.6;f.look=f.look.clone().setY(.25);f.thing.step(0,0);set.world.add(f.thing.root)}
 const own=mix(feel.own[0],feel.own[1],.55*m.lively+.45*m.pull)*rein.pace,ahead=(m.pull-.5)*.42+.55*rein.ahead
 const s={time:0,phase:'box' as 'box'|'walk'|'door'|'free'|'gone',open:0,horse:0,pace:0,me:0,mine:0,going:0,stood:9,square:1,tight:0,loose:0,way:0,held:0,free:0,trot:0,head:0,sway:0,begs:0,hangs:0}
 const head=eyeOf(4),hands=ropeHands(set.world,set.camera,set.low),hand=hands.frame,snap=thing('snap'),rope=lay(set.world);snap.matrixAutoUpdate=false;set.world.add(snap)
 let lens:Lens=doorLens(b),fright:(typeof frights)[number]|undefined,stop=-1,pose:ReturnType<Loose['pose']>|undefined
 const eye=V(),target=V(),p=V(),q=V(),turn=new T.Quaternion(),basis=new T.Matrix4(),told=new Set<string>(),tell=(k:LeadSay,at?:string)=>{const key=k+(at??'');if(!told.has(key)){told.add(key);say(k,at)}}
 const calm=settle(),ticks=ticking(),ring=V(),palm=V()
 // How far in front of the middle of the horse you walk, and how far beside it.
 const place=(at:number)=>{const k=ease((at-.5)/3.1);return {front:mix(3.25,.02,k),side:mix(.42,1.02,k),k:ease((at-1.2)/3.6)}}
 function view():Lens{
  const {front,side,k}=place(s.me),w=s.me+front,a=way.at(w),h=way.heading(w),step=s.mine*1.9
  const mine=V(a.x-side*sin(h)*1,1.64+.012*s.mine*sin(s.sway*2),a.z-side*Math.cos(h)).addScaledVector(V(sin(h),0,Math.cos(h)),.012*s.mine*sin(s.sway));void step
  const face=V(1.12,1.70,0).applyMatrix4(pose?pose.face:basis.identity()).applyMatrix4(pose?pose.root:basis.identity()),on=way.at(w+4),r=V(sin(h),0,Math.cos(h))
  const aim=face.clone().lerp(on.setY(1.38).addScaledVector(r,1.75),k*.92+.0);let fov=mix(46,54,k)
  // Wherever the way turns, the head of the horse stays in the picture.
  const a0=Math.atan2(aim.z-mine.z,aim.x-mine.x),a1=Math.atan2(face.z-mine.z,face.x-mine.x),off=Math.atan2(sin(a1-a0),Math.cos(a1-a0)),far=Math.hypot(aim.x-mine.x,aim.z-mine.z),more=off-clip(off,-.30,.42);
  if(more){aim.x=mine.x+far*Math.cos(a0+more);aim.z=mine.z+far*sin(a0+more)}
  // It is free. You stay in the door and watch it go.
  const f=ease(s.free/2.2);if(f>0){mine.lerp(from(-1.05,-.75).setY(1.62),f);aim.lerp(V(.2,1.30,0).applyMatrix4(pose!.root),f);fov=mix(fov,40,f)}
  const o=ease(s.open*1.0),d=doorLens(b);return {from:d.from.lerp(mine,o),to:d.to.lerp(aim,o),fov:mix(d.fov,fov,o),open:mix(d.open,.0020,o),focus:mix(d.from.distanceTo(d.to),1.7,o*(1-f))}
 }
 function tick(dt:number,h:Hand,still:boolean){
  s.time+=dt
  const press=h.down
  if(s.phase==='box'){if(s.time>.4)tell('undo');s.open=clip(s.open+(press||s.open>.35?dt/feel.undo:0));if(s.open===1)s.phase='walk'}
  else if(s.phase==='walk'){
   const wish=press?mix(feel.mine[0],feel.mine[1],clip(.5+.5*h.y)):0
   s.mine+=clip(wish-s.mine,-feel.brake*dt*1.6,feel.gain*dt);s.me=min(s.me+s.mine*dt,door+.25)
   // So far you are ahead of where this horse likes you.
   const gap=s.me+ahead-s.horse,tight=clip((abs(gap)-feel.loose)/.12);s.tight+=(tight-s.tight)*min(1,dt*10)
   if(!fright){fright=frights.find(f=>!f.done&&s.horse>f.at-.2);if(fright){fright.met=true;tell('fright',fright.id)}}
   // It follows somebody who walks. It drifts towards its own pace.
   let want=s.mine>.12?mix(clip(s.mine+1.3*gap,0,1.9),own,.42*(1-tight)):gap>feel.loose*.8?.6:0
   if(fright){
    want=0;const long=mix(feel.look[0],feel.look[1],fright.hard)*mix(1.25,.75,m.ease)
    if(tight>.4||s.mine>.35)fright.pulled+=dt;else fright.seen+=dt*(1-.0*fright.pulled)
    if(fright.pulled>.6)tell('wait')
    // Pulled along it goes in the end, but it has not seen what it was.
    if(fright.seen>long||fright.pulled>long*1.5){fright.done=true;fright=undefined}
   }
   if(tight>.6&&!fright)tell('tight')
   move(dt,min(want,max(0,(door-s.horse)*2.2+.02)));
   s.me=clip(s.me,s.horse-ahead-.52,s.horse-ahead+.52)
   if(s.pace>.1){s.way+=dt;if(tight<.5)s.loose+=dt}
   if(door-s.horse<.03&&s.pace<.05){s.phase='door';tell('door')}
  }else if(s.phase==='door'){s.mine*=exp(-dt*5);s.tight*=exp(-dt*4);move(dt,0);s.held=clip(s.held+(press?dt:-dt*.5)/feel.let);if(s.held===1){s.phase='free';tell('free')}}
  else{
   // It stands, looks, blows, and goes, each after its temper.
   s.free+=dt;s.mine*=exp(-dt*4);const wait=mix(2.4,1.1,m.lively);s.trot=ease((s.free-wait-mix(3.2,1.7,m.lively))/.9);move(dt,s.free<wait?0:mix(1.45,mix(2.9,3.6,m.lively),s.trot));if(s.free>11)s.phase='gone'
  }
  s.sway+=s.mine*dt*2*PI/1.45
  {const w=wish();pose=l.pose(s.time,calm(dt,kept&&s.phase!=='box'?led(w,kept,{t:s.time,seed,going:s.going*(1-s.trot),you:lens.from,eats:s.head}):w))};ring.copy(chin).applyMatrix4(pose.face).applyMatrix4(pose.root)
  lens=head.see(dt,view(),{still,much:.7});g.light(p.setFromMatrixPosition(pose.root));g.eye(lens.from);b.open(ease(s.open)*1.5);air.step(dt,s.time)
  for(const f of frights)f.thing?.step(s.time,clip(1.2-Math.hypot(pose.root.elements[12]-f.look.x,pose.root.elements[14]-f.look.z)/5))
 }
 // The horse stops only where all its feet are on the ground.
 function move(dt:number,want:number){
  // Whoever waits, or does not feel you, stands a while longer before the first step.
  if(s.pace>0)s.begs=0;else if(want>.05&&s.phase==='walk'&&(s.begs+=dt)<rein.slow)want=0
  // And whoever leans or rushes has the rope tight by himself. That is no fault of yours and is not counted.
  s.hangs+=(rein.pull*(s.phase==='walk'?mix(.35,.9,s.going):0)-s.hangs)*min(1,dt*3)
  if(want<.05&&s.pace>0){if(stop<0)stop=halt(s.horse+s.pace*s.pace*.16+.04)}else if(want>=.05)stop=-1
  // With its feet together it first steps out again.
  if(stop<0&&want>.05&&s.square>0){s.square=max(0,s.square-dt/.7);if(s.square>.25)want=0}
  if(stop>=0){const left=stop-s.horse;s.pace=min(max(s.pace,.12),Math.sqrt(max(0,2*1.1*left))+.04);if(left<=s.pace*dt+1e-4){s.horse=stop;s.pace=0;stop=-1}}
  else s.pace+=clip(want-s.pace,-feel.brake*dt,feel.gain*dt)
  s.horse+=s.pace*dt;s.going+=(clip(s.pace/.75)-s.going)*min(1,dt*9)
  s.stood=s.pace>0?0:s.stood+dt
  if(s.pace===0&&!fright&&(s.phase==='box'||s.stood>1.4))s.square=min(1,s.square+dt/feel.square)
 }
 function wish():Wish{
  const w=walk(way,s.horse,s.going,s.square),t=s.time,look=fright?.look??(s.phase==='door'||s.phase==='free'?from(12,-6).setY(.8):undefined),seen=fright?ease(fright.seen/.5+.4)*(1-.55*ease((fright.seen-1.2)/2)):s.phase==='door'?.75*ease(s.stood/1.2):s.phase==='free'?.6*(1-s.trot):0
  s.head+=(seen-s.head)*.14
  if(s.trot>0){const r=walk(way,s.horse*1,1,0,trot);w.feet.forEach((f,k)=>{f.at.lerp(r.feet[k].at,s.trot);f.flex=mix(f.flex,r.feet[k].flex,s.trot)});w.sway=w.sway.map((x,k)=>mix(x,r.sway[k],s.trot)) as typeof w.sway}
  const base:Wish={...w,look:look??last,heed:s.head,level:mix(-.22,.75,s.head)+.55*s.trot,flare:.9*s.head+.3*s.trot,blow:s.head,hark:s.head>.3?undefined:[lens.from,undefined]}
  if(look)last=look
  if(s.phase==='box'){
   // It greets first, as every day, and then comes out.
   const hi=greeting(b,m,lens.from,t,0,habit,seed),o=ease((s.open-.35)/.6);return {...hi,place:hi.place!.clone().lerp(w.place,1),heading:w.heading,feet:w.feet,sway:w.sway,near:(hi.near??0)*(1-o),level:mix(hi.level??0,-.1,o),heed:mix(hi.heed??0,.35,o)}
  }
  const u=ease(1-s.horse/1.2)*(1-s.head);if(u>0&&s.phase==='walk'){base.look=lens.from;base.heed=max(base.heed!,.35*u)}
  // On a tight rope the head comes round to the hand.
  if(s.tight>.05&&s.head<.4){base.look=palm.clone();base.heed=max(base.heed!,.34*s.tight);base.level=base.level!+.25*s.tight}
  return base
 }
 let last=V(0,1,0)
 // The arm, the fist and the rope follow the camera of this very moment.
 function hold(){
  const c=set.camera,o=ease((s.open-.55)/.45),gone=ease(s.free/1.0),shown=s.open>.5&&gone<1
  hands.show(shown);rope.mesh.visible=snap.visible=shown;if(!shown)return
  c.position.copy(lens.from);c.fov=lens.fov;c.lookAt(lens.to);c.updateMatrixWorld()
  const cam=(x:number,y:number,z:number)=>V(x,y,z).applyQuaternion(c.quaternion)
  const at0=fist(c);palm.copy(lens.from).add(cam(at0[0],at0[1]-.38*(1-o)-.42*gone+.006*sin(s.sway*2),at0[2]))
  // A pull goes through the arm.
  const far=ring.distanceTo(palm);if(far>feel.rope&&gone===0)palm.addScaledVector(p.subVectors(ring,palm).normalize(),min(.22,far-feel.rope))
  const taut=max(s.tight,s.hangs)*(1-.6*rein.slack);hands.turn(ring,palm,taut)
  const spare_=hands.lay(s.time,taut,gone,s.sway)
  const at=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(hand.matrix)
  // The snap hangs from the ring and turns to where the rope pulls.
  const pull=p.subVectors(at(.004,.05,-.006),ring).normalize().multiplyScalar(.35+taut).add(V(0,-.8*(1-taut),0)).normalize();turn.setFromUnitVectors(V(0,-1,0),pull)
  const end=gone>0?ring.clone().lerp(palm.clone().add(V(0,-.45,0)).add(cam(.05,0,-.05)),ease(gone*1.6)):ring
  snap.matrix.compose(end.clone().addScaledVector(pull,.014),turn,V(1,1,1));snap.matrixWorldNeedsUpdate=true
  const swing=hands.swing(s.time,ring,palm)
  rope.set(end.clone().addScaledVector(pull,.014+.088),at(.004,.056,-.006),at(.004,-.030,-.006),gone>0?.9:min(feel.rope-.10,end.distanceTo(palm)*mix(1.06,1,taut)),swing.add(V(.05,0,.02)),spare_)
 }
 return {
  way,door,frights,gate:g,box:b,hand,get state(){return {...s,fright:fright?.id}},
  step(dt:number,h:Hand,_w=0,_h=0,still?:boolean){ticks(dt,h,(d,q)=>tick(d,q,still??steady()));hold();if(pose)set.ground(l,pose)},
  draw(width:number,height:number,cut=false){set.draw(lens,width,height,cut)},
  get lens(){return lens},
  get begun(){return s.way>.5},
  // It is out there, and the rope is in your hand.
  get free(){return s.phase==='free'||s.phase==='gone'},
  deed():Led{const met=frights.filter(f=>f.met);return {did:'lead',slack:s.way?s.loose/s.way:1,let:met.length?met.filter(f=>f.pulled<feel.pulled).length/met.length:1,frights:met.map(f=>f.id),field,seconds:Math.round(s.time)}},
  dispose(){for(const f of frights)if(f.thing){set.world.remove(f.thing.root);f.thing.dispose()}b.dispose();g.dispose();rope.dispose();air.dispose();set.world.remove(snap);hands.dispose()}
 }
}
void sign
