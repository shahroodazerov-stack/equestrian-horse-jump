// What they do all day. Each of them has one thing in its head at a time and
// goes over to the next when that is done. Nobody plays a film: where it walks,
// how fast and what its head does come from what it wants, and the legs of
// `run.ts` follow. Everything takes its chances from one seed, so the same field
// at the same hour begins the same way.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {ease,grown,shaping,type Loose,type Wish} from '../loose'
import {runner,type Runner} from './run'
import {settle} from './settle'
import type {Grazer,OutSay} from './out'
import {long as rolled,naps,napping,rolls,shakes,shaking,type Nap} from '../homecoming/rolling'
import {curled,curls,pose as folded} from './newborn'
import type {Pose} from '../loose'

const {PI,sin,cos,atan2,min,max,abs,hypot,exp,floor}=Math
type Doing='graze'|'stand'|'walk'|'free'|'trot'|'circle'|'buck'|'calm'|'come'|'hand'|'stare'|'follow'|'drink'|'orbit'|'pair'|'wait'|'path'|'nose'|'roll'|'rest'
export type Sheep=ReturnType<typeof animal>
type Around={ground:(x:number,z:number)=>number,near:(x:number,z:number)=>number,box:{x0:number,x1:number,z0:number,z1:number},trough:T.Vector3,wind:number,gate:number,still:boolean,wet:number,cold:number,deep?:number,
 // Dry earth and chaff into the air, where the ground is dry enough for it.
 dust?:(at:T.Vector3,push:T.Vector3,strong:number)=>void,others:()=>readonly Sheep[],
 say:(k:OutSay,id:number)=>void,hears:(k:'hoof'|'blow'|'tear'|'nicker',loud:number,at:T.Vector3)=>void,print:(at:T.Vector3,yaw:number,speed:number,foot:number)=>void}
export const trusts=(g:Grazer)=>clip(g.trust>1.5?g.trust/100:g.trust)
const wrap=(a:number)=>atan2(sin(a),cos(a)),drift=(t:number,s:number)=>.5*sin(t*.61+s*5.1)+.31*sin(t*1.07+s*9.7)+.19*sin(t*1.93+s*2.3)
export function animal(g:Grazer,horse:Loose,start:{x:number,z:number,heading:number,doing:Doing},w:Around){
 const build=g.build??grown,shape=shaping(build),k=shape.k,q=rand(977+g.id*131+g.who.seed*17),lively=g.who.lively,young=!!g.build&&!g.old,foal=g.dam!==undefined
 const run:Runner=runner({x:start.x,z:start.z,heading:start.heading,k,ground:w.ground,landed(i,at,speed,yaw){w.print(at,yaw,speed,i);w.hears('hoof',clip(.10+speed*.11)*k,at)}})
 const s={doing:start.doing as Doing,t:0,long:4+6*q(),clock:g.id*7.3+q()*20,goal:V(start.x,0,start.z),pace:0,next:3+4*q(),bite:0,step:0,head:0,round:0,centre:V(),r:8,buck:-1,bucked:0,tail:0,blow:9,shiver:9,side:1 as 1|-1,look:V(),told:new Set<string>(),shake:9,hope:0,sated:q()*40,fed:0,mind:0,mouth:0,hand:1.25,was:'',down:0,heave:0,nap:{long:30} as Nap,sinks:0,wary:9}
 let owes=0;const fly_=rand(431+g.id*7)
 // When he drops, while he rubs his back in it, and out of the coat when he shakes himself.
 function dusty(dt:number,laid:{press:number,heave:number,over:number}|undefined,was:number){
  if(!w.dust)return
  const r=run.state,at=(x:number,z:number,y:number)=>{const p=ahead(x*k,z*k);p.y=w.ground(p.x,p.z)+y*k;return p},out=(v:number)=>V(sin(r.heading)*v,.25,cos(r.heading)*v)
  if(laid&&laid.press>.9&&was<=.9&&(s.doing==='roll'||s.doing==='rest'))for(let i=0;i<9;i++){const e=i%2?1:-1;w.dust(at(1.5*fly_()-.85,.42*e,.08),out(.9*e),s.doing==='roll'?1.3:.6)}
  const shakes_=s.shake<shaking.long*.8&&s.told.has('rolls')?1:0;owes+=dt*((laid&&s.doing==='roll'?5*laid.over+26*Math.abs(laid.heave):0)+42*shakes_*sin(PI*clip(s.shake/(shaking.long*.8))))
  for(;owes>1;owes-=1){const e=fly_()<.5?-1:1;if(shakes_)w.dust(at(1.35*fly_()-.75,.26*e,1.05+.40*fly_()),out(1.3*e),.55);else w.dust(at(1.3*fly_()-.75,.40*e,.06),out(.6*e),.7)}
 }
 const calm=settle(3.4,9),nose=V(start.x,1.5,start.z),face=V(start.x,1.7,start.z),muzzle=V();let eye:T.Vector3|undefined,hand:T.Vector3|undefined,pose:ReturnType<Loose['pose']>|undefined
 const tell=(key:OutSay)=>w.say(key,g.id),go=(d:Doing,long=1e9)=>{s.doing=d;s.t=0;s.long=long;s.bite=0}
 const ahead=(d:number,side=0)=>{const {x,z,heading:h}=run.state;return V(x+d*cos(h)+side*sin(h),0,z-d*sin(h)+side*cos(h))}
 const dam=()=>w.others().find(o=>o.g.id===g.dam),inside=(p:T.Vector3,by=3)=>p.set(clip(p.x,w.box.x0+by,w.box.x1-by),0,clip(p.z,w.box.z0+by,w.box.z1-by))
 // Where it goes one after the other, how fast, and whether it bucks there. `then` is what it does at the end.
 type Leg=[x:number,z:number,pace:number,buck?:boolean]
 const plan={legs:[] as Leg[],then:'graze' as Doing,long:20,after:undefined as undefined|(()=>void)}
 function along(legs:Leg[],then:Doing,long:number,after?:()=>void){plan.legs=[...legs];Object.assign(plan,{then,long,after});go('path')}
 // To a point, at a pace. Nobody runs into a point: the last metres are slower.
 function towards(p:T.Vector3,pace:number,stop=.05):[number,number,number]{
  const r=run.state,dx=p.x-r.x,dz=p.z-r.z,far=hypot(dx,dz),err=wrap(atan2(-dz,dx)-r.heading);let turn=err*2.0,speed=far<stop?0:min(pace,.12+Math.sqrt(2*.8*max(0,far-stop*.5)))
  if(abs(err)>.9)speed=min(speed,mix(1.3,.35,clip((abs(err)-.9)/1.2)))
  // Give way to whoever stands there, and keep off the rails.
  for(const o of w.others()){if(o.run===run||o.g.id===g.dam||o.g.dam===g.id)continue;const ox=o.run.state.x-r.x,oz=o.run.state.z-r.z,d=hypot(ox,oz),side=wrap(atan2(-oz,ox)-r.heading);if(d<2.2+pace*.9&&abs(side)<.9){turn-=Math.sign(side||1)*(1-d/(2.2+pace*.9))*2.4;if(d<2.3)speed*=.5}}
  return [speed,turn,far]
 }
 // Somewhere else to eat. It likes to stand across the light.
 function elsewhere(by:number,d=4+8*q()){const r=run.state;for(let i=0;i<8;i++){const a=r.heading+(q()-.5)*(1.2+i*.5),p=V(r.x+d*cos(a),0,r.z-d*sin(a));if(p.x>w.box.x0+by&&p.x<w.box.x1-by&&p.z>w.box.z0+by&&p.z<w.box.z1-by&&w.near(p.x,p.z)>2.2)return s.goal.copy(p)}return s.goal.set(r.x*.5,0,r.z*.5-4)}
 // Lying down is for a warm and dry hour, on level ground, with a friend on his feet who keeps watch. A mare
 // that has a foal beside her does not do it while people are about, and the foal does little else.
 const lies=(o:Sheep)=>o.s.doing==='rest',sleeps=()=>w.others().find(o=>o.g.dam===g.id&&lies(o)),level=(p:T.Vector3)=>{const h=[[.9,0],[-.9,0],[0,.9],[0,-.9]].map(([x,z])=>w.ground(p.x+x*k,p.z+z*k));return max(...h)-min(...h)<.10}
 const may=()=>w.wet<.12&&w.cold<.40&&!(w.deep??0)&&level(ahead(.2))&&w.near(run.state.x,run.state.z)>1.9&&free(ahead(.2),2.6)&&(foal||w.others().some(o=>o.run!==run&&!o.foal&&!lies(o)&&o.run.state.speed<2)&&!w.others().some(o=>o.g.dam===g.id||o.run!==run&&!o.foal&&lies(o)))
 function rest(){const flat=!foal&&!young&&trusts(g)>.6&&q()<.45,long=foal?26+30*q():flat?52+20*q():34+36*q();s.nap={long,...(flat?{flat:[14+6*q(),long-9-5*q()] as const}:{})};s.sinks=0;s.told.delete('risen');go('rest')}
 // Room to run: nobody else is that near.
 const free=(p:T.Vector3,by:number,but?:Sheep)=>w.others().every(o=>o.run===run||o===but||hypot(o.run.state.x-p.x,o.run.state.z-p.z)>by)
 function decide(){
  const r=run.state
  if(foal){const m=dam();if(!m){go('graze',9);return}
   const d=hypot(m.run.state.x-r.x,m.run.state.z-r.z),x=q();if(d>5.5){go('follow');return}
   if(x<.34&&m.run.state.speed<.1&&(m.s.doing==='graze'||m.s.doing==='stand'))go('drink',14);else if(x<.56&&!w.still&&free(m.here,8,m)&&!(x<.40&&may())){go('orbit');s.round=0;s.r=3.6+1.6*q();s.side=q()<.5?1:-1;tell('plays')}else if(may()&&x<.80)rest();else if(x<.90)go('graze',7+9*q());else go('stand',5+8*q())
   return}
  // She does not leave a foal that sleeps.
  if(sleeps()){if(s.doing==='graze'&&q()<.4)go('stand',5+6*q());else go('graze',12+10*q());return}
  const x=q()
  if(s.doing==='graze'&&x<.17+.2*lively)go('stand',3+5*q())
  else if(s.doing==='stand'&&s.clock>30&&q()<mix(.30,.10,lively)&&may())rest()
  else if(young&&x<.52&&!w.still&&free(ahead(0),13)){s.centre.copy(ahead(0,(q()<.5?1:-1)*6));inside(s.centre,9);s.round=0;s.r=5.5+2*q();s.pace=mix(4.6,5.6,q());s.bucked=q()<.5?0:1;go('circle');tell('plays')}
  else if(x<.52){elsewhere(4);go('walk')}
  else if(g.old&&x<.8){const o=w.others().find(o=>o.run!==run&&!o.foal&&o.s.doing!=='circle');if(o)go('pair',26);else go('graze',14+10*q())}
  else go('graze',14+16*q())
 }
 function tick(dt:number){
  s.clock+=dt;s.t+=dt;s.blow+=dt;s.shiver+=dt;s.shake+=dt;const r=run.state,t=s.clock;let laid:{body:Pose,press:number,heave:number,over:number,own:number}|undefined,scrape=0,speed=0,turn=0,up=0,heed=0,near=0,chew=0,flag=0,pin=0,lip=0,flare=0,doze=0,reach:T.Vector3|undefined,look:T.Vector3|undefined,bend:[number,number,number,number,number?]=[0,0,0,0],out_=0;s.wary+=dt
  const set=(m:readonly [number,number,number])=>{speed=m[0];turn=m[1];return m[2]},onto=(h:number,rate=1.6)=>{const e=wrap(h-r.heading);turn=e*rate;return abs(e)},on=s.doing
  if(on==='graze'){
   // Two or three mouthfuls in one place, a step, and on.
   s.next-=dt;if(s.next<0&&w.others().some(o=>o.g.dam===g.id&&o.s.doing==='drink'))s.next=.8      // she stands still while the foal drinks
   if(s.next<0){s.next=2.6+4.6*q();s.step=.42+.30*q();s.side=q()<.5?1:-1;s.hope=(q()-.5)*.5}
   const child=s.step>0?sleeps():undefined;if(child&&hypot(child.run.state.x-r.x,child.run.state.z-r.z)>2.6)s.step=0
   if(s.step>0){speed=.42*k;turn=s.hope*.35;s.step-=r.speed*dt;if(s.step<=0)s.step=0}
   // A horse with the rain in its face turns round.
   if(w.wet>.3&&r.speed===0){const e=wrap(w.wind-r.heading);if(abs(e)>.5&&q()<dt*.5)s.step=.7;if(s.step>0)turn=clip(e,-.6,.6)}
   s.bite+=dt*(.92+.25*lively);const b=s.bite%1,tear=ease((b-.55)/.12)*(1-ease((b-.70)/.22));if(s.bite%1<dt*1.2&&s.t>1.4)w.hears('tear',.6,nose)
   const sweep=.17*drift(t*.55,g.who.seed)+.06*sin(floor(s.bite)*2.4);reach=ahead((young&&k<.93?1.22:1.30+.05*sin(floor(s.bite)*1.7))*k,sweep*k*1.6);reach.y=w.ground(reach.x,reach.z)+.030+.030*tear;near=ease(s.t/1.6);reach.x-=.035*tear*cos(r.heading);reach.z+=.035*tear*sin(r.heading);chew=.55*near;lip=.42*near*(1-tear);bend=[0,.03*tear*s.side,.05*tear*s.side,0]
   r.graze=1
   // Somebody has heard something.
   if(s.t>s.long){r.graze=0;decide()}
  }else{r.graze=0}
  if(on==='stand'||on==='stare'){
   up=on==='stare'?.75:.30+.3*lively*sin(g.id);chew=on==='stare'?0:.5*(1-ease(s.t/3));if(on==='stare'&&eye){look=eye;heed=.95*ease(s.t/.35);flare=.35}
   else{if(s.t<dt*1.5)s.look.copy(V(r.x+24*(q()-.5)*2,1.3,r.z-26*q()));look=s.look;heed=.55*ease(s.t/.8)*(1-ease((s.t-s.long+1.6)/1.4))}
   if(s.t>s.long)on==='stare'?go('graze',12+8*q()):decide()
  }else if(on==='walk'){const far=set(towards(s.goal,1.22+.25*lively));up=-.25;if(far<.35){go('graze',14+14*q())}}
  else if(on==='free'){
   // The rope is off. For a moment nothing happens at all.
   up=.95;look=s.look.set(-6,1.4,-46);heed=.85;flare=.55;flag=.35;if(s.t>1.5&&s.blow>4){s.blow=0;w.hears('blow',.9,nose)}if(s.t>2.7){go('trot');s.goal.set(w.gate-6,0,6);tell('free')}
  }else if(on==='trot'){const far=set(towards(s.goal,mix(2.9,3.5,lively)));up=.75;flag=.8;flare=.4;look=s.look.set(-4,1.5,-40);heed=.35;if(far<4.5){s.centre.set(-3,0,-7);s.r=8.6;s.round=0;s.bucked=0;s.pace=mix(4.9,5.6,lively);go('circle')}}
  else if(on==='circle'||on==='orbit'){
   const m=on==='orbit'?dam():undefined;if(m)s.centre.set(m.run.state.x,0,m.run.state.z)
   const dx=r.x-s.centre.x,dz=r.z-s.centre.z,d=hypot(dx,dz)||1;if(s.t<dt*1.5&&on==='circle'){const e=wrap(atan2(-(s.centre.z-r.z),s.centre.x-r.x)-r.heading);s.side=e>0?1:-1}
   // The tangent, drawn in or out until the radius is right. side 1 turns left.
   const a=atan2(dz,dx),h=atan2(-s.side*-1*cos(a),s.side*sin(a))+s.side*clip((d-s.r)*.22,-.9,.9),e=wrap(h-r.heading);speed=(on==='orbit'?3.4+1.7*ease(s.t/2)*Number(s.r>3):s.pace)*Math.sqrt(k);turn=e*2.6+s.side*speed/max(d,s.r*.8)*(abs(e)<1?1:0)
   s.round+=r.speed*dt/s.r;up=.42;flag=.9;flare=.3;pin=.12
   if(on==='circle'&&s.round>(foal?2:3.6)&&s.bucked===0&&r.speed>3.4){s.bucked=1;s.buck=0;tell('bucks');w.hears('blow',.7,nose)}
   if(s.round>(on==='orbit'?PI*(1.5+1.2*sin(g.id)**2):PI*2.35)&&s.buck<0){if(on==='orbit')go('follow');else{s.goal.copy(ahead(7,-1.5));inside(s.goal,6);go('calm')}}
  }else if(on==='wait'){
   // The gate is still shut. It looks over it, puffs, and cannot wait.
   up=.62+.18*sin(t*.7);look=s.look.set(w.gate-7+3*sin(t*.31+g.id*2),1.2,-6);heed=.80;flare=.35+.3*max(0,sin(t*.9));flag=.15*lively;if(s.t>s.long){s.t=0;s.long=4+4*q();s.blow=0;w.hears('blow',.5,nose)}
  }else if(on==='path'){
   const l=plan.legs[0];if(!l)go(plan.then,plan.long);else{
    const last=plan.legs.length===1,dx=l[0]-r.x,dz=l[1]-r.z,far=hypot(dx,dz),e=wrap(atan2(-dz,dx)-r.heading);turn=e*(r.speed>3?1.7:2.1);speed=last&&['nose','roll','stand','graze'].includes(plan.then)?min(l[2],.15+Math.sqrt(2*.9*max(0,far-.1))):l[2];if(abs(e)>.9)speed=min(speed,mix(max(1.3,r.speed*.8),.5,clip((abs(e)-.9)/1.2)))
    const fast=clip((r.speed-1.6)/2.6);up=mix(.10,.42,fast);flag=.95*fast;flare=.35+.2*fast;pin=.10*fast;look=s.look.set(l[0],1.2,l[1]);heed=.3*(1-fast)
    if(l[3]&&s.buck<0&&r.speed>3.2&&far<7){l[3]=false;s.buck=0;tell('bucks');w.hears('blow',.7,nose)}
    if(far<(last&&speed<1.6?.30:.9+.34*r.speed)){plan.legs.shift();if(!plan.legs.length){const f=plan.after;plan.after=undefined;go(plan.then,plan.long);f?.()}}}
  }else if(on==='nose'){
   // Into it with the nose, up to the nostrils, a blow that makes it fly, and the head comes up.
   const dips=1-ease((s.t-s.long+.9)/.5),push=ease((s.t-1.5)/.6);reach=ahead((1.30+.10*push)*k,.05*sin(s.t*2.1));reach.y=w.ground(reach.x,reach.z)+mix(.20,.075,push);near=ease(s.t/1.5)*dips;lip=.5*push*dips;flare=.4+.5*push*dips;up=mix(-.2,.75,1-dips);heed=0
   if(s.t>1.6&&s.blow>s.long*.5){s.blow=0;w.hears('blow',1,nose);s.hope=1}
   if(s.t>s.long){const f=plan.after;plan.after=undefined;s.hope=0;go('stand',3);f?.()}
  }else if(on==='rest'){
   // It smells the place, puts its feet right and folds up. Then the head gets heavy: it sinks until the
   // muzzle is in the grass, and comes up again as if nothing had been.
   const begins=foal?1.3:2.3,u=s.t-begins,n=s.nap,total=foal?curled+n.long+1.9:napping(n);r.neat=u<0
   if(u<0){reach=ahead(1.12*k,.08);reach.y=w.ground(reach.x,reach.z)+.10;near=.9*ease(s.t/1.0)*(1-ease((u+.35)/.35));flare=.4;up=-.2}
   else if(u<total){
    if(foal&&u>curled&&u<n.long){const m=dam();if(m&&hypot(m.run.state.x-r.x,m.run.state.z-r.z)>7)n.long=u}      // she is too far off
    const c=foal||young?curls(u,n.long,g.id%2?1:-1):undefined,m=c?undefined:naps(u,n),press=c?c.press:m!.press,out=m?.out??0,awake=1-ease((s.wary-2.5)/2.5)
    laid={body:c?folded(c,shape):m!.body,press,heave:0,over:0,own:0};bend=c?[c.pull,0,0,0]:m!.neck
    const quiet=press>.98&&awake<.05&&u<total-8;s.sinks=quiet?s.sinks+dt/(9+3*sin(g.id*7)):max(0,s.sinks-dt*2.2);const f=s.sinks%1.35,sinks=ease(f/.92)*(1-ease((f-1.12)/.10))*(1-out)
    up=mix(mix(.10,-.30,press),-.62,sinks);up=mix(up,.55,awake*(1-.8*out));up=mix(up,-.10,out);doze=mix(mix(.12,.75,sinks)*press,1,out)*(1-awake);bend=[bend[0],bend[1],bend[2],bend[3]+.20*press*(1-out)*(1-awake)*(1-.5*sinks)];lip=.4*sinks;out_=out
    if(eye&&awake>0){look=eye;heed=.9*awake*(1-out)}else if(press>.9&&sinks<.1){look=s.look;heed=.30*(1-out)}
    if(!c&&m!.up>=0&&!s.told.has('risen')){s.told.add('risen');s.blow=0;w.hears('blow',.5,nose)}
   }else{if(s.shake>shaking.long+1){s.shake=0}up=.2;if(u>total+(foal?.2:shaking.long)){r.neat=false;go(q()<.5?'stand':'graze',6+6*q())}}
  }else if(on==='roll'){
   // First it smells the place and scrapes at it. Then the knees bend.
   if(s.t<2.2){reach=ahead(1.16*k,.1);reach.y=w.ground(reach.x,reach.z)+.12;near=ease(s.t/1.2);scrape=s.t>.7?max(0,sin((s.t-.7)*4.2)):0;flare=.4}
   else if(s.t<2.2+rolled){const u=rolls(s.t-2.2);laid=u;up=mix(-.30,-.1,u.over);flare=.6*u.over;pin=.85*u.over;bend=u.neck;if(u.phase!==s.was&&(u.phase==='side'||u.phase==='over')){s.blow=0;w.hears('blow',.6,nose)}s.was=u.phase}
   else{if(!s.told.has('rolls')){s.told.add('rolls');s.shake=0;tell('rolls')}up=.35;if(s.t>2.2+rolled+shaking.long+.1){const f=plan.after;plan.after=undefined;go('stand',5);f?.()}}
  }else if(on==='calm'){const far=set(towards(s.goal,1.35));up=mix(.3,-.5,ease(s.t/4));flag=.4*(1-ease(s.t/3));flare=.4*(1-ease(s.t/6));if(far<.4){if(s.blow>3){s.blow=0;w.hears('blow',.6,nose)}go('graze',26);s.next=5;tell('grazes')}}
  else if(on==='come'){
   // Not in a straight line and not in a hurry. It walks up as if by chance.
   // It stops where its lips just reach the hand, wherever it comes from.
   const h=hand??s.goal,d=hypot(h.x-r.x,h.z-r.z),far=max(0,d-1.78*k);set(towards(h,min(1.32+.2*lively,.10+.95*far)));if(far<.10)speed=0
   up=.05+.10*sin(t);if(eye){look=eye;heed=.55}if(far<.12&&abs(turn)<.7){go('hand',7+5*trusts(g));tell('greets');w.hears('nicker',.35,nose)}
   if(s.t>40)go('graze',12)
  }else if(on==='hand'){if(hand){onto(atan2(-(hand.z-r.z),hand.x-r.x),1.1);reach=hand.clone().add(V(0,.018+.012*sin(t*3.1),0));near=.98*ease(s.t/1.4)*(1-ease((s.t-s.long+1.2)/1.2));lip=.75;chew=.25*ease((s.t-2)/2);if(eye){look=eye;heed=.5}up=-.05;flare=.4*(1-ease((s.t-1.5)/1.5))}if(s.t>s.long){hand=undefined;elsewhere(4,5);go('walk')}}
  else if(on==='follow'){const m=dam();if(!m){go('graze',9)}else{const o=m.run.state;if(s.t<dt*1.5){const c=(b:number)=>V(o.x+b*sin(o.heading),0,o.z+b*cos(o.heading));s.hand=free(c(1.25),2,m)||!free(c(-1.25),2,m)?1.25:-1.25}const side=s.hand;s.goal.set(o.x-.55*cos(o.heading)+side*sin(o.heading),0,o.z+.55*sin(o.heading)+side*cos(o.heading));const far=hypot(s.goal.x-r.x,s.goal.z-r.z);set(towards(s.goal,w.still?1.5:far>5?4.4*Math.sqrt(k):far>2?2.6*Math.sqrt(k):max(o.speed*1.05,.9),.25));up=.35;flag=clip(far/6);if(far<.35&&o.speed<.05){onto(o.heading,1.2);if(s.t>1.5)decide()}}}
  else if(on==='drink'){
   // Under her flank, tail going, a push now and then so that more comes.
   const m=dam();if(!m||m.run.state.speed>.25)go('follow');else{
    const o=m.run.state,c=cos(o.heading),n=sin(o.heading),put=(x:number,z:number)=>V(o.x+x*c+z*n,0,o.z-x*n+z*c),spot=put(.36+.30*(1-k),.72+.10*k),h=o.heading+PI-.50,far=hypot(spot.x-r.x,spot.z-r.z)
    if(s.mind<1){set(towards(spot,far>1.6?1.5:.8,.10));if(far<.16||s.t>9){s.mind=1;s.t=0;if(far<.4)tell('drinks')}}else{const off=onto(h,1.4),ud=put(-.40,.24);ud.y=w.ground(ud.x,ud.z)+.90*m.k;if(far>.5)go('follow');else if(off<.35){reach=ud.add(V(.012*sin(t*4.1),.022*sin(t*2.3)+.03*max(0,sin(t*.9))**8,0));near=.97*ease(s.t/1.8);pin=.8*near;chew=.7*near;lip=.4;s.hope=near}}
    if(s.t>s.long&&s.mind>=1){s.mind=0;go('stand',3+4*q())}}
   if(s.doing!=='drink'){s.mind=0;s.hope=0}
  }else if(on==='pair'){const m=w.others().find(o=>o.run!==run&&!o.foal&&!['circle','come','hand','free','trot'].includes(o.s.doing));if(!m)go('graze',12);else{
    // Head to tail beside a friend: each keeps the flies off the other's face.
    const o=m.run.state,c=cos(o.heading),n=sin(o.heading),at=(x:number,z:number)=>s.goal.set(o.x+x*c+z*n,0,o.z-x*n+z*c),x=(r.x-o.x)*c-(r.z-o.z)*n,z=(r.x-o.x)*n+(r.z-o.z)*c
    // It comes from the front and round the side, never through its friend.
    if(z<.6&&x<3)at(x<-2.6||z<-2.2?4.4*Math.sign(x+.1):4.6,x<-2.6?1.4:z<0?-2.6:1.4);else if(x>1.6&&z<1.6)at(1.7,1.7);else at(.15,1.15);inside(s.goal,1.6)
   
    const near=hypot(o.x+.15*c+1.15*n-r.x,o.z-.15*n+1.15*c-r.z)<.45
    const far=near?.1:hypot(s.goal.x-r.x,s.goal.z-r.z)+.5;if(!near)set(towards(s.goal,1.15,.1));else onto(o.heading+PI,1.0);up=-.35;doze=far<.5?.55*ease((s.t-4)/6):0;if(s.t>s.long+(far>.5?20:0))decide()}}
  // And whoever stands in the way is given room, also by one that only eats.
  if(speed>0&&on!=='come'&&on!=='path'&&!(on==='follow'&&s.t>5))for(const o of w.others()){if(o.run===run||o.g.id===g.dam||o.g.dam===g.id)continue;const ox=o.run.state.x-r.x,oz=o.run.state.z-r.z,d=hypot(ox,oz),side=wrap(atan2(-oz,ox)-r.heading);if(d<2.7+max(0,r.speed-1.5)*1.1&&abs(side)<(d<2.7?1.15:.6)&&!(on==='pair'&&d>1.0&&abs(side)>.5)){speed=d<(foal?1.35:2.1)?0:min(speed*.6,1.2);if(d<2.4){turn=side>0?-1:1;if(on==='graze')s.hope=-Math.sign(side)*1.4}else if(d>2.7){turn+=side>0?-.9:.9;if(on==='orbit'&&d<5)go('follow')}}}
  // Too close: a step to the side. The feet follow the body by themselves.
  if(r.speed>0)for(const o of w.others()){if(o.run===run||o.g.id===g.dam||o.g.dam===g.id)continue;const ox=r.x-o.run.state.x,oz=r.z-o.run.state.z,d=hypot(ox,oz)||1;if(d<1.35){const b=dt*3.2*(1.35-d)/d;r.x+=ox*b;r.z+=oz*b}}
  // The rails: whoever comes near them turns back into the field, in good time.
  if(speed>0&&on!=='hand'&&on!=='path'&&!(on==='come'&&w.gate!==undefined)&&r.z<w.box.z1){const p=ahead((1.5+.3*r.speed*r.speed)*k),b=w.box,m=on==='graze'?1.2:foal?1:1.7;if(p.x<b.x0+m||p.x>b.x1-m||p.z<b.z0+m||p.z>b.z1-m){if(on==='graze'){s.step=speed=0;elsewhere(6);go('walk')}const e=wrap(atan2(r.z+18,-r.x)-r.heading);turn=clip(e*2,-1.5,1.5);speed=min(speed,mix(3,.5,clip(abs(e)/1.6)))}}
  // A foal that has lost its mother from its side runs after her.
  if(on==='orbit'){const m=dam();if(!m||hypot(m.run.state.x-r.x,m.run.state.z-r.z)>s.r+5)go('follow')}
  if(foal&&(on==='graze'||on==='stand')){const m=dam();if(m&&hypot(m.run.state.x-r.x,m.run.state.z-r.z)>6.5)go('follow')}
  // --- one kick for joy, in the middle of the canter
  if(s.buck>=0){s.buck+=dt;if(s.buck>.92)s.buck=-1;speed=min(speed,r.speed)*.985}
  run.settle(dt,r.speed===0&&(on==='stand'||on==='pair')&&s.t>2.5&&!feetBusy()?(floor(t/19)%2?0:2):-1);run.step(dt,speed,turn)
  const legs=run.wish(t,g.who.seed),b=s.buck>=0?kick(legs,s.buck):undefined,go_=clip(r.speed/2.2),fly=max(0,sin(t*.83+.9*sin(t*.37+g.id)))**2*sin(t*6.6)*(1-.7*w.cold)*(1-go_)
  s.tail=mix(s.tail,flag*(r.speed>1.6?1:.6),1-exp(-dt*3));const shook=s.shake<shaking.long?shakes(s.shake):undefined
  const wish:Wish={...legs,level:clip(up+(shook?.level??0),-1,1),heed,near,chew,lip,pin:max(pin,b?.6:0,shook?.pin??0),flare:flare+.9*exp(-s.blow*s.blow*1.4),blow:.5*go_+.3*flare,doze,
   ...(reach?{reach}:{}),...(look?{look}:{}),...(scrape>0?{stamp:[1,scrape] as [number,number]}:{}),
   bend:[legs.bend![0]+bend[0]+(b?.neck??0)+(shook?.bend[0]??0),bend[1]+.10*r.turning*go_+(shook?.bend[1]??0),bend[2]+(shook?.bend[2]??0),(legs.bend![3]??0)+bend[3]+(b?.nod??0)+(shook?.bend[3]??0),bend[4]??0],
   ...(shook?{sway:legs.sway!.map((v,i)=>v+shook.sway[i]) as typeof legs.sway,shut:shook.shut}:{}),
   wag:[(shook?.wag[0]??0)+.55*fly+.10*sin(t*1.1+g.id)*(1-s.tail)+(s.hope>.5&&s.doing==='drink'?.7*sin(t*13):0),.62*s.tail+(b?.tail??0)+(s.doing==='drink'?.3*s.hope:0),young?mix(.62,1,clip((k-.8)/.2)):1]}
  if(laid){wish.place!.y+=(w.deep??0)*(laid.press+.9*laid.over);delete wish.feet;delete wish.sway;wish.body=laid.body;wish.own=laid.own;if(on==='rest'){wish.place!.y+=.035*out_;wish.shut=out_;wish.wag=[.35*fly*laid.press*(1-out_),.10+.25*out_,wish.wag![2]??1]}else{wish.shut=.55*laid.over;wish.open=.10*laid.over;wish.wag=[.5*laid.heave,.1+1.25*laid.over,1]}}
  dusty(dt,laid,s.down);s.down=laid?laid.press:0;s.heave=laid?laid.heave:0;pose=horse.pose(t,calm(dt,wish));muzzle.copy(horse.lips).applyMatrix4(pose.face).applyMatrix4(pose.root);nose.copy(muzzle);face.set(1.20,1.80,0).applyMatrix4(pose.face).applyMatrix4(pose.root)
 }
 const feetBusy=()=>run.feet.some(f=>f.flying)
 // Head down, back up, both hind feet out behind as high as the rump, and down
 // again before the next stride.
 function kick(l:ReturnType<Runner['wish']>,t:number){
  const up=ease(t/.20)*(1-ease((t-.40)/.34)),out=ease((t-.12)/.17)*(1-ease((t-.36)/.30)),low=ease(t/.18)*(1-ease((t-.50)/.40)),r=run.state,c=cos(r.heading),n=sin(r.heading)
  l.sway![4]-=.42*up;l.sway![1]+=.10*up;l.sway![3]+=.10*out*s.side
  for(const i of [0,2]){const f=l.feet![i],side=(i?1:-1)*.13*k,far=mix(-.70,-1.62,out)*k,p=V(r.x+far*c+side*n,r.y+mix(.42,1.28,out)*k,r.z-far*n+side*c),a=ease(t/.16)*(1-ease((t-.60)/.30));f.at.lerp(p,a);f.flex=mix(f.flex,mix(1.2,2.05,out),a)}
  for(const i of [1,3]){const f=l.feet![i],a=.9*up,side=(i===3?1:-1)*.12*k,x=(.60+(i===1?.12:-.10))*k,p=V(r.x+x*c+side*n,r.y,r.z-x*n+side*c);p.y=f.at.y*(1-a)+w.ground(p.x,p.z)*a;f.at.lerp(p,a*.8);f.at.y=p.y;f.flex*=1-a}
  return {neck:-.52*low,nod:-.20*low+.25*up,tail:.9*out}
 }
 return {g,horse,run,s,k,foal,young,nose,face,get pose(){return pose},go,tick,along,
  // Somebody at the fence holds out a hand, or walks in.
  call(from:T.Vector3,at:T.Vector3,to:T.Vector3){eye=from;const trust=trusts(g)
   // Nobody gets up for a hand. It only lifts its head.
   if(s.doing==='rest'){s.wary=0;tell('stays');return false}
   if(['free','trot','circle','orbit','drink'].includes(s.doing)&&trust<.8)return false
   if(trust>=.5&&!(foal&&trust<.65)){hand=at;s.goal.copy(to);go('come');tell('comes');return true}
   go('stare',2.6+2.5*(1-trust));tell('stays');return false},
  // It lay down before you came.
  lay(){if(!may())return false;rest();s.t=8+6*q();return true},
  watch(from:T.Vector3){eye=from},
  get here(){return V(run.state.x,run.state.y,run.state.z)}}
}
