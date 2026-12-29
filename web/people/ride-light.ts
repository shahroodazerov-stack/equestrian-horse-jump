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
import {goesBy} from '../horse/gait-change'
import type {Aids} from './ride-aids'
import type {Bearing,Bears} from './ride-state'
const {max,min,abs}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}

// ---- Six people stand up ------------------------------------------------------------
// most, least: how far out of the saddle he is with nothing to do, and what is left of it when he sits down.
// lean: how much further in front of the upright than in the full seat, radians. gap: metres between seat and
// leather in the middle of the stride. hinge: how much the hip opens and closes with the stride. loin: how much
// of that stays in the loin and does not reach the shoulders. waits: how far he sits down for the last strides.
// What the lens behind him sees of it, and at eight metres that has to be a hand's breadth, or six people are one.
// elbow: how far out he carries them, metres. shoulders: how high. sway: how much
// the trunk goes from side to side with the stride, radians. crook: how much he always hangs to one side.
// breath: how far his elbows go out and in with the stride, metres. round: how much rounder his back is than the hip
// asks for, below nought he hollows it. chin, tilt: how he carries the head, up and to one side. heel: how far down.
// fists: he carries them further on, higher and wider by this.
type Manner={most:number,least:number,lean:number,gap:number,hinge:number,loin:number,waits:number,back:number,elbow:number,shoulders:number,sway:number,crook:number,breath:number,round:number,chin:number,tilt:number,heel:number,fists:readonly [number,number,number]}
const six:readonly Manner[]=[
 // Elena, soft and near the leather: the most upright of them, everything close to her, the heel deep.
 {most:.92,least:.02,lean:.165,gap:.016,hinge:1.00,loin:.66,waits:.50,back:0,elbow:-.012,shoulders:-.020,sway:.016,crook:.01,breath:.004,round:-.03,chin:.02,tilt:0,heel:.07,fists:[0,0,0]},
 // Marcus, far forward and lively: elbows like wings, a round back, the head a little to the left.
 {most:1.0,least:.10,lean:.19,gap:.060,hinge:1.35,loin:.40,waits:.22,back:.012,elbow:.125,shoulders:.004,sway:.066,crook:-.060,breath:.048,round:.07,chin:-.02,tilt:.085,heel:-.03,fists:[.02,.02,.012]},
 // Marta stands on stiff knees: high over the saddle with a flat back, the shoulders at her ears, the hands low and wide.
 {most:1.0,least:.12,lean:.17,gap:.066,hinge:.42,loin:.15,waits:.18,back:.004,elbow:-.024,shoulders:.055,sway:0,crook:.072,breath:.001,round:-.05,chin:.03,tilt:-.05,heel:.02,fists:[.02,-.045,.045]},
 // Halvard, tall, waits for the horse: long leathers, a stoop from the shoulders, the chin down.
 {most:.90,least:0,lean:.10,gap:.026,hinge:.70,loin:.60,waits:.66,back:.004,elbow:.060,shoulders:.014,sway:.012,crook:0,breath:.004,round:.16,chin:-.10,tilt:0,heel:.03,fists:[0,.012,0]},
 // Luana is never quite in the saddle: short leathers, folded like a jockey, the hands up the neck.
 {most:1.0,least:.45,lean:.30,gap:.066,hinge:1.20,loin:.50,waits:.12,back:0,elbow:.070,shoulders:.010,sway:.056,crook:-.012,breath:.018,round:-.01,chin:.03,tilt:0,heel:.04,fists:[.05,.02,0]},
 // Valentin, as in the book: long in the spine, shoulders down and back, the chin up, the heel deepest.
 {most:1.0,least:0,lean:.19,gap:.047,hinge:.90,loin:.60,waits:.45,back:.004,elbow:-.004,shoulders:-.034,sway:0,crook:0,breath:.002,round:-.075,chin:.06,tilt:0,heel:.10,fists:[0,0,0]}
]
export type Light={up:number,reach:number}&Omit<Manner,'most'|'least'|'waits'>
// landed: seconds since the last landing, in the air as well.
export function standing(s:Float32Array,a:Aids|undefined,b:Bears,who:number,bend:number,landed=a?.since??9,version=0):Light{
 const h=six[who]??six[0],v=s[4],air=s[19]>=0,far=(of:(d:number)=>number)=>air?of(0):goesBy(s,version,of)
 // s[21]: metres to the fence. In the air he has just come to it.
 // Below the pace of a course he sits, and in the walk and the trot there is a seat of its own.
 const pace=smooth((v-3.6)/1.5)
 // Reasons to sit down, each from 0 to 1. Whoever holds both reins and sits up means it.
 const turn=smooth((abs(bend)-.42)/.50),held=smooth((s[St.Frame]-.66)/.34),near=far(d=>1-smooth((d-3.5)/6.5))
 const sits=a?clip(-a.hips*1.15-.05):0,takes=a?clip((min(a.left,a.right)-.58)/.40):0,forward=a?clip(a.hips):0
 const against=smooth(b.against*1.2),back_=b.long
 const down=1-(1-.52*turn)*(1-.42*held)*(1-h.waits*near)*(1-.95*sits)*(1-.40*takes)*(1-.85*against)*(1-.5*back_)
 const full=max(0,h.most+.12*forward+.10*min(2,s[St.Perch]))
 // Out of a landing he opens first and looks up for the next fence, and then he goes forward again.
 // In a combination the next jump comes before he has opened all the way, and he goes on from there.
 const opens=!a?1:(s[19]>=0?1-.22*smooth(s[19]):1)*(.78+.22*smooth((landed-.40)/.55))
 // The last two strides before a fence his chin goes ahead of the collar, and he leaves the ground like that. Never in one picture:
 // when he has just landed before the next one, it takes him a moment.
 const reach=pace*far(d=>1-smooth((d-3.6)/5))*smooth(landed/.55)
 return {reach,up:pace*max(h.least*full*(1-.9*sits),full*(1-down)),lean:h.lean*opens,gap:h.gap,hinge:h.hinge,loin:h.loin,back:h.back,elbow:h.elbow,shoulders:h.shoulders,sway:h.sway,crook:h.crook,breath:h.breath,round:h.round,chin:h.chin,tilt:h.tilt,heel:h.heel,fists:h.fists}
}
// The same man from behind: it comes on top of what the horse does to him (ride-state.ts).
export function mannered(p:Bearing,l:Light,phase:number,canter:number):Bearing{
 const on=canter*min(1,l.up),wave=l.sway*(Math.cos(phase-3.4)+.25*Math.cos(2*phase-1))
 p.sway+=on*(l.crook+wave);p.across-=on*.10*(l.crook+wave);p.face-=on*.55*(l.crook+wave);p.shoulders[1]+=on*l.shoulders
 p.chest+=on*l.round;p.head+=on*l.chin;p.face+=on*l.tilt;p.sole+=on*l.heel
 // His elbows breathe with it, in time with those of ride-behind.ts.
 for(const i of [0,1]){p.elbow[i]+=on*(l.elbow+l.breath*Math.cos(phase+.40-.30*i));for(const k of [0,1,2])p.hand[i][k]+=on*l.fists[k]}
 return p
}
