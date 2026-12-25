// Somebody has opened the bolt. The box is empty, and the horse stands in the aisle at a
// heap of hay that is not his. You have a headcollar. Whoever walks straight up to him and
// fast sees him walk off, just as far as he has to, with the hay in his mouth. From the
// side and slowly he lets you, and goes on chewing.
import {buckled} from './halter'
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {ease,type Loose,type Temper,type Wish} from '../loose'
import {box} from './door'
import type {Hand} from './input'
import {atLiberty,led,shownOf,type Habits} from '../habits'
import {runner} from './run'
import {settle} from './settle'
import {trodden} from '../homecoming/trodden'
import {oneSided} from '../homecoming/one-sided'
import type {Lens,Stage} from './stage'
import {thing} from './things'

const {PI,sin,cos,atan2,hypot,min,max,abs}=Math,wrap=(a:number)=>atan2(sin(a),cos(a))
export type CatchSay='off'|'side'|'got'|'in'
export const feel={
 pace:[.45,1.35],             // how fast one goes at first, and after two and a half seconds without a stop
 reach:1.28,                  // so near to his shoulder the collar is on
 wide:[.62,2.35]              // from here to here round from his nose is from the side, in radians
}
// Where he goes when he goes, in metres of the box: never far, always round the hay.
const places:[number,number][]=[[2.62,1.95],[-1.70,2.70],[.55,3.35],[2.75,3.45]]
export type Catching=ReturnType<typeof catching>
export function catching(set:Stage,l:Loose,o:{who:Temper,trust:number,leather?:string,still?:boolean,habit?:Partial<Habits>,say?:(k:CatchSay)=>void,hears?:(k:'hoof'|'blow'|'chew'|'bolt'|'chain'|'collar',loud:number,pan?:number)=>void}){
 const b=box(set),r=rand(o.who.seed*13+7),at=(p:readonly [number,number],y=0)=>b.at(p[0],y,p[1]),hay=new T.Group(),lens:Lens={from:V(),to:V(),fov:44,open:.012,bright:1.36},you=V(-1.15,0,5.05)
 const own=shownOf(o.habit),free=atLiberty(own);if(own?.falls)oneSided(l,own.falls)
 b.open(.92);trodden(b.root);set.world.add(hay)
 // Somebody else's breakfast: a net's worth, pulled apart.
 for(let i=0;i<9;i++){const g=thing('hay'),a=2*PI*r(),d=.42*Math.sqrt(r());g.position.copy(b.at(1.30+d*cos(a)*1.3,-.03+.10*(1-d*2)*Math.max(0,r()),1.62+d*sin(a)));g.rotation.y=6*r();g.scale.set(.55+.5*r(),.30+.45*(1-d*1.6),.55+.5*r());hay.add(g)}
 const heap=b.at(1.30,.06,1.62),mouth=new T.Group();mouth.position.copy(l.lips).add(V(-.033,-.007,0));const wisp=thing('wisp');wisp.scale.setScalar(1.5);mouth.add(wisp,thing('wisp'));mouth.children[1].rotation.set(.6,1.3,.4);l.head.add(mouth)
 const collar=buckled(l,o.leather);collar.visible=false
 const start=at(places[0]),face0=atan2(-(heap.z-start.z),heap.x-start.x),run=runner({x:start.x,z:start.z,heading:face0,k:1,ground:()=>0,landed(_i,p,speed){o.hears?.('hoof',clip(.12+speed*.16),clip(p.clone().project(set.camera).x*.6,-1,1))}})
 const s={t:0,doing:'eat' as 'eat'|'go'|'look'|'held'|'home'|'in',goal:start.clone(),place:0,nerve:0,pace:0,held:0,run:0,step:0,times:0,near:9,side:0,since:0,bite:0,door:1,yaw:0,got:0,wide:0,over:false,blown:false},said=new Set<CatchSay>(),tell=(k:CatchSay)=>{if(!said.has(k)){said.add(k);o.say?.(k)}}
 const calm=settle(3.4,9),face=V(),nose=V(),look=V(),spare=V(),lips=V();let pose:ReturnType<Loose['pose']>|undefined
 const local=(p:T.Vector3)=>b.root.worldToLocal(p.clone())
 // To a point at a pace. The last metre is slower, and nobody turns on the spot.
 function towards(p:T.Vector3,pace:number):[number,number,number]{const q=run.state,dx=p.x-q.x,dz=p.z-q.z,far=hypot(dx,dz),e=wrap(atan2(-dz,dx)-q.heading);return [far<.12?0:min(pace,.18+.9*far)*(abs(e)>.8?.45:1),e*2.1,far]}
 function leave(){
  // The place that is farthest from you and not behind you.
  let best=0,most=-9;places.forEach((p,i)=>{if(i===s.place)return;const q=at(p),d=hypot(p[0]-you.x,p[1]-you.z),turn=abs(wrap(atan2(-(q.z-run.state.z),q.x-run.state.x)-run.state.heading)),v=min(d,3.4)-.35*turn+.9*free.side*Math.sign(wrap(run.state.heading-atan2(-(q.z-run.state.z),q.x-run.state.x)))*min(1,turn);if(v>most){most=v;best=i}})
  s.place=best;s.goal.copy(at(places[best]));s.doing='go';s.nerve=.25;s.times++;tell('off');o.hears?.('blow',.5)
 }
 function tick(dt:number,h:Hand,w:number,H:number){
  s.t+=dt;s.since+=dt;const q=run.state,me=b.at(you.x,1.62,you.z),caught=s.doing==='held'||s.doing==='home'||s.doing==='in'
  // --- you: the way goes where you look, and you look where the hand is
  const wants=h.on&&h.down&&!caught;s.run=wants?s.run+dt:max(0,s.run-dt*3);s.pace+=((wants?mix(feel.pace[0],feel.pace[1],ease(s.run/2.5)):0)-s.pace)*min(1,dt*5)
  const him=local(spare.set(q.x+.35*cos(q.heading),0,q.z-.35*sin(q.heading))),base=atan2(him.x-you.x,-(him.z-you.z)),aim=h.on&&!caught?h.x*.95:0;s.yaw+=(aim-s.yaw)*min(1,dt*6)
  const go=base+s.yaw,far0=hypot(him.x-you.x,him.z-you.z);if(s.pace>.01&&!caught){you.x=clip(you.x+sin(go)*s.pace*dt,-2.5,3.1);you.z=clip(you.z-cos(go)*s.pace*dt,1.05,5.3);if(far0<.95){you.x-=(him.x-you.x)/far0*(.95-far0);you.z-=(him.z-you.z)/far0*(.95-far0)};s.step+=s.pace*dt}
  // --- he: how near, from which side, how fast
  const vx=me.x-(q.x+.45*cos(q.heading)),vz=me.z-(q.z-.45*sin(q.heading));s.near=hypot(vx,vz);s.side=abs(wrap(atan2(-vz,vx)-q.heading))
  const beside=clip((s.side-feel.wide[0]+.25)/.25)*clip((feel.wide[1]+.25-s.side)/.25),shy=mix(1.5,.5,clip(o.trust/100))*free.nerve,close=clip((3.4+free.from-s.near)/2.2),fast=clip((s.pace-.62)/.55)
  if(s.doing==='eat'||s.doing==='look'){
   s.nerve=clip(s.nerve+dt*(shy*close*(1.9*fast+1.1*(1-beside)*clip(s.pace/.4))-(s.pace<.1?.42:.14)),0,1.05)
   if(s.nerve>=1&&s.near<3.2+free.from)leave();
   // Who rushes in the ring has no peace at the hay either: a few bites, once round, and back to it. Nobody has driven him off.
   else if(s.since>free.stays&&s.near>1.7){s.place=s.place===0?(o.who.seed+Math.floor(s.t))%2+1:0;s.goal.copy(at(places[s.place]));s.doing='go';s.since=0}
   else if(s.nerve>.4&&beside<.5&&s.times>0)tell('side')
   if(s.near<feel.reach&&beside>.4&&s.nerve<.75){s.doing='held';s.since=0;s.got=0;o.hears?.('collar',1)}
  }
  let speed=0,turn=0
  if(s.doing==='go'){const m=towards(s.goal,(1.15+.35*o.who.lively)*free.pace);speed=m[0];turn=m[1];if(m[2]<.28||s.since>14&&m[2]<.6){s.doing=s.place===0?'eat':'look';s.since=0}}
  else if(s.doing==='look'){
   // He stands across the way with the hay in his mouth and one ear on you. Left alone he goes back to it.
   if(s.since>9&&s.near>2.4){s.place=0;s.goal.copy(at(places[0]));s.doing='go';s.since=0}
  }else if(s.doing==='eat'&&s.place===0){const e=wrap(atan2(-(heap.z-q.z),heap.x-q.x)-q.heading);if(abs(e)>.12&&s.since>.6)turn=e*1.2;if(abs(e)>.5)speed=.22}
  else if(s.doing==='held'){s.got=min(1,s.got+dt/.9);if(s.got>.5&&!collar.visible){collar.visible=true;tell('got');o.hears?.('blow',.4)}if(s.since>2.2){s.doing='home';s.since=0;s.goal.copy(b.at(0,0,2.5))}}
  else if(s.doing==='home'){
   // He knows the way. Round to the door, straight through it, and turned round inside.
   const me_=local(spare.set(q.x,0,q.z)),lined=abs(me_.x)<.30||me_.z<1.2,m=towards(me_.z<-.9?b.at(-.7,0,-1.9):lined?b.at(me_.z<.2?.22:.05,0,-1.7):b.at(0,0,2.7),1.05);speed=m[0];turn=m[1];if(me_.z<-1.15||s.since>16){s.doing='in';s.since=0}
  }else if(s.doing==='in'){const e=wrap(b.heading-q.heading);if(abs(e)>.15){turn=e*1.4;speed=.20}if(s.since>1.0){const was=s.door;s.door=max(0,s.door-dt/1.1);b.open(.92*ease(s.door));if(was>0&&s.door===0){o.hears?.('bolt',1,.1);s.got=2}}if(s.door===0&&s.since>3.1&&!s.over){s.over=true;o.hears?.('chain',1,.1);tell('in')}}
  run.settle(dt,q.speed===0&&s.doing==='look'&&s.since>3?0:-1);run.step(dt,speed,turn)
  // Nobody stands in a horse: you are kept off his neck and shoulder, and step back when he comes by.
  for(const along of [.75,.1]){const p=local(spare.set(q.x+along*cos(q.heading),0,q.z-along*sin(q.heading))),dx=you.x-p.x,dz=you.z-p.z,d=Math.hypot(dx,dz)||1,want=s.doing==='home'?1.55:1.05;if(d<want){const m=min(want-d,dt*1.7);you.x+=dx/d*m;you.z=max(.9,you.z+dz/d*m)}}
  // --- what his head does meanwhile
  const eats=s.doing==='eat'&&q.speed<.05,wary=ease(s.nerve*1.15)*free.lifts,legs=run.wish(s.t,o.who.seed);s.bite+=dt*.9;const pull=ease(((s.bite%4)-2.6)/.5)*(1-ease(((s.bite%4)-3.2)/.7)),down_=eats?ease(s.since/1.4)*(1-.96*wary)*(1-pull*.55):0;mouth.visible=!eats||down_<.86;if(eats&&Math.floor((s.bite-dt*.9)*1.4)!==Math.floor(s.bite*1.4))o.hears?.('chew',.8)
  lips.copy(heap).add(V(.06*sin(s.bite*1.7),.02+.03*pull,.05*cos(s.bite*1.1)));look.copy(me)
  const mild=caught?1:0,wish:Wish={...legs,level:eats?-.2:s.doing==='go'?.05:mix(-.05,.25,wary)-.2*mild,heed:eats?.35*wary:s.doing==='go'?.15:mix(.55,.85,wary)*(1-.6*mild),look:look.clone(),eye:look.clone(),watch:.85,near:down_,...(down_>.02?{reach:lips.clone()}:{}),
   chew:(1-.5*wary)*(eats?.8:.75),lip:.25*down_,flare:.25*wary,hark:[look.clone(),wary>.5?look.clone():undefined],harken:[1,.6],wag:[.4*max(0,sin(s.t*.7))**4*sin(s.t*6),0]}
  pose=l.pose(s.t,calm(dt,led(wish,own,{t:s.t,seed:o.who.seed,going:clip(q.speed/.6),you:look,eats:down_})));face.set(1.20,1.80,0).applyMatrix4(pose.face).applyMatrix4(pose.root);nose.set(1.40,1.48,0).applyMatrix4(pose.face).applyMatrix4(pose.root)
  // --- the eye: at first the open box and all of it, then him
  const tall=clip((1.2-w/H)/.6),arrives=ease(s.t/1.8),bob=o.still?0:.012*sin(s.step*7.4)*clip(s.pace*2);lens.from.copy(b.at(you.x,1.62+bob,you.z))
  const by_=clip((2.9-s.near)/1.6),mid=spare.set(q.x+.40*cos(q.heading),1.16,q.z-.40*sin(q.heading)).clone().lerp(face.lengthSq()?face.clone().setY(mix(face.y,1.30,.14)):spare,.25+(.50+.25*tall)*by_),turnTo=b.at(you.x+sin(go)*4,1.25,you.z-cos(go)*4);mid.lerp(turnTo,.42*clip(abs(s.yaw)*2)*(caught?0:1));
  // On his way home the eye stays with him, and the box comes into it as he gets to the door.
  const nears=s.doing==='in'?1:s.doing==='home'?1-clip((Math.hypot(q.x-b.at(0,0,.1).x,q.z-b.at(0,0,.1).z)-.7)/2.4):0;s.wide+=((s.doing==='home'?1:0)-s.wide)*min(1,dt*1.4);if(caught)mid.lerp(b.at(0,1.25,.1),.8*ease(nears))
  const first=b.at(.35,1.20,.6);if(lens.to.lengthSq()<1e-6)lens.to.copy(first);lens.to.lerp(first.lerp(mid,arrives),min(1,dt*(s.t<.1?60:3.2)));lens.fov=mix(mix(mix(47,41,clip((3-s.near)/2)),56,s.wide),68+9*by_,tall);lens.focus=lens.from.distanceTo(face);lens.bright=mix(1.36,1.75,by_)
 }
 return {
  horse:l,box:b,face,get state(){return s},get lens(){return lens},get you(){return you},
  step(dt:number,h:Hand,w:number,H:number){for(let left=min(dt,.25);left>1e-5;left-=1/30)tick(min(left,1/30),h,w,H);if(pose)set.ground(l,pose)},
  draw(w:number,h:number,cut=false){set.draw(lens,w,h,cut)},
  // From .1 to 1: every time he walked off costs.
  how(){return clip(1-.16*s.times,.25,1)},
  dispose(){l.head.remove(mouth,collar);set.world.remove(hay);b.dispose()}
 }
}
