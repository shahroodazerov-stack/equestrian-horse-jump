// The light seat between the fences. Nobody rides a course of 1.60 m sitting down: he stands in the irons, the
// seat a hand's breadth over the leather or only brushing it, the trunk 20 to 35 degrees in front of the upright,
// and his hips stay where they are while the back of the horse comes up to them and sinks away again. He sits
// down for a reason: a short turn, a half-halt, a horse held together, the last strides when he has to wait,
// a horse that fights the hand. In show jumping, from this version of the riding on:
export const standsFrom=26
// The career still rides 25 (measured in web/career/riding.ts), its Grand Prix too. Everything here works on 25 as
// well: 25 in this line, and the career stands in the irons, and so do the rides of 25 that somebody has saved.
//
// How much he stands is read from the state of one tick and from the springs of his own aids (ride-aids.ts):
// nothing here remembers anything. The numbers that leap (Miss, Mood, Left) are left alone. The distance to the
// fence leaps only where the landing holds him anyway.
import {clip} from '../mesh'
import {St} from '../../content/ride-events'
import type {Aids} from './ride-aids'
import type {Bearing,Bears} from './ride-state'
const {max,min,abs}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}

// ---- Six people stand up ------------------------------------------------------------
// most, least: how far out of the saddle he is with nothing to do, and what is left of it when he sits down.
// lean: how much further in front of the upright than in the full seat, radians. gap: metres between seat and
// leather in the middle of the stride. hinge: how much the hip opens and closes with the stride. loin: how much
// of that stays in the loin and does not reach the shoulders. waits: how far he sits down for the last strides.
// What the lens behind him sees of it. elbow: how far out he carries them, metres. shoulders: how high. sway: how much
// the trunk goes from side to side with the stride, radians. crook: how much he always hangs to one side.
// breath: how far his elbows go out and in with the stride, metres.
type Manner={most:number,least:number,lean:number,gap:number,hinge:number,loin:number,waits:number,back:number,elbow:number,shoulders:number,sway:number,crook:number,breath:number}
const six:readonly Manner[]=[
 {most:.92,least:.02,lean:.22,gap:.034,hinge:1.00,loin:.62,waits:.50,back:0,elbow:.004,shoulders:-.004,sway:.022,crook:.01,breath:.005},      // Elena, soft and near the leather
 {most:1.0,least:.10,lean:.18,gap:.056,hinge:1.35,loin:.40,waits:.22,back:.012,elbow:.052,shoulders:0,sway:.062,crook:-.03,breath:.023},   // Marcus, far forward and lively
 {most:1.0,least:.12,lean:.22,gap:.070,hinge:.40,loin:.15,waits:.18,back:.004,elbow:-.012,shoulders:.024,sway:0,crook:.046,breath:.001},    // Marta stands on stiff knees
 {most:.90,least:0,lean:.13,gap:.032,hinge:.70,loin:.60,waits:.66,back:.004,elbow:.022,shoulders:-.01,sway:.01,crook:0,breath:.003},      // Halvard, tall, waits for the horse
 {most:1.0,least:.45,lean:.18,gap:.058,hinge:1.20,loin:.50,waits:.12,back:0,elbow:.03,shoulders:.004,sway:.056,crook:-.012,breath:.018},      // Luana is never quite in the saddle
 {most:1.0,least:0,lean:.20,gap:.047,hinge:.90,loin:.60,waits:.45,back:.004,elbow:-.004,shoulders:-.014,sway:0,crook:0,breath:.003}       // Valentin, as in the book
]
export type Light={up:number}&Omit<Manner,'most'|'least'|'waits'>
export function standing(s:Float32Array,a:Aids|undefined,b:Bears,who:number,bend:number):Light{
 const h=six[who]??six[0],v=s[4],d=s[19]>=0?0:s[21]
 // s[21]: metres to the fence. In the air he has just come to it.
 // Below the pace of a course he sits, and in the walk and the trot there is a seat of its own.
 const pace=smooth((v-3.6)/1.5)
 // Reasons to sit down, each from 0 to 1. Whoever holds both reins and sits up means it.
 const turn=smooth((abs(bend)-.42)/.50),held=smooth((s[St.Frame]-.66)/.34),near=1-smooth((d-3.5)/6.5)
 const sits=a?clip(-a.hips*1.15-.05):0,takes=a?clip((min(a.left,a.right)-.58)/.40):0,forward=a?clip(a.hips):0
 const against=smooth(b.against*1.2),back_=b.long
 const down=1-(1-.52*turn)*(1-.42*held)*(1-h.waits*near)*(1-.95*sits)*(1-.40*takes)*(1-.85*against)*(1-.5*back_)
 const full=max(0,h.most+.12*forward+.10*min(2,s[St.Perch]))
 // Out of a landing he opens first and looks up for the next fence, and then he goes forward again.
 const opens=!a?1:s[19]>=0?1-.45*smooth(s[19]):.55+.45*smooth((a.since-.40)/.55)
 return {up:pace*max(h.least*full*(1-.9*sits),full*(1-down)),lean:h.lean*opens,gap:h.gap,hinge:h.hinge,loin:h.loin,back:h.back,elbow:h.elbow,shoulders:h.shoulders,sway:h.sway,crook:h.crook,breath:h.breath}
}
// The same man from behind: it comes on top of what the horse does to him (ride-state.ts).
export function mannered(p:Bearing,l:Light,phase:number,canter:number):Bearing{
 const on=canter*min(1,l.up),wave=l.sway*(Math.cos(phase-3.4)+.25*Math.cos(2*phase-1))
 p.sway+=on*(l.crook+wave);p.across-=on*.10*(l.crook+wave);p.face-=on*.55*(l.crook+wave);p.shoulders[1]+=on*l.shoulders
 // His elbows breathe with it, in time with those of ride-behind.ts.
 for(const i of [0,1])p.elbow[i]+=on*(l.elbow+l.breath*Math.cos(phase+.40-.30*i))
 return p
}
