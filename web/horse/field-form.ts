// The horse in the country: what the body does at a gallop, up and down a hill, on the way
// to water and in it, over a ditch, and where it lands lower than it took off. The riding
// core gives the pace, the ground under the horse and the four hooves. That it is steep,
// that there is water behind the fence, that the ground falls away, stands in the course
// and in its terrain, so a picture of any moment knows it.
//
//  gallop    the neck goes out ahead of him, 20 to 25 degrees above level, the nose is carried
//            well ahead of it, and both pump once a stride: down while the forelegs carry, up
//            as the hind legs come under. The loin folds and opens with them, the trunk lies
//            lower between legs that reach farther. The tail streams.
//  uphill    the weight goes to the front, the neck low and out, the loin pushes harder.
//  downhill  the croup sinks, the hocks stay under, the neck comes up and back.
//  tired     the neck sinks and swings, he comes up more heavily, the feet skim the ground.
//  water     he sees it, comes up and back, goes in with high knees and hocks.
//  ditch     a look down into it, then long and flat with the neck out.
//  a drop    a look down, over the edge with the neck up behind him as a counterweight,
//            down steeply on straight forelegs, and only then he folds.
// By eye, from photographs of eventing and racing. What the gallop does is measured, on the plates
// that Muybridge took of a racehorse and in studies on the treadmill: docs/gaits.md. Until version
// 25 crest and back were nearly one line and the head went up and down by half a metre.
import {clip} from '../mesh'
import {fordsOf,groundAt,type Course,type Gate} from '../../content/courses'
import {relief,standOn} from '../wild-relief'
import {waterAt} from '../../content/country'
import {St} from '../../content/ride-events'
import {study} from './pace-change'
import type {Mood} from './reactions'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const ramp=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))

// How much of a gallop it is: nought in the canter of the arena, 1 from 9.4 m/s on.
export const galloping=(speed:number)=>ramp(speed,7.0,9.4)
// The height of the ground under his fore or hind end as the trunk takes it, from the heights around that place. At the edge of a bank it goes
// up by two thirds of a metre within a hand's breadth, and he tipped by 25 degrees in two ticks. Half a ton goes by the mean of
// what lies up to 90 cm before and behind: on an even slope that is the slope, and over an edge it is a bow.
// height is asked for every ten centimetres, and must itself be even over that much (evenGround). Between two bare heights an edge can hide: his neck trembled by
// two centimetres on the steps. Then they were asked for at fixed places of his way, and with each hair by which he turned, a kilometre from the middle of the map,
// those places slid by twenty centimetres along it.
const near=9,wide=18,shares=[near,wide].map(half=>Array.from({length:2*half-1},(_,i)=>(1+Math.cos(Math.PI*(i+1-half)/half))/(2*half)))
export function underBody(height:(x:number)=>number,half=near){
 const share=shares[half===near?0:1];let sum=0
 for(let i=0;i<share.length;i++)sum+=share[i]*height((i+1-half)*.1)
 return sum
}
// The ground of a course as straight lines between the corners of squares of ten centimetres. A corner is worked out once, and he is over the same ones for many ticks.
const CELLS=1<<14
type Even={of:unknown,x:Int32Array,v:Int32Array,h:Float64Array}
const evens=new WeakMap<Course,Even>()
export function evenGround(c:Course){
 let e=evens.get(c);const of=c.land?relief(c):undefined
 if(!e||e.of!==of)evens.set(c,e={of,x:new Int32Array(CELLS).fill(1<<30),v:new Int32Array(CELLS),h:new Float64Array(CELLS)})
 const {x,v,h}=e,corner=(i:number,j:number)=>{const n=(Math.imul(i,73856093)^Math.imul(j,19349663))>>>7&CELLS-1;if(x[n]!==i||v[n]!==j){x[n]=i;v[n]=j;h[n]=standOn(c,i*.1,j*.1)}return h[n]}
 return (u:number,w:number)=>{const a=u*10,b=w*10,i=Math.floor(a),j=Math.floor(b),p=a-i,q=b-j;return (corner(i,j)*(1-p)+corner(i+1,j)*p)*(1-q)+(corner(i,j+1)*(1-p)+corner(i+1,j+1)*p)*q}
}
// And how much a hoof tips with the ground under it: with a hillside all of it, with an edge that steps up under the toe nothing.
export const underHoof=(rise:number)=>Math.atan(rise)*(1-ramp(Math.abs(rise),.2,.45))
// The ground ahead, as a share of the steepest that the tracks have. He looks at what is
// coming and still carries what was: from a stride behind to a stride ahead. For his neck an edge is a hill that begins slowly, over twice as far.
export function slope(c:Course,x:number,v:number,heading:number,version=25){
 const u=Math.sin(heading),w=Math.cos(heading),even=version<26?undefined:evenGround(c),on=(d:number)=>standOn(c,x+u*d,v+w*d),at=!even?on:(d:number)=>underBody(k=>even(x+u*(d+k),v+w*(d+k)),wide),grade=.6*(at(2.6)-at(-.6))/3.2+.4*(at(.7)-at(-2.1))/2.8
 return {up:ramp(grade,.012,.072),down:ramp(-grade,.012,.072)}
}
// How far the ground lies lower where he lands than where he takes off, in metres.
export function dropOf(c:Course,g:Gate,reach=2.9){return groundAt(c,g.p[0]-g.d[0]*reach*.8,g.p[1]-g.d[1]*reach*.8)-groundAt(c,g.p[0]+g.d[0]*(g.l+reach),g.p[1]+g.d[1]*(g.l+reach))}
// Depth of the water under him, and nought on dry ground. In Attica it is a pool of fourteen
// metres behind the fence.
export function wade(c:Course,x:number,v:number){
 if(c.land)return Math.max(0,(waterAt(c,x,v)??-1e3)-groundAt(c,x,v))
 let deep=0
 for(const num of fordsOf(c)){
  const g=c.g.find(g=>g.num===num&&!g.alt);if(!g)continue
  const x0=x-g.p[0],v0=v-g.p[1],on=x0*g.d[0]+v0*g.d[1],off=Math.abs(x0*g.d[1]-v0*g.d[0])
  deep=Math.max(deep,.12*ramp(on,.3,2.5)*(1-ramp(on,12,14))*(1-ramp(off,6,9)))
 }
 return deep
}

// A fence with water behind it.
const wetBehind=(c:Course,g:Gate)=>fordsOf(c).includes(g.num)&&(!c.land||waterAt(c,g.p[0]+g.d[0]*7,g.p[1]+g.d[1]*7)!==undefined)

// How far he comes down behind it, 0 to 1, over an edge alone and with water as well.
function fallOf(c:Course,g:Gate){const edge=ramp(dropOf(c,g),.06,.42);return {edge,fall:Math.max(edge,wetBehind(c,g)?.55:0)}}
// And how far he comes up onto a bank with it.
const riseOf=(c:Course,g:Gate)=>ramp(-dropOf(c,g),.10,.50)
// The first stride: from the neck held up behind him into the fold, and up again.
function lands(m:Mood,fall:number,landed:number){
 const hold=1-smooth(landed/.30),bow=smooth(landed/.34)*(1-ramp(landed,.36,.90))
 m.neck+=fall*(.38*hold-.24*bow);m.head+=fall*(.10*hold-.06*bow);m.pitch-=fall*.035*hold;m.chest+=fall*(.020*hold-.03*bow);m.tuck+=fall*(.05*hold+.14*bow);m.sink+=fall*.03*bow
}
// Up onto a bank it is the other way round: with the forehand up there he folds in the middle, sits down and pulls both hind legs over the
// edge under him. His neck helps, down and out. how: 0 to 1, how much of that there is just now. He was a board on the steps before.
function climbs(m:Mood,rise:number,how:number){
 const w=rise*how;m.tuck+=.30*w;m.arch+=.034*w;m.chest-=.075*w;m.up-=.13*w;m.pitch-=.22*w;m.neck-=.46*w;m.head+=.26*w
}
// How long after the first forefoot is up there: at its most as the hind feet come under him.
const pulls=(landed:number)=>(.75+.25*smooth(landed/.10))*(1-ramp(landed,.22,.50))
// runs: how much faster than in the core he still looks (jump/landing.ts).
// In the air: flies is the number of the fence under him, left that of the one before and after the seconds that he was on the ground between them.
export type Ground={c:Course,landed?:number,version?:number,flies?:number,left?:number,after?:number,runs?:number}
export function country(m:Mood,s:Float32Array,free:number,{c,landed=9,version=25,flies,left,after=9,runs=0}:Ground){
 if(study.off||c.mode!==2)return
 const v=s[4]+runs,phase=s[7]*2*Math.PI,air=s[19]>=0
 const next=c.g[s[24]],last=c.g[s[46]],over=air?flies!==undefined?c.g[flies]:(last&&Math.hypot(last.p[0]-s[1],last.p[1]-s[2])<(version<25?5:s[19]*s[43]*v)?last:next):undefined
 // In the air it is the one that he has jumped in this flight, however far behind him: down into water he flies more than five metres on,
 // and there the head fell by 22 cm for the last three ticks.
 // The fence he is coming to. He keeps what he does about it as he takes off, and free takes
 // it away in the first quarter of the arc. Who runs past it forgets it.
 const goal=air?over:next,far=goal?.k?(goal.p[0]-s[1])*goal.d[0]+(goal.p[1]-s[2])*goal.d[1]:99,ahead=far<26&&(air||far>-2.5)?free*(air?1:ramp(far,-2.5,0)):0
 // How far he has come back in front of water (some of it he gives up for the take-off), and how deep he stands in it. Both take
 // the stretch out of the gallop.
 const come=ahead&&wetBehind(c,goal!)?ramp(-far,-24,-11)*(1-.55*ramp(-far,-7,-2.4))*ahead:0,deep=smooth(wade(c,s[1],s[2])/.10)*free*ramp(v,.4,2)
 const run=galloping(v)*free*(1-.75*Math.max(come,deep))
 const {up,down}=slope(c,s[1],s[2],s[3],version),going=free*ramp(v,.8,3),strong=ramp(v,3.5,8)
 if(run){
  // The phase counts from the first hind foot. That is when the neck is highest and the
  // loin most folded; both are longest as the forelegs take over.
  const pump=Math.cos(phase+.55),fold=Math.cos(phase+.35)
  // From 26 on the neck pumps in trunkWave (gait-trunk.ts), where nothing cuts the wave off, and the head keeps ahead of it.
  if(version<26){m.neck+=run*(-.185+.068*pump);m.head+=run*(.33-.085*Math.cos(phase+.1));m.chest+=run*.014*pump;m.tuck+=run*(.012+.090*fold)}
  else{m.neck+=.020*run;m.head+=.36*run;m.bounce-=.16*run;m.chest+=run*.014*pump;m.tuck+=run*(.012+.045*fold)}
  m.arch+=run*(.008+.016*fold);m.up-=.035*run
  m.flag+=.22*run;m.ears[0]-=.22*run;m.ears[1]-=.22*run;m.nostril+=.40*run
 }
 if(up){
  const w=going*up
  m.neck-=w*(version<26?.09+.045*strong:.16+.080*strong);m.head+=w*.09;m.pitch-=w*.028;m.tuck+=w*(.035+(version<26?.035:.012)*strong*Math.cos(phase+.35));m.chest-=w*.012;m.nostril+=.3*w
 }
 if(down){
  const w=going*down
  m.neck+=w*(version<26?.15+.07*strong:.18+.080*strong);m.head-=w*.10;m.pitch+=w*.055;m.tuck+=w*.15;m.sink+=w*.060;m.chest+=w*.020;m.flag+=.2*w
 }
 // ---- The last third of the way ----
 // What is left of him goes from 1 to about .4 on a long track. From .62 down it shows, and always more: the neck goes
 // down and out and is swung to help him along, a moment late, he comes off the ground more heavily and lets the feet
 // skim it, the ears go out to the sides and the tail falls. Measured are the 3 cm that the trunk goes up and down more
 // and that he can no longer stretch (docs/gaits.md), the rest is by eye.
 const weary=version<26?0:free*ramp(v,2,6)*(1-.7*Math.max(come,deep))*ramp(.64-s[St.Tank],0,.24)
 if(weary){
  const swing=Math.cos(phase+.2)
  m.neck+=weary*(-.220+.020*swing);m.head+=weary*(.09-.030*swing);m.chest-=.020*weary;m.pitch-=.018*weary;m.bounce+=.14*weary;m.tuck-=.030*weary;m.under-=.04*weary;m.trail+=.05*weary
  m.step-=.16*weary;m.late+=.10*weary;m.roll+=.022*weary*Math.sin(phase);m.aside+=.012*weary*Math.sin(phase-.4)
  m.ears[0]-=.55*weary;m.ears[1]-=.55*weary;m.nostril+=.45*weary;m.jaw+=.12*weary;m.heave=Math.max(m.heave,weary);m.flag-=.35*weary;m.clamp+=.10*weary
 }
 // ---- Something in front of him ----
 // For the take-off itself he gathers himself with the jump (weight.ts). With the check in front of water and the hill down to it on
 // top of that he left the ground at nine metres a second with his croup at 1.11 m and his stifles shut, like a dog that sits.
 const own=version<25?1:1-.8*(air?1:smooth(s[36])),had={tuck:m.tuck,sink:m.sink,pitch:m.pitch}
 if(ahead){
  const shy=s[St.Grip]>0?1.25-.75*clip(s[St.Trust]):.7,fall=ramp(dropOf(c,goal!),.10,.42),close=ramp(-far,-15,-6.5)*ahead
  if(come){
   // A check: he comes up in front and back on his hocks, both ears on it.
   m.neck+=.37*come;m.head-=.15*come;m.tuck+=.20*come;m.sink+=.060*come;m.pitch+=.060*come;m.step+=.22*come
   m.ears[0]+=1.1*come;m.ears[1]+=1.1*come;m.flag+=.15*come;m.nostril+=.3*come
  }
  // Down goes the nose, to see the bottom of a ditch or the ground behind the edge.
  const peer=Math.max(goal!.k===6?shy:0,.8*fall)*close
  if(peer){m.neck-=.24*peer;m.head-=.16*peer;m.tuck+=.07*peer;m.sink+=.02*peer;m.ears[0]+=1.0*peer;m.ears[1]+=1.0*peer}
  for(const k of ['tuck','sink','pitch'] as const)m[k]=had[k]+(m[k]-had[k])*own
 }
 // ---- In the water: every foot has to come out of it, and the hind legs shove ----
 if(deep){m.step+=.55*deep;m.neck+=.30*deep;m.head-=.10*deep;m.tuck+=.11*deep;m.sink+=.030*deep;m.pitch+=.045*deep;m.up+=.024*deep*Math.cos(phase-1);m.flag+=.35*deep;m.ears[0]-=.2*deep;m.ears[1]+=.3*deep}
 // ---- In the air and after it ----
 // Off again a stride after a drop, and he is still folded over the forelegs that caught him. That runs out in the air: it was over
 // in one tick, and the whole neck came up by 10 cm.
 if(air&&left!==undefined&&after<.9){const t=s[19]*s[43];if(t<.2){lands(m,fallOf(c,c.g[left]).fall*(1-smooth(t/.2)),after+t);if(version>=25)climbs(m,riseOf(c,c.g[left]),pulls(after+t)*(1-smooth(t/.2)))}}
 const g=air?over:landed<1?last:undefined
 if(!g?.k)return
 const {edge,fall}=fallOf(c,g)
 if(air){
  const t=s[19],down=ramp(t,.42,.86)
  if(version>=25)climbs(m,riseOf(c,g),.75*ramp(t,.45,.95))
  if(fall){m.neck+=.38*fall*down-.10*edge*smooth(t/.22)*(1-ramp(t,.3,.55));m.head+=.10*fall*down-.08*edge*smooth(t/.25)*(1-ramp(t,.3,.6));m.pitch-=.035*fall*down;m.chest+=.020*fall*down;m.tuck+=.05*fall*down}
  if(g.k===6){const flat=smooth(t/.25)*(1-ramp(t,.70,1));m.neck-=.17*flat;m.head+=.17*flat;m.tuck-=.10*flat;m.pitch-=.02*flat;m.flag+=.3*flat}
 }else{
  if(fall)lands(m,fall,landed)
  if(version>=25)climbs(m,riseOf(c,g),pulls(landed))
 }
}
