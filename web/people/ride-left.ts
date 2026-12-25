// Left behind over a fence: the horse jumped before he was ready. ride-aids.ts says that it is so and how much (`behind`,
// `arms`, `since`), and it leans him back and pulls his arms out. Here it becomes a man to whom that happens: the loin rounds
// over the cantle, the shoulders stay behind it and do not lie down, and within a third of a second one of his hands does
// something about it. After the landing he collects himself: the loin is straight again in .4 s, and the reins come back in
// two grips. From standsFrom on (ride-light.ts), and in every lens: what he does he sees as well (ride-fists.ts).
import {clip} from '../mesh'
import type {Aids} from './ride-aids'
import {still,type Act} from './ride-moments'
const {max}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},ramp=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
// Two ways, six riders. slip: metres of rein that run through the fingers of one hand. up: the hand that comes up beside the
// ear instead, metres from his shoulder: forward, up, out. round: how much his loin gives. hand: which one, 1 is the right.
type Way={hand:0|1,round:number,slip?:number,up?:readonly [number,number,number]}
const ways:readonly Way[]=[
 {hand:1,round:1,slip:.15},              // Elena lets the rein go before the horse feels it
 {hand:0,round:.85,up:[-.05,.30,.31]},    // Marcus throws the arm up
 {hand:0,round:.55,slip:.11},            // Marta is stiff and gives late and little
 {hand:1,round:1.1,slip:.20},            // Halvard gives it all away and stays calm
 {hand:1,round:.95,up:[.02,.34,.26]},    // Luana, higher
 {hand:0,round:.8,up:[-.07,.22,.29]}     // Valentin keeps the elbow bent
]
// long: how far both arms are pulled out, 1 all the way. comes: how far the horse has drawn his shoulders after it. straight: how far he has collected himself.
export type Left={pelvis:number,chest:number,head:number,straight:number,long:number,comes:number,slip:[number,number],open:[number,number],act?:Act}
export function leftBehind(a:Aids,air:boolean,arc:number,who:number,blank:()=>Act):Left|undefined{
 const w=ways[who]??ways[0],b=clip(a.behind),far=clip(a.arms),since=air?0:max(0,a.since)
 if(b<.02&&far<.02)return undefined
 const lets=ramp(far,.28,.80),collects=air?0:ramp(since,.06,.42)
 // What of it is still gone after the landing: once and again he goes up the rein and closes his hand on it.
 const first=ramp(since,.14,.40),again=ramp(since,.46,.74),gone=air?1:1-.55*first-.45*again,opens=air?1:max((1-ramp(since,.02,.14)),bump(since,.14,.40),bump(since,.46,.74))
 // The horse draws him after it by the arms. Past the top the shoulders come forward over a round back, the seat last of all and
 // still on the cantle, and he looks up out of it. Without that he sat like a candle until the horse had landed.
 const drawn=air?ramp(arc,.16,.70):1,comes=drawn*(1-collects)*b
 const out:Left={pelvis:-.50*w.round*b*(1-collects)+.34*b*collects+.34*comes,chest:.34*w.round*b*(1-collects)+.50*b*collects+.74*comes,head:-.16*b*(1-collects)+.22*comes,comes,straight:collects,long:1.2*far*(1-collects),slip:[0,0],open:[0,0]}
 if(w.slip){out.slip[w.hand]=w.slip*lets*gone;out.open[w.hand]=lets*opens}
 else if(w.up){
  // It is on its way down before the horse has landed, and at the rein again a fifth of a second after that.
  // An arm that is thrown up needs a quarter of a second for its metre. In half of that it was a whip.
  const off=ramp(far,.05,.92)*(air?1:1-ramp(since,.06,.30)),there=ramp(far,.10,1.02)*(air?1-.60*ramp(arc,.50,1):.40*(1-ramp(since,0,.28)))
  if(off>.001){const act=blank();act.hands[w.hand]={...still(),off,air:there,to:[...w.up],flat:.55*there,shut:.12};out.act=act}
 }
 return out
}
const bump=(t:number,a:number,b:number)=>{const x=clip((t-a)/(b-a));return smooth(x/.3)*(1-smooth((x-.6)/.4))}
