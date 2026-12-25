// The rounds of the names on the board against the clock. Each of them is ridden here by a
// scripted rider, and the time that comes out is the time on the board, so that whoever rides
// beside you crosses the line at the second that is written there.
//   node_modules/.bin/tsx tools/interface/rivals.mts [SECONDS for each place] [SITE...]
// rides as many rounds as there is time for, and writes web/interface/clock-rounds.ts. With the
// numbers of places only those are ridden, and the times of the others stay as they are.
import {readFileSync,writeFileSync} from 'node:fs'
import {clockCourse,places,total,owed} from '../../web/interface/clock'
import {riders,roundOf,type Round} from '../../web/interface/clock-rider'
import {rounds} from '../../web/interface/clock-rounds'
import {coreFile,newest} from '../../web/riding-core'
const only=process.argv.slice(3).map(Number),seconds=Number(process.argv[2]??80),version=newest(0),core=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),many=19
// The quickest is what a rider without a mistake needs who takes both turns inside, the slowest
// is there for whoever comes round for the first time. At the top they lie close together.
const goalsOf=({quickest,slowest}:{quickest:number,slowest:number})=>{let odd=7;return Array.from({length:many},(_,i)=>{odd=odd*48271%2147483647;return quickest+(slowest-quickest)*(i/(many-1))**1.4+(i&&i<many-1?.36*(odd/2147483647-.5)*(1+i/9):0)}).sort((a,b)=>a-b)}
const lineOf=(site:number,list:Round[])=>` ${site}:[${list.map(q=>JSON.stringify(q)).join(',')}]`
const rows=places.map(p=>{
 if(only.length&&!only.includes(p.site))return lineOf(p.site,rounds[p.site])
 const c=clockCourse(0,p.site),pool:{round:Round,rails:number}[]=[],until=Date.now()+seconds*1000
 for(let seed=1;Date.now()<until;seed++)riders.forEach((who,k)=>{for(const horse of [0,1]){
  const part=((seed*7919+horse*31+k*17)%1000)/1000,fast=+(who.from+(who.to-who.from)*part).toFixed(3),r=roundOf(core,c,[k,horse,seed,fast,0])
  if(r.result.status===1&&!r.events.some(e=>e.type===7||e.type===8))pool.push({round:[k,horse,seed,fast,total(r)],rails:owed(r.events)/4})
 }})
 // Nobody is slower than the slowest who came home here.
 const goals=goalsOf({quickest:p.quickest,slowest:Math.min(p.slowest,Math.max(...pool.map(q=>q.round[4]))-.4)})
 let last=0
 // Whoever is in the first half has all rails up.
 const list=goals.map((goal,i)=>{
  const free=pool.filter(q=>q.round[4]>last+.04&&(i>many/2||!q.rails)),cost=(q:typeof pool[number])=>Math.abs(q.round[4]-goal)+(q.rails?q.rails*.4:0)+(q.round[0]?0:.05),best=free.sort((a,b)=>cost(a)-cost(b))[0]
  last=best.round[4];return best
 })
 console.log(p.site,pool.length,'rounds.',list.map((q,i)=>`${goals[i].toFixed(1)} ${q.round[4]}${'*'.repeat(q.rails)}`).join(', '))
 return lineOf(p.site,list.map(q=>q.round))
})
writeFileSync('web/interface/clock-rounds.ts',`// Written by tools/interface/rivals.mts, from the quickest to the slowest: which scripted rider,
// on which of two horses, with which dice, how much quicker than quiet, and the total.
import type {Round} from './clock-rider'
export const rounds:Record<number,Round[]>={
${rows.join(',\n')}
}
`)
