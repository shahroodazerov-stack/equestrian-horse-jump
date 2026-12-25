// An open class at one venue: the riders you meet there and how they go. The field is fixed for a course and a season, so the
// time to beat is the same each time you come back to it.
import {rand} from './mesh'
import {challenge,goldTime} from '../content/pace'
import {isDrawn} from '../content/drawn'
import type {Course} from '../content/courses'
import {others} from './interface/level'

export type Rider={name:string,team:string,horse:string,skill:number}
// Fictional riders with their own form. The first few win most weeks.
export const roster:Rider[]=[
 ['Clara Heller','GER','Fontane',.98],['Noah Delcourt','BEL','Kestrel',.96],['Iris Vos','NED','Zilver',.95],
 ['Hugo Legrand','FRA','Marengo',.93],['Jo Vale','GBR','Harrier',.92],['Lina Sund','SWE','Nordan',.9],
 ['Max Winter','USA','Copperhead',.88],['Fiona Quill','IRL','Banshee Bay',.87],['Luis Castro','ESP','Romero',.85],
 ['Theo Berger','SUI','Alpenglow',.83],['Maya Freire','BRA','Tijuca',.81],['Dario Fiore','ITA','Vesuvio',.8],
 ['Nora Holm','DEN','Skagen',.77],['Kara Page','CAN','Juniper',.75],['Alix Asteri','GRE','Meltemi',.72],
 ['Ivo Hart','NZL','Kauri',.7],['Dani Rosa','POR','Lisboeta',.67],['Ana Lane','AUS','Bluegum',.64],
 ['Lucas Haddad','QAT','Zubarah',.61],['Nina Moreau','FRA','Orage',.58],['Yuki Mori','JPN','Hayate',.55],
 ['Elsa Lind','NOR','Fjell',.5],['Omar Nasser','UAE','Sirocco',.46]
].map(([name,team,horse,skill])=>({name,team,horse,skill} as Rider))

// Faults and time of the round, then of the jump-off for those who reached it.
export type Line={name:string,team:string,horse:string,faults:number,time:number,out?:boolean,off?:{faults:number,time:number},you?:boolean}
const cents=(t:number)=>Math.round(t*100)/100
// On a track drawn for a small ring nobody gets as fast between the turns.
// A good clear round for each build of horse. Rivals are measured
// against the horse you ride, so a shorter stride is no handicap.
// The horses of riding 30 go a fortieth quicker round the same course, and so do the others.
const brisk=1.025
export function par(c:Course,build:number){
 return challenge(c)?goldTime(c,build):c.len/[6.46,6.86,6.09][build]/(isDrawn(c)?.965:1)/brisk
}
// How often a rider has one fence down, by the height of the course in metres.
// Each has a height at home, and above it rails fall quickly. At 1.40 m a good
// quarter of the field is clear, at 1.25 m half of it.
export const railAt=(tall:number,skill:number)=>.061*Math.exp((tall-1.05-.4*skill)/.22)
const height=(c:Course)=>Math.max(1,...c.g.filter(g=>g.k===1&&!g.alt).map(g=>g.h))
function round(q:Rider,c:Course,build:number,r:()=>number,forward:number,level:number){
 const base=par(c,build),{rail,pace}=others(level)
 let faults=0
 const down=railAt(height(c),q.skill)*(1+forward*.45)*rail
 const effort=c.g.filter(g=>g.k&&!g.alt).length
 // Better riders leave the rails up more often. Speed costs a little care.
 for(let i=0;i<effort;i++)if(r()<down)faults+=4
 const out=r()<.05-.045*q.skill
 const time=cents(base*(1.104-.098*q.skill*(.45+forward*.55)+.052*r())/pace)
 const over=Math.max(0,Math.ceil(time-c.limit))
 return {faults:faults+over,time,out}
}
const seeded=(c:Course,season:number)=>{
 let h=2166136261
 for(const ch of c.id+'/'+(c.circuit?.site??0)+'/'+season)h=Math.imul(h^ch.charCodeAt(0),16777619)
 return rand(h>>>0)
}
const speed=(c:Course)=>challenge(c)||c.mode===3?1:twoRounds(c)?.2:.7
// The first round of a Grand Prix. Its jump-off has the same name with a j behind it.
export const twoRounds=(c:Course)=>/^(masters|nights?)\d+s?(?![\dsj])/.test(c.id)
// `level` is how strong they are, 100 as in real life: web/interface/level.ts.
export function field(c:Course,build:number,season=0,off?:Course,level=100):Line[]{
 const r=seeded(c,season),forward=speed(c)
 return roster.map(q=>{
  const {name,team,horse}=q,first=round(q,c,build,r,forward,level)
  const line:Line={name,team,horse,...first}
  if(!first.out)delete line.out
  if(off&&!first.out&&!first.faults){
   const second=round(q,off,build,r,1,level)
   line.off={faults:second.faults,time:second.time}
  }
  return line
 })
}
export function compare(a:Line,b:Line){
 return Number(!!a.out)-Number(!!b.out)||a.faults-b.faults||Number(!a.off)-Number(!b.off)||
  (a.off&&b.off?a.off.faults-b.off.faults||a.off.time-b.off.time:0)||a.time-b.time
}
export const ranked=(rows:Line[])=>[...rows].sort(compare)
export const placed=(rows:Line[])=>1+ranked(rows).findIndex(q=>q.you)
// The time of the leader, once a time decides the class. In a jump-off it is the one of his
// second round, with the faults that he had there.
export function toBeat(rows:Line[]):{time:number,faults:number}|undefined{
 const best=ranked(rows).find(q=>!q.you)
 return best&&!best.out&&!best.faults?best.off?{time:best.off.time,faults:best.off.faults}:{time:best.time,faults:0}:undefined
}
export const thousands=(n:number)=>Math.round(n).toLocaleString('en-US').replace(/,/g,'\u00a0')
export const money=(n:number)=>(n<0?'−€':'€')+thousands(Math.abs(n))

// How the horse left the ground, from the same risk that decides whether a
// hind foot clears the rail. 3 is perfect and 0 will often cost a fence.
export type Mark={label:string,grade:number}
export function judgeJump(approach:number[]|undefined,width:number):Mark{
 if(!approach)return {label:'Clear',grade:2}
 const [speed,balance,,offset,danger]=approach
 if(danger<.045)return {label:'Perfect',grade:3}
 if(danger<.14)return {label:'Good',grade:2}
 const causes:[number,string][]=[
  [.42*Math.abs(offset)/width,'Off centre'],[.66*(1-balance),'Unbalanced'],[.16*Math.max(0,5.6-speed),'Slow']]
 causes.sort((a,b)=>b[0]-a[0])
 const label=causes[0][0]>.05?causes[0][1]:'Early'
 return {label,grade:danger<.3?1:0}
}
// Style out of a hundred for the whole round.
export const styleScore=(marks:number[])=>marks.length?Math.round(marks.reduce((n,g)=>n+[25,60,88,100][g],0)/marks.length):0
