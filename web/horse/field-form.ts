// The horse in the country: what the body does at a gallop, up and down a hill, on the way
// to water and in it, over a ditch, and where it lands lower than it took off. The riding
// core gives the pace, the ground under the horse and the four hooves. That it is steep,
// that there is water behind the fence, that the ground falls away, stands in the course
// and in its terrain, so a picture of any moment knows it.
//
//  gallop    the neck goes out and down until crest and back are nearly one line, the nose
//            is carried ahead of it, and the neck pumps once a stride: out while the forelegs
//            carry, up as the hind legs come under. The loin folds and opens with them, the
//            trunk lies lower between legs that reach farther. The tail streams.
//  uphill    the weight goes to the front, the neck low and out, the loin pushes harder.
//  downhill  the croup sinks, the hocks stay under, the neck comes up and back.
//  water     he sees it, comes up and back, goes in with high knees and hocks.
//  ditch     a look down into it, then long and flat with the neck out.
//  a drop    a look down, over the edge with the neck up behind him as a counterweight,
//            down steeply on straight forelegs, and only then he folds.
// By eye, from photographs of eventing and racing. For the pump of the neck see docs/gaits.md.
import {clip} from '../mesh'
import {fordsOf,groundAt,type Course,type Gate} from '../../content/courses'
import {standOn} from '../wild-relief'
import {waterAt} from '../../content/country'
import {St} from '../../content/ride-events'
import {study} from './pace-change'
import type {Mood} from './reactions'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const ramp=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))

// How much of a gallop it is: nought in the canter of the arena, 1 from 9.4 m/s on.
export const galloping=(speed:number)=>ramp(speed,7.0,9.4)
// The ground ahead, as a share of the steepest that the tracks have. He looks at what is
// coming and still carries what was: from a stride behind to a stride ahead.
export function slope(c:Course,x:number,v:number,heading:number){
 const u=Math.sin(heading),w=Math.cos(heading),at=(d:number)=>standOn(c,x+u*d,v+w*d),grade=.6*(at(2.6)-at(-.6))/3.2+.4*(at(.7)-at(-2.1))/2.8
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

export type Ground={c:Course,landed?:number}
export function country(m:Mood,s:Float32Array,free:number,{c,landed=9}:Ground){
 if(study.off||c.mode!==2)return
 const v=s[4],phase=s[7]*2*Math.PI,air=s[19]>=0
 const next=c.g[s[24]],last=c.g[s[46]],over=air?(last&&Math.hypot(last.p[0]-s[1],last.p[1]-s[2])<5?last:next):undefined
 // The fence he is coming to. He keeps what he does about it as he takes off, and free takes
 // it away in the first quarter of the arc. Who runs past it forgets it.
 const goal=air?over:next,far=goal?.k?(goal.p[0]-s[1])*goal.d[0]+(goal.p[1]-s[2])*goal.d[1]:99,ahead=far<26&&(air||far>-2.5)?free*(air?1:ramp(far,-2.5,0)):0
 // How far he has come back in front of water (some of it he gives up for the take-off), and how deep he stands in it. Both take
 // the stretch out of the gallop.
 const come=ahead&&wetBehind(c,goal!)?ramp(-far,-24,-11)*(1-.55*ramp(-far,-7,-2.4))*ahead:0,deep=smooth(wade(c,s[1],s[2])/.10)*free*ramp(v,.4,2)
 const run=galloping(v)*free*(1-.75*Math.max(come,deep))
 const {up,down}=slope(c,s[1],s[2],s[3]),going=free*ramp(v,.8,3),strong=ramp(v,3.5,8)
 if(run){
  // The phase counts from the first hind foot. That is when the neck is highest and the
  // loin most folded; both are longest as the forelegs take over.
  const pump=Math.cos(phase+.55),fold=Math.cos(phase+.35)
  m.neck+=run*(-.185+.068*pump);m.head+=run*(.33-.085*Math.cos(phase+.1));m.chest+=run*.014*pump
  m.tuck+=run*(.012+.090*fold);m.arch+=run*(.008+.016*fold);m.up-=.035*run
  m.flag+=.22*run;m.ears[0]-=.22*run;m.ears[1]-=.22*run;m.nostril+=.40*run
 }
 if(up){
  const w=going*up
  m.neck-=w*(.09+.045*strong);m.head+=w*.09;m.pitch-=w*.028;m.tuck+=w*(.035+.035*strong*Math.cos(phase+.35));m.chest-=w*.012;m.nostril+=.3*w
 }
 if(down){
  const w=going*down
  m.neck+=w*(.15+.07*strong);m.head-=w*.10;m.pitch+=w*.055;m.tuck+=w*.15;m.sink+=w*.060;m.chest+=w*.020;m.flag+=.2*w
 }
 // ---- Something in front of him ----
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
 }
 // ---- In the water: every foot has to come out of it, and the hind legs shove ----
 if(deep){m.step+=.55*deep;m.neck+=.30*deep;m.head-=.10*deep;m.tuck+=.11*deep;m.sink+=.030*deep;m.pitch+=.045*deep;m.up+=.024*deep*Math.cos(phase-1);m.flag+=.35*deep;m.ears[0]-=.2*deep;m.ears[1]+=.3*deep}
 // ---- In the air and after it ----
 const g=air?over:landed<1?last:undefined
 if(!g?.k)return
 const edge=ramp(dropOf(c,g),.06,.42),fall=Math.max(edge,wetBehind(c,g)?.55:0)
 if(air){
  const t=s[19],down=ramp(t,.42,.86)
  if(fall){m.neck+=.38*fall*down-.10*edge*smooth(t/.22)*(1-ramp(t,.3,.55));m.head+=.10*fall*down-.08*edge*smooth(t/.25)*(1-ramp(t,.3,.6));m.pitch-=.035*fall*down;m.chest+=.020*fall*down;m.tuck+=.05*fall*down}
  if(g.k===6){const flat=smooth(t/.25)*(1-ramp(t,.70,1));m.neck-=.17*flat;m.head+=.17*flat;m.tuck-=.10*flat;m.pitch-=.02*flat;m.flag+=.3*flat}
 }else if(fall){
  // The first stride: from the neck held up behind him into the fold, and up again.
  const hold=1-smooth(landed/.30),bow=smooth(landed/.34)*(1-ramp(landed,.36,.90))
  m.neck+=fall*(.38*hold-.24*bow);m.head+=fall*(.10*hold-.06*bow);m.pitch-=fall*.035*hold;m.chest+=fall*(.020*hold-.03*bow);m.tuck+=fall*(.05*hold+.14*bow);m.sink+=fall*.03*bow
 }
}
