// One week in the yard. What you did not do yourself, the groom has done well
// enough: nothing here waits for the player, and nothing punishes a week away.
import {bell} from '../../content/people'
import {clamp,drawn,remember,temper,tempers,tenth,write,type Life,type Moment} from './life'
import {needs,trusted,worthOf} from './care'
import {heightOf} from './growth'
import {spared,watch} from './health'
import {awayDays,day,inHand,planFor} from './training'

// What the week was, as the career knows it. `plan` is rest, flatwork or
// jumping at home, unless the horse has a plan of your own. `rounds` were ridden
// at a show, `tall` over this height for its grade, 1 being what it is ready
// for. `vet` is how far the building for the care of horses has come.
export type Week={away:boolean,rounds:number,tall:number,plan:number,vet?:number}
export function pass(was:Life,w:Week,at:Moment):Life{
 const l=structuredClone(was),b=l.body,seen=l.did?.[0]===at?l.did[1]:0,cm=heightOf(l.skill)
 // --- Seven days, as planned or as the groom had to change them
 const plan=planFor(l,w.plan),days=w.away?awayDays(Math.round(w.rounds)):spared(l,plan,at).map(k=>[k,0] as [number,number])
 if(l.own!==clamp(w.plan,0,2))delete l.own
 l.plan=[...plan]
 for(const [k,rounds] of days)day(l,k,at,{vet:w.vet,tall:w.tall,rounds})
 watch(l,at,{away:w.away,vet:w.vet,days:days.map(q=>q[0])})
 b.weight=tenth(clamp(b.weight+(worthOf(l.feed)-needs(l))*.55+(l.field===2?.4:0),12,88))
 // The groom brushes and sees to the feed. A week without your hands leaves a
 // clean horse in fair order, but the shine is yours.
 if(!(seen&2)&&Math.abs(b.weight-50)>7){const by=b.weight<50?1:-1;l.feed=[clamp(l.feed[0]+by,1,4),clamp(l.feed[1]+(by>0&&l.feed[0]>=4?1:by<0&&l.feed[0]<=2?-1:0),0,5),l.feed[2]]}
 b.dirt=tenth(clamp(Math.min(b.dirt+(l.field?16:7),46)-(seen&1?0:8)));b.shine=tenth(clamp(b.shine+(l.feed[2]?.5:-.5)-(b.shine-(seen&1?70:46))*.12))
 // A box makes sour and a field makes good again, whatever the work was.
 l.sour=tenth(clamp(l.sour+(w.away?3:0)+(l.field===0?4:l.field===1?-3:-5)))
 // Without you trust goes slowly back to that of a horse that is well kept.
 if(!seen)l.trust=tenth(l.trust+(52-l.trust)*.012)
 // --- What somebody would write down
 const now=heightOf(l.skill);if(now>cm&&now>100&&!l.diary.some(e=>e[1]==='grew'&&Number(e[2])>=now))write(l,at,'grew',now)
 if(inHand(l)<-.5&&!l.diary.slice(-6).some(e=>e[1]==='empty'))write(l,at,'empty')
 if(l.sour>62&&!l.diary.slice(-6).some(e=>e[1]==='sour'))write(l,at,'sour')
 observe(l,at)
 return l
}
// About once in five weeks somebody notices something about this horse, and what
// it is comes from its character: the further from the middle, the more often.
export function observe(l:Life,at:Moment):void{
 const r=drawn(l,'seen',at);if(r()>.2)return
 const list:[string,number,number][]=[...tempers.map((k,i)=>[k,Number(l.nature[i]+l.drift[i]>50),Math.abs(temper(l,k)-50)+4] as [string,number,number]),...l.likes.map(k=>['likes '+k,1,9] as [string,number,number]),...l.fears.map(k=>['fears '+k,0,9] as [string,number,number])]
 let n=r()*list.reduce((t,q)=>t+q[2],0);const [what,much]=list.find(q=>(n-=q[2])<0)??list[0]
 if(!l.diary.slice(-5).some(e=>e[2]===what))write(l,at,'seen',what,much,Math.floor(Math.abs(bell(r))*1e4)%997)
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
