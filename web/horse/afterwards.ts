// What a horse does when it is over. After a clear round one bucks for joy, one tosses its head
// and shakes it, one only pricks its ears, and one that has nothing left lets the neck go and
// blows. A horse that has lost its rider throws up its head, trots off high with the tail over its
// back, looks round for him, and stands at last with its head up, listening.
//
// The ride goes on after the finish (web/show/way-out.ts), and the core counts the seconds since
// a fall (St.Down) and slows him from canter to trot, walk and halt. The feet belong to the core:
// here is only what neck, back and tail say. Everything comes from the events and the state of
// one moment, so forwards, backwards and slowly give the same horse.
import {clip} from '../mesh'
import {Happens as H,St} from '../../content/ride-events'
import {add,bell,buck,type Mood,type Told} from './reactions'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const die=(a:number,b:number)=>{const x=Math.sin(a*12.9898+b*78.233+4.1)*43758.5453;return x-Math.floor(x)}
export type Joy={kind:'buck'|'toss'|'proud'|'spent'|'quiet',size:number,at:number,side:number}
// Which of them he is. Trust and heat make him gay, an empty tank and rails on the ground do not.
export function joyOf(seed:number,finish:number,{trust,heat,tank,faults,jig}:{trust:number,heat:number,tank:number,faults:number,jig:number}):Joy{
 const spent=clip((.40-tank)/.25),a=die(seed,finish),b=die(seed+3.7,finish),gay=(1-spent)*clip(.15+.55*a+.35*(trust-.5)+.35*heat+.25*jig)
 const kind=faults>0?spent>.3?'spent':'quiet':spent>.4?'spent':gay>.78?'buck':gay>.55?'toss':'proud'
 return {kind,size:kind==='spent'?.5+.5*spent:clip(.35+.55*gay+.2*b),at:.45+.9*b,side:a*13%1>.5?1:-1}
}
// How he carries his tail then belongs to the horse: glad in style-table.ts. .3 is a cob who lets it
// swing low behind him, 1.2 a hot mare who throws it over her back. beat is the phase of his stride.
export function rejoice(m:Mood,t:number,joy:Joy,speed:number,w=1,carries=.6,beat=0){
 const {kind,size,at,side}=joy,slow=1-smooth((speed-1.7)/1.6),age=t-at
 if(kind==='spent'){
  // The reins go long, and he takes all of it as soon as he need not canter any more.
  const low=w*size*smooth((t-1.4)/2)*(.45+.55*slow)
  m.neck-=.30*low;m.head+=.10*low;m.heave=Math.max(m.heave,low*(.25+.75*winded(t)));m.nostril+=.8*low;m.ears[0]-=.35*low;m.ears[1]-=.35*low;m.clamp+=.2*low
  const blow=low*bell(t-5.3,.09,.45,.5);m.puff+=blow;m.jaw+=.12*blow
  return
 }
 blows(m,t,w*slow,size,side)
 if(kind==='quiet')return
 const glad=w*bell(t-.15,.5,5.2,3.4)
 m.neck+=.07*glad;m.flag+=(.12+.62*carries)*glad;m.swish+=glad*(.75-.30*carries)*Math.sin(beat+.4);m.step+=.25*glad;for(const i of [0,1])m.ears[i]=m.ears[i]*(1-glad)+.8*glad
 if(kind==='buck'){
  // For a buck in the ride the core throws the body as well. Nobody does that here.
  const go=w*smooth((speed-3)/1.2),lift=go*size*bell(age-.08,.17,.05,.24)
  add(m,buck(age,.75*size,side),go);m.pitch-=.135*lift;m.up-=.030*lift;m.step+=.6*lift
 }
 // After the leap, or instead of it: the head goes up and is shaken out.
 const after=age-(kind==='buck'?1.05:0),shake=w*size*bell(after,.16,.55,.55),wag=Math.sin(17*after)
 m.neck+=.13*w*size*bell(after,.14,.05,.35)-.05*shake;m.head+=.12*w*size*bell(after,.12,.04,.30)
 m.tilt+=.13*shake*wag;m.face+=.09*shake*Math.sin(17*after-.9);m.lid+=.4*shake
}
// He has jumped twelve fences and more: his flanks go once a second when he comes back to a walk, and it takes him
// two minutes until one no longer sees it.
export const winded=(t:number)=>Math.exp(-Math.max(0,t-14)/50)
// How often he has breathed since the finish. He begins at 95 to the minute and is down to 37 after one; a horse that has done
// nothing has 17. Added up, because a breath that is only made slower runs away from the one before it.
export const gasps=(t:number)=>.55*t+1.03*32*(1-Math.exp(-Math.max(0,t)/32))
// It is over, and the rein goes long. He takes it out of the hand bit by bit, nose forward and down, blows out all the air
// he has, long, and shakes the bit about once. Walking, and not before he has come back to it.
function blows(m:Mood,t:number,w:number,size:number,side:number){
 const long=w*smooth((t-4.4)/1.8),out=w*bell(t-5.9,.12,.95,.60),bites=w*bell(t-7.0,.25,.8,.4)
 m.neck-=.26*long+.05*out;m.head+=.13*long;m.crest+=.012*long;m.heave=Math.max(m.heave,.95*long*winded(t));m.nostril+=.35*long+.6*bell(t-5.5,.3,1.1,.5)*w
 m.puff+=(.55+.3*size)*out*(.86+.14*Math.sin(75*t));m.lid+=.30*out;m.jaw+=.05*long+.20*bites*(.5-.5*Math.cos(13*(t-7)));m.tilt+=side*.06*bites*Math.sin(11*(t-7))
 for(const i of [0,1])m.ears[i]=m.ears[i]*(1-.6*long)-(i?.30:.16)*long
}
// down is how long the rider has been on the ground, side where he lies: 1 right.
export function alone(m:Mood,down:number,side:number,speed:number,seed:number){
 const t=down,fright=bell(t,.16,.35,1.3),free=smooth(t/.5),going=smooth((speed-.7)/.9),trot=bell(speed-1.6,.9,.6,1),stand=1-smooth(speed/.8)
 const to=side<0?-1:1,look=(from:number,long:number)=>bell(t-from,.32,long,.45)
 // Up and away from what fell off him, then round to see it: once on that side, once on the other.
 const back=to*(look(.75,.7)-.75*look(2.35,.6)+(.8+.2*stand)*look(4.05+.4*die(seed,1),2.2))
 m.neck+=.20*fright+.17*free+.06*trot;m.head+=.05*fright+.06*free;m.pitch+=.012*free*going
 m.bend+=.34*back;m.face+=.24*back;m.tilt-=.05*back
 m.flag+=free*(.95*going+.35*(1-going));m.clamp+=.5*bell(t,.08,.15,.35);m.step+=.6*free*going;m.white+=.8*fright;m.lid-=.35*fright+.12*free;m.nostril+=.6*free
 // Both ears on it when he looks, one there and one ahead between two looks.
 const on=Math.min(1,Math.abs(back)),ear=[-1,1].map(k=>k===to?-.35:.75)
 for(const i of [0,1])m.ears[i]=m.ears[i]*(1-free)+free*(ear[i]+(.9-ear[i])*Math.max(on,stand))-.9*bell(t,.05,.12,.3)
 // He stands and blows at it, loudly.
 const snort=bell(t-3.4,.06,.22,.35)+stand*bell(t-5.4,.06,.3,.4);m.puff+=.9*snort;m.nostril+=.4*snort
}
// w is nought over a fence. Up to 21 the core told nobody of a fall.
export function afterwards(m:Mood,events:readonly Told[],s:Float32Array,w:number,seed:number,jig:number,glad=.6){
 const down=s[St.Down]
 if(down>0){alone(m,down,s[St.DownSide],s[4],seed);return}
 let end=0;for(let i=events.length-1;i>=0&&!end;i--)if(events[i].type===H.Finish&&events[i].tick<s[0])end=events[i].tick
 if(!end)return
 rejoice(m,(s[0]-end)/120,joyOf(seed,end,{trust:s[St.Trust],heat:s[St.Heat],tank:s[St.Tank],faults:s[27],jig}),s[4],w,glad,2*Math.PI*s[7])
}
