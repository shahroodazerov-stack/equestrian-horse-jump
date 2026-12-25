// The fence at home that goes up a hole each time it was jumped clear, without a picture.
// How high it stands is counted here in centimetres. When it was jumped well enough and
// when nobody sees the pole go up is said in homeride.ts, what the horse can do is said
// by the riding simulation alone.
import {clamp,remember,tenth,write,type Life,type Moment} from './life'
import {heightOf} from './growth'
import type {Mount} from '../../content/horse'

const {max,min,round}=Math
export const hole=5,lowest=70,highest=175
export type Went='clear'|'rail'|'stop'
// `best` is the highest one that stayed up today and `last` how the last jump went. `tries`
// counts every jump at it, `asked` those near the end of what the horse is ready for.
export type Hole={cm:number,best:number,last:Went|'',rails:number,shut:boolean,tries:number,asked:number,grade:number}
const five=(n:number)=>round(n/hole)*hole
// Five holes below what it is ready for, and later five below what it has done here.
export const startAt=(grade:number,done=0)=>clamp(five(max(grade,done))-5*hole,lowest,highest-5*hole)
export const beginAt=(grade:number,done=0):Hole=>({cm:startAt(grade,done),best:0,last:'',rails:0,shut:false,tries:0,asked:0,grade})
// How near a height is to its limits: 0 for an easy one, 1 one hole above the grade.
export const near=(q:Hole)=>clamp((q.cm-q.grade+15)/20,0,1.75)
// One jump at it. Clear: one hole up. A rail: once more. Two rails at one height or a horse
// that stops near its limit: it stays where it is, and can be jumped as often as one likes.
// Three holes below what it is ready for nothing ends: there it is mostly the rider's.
export function met(was:Hole,went:Went):Hole{
 const q={...was,last:went,tries:was.tries+1,asked:tenth(was.asked+near(was))}
 if(went==='clear'){q.best=max(q.best,q.cm);if(!q.shut&&q.cm<highest){q.cm+=hole;q.rails=0}else if(q.cm>=highest)q.shut=true}
 else if((++q.rails>1||went==='stop')&&near(was)>0)q.shut=true
 return q
}

// --- What stays ---------------------------------------------------------------------------
// The height of this horse at home, when that was, and the one before it.
export type Tall=[cm:number,at:Moment,before:number,then:Moment]
// How well it knows this fence: one more for every week in which it went home with a clear
// one near its limit, one less after a rail or a stop. From the third week without it, it goes.
type Known=[n:number,at:Moment]
type Kept=Life&{tall?:Tall,upright?:Known}
export const knows={most:10,power:2.4,scope:2.4,care:2}
export const knownOf=(l:Life,at:Moment):number=>{const q=(l as Kept).upright;return Array.isArray(q)&&q.length===2&&q.every(Number.isFinite)?clamp(q[0]-.5*max(0,at-q[1]-2),0,knows.most):0}
// The horse in its own ring. What it learned at this fence it has here, not at a show.
export const ownRing=(m:Mount,n:number):Mount=>n?{...m,power:min(100,m.power+knows.power*n),scope:min(100,m.scope+knows.scope*n),care:min(100,m.care+knows.care*n)}:m
export const tallOf=(l:Life):Tall|undefined=>{const q=(l as Kept).tall;return Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]>=lowest&&q[0]<=highest?q:undefined}
// What it is ready for where nothing but its life is known.
export const readyFor=(l:Life)=>heightOf(l.skill)
// The first ride of a week can win trust, every ride can lose it. What was asked near the
// limit goes into the legs. The last jump is the one that a horse takes home.
export function took(was:Life,at:Moment,q:Hole,first:boolean):Life{
 if(!q.tries)return was
 const l=structuredClone(was) as Kept,old=tallOf(was),many=max(0,q.tries-10)
 l.body.legs=tenth(clamp(l.body.legs-.35*q.asked-.35*many))
 if(q.last==='clear'){if(first){l.trust=tenth(max(l.trust,min(92,l.trust+.6+.25*min(4,q.asked))));remember(l,'upright',q.asked>1?8:4,at)}}
 else{l.trust=tenth(clamp(l.trust-(q.last==='stop'?1.2:.6)));remember(l,'upright',q.last==='stop'?-14:-7,at)}
 // Once a week, by the first ride that goes near the limit.
 if(l.upright?.[1]!==at&&q.asked>=.75)l.upright=[clamp(knownOf(was,at)+(q.last==='clear'?1:-1),0,knows.most),at]
 if(q.best>(old?.[0]??0)){l.tall=[q.best,at,...(old&&old[1]!==at?[old[0],old[1]]:old?[old[2],old[3]]:[0,at]) as [number,Moment]];write(l,at,'hole',q.best)}
 return l
}
