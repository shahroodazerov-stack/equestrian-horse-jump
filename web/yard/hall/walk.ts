// The walk itself. You hold, and he comes along at your shoulder to where you look. At a
// fence that he will jump tomorrow he stops. With the rope slack he looks at it until he
// has seen enough, takes the last steps by himself, touches it with his nose and blows.
// With a tight rope he plants his feet and it takes longer.
import {buckled} from '../barn/halter'
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {ease,type Wish} from '../loose'
import {fist,ropeHands} from '../barn/rope-hands'
import {gait,halt,walk as steps,type Track} from '../barn/gait'
import {ticking,type Hand} from '../barn/input'
import type {Lens} from '../barn/stage'
import {lay} from '../barn/rope'
import {settle} from '../barn/settle'
import {chin,thing} from '../barn/things'
import {led,onRope,shownOf,type Habits} from '../habits'
import {oneSided} from '../homecoming/one-sided'
import {ring as field} from '../../arena/palais-form'
import type {Hall} from './hall'
import {burning,ends,glowOf,outAt,rowOf,stubborn,type Look} from './rules'

const {PI,sin,cos,abs,sign,exp,min,max,hypot,atan2,sqrt}=Math
const feel={
 pace:1.55,gain:1.4,brake:1.6,      // metres a second, and how fast he gets there and stops
 lead:1.95,                         // so far in front of his middle the way is laid
 turn:.52,                          // radians a second that the way can bend: a circle of five metres across, as one leads a horse
 clear:1.35,                        // metres that you keep from a fence as you pass
 stops:[1.75,3.7],                  // his nose is so far from the thing when he stops: known, and feared
 nose:1.50,                         // his middle from the thing when he touches it
 rope:1.42,eyes:1.64
}
// In at the gate end, on the left, between the rails of the ring as the hall has it (web/arena/palais-form.ts).
export const from={x:-15.6,z:49}
const bounds={x:[1.6-field.x,field.x-1.6],z:[field.far+1.6,field.near-1.6]}
export type Said='stops'|'pulled'|'goes'|'touch'|'seen'|'out'|'end'|'step'
export type Walk=ReturnType<typeof walking>
export function walking(h:Hall,o:{looks:Look[],patience:(l:Look)=>number,lively:number,collar?:string,habit?:Partial<Habits>,seed?:number,say?:(what:Said,at:T.Vector3,look?:Look,pulled?:number)=>void}){
 const own=shownOf(o.habit),rein=onRope(own),l=h.horse;if(own?.falls)oneSided(l,own.falls)
 const say=o.say??(()=>{}),calm=settle(5.2,11),ticks=ticking(),rows=h.rows.map(r=>r.light.position.z)
 // --- The way: a line that is laid while one walks ---
 const step=.05,line:{x:number,z:number,h:number}[]=[];let begins=-4
 for(let q=begins;q<=feel.lead;q+=step)line.push({x:from.x,z:from.z-q,h:PI/2})
 const spot=(s:number)=>{const u=(s-begins)/step,i=clip(Math.floor(u),0,line.length-2),a=line[i],b=line[i+1],f=u-i;return V(a.x+(b.x-a.x)*f,0,a.z+(b.z-a.z)*f)}
 const way:Track={get length(){return begins+(line.length-1)*step},at:spot,heading(s){const a=spot(s+.75),b=spot(s-.75);return atan2(-(a.z-b.z),a.x-b.x)}}
 const s={t:0,horse:0,pace:0,stop:-1,going:0,square:1,stood:9,yaw:PI/2,aim:PI/2,head:0,tight:0,mine:0,look:undefined as Look|undefined,phase:'walk' as 'walk'|'looks'|'goes'|'touch'|'back'|'over',since:0,seen:0,pulled:0,near:0,close:0,over:false,sway:0,blew:9,heard:-9,film:0,glance:0,tilt:0,sincePast:9,back:0,lead:0}
 const met=new Set<number>(),dark=new Set<number>()
 // The point of a fence that lies in front of him, inside its poles.
 const nearest=(q:Look,x:number,z:number,share=1)=>{const ux=-q.dz,uz=q.dx,a=clip((x-q.x)*ux+(z-q.z)*uz,-q.half*share,q.half*share),b=clip((x-q.x)*q.dx+(z-q.z)*q.dz,-q.deep/2,q.deep/2);return {x:q.x+ux*a+q.dx*b,z:q.z+uz*a+q.dz*b}}
 // Lay the way on, towards where one looks, and round whatever stands there.
 function lead(goal:number,to:number,free?:Look){
  while(way.length<to){
   const e=line[line.length-1],off=atan2(sin(goal-e.h),cos(goal-e.h)),bend=feel.turn*step/feel.pace*1.25;let a=e.h+clip(off,-bend,bend),x=e.x+cos(a)*step,z=e.z-sin(a)*step
   for(const q of o.looks){if(q===free)continue;const n=nearest(q,x,z,1.12),d=hypot(x-n.x,z-n.z);if(d<feel.clear&&d>1e-4){x=n.x+(x-n.x)/d*feel.clear;z=n.z+(z-n.z)/d*feel.clear}}
   x=clip(x,bounds.x[0],bounds.x[1]);z=clip(z,bounds.z[0],bounds.z[1]);const l_=hypot(x-e.x,z-e.z)
   if(l_<step*.2){a=e.h+bend*(sign(off)||1)*2;line.push({x:e.x+cos(a)*step*.5,z:e.z-sin(a)*step*.5,h:a});continue}
   line.push({x:e.x+(x-e.x)/l_*step,z:e.z+(z-e.z)/l_*step,h:atan2(-(z-e.z),x-e.x)})
  }
 }
 function move(dt:number,want:number){
  if(want<.05&&s.pace>0){if(s.stop<0)s.stop=halt(s.horse+s.pace*s.pace*.16+.04)}else if(want>=.05)s.stop=-1
  if(s.stop<0&&want>.05&&s.square>0){s.square=max(0,s.square-dt/.7);if(s.square>.25)want=0}
  if(s.stop>=0){const left=s.stop-s.horse;s.pace=min(max(s.pace,.12),sqrt(max(0,2.2*left))+.04);if(left<=s.pace*dt+1e-4){s.horse=s.stop;s.pace=0;s.stop=-1}}
  else s.pace+=clip(want-s.pace,-feel.brake*dt,feel.gain*dt)
  const was=s.horse;s.horse+=s.pace*dt;s.going+=(clip(s.pace/.75)-s.going)*min(1,dt*9);s.stood=s.pace>0?0:s.stood+dt
  if(s.pace===0&&s.stood>1.2&&s.phase!=='goes')s.square=min(1,s.square+dt/2.2)
  const beat=gait.stride/4;if(Math.floor(was/beat)!==Math.floor(s.horse/beat))say('step',spot(s.horse))
 }
 // --- Hands, rope and headcollar ---
 const world=h.sc,camera=new T.PerspectiveCamera(),hands=ropeHands(world,camera),hand=hands.frame,snap=thing('snap'),rope=lay(world);snap.matrixAutoUpdate=false;world.add(snap);hands.show(true)
 buckled(l,o.collar)
 const ring=V(),palm=V(),p=V(),q=V(),turn=new T.Quaternion(),basis=new T.Matrix4(),lens:Lens={from:V(),to:V(),fov:54,open:.012}
 let pose:ReturnType<typeof h.pose>|undefined
 const thing_=V(),nose=V(),noseAt=()=>nose.copy(l.lips).applyMatrix4(pose!.face).applyMatrix4(pose!.root)
 function wish():Wish{
  const w=steps(way,s.horse,s.going,s.square),t=s.t,g=s.look,you=lens.from.clone(),sees=g?ease(s.since/.45):0
  const out:Wish={...w,still:1,look:g?thing_.clone():s.heard>t-2.2?V(-30,9,-60):you.clone().lerp(spot(s.horse+7).setY(1.2),.75),heed:mix(.30+.35*(s.heard>t-2.2?1:0),1,sees),level:-.10+.10*o.lively,hark:[you,undefined],flare:.15}
  if(s.phase==='looks'&&g){
   // Head up, both ears on it. The first fright goes over into looking.
   const fear=.35+.65*g.fear,ebb=clip(s.seen/max(.8,o.patience(g)))**1.6;out.level=mix(1.25,.15,ebb)*fear;out.flare=(1-.5*ebb)*fear;out.blow=fear*(1-.6*ebb);out.hark=undefined
   out.lean=-.6*s.tight
   if(s.tight>.5)out.level=max(out.level,.8*s.tight)
  }
  if(s.phase==='goes'&&g){out.level=-.25;out.flare=.5;out.reach=thing_.clone();out.near=.35*ease(s.since/1.4);out.hark=undefined}
  if(s.phase==='touch'&&g){
   const back=ease((s.since-2.9)/.8);out.reach=thing_.clone().add(p.set(0,.012*sin(t*5.5)*s.close,0));out.near=mix(max(.35,s.close),0,back);out.flare=.8*(1-back);out.lip=.55*s.close*(1-back);out.blow=s.blew<.6?1:.3
   // It is only wood. He licks and chews, and the head comes down.
   out.chew=.8*back;out.level=mix(0,-.30,back);out.heed=mix(1,.35,back);out.shut=.25*back
  }
  if((s.phase==='walk'||s.phase==='back')&&s.sincePast<3){out.chew=.6*(1-s.sincePast/3);out.level=-.25}
  if(s.tight>.05&&s.phase==='walk'){out.look=palm.clone();out.heed=max(out.heed!,.3*s.tight)}
  return out
 }
 function view(dt:number,still:boolean){
  const at=spot(s.horse),hd=way.heading(s.horse),fx=cos(hd),fz=-sin(hd),lx=-sin(hd),lz=-cos(hd)
  // Beside his neck, on the left as one leads a horse. On a bend one looks into it.
  const goal=way.heading(s.horse+1.1);s.yaw+=atan2(sin(goal-s.yaw),cos(goal-s.yaw))*(still?1:min(1,dt*2.6));const see=s.yaw+s.glance
  const bob=.014*s.going*sin(s.sway*2)
  s.lead+=(rein.ahead*clip(s.pace/.5)-s.lead)*min(1,dt*1.4);const on_=.12-s.lead,w=V(at.x+fx*on_+lx*1.12,feel.eyes+bob,at.z+fz*on_+lz*1.12),wt=V(w.x+cos(see)*6,1.36+s.tilt,w.z-sin(see)*6)
  // To the right stands his head. The look goes past it into the hall.
  {const a=see-.30;wt.set(w.x+cos(a)*6,1.40+s.tilt,w.z-sin(a)*6)}
  let fov=58
  const k=s.film
  if(k>0&&s.look){
   // He stops, and you step out to the front, where you have both of them: his face and the thing.
   const n=thing_,m=V(at.x+fx*1.25,1.42,at.z+fz*1.25).lerp(V(n.x,1.05,n.z),.36),far=mix(2.35,2.9,clip(hypot(n.x-m.x,n.z-m.z)/2.6))
   const f=V(m.x+lx*far+fx*.55*(1-s.close)-fx*.2*s.close,mix(1.56,1.36,s.close),m.z+lz*far+fz*.55*(1-s.close)-fz*.2*s.close);w.lerp(f,k);wt.lerp(m,k);fov=mix(58,46,k)
  }
  // Where his nose is at the thing you bend down to it with him: you see the whiskers move and the breath on the paint.
  const c=k*ease(s.close*1.15);if(c>.001&&s.look){
   const n=thing_,y=clip(n.y+.22,.55,1.35);wt.lerp(p.set(mix(n.x,at.x+fx*1.5,.30),y,mix(n.z,at.z+fz*1.5,.30)),.88*c);w.lerp(q.set(n.x+lx*1.12-fx*.34,y+.30,n.z+lz*1.12-fz*.34),.86*c);fov=mix(fov,48,c)
  }
  lens.from.copy(w);lens.to.copy(wt);lens.fov=fov;lens.focus=mix(2.1,mix(max(1.6,w.distanceTo(wt)),w.distanceTo(wt),c),k);lens.open=mix(.0024,.014,k)
 }
 function tick(dt:number,hd:Hand,still:boolean){
  s.t+=dt;s.since+=dt;s.blew+=dt;s.sincePast+=dt
  const press=hd.down&&!s.over,half=.62
  // Where one looks. At the edge the head goes on turning.
  const x=hd.on?hd.x:0,edge=sign(x)*max(0,abs(x)-.18)/.82
  s.glance+=((s.phase==='walk'?-edge*.42:0)-s.glance)*min(1,dt*3);s.tilt+=((s.phase==='walk'?clip(hd.on?hd.y:0,-.6,1)*.55:0)-s.tilt)*min(1,dt*3)
  rows.forEach((_,i)=>{h.burn(i,glowOf(i,s.t));if(s.t>=outAt[i]&&!dark.has(i)){dark.add(i);s.heard=s.t;say('out',h.rows[i].light.position)}})
  const head=spot(s.horse+1.35)
  if(s.phase==='walk'){
   if(press)s.aim=way.heading(s.horse+1.2)-edge*1.25*half*1.6
   // What stands in front of him, lit and not known yet.
   const h0=way.heading(s.horse+.4)
   for(const g of o.looks){
    if(met.has(g.index)||!burning(rowOf(g.z,rows),s.t))continue
    const n=nearest(g,head.x,head.z,.72),dx=n.x-head.x,dz=n.z-head.z,d=hypot(dx,dz),ahead=(dx*cos(h0)-dz*sin(h0))/max(1e-3,d)
    if(d<mix(feel.stops[0],feel.stops[1],g.fear)&&ahead>.80&&s.pace>.4){s.look=g;s.phase='looks';s.since=s.seen=s.pulled=0;thing_.set(n.x,g.kind==='water'?.16:g.high*.55,n.z);say('stops',thing_,g);break}
   }
   s.tight+=(max(press&&s.pace<.3&&s.stood<.6?.35*(1-rein.slack):0,rein.pull*(s.pace>.2?1:.3))-s.tight)*min(1,dt*6)
   move(dt,press&&!s.look?feel.pace*(1-.12*(1-o.lively))*rein.pace:0)
   if(s.t>ends){s.phase='over';s.over=true;say('end',head)}
  }else if(s.phase==='looks'){
   const g=s.look!;move(dt,0);s.tight+=((press?1:0)-s.tight)*min(1,dt*7)
   if(press&&s.since>.5){s.pulled+=dt;s.seen=max(0,s.seen-dt*(stubborn-1));if(s.pulled>.5&&s.pulled-dt<=.5)say('pulled',thing_,g)}else if(s.pace===0)s.seen+=dt
   if(s.seen>o.patience(g)||s.pulled>o.patience(g)*2){
    // The last steps are his own. The way goes straight to what he looks at.
    const c=spot(s.horse+.75);line.length=Math.floor((s.horse+.75-begins)/step)+1;const e=line[line.length-1];e.h=atan2(-(c.z-spot(s.horse-.2).z),c.x-spot(s.horse-.2).x)
    s.phase='goes';s.since=0;say('goes',thing_,g)
   }
  }else if(s.phase==='goes'){
   const g=s.look!,at=spot(s.horse),d=hypot(thing_.x-at.x,thing_.z-at.z),reach=g.kind==='water'?feel.nose-.12:feel.nose;lead(atan2(-(thing_.z-at.z),thing_.x-at.x),s.horse+max(1.2,d+.5),g);s.tight*=exp(-dt*5)
   move(dt,d>reach+.34?clip((d-reach)*1.6,.25,.75):0)
   if(s.pace===0&&s.since>.6&&d<=reach+.6||s.since>7){s.phase='touch';s.since=0}
  }else if(s.phase==='touch'){
   const g=s.look!;move(dt,0);s.close+=((s.since<2.9?1:0)-s.close)*min(1,dt*2.6);s.tight*=exp(-dt*5)
   if(s.since>1.35&&s.since-dt<=1.35)say('touch',thing_,g)
   if(s.since>2.1&&s.since-dt<=2.1){s.blew=0;met.add(g.index);say('seen',thing_,g,s.pulled)}
   // He goes back a length by himself, in his own prints, so that there is room to turn.
   if(s.since>4.1||s.since>2.7&&press){s.phase='back';s.since=0;s.sincePast=0;s.close=0;s.back=halt(s.horse-2.2)}
  }else if(s.phase==='back'){
   const left=s.horse-s.back;s.pace=-min(.85,.12+left*1.6,.12+s.since*1.8);s.horse=max(s.back,s.horse+s.pace*dt);s.going+=(clip(-s.pace/.75)-s.going)*min(1,dt*9);s.square=0;s.stood=0
   if(left<=.002){s.pace=0;s.phase='walk';s.look=undefined;line.length=Math.floor((s.horse+.75-begins)/step)+1;s.aim=way.heading(s.horse)}
  }else{move(dt,0);s.tight*=exp(-dt*4)}
  const filmed=s.look&&s.phase!=='walk'&&s.phase!=='back'?1:0;s.film=still?filmed:clip(s.film+sign(filmed-s.film)*min(abs(filmed-s.film),dt/(filmed?1.15:.9)))
  lead(s.aim,s.horse+feel.lead,s.phase==='goes'||s.phase==='touch'||s.phase==='back'?s.look:undefined)
  s.sway+=s.pace*dt*2*PI/1.45
  view(dt,still)
 }
 // The body is worked out once for each picture, however many steps it took.
 function stands(dt:number){h.step(s.t);const w_=wish();pose=h.pose(s.t,calm(dt,own&&s.phase==='walk'?led(w_,own,{t:s.t,seed:o.seed??1,going:clip(s.pace/.6),you:lens.from}):w_));ring.copy(chin).applyMatrix4(pose.face).applyMatrix4(pose.root)}
 function hold(){
  camera.position.copy(lens.from);camera.fov=lens.fov;camera.lookAt(lens.to);camera.updateMatrixWorld()
  const cam=(x:number,y:number,z:number)=>V(x,y,z).applyQuaternion(camera.quaternion),k=ease(s.film)
  const at0=fist(camera);palm.copy(lens.from).add(cam(mix(at0[0],.06,k),mix(at0[1],-.30,k)+.006*sin(s.sway*2),mix(at0[2],-.62,k)))
  const far=ring.distanceTo(palm),long=mix(feel.rope,2.1,k);if(far>long)palm.addScaledVector(p.subVectors(ring,palm).normalize(),min(.22,far-long))
  hands.turn(ring,palm,s.tight)
  const spare_=hands.lay(s.t,s.tight,0,s.sway)
  const at=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(hand.matrix)
  const pull=p.subVectors(at(.004,.05,-.006),ring).normalize().multiplyScalar(.35+s.tight).add(V(0,-.8*(1-s.tight),0)).normalize();turn.setFromUnitVectors(V(0,-1,0),pull)
  snap.matrix.compose(ring.clone().addScaledVector(pull,.014),turn,V(1,1,1));snap.matrixWorldNeedsUpdate=true
  const swing=hands.swing(s.t,ring,palm)
  const start=ring.clone().addScaledVector(pull,.014+.088),d=start.distanceTo(palm);rope.set(start,at(.004,.056,-.006),at(.004,-.030,-.006),d*mix(1.06,1.002,ease(s.tight)),swing.add(V(.05,0,.02)),spare_,s.t)
 }
 return {
  state:s,lens,met,way,get tight(){return s.tight},noseAt,
  step(dt:number,hd:Hand,still=false){ticks(dt,hd,(d,q)=>tick(d,q,still));stands(min(dt,.1));hold()},
  draw(w:number,hh:number,cut=false,dt=0){const tall=clip((1.2-w/hh)/.6);h.draw({...lens,fov:mix(lens.fov,lens.fov+22,tall)},w,hh,cut,dt)},
  dispose(){world.remove(snap);rope.dispose();hands.dispose()}
 }
}
