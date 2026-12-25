// What the hind legs do over a fence once they are clear of it. The riding core folds them to bring the hooves over the
// rails and keeps them folded until the forehand is down. A horse does not: as soon as the last
// rail is behind his hooves the quarters open. The thighs go back, the hocks with them, and
// the hooves fly out behind the dock, highest when the first forefoot touches. Then the
// back closes again and both legs come through under him for the first stride away.
// It is what one sees most from behind, and a big jump shows more of it than a small one.
import type {Form,Manner,Top} from '../horse/jump-form'
import {clip} from '../mesh'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// How big a jump of so many seconds is, 0 to 1: 0.90 m has a quarter of it, 1.50 m all.
export const size=(seconds:number)=>clip((seconds-.50)/.33)
// until: seconds to the first forefoot, below nought after it. gap: metres from this hoof to the nearest
// rail, along the ride. Returned are metres back, up and
// outwards, and a share by which the foot curls more. The hocks go apart as they open, beside the tail.
export function opens(until:number,gap:number,seconds:number,form:Form,manner:Manner&Partial<Top>,past=false){
 const w=smooth((.44-until)/.30)*smooth((until+.155)/.125)
 if(!w||gap<=.05)return {back:0,up:0,out:0,curl:0}
 const all=(.35+.65*size(seconds))*(.35+.65*manner.fling)*(1-.75*form.tired)*(1+.35*form.over)*(1-.3*form.long)*(1+(form.free>0?.32:.50)*form.free)
 // Never back into the rail he has just cleared: it moves away faster than the hoof goes back. Behind
 // a wide oxer that is only when the forehand is already coming down, and he kicks out over his own landing.
 // Each in a way of his own: heels over the tail, two long legs behind him, or both still folded under the belly. Whoever reaches farther
 // back begins as gently, and so takes longer about it.
 const {heels=0,trails=0,tucks=0}=manner,reach=.34*(1-.8*tucks)+.18*heels+.27*trails
 const much=w*all*smooth((gap-.05)/(.65*all*Math.max(1,1+1.2*(reach/.34-1))))
 // The picture that everybody photographs: the last rail is past, and hocks and hooves snap up and out behind him until one sees the soles. It comes on over
 // half a metre and is gone before the hind feet have to come down. Who has a way of his own there keeps it.
 const snap=past?smooth((.44-until)/.30)*smooth((until+.13)/.17)*Math.min(1.15,all)*(1-heels)*(1-.6*tucks)*(1-.5*trails)*smooth((gap-.02)/.50):0
 return {back:reach*much+.30*snap,up:.07*much+w*(.40*heels+.08*trails)*smooth((gap-.02)/.75)+.36*snap,out:.085*(1+.3*heels-.6*tucks)*much,curl:(.12+.5*heels-.3*trails)*much+1.6*snap}
}
// What one leg does in the air that is his alone, clear of the rails: before them, behind them, and over them only upwards and only as far as
// there is air under the hoof already (room, in metres), or a rail would fall that he does not touch.
// speed: at a gallop the rail is behind him in half the time, so there every way of his own takes more metres to begin.
// first: this is the foreleg that comes down first. past: the last rail lies behind this hoof, or left metres before it.
// A hoof that hangs behind the place where the core has it comes to the last rail later than there, and lower: so at that rail it is back in its place. Returned are metres and a share of the curl.
export type Air={fore:boolean,first:boolean,flight:number,until:number,gap:number,past:boolean,left:number,room:number,speed?:number}
export function ownWay(top:Partial<Top>,{fore,first,flight,until,gap,past,left,room,speed=6}:Air){
 const {hangs=0,throws=0,holds=0,trails=0,tucks=0,heels=0,aside=0}=top,o={ahead:0,up:0,aside:0,curl:0}
 const put=(w:number,ahead:number,up:number,curl:number)=>{o.ahead+=w*ahead;o.up+=w*up;o.curl+=w*curl}
 const pace=Math.max(1,speed/6),clear=smooth((gap-.10)/((fore?1.1:1.4)*pace)),above=smooth((room-.06)/.22)*(fore?1:smooth(left/.5))
 if(fore){
  const folded=smooth((flight-.04)/.20)*smooth((.72-flight)/.20)
  // Over the rail itself the knee that hangs comes up a little, or the cannon under it would go through.
  const near=1-smooth((gap-.10)/.7)
  if(first)put(hangs*folded,-.20+.08*near,.055*near-.05*(past?clear:0),.28)
  put(holds*folded*Math.max(clear,above),.03,.07,.10)
  if(past){const w=smooth((flight-.15)/.25)*smooth((gap-.05)/(.35*pace))*smooth((until-.05)/.16);put(throws*w,.20,.08,-.35);put(holds*w,-.15,.15,.30);if(first)put(hangs*w,-.06,-.10,.10)}
  // The one he lands on first reaches for the ground while the other is still folded, whoever he is. Side by side they are two posts.
  if(past){const w=smooth((.36-until)/.14)*smooth((gap-.05)/(.35*pace))*(1-.6*holds);if(first)put(w*smooth((until-.06)/.10),.04,-.10,-.20);else put(w*smooth((until-.005)/.11),-.07,.27,.45)}
 }else{
  // From the push until the forehand is down. Near a rail only with air under him.
  const w=smooth((flight-.06)/.20)*smooth((until-.02)/.14)*(1-(1-clear)*(1-above))
  put(trails*w*(first?1-.9*hangs:1),-.28,-.09,-.35);put(heels*w,-.16,.12,.35)
  o.aside=.17*aside*smooth((flight-.30)/.35)*smooth((until+.05)/.20)
 }
 return o
}
// No horse folds both forelegs alike. The one he will land on last is carried a little farther out and its
// hoof is tucked less, the other comes closer to the elbow. Forward and in the curl only, never in the
// height, because that is what the rail judges. flight is his share of the way through the air, side 1 for the leading leg.
// habit is a number from 0 to 1 that belongs to the horse: how careless he is with it.
export function uneven(flight:number,side:number,habit:number){
 const w=smooth((flight-.10)/.20)*smooth((.74-flight)/.22)*(.6+.8*habit)
 return {ahead:w*(side>0?.050:-.018),curl:w*(side>0?-.20:.10)}
}
// Metres that every leg is drawn higher near a rail. The core judges a point under the hoof, but shin, wall and coronet are
// thick, and in one clear jump out of ten they sank two to six centimetres into the pole. A leg that has
// touched is far deeper in it, so it still gets there. The forelegs need more, for close under a fence the
// cannon still hangs down when the knee is over. gap as above, foot is the height of the hoof.
export const spares=(gap:number,foot:number,fore:boolean)=>(fore?.075:.03)*(1-smooth((gap-.10)/.45))*smooth(foot/.5)
