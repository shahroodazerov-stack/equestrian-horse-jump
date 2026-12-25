// What a way of riding teaches a horse: the same rider over the same courses, quick, slow,
// off the beat, with a heavy hand. See web/career/hand.
//   npx tsx tools/career/hands.ts [rounds] [height]
import {pathToFileURL} from 'node:url'
import {calendar,places} from '../../content/season-plan'
import {mountOf} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import * as K from '../../web/career'
import {classes,courseOf} from '../../web/contest'
import {measured} from '../../web/career/riding'
import {Feel,type Raw} from '../../web/career/hand/read'
import {habits,learn,type Felt,type Hand} from '../../web/career/hand/habit'
import {aboard} from '../../web/career/watch/aboard'
import {keep,lifeOf} from '../../web/yard/record'
import {moment} from '../../web/yard/life'
import {Run} from '../../web/run'
import type {Controls} from '../../web/sim'
import {skills,type Skill} from '../riding/players'
import {coreAt} from './saddle'

const beast=(seed:number,tall:number)=>{const at=moment(1,10),h=K.newHorse(seed*13+5,seed%6,1,{grade:tall,scope:Math.min(165,tall+15),age:10}),from={seed:seed*31,week:10,horses:[]};return mountOf(keep(from,h,lifeOf(from,h,at),at).record!)}
const shows=calendar(1).filter(s=>!places[s.place].land&&classes(s).some(q=>q.kind==='grandprix'))
const {good,near,keyboard,beginner}=skills,off={beat:.15,fold:.06}
export type Way={who:Skill,fast?:number,more?:(m:Controls,s:Float32Array)=>void}
// More weight in both hands, and only the inside rein in a turn.
const heavy=(m:Controls)=>{m[3]=Math.min(1,m[3]+.35)},inside=(m:Controls,s:Float32Array)=>{if(Math.abs(s[32])>.2){const t=Math.sign(s[32]);m[2]=t*.35}}
export const ways:Record<string,Way>={
 club:{who:good},'club quick':{who:good,fast:.9},'club slow':{who:good,fast:-.5},'club off the beat':{who:{...good,body:off}},'club heavy':{who:good,more:heavy},
 own:{who:{...good,help:near.help}},'own quick':{who:{...good,help:near.help},fast:.9},'own slow':{who:{...good,help:near.help},fast:-.5},'own off the beat':{who:{...good,help:near.help,body:off}},'own heavy':{who:{...good,help:near.help},more:heavy},'own inside rein':{who:{...good,help:near.help},more:inside},
 keyboard:{who:keyboard},'keyboard quick':{who:keyboard,fast:.9},beginner:{who:beginner},near:{who:near}}
export function taught(w:Way,i:number,tall=125):{raw:Raw,felt:Felt,ms:number,rails:number}{
 const s=shows[i*7%shows.length],k=classes(s).find(q=>q.kind==='grandprix')!,c=courseOf(s,1,{...k,tall},0)
 const run=new Run(coreAt(measured),c,0,packAssists(w.who.help,measured),.07,0,undefined,{version:measured,mount:beast(i,tall)}),rider=aboard(c,w.who,i,w.fast??0)
 while(!run.finished&&run.s[0]<120*c.limit*2.2){const m=rider.ride(run.s);w.more?.(m,run.s);run.step(m)}
 const ride=run.finish(run.finished?0:6),again=new Run(coreAt(measured),c,ride.horse,ride.help,ride.fatigue,ride.start,ride),feel=new Feel(ride.help),t=performance.now();again.bare=true
 while(again.s[0]<ride.ticks&&!again.finished){again.step(again.active);feel.step(again.s,again.active)}
 return {raw:feel.raw,felt:feel.felt,ms:performance.now()-t,rails:ride.events.filter(e=>e.type===6).length}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [n='8',tall='125']=process.argv.slice(2),two=(x?:number)=>x===undefined?'   – ':x.toFixed(2).padStart(5)
 for(const [name,w] of Object.entries(ways)){
  const list=Array.from({length:+n},(_,i)=>taught(w,i,+tall)),avg=(f:(q:typeof list[0])=>number|undefined)=>{const l=list.map(f).filter(x=>x!==undefined) as number[];return l.length?l.reduce((a,b)=>a+b,0)/l.length:undefined}
  let h:Hand|undefined;for(let i=0;i<10;i++)h=learn(h,list[i%list.length].felt,9)
  console.log(name.padEnd(18),(['speed','legs','beat','weight','rein'] as const).map(k=>k+two(avg(q=>q.raw[k]))).join(' '),' one round:',habits.map(k=>k+two(avg(q=>q.felt[k]))).join(' '),' after ten:',habits.map(k=>k+two(h?.[k])).join(' '),' rails',two(avg(q=>q.rails)))
 }
}
