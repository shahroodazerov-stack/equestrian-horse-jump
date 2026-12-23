// One week in the yard. What you did not do yourself, the groom has done well
// enough: nothing here waits for the player, and nothing punishes a week away.
import {clamp,drawn,remember,temper,tenth,write,type Life,type Moment} from './life'
import {needs,trusted,worthOf} from './care'

// What the week was, as the career knows it. `plan` is rest, flatwork or
// jumping at home. `rounds` were ridden at a show, `tall` over this height for
// its grade, 1 being what it is ready for.
export type Week={away:boolean,rounds:number,tall:number,plan:number,vet?:number}
// The plan of the career in the seven days of the yard: 0 field, 1 hand walk,
// 2 flatwork, 3 gallop, 4 poles and grids.
const days:[Life['plan'],Life['plan'],Life['plan']]=[[0,0,1,0,0,1,0],[0,2,2,0,3,2,0],[0,2,4,0,2,4,0]]
export function pass(was:Life,w:Week,at:Moment):Life{
 const l=structuredClone(was),b=l.body,r=drawn(l,'week',at),seen=l.did?.[0]===at?l.did[1]:0
 l.plan=[...days[clamp(w.plan,0,2)]] as Life['plan']
 const work=w.away?3:l.plan.filter(d=>d>1).length,jumps=w.rounds*(1+Math.max(0,w.tall-1)*3)+(!w.away&&w.plan===2?2:0)
 // Legs pay for jumping and get better at rest. They say so before it is too late.
 b.legs=tenth(clamp(b.legs-jumps*1.9*(1+Math.max(0,(at-l.born)/52-14)*.06)+(w.away?1.5:[9,5.5,4][w.plan])*(1+(w.vet??0)*.2)*(l.field?1.1:1)))
 if(b.hurt&&b.hurt[1]<=at)delete b.hurt
 if(!b.hurt&&b.legs<38&&r()<(42-b.legs)/60){const weeks=2+Math.floor(r()*3);b.hurt=['strain',at+weeks,Math.floor(r()*4)];write(l,at,'ill','strain',weeks)}
 b.weight=tenth(clamp(b.weight+(worthOf(l.feed)-needs(l))*.55+(l.field===2?.4:0),12,88))
 // The groom brushes and the farrier comes when he is due. A week without your
 // hands leaves a clean horse, but the shine is yours.
 b.dirt=tenth(clamp(Math.min(b.dirt+(l.field?16:7),46)-(seen&1?0:8)));b.shine=tenth(clamp(b.shine+(l.feed[2]?.5:-.5)-(b.shine-(seen&1?70:46))*.12))
 if(at-b.shod>=8)b.shod=at
 if(at-b.jab>=26)b.jab=at
 if(at-b.teeth>=52)b.teeth=at
 l.sour=tenth(clamp(l.sour+(w.away?3.5:0)+(l.field===0?6:l.field===1?-5:-9)+(work>4?3:0)))
 // Without you trust goes slowly back to that of a horse that is well kept.
 if(!seen)l.trust=tenth(l.trust+(52-l.trust)*.012)
 return l
}
// What a ride leaves behind. The show asks this once a round is over.
export type Ridden={faults:number,falls:number,stops:string[],over:string[],rubs:number,kind:number}
export function ridden(was:Life,q:Ridden,at:Moment):Life{
 const l=structuredClone(was)
 if(q.falls){trusted(l,-5);write(l,at,'fell')}
 else if(!q.faults&&!q.stops.length){trusted(l,1.3);write(l,at,'clear')}
 else if(q.stops.length)trusted(l,-.9*q.stops.length)
 else trusted(l,.35)
 // Fear of a kind of fence grows with a stop and heals with every quiet jump.
 for(const k of new Set(q.stops))remember(l,k,-16-(50-temper(l,'bold'))*.12,at)
 for(const k of new Set(q.over))if(!q.stops.includes(k)&&(l.fears.includes(k)||l.memory.some(m=>m[0]===k&&m[1]<0)))remember(l,k,7,at)
 return l
}
