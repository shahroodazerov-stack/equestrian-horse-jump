// The light seat between the fences. Nobody rides a course of 1.60 m sitting down: he stands in the irons, the
// seat a hand's breadth over the leather or only brushing it, the trunk 20 to 35 degrees in front of the upright,
// and his hips stay where they are while the back of the horse comes up to them and sinks away again. He sits
// down for a reason: a short turn, a half-halt, a horse held together, the last strides when he has to wait,
// a horse that fights the hand. From version 26 of the riding on, in show jumping.
//
// How much he stands is read from the state of one tick and from the springs of his own aids (ride-aids.ts):
// nothing here remembers anything. The numbers that leap (Miss, Mood, Left) are left alone. The distance to the
// fence leaps only where the landing holds him anyway.
import {clip} from '../mesh'
import {St} from '../../content/ride-events'
import type {Aids} from './ride-aids'
import type {Bears} from './ride-state'
const {max,min,abs}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}

// ---- Six people stand up ------------------------------------------------------------
// most, least: how far out of the saddle he is with nothing to do, and what is left of it when he sits down.
// lean: how much further in front of the upright than in the full seat, radians. gap: metres between seat and
// leather in the middle of the stride. hinge: how much the hip opens and closes with the stride. loin: how much
// of that stays in the loin and does not reach the shoulders. waits: how far he sits down for the last strides.
type Manner={most:number,least:number,lean:number,gap:number,hinge:number,loin:number,waits:number,back:number}
const six:readonly Manner[]=[
 {most:.92,least:.02,lean:.29,gap:.034,hinge:1.00,loin:.62,waits:.50,back:0},      // Elena, soft and near the leather
 {most:1.0,least:.10,lean:.26,gap:.056,hinge:1.35,loin:.40,waits:.22,back:.012},   // Marcus, far forward and lively
 {most:1.0,least:.12,lean:.29,gap:.070,hinge:.40,loin:.15,waits:.18,back:.004},    // Marta stands on stiff knees
 {most:.90,least:0,lean:.19,gap:.044,hinge:.70,loin:.60,waits:.66,back:.004},      // Halvard, tall, waits for the horse
 {most:1.0,least:.45,lean:.19,gap:.058,hinge:1.20,loin:.50,waits:.12,back:0},      // Luana is never quite in the saddle
 {most:1.0,least:0,lean:.31,gap:.047,hinge:.90,loin:.60,waits:.45,back:.004}       // Valentin, as in the book
]
export type Light={up:number}&Omit<Manner,'most'|'least'|'waits'>
export function standing(s:Float32Array,a:Aids|undefined,b:Bears,who:number,bend:number):Light{
 const h=six[who]??six[0],v=s[4],d=s[19]>=0?0:s[21]
 // s[21]: metres to the fence. In the air he has just come to it.
 // Below the pace of a course he sits, and in the walk and the trot there is a seat of its own.
 const pace=smooth((v-3.6)/1.5)
 // Reasons to sit down, each from 0 to 1. Whoever holds both reins and sits up means it.
 const turn=smooth((abs(bend)-.42)/.50),held=smooth((s[St.Frame]-.66)/.34),near=1-smooth((d-3.5)/6.5)
 const sits=a?smooth(-a.hips*1.35-.12):0,takes=a?smooth((min(a.left,a.right)-.62)/.30):0,forward=a?clip(a.hips):0
 const against=smooth(b.against*1.2),back_=b.long
 const down=1-(1-.52*turn)*(1-.42*held)*(1-h.waits*near)*(1-.95*sits)*(1-.40*takes)*(1-.85*against)*(1-.5*back_)
 const full=max(0,h.most+.12*forward+.10*min(2,s[St.Perch]))
 return {up:pace*max(h.least*full*(1-.9*sits),full*(1-down)),lean:h.lean,gap:h.gap,hinge:h.hinge,loin:h.loin,back:h.back}
}
