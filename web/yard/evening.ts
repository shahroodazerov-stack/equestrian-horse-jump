// The evening at a show: what the day has left in a horse, one thing that there
// is time for, and what it is worth tomorrow. The page is pages/evening.ts, the
// words stand in content/yard/evening.ts, and effect.ts carries the result into
// the next ride. Nothing has to be done here: if nobody comes the groom does the
// sensible thing, a little less exact.
import {dice} from '../../content/people'
import {showOf} from '../../content/season-plan'
import {classes,type Class} from '../contest'
import type {Career,Horse,State} from '../career'
import {clamp,drawn,moment,skill,temper,tenth,type Life,type Moment} from './life'

// What there is to find, and what can be done about it. A save holds the
// numbers, so the order never changes.
export const finds=['well','leg','stiff','hot'] as const
export type Find=(typeof finds)[number]
export const cares=['ice','walk','peace'] as const
export type Care=(typeof cares)[number]
// `you` is 2 only while a number is worked out, as it would be with any other horse.
export type Eve=[at:Moment,day:number,find:number,leg:number,care:number,you:0|1|2]
export const minutes:Record<Care,number>={ice:20,walk:40,peace:0}

// Tomorrow against today, in points of energy and suppleness, and what the legs
// and the trust get from it for good. Every line has its price: ice makes a back
// cold, a walk takes strength, and whoever is left alone keeps his strength and
// stands himself stiff. So no row is best in both figures: the most energy and the
// loosest back never come from the same thing. tools/yard/felt.ts nights=1 rides
// all twelve.
type Worth=[energy:number,supple:number,legs:number,trust:number]
const worth:Record<Find,Record<Care,Worth>>={
 well:{ice:[-3,-3,3,0],walk:[-6,5,0,.4],peace:[5,0,2,.4]},
 leg:{ice:[-3,-2,8,.4],walk:[-6,-9,-5,0],peace:[4,-14,-3,0]},
 stiff:{ice:[-3,-15,1,0],walk:[-6,3,0,.4],peace:[5,-12,0,0]},
 hot:{ice:[-8,-9,2,-.5],walk:[-9,4,0,.4],peace:[2,-6,1,.2]}
}
const right:Record<Find,Care>={well:'peace',leg:'ice',stiff:'walk',hot:'walk'}
// The groom does what is right, as well as somebody can who has six of them.
const his=.7
const worthOf=(q:Eve,l?:Life):Worth=>{
 const find=finds[q[2]]??'well',care=cares[q[4]]??'peace',w=worth[find][care],by=l&&q[5]===1?takes(l,care):''
 // What it likes lets its back go, and what it minds costs it strength.
 return q[5]?by?[w[0]-(by==='minds'?taste:0),w[1]+(by==='likes'?taste:0),w[2],w[3]+(by==='likes'?.4:-.4)]:w:w.map((n,i)=>i<2?n-(1-his)*(i?find==='leg'?6:find==='stiff'?6:1:find==='hot'?5:2):n*his) as Worth
}
export const nightOf=(l:Life,at:Moment)=>{const q=l.eve?.[0]===at?l.eve:undefined;if(!q)return {energy:0,supple:0};const [e,s]=worthOf(q,l);return {energy:Math.round(e),supple:Math.round(s)}}

// --- What the hand finds ----------------------------------------------------------
// The day decides, and what the horse is like. A leg gets warm from rounds, rails
// and old wear, a back gets stiff in the lorry and in a small box, and a hot horse
// does not come down after a class.
export type Day={rounds:number,down:number,energy:number}
// Two evenings of the same kind are a horse, three are a machine. So nothing is
// found three times running, and the same answer is never right three times.
export function findOf(l:Life,at:Moment,day:number,d:Day):[find:Find,leg:number]{
 const r=dice(l.seed,'evening',at,day),was=l.eve?.[0]===at?l.eve:undefined,last=l.eve?finds[l.eve[2]]:undefined,past=finds[(l as Tried).past??-1],twice=last&&past&&bestFor(l,last)===bestFor(l,past)?bestFor(l,last):undefined
 const odds:[Find,number][]=[
  ['leg',.10+.06*d.rounds+.05*d.down+clamp(84-l.body.legs,0,40)*.016+(was?.[2]===1&&was[4]!==0?.5:0)],
  ['stiff',.16+clamp(62-skill(l,'supple'),0,30)*.010+(l.frame>2?.08:0)+(l.field===0?.10:0)+(was?.[2]===2&&was[4]!==1?.3:0)],
  ['hot',.08+clamp(52-temper(l,'calm'),0,40)*.012+clamp(d.energy-56,0,40)*.012],
  ['well',.24+(l.body.legs>94?.08:0)]
 ]
 for(const q of odds)q[1]*=bestFor(l,q[0])===twice?0:q[0]===last&&q[0]!=='leg'?.45:1
 let n=r()*odds.reduce((q,[,v])=>q+v,0);const find=(odds.find(([,v])=>v>0&&(n-=v)<0)??odds.find(([,v])=>v>0)??odds[3])[0]
 // A front leg lands, a hind leg pushes. The front ones pay more often.
 const hurt=l.body.hurt?.[2];return [find,hurt!==undefined&&hurt>=0?hurt:[1,3,1,3,0,2][Math.floor(r()*6)]]
}

// --- When ---------------------------------------------------------------------------
export type Evening={h:Horse,at:Moment,day:number,next:number,to:Class,rounds:number,down:number,place:string}
// The evenings that lie before the next class: a day of the show is over, this
// horse started on it, and there is another day. Nothing while a class is on.
export function evenings(y?:State):Evening[]{
 const v=y?.visit;if(!y||!v||v.live)return []
 const s=showOf(v.season,v.show),list=s?classes(s):[],next=list[v.next],at=moment(v.season,y.week);if(!s||!next)return []
 const ran=list.map((k,i)=>({k,d:v.done[i]})).filter(q=>q.d&&q.k.day<next.day),day=Math.max(-1,...ran.map(q=>q.k.day));if(day<0)return []
 return y.horses.filter(h=>v.horses.includes(h.id)).flatMap(h=>{
  const mine=ran.filter(q=>q.k.day===day&&q.d!.horse===h.id),sheets=mine.map(q=>q.d!.rows.find(r=>!r.id)?.r??[]);if(!mine.length)return []
  return [{h,at,day,next:next.day,to:next,rounds:sheets.reduce((n,r)=>n+Math.max(1,r.length),0),down:sheets.flat().reduce((n,f)=>n+Math.min(4,Math.round(f[0]/4)),0),place:s.place}]
 })
}
export const eveOf=(l:Life,e:Evening)=>l.eve?.[0]===e.at&&l.eve[1]===e.day?l.eve:undefined
// For the career: somebody could still go to the stable this evening.
export const eveningDue=(c:Pick<Career,'state'>):Evening|undefined=>evenings(c.state).find(e=>{const l=e.h.record?.life as unknown as Life|undefined;return !(l&&eveOf(l,e)?.[5])})

// --- What it does ----------------------------------------------------------------------
export function cared(was:Life,at:Moment,day:number,find:Find,leg:number,care:Care,you:boolean,guess=false):Life{
 const l=structuredClone(was);if(was.eve&&(was.eve[0]!==at||was.eve[1]!==day))(l as Tried).past=was.eve[2]
 l.eve=[at,day,finds.indexOf(find),leg,cares.indexOf(care),guess?2:you?1:0]
 // What the groom does is his work of every evening. Only yours is something extra.
 const [,,legs,trust]=you?worthOf(l.eve,l):[0,0,0,0];l.body.legs=tenth(clamp(l.body.legs+legs));l.trust=tenth(clamp(l.trust+trust));if(you&&!guess)(l as Tried).tried=triedBy(l)|1<<cares.indexOf(care);return l
}
export const sensible=(find:Find):Care=>right[find]
// What is worth the most tomorrow with this one, as tools/yard/felt.ts has ridden
// it: a loose back counts three times as much as energy, and a cold leg in between.
export const bestFor=(l:Life,find:Find):Care=>{
 const value=(care:Care)=>{const [e,s,legs]=worthOf([0,0,finds.indexOf(find),0,cares.indexOf(care),1],l);return e*.35+s+.6*legs}
 return cares.reduce((a,b)=>value(b)>value(a)?b:a,right[find])
}

// --- What this one thinks of it ---------------------------------------------------------------
// Each horse likes one of the three and minds another, and what it does when
// somebody comes in says which. The figures on the page are those of any horse
// until you have done that thing with this one. From then on they are its own.
const taste=4,tastes:Record<Habit,[likes:Care,minds:Care]>={chin:['ice','peace'],pocket:['walk','ice'],sleeve:['walk','ice'],lip:['ice','walk'],bang:['walk','peace'],far:['peace','ice']}
export type Taking='likes'|'minds'|''
export const takes=(l:Life,care:Care):Taking=>{const [likes,minds]=tastes[habitOf(l)];return care===likes?'likes':care===minds?'minds':''}
// Which of them you have done with it before. It lies beside the rest of the
// life, and a save from before has none. `past` is what the evening before the
// last one found.
type Tried=Life&{tried?:number,past?:number}
const triedBy=(l:Life)=>{const n=(l as Tried).tried;return typeof n==='number'&&n>0&&n<8?Math.floor(n):0}
export const met=(l:Life,care:Care)=>!!(triedBy(l)>>cares.indexOf(care)&1)

// --- Whom you visit --------------------------------------------------------------------------
// The small thing that only this one does, evening after evening. It is born with
// it, and how near it comes to you depends on what it thinks of you.
export const habits=['chin','pocket','sleeve','lip','bang','far'] as const
export type Habit=(typeof habits)[number]
export function habitOf(l:Life):Habit{
 const [calm,bold,,friendly,quick]=l.nature,r=drawn(l,'habit'),odds:[Habit,number][]=[
  ['chin',10+Math.max(0,friendly-46)*2],['pocket',14+Math.max(0,quick-44)],['sleeve',10+Math.max(0,bold-46)+Math.max(0,quick-50)],
  ['lip',8+Math.max(0,calm-48)*2.4],['bang',6+Math.max(0,50-calm)*2.4],['far',4+Math.max(0,46-friendly)*2+Math.max(0,44-bold)*1.6]
 ]
 let n=r()*odds.reduce((q,[,v])=>q+v,0);return (odds.find(([,v])=>(n-=v)<0)??odds[0])[0]
}
export const nearness=(l:Life):0|1|2=>l.trust<45?0:l.trust<68?1:2
