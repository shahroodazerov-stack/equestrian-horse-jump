// The country classes of the career: who gets home, and what a place is worth there.
//
//   npx tsx tools/career/country.ts ride [part/of] [21|27|30] [n=3]   rides, and keeps the rounds in /tmp/country
//   npx tsx tools/career/country.ts [50,80,100] [21|27|30]            reads them: clear, wins, places
//   npx tsx tools/career/country.ts field                          what the others do, by strength
//
// `flat` is the player who asks for nothing: full gallop all the way, the line is followed for
// him, and he presses Space so many metres before every fence, never slower for anything. The
// other riders are those of tools/riding/players.ts. The class has to be lost by the first and
// won now and then by the second. Riding is the slow part, reading takes seconds: whoever turns
// `afield` in web/rivals.ts only reads.
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {calendar,places,type Show} from '../../content/season-plan'
import {mountOf} from '../../content/horse'
import {Happens,packAssists,presets,type Assists} from '../../content/ride-events'
import {keep,lifeOf} from '../../web/yard/record'
import {moment} from '../../web/yard/life'
import * as K from '../../web/career'
import {classes,courseOf,off,sheets,standings,waited,waiting,type Class} from '../../web/contest'
import {byTheClock,galloped,strain} from '../../web/career/riding'
import {lineups,people,ranking,stamp,type Sheet} from '../../web/rivals'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {coreAt,ridden} from './saddle'
import type {Today} from '../../web/career/showday'
import {progressAt,type Course} from '../../content/courses'
import {groundOf} from '../../web/ride/ground'
import {forecast} from '../../web/light/conditions'
import {aboard,sheeted} from '../../web/career/watch/aboard'
import {longer} from '../riding/designs'
import {skills} from '../riding/players'
import type {Ride} from '../../web/vault'

export type Entry={show:Show,cls:Class,course:Course}
export const entries=():Entry[]=>calendar(1).filter(s=>places[s.place].land).map(show=>{const [cls]=classes(show);return {show,cls,course:courseOf(show,1,cls,cls.stages-1)}})
// A horse from the yard, ready for the class. The second is better and the third the best that
// anybody brings here, and every one of them is another kind of horse. Each has weather of its own.
const kinds=[[115,140],[125,150],[145,160]]
export function horseOf(e:Entry,seed:number,version:number,fatigue=.1):Today&{ground?:ReturnType<typeof groundOf>}{
 const at=moment(1,e.show.week),[grade,scope]=kinds[(seed-1)%3],h=K.newHorse(e.show.week*7+seed,(seed+e.show.week)%6,1,{grade,scope,age:10}),from={seed:seed*31+e.show.week,week:e.show.week,horses:[]}
 return {version,mount:mountOf(keep(from,h,lifeOf(from,h,at),at).record!),fatigue:version<22?fatigue:strain(fatigue),...(version<22?{}:{ground:groundOf({...e.course,conditions:forecast(e.course,seed*7919+e.show.week)},version)})}
}
// Full gallop and Space `early` metres before every fence. With the help of the leg W is held;
// without it he stands in the stirrups, leaves the horse his neck and keeps both legs at him.
export function flatOut(c:Course,day:Today,early:number,help:Assists=presets.guided,waits=false):Ride{
 const old=day.version<22,h=old?0:packAssists(help,day.version),run=new Run(coreAt(day.version),c,0,h,day.fatigue,0,undefined,day);run.follow=true
 let asked=-1
 while(!run.finished&&run.s[0]<120*c.limit*2.2){
  const m=empty(),s=run.s,g=c.g[s[24]],left=g?(g.p[0]-s[1])*g.d[0]+(g.p[1]-s[2])*g.d[1]:99
  m[6]=h;m[1]=old?1:help.takeOff?.75:0
  if(s[28]&&s[4]<1&&s[21]<9&&s[21]>0)m[5]|=64
  else if(s[5]<4&&s[0]%8===0)m[5]|=1
  if(s[19]>=0)m[4]=1
  const now=!!g?.k&&s[19]<0&&left<early&&left>0&&asked!==s[24]
  if(now){m[5]|=8;asked=s[24]}
  if(s[28]&&s[4]<1)asked=-1
  if(!old&&!help.takeOff){if(s[0]<20)m[5]|=s[0]%4===0?1024|512:0;m[4]=1;m[2]=1;const push=now||s[7]<.35?1:0;m[7]=push;m[8]=push}
  // The one who has found out that the time counts, and stands in front of the finish until it is right.
  if(waits&&s[24]>=c.g.length-1&&s[19]<0&&left<45&&s[26]<c.limit-1-left/6){m[1]=-1;m[2]=0;m[3]=1;m[4]=-1;m[5]=s[5]>0&&s[0]%8===0?4:0}
  run.step(m)
 }
 return run.finish(run.finished?0:6)
}
// A rider of tools/riding/players.ts who minds the clock as the page shows it: how many seconds he
// is before or behind the time after each fence, and all the way once the last one is
// behind him. Behind it he lets the horse run where there is room, before it he canters on more
// quietly, and after the last fence he sits down and brings him home on the second.
export function clocked(c:Course,day:Today,who:'good'|'near',seed:number,spare=who==='near'?1.6:3):Ride{ // spare: seconds he keeps in hand
 const skill=skills[who],run=new Run(coreAt(day.version),c,0,packAssists(skill.help,day.version),day.fatigue,0,undefined,day),rider=aboard(c,skill,seed),mind=rider as unknown as {think(...a:unknown[]):void,seat:number,idea:{speed:number,gather:number}},think=mind.think.bind(rider);let by=0
 const gap=()=>run.s[26]-progressAt(c,run.j)*c.limit,last=c.g.length-1
 mind.think=(...a)=>{
  think(...a);const s=run.s,q=mind.idea,home=s[24]>=last;if(home)by=gap()
  if(s[5]<3||q.gather>.3)return
  if(by>-1)mind.idea={...q,speed:q.speed+Math.min(1,.3*(by+1))}
  else if(by<-spare){if(home||by<-5)mind.seat=1;mind.idea={...q,speed:Math.max(6.5,Math.min(q.speed,10.5)-Math.min(3,-(by+spare/2)*.4))}}
 }
 while(!run.finished&&run.s[0]<120*c.limit*2.2)run.step(rider.ride(run.s),e=>{const g=c.g[e.index];if(e.type===Happens.Landing&&g?.k)by=gap()})
 return sheeted(run,run.finished?0:6)
}
export type Who='good, clock'|'near, clock'|'beginner, long'|'flat 4'|'flat 6'|'flat 8'|'flat 10'|'flat 12'|'flat, waits'|'own legs 8'|'pace'|'beginner'|'good'|'near'
export const whos:Who[]=['flat 4','flat 6','flat 8','flat 10','flat 12','flat, waits','own legs 8','pace','beginner','beginner, long','good','near','good, clock','near, clock']
export type Kept={show:string,who:Who,seed:number,version:number,r:Sheet,limit:number,end:string}
export const rideAs=(e:Entry,who:Who,seed:number,version:number)=>{
 const day=horseOf(e,seed,version)
 if(who==='good, clock'||who==='near, clock')return clocked(e.course,day,who.slice(0,4) as 'good',seed)
 if(who==='beginner, long')return ridden(longer(e.course),day,'beginner',{seed})
 if(who==='flat, waits')return flatOut(e.course,day,8,presets.guided,true)
 const [a,,n]=who.startsWith('own')?['own',0,8]:[who.split(' ')[0],0,+who.split(' ')[1]]
 return a==='flat'||a==='own'?flatOut(e.course,day,+n,a==='own'?presets.club:presets.guided):ridden(e.course,day,who as 'good',{seed})
}
// What the judges of the career make of it.
export const sheetOf=(r:Ride):Sheet=>[r.result.score+(r.version>=byTheClock&&r.result.status===1&&waited(r.c,r.events)?waiting:0),Math.round(r.result.time*100)/100,r.result.status===1?0:r.result.status===6?2:1]
const dir=process.env.KEEP??'/tmp/country'
export const kept=(version:number):Kept[]=>readdirSync(dir).filter(f=>f.startsWith(version+'-')).flatMap(f=>JSON.parse(readFileSync(dir+'/'+f,'utf8')) as Kept[])
// Every round among the fields of some worlds. In a class with dressage before it he has the
// score of the middle of the field, and the nearly perfect one is among the first quarter there.
export type Cell={n:number,home:number,clear:number,wins:number,three:number,places:number,use:number}
export function table(level:number,rounds:readonly Kept[],worlds:readonly number[]=[3,11,29,41,53],list=entries()):Map<Who,Cell>{
 const out=new Map<Who,Cell>()
 for(const seed of worlds){
  const w=people(seed)
  for(const e of list){
   const rows=sheets(w,e.show,1,e.cls,0,lineups(w,seed,1,e.show.week,ranking(w,stamp(1,e.show.week)))[e.show.id],seed,0,level).rows.map(q=>rounds[0]?.version<22?{...q,r:q.r.map(r=>r.slice(0,3) as Sheet)}:q)
   for(const q of rounds.filter(q=>q.show===e.show.id)){
    const c=out.get(q.who)??{n:0,home:0,clear:0,wins:0,three:0,places:0,use:0};out.set(q.who,c)
    const test=[...rows.map(q=>q.r[0][0])].sort((a,b)=>a-b)[Math.floor(rows.length*(q.who.startsWith('near')?.25:.5))]
    const mine:Sheet=q.version<22?q.r:[q.r[0],q.r[1],q.r[2],off(q.r[1],q.limit)]
    const place=standings(e.cls,[...rows,{id:0,h:'',r:e.cls.kind==='combined'?[[test,106,0],mine]:[mine]}]).find(q=>!q.row.id)!.place
    c.n++;c.home+=+!q.r[2];c.clear+=+(!q.r[2]&&!q.r[0]);c.wins+=+(place===1);c.three+=+(place>0&&place<4);c.places+=+(place>0&&place<9);c.use+=q.r[2]?0:q.r[1]/q.limit
   }
  }
 }
 return out
}
// A number on its own that is one of a riding and not a strength.
const ridings=/^(2[1-9]|3\d)$/
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2),t=performance.now(),version=+(args.find(a=>ridings.test(a))??galloped),list=entries().filter(e=>!args.includes('single')||e.cls.kind==='ride')
 const pct=(n:number,w=5)=>(100*n).toFixed(0).padStart(w)
 if(args[0]==='ride'){
  const [part,of]=(args.find(a=>/^\d+\/\d+$/.test(a))??'1/1').split('/').map(Number),n=+(args.find(a=>a.startsWith('n='))?.slice(2)??3),only=args.find(a=>a.startsWith('who='))?.slice(4).split('+') as Who[]|undefined,mine=only??(version<22?whos.filter(w=>/^(flat|good)/.test(w)):whos)
  const jobs=Array.from({length:n},(_,i)=>i+1).flatMap(seed=>list.flatMap(e=>mine.map(who=>({e,who,seed})))).filter((_,i)=>i%of===part-1),out:Kept[]=[]
  mkdirSync(dir,{recursive:true})
  for(const {e,who,seed} of jobs){const r=rideAs(e,who,seed,version),types=r.events.map(q=>q.type);out.push({show:e.show.id,who,seed,version,r:sheetOf(r),limit:e.course.limit,end:r.result.status+' '+types.filter(q=>q===7).length});writeFileSync(`${dir}/${version}-${only?.join('+')??''}${part}.json`,JSON.stringify(out))}
  console.log(jobs.length,'rounds')
 }else if(args[0]==='field'){
  console.log('strength'.padEnd(12)+' clear  in time  home   time/limit: best, middle, last    the winner')
  for(const level of [0,20,50,80,100,110]){
   const use:number[]=[],won:number[]=[];let n=0,clear=0,intime=0,home=0
   for(const seed of [3,11,29,41,53]){const w=people(seed);for(const e of list){const {rows}=sheets(w,e.show,1,e.cls,0,lineups(w,seed,1,e.show.week,ranking(w,stamp(1,e.show.week)))[e.show.id],seed,0,level),last=e.cls.stages-1
    for(const q of rows){n++;const r=q.r[last];if(r[2])continue;home++;use.push(r[1]/e.course.limit);clear+=+!r[0];intime+=+(r[1]<=e.course.limit)}
    const r=standings(e.cls,rows)[0].row.r[last];won.push(r[1]/e.course.limit)}}
   use.sort((a,b)=>a-b);won.sort((a,b)=>a-b);const at=(a:number[],q:number)=>a[Math.floor(q*(a.length-1))].toFixed(3)
   console.log(String(level).padEnd(10)+pct(clear/n)+pct(intime/n,8)+pct(home/n,8)+`   ${at(use,0)} ${at(use,.1)} ${at(use,.5)} ${at(use,.9)}     ${at(won,.1)} ${at(won,.5)} ${at(won,.9)}`)
  }
 }else{
  const levels=(args.find(a=>/^[\d,]+$/.test(a)&&!ridings.test(a))??'50,80,100').split(',').map(Number),rounds=kept(version),all=levels.map(n=>table(n,rounds,undefined,list))
  if(args.includes('each'))for(const q of rounds)console.log(q.show.padEnd(14),q.who.padEnd(11),q.seed,q.r.join(' '),(q.r[1]/q.limit).toFixed(3),q.end)
  console.log(`On ${version}, in %: wins, first three, first eight\n`+''.padEnd(15)+' home clear  time '+levels.map(n=>('at '+n).padStart(17)).join(''))
  for(const who of whos){const c=all.map(m=>m.get(who)!);if(c[0])console.log(who.padEnd(15)+pct(c[0].home/c[0].n)+pct(c[0].clear/c[0].n)+(c[0].use/Math.max(1,c[0].home)).toFixed(3).padStart(8)+c.map(q=>pct(q.wins/q.n,7)+pct(q.three/q.n)+pct(q.places/q.n)).join(''))}
 }
 console.log(Math.round((performance.now()-t)/1000)+' s')
}
