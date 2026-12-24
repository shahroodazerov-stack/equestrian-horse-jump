// The last round at night: what one finds in the box, and what stays of it. A
// horse lies down where it feels safe, and it gets up when somebody comes. One
// that stays down has made an exception. So this is not a reward that is given
// out. It follows from trust, from the week it had and from who it is, and
// whoever knows the horse can tell before opening the door.
import {trusted} from './care'
import {drawn,temper,tenth,write,type Life,type Moment} from './life'
import type {Finds} from './barn/rest'

export const roundBit=16
export const went=(l:Life,at:Moment)=>l.did?.[0]===at&&!!(l.did[1]&roundBit)
// From here on it may lie down in front of you, below that it only watches.
export const trusts={doze:45,lie:75,flat:88,top:90}
const firstTime=(l:Life)=>!l.diary.some(e=>e[1]==='lay')
// Something that hurts, or a head full of work, keeps it on its feet.
const bothered=(l:Life,at:Moment)=>!!l.body.hurt&&l.body.hurt[1]>at||l.body.legs<60||!!l.signs?.some(s=>s[0]==='heat'||s[0]==='cough')||l.sour>=45
export function finds(l:Life,at:Moment,fresh=100):Finds{
 if(l.trust<trusts.doze||l.sour>=65)return 'watches'
 if(l.trust<trusts.lie||bothered(l,at))return 'dozes'
 // The first night on which it may, it does. After that not on every one: a calm
 // horse more often, a tired one too.
 if(firstTime(l))return 'lies'
 // Flat on its side and fast asleep: a few nights in a year, and only one that is calm by nature.
 if(l.trust>=trusts.flat&&temper(l,'calm')>=52&&drawn(l,'fast asleep',at)()<.09)return 'sleeps'
 const odds=.45+(l.trust-trusts.lie)*.014+(temper(l,'calm')-50)*.005+(fresh<60?.20:0)
 return drawn(l,'last round',at)()<odds?'lies':'dozes'
}
// How it went: how near you came, whether your hand lay on its neck, and whether
// it got up because of you. Once a week it counts.
export type Visit={found:Finds,near:number,hand:boolean,up:boolean,seconds:number}
export function visited(was:Life,at:Moment,v:Visit):{life:Life,by:number}|undefined{
 if(went(was,at)||v.seconds<4)return
 const l=structuredClone(was),first=firstTime(l),sleeps=v.found==='sleeps'&&!v.up,stays=v.found==='lies'&&!v.up&&v.near>.6
 const by=v.up?0:v.found==='watches'?.35:v.found==='dozes'?.35+.35*v.near:.4+.6*v.near+(v.hand?.4:0)
 if(by)trusted(l,by,trusts.top)
 l.did=[at,(l.did?.[0]===at?l.did[1]:0)|roundBit]
 // The first time stays in the diary for good and has its place in the years.
 if(sleeps)write(l,at,'slept');else if(stays)write(l,at,first?'lay':'lain')
 return {life:l,by:tenth(l.trust-was.trust)}
}
