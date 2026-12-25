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
 pace:.46,rise:.011           // metres to a step, and how high the head comes with it
}
export type Eye=ReturnType<typeof eye>
export function eye(seed=1){
 const s={t:seed*3.7,foot:1,from:1,since:9,long:6,side:0,walked:0,going:0,dip:0,focus:0},look=V(),last=V(),right=V(),ahead=V(),away=V(),was=V();let fresh=true
 return {
  get state(){return s},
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
