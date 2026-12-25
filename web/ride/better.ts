// What got better since the last evening. After every round in the ring a few
// numbers of it are kept: how far from the spot he left the ground, how often the
// rider went with him, how soft the hand was, how he landed. One of them is told
// after a round, if it is so much better that luck does not explain it. Rounds
// with other help or on another version of the riding are never compared, and
// lower fences are no progress.
import {tr} from '../../content/text'
import {Happens,type Jump} from '../../content/ride-events'
// off and square are sums over the jumps in metres, the rest are counts of them.
export type Past={day:number,version:number,help:number,tall:number,n:number,off:number,square:number,along:number,soft:number,level:number,clean:number,told?:Matter}
const matters=['off','along','soft','level','clean'] as const
export type Matter=typeof matters[number]
const kept=120,fewest=4,evening=8
export const pastOf=(r:{version:number,help:number,events:readonly {type:number,jump?:Partial<Jump>}[]},tall:number,day:number):Past|undefined=>{
 const p:Past={day,version:r.version,help:r.help,tall,n:0,off:0,square:0,along:0,soft:0,level:0,clean:0}
 for(const {type,jump:j} of r.events){
  if(type!==Happens.Jumped||j?.off===undefined||j.landed===undefined)continue
  p.n++;p.off+=Math.abs(j.off);p.square+=j.off*j.off
  p.along+=+(Math.abs(j.fold??0)<.35);p.soft+=+((j.mouth??0)<.1);p.level+=+(j.landed>=.75);p.clean+=+((j.fore??1)>=0&&(j.hind??1)>=0)
 }
 return p.n<fewest?undefined:p
}
export const keep=(rounds:readonly Past[]|undefined,p:Past)=>[...rounds??[],p].slice(-kept)
const sum=(list:readonly Past[],k:'n'|'square'|Matter)=>list.reduce((s,p)=>s+p[k],0)
const height=(list:readonly Past[])=>list.reduce((s,p)=>s+p.tall*p.n,0)/sum(list,'n')
// By how many standard errors `now` is better than `then`.
function gain(now:readonly Past[],then:readonly Past[],k:Matter){
 const n=sum(now,'n'),m=sum(then,'n'),a=sum(now,k)/n,b=sum(then,k)/m
 if(k==='off')return (b-a)/Math.sqrt(Math.max(1e-6,sum(now,'square')/n-a*a)/n+Math.max(1e-6,sum(then,'square')/m-b*b)/m)
 const p=(sum(now,k)+sum(then,k))/(n+m);return p*(1-p)?(a-b)/Math.sqrt(p*(1-p)*(1/n+1/m)):0
}
// The last round against the evening before. On the first evening, the last two
// rounds against the first two.
export function better(rounds:readonly Past[]):{matter:Matter,now:Past[],then:Past[]}|undefined{
 const last=rounds.at(-1);if(!last)return
 const same=rounds.filter(p=>p.version===last.version&&p.help===last.help),today=same.filter(p=>p.day===last.day),days=[...new Set(same.map(p=>p.day))].filter(d=>d<last.day).reverse()
 const before=days.map(d=>same.filter(p=>p.day===d)).find(l=>sum(l,'n')>=evening)
 const [now,then]=before?[today,before]:today.length>=4?[today.slice(-2),today.slice(0,2)]:[]
 if(!now||!then||height(now)<height(then)-6)return
 const told=new Set(today.map(p=>p.told)),best=matters.filter(k=>!told.has(k)).map(k=>({k,by:gain(now,then,k)})).sort((a,b)=>b.by-a.by)[0]
 return best&&best.by>2?{matter:best.k,now,then}:undefined
}
const daysOf=()=>[tr`On Sunday`,tr`On Monday`,tr`On Tuesday`,tr`On Wednesday`,tr`On Thursday`,tr`On Friday`,tr`On Saturday`]
export function betterWords({matter:k,now,then}:{matter:Matter,now:Past[],then:Past[]}):string{
 const a=now[0].day,b=then[0].day,n=sum(now,'n'),x=sum(now,k),m=sum(then,'n'),y=sum(then,k),cm=(v:number)=>Math.round(v*100)
 const when=a===b?tr`In your first two rounds`:a-b===1?tr`Yesterday`:a-b<7?daysOf()[(b+4)%7]:tr`Last time`
 if(k==='off')return tr`${cm(x/n)}\u00a0cm off the spot on average. ${when} it was ${cm(y/m)}.`
 const was=tr`${when} it was ${y} of ${m}.`
 return (k==='along'?tr`You went with the horse over ${x} of ${n} fences.`:k==='soft'?tr`A soft hand over ${x} of ${n} fences.`:k==='level'?tr`Back in balance after ${x} of ${n} landings.`:tr`Nothing touched at ${x} of ${n} fences.`)+' '+was
}
// Called once when a round is over. What it says is kept beside the ride, and on
// the round itself, so that it is told once an evening.
const words=new WeakMap<object,string>()
export const betterOver=(ride:object)=>words.get(ride)??''
export function noteRound(rounds:readonly Past[]|undefined,ride:Parameters<typeof pastOf>[0],tall:number,day:number):Past[]|undefined{
 const past=pastOf(ride,tall,day);if(!past)return rounds&&[...rounds]
 const all=keep(rounds,past),found=better(all)
 if(found){past.told=found.matter;words.set(ride,betterWords(found))}
 return all
}
// Out of a save. A round that is damaged is left out and never costs the save.
export function checkedRounds(x:unknown):Past[]|undefined{
 if(!Array.isArray(x))return
 const whole=(v:unknown,b:number)=>Number.isInteger(v)&&v as number>=0&&v as number<=b
 const out=x.slice(-kept).filter((p:Past)=>p&&typeof p==='object'&&whole(p.day,1e6)&&whole(p.version,999)&&whole(p.help,999)&&whole(p.tall,300)&&whole(p.n,99)&&p.n>=fewest&&
  ['along','soft','level','clean'].every(k=>whole(p[k as Matter],p.n))&&[p.off,p.square].every(v=>Number.isFinite(v)&&v>=0&&v<1e4)&&(p.told===undefined||matters.includes(p.told)))
  .map(({day,version,help,tall,n,off,square,along,soft,level,clean,told}:Past)=>({day,version,help,tall,n,off,square,along,soft,level,clean,...(told?{told}:{})}))
 return out.length?out:undefined
}
