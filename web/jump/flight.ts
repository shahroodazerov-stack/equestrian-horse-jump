// What the hind legs do over a fence once they are clear of it. The riding core folds them to bring the hooves over the
// rails and keeps them folded until the forehand is down. A horse does not: as soon as the last
// rail is behind his hooves the quarters open. The thighs go back, the hocks with them, and
// the hooves fly out behind the dock, highest when the first forefoot touches. Then the
// back closes again and both legs come through under him for the first stride away.
// It is what one sees most from behind, and a big jump shows more of it than a small one.
import type {Form,Manner} from '../horse/jump-form'
import {clip} from '../mesh'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// How big a jump of so many seconds is, 0 to 1: 0.90 m has a quarter of it, 1.50 m all.
export const size=(seconds:number)=>clip((seconds-.50)/.33)
// until: seconds to the first forefoot, below nought after it. gap: metres from this hoof to the nearest
// rail, along the ride. Returned are metres back, up and
// outwards, and a share by which the foot curls more. The hocks go apart as they open, beside the tail.
export function opens(until:number,gap:number,seconds:number,form:Form,manner:Manner){
 const w=smooth((.44-until)/.30)*smooth((until+.155)/.125)
 if(!w||gap<=.05)return {back:0,up:0,out:0,curl:0}
 const all=(.35+.65*size(seconds))*(.35+.65*manner.fling)*(1-.75*form.tired)*(1+.35*form.over)*(1-.3*form.long)*(1+(form.free>0?.32:.50)*form.free)
 // Never back into the rail he has just cleared: it moves away faster than the hoof goes back. Behind
 // a wide oxer that is only when the forehand is already coming down, and he kicks out over his own landing.
 const much=w*all*smooth((gap-.05)/(.65*all))
 return {back:.34*much,up:.07*much,out:.085*much,curl:.12*much}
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
