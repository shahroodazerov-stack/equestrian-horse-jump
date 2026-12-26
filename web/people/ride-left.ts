// Left behind over a fence: the horse jumped before he was ready. ride-aids.ts says that it is so and how much (`behind`,
// `arms`, `since`), and it leans him back and pulls his arms out. Here it becomes a man to whom that happens: the loin rounds
// over the cantle, the shoulders stay behind it and do not lie down, and within a third of a second one of his hands does
// something about it. After the landing he collects himself: the loin is straight again in .4 s, and the reins come back in
// two grips.
// From behind all of that was a calm, straight back, and two juries took it for bad animation. A mistake has to be one at the first
// glance: the push snaps him back and round to the side of the arm that he loses, the arm goes out for balance where the sky is
// behind it, over the top the saddle hits him once from below, and the landing throws him down to the other side.
// From standsFrom on (ride-light.ts). eyes: seen by himself (ride-fists.ts), where he stays the measure of the picture and is not thrown about.
import {clip} from '../mesh'
import type {Aids} from './ride-aids'
import {still,type Act} from './ride-moments'
const {max}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},ramp=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
// Six riders, each in his way. up: the hand that he loses, metres from his shoulder: forward, up, out. slip: metres of rein that run
// through the fingers of the other one. round: how much his loin gives. hand: which one flies, 1 is the right. wild: how far he is thrown about.
type Way={hand:0|1,round:number,slip:number,up:readonly [number,number,number],wild:number}
const ways:readonly Way[]=[
 {hand:0,round:1,slip:.15,up:[.04,.02,.46],wild:.90},     // Elena out to the side, low, and quickly back
 {hand:0,round:.85,slip:.05,up:[-.05,.30,.36],wild:1},    // Marcus throws the arm up
 {hand:1,round:.55,slip:.11,up:[.08,-.06,.44],wild:.75},  // Marta is stiff and gives late and little
 {hand:0,round:1.1,slip:.20,up:[.02,.06,.45],wild:.80},   // Halvard gives it all away
 {hand:1,round:.95,slip:.05,up:[.02,.34,.32],wild:1.15},  // Luana, highest
 {hand:0,round:.8,slip:.06,up:[.12,.10,.42],wild:.95}    // Valentin forward and out
]
// long: how far both arms are pulled out, 1 all the way. comes: how far the horse has drawn his shoulders after it. straight: how far he has collected himself.
export type Left={pelvis:number,chest:number,head:number,straight:number,long:number,comes:number,sway:number,turn:number,lift:number,slip:[number,number],open:[number,number],act?:Act}
export function leftBehind(a:Aids,air:boolean,arc:number,who:number,blank:()=>Act,eyes=false):Left|undefined{
 const w=ways[who]??ways[0],b=clip(a.behind),far=clip(a.arms),since=air?0:max(0,a.since)
 if(b<.02&&far<.02&&a.thrown<.02)return undefined
 const lets=ramp(far,.28,.80),collects=air?0:ramp(since,.06,.42)
 // What of it is still gone after the landing: once and again he goes up the rein and closes his hand on it.
 const first=ramp(since,.14,.40),again=ramp(since,.46,.74),gone=air?1:1-.55*first-.45*again,opens=air?1:max((1-ramp(since,.02,.14)),bump(since,.14,.40),bump(since,.46,.74))
 // The horse draws him after it by the arms. Past the top the shoulders come forward over a round back, the seat last of all and
 // still on the cantle, and he looks up out of it. Without that he sat like a candle until the horse had landed.
 const drawn=air?ramp(arc,.16,.70):1,comes=drawn*(1-collects)*b
 // Thrown back by the push, hit from below at the top, thrown down by the landing. side: away from the arm that flies.
 const side=w.hand?1:-1,snaps=air?b*(1-ramp(arc,.32,.62)):0,hit=air?b*bump(arc,.34,1):0,falls=max(0,a.thrown),m=eyes?0:w.wild
 const out:Left={pelvis:-.50*w.round*b*(1-collects)+.34*b*collects+.34*comes+.16*m*hit+.20*m*falls,chest:.34*w.round*b*(1-collects)+.50*b*collects+.74*comes-.30*m*snaps+.10*m*hit+.70*m*falls,
  head:-.16*b*(1-collects)+.22*comes+.30*m*snaps-.12*hit-.10*m*falls,comes,sway:side*m*(.27*snaps+.14*hit-.20*falls),turn:side*m*(.30*snaps+.12*hit-.10*falls),lift:.080*m*hit+.060*m*falls,
  straight:collects,long:1.2*far*(1-collects),slip:[0,0],open:[0,0]}
 out.slip[1-w.hand]=w.slip*lets*gone;out.open[1-w.hand]=lets*opens
 // It is on its way down before the horse has landed, and at the rein again a fifth of a second after that.
 // An arm that is thrown up needs a quarter of a second for its metre. In half of that it was a whip.
 const off=ramp(far,.05,.70)*(air?1:1-ramp(since,.06,.30)),there=ramp(far,.10,.85)*(air?1-.45*ramp(arc,.62,1):.55*(1-ramp(since,0,.28)))
 // In his own eyes a fist that is gone tells less than a rein that runs through it, so whoever lets one slip keeps both hands there.
 if(off>.001&&!(eyes&&w.slip>.1)){const act=blank();act.hands[w.hand]={...still(),off,air:there,to:[...w.up],flat:.55*there,shut:.12};out.act=act}
 return out
}
const bump=(t:number,a:number,b:number)=>{const x=clip((t-a)/(b-a));return smooth(x/.3)*(1-smooth((x-.6)/.4))}
