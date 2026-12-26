import {St,type Jump} from '../../content/ride-events'
import {smooth} from './place'
import {doubtOf} from '../ride/doubt'
// The ride for somebody with closed eyes. A canter that is carried has a deep soft
// first beat: the hind foot comes under and pushes. One that has fallen apart lands
// on the third, on the leading foreleg, and the hind toes drag. One that runs away
// is hard and high and everything on the horse rattles with it.
// Rides before revision 22 know none of this and stay as they were.
export type Going={
 drive:number // he carries himself and pushes from behind
 heavy:number // on the forehand, for want of strength behind or of balance
 rush:number  // fast and out of balance
}
// A state of revision 22 or later. Its tank can be empty, its length cannot.
export const told=(s:Float32Array)=>s.length>128
const still:Going={drive:0,heavy:0,rush:0}
export function going(s:Float32Array):Going{
 if(!told(s)||s[6]<3)return still
 const push=s[St.Impulsion],balance=s[11]
 return {drive:smooth(.35,.85,push)*smooth(.4,.75,balance),heavy:1-.5*smooth(.25,.7,push)-.5*smooth(.35,.75,balance),rush:smooth(6.4,7.5,s[4])*(1-smooth(.35,.7,balance))}
}
// How strong he is against the hand, 0 to 1. Revision 25 says it, before that it is
// what a hot horse and a full hand make together.
export const against=(s:Float32Array)=>Math.max(s[St.Against]||0,smooth(.4,.85,s[St.Heat]||0)*smooth(.6,.9,s[St.Hand]||0))
// What hangs on the reins at this moment, 0 as long as the hand is soft, to 1 for all he has, and on
// which side more of it. From riding 33 on the ride says what each rein pulls, before that how firm
// the contact is.
export function strain(s:Float32Array):{all:number,side:number}{
 if(!told(s))return {all:0,side:0}
 const [l,r]=[s[190]||s[St.ReinL]||0,s[191]||s[St.ReinR]||0],most=Math.max(l,r)
 return {all:Math.max(smooth(.62,1,most),smooth(.1,.8,s[St.Against]||0)),side:Math.max(-1,Math.min(1,(r-l)*2.5))}
}
// He is about to say no, or to go his own way: 0 to 1, strides before he does it.
export const tense=(s:Float32Array)=>told(s)?Math.max(smooth(.1,.5,doubtOf(s)),smooth(.15,.8,s[St.Against]||0)):0
// The canter is dying under him, 0 to 1. A leg now, and he goes on.
export const fading=(s:Float32Array)=>told(s)&&s[6]===3?Math.min(1,s[St.Fades]||0):0
// How good a take-off was, from the first half of its report: the spot, the push
// and the balance. All three have to be there.
export const leap=(j?:Partial<Jump>)=>j?.off===undefined?undefined:
 (1-smooth(.12,.6,Math.abs(j.off)))*smooth(.3,.75,j.impulsion??0)*smooth(.4,.75,j.balance??0)
// From riding 30 on the ride says itself how well a jump came together, 0 to 1, from the
// take-off until it has rung out two seconds after the landing. It is St.Together, and in
// every ride before that it is nothing.
export const together=(s:Float32Array)=>s[189]||0
// The saddle comes up under the rider at the moment for the leg, and one can ride by it.
// Up to version 25 that is so long before the hind foot is down. From 26 on, where each leg
// speaks for itself (St.Aids 2), it is the third beat: tools/riding rides say that a leg is
// worth .87 there and .45 at the old place.
const early=.17,third=.47
// Whether a rider has found that beat: his last ten legs. 1 for somebody who has not given
// any yet, 0 as soon as eight of ten have met it.
export class Beats{
 private last:boolean[]=[]
 hear(good:number){this.last.push(good>=.55);if(this.last.length>10)this.last.shift()}
 get need(){return 1-smooth(.4,.8,this.last.filter(x=>x).length/10)}
}
// What went wrong between the two over a fence, from the full report a stride behind it:
// how hard the hand caught him in the mouth, and how far the rider was away from the
// middle. A small mistake is felt and not heard.
export const between=(j?:Partial<Jump>)=>({mouth:smooth(.12,.8,j?.mouth??0),seat:smooth(.25,.9,Math.abs(j?.fold??0))})
// What the rider and the horse say to each other, found in the numbers of one tick
// after another. `at` is how strong, `side` −1 left and 1 right, `good` how well
// it was timed.
export type Aid={kind:'lift'|'leg'|'rein'|'ease'|'lost'|'doubt',at:number,side?:number,good?:number}
export class Ear{
 private up=true
 private leg=0
 private low=[1,1]
 private sure=true
 private flow=0
 private top=0
 // An aid that met the stride makes the next hind foot push.
 private asked=0
 clear(){this.up=true;this.leg=this.flow=this.top=this.asked=0;this.low=[1,1];this.sure=true}
 // The strength of the last aid, once.
 answer(){const a=this.asked;this.asked=0;return a}
 step(s:Float32Array):Aid[]{
  if(!told(s)||s[St.Down]>0)return []
  const list:Aid[]=[],canter=s[6]>=3&&s[19]<0
  // Canter: once in a stride, clearer in the last three before a fence. They count.
  const now=s[St.Aids]>1?third:1-early*s[10]
  if(canter&&s[7]>=now){
   if(!this.up){const left=s[St.Left];list.push({kind:'lift',at:left>=0&&left<3.4?.45+.55*smooth(3.4,.2,left):.2})}
   this.up=true
  }else if(s[7]<Math.min(.6,now-.1))this.up=false
  // The leg jumps up with every aid and dies away.
  const leg=s[St.Leg]||0
  if(leg>this.leg+.08){const good=s[St.Beat]||0;list.push({kind:'leg',at:leg,good});this.asked=leg*good}
  this.leg=leg
  // He is not sure of that fence. There is less than a second left for it, so he says it at once and
  // not with the next stride.
  const doubt=doubtOf(s)
  if(this.sure&&doubt>.12&&s[19]<0){this.sure=false;list.push({kind:'doubt',at:1})}else if(doubt<.03)this.sure=true
  // The reins: the hand closes. One rein each from revision 25, both together before.
  const each=s[St.ReinL]||s[St.ReinR]?[s[St.ReinL],s[St.ReinR]]:[s[St.Hand]]
  // On a horse with a body of his own they tighten and give within every stride, and that is no aid.
  const more=s[St.Aids]>1?.24:.13
  each.forEach((hand,i)=>{
   if(hand>this.low[i]+more){list.push({kind:'rein',at:Math.min(1,.35+1.6*(hand-this.low[i])),...(each.length>1?{side:i?1:-1}:{})});this.low[i]=hand}
   else this.low[i]=hand<this.low[i]?hand:this.low[i]+(hand-this.low[i])*.01
  })
  // One fence after another goes well and he breathes out. When it breaks one hears
  // that too, on the ground again: in the air he holds his breath.
  if(s[19]>=0)return list
  const flow=s[St.Flow]||0
  if(flow<this.top-.25){list.push({kind:'lost',at:Math.min(1,2*(this.top-flow))});this.top=flow}
  else if(flow>.55&&this.flow<=.55)list.push({kind:'ease',at:flow})
  this.top=Math.max(this.top-.0004,flow);this.flow=flow
  return list
 }
}
