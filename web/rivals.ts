// The riders of the world list: who they are, how their form comes and goes,
// where they go each week and how they jump a given course.
import {bell,dice,horseNames,nations,pickOf,type Dice} from '../content/people'
import {distance,inWeek,opening,places,type Show} from '../content/season-plan'
import type {Course} from '../content/courses'
import {field as forceOf,real} from '../content/strength'
import {roster} from './show'
import {riders as named,type Rider} from './career/facts'
import {loads} from './career/ring'
import {suits,type Hand} from './career/hand/habit'

export type Mount=[name:string,age:number,quality:number]
// Skill runs from 0 to 100. Pace, nerve, taste for grass and form run from
// −10 to 10. Points are packed as week × 10000 + tenths of a point.
export type Rival={id:number,n:string,t:string,b:number,s:number,q:number,k:number,g:number,f:number,x?:1,h:Mount[],w:number,m:[number,number,number],p:number[],cast?:Rider,from?:number,
 // Hurt, and out until this week. See web/career/rival.ts.
 o?:number}
// `near` is the yard of the player, for the one rival who lives round the corner.
export type World={next:number,riders:Rival[],near?:[number,number]}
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
 const world:World={next:riders.length+1,riders};plant(world,seed,0)
 return world
}

// --- The three everybody knows ------------------------------------------------
// Halvard, Luana and Valentin of content/story ride like the others: the same
// rounds, the same points, the same ranking. They differ in three things. They
// draw from dice of their own, so that nobody else rides otherwise because they
// are there. They never leave the list for a newcomer. And their horses follow
// their stories: one grows old, one is sold every few weeks, one is new each spring.
const isHere=(q:Rival,now:number)=>!(q.from!>now)
export const newcomer=(q:Rival,now:number)=>!isHere(q,now)
export const injured=(q:Pick<Rival,'o'>,now:number)=>!!q.o&&q.o>now
const nobody=1e9
export const castIds=(w:World)=>Object.fromEntries(w.riders.filter(q=>q.cast).map(q=>[q.cast!,q.id])) as Partial<Record<Rider,number>>
export const castOf=(w:World,who:Rider)=>w.riders.find(q=>q.cast===who)
export const nattergal='Nattergal'
// Luana gets better about as fast as a fair player: skill by winters since she
// came, from which her weekly growth follows.
const climb=[31,43,53,61,67,72,76,79,81]
// Adds them once. A new world gets them before its first season, Luana with the
// first week of the career. A world from before they existed gets them with the
// week after the one that is being ridden, with the points of riders who are as
// good as they are. Called again it only fills in the yard of the player.
export function plant(w:World,seed:number,season:number,week=0,near?:[number,number]):Partial<Record<Rider,number>>{
 if(near&&!w.near)w.near=[...near]
 const r=dice(seed,'cast'),taken=new Set(w.riders.flatMap(q=>q.h.map(h=>h[0]))),now=stamp(season,week),since=week?now+1:0
 const add=(cast:Rider,n:string,t:string,b:number,s:number,q:number,k:number,g:number,h:Mount[],from:number)=>{
  if(castOf(w,cast))return
  // Everybody in the list has a past. Theirs is that of the rider next to them.
  const twin=week&&cast!=='luana'||week&&season>1?ranking({next:0,riders:w.riders.filter(q=>!q.cast)},now)[cast==='halvard'?5:cast==='valentin'?36:Math.min(w.riders.length-20,Math.round(w.riders.length*((97-s)/76)**1.61))]:undefined
  const past=twin?w.riders.find(q=>q.id===twin.id)!.p.filter(v=>Math.floor(v/10000)<=now):[]
  w.riders.push({id:w.next++,n,t,b,s,q,k,g,f:0,h,w:0,m:[0,0,0],p:past,cast,...(from?{from}:{})})
 }
 // In the season before the first one they are a year younger.
 const years=Math.max(0,season-1),ago=season?0:1,lu=climb[Math.min(8,years)]
 const second=horseFor(r,90,taken,true),lent=horseFor(r,86,taken)
 add('halvard','Halvard Nesset','NOR',48-ago,96,4,10,1,[[nattergal,17-ago,97],second,lent],since)
 add('luana','Luana Prates','BRA',22+Math.min(years,8),lu,6,-2,0,[horseFor(r,lu,taken)],Math.max(since,stamp(1,opening)))
 add('valentin','Valentin Thorau','GER',28-ago,76,1,-4,-1,[horseFor(r,86,taken),horseFor(r,78,taken)],since)
 return castIds(w)
}
// One week of their lives. Luana loses a horse when it goes well, and gets the
// next one that nobody can sell. Good spells and bad ones last nine weeks.
function live(w:World,q:Rival,seed:number,season:number,week:number){
 const now=stamp(season,week);if(!isHere(q,now))return
 const r=dice(seed,'cast week',season,week,q.cast!),taken=()=>new Set(w.riders.flatMap(p=>p.h.map(h=>h[0])))
 q.f=whole(clamp(q.f*.82+bell(r)*2.7,-10,10)*(q.cast==='halvard'?.6:1))
 if(q.cast==='luana'){
  const year=clamp(q.b-22,0,climb.length-1),up=(climb[year+1]??climb[year]+.8)-climb[year],spell=dice(seed,'spell',Math.floor(now/9))(),pace=spell<.22?0:spell<.72?1:1.75
  q.s=Math.round(Math.min(90,q.s+up/47*pace)*100)/100
  const [name,age,z]=q.h[0],well=q.p.filter(v=>Math.floor(v/10000)>now-3&&v%10000>40).length>0
  if(r()<.035+(z>q.s+4?.05:0)+(well?.09:0))q.h=[horseFor(r,q.s-7,taken())]
  else q.h=[[name,age,Math.round(Math.min(99,q.s+13,z+.75)*100)/100]]
 }
 if(q.cast==='valentin'&&week===12){const h=horseFor(r,93,taken());h[1]=8+Math.floor(r()*2);stall(q,h)}
}
const stall=(q:Rival,h:Mount)=>{q.h=[...q.h,h].sort((a,b)=>b[2]-a[2]).slice(0,4)}
// Which horse goes in the big class. The others take their best one. Nattergal
// does not fly any more and has a week off now and then, and Valentin has more
// than one that is good enough.
export function pick(q:Rival,place:string,r:Dice):Mount{
 const n=r(),[a,b]=q.h;if(!b)return a
 if(q.cast==='halvard'&&a[0]===nattergal)return region(places[place].lon)===1&&n<.75?a:b
 return q.cast==='valentin'&&n>.6?b:a
}
// At a small show both ride the horse that is still learning. Halvard does not
// race with it: he goes for the round and leaves the clock to the others.
export const green=(q:Rival):Mount=>q.h.filter(h=>h[0]!==nattergal).at(-1)??q.h[0]
// Nattergal comes along to a small show and does not start. An old horse that
// has seen everything keeps a young one quiet on the lorry. '' once he has
// stopped.
export const companion=(q:Rival,level:number)=>q.cast==='halvard'&&level<2&&q.h.some(h=>h[0]===nattergal)?nattergal:''
export const patient=(q:Rival,level:number)=>q.cast==='halvard'&&level<2
// How good a horse of the market is, in the measure of this list.
export const qualityOf=(h:{scope:number,grade:number})=>clamp(whole(94-(165-h.scope)*1.3-(h.scope-h.grade)*.15),30,96)
// The horse you could not pay for is in his yard afterwards, and he rides it.
export const wants=(h:{scope:number,age:number})=>h.scope>=155&&h.age<12
// He gets it as you have ridden it.
export function takes(w:World,who:Rider,h:{name:string,age:number,scope:number,grade:number,hand?:Hand}){const q=castOf(w,who);if(q)stall(q,[h.name,h.age,qualityOf(h)+suits(h.hand)])}
// Winter for the three. Nattergal goes on for two or three seasons and shows
// his age. Halvard stops at fifty-eight and keeps his place in the memory.
function older(w:World,q:Rival,seed:number,season:number,taken:Set<string>){
 if(q.from===nobody||(q.from??0)>stamp(season,52))return
 const r=dice(seed,'cast winter',season,q.cast!);q.b++;q.f=whole(q.f*.4)
 if(q.cast==='halvard'){
  const last=dice(seed,'nattergal')()<.5?19:20
  q.h=q.h.flatMap(([n,a,z]):Mount[]=>n===nattergal?a+1>=last?[]:[[n,a+1,z-(a<17?0:a<18?4:8)]]:a>15?[]:[[n,a+1,whole(clamp(z+(a<11?2.4:-.6),8,92))]])
  if(q.h.length<2)q.h.push(horseFor(r,79,taken,true))
  q.s=clamp(q.s-(q.b>50?1.3:q.b>48?.6:0),60,99);if(q.b>=58)q.from=nobody
 }else if(q.cast==='valentin'){
  q.h=q.h.map(([n,a,z]):Mount=>[n,a+1,whole(clamp(z+(a<11?1:a<14?-1:-5),8,97))]).filter(h=>h[1]<17);q.s=clamp(q.s+(q.b<36?1.1:q.b<45?.2:-.8),60,92)
  while(q.h.length<2)q.h.push(horseFor(r,86,taken,true))
 }else q.h=q.h.map(([n,a,z]):Mount=>[n,a+1,z]).filter(h=>h[1]<16)
 if(!q.h.length)q.h=[horseFor(r,q.s-4,taken)]
 q.h.sort((a,b)=>b[2]-a[2])
}

// Every rider brings one horse up and lets one go. Newcomers take the places
// of those who stop, and the strength of the whole list stays the same.
export function newYear(w:World,seed:number,season:number,avoid:string[]=[]):{left:string[],came:string[]}{
 const r=dice(seed,'winter',season),names=new Set([...avoid,...w.riders.map(q=>q.n)]),taken=new Set(w.riders.flatMap(q=>q.h.map(h=>h[0]))),left:string[]=[],came:string[]=[]
 w.riders=w.riders.map(q=>{
  if(q.cast){older(w,q,seed,season,taken);return q}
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
 const order=w.riders.filter(q=>!q.cast).sort((a,b)=>b.s-a.s)
 order.forEach((q,i)=>{q.s=whole(clamp(q.s*.84+target(i/order.length)*.16,10,98))})
 return {left,came}
}
export function weather(w:World,seed:number,season:number,week:number){
 const r=dice(seed,'form',season,week)
 for(const q of w.riders)if(q.cast)live(w,q,seed,season,week);else q.f=whole(clamp(q.f*.82+bell(r)*2.7,-10,10))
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
 const rows=w.riders.filter(q=>isHere(q,now)).map(q=>({id:q.id,points:worth(q.p,now),s:q.s}))
 if(you)rows.push({id:0,points:worth(you,now),s:0})
 rows.sort((a,b)=>b.points-a.points||b.s-a.s||a.id-b.id)
 return rows.map(({id,points},i)=>({id,points,place:i+1}))
}

// Who rides where this week. The strongest shows choose first, riders prefer
// their own continent, and everyone goes to one show at most.
export const sizes=[25,30,34,36,40,44]
const windows:[number,number][]=[[165,400],[115,320],[68,250],[26,190],[1,125],[1,75]]
const region=(lon:number)=>lon<-30?0:lon>60?2:1
// `foe` is your rival, who starts in every class that you ride. See web/career/rival.ts.
// `known` is somebody from the first evening of the player, see web/career/start.ts.
// `again` rides a horse that was yours, see web/career/again.
export type Lineup={riders:number[],teams?:string[],foe?:number,known?:number,again?:{id:number,h:string}}
export function lineups(w:World,seed:number,season:number,week:number,ranks:Rank[],you?:string):Record<string,Lineup>{
 const r=dice(seed,'week',season,week),now=stamp(season,week),guests=w.riders.filter(q=>q.cast&&isHere(q,now)&&!injured(q,now)),everyone=[...w.riders.filter(q=>!q.cast&&!injured(q,now)),...guests],busy=new Set<number>(),out:Record<string,Lineup>={},place=new Map(ranks.map(q=>[q.id,q.place]))
 const shows=[...inWeek(season,week)].sort((a,b)=>Number(b.legs.includes('championship'))-Number(a.legs.includes('championship'))||b.level-a.level)
 for(const s of shows){
  const where=places[s.place],reg=region(where.lon),field=s.legs.includes('ride')||s.legs.includes('combined'),[lo,hi]=field?[1,400]:windows[s.level],list:number[]=[]
  let teams:string[]|undefined
  const cup=s.legs.includes('championship')?10:s.legs.includes('nations')||s.legs.includes('nationsFinal')?8:0
  if(cup){
   const four=Object.keys(nations).map(t=>({t,top:everyone.filter(q=>q.t===t&&!busy.has(q.id)).sort((a,b)=>place.get(a.id)!-place.get(b.id)!).slice(0,4)})).filter(q=>q.top.length===4)
    .map(q=>({...q,z:q.top.reduce((n,p)=>n+place.get(p.id)!,0)/4*(.75+r()*.5)*(q.t===where.flag||q.t===you?0:region(nations[q.t].home[1])===reg?1:1.5)})).sort((a,b)=>a.z-b.z).slice(0,cup)
   teams=four.map(q=>q.t)
   for(const q of four)for(const p of q.top){list.push(p.id);busy.add(p.id)}
  }
  const size=field?22:s.legs.some(l=>l.endsWith('Final'))?sizes[s.level]:sizes[s.level]+Math.floor(r()*5)-2
  // Whoever of your nation is not in the team stays away, or it would have five.
  const weigh=(q:Rival)=>{
   if(cup&&q.t===you)return 0
   const at=place.get(q.id)!,fit=at<lo||at>hi?0:1,home=region(nations[q.t].home[1])
   return fit*(home===reg?1:s.level===5?.55:s.level===4?.3:.07)*(q.t===where.flag?1.6:1)*(s.level<2?(1+travelled(nations[q.t].home,s.place)/500)**-1.7*60:1)*(s.level>=4?1.3-at/220:1)
  }
  const pool=w.riders.filter(q=>!q.cast&&!injured(q,now)&&!busy.has(q.id)&&(!field||q.x)).map(q=>{
   const z=weigh(q);return {id:q.id,z:z>0?Math.log(1-r()*.999999)/z:1}
  }).filter(q=>q.z<=0).sort((a,b)=>b.z-a.z),seats=Math.max(0,size-list.length)
  for(const q of pool.slice(0,seats)){list.push(q.id);busy.add(q.id)}
  // The three stand in line like everybody else. Whoever would have had a place
  // starts as one more, so that nobody stays at home for them. Halvard has no
  // national team to ride for and takes more of the big shows instead. In spring
  // Valentin brings the new horse out where it costs him no reputation.
  for(const q of guests)if(q.cast!=='luana'&&!field&&!busy.has(q.id)){
   const keen=q.cast==='halvard'?1.6:week>11&&week<21&&(s.level===2||s.level===3)?3:1,z=Math.max(weigh(q),keen>2?1:0)*keen
   if(z>0&&Math.log(1-dice(seed,'cast place',season,s.id,q.cast!)()*.999999)/z>=(pool.length>seats?pool[seats-1]?.z??0:-Infinity)){list.push(q.id);busy.add(q.id)}
  }
  out[s.id]={riders:list,...(teams?{teams}:{})}
 }
 for(const q of guests){const id=!busy.has(q.id)&&errand(w,q,seed,season,week,shows,place.get(q.id)??400);if(id)out[id].riders.push(q.id)}
 return out
}
// The small shows of the three. Luana stands in a yard near yours and goes by
// lorry to what is close and open to her, about two weeks out of three. In every
// third week without a big show Halvard and Valentin take a young horse to a
// small one nearby, as riders of their class do. Halvard has his winter boxes in
// your part of the world and goes nearly every week until March, to the halls
// where a young horse learns. That is where you meet them first: they are the same people years before you can enter where they win.
export const doors=[400,400,190,120,70,35]
function errand(w:World,q:Rival,seed:number,season:number,week:number,shows:readonly Show[],rank:number):string|undefined{
 const r=dice(seed,'cast road',season,week,q.cast!),lu=q.cast==='luana';if(r()>(lu?.7:q.cast==='halvard'&&week<13?.85:.36))return
 const home=w.near??nations[q.t].home,since=stamp(season,week)-stamp(1,opening)
 const list=shows.filter(s=>!places[s.place].land&&!s.legs.some(l=>l.endsWith('Final')||l==='championship'||l==='nationsFinal')&&(lu?s.level<2&&(!s.level||since>13||season>1)||s.level>1&&rank<=doors[s.level]:s.level<2)&&region(places[s.place].lon)===region(home[1]))
  .map(s=>({s,z:(1+travelled(home,s.place)/300)**-2*(lu?1+.6*s.level:1)})),sum=list.reduce((n,p)=>n+p.z,0)
 let at=r()*sum;for(const p of list){at-=p.z;if(at<=0)return p.s.id}
 return list.at(-1)?.s.id
}

// --- What kind of horse and what kind of rider ----------------------------------
// A horse of the list has one number for its quality. Around it, always the same
// for the same name, lies what it is good at. The five add up to its quality, so
// none is better than another of the same number, only different.
export type Nature={power:number,care:number,courage:number,stamina:number,rideability:number}
export const natures=['power','care','courage','stamina','rideability'] as const satisfies readonly (keyof Nature)[]
const known=new Map<string,number[]>()
export function natureOf(h:Mount):Nature{
 let d=known.get(h[0]);if(!d){const r=dice(0,'nature',h[0]),v=natures.map(()=>bell(r)*7.5),m=v.reduce((a,b)=>a+b,0)/5;if(known.size>4000)known.clear();known.set(h[0],d=v.map(x=>clamp(x-m,-15,15)))}
 return Object.fromEntries(natures.map((k,i)=>[k,clamp(whole(h[2]+d[i]),1,99)])) as Nature
}
// How much a rider has seen, 1 to 99: years in the saddle, and how far they came.
export const seenOf=(q:Pick<Rival,'b'|'s'>)=>clamp(whole(4+(q.b-19)*2.1+.32*q.s),1,99)
// How fast a pair is against the clock, about 0 to 1.
export const swiftOf=(a:number,q:Pick<Rival,'s'|'q'>)=>clamp((a*62+q.s*.22+13+q.q*1.7)/100,0,1.05)
// Rails of one fence for a pair of this ability at this height. `push` is 1 in a
// jump-off, .7 against the clock and 0 where only the faults count.
export const railOf=(a:number,tall:number,push:number,power=0,care=0)=>(rough.height*Math.exp((tall/100-reach(a+.4*power))/rough.over)+rough.always*(1.2-a)*(1-care*2.2))*(1+rough.haste*push)

// One round. A rider is measured by the height they are at home at: above it
// rails fall quickly, below it they seldom do.
// `out` is 1 for an elimination and 2 for a rider who retired.
export type Sheet=[faults:number,time:number,out:number,part?:number]
// `level` is the strength of the field from content/strength.ts, 0 to 110.
export type Task={course:Course,tall:number,way:'clock'|'allowed'|'jumpoff'|'field',big:boolean,grass:boolean,build:number,level?:number,split?:number,
 // Rounds that this pair has had in the same class.
 wear?:number,
 // Somebody who came to win this one: quicker against the clock, and more rails for it,
 // in standard deviations of what a rider decides on the day.
 keen?:number}
// Your rival rides for the win and not for a place, at every show, whoever you are and
// however it stands between you. In a class of two phases that would be stupid: a rail
// in the first one and nobody asks for the time.
export const keen=(kind:string)=>kind==='phases'?0:2.6
// Most of that time is found on foot, in the turns, and costs no rail. A third of it is
// speed, and costs what it costs everybody.
const planned=.33
// Metres a second of a quiet clear round on an even stride. A field is set to
// most of the difference in stride of the horse it meets, so that no build of
// horse is a handicap.
const quiet=6.08,stride=[quiet,quiet*1.047,quiet*.955]
// What everybody gains or loses at this height against the clock, before anyone is
// quicker than another. `push` as in railOf.
export const gainOf=(push:number,tall:number)=>(push===1?clock.off:clock.speed)-clock.high*clamp((tall-120)/40,0,1.2)
// What the quickest have over the slowest at this height.
export const swingOf=(tall:number)=>clock.swift+clock.small*clamp(Math.min((tall-120)/10,(150-tall)/10),0,1)
export const ability=(q:Rival,h:Mount,grass:boolean,big:boolean)=>clamp((.6*q.s+.4*h[2]+.55*q.f+(grass?.3:-.3)*q.g+(big?.35*q.k:0))/100,.05,1.02)
const reach=(a:number)=>1.164+.402*a
// Nobody gets faster than this over an even stride. It is a bend and no wall: up to `from`
// everybody keeps what he has, and beyond it each has a little less of it than the one who is
// quicker. As a wall it gave the quick ones of a jump-off the same hundredth.
export const top={from:.12,most:.17}
export const eased=(x:number)=>x<=top.from?Math.max(-.14,x):top.from+(top.most-top.from)*(1-Math.exp((top.from-x)/(top.most-top.from)))
// Rails of one fence at the strength of real fields. The first part grows with
// the height above what a pair is at home at, the second is what happens to
// everybody at every height: a bad distance, a horse that looks elsewhere. `tired`
// is what every round before it adds in a class where the faults of all of them
// count. Your horse is tired in the second round, and so are theirs.
// `height` was .0282 until the courses began more kindly and some became shorter: over 1.50 m
// a field was clear in 38 of 100 rounds then, and it is 25 in real results.
export const rough={height:.0299,over:.126,always:.0285,haste:.65,tired:.6}
// Against the clock, as shares of a quiet pace, set against the scripted riders of
// tools/career/balance.ts on the riding of today: where a class starts, what the
// quickest have over the slowest, what the height takes, and how much a rider decides on
// the day. Who dares more has more rails, too. On 30 a horse on his rider's own reins gets
// round a jump-off at 6.7 metres a second and seldom has a rail for it, half a metre more
// than under the help of the club. So the quick ones are quicker than they were on 26 and
// the slow ones slower: whoever is a beginner still beats some of them.
// On 33 the club's helps ride the short way as well, and whoever rides well won half as much
// again in the middle classes. `small` gives some of that back around 1.30 and 1.40 m, and
// mostly to the quick ones of a field. The first month stays as it is: a beginner wins
// there now and then, and whoever wins often is offered stronger others.
export const clock={speed:-.07,off:-.05,swift:.24,small:.05,high:.05,day:.035,dares:.3}
// Across the country the strength of a field is how often a horse stops and how far from the
// time allowed its rider comes home, before it or after it. Both follow the rails of the ring
// from a distance: at 100 they are as they were, at 0 there are 1.8 times the stops.
export const afield={stops:.6,miss:.45,late:.095,day:.034}
export function round(q:Rival,h:Mount,t:Task,r:Dice,falls?:Record<number,number>):Sheet{
 const a=ability(q,h,t.grass,t.big),{course:c}=t,field=t.way==='field',push=t.way==='jumpoff'?1:t.way==='clock'?.7:0
 const force=forceOf(t.level??real),z=natureOf(h),own=(k:keyof Nature)=>(z[k]-h[2])/100,rail=railOf(a,t.tall,push,own('power'),own('care'))*force.rails*(1+rough.tired*(t.wear??0))
 // A horse that looks stops more often, a rider who has seen much less often. One
 // without stamina has its rails down on the way home.
 const stop=.055*Math.max(.15,1-own('courage')*5)*(1.5-seenOf(q)/100),home=1-own('stamina')*2.5,late=c.g.length*.6
 const wild={stops:force.rails**afield.stops,miss:force.rails**afield.miss},load=field?undefined:loads(c)
 const luck=push?bell(r):0,dare=luck+(push?t.keen??0:0),risk=Math.exp(clock.dares*(luck+(push?t.keen??0:0)*planned))
 let faults=0,stops=0,out=0
 for(let i=1;i<c.g.length-1;i++){
  const g=c.g[i];if(g.alt||!g.k)continue
  if(field){if(r()<.011*(1.5-a)*wild.stops*(c.fords?.includes(g.num)?2.4:1)){stops++;faults+=stops===1?20:40}if(stops>2){out=1;break}continue}
  const p=rail*risk*(load!.get(i)??1)*(i>late?home:1)
  if(r()<p){faults+=4;if(falls)falls[i]=(falls[i]??0)+1}
  if(r()<rail*stop){stops++;faults+=4;if(stops>1||r()<.3){out=stops>1?1:2;break}}
 }
 const swift=swiftOf(a,q)+own('rideability')*.5,v=stride[t.build]*force.pace
 let time:number
 if(field)time=c.limit*(1+(afield.late-.12*swift+bell(r)*afield.day)*wild.miss)+stops*11
 else if(t.way==='allowed')time=Math.min(c.limit*(.988-.032*swift+bell(r)*.019),c.limit*1.05)+stops*9
 else{
  time=c.len/(v*(1+eased(gainOf(push,t.tall)+swingOf(t.tall)*swift+clock.day*dare)))
  // Whoever is slow is still in time, as long as nothing goes wrong.
  const near=c.limit*.93,room=c.limit*.055;if(time>near)time=near+room*(1-Math.exp((near-time)/room))
  time+=stops*9
 }
 time=Math.max(c.len/(v*(1+top.most))*Number(!field),time);time=whole(time*100)/100
 const over=Math.max(0,time-c.limit)
 // Every second begun, as in the ride itself since version 30.
 faults+=field?whole(4*Math.ceil(over))/10:Math.ceil(over)
 return [whole(faults*10)/10,time,out,...(field?[whole(Math.abs(time-c.limit)*100)/100]:t.split?[whole(time*t.split*100)/100]:[])] as Sheet
}
// A dressage test in penalties: the better the pair works at home, the fewer.
export const flat=(q:Rival,h:Mount,r:Dice):Sheet=>[whole(clamp(46-.12*q.s-.06*h[2]+bell(r)*3.4,22,62)*10)/10,106,0]
export const travelled=(home:[number,number],to:string)=>distance({lat:home[0],lon:home[1]},places[to])
export type {Show}
