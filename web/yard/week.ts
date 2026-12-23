// One week in the yard. What you did not do yourself, the groom has done well
// enough: nothing here waits for the player, and nothing punishes a week away.
import {bell} from '../../content/people'
import {seenLines} from '../../content/yard/diary'
import {clamp,drawn,feeling,remember,temper,tempers,tenth,write,type Life,type Moment} from './life'
import {needs,trusted,worthOf} from './care'
import {heightOf,homebred,matured} from './growth'
import {spared,watch} from './health'
import {awayDays,day,eased,inHand,noted,planFor,readiness,type Seven} from './training'

// What the week was, as the career knows it. `plan` is rest, flatwork or
// jumping at home, unless the horse has a plan of your own. `rounds` were ridden
// at a show, `tall` over this height for its grade, 1 being what it is ready
// for. `vet` is how far the building for the care of horses has come. `quiet` is
// for a mare: 1 in foal and past the fourth month, 2 with a foal at foot.
export type Week={away:boolean,rounds:number,tall:number,plan:number,vet?:number,quiet?:0|1|2}
// What the groom makes of a plan: field and hedges for a mare in foal, a gentle
// start after a long rest, and nothing that a sign speaks against.
export const asDone=(l:Life,plan:Seven,kind:number,quiet:0|1|2,at:Moment):Seven=>spared(l,quiet?plan.map((k,i)=>quiet===1&&k>1&&k!==9&&i%3===2?8:0) as Seven:eased(l,plan,kind),at)
export function pass(was:Life,w:Week,at:Moment):Life{
 const l=structuredClone(matured(was,at)),b=l.body,seen=l.did?.[0]===at?l.did[1]:0,cm=heightOf(l.skill)
 // --- Seven days, as planned or as the groom had to change them
 const plan=planFor(l,w.plan),days=w.away?awayDays(Math.round(w.rounds)):asDone(l,plan,w.plan,w.quiet??0,at).map(k=>[k,0] as [number,number])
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
 return noted(l,was,plan,w.away,at)
}
// About once in five weeks somebody notices something about this horse, and what
// it is comes from its character: the further from the middle, the more often.
export function observe(l:Life,at:Moment):void{
 const r=drawn(l,'seen',at);if(r()>.2)return
 const list:[string,number,number][]=[...tempers.map((k,i)=>[k,Number(l.nature[i]+l.drift[i]>50),Math.abs(temper(l,k)-50)+4] as [string,number,number]),...l.likes.map(k=>['likes '+k,1,9] as [string,number,number]),...l.fears.map(k=>['fears '+k,0,9] as [string,number,number])]
 let n=r()*list.reduce((t,q)=>t+q[2],0);const [what,much]=list.find(q=>(n-=q[2])<0)??list[0]
 if(!l.diary.slice(-5).some(e=>e[2]===what)){
  // Not what was written about it the last times.
  const n=seenLines(what,much),told=l.diary.filter(e=>e[1]==='seen'&&e[2]===what&&e[3]===much).slice(1-n).map(e=>Number(e[4])%n),left=Array.from({length:n},(_,i)=>i).filter(i=>n<2||!told.includes(i))
  write(l,at,'seen',what,much,left[Math.floor(Math.abs(bell(r))*1e4)%left.length])
 }
}
// What a ride leaves behind. It is asked once a round is over. `done` is a round
// that was ridden to the end, `kind` the mode of the course, 1 being dressage.
export type Ridden={done:boolean,faults:number,falls:number,stops:string[],over:string[],rubs:number,kind:number,where?:string,tall?:number}
export function ridden(was:Life,q:Ridden,at:Moment):Life{
 const l=structuredClone(was)
 // The first class of a horse that was brought up here is a day for the diary.
 if(q.where&&homebred(l)&&!l.diary.some(e=>e[1]==='first'))write(l,at,'first',q.where,q.tall??0)
 // A horse that is asked to go when it has nothing left goes, and remembers who
 // asked. No clear round makes up for that.
 const spent=['over','sore'].includes(readiness(l,at).state)
 if(spent){trusted(l,q.kind===1?-.4:-1.2);l.sour=tenth(clamp(l.sour+2.5));if(!l.diary.slice(-6).some(e=>e[1]==='spent'))write(l,at,'spent')}
 if(q.falls){trusted(l,-5);write(l,at,'fell')}
 else if(q.kind===1)trusted(l,q.done&&!spent?.35:0)
 else if(q.stops.length){trusted(l,-.9*Math.min(3,q.stops.length));write(l,at,'stopped',q.stops[0],q.stops.length)}
 else if(q.done&&!q.faults){trusted(l,spent?0:1.3);write(l,at,'clear',...(q.where?[q.where,q.tall??0]:[]))}
 else if(q.done&&!spent)trusted(l,.35)
 // Fear of a kind of fence grows with a stop and heals with every quiet jump.
 for(const k of new Set(q.stops))remember(l,k,-16-(50-temper(l,'bold'))*.12-(q.falls?14:0),at)
 for(const k of new Set(q.over))if(!q.stops.includes(k)&&(l.fears.includes(k)||l.memory.some(m=>m[0]===k&&m[1]<0))){
  // As it stood when the horse last met one. What time alone has healed is told
  // on the day when it shows.
  const last=l.memory.find(m=>m[0]===k)?.[2]??at,before=feeling(l,k,last);remember(l,k,7,at)
  if(before<-15&&feeling(l,k,at)>=-15)write(l,at,'easy',k)
 }
 return l
}
