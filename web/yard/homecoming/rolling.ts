// What a horse does first when it is back in its own straw. It smells at it, scrapes it
// once with a forefoot, goes down on its knees and then behind, falls over on its side,
// throws its legs up and rubs its back from one side to the other. Then it lies there
// for a moment, gets up in front and behind, and shakes itself from the ears to the tail.
import {clip,mix} from '../../mesh'
import {ease,type Pose} from '../loose'
import {down,flat,laid,lie,wakes,type Rise} from '../barn/lying'
import {rising} from '../barn/rest'

const {PI,sin,max}=Math,soft=(x:number)=>{const u=clip(x);return u*u*u*(u*(6*u-15)+10)}
// Seconds since the knees began to bend: when it lies on the breastbone, when it falls to
// the side, when the legs go up, how often it rubs, and when it gets up again.
export const roll={chest:1.95,side:2.35,over:3.25,rubs:3,rub:1.05,back:.95,rest:1.1} as const
const ends=roll.over+.8+roll.rubs*roll.rub,sits=ends+roll.back+roll.rest,stands=sits+.95
export const long=stands+3.3
// Going down is not getting up backwards: the forehand kneels first, one knee just before
// the other, and the hindquarters follow at once.
export function kneels(t:number):Rise{
 const e=(from:number,l:number)=>1-ease((t-from)/l),drop=(from:number,l:number)=>1-clip((t-from)/l)**1.7
 return {fore:[e(.10,.62),e(.24,.62)],hind:[e(1.02,.50),e(.94,.50)],front:t<.95?mix(1,.42,ease((t-.12)/.80)):.42*drop(.95,.60),rear:mix(1,.90,ease(t/.9))*drop(.92,.85),roll:ease((t-.95)/.9),ahead:.13*ease(t/.9)*(1-ease((t-1.2)/.7))}
}
// Legs in the air: bent at every joint, the hocks open, each at its own height.
const air:[number,number,number,number][]=[[-.62,.66,-.20,1.15],[.70,.70,-.17,1.30],[-.48,.60,.20,1.05],[.86,.62,.17,1.20]]
// What the neck does then, on top of itself: it lies stretched on the straw and not in it. Pitch, tilt and nod.
export const onBack=[-.90,-1.2,.62]
export type Rolls={body:Pose,phase:'kneels'|'side'|'over'|'lies'|'rises',press:number,neck:[number,number,number,number],heave:number,over:number}
export function rolls(t:number):Rolls{
 if(t<roll.side){const r=kneels(t);return {body:lie(r),phase:'kneels',press:1-max(r.front,r.rear),neck:[-.10*ease(t/.8),0,0,.20*ease(t/.8)],heave:0,over:0}}
 if(t<sits){
  // On the side, over on the back, and there from one shoulder blade to the other.
  const falls=soft((t-roll.side)/.75),up=soft((t-roll.over)/.85),off=soft((t-ends)/roll.back),u=up*(1-off),n=(t-roll.over-.62)/roll.rub,rub=sin(2*PI*n)*ease((t-roll.over-.62)/.35)*(1-ease((t-ends+.15)/.4))
  const turn=mix(flat.roll,-2.86,u)+.42*rub*u,wag=(k:number)=>sin(2*PI*n*2+[0,1.9,3.3,5.0][k])*u
  const feet=(i:number):[number,number,number,number]=>{const [x,y,z]=flat.feet[i],a=air[i],kick=.075*wag(i);return [mix(x,a[0]+kick,u)+(i%2?.10:-.10)*4*up*(1-up)*(1-off),mix(y,a[1]+.05*wag(i),u),mix(z,a[2],u),mix(flat.loose[i],a[3]+.30*wag(i),u)]}
  // It rolls on its ribs, so the middle of it goes along by as much as it turns.
  const side=laid(turn,mix(flat.high,.335,u)+.045*4*u*(1-u),flat.behind+.27*(turn-flat.roll),feet,.10*rub*u,.035*u)
  const body=falls<1?wakes(lie(down),side,falls):side
  return {body,phase:u>.5?'over':'side',press:1,neck:[mix(-.10,onBack[0],u),(.50*(1-u)+.34*rub)*falls,(onBack[1]+.10*rub)*u,mix(mix(.20,.30,falls),onBack[2],u)],heave:rub*u,over:u}
 }
 const w=soft((t-sits)/.95),r=max(0,t-stands),side=laid(flat.roll,flat.high,flat.behind,i=>[...flat.feet[i],flat.loose[i]] as [number,number,number,number]),rise=rising(r)
 return {body:r>0?lie(rise):wakes(side,lie(down),w),phase:r>0?'rises':'lies',press:1-max(rise.front,rise.rear),neck:[mix(-.10,0,w),.50*(1-w),0,.30*(1-w)],heave:0,over:0}
}
