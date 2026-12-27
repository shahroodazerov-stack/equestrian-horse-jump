// The second before something goes wrong. A horse says it, and whoever rides with feeling hears it in time:
//  wavers  the canter is dying away. He loses the jump in it: the back goes hollow, the round bound breaks into
//          two flat ones, the hind feet come short and one shorter than the other, the croup dips and dips again, one
//          ear asks the rider what he wants. A leg now, and he goes on.
//  doubts  he does not want to go to that fence. He looks at it: neck short and high, both ears on it, the steps
//          get short and high, and behind he sucks back, the quarters stay under him and will not push.
// From version 27 on the core says how near he is to a no (St.Wavers), strides before he stops, and takes it back when
// the rider talks him over. Before that nobody knows what he thinks. That the canter is dying the core says from 30 on
// (St.Fades). From 25 to 29 it can be seen from a slow pace without a leg, far from a fence. Of the times when that shows,
// one in three ends in a trot within the next two strides, the others are saved: so it is shown weaker.
import {clip} from '../mesh'
import {St,tells} from '../../content/ride-events'
import {changeOf,DOUBT,PAST,steady} from './gait-change'
import {begun} from './gait-trunk'
import {add,type Mood} from './reactions'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
export function wavering(s:Float32Array,version:number){
 if(tells(version))return clip(s[St.Fades])
 if(version<25||s[19]>=0)return 0
 // Whoever has just struck off is slow and not dying. begun lets it run out into the trot.
 // 25 lets go of the canter at 4.17 m/s, 26 below 5.2 when nobody carries him.
 const [from,over]=version<26?[4.65,.40]:[4.80,.40]
 return .55*smooth((from-s[4])/over)*(1-smooth(steady(s,St.Leg)/.30))*(1-smooth(clip(s[36])/.25))*smooth(steady(s,5)-2)*smooth((changeOf(s,version).struck-.8)/.7)*begun(s,version)
}
// It fades by the same amount in every tick, and begins and ends that at once. His neck, which goes with it, would start and
// stop dead there, so the picture has the mean of it.
export const doubting=(s:Float32Array,version:number)=>version>=27?smooth(1.35*steady(s,DOUBT)):0
const past=(s:Float32Array)=>Math.tanh(3*steady(s,PAST))
// t the clock in seconds, seed the number of the horse: each has an ear of his own for the rider.
export function unsure(m:Mood,s:Float32Array,version:number,free:number,t:number,seed:number){
 const w=free*wavering(s,version),d=free*doubting(s,version);if(!w&&!d)return
 const phase=2*Math.PI*s[7],own=seed%2?1:0
 if(w){
  // Two short beats where there was one long one. The second dip is the deeper one, and that hip gives way with it.
  const beat=.5-.5*Math.cos(2*phase-1.0),limp=beat*(.62+.38*Math.sin(phase-2.0))
  add(m,{neck:.085+.045*Math.sin(2*phase-.6),head:.105,chest:.016,arch:-.020,crest:-.018,tuck:-.095+.075*limp,sink:.012+.046*limp,pitch:.010,up:-.020,under:-.085,step:-.22,bounce:-.24,lilt:-.55,ahead:-.030,
   roll:.055*limp*(own?1:-1),swish:.55*Math.sin(2*phase+.5)*(.5+.5*Math.sin(phase)),clamp:.25,late:.10*Math.sin(phase)},w)
  m.curl[own?2:0]-=.35*w
  m.ears[own]-=1.05*w;m.ears[1-own]+=.20*w
 }
 if(d){
  // He takes one eye to it and then the other, and never for long.
  // Once he stands, nobody asks him any more. His quarters come up from under him and only his eyes stay with the fence: for as long as the
  // rider thought it over he sat there with his croup eleven centimetres low.
  const {halt,share}=changeOf(s,version),rests=halt?share[0]*smooth((halt.since-1)/1.8):0,body=1-.9*rests,mind=1-.5*rests
  // The way past it is on one side, and there he falls out over his shoulder: neck and quarters stay behind on the other. From behind that is what one
  // sees of him, for as long as he is straight the rider hides his neck and his ears. He sinks behind, and every stride goes up more than on.
  const shift=Math.sin(3.2*t),side=mind*(past(s)*(1-rests)+rests*Math.tanh(1.8*Math.sin(4.1*t))),hold=.5+.5*Math.cos(phase-1.2)
  add(m,{neck:.330*mind,head:.085*mind,chest:.034*body,crest:-.014,pitch:.085*body,tuck:(.165+.035*hold)*body,sink:(.125+.040*hold)*body,ahead:-.075*body,under:-.075*body,step:.24*body,bounce:.40*body,lilt:-.60*body,bend:-(.72+.06*shift)*side,face:-.16*side,swing:.19*side*body,yaw:.21*side*body,
   nostril:.5*mind,white:.35*mind,jaw:.10*mind,lid:-.35*mind,flag:.30*mind,clamp:.25*body,swish:.6*side*body*Math.sin(phase)},d)
  for(const i of [0,1])m.ears[i]=m.ears[i]*(1-d)+1.0*d
 }
}
