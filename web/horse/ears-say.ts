// What his ears say while he is ridden. Up to here some ten things added their share to them at once: each half halt,
// the fly, the sum was a tremble (it changed its mind thirty times a second), and in the last five strides before a
// fence they stood back or sideways and came forward with the last one. An ear is a finger that points. It stays with a thing for
// half a second and longer, and is over at the next one within a tenth. And only one thing at a time has it:
//  fence   five strides out both lock on to it and stay there until he goes off. A horse who doubts keeps one with his rider,
//          and that is the only warning there is.
//  leg     a leg or a voice, and one comes back to it, stays for half a second and goes forward again. In front of a fence it only dips.
//  hand    a hard one hurts: both back, short.
//  aside   somebody gets up at the boards, the stand claps for a big fence: the ear on that side goes there.
//  idle    otherwise the one is ahead while the other listens, now this one and now that, and never both of them still for a
//          second. How long the one and how long the other is the horse: a pony is all ears for what comes, a cob for his rider.
// Who is cross, frightened or fighting says so himself (temper.ts, aids.ts, reactions.ts): that has them before all of this.
// Functions of the state, the clock and the controls that every ride keeps: a replay and a seek show the same.
import {clip} from '../mesh'
import type {Course} from '../../content/courses'
import {Happens as H,St} from '../../content/ride-events'
import {floorOf} from '../../content/small'
import {steady} from './gait-change'
import {drift} from './odd'
import {doubting} from './doubt'
import {bell,type Mood,type Rode} from './reactions'
import {sight} from './sights'
import type {Style} from './style-table'

export const since=26
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const die=(a:number,b:number)=>{const x=Math.sin(a*12.9898+b*78.233+8.3)*43758.5453;return x-Math.floor(x)}
type Steps=Rode['steps']
type Pair=[number,number]
const LISTENS=-.86,ASIDE=-.40

// ---- What the rider does -----------------------------------------------------------
// From 26 on each leg has a control of its own, the ninth and the tenth, and heard() in aids.ts knows only the older ones: the
// leg of today's riding was answered by nobody.
const legOf=(q:readonly number[])=>Math.max(q[8]??0,q[9]??0)>.05||!!(q[5]&9)
// A rider who puts the leg on in every stride would nail the ear to the back: of those he hears one in two.
const NEWS=114
export function asks(steps:Steps,tick:number,seed:number){
 const legs:number[]=[];if(!steps?.length)return legs
 let i=steps.length-1;while(i>=0&&steps[i].tick>tick)i--
 for(let k=i;k>0&&tick-steps[k].tick<130;k--){
  const a=steps[k-1].input,b=steps[k].input,at=steps[k].tick
  if(legOf(b)&&!legOf(a)){
   let j=k-1;while(j>0&&!legOf(steps[j].input)&&at-steps[j].tick<=NEWS)j--
   if(at-steps[j].tick>NEWS||die(seed+.3,at)<.5)legs.push((tick-at)/120)
  }
 }
 return legs
}
const most=(list:readonly number[],a:number,b:number,c:number)=>list.reduce((x,t)=>Math.max(x,bell(t-.012,a,b,c)),0)

// ---- The fence ----------------------------------------------------------------------
// How much of him is with the fence that he is ridden to: from the metres to it and from how straight he stands before it, for
// the core gives neither in a turn. A stride of a canter is three and a half metres, and he goes off two before it. A bold
// one has it a stride sooner than a cob.
export function locks(s:Float32Array,c:Course,bold:number){
 // Off the ground he is with it still, and what they do in the air belongs to ears-fence.ts.
 if(s[19]>=0)return 1
 const g=c.g[s[24]];if(!g)return 0
 const x=g.p[0]-s[1],v=g.p[1]-s[2],far=Math.hypot(x,v),ahead=(x*Math.sin(s[3])+v*Math.cos(s[3]))/Math.max(.5,far),straight=Math.abs(g.d[0]*x+g.d[1]*v)/Math.max(.5,far)
 const from=19.5+1.8*bold+.55*Math.max(0,s[4]-6)
 return smooth((from-far)/1.6)*Math.max(smooth((4-far)/1.5),smooth((ahead-.80)/.12)*smooth((straight-.55)/.2))
}

const apart=(p:Pair,own:number,w=1)=>{p[1-own]+=w*smooth((.45-p[own])/1.05)*Math.max(0,.60+.28*p[1-own]-p[1-own]);return p}
// ---- In between ---------------------------------------------------------------------
// One of two states each, ahead or with the rider, and one after the other. The second ear is a quarter of the way behind the
// first, so that they are seldom alike. prick is Style.ears, look how much he looks about him.
export function idles(t:number,seed:number,{ears:prick,look}:Pick<Style,'ears'|'look'>):Pair{
 const every=1.75-.25*look,ahead=.52+.16*prick,own=die(seed,3)<.5?0:1,at=t+.22*drift(t,2.9,seed,41)
 const p=[0,1].map(i=>{
  const u=at/every+die(seed,7)+(i===own?0:.27),n=Math.floor(u),x=u-n,go=.13/every
  // The value of this turn, and of the one before it, which it comes from.
  const front=(n:number)=>.42+.40*die(seed+i*3.1,n+.2)+.12*prick,back=(n:number)=>die(seed+i*5.3,n+.6)<.42-.25*look||i===own&&die(seed,n+.9)<.5?LISTENS+.22*die(seed+i,n):ASIDE-.14*die(seed+i,n)
  return x<ahead?back(n-1)+(front(n)-back(n-1))*smooth(x/go):front(n)+(back(n)-front(n))*smooth((x-ahead)/go)
 }) as Pair
 // Never both of them away: that would be a cross horse. The own one goes first.
 return apart(p,own)
}
// ---- All of it ------------------------------------------------------------------------
// felt is what the ears had from the events alone (a look, a spook, a buck), cross how far temper has laid them back, land the
// seconds since he touched down. free is nought over a fence. raw is the state of the core itself: which fence comes next is put off in
// the other one (slowed in gait-change.ts), for the sake of his back, by up to a second.
export type Said={fence:number,leg:number,pain:number,doubt:number}
export function says(m:Mood,s:Float32Array,o:{c:Course,version:number,steps:Steps,events:Rode['events'],clock:number,seed:number,manner:Readonly<Style>,free:number,felt:readonly number[],cross:number,land:number,raw?:Float32Array,weary?:number}):Said{
 const {c,version,steps,events,clock,seed,manner,free,felt,cross,land,raw=s,weary=0}=o,none={fence:0,leg:0,pain:0,doubt:0}
 if(version<since||c.mode===1)return none
 const w=free*smooth((s[4]-.4)/1.2);if(!w)return none
 // The lens behind him looks past the rider on the right: there one sees the right ear and never the left one, so it is this one that has something to say.
 const own=1,to=idles(clock,seed,manner).map(x=>x-.26*weary*Math.max(0,x)) as Pair,over=(i:number,x:number,w:number)=>{to[i]+=w*(x-to[i])}
 const fence=locks(raw,c,clip(.5+.5*manner.ears)-1.2*weary),legs=asks(steps,s[0],seed)
 // What stirs beside him, and the stand after a big fence that stayed up: it claps on the nearer side, while he is a stride or two away.
 const seen=sight(c,raw,clock,seed,manner.look);if(seen.on){
  // Ahead of him both go to it, beside him the one that is nearer.
  const a=Math.abs(seen.to),near=seen.to>0?0:1,w_=smooth(2.2*seen.on)*(1-fence),beside=smooth((a-.28)/.4);over(near,.9+(ASIDE-1)*beside,w_);over(1-near,.9,w_*(1-smooth(a/.45)));apart(to,near,w_*beside)
 }
 const claps=clapping(events,s[0],c);if(claps){const near=claps.side<0?0:1,w_=claps.how*(1-fence);over(near,ASIDE-.12,w_);apart(to,near,w_)}
 // The leg, and the other ear stays in front meanwhile: so one sees which one it was.
 const leg=most(legs,.075,.50,.22);over(own,LISTENS-.08,leg*(1-fence));over(1-own,.72,.8*leg*(1-fence))
 // Up they go. In front of the fence a leg is a dip of one ear and no more, or it would look like a doubt.
 const doubt=smooth(doubting(s,version)/.17),dip=.20*most(legs,.06,.10,.16)*(1-doubt)
 for(const i of [0,1])over(i,.94-(i===own?dip:.05),fence)
 // He would rather not. From the first of it on, and through all of the lock.
 if(doubt){over(own,-.92,doubt);over(1-own,.95,doubt)}
 // A half halt is no pain: a good rider has less than .8 in his hand for 97 hundredths of a round.
 const pain=smooth((Math.max(steady(s,St.ReinL),steady(s,St.ReinR))-.84)/.11);for(const i of [0,1])over(i,-.80,pain)
 // Himself first. An ear goes back in a tenth of a second and never farther than flat: who was very cross had it there in a twentieth.
 const holds=Math.max(clip(1.4*Math.max(...felt.map(Math.abs))),smooth((steady(s,St.Against)-.12)/.45),smooth(cross/.85))
 // Behind a fence he has first to put them where the landing leaves them (ears-fence.ts).
 const have=w*(1-holds)*smooth((land-.10)/.25)
 for(const i of [0,1]){const has=have?Math.max(-1,m.ears[i]):m.ears[i];m.ears[i]=has+have*(to[i]-has)}
 return {fence:fence*have,leg:leg*have,pain:pain*have,doubt:doubt*have}
}
// A clean jump over one of the big ones of this course, or the last. side is the nearer long side, above nought to the right.
const size=new WeakMap<Course,number>()
const tall=(c:Course)=>{let h=size.get(c);if(h===undefined){const all=c.g.filter(g=>g.k).map(g=>g.h).sort((a,b)=>b-a);size.set(c,h=(all[Math.floor(all.length*.4)]??9))}return h}
// left goes to nought where something comes in between: he shook his head for joy, was startled, and his nose was 26 cm away in one tick.
// Which fence it was stays: the one who looks round at her rider does it later behind a big one, and changed her mind half way.
export function hard(events:Rode['events'],tick:number,c:Course){
 let left=1
 for(let i=events.length-1;i>=0;i--){
  const e=events[i];if(e.tick>tick)continue
  if(e.type===H.Refusal||e.type===H.Unseated||e.type===H.Stumble){left*=1-smooth((tick-e.tick)/24);continue}
  if(e.type!==H.Landing)continue
  const g=c.g[e.index??-1];if(!g||g.h<tall(c)-1e-6)return
  for(let k=i-1;k>=0&&events[k].type!==H.TakeOff;k--)if(events[k].type===H.Rail||events[k].type===H.Rattle)return
  for(let k=i+1;k<events.length&&events[k].tick<e.tick+90;k++)if(events[k].type===H.Rail)return
  return {since:(tick-e.tick)/120,index:e.index!,g,tick:e.tick,left}
 }
}
function clapping(events:Rode['events'],tick:number,c:Course){
 if(c.mode!==0||c.home)return
 const h=hard(events,tick,c);if(!h?.left||h.since>2.6)return
 const half=floorOf(c).half,x=h.g.p[0]>0?half-h.g.p[0]:-half-h.g.p[0],side=x*h.g.d[1]>0?1:-1
 return {side,how:h.left*bell(h.since-1.25,.12,.75,.28)}
}
