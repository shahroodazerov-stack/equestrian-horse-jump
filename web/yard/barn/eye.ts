// The eye of somebody who stands there on two legs. Breath, weight that goes
// from one foot to the other, a head that leads while the hand follows, a step
// when one goes along the horse. Everything small and slow: nobody may notice
// it, and nobody may feel sick. Where movement is not wanted, all of it rests.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import type {Lens} from './stage'
const {PI,sin,abs,exp,sign,max,min,hypot}=Math
const soft=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
export const steady=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches
const feel={
 breath:.0026,every:4.1,      // metres up and down, seconds for one breath
 weight:.013,stands:[5.5,10], // metres from foot to foot, seconds on one of them
 roll:.0052,                  // three tenths of a degree at the most
 leads:.085,lean:.055,        // how much of the way to the hand the look and the head go
 pace:.46,rise:.011,          // metres to a step, and how high the head comes with it
 // Leaning in. The hand may go so far, without and with reduced motion, before the
 // eye comes after it. `turns` is how far the look goes round to it as well.
 rests:[.13,.34],swift:2.3,turns:.20
}
// How near the eye goes to a hand, and how wide it sees there. Upright on a phone
// there is little room beside the hand, so one keeps farther back.
export const nearness=(near:number,fov:number,aspect:number)=>{const u=clip((1.25-aspect)/.75);return {near:near*mix(1,1.55,u),fov:mix(fov,Math.max(fov,58),u)}}
export type Eye=ReturnType<typeof eye>
export function eye(seed=1){
 const s={t:seed*3.7,foot:1,from:1,since:9,long:6,side:0,walked:0,going:0,dip:0,focus:0},look=V(),last=V(),right=V(),ahead=V(),away=V(),was=V(),lean={by:0,at:V(),off:V(),v:V(),bend:V(),bv:V(),goal:V(),d:V(),known:false};let fresh=true
 // A weight on a spring that does not swing back.
 const follow=(x:T.Vector3,v:T.Vector3,goal:T.Vector3,w:number,dt:number)=>{v.addScaledVector(away.subVectors(goal,x),w*w*dt).multiplyScalar(1/(1+2*w*dt+w*w*dt*dt));x.addScaledVector(v,dt)}
 return {
  get state(){return s},get leans(){return lean.by},
  // The whole of you leans in to where the hand works, until the eye is `near`
  // metres from it. The eye goes along the line on which it sees the hand, so the
  // coat under the pointer stays the same one and only comes nearer. It follows a
  // middle that does not stir as long as the strokes are short. `by` 0 to 1 is how
  // much of it is wanted, `keep` may push the eye back out of what it must not enter.
  // `quick` is for whoever goes down a leg: the eye comes after the hand at once.
  close(dt:number,lens:Lens,o:{hand?:T.Vector3,by:number,near:number,fov?:number,turns?:number,quick?:number,still?:boolean,keep?:(p:T.Vector3)=>void}):Lens{
   const {hand}=o,calm=o.still??steady(),want=hand?o.by:0,soon=calm?0:o.quick??0,w=feel.swift*(calm?.6:1)*(1+.7*soon);lean.by+=(want-lean.by)*(1-exp(-dt*(want>lean.by?1.5+2*soon:.55)))
   if(hand){
    if(!lean.known||lean.by<.02){lean.at.copy(hand);lean.known=true}
    const d=lean.d.subVectors(hand,lean.at),far=d.length(),rests=feel.rests[calm?1:0]*(1-.75*soon);if(far>rests)lean.at.addScaledVector(d,(far-rests)/far*(1-exp(-dt*(2.4+3*soon))))
   }
   if(!lean.known)return lens
   const d=lean.d.subVectors(lean.at,lens.from),far=d.length(),before=hand?hand.distanceTo(lens.from):0;lean.goal.copy(d).multiplyScalar(max(0,far-o.near)/max(far,1e-3)*lean.by);follow(lean.off,lean.v,lean.goal,w,dt)
   // The look comes round a little too, square to the way one looks.
   ahead.subVectors(lens.to,lens.from);const long=ahead.length();ahead.divideScalar(long);lean.goal.copy(d).multiplyScalar(long/max(.3,d.dot(ahead))).addScaledVector(ahead,-long).clampLength(0,.6*long).multiplyScalar((o.turns??feel.turns)*lean.by);follow(lean.bend,lean.bv,lean.goal,w,dt)
   lens.from.add(lean.off);if(o.keep){was.copy(lens.from);o.keep(lens.from);lens.to.add(was.subVectors(lens.from,was))}lens.to.add(lean.off).add(lean.bend)
   if(o.fov)lens.fov=mix(lens.fov,o.fov,lean.by)
   if(hand&&lens.focus)lens.focus=max(.2,lens.focus+hand.distanceTo(lens.from)-before);return lens
  },
  // The lens of the scene comes in, and goes out as a head carries it. `hand` is
  // what the hand touches, `mind` how much one looks at it, `still` rests it all.
  see(dt:number,lens:Lens,o:{hand?:T.Vector3,mind?:number,still?:boolean,much?:number,face?:T.Vector3,turns?:number}={}):Lens{
   const {hand,mind=1}=o;ahead.subVectors(lens.to,lens.from);const far=ahead.length();ahead.divideScalar(far);right.set(-ahead.z,0,ahead.x).normalize()
   // Sharp is what the hand touches. The eye needs a moment to get there.
   const want=hand&&mind>.01?mix(far,hand.distanceTo(lens.from),mind):lens.focus??far;s.focus=fresh?want:s.focus+(want-s.focus)*(1-exp(-dt*5));lens.focus=s.focus
   if(o.still??steady()){last.copy(lens.from);fresh=false;lens.roll=0;return lens}
   const much=o.much??1;s.t+=dt;s.since+=dt
   // How far the scene itself has carried you. That is walked and not slid.
   if(!fresh){was.subVectors(lens.from,last);const v=hypot(was.x,was.z);if(v<.2){s.walked+=v;s.going+=((v/max(dt,1e-4)>.08?1:0)-s.going)*(1-exp(-dt*6))}}
   last.copy(lens.from)
   if(s.since>s.long){s.from=s.side;s.foot=-s.foot;s.since=0;s.long=mix(feel.stands[0],feel.stands[1],.5+.5*sin(s.t*12.9898))}
   s.side=mix(s.from,s.foot,soft(s.since/2.1))
   const breath=sin(2*PI*s.t/feel.every)+.25*sin(4*PI*s.t/feel.every+.6),settle=s.side*(1-.12*s.side*s.side),step=s.walked/feel.pace*PI,lift=abs(sin(step))*s.going
   // The hip goes down a little on the side that rests.
   lens.from.addScaledVector(right,much*(feel.weight*settle+.007*s.going*sin(step)+.0016*sin(s.t*.83)))
   lens.from.y+=much*(feel.breath*breath-.0035*(1-s.side*s.side)+feel.rise*(lift-.5*s.going)+.0010*sin(s.t*1.31+1))
   lens.from.addScaledVector(ahead,much*.0035*sin(s.t*.47+2))
   lens.to.addScaledVector(right,much*(feel.weight*.55*settle+.0022*sin(s.t*.61))).y+=much*(.0010*breath+.0020*sin(s.t*.53+1))
   lens.roll=much*clip(feel.roll*.62*settle+.0016*s.going*sin(step),-feel.roll,feel.roll)
   // The head goes where the hand is going, before the body does.
   away.set(0,0,0);if(hand)away.subVectors(hand,lens.to).multiplyScalar(mind).clampLength(0,.55)
   // Up to his face when he has something to say.
   if(o.face&&o.turns)away.lerp(was.subVectors(o.face,lens.to).clampLength(0,.8),clip(o.turns)*.75)
   look.lerp(away,fresh?1:1-exp(-dt*1.9));lens.to.addScaledVector(look,feel.leads*much*far/max(.4,far));lens.from.addScaledVector(right,feel.lean*much*look.dot(right));lens.from.y+=feel.lean*much*min(.25,look.y);void sign
   fresh=false;return lens
  }
 }
}
