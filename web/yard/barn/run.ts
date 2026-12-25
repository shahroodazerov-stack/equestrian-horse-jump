// A horse that goes where it likes. It has a place, a heading and a speed, and
// four feet that remember where they stand. A foot on the ground does not move
// until the gait lifts it, so nothing slides, whatever the horse decides in the
// meantime. The gait follows from the speed: walk, trot and canter pass into
// each other because the moments at which the feet land move, and nothing jumps.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {bearingToe} from '../../hoof'
import {ease,type Foot,type Wish} from '../loose'

const {PI,sin,cos,atan2,min,max,abs,hypot,exp,sqrt}=Math
type Four=[number,number,number,number]
// Shares of the stride at which each foot lands, near hind, near fore, off hind,
// off fore. The canter is written for either lead, in the clock of the trot, so
// that its first hind foot is the one that would have landed anyway.
const walkBeat:Four=[0,.25,.5,-.25],trotBeat:Four=[0,.5,.5,0],leads:Record<-1|1,{beat:Four,first:number}>={[-1]:{beat:[-.21,.05,.5,-.21],first:.5},1:{beat:[0,.29,.29,.55],first:0}}
export const paces={
 walk:{stride:(v:number)=>.74+.64*v,down:.65,lift:[.072,.090],flex:[.86,1.02],rise:.016,pitch:.012,roll:.022,side:.018,heel:.34},
 trot:{stride:(v:number)=>1.50+.37*v,down:.41,lift:[.13,.17],flex:[1.02,1.36],rise:.040,pitch:.008,roll:.010,side:.007,heel:.40},
 canter:{stride:(v:number)=>1.75+.345*v,down:.37,lift:[.17,.23],flex:[1.10,1.48],rise:.052,pitch:.074,roll:.016,side:.010,heel:.42}
}
const w3=(v:number)=>{const canter=ease((v-3.75)/.75),trot=ease((v-1.72)/.62)*(1-canter);return {canter,trot,walk:1-canter-trot}}
const swing=(u:number)=>{const x=clip(u);return x*x*x*(x*(6*x-15)+10)*.42+ease(x)*.58}
const wrap=(a:number)=>atan2(sin(a),cos(a))
type Limb={at:T.Vector3,from:T.Vector3,yaw:number,turn:number,u:number,took:number,flying:boolean,late:number,lone:boolean,high:number}
export type Runner=ReturnType<typeof runner>
// `k` is how long its legs are beside those of a grown horse of standard size. With `turns`
// it also steps when it turns round without getting anywhere, as in a box.
export function runner(o:{x:number,z:number,heading:number,k:number,ground:(x:number,z:number)=>number,turns?:boolean,landed?:(foot:number,at:T.Vector3,speed:number,yaw:number)=>void}){
 const {k,ground}=o,s={x:o.x,z:o.z,heading:o.heading,speed:0,turning:0,phase:0,lead:-1 as -1|1,lean:0,rest:0,resting:-1,stood:9,going:0,graze:0,neat:false,tilt:[0,0] as [number,number],y:ground(o.x,o.z)}
 const at=(i:number,x:number,z:number,h:number,ahead=0)=>{const fore=i%2===1,a=((fore?.699:-.710)+bearingToe+ahead)*k,b=(i<2?-1:1)*((fore?.112:.110)+.034*(1-min(1,s.speed/1.5)))*k;return V(x+a*cos(h)+b*sin(h),0,z-a*sin(h)+b*cos(h))}
 const feet=[0,1,2,3].map(i=>{const p=at(i,o.x,o.z,o.heading);p.y=ground(p.x,p.z);return {at:p,from:p.clone(),yaw:o.heading,turn:o.heading,u:1,took:.5,flying:false,late:0,lone:false,high:0} as Limb}) as [Limb,Limb,Limb,Limb]
 // Where the middle of the horse will be in so many seconds.
 const soon=(t:number)=>{const h=s.heading+s.turning*t*.5,d=s.speed*t;return {x:s.x+d*cos(h),z:s.z-d*sin(h),h:s.heading+s.turning*t}}
 function lift(i:number,took:number,lone=false){const f=feet[i];if(f.flying)return;f.flying=true;f.u=0;f.took=took;f.lone=lone;f.from.copy(f.at);f.turn=f.yaw;f.high=0}
 return {
  state:s,feet,k,
  get flying(){return feet.filter(f=>f.flying).length},
  // `speed` is what it wants, `turn` how fast it would like to turn, in radians a second.
  step(dt:number,speed:number,turn:number,push=1){
   const v0=s.speed;s.speed=max(0,v0+clip(speed-v0,-(1.3+.45*v0)*dt*push,(1.15+.35*v0)*dt*push));if(s.speed<.02&&speed<=0)s.speed=0
   const g=w3(s.speed/sqrt(k)),mostTurn=mix(.95,max(.5,s.speed/4.4),clip(s.speed/2));s.turning+=clip(clip(turn,-mostTurn,mostTurn)-s.turning,-2.2*dt,2.2*dt)
   const mid=s.heading+s.turning*dt*.5;s.x+=s.speed*dt*cos(mid);s.z-=s.speed*dt*sin(mid);s.heading=wrap(s.heading+s.turning*dt)
   // It takes the lead of the side to which it turns, and only while it is not cantering yet.
   if(g.canter<.05&&abs(s.turning)>.05)s.lead=s.turning>0?-1:1
   const v=s.speed/sqrt(k),stride=(paces.walk.stride(v)*g.walk+paces.trot.stride(v)*g.trot+paces.canter.stride(v)*g.canter)*k,about=o.turns?.62*k*abs(s.turning)*(1-g.trot-g.canter):0,rate=max(s.speed,about)>.01?max(s.speed,about)/stride:0,l=leads[s.lead]
   s.phase=(s.phase+rate*dt)%1;s.going=mix(s.going,clip(max(s.speed,about)/.7),min(1,dt*7));s.stood=rate>0?0:s.stood+dt
   const down=mix(.76,paces.walk.down,clip(v/1.1))*g.walk+paces.trot.down*g.trot+paces.canter.down*g.canter,move=(i:number,p:'lift'|'flex')=>{const j=i%2;return paces.walk[p][j]*g.walk*mix(.5,1,clip(v/1.0))+paces.trot[p][j]*g.trot+paces.canter[p][j]*g.canter}
   feet.forEach((f,i)=>{
    const beat=walkBeat[i]*g.walk+trotBeat[i]*g.trot+l.beat[i]*g.canter,u=((s.phase-beat)%1+1)%1
    if(!f.flying){
     const share=u/down;f.late=rate>0?mix(f.late,ease((share-.72)/.28)*clip(s.speed/.8),min(1,dt*30)):f.late*exp(-dt*5)
     // It leaves when its time is over, or when the horse has gone too far from it.
     const p=soon(0),far=hypot(...(q=>[q.x-f.at.x,q.z-f.at.z] as const)(at(i,p.x,p.z,p.h)))
     if(rate>0&&u>down&&u<.97)lift(i,clip((1-u)/rate,.13,.62));else if(far>.62*k*(1+.25*g.canter)&&rate>0)lift(i,.22)
     return
    }
    f.u=min(1,f.u+dt/f.took)
    const left=(1-f.u)*f.took,p=soon(left+(rate>0?down/rate*.5:0)),to=at(i,p.x,p.z,p.h,(i%2?.02:.06)*g.canter);to.y=ground(to.x,to.z)
    const e=swing(f.u),up=sin(PI*Math.pow(f.u,.82));f.at.lerpVectors(f.from,to,e);f.high=(f.lone?.055:move(i,'lift'))*k*up*up;f.yaw=f.turn+wrap(p.h-f.turn)*e
    if(f.u>=1){f.flying=false;f.high=0;f.late=0;f.at.copy(to);f.yaw=p.h;o.landed?.(i,f.at,s.speed,f.yaw)}
   })
   // Standing: whoever stands badly puts one foot after the other where it belongs.
   if(rate===0&&s.stood>.35&&!feet.some(f=>f.flying)){
    let worst=-1,most=s.neat?.012*k:s.graze>.5?.30*k:.15*k      // before it lies down it stands square
    feet.forEach((f,i)=>{if(i===s.resting)return;const p=at(i,s.x,s.z,s.heading,s.graze>.5&&i===1?.14:s.graze>.5&&i===3?-.12:0),d=hypot(p.x-f.at.x,p.z-f.at.z);if(d>most){most=d;worst=i}})
    if(worst>=0)lift(worst,.50,true)
   }
   // Leaning into the bend, as every body does that runs in a circle.
   s.lean+=(clip(-s.speed*s.turning/9.81,-.30,.30)*.85-s.lean)*min(1,dt*5)
   const c=cos(s.heading),q=sin(s.heading),h=(a:number,b:number)=>ground(s.x+a*c+b*q,s.z-a*q+b*c),front=h(.7*k,0),back=h(-.7*k,0)
   s.y+=((front+back)/2-s.y)*min(1,dt*12);s.tilt[0]+=(atan2(front-back,1.4*k)-s.tilt[0])*min(1,dt*6)
  },
  // What the horse on the screen is told about its legs and its trunk.
  wish(t:number,seed:number):Pick<Wish,'place'|'heading'|'feet'|'sway'|'bend'>{
   const v=s.speed/sqrt(k),g=w3(v),a=s.going,p=2*PI*s.phase,canter=2*PI*(s.phase-leads[s.lead].first),two=2*p,still=1-a,l=s.lean
   const pitch=g.walk*paces.walk.pitch*sin(two+.9)*a+g.trot*paces.trot.pitch*sin(two)*a+g.canter*paces.canter.pitch*cos(canter-.75)
   const rise=a*(g.walk*paces.walk.rise*cos(two-.9)+g.trot*paces.trot.rise*cos(two+.55)+g.canter*paces.canter.rise*cos(canter+.80))-.010*a
   const roll=a*(paces.walk.roll*g.walk*sin(p+.2)+paces.trot.roll*g.trot*sin(p)+paces.canter.roll*g.canter*sin(canter)*s.lead)+l+.014*still*sin(t*.41+seed*3)+(s.resting>=0?(s.resting?-1:1)*.030*s.rest:0)
   const side=a*(paces.walk.side*g.walk*sin(p+.5)+paces.trot.side*g.trot*sin(p))-1.16*l*.92+.012*still*sin(t*.37+seed*5)+(s.resting>=0?(s.resting?-1:1)*.030*s.rest:0)
   // The neck does not nod with the trunk. At the canter it is highest in the air.
   const nod:[number,number,number,number]=[g.canter*(2.2*pitch+.075*cos(canter+.75))+g.trot*a*.022*cos(two-.7),0,0,-g.canter*.070*cos(canter-.70)]
   return {place:V(s.x,s.y,s.z),heading:s.heading,sway:[.006*a*g.walk*sin(two+.4),rise,side,roll,pitch+s.tilt[0],a*.018*(g.walk*sin(p+1.9)+.4*g.trot*sin(p))+.05*g.canter*s.lead*-1],bend:nod,
    feet:feet.map((f,i)=>{
     const fore=i%2,gaitFlex=(paces.walk.flex[fore]*g.walk*mix(.55,1,clip(v/1.0))+paces.trot.flex[fore]*g.trot+paces.canter.flex[fore]*g.canter),heel=paces.walk.heel*g.walk+paces.trot.heel*g.trot+paces.canter.heel*g.canter
     if(f.flying){const u=f.u,full=f.lone?.5:gaitFlex;return {at:V(f.at.x,f.at.y+f.high,f.at.z),flex:heel*(f.lone?0:1)*(1-ease(u*1.1))+full*sin(PI*Math.pow(u,.70))-.12*full*ease((u-.70)/.16)*(1-ease((u-.9)/.1)),yaw:f.yaw}}
     // A hind foot that rests stands on its toe.
     const r=i===s.resting?s.rest:0;return {at:f.at.clone(),flex:heel*f.late+.62*r,yaw:f.yaw}
    }) as [Foot,Foot,Foot,Foot]}
  },
  // Let one hind leg rest, or -1 for none. It is unloaded and loaded slowly.
  settle(dt:number,leg:number){if(s.resting!==leg){s.rest=max(0,s.rest-dt/.9);if(s.rest===0)s.resting=leg}else if(leg>=0)s.rest=min(1,s.rest+dt/1.4);else s.rest=0}
 }
}
