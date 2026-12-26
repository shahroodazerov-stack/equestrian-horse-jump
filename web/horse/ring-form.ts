// What a rider sees of the pace and of a turn from behind his horse, where the game has him for nearly all of a round. The canter of
// a ring goes from 4.7 to 7.5 metres a second, and until this file croup, withers and neck stood at the same height at both ends
// of it, to within three centimetres: six moments of one round were six times the same back.
//
//  long    he makes himself long and flat. The neck goes down and out until the head is gone before the rider, the withers sink
//          between the shoulders, the hind feet are left behind and drag out, and the tail comes up off the croup. In the
//          country it goes on from there into the gallop, which has a body of its own (field-form.ts).
//  short   every stride goes up before it goes on. The croup sinks over hind legs that stay bent and goes up and down more, the
//          neck stands up in front of the rider with the nose in, the tail hangs in a quiet arch.
//  a turn  he goes round it from the poll to the tail: the head comes out beside the rider on the inside, the ribs lean in over
//          the legs, that hip is the lower one, and the hind leg that carries all of it lets the croup down and pushes it up
//          again in every stride. How far the legs stand outside of the weight has legLean in pace-change.ts.
//
// How long or short he is just now, and that the next fence takes it from him, has gait-change.ts (LONG, SHORT).
// By eye, from photographs of show jumpers. Pure functions of the state. Bend and face are above nought to the left.
import {St} from '../../content/ride-events'
import {clip} from '../mesh'
import {AWAY,LONG,SHORT,changeOf,readiness,steady} from './gait-change'
import {study} from './pace-change'
import {taught} from './schooled'
import {bell,type Mood} from './reactions'
import {left as leftAfter} from '../jump/peck'
import {highOf,swingOf} from './stride-behind'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
export const since=26
// How hard the turn is, -1 to 1, above nought to the right. Round a circle of twenty metres at the canter of a round it is three quarters.
export const turnForm=(speed:number,turn:number)=>{const pull=speed*turn/9.81;return Math.sign(pull)*smooth((Math.abs(pull)-.08)/.34)}
export function ringForm(m:Mood,s:Float32Array,free:number,version:number,field=false,events?:Parameters<typeof leftAfter>[1]){
 if(study.off||version<since)return
 // Who has been on his nose gets up first (jump/peck.ts).
 const w=free*changeOf(s,version).share[3]*(events?leftAfter(s[0],events).body:1);if(!w)return
 const long=field?0:w*steady(s,LONG),short=w*steady(s,SHORT),round=w*turnForm(steady(s,4),steady(s,32)),hard=Math.abs(round),high=swingOf(s,free,version)*highOf(s)
 if(long){
  m.neck-=.24*long;m.head+=.18*long;m.chest-=.030*long;m.up-=(.055+.012*high)*long;m.pitch-=.004*long;m.tuck-=.060*long;m.arch-=.004*long
  m.trail+=.11*long;m.under+=.040*long;m.ahead+=.030*long;m.crest-=.008*long;m.flag+=.40*long;m.nostril+=.25*long;m.mane+=.4*long
 }
 if(short){
  m.neck+=.19*short;m.head-=.19*short;m.chest+=.012*short;m.pitch+=.026*short;m.tuck+=.075*short;m.sink+=(.060-.030*high)*short;m.up+=.016*high*short;m.arch+=.008*short
  m.step+=.30*short;m.under+=.045*short;m.crest+=.016*short;m.flag+=.18*short;m.still+=.25*short
 }
 // He leans on the outside pair of legs, and between them his back swings a little less than on a straight line.
 // Who gathers a horse for the turn held his croup still in it: it went up and down by 9 cm, where a straight line has 16.
 if(round){m.bend-=.20*round;m.face-=.10*round;m.bank+=.060*round;m.roll+=.035*round;m.sink+=(.018-.045*high)*hard;m.neck-=.03*hard;m.lilt-=.17*hard}
}
// What the round costs him. He starts with all of today's strength and comes to the last fence of a Grand Prix with six tenths of it, and he
// cantered to that one exactly as he had to the first: only the page afterwards said that he was tired. The neck sinks a little from fence to
// fence and the nose goes ahead of it, the feet come up less, the shoulders hang between the legs and the croup rolls with every stride, the
// ears let go of what is around him and the tail falls. A horse in the country has more of all of it (weary in field-form.ts), and there it
// is measured. This is by eye, and grows so slowly that nobody sees it begin.
export const worn=(s:Float32Array)=>smooth((.96-s[St.Tank])/.44)
export function wears(m:Mood,s:Float32Array,free:number,version:number){
 if(study.off||version<since||taught(s,version))return
 const {share,led}=changeOf(s,version),w=free*share[3]*worn(s)*(1-.45*smooth(readiness(s,version)/.4)),p=s[7];if(!w)return
 // For a fence he pulls himself together. And who has nothing left hangs his head by himself (state in reactions.ts): that takes over from here.
 const own=w*(1-clip((.46-s[St.Tank])/.34))
 m.neck-=.150*own;m.head+=.058*own;m.chest-=.016*w;m.tuck-=.016*w;m.step-=.15*w;m.jaw+=.08*own
 // From behind the rider is in front of all of that. There it is the croup: it goes from one side to the other over legs that no longer hold it,
 // lowest on the side and in the moment of the stride in which it is lowest in a fresh horse too. The lead
 // changes where the phase wraps, and there it is nought.
 m.lilt+=.15*w;m.roll+=.029*w*(led??s[8])*smooth(Math.min(p,1-p)/.10)*Math.cos(2*Math.PI*(p+.35))
 m.flag-=.60*w;m.ears[0]-=.26*own;m.ears[1]-=.26*own;m.nostril+=.25*own
}
// How far the croup goes up and down. A real horse bounces on a short stride and stays flat on a long one. Here every stride between 5
// and 7 metres a second had the same 19 to 20 cm, and seen from behind, where the croup is most of the horse, one pace looked like the other.
// Who is tired comes off the ground more heavily, by 3 cm on the treadmill (field-form.ts).
export const bounceOf=(s:Float32Array,version:number)=>study.off||version<since||taught(s,version)?1:1+changeOf(s,version).share[3]*(.14*steady(s,SHORT)-.26*steady(s,LONG)*(1-Math.abs(turnForm(steady(s,4),steady(s,32))))+.12*worn(s)*(1-steady(s,SHORT)))
// The rein has a length. Every sign of how he is ridden moves neck and head by itself, and together they had the mouth between 77 and 121 cm
// away from the rider's hand on the ground of one round: the rein was a rubber band. A horse on contact keeps his mouth within a hand's reach
// of one place between two fences, and what goes beyond that the head gives back. A degree of the head is .85 cm of rein and one of the neck
// .3 (measured on four horses in 2694 moments). land is how long he has gone on the ground since the last fence. Not for one who fights the hand: there the rider has to give or lose him.
const REACH=9,deg=180/Math.PI
export function onTheRein(m:Mood,s:Float32Array,free:number,version:number,land:number){
 if(study.off||version<since)return
 // The signs themselves go with free already, and what is left of them in the air lies within the rein.
 const w=smooth(3*free)*changeOf(s,version).share[3]*(1-smooth(steady(s,St.Against)*1.6))*smooth((land-.2)/.55);if(!w)return
 // A half halt takes the nose in and the neck up by itself as well (col in pair.ts), and a third of one is the rule on a course.
 const held=steady(s,13)-.35,far=(.85*(m.head-.17*held)-.30*(m.neck+.071*held))*deg
 m.head+=w*(REACH*Math.tanh(far/REACH)-far)/.85/deg
}
// The first stride behind a fence. He comes down with the croup under him, and from there the hind legs push him on again: the loin closes
// over them and opens as far as in no other stride of the round. It opened by 4 degrees there and by 9 in all the others, so for the
// second in which everybody looks at him his back was a plank. Not where the next fence is one stride away: he stays closed for that one.
export function opens(m:Mood,s:Float32Array,version:number,land:number){
 if(study.off||version<since||s[19]>=0||land>1)return
 const w=changeOf(s,version).share[3]*steady(s,AWAY);if(!w)return
 m.tuck+=w*(.045*bell(land-.18,.13,.02,.13)-.118*bell(land-.33,.15,.03,.17))
}
