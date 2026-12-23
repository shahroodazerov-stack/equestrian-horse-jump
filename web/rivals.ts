// The riders of the world list: who they are, how their form comes and goes,
// where they go each week and how they jump a given course.
import {bell,dice,horseNames,nations,pickOf,type Dice} from '../content/people'
import {distance,inWeek,places,type Show} from '../content/season-plan'
import type {Course} from '../content/courses'
import {roster} from './show'

export type Mount=[name:string,age:number,quality:number]
// Skill runs from 0 to 100. Pace, nerve, taste for grass and form run from
// −10 to 10. Points are packed as week × 10000 + tenths of a point.
export type Rival={id:number,n:string,t:string,b:number,s:number,q:number,k:number,g:number,f:number,x?:1,h:Mount[],w:number,m:[number,number,number],p:number[]}
export type World={next:number,riders:Rival[]}
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n)),whole=Math.round
const target=(at:number)=>97-76*at**.62
const strength:Record<string,number>={GER:.13,FRA:.12,IRL:.11,SUI:.12,BEL:.1,SWE:.1,GBR:.1,USA:.1,NED:.1,BRA:.05,ITA:.02}

function horseFor(r:Dice,skill:number,taken:Set<string>,young=false):Mount{
 let name=pickOf(r,horseNames);for(let i=0;i<200&&taken.has(name);i++)name=pickOf(r,horseNames)
 taken.add(name)
 return [name,young?7+Math.floor(r()*3):8+Math.floor(r()*7),whole(clamp(skill+bell(r)*8,12,99))]
}
function person(r:Dice,id:number,t:string,skill:number,age:number,names:Set<string>,taken:Set<string>):Rival{
 const {first,last}=nations[t],a=first.split(' '),b=last.split(' ')
 let n='';for(let i=0;i<400&&(!n||names.has(n));i++)n=pickOf(r,a)+' '+pickOf(r,b)
 names.add(n)
 const trait=()=>whole(clamp(bell(r)*4.2,-10,10)),count=skill>70?3:skill>45?2:1+Number(r()>.6)
 const h=Array.from({length:count},(_,i)=>horseFor(r,skill-i*6,taken)).sort((x,y)=>y[2]-x[2])
 return {id,n,t,b:age,s:whole(skill),q:trait(),k:trait(),g:trait(),f:whole(clamp(bell(r)*4,-10,10)),...(r()<.24?{x:1 as const}:{}),h,w:0,m:[0,0,0],p:[]}
}
export function people(seed:number,avoid:string[]=[]):World{
 const r=dice(seed,'people'),names=new Set([...avoid,...roster.map(q=>q.name)]),taken=new Set<string>(['Thalia','Orion','Sienna','Selene','Mistral','Vesper',...roster.map(q=>q.horse)])
 const seats=Object.entries(nations).flatMap(([t,{size}])=>Array.from({length:size},()=>({t,z:r()+(strength[t]??-.04)}))).sort((a,b)=>b.z-a.z)
 const riders=seats.map(({t},i)=>person(r,i+1,t,clamp(target(i/seats.length)+bell(r)*3,12,98),whole(clamp(35+bell(r)*8,19,57)),names,taken))
 // The riders met in single classes lead the list from the start.
 for(const q of roster){
  const seat=riders.find(p=>p.t===q.team&&!roster.some(o=>o.name===p.n));if(!seat||avoid.includes(q.name))continue
  seat.n=q.name;seat.s=whole(52+q.skill*46);seat.h=[[q.horse,9+Math.floor(r()*4),whole(clamp(54+q.skill*44,20,98))],...seat.h.slice(0,2)]
 }
 return {next:riders.length+1,riders}
}

// Every rider brings one horse up and lets one go. Newcomers take the places
// of those who stop, and the strength of the whole list stays the same.
export function newYear(w:World,seed:number,season:number,avoid:string[]=[]):{left:string[],came:string[]}{
 const r=dice(seed,'winter',season),names=new Set([...avoid,...w.riders.map(q=>q.n)]),taken=new Set(w.riders.flatMap(q=>q.h.map(h=>h[0]))),left:string[]=[],came:string[]=[]
 w.riders=w.riders.map(q=>{
  q.b++
  if(q.b>=61||q.b>50&&r()<.1||q.b>24&&q.s<22&&r()<.3){
   if(q.w)left.push(q.n)
   const young=person(r,w.next++,q.t,clamp(30+Math.abs(bell(r))*19,20,86),whole(19+r()*7),names,taken)
   if(young.s>62)came.push(young.n)
   return young
  }
  q.s=clamp(q.s+(q.b<30?1.7:q.b<44?.4:q.b<52?-.8:-2)+bell(r)*1.6,10,99)
  q.f=whole(q.f*.4)
  q.h=q.h.map(([n,a,z]):Mount=>[n,a+1,whole(clamp(z+(a<10?2.4:a<14?.2:-3)+bell(r)*1.5,8,99))]).filter(h=>h[1]<17+r()*2)
  while(q.h.length<(q.s>70?3:q.s>45?2:1))q.h.push(horseFor(r,q.s-3,taken,true))
  q.h.sort((x,y)=>y[2]-x[2])
  return q
 })
 const order=[...w.riders].sort((a,b)=>b.s-a.s)
 order.forEach((q,i)=>{q.s=whole(clamp(q.s*.84+target(i/order.length)*.16,10,98))})
 return {left,came}
}
export function weather(w:World,seed:number,season:number,week:number){
 const r=dice(seed,'form',season,week)
 for(const q of w.riders)q.f=whole(clamp(q.f*.82+bell(r)*2.7,-10,10))
}

// World ranking: the best twenty results of the last twelve months.
export const stamp=(season:number,week:number)=>season*52+week
const window=52,counted=20
export function worth(p:readonly number[],now:number){
 const live=p.filter(v=>{const at=Math.floor(v/10000);return at>now-window&&at<=now}).map(v=>v%10000).sort((a,b)=>b-a)
 return live.slice(0,counted).reduce((n,v)=>n+v,0)/10
}
export type Rank={id:number,points:number,place:number}
export function ranking(w:World,now:number,you?:readonly number[]):Rank[]{
 const rows=w.riders.map(q=>({id:q.id,points:worth(q.p,now),s:q.s}))
 if(you)rows.push({id:0,points:worth(you,now),s:0})
 rows.sort((a,b)=>b.points-a.points||b.s-a.s||a.id-b.id)
 return rows.map(({id,points},i)=>({id,points,place:i+1}))
}

// Who rides where this week. The strongest shows choose first, riders prefer
// their own continent, and everyone goes to one show at most.
export const sizes=[25,30,34,36,40,44]
const windows:[number,number][]=[[165,400],[115,320],[68,250],[26,190],[1,125],[1,75]]
const region=(lon:number)=>lon<-30?0:lon>60?2:1
export type Lineup={riders:number[],teams?:string[]}
export function lineups(w:World,seed:number,season:number,week:number,ranks:Rank[],you?:string):Record<string,Lineup>{
 const r=dice(seed,'week',season,week),busy=new Set<number>(),out:Record<string,Lineup>={},place=new Map(ranks.map(q=>[q.id,q.place]))
 const shows=[...inWeek(season,week)].sort((a,b)=>Number(b.legs.includes('championship'))-Number(a.legs.includes('championship'))||b.level-a.level)
 for(const s of shows){
  const where=places[s.place],reg=region(where.lon),field=s.legs.includes('ride')||s.legs.includes('combined'),[lo,hi]=field?[1,400]:windows[s.level],list:number[]=[]
  let teams:string[]|undefined
  const cup=s.legs.includes('championship')?10:s.legs.includes('nations')||s.legs.includes('nationsFinal')?8:0
  if(cup){
   const four=Object.keys(nations).map(t=>({t,top:w.riders.filter(q=>q.t===t&&!busy.has(q.id)).sort((a,b)=>place.get(a.id)!-place.get(b.id)!).slice(0,4)})).filter(q=>q.top.length===4)
    .map(q=>({...q,z:q.top.reduce((n,p)=>n+place.get(p.id)!,0)/4*(.75+r()*.5)*(q.t===where.flag||q.t===you?0:region(nations[q.t].home[1])===reg?1:1.5)})).sort((a,b)=>a.z-b.z).slice(0,cup)
   teams=four.map(q=>q.t)
   for(const q of four)for(const p of q.top){list.push(p.id);busy.add(p.id)}
  }
  const size=field?22:s.legs.some(l=>l.endsWith('Final'))?sizes[s.level]:sizes[s.level]+Math.floor(r()*5)-2
  const pool=w.riders.filter(q=>!busy.has(q.id)&&(!field||q.x)).map(q=>{
   const at=place.get(q.id)!,fit=at<lo||at>hi?0:1,home=region(nations[q.t].home[1])
   const z=fit*(home===reg?1:s.level===5?.55:s.level===4?.3:.07)*(q.t===where.flag?1.6:1)*(s.level<2?(1+travelled(nations[q.t].home,s.place)/500)**-1.7*60:1)*(s.level>=4?1.3-at/220:1)
   return {id:q.id,z:z>0?Math.log(1-r()*.999999)/z:1}
  }).filter(q=>q.z<=0).sort((a,b)=>b.z-a.z)
  for(const q of pool.slice(0,Math.max(0,size-list.length))){list.push(q.id);busy.add(q.id)}
  out[s.id]={riders:list,...(teams?{teams}:{})}
 }
 return out
}

// One round. A rider is measured by the height they are at home at: above it
// rails fall quickly, below it they seldom do.
// `out` is 1 for an elimination and 2 for a rider who retired.
export type Sheet=[faults:number,time:number,out:number,part?:number]
export type Task={course:Course,tall:number,way:'clock'|'allowed'|'jumpoff'|'field',big:boolean,grass:boolean,build:number,hard:number,split?:number}
// Metres a second of a quiet clear round on an even stride. A field is set to
// most of the difference in stride of the horse it meets, so that no build of
// horse is a handicap.
const stride=[6.02,6.02*1.047,6.02*.955]
export const ability=(q:Rival,h:Mount,grass:boolean,big:boolean)=>clamp((.6*q.s+.4*h[2]+.55*q.f+(grass?.3:-.3)*q.g+(big?.35*q.k:0))/100,.05,1.02)
const reach=(a:number)=>1.18+.47*a
export function round(q:Rival,h:Mount,t:Task,r:Dice,falls?:Record<number,number>):Sheet{
 const a=ability(q,h,t.grass,t.big),{course:c}=t,field=t.way==='field',push=t.way==='jumpoff'?1:t.way==='clock'?.7:0
 const rail=.061*Math.exp((t.tall/100-reach(a))/.2)*(1+.45*push)*[1.25,1,.72][t.hard]
 let faults=0,stops=0,out=0
 for(let i=1;i<c.g.length-1;i++){
  const g=c.g[i];if(g.alt||!g.k)continue
  if(field){if(r()<.011*(1.5-a)*(c.fords?.includes(g.num)?2.4:1)){stops++;faults+=stops===1?20:40}if(stops>2){out=1;break}continue}
  const p=rail*(g.l&&g.k===1?1.14:1)*(g.part>1?1.3:1)*(i===1?.7:g.num===c.g.at(-2)!.num?1.25:1)
  if(r()<p){faults+=4;if(falls)falls[i]=(falls[i]??0)+1}
  if(r()<rail*.055){stops++;faults+=4;if(stops>1||r()<.3){out=stops>1?1:2;break}}
 }
 const swift=clamp((a*62+q.s*.22+13+q.q*1.7)/100,0,1.05),v=stride[t.build]*[.982,1,1.02][t.hard]
 let time:number
 if(field)time=c.limit*(1.075-.12*swift+bell(r)*.028)+stops*11
 else if(t.way==='allowed')time=Math.min(c.limit*(.988-.032*swift+bell(r)*.019),c.limit*1.05)+stops*9
 else time=c.len/(v*(1+clamp((push===1?.004:-.012)+.066*swift+bell(r)*.0165,-.03,.1)))+stops*9
 time=Math.max(c.len/(v*1.103)*Number(!field),time);time=whole(time*100)/100
 const over=Math.max(0,time-c.limit)
 faults+=field?whole(4*Math.ceil(over))/10:Math.ceil(over/(c.mode===3?1:4))
 return [whole(faults*10)/10,time,out,...(t.split?[whole(time*t.split*100)/100]:[])] as Sheet
}
// A dressage test in penalties: the better the pair works at home, the fewer.
export const flat=(q:Rival,h:Mount,r:Dice):Sheet=>[whole(clamp(46-.12*q.s-.06*h[2]+bell(r)*3.4,22,62)*10)/10,106,0]
export const travelled=(home:[number,number],to:string)=>distance({lat:home[0],lon:home[1]},places[to])
export type {Show}
