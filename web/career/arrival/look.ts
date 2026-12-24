// What a horse shows that sees a place: how high the head comes, where the ears point,
// whether it blows. Numbers for the pose, as in web/horse/reactions.ts, and like there
// each is a pure function of time. `t` counts from the first picture of the walk, `still`
// from the moment the horse stands and is below nought before it.
//
//  walks   neck long and low, one ear to the rider: it knows the place
//  looks   the head comes up, both ears go to one thing, then it is done with it
//  blows   it stands with a high neck, looks to one side, then the other, and snorts
//  fence   as high, the weight behind, ears on the fence and the neck bent away from it
import {bell,blank,bounded,type Mood} from '../../horse/reactions'
export type Does='walks'|'looks'|'blows'|'fence'
const smooth=(t:number)=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x)}
const both=(m:Mood,by:number,to:number)=>{m.ears=m.ears.map(e=>e*(1-by)+to*by)}
// A snort: the nostrils go wide, then the breath comes out and the nose dips.
function blow(m:Mood,age:number){
 const wide=bell(age,.22,.5,.4),out=bell(age-.24,.08,.34,.36)
 m.nostril+=wide;m.puff+=out*(.86+.14*Math.sin(75*age));m.neck-=.05*out;m.head+=.05*wide;m.lid+=.3*out
}
// `side` is where the thing is that he looks at: 1 to his left, -1 to his right.
export function moodOf(does:Does,t:number,still:number,side:number,on:Readonly<Mood>=blank()):Readonly<Mood>{
 const m:Mood={...on,ears:[...on.ears],curl:[...on.curl],rest:[...on.rest]}
 if(does==='walks'){
  const heard=bell(t-1.1,.2,.8,.3)
  m.neck-=.085;m.head+=.02;m.ears[side>0?0:1]-=.35*heard
  // One glance on the way, no more.
  const seen=bell(t-5.1,.5,.9,.7);m.bend+=side*.10*seen;m.face+=side*.10*seen;both(m,seen,.8)
  return bounded(m)
 }
 const near=smooth((t-.4)/1.6),up=does==='looks'?near*(1-.75*smooth((still-1.1)/.9)):near
 if(does==='looks'){
  m.neck+=.13*up;m.head+=.04*up;m.nostril+=.25*up;both(m,up,.95)
  const turn=smooth((still+.5)/.6)*(1-smooth((still-1)/.8));m.bend+=side*.17*turn;m.face+=side*.15*turn
  return bounded(m)
 }
 const there=smooth((still+.7)/.8),over=smooth((still-1.5)/.7)
 m.neck+=.12*up+.13*there;m.head+=.05*up+.02*there;m.chest+=.03*there;m.nostril+=.3*up+.2*there;m.lid-=.35*there;m.flag+=.25*there;both(m,up,1)
 if(does==='blows'){
  // First with one eye, then with the other.
  m.bend+=side*(.17*there-.27*over);m.face+=side*(.15*there-.24*over);m.tilt-=side*.04*there
  blow(m,still-.75)
 }else{
  // The feet stay where they are and the horse goes back over them.
  m.tuck+=.13*there;m.sink+=.03*there;m.pitch+=.03*there;m.clamp+=.35*there
  m.bend+=side*.16*there;m.face-=side*.05*there;blow(m,still-1.2)
 }
 return bounded(m)
}
