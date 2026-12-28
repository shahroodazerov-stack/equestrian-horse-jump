// The same mistake, and six horses who take it each in his own way. Whoever has ridden one of them
// for a week knows what comes, and that is how he knows on whom he sits (style-table.ts has the
// shares, from nought to one):
//  pins   the ears go flat, she looks round at the leg that did it, and then she is tight: short
//         quick steps, the croup held under her, the tail shut in and still
//  toss   the head flies up out of the hand and once more after it
//  rush   quick and tight: a short back, hurried hind legs, the tail pressed on
//  sulk   slow and heavy: he lies down on the hand, nothing comes from behind, the rump rolls
//  lash   the tail, two strokes and a half
//  mild   he forgives: an ear goes back and is ahead again, he blows and that was it. It takes
//         away more than half of what the others have
// What counts as a mistake is what the riding core or the controls call one: a leg off the beat, a
// jump with the rider left behind, thrown forward or hanging in the mouth, a take-off from the wrong
// place, and a hand that he has to fight. Pure functions of the seconds since then, as in reactions.ts.
import {readiness,steady} from './gait-change'
import {clip} from '../mesh'
import {Happens as H} from '../../content/ride-events'
import {Aid,heard,since} from './aids'
import {add,bell,type Mood,type Told} from './reactions'
import type {Style} from './style-table'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const die=(a:number,b:number)=>{const x=Math.sin(a*12.9898+b*78.233+2.9)*43758.5453;return x-Math.floor(x)}
export type Taken=Pick<Style,'pins'|'toss'|'rush'|'sulk'|'lash'|'mild'>
// t in seconds since he was wronged, a how badly, side where it came from: 1 right.
export type Wrong={t:number,a:number,side:number,leg?:boolean}
// How bad the rider was over that fence, for the one who carried him: 0 to 1.
export const blunder=({off=0,fold=0,mouth=0}:{off?:number,fold?:number,mouth?:number})=>
 Math.max(smooth((mouth-.15)/.45),.9*smooth((Math.abs(fold)-.25)/.50),.75*smooth((Math.abs(off)-.50)/.45))
export function wrongs(s:Float32Array,events:readonly Told[],steps:Parameters<typeof heard>[0],version:number,seed:number,legs=true):Wrong[]{
 const list:Wrong[]=[]
 if(version<since)return list
 for(let i=events.length-1;i>=0;i--){
  const e=events[i],t=(s[0]-e.tick)/120;if(t<0)continue;if(t>2.8)break
  if(e.type===H.Jumped&&e.jump){const a=blunder(e.jump);if(a>.05)list.push({t,a,side:die(seed,e.tick)<.5?-1:1})}
 }
 // In front of a fence he has no time for a leg: he looks at what he has to jump, and only a little of it is left as he goes off.
 // And heard() forgets a leg after 1.4 seconds: up to then he has got over it, or his neck comes up by 3 cm in that tick.
 const minds=version<26?1:1-.85*smooth(readiness(s,version)/.6)
 for(const {t,beat} of heard(steps,s,version,legs).leg)if(beat!==undefined){const a=.8*minds*smooth((.42-beat)/.34)*(version<26?1:1-smooth((t-1.05)/.35));if(a>.05)list.push({t,a,side:seed%2?1:-1,leg:true})}
 return list
}
export function takes(m:Mood,{t,a,side,leg}:Wrong,of:Taken,free:number){
 // A leg is over sooner than a bad jump, and heard() forgets it after a second and four tenths.
 const k=leg?.62:1,w=free*a*(1-.62*of.mild),at=(from:number,x:number,b:number,c:number)=>bell(t/k-from,x,b,c)
 if(of.pins){
  // She looks round at the leg for a moment, and a head of thirty kilos takes a fifth of a second for that. Then she gets tight and stays so: the croup is tucked
  // under and held, short quick steps behind, the tail shut in between her thighs and still.
  const q=w*of.pins*at(0,.20,.23,.6),tight=w*of.pins*at(.05,.20,1.25,.75);add(m,{bend:-.20*side,face:-.26*side,head:-.05,neck:-.03},q)
  add(m,{ears:[-1.25,-1.25],clamp:.85,flag:-1,tuck:.150,sink:.060,arch:.012,lilt:-.85,bounce:-.35,step:.30,under:-.095,neck:.06,head:-.10},tight)
 }
 if(of.toss){const q=w*of.toss*(at(.02,.16,.04,.42)+.60*at(.66,.18,.03,.42));add(m,{neck:.40,head:.22,bend:.24*side,face:.10*side,tilt:-.10*side,chest:.012,jaw:.45,white:.5,ears:[-.5,-.5]},q)}
 if(of.rush){const q=w*of.rush*at(0,.16,1.2,.9);add(m,{neck:.13,head:-.08,tuck:.075,sink:.018,arch:.010,step:.40,lilt:-.55,clamp:.70,under:-.04,nostril:.3,white:.3,ears:[-.35,-.35]},q)}
 // He goes down on the hand with all his weight, every step comes a little late, and the broad rump
 // rolls from one side to the other like that of a cow.
 if(of.sulk){const q=w*of.sulk*at(.06,.36,1.25,.9);add(m,{neck:-.32,head:.09,chest:-.040,up:-.080,pitch:-.085,tuck:-.050,sink:-.030,step:-.28,bounce:-.25,lilt:1.0,late:-.25,clamp:.35,ears:[-.45,-.45]},q)}
 if(of.lash){const q=w*of.lash*at(0,.07,.85,.75);m.swish+=1.25*q*side*Math.sin(11.5*t/Math.sqrt(k));m.flag+=.30*q*(.5+.5*Math.cos(11.5*t/Math.sqrt(k)));add(m,{ears:[-.4,-.4]},q)}
 if(of.mild){
  const q=free*a*of.mild,one=die(side+3,2)<.5?0:1;m.ears[one]-=.7*q*at(0,.10,.20,.30)
  const over=q*at(.55,.22,.35,.50);m.ears[0]+=.7*over;m.ears[1]+=.7*over;m.puff+=.45*q*at(.42,.08,.14,.34);m.neck-=.035*q*at(.42,.20,.20,.60)
 }
}
export function offended(m:Mood,s:Float32Array,free:number,events:readonly Told[],steps:Parameters<typeof heard>[0],version:number,seed:number,of:Taken,legs=true){
 const list=wrongs(s,events,steps,version,seed,legs);if(!list.length)return
 // Two at once are not twice as bad: each counts for what the others have left over, and a new one
 // pushes the old one aside as fast as it comes itself.
 let rest=1;for(const q of list.sort((x,y)=>y.a-x.a)){takes(m,q,of,free*rest);rest*=1-.75*q.a*smooth(q.t/.3)*(1-smooth((q.t-1.8)/1))}
}
// The hand that he has to fight. Every horse has his head up and wrings his tail then (aids.ts); to
// that comes his own, for as long as it lasts.
export function fights(m:Mood,s:Float32Array,free:number,of:Taken){
 const a=free*smooth(steady(s,Aid.Against)*1.1);if(!a)return
 const q=a*(1-.5*of.mild)
 add(m,{ears:[-.3,-.3],clamp:.35,tuck:.09,sink:.03,lilt:-.5},q*of.pins);add(m,{head:.05,jaw:.15,white:.2},q*of.toss)
 add(m,{step:.20,tuck:.04,lilt:-.25},q*of.rush);add(m,{up:-.050,chest:-.030,pitch:-.035,neck:-.12,step:-.25,lilt:.6},q*of.sulk)
}
