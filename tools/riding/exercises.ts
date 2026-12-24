// How the scripted riders do in what the trainer sets during the week.
//   npx tsx tools/riding/exercises.ts [n=12] [who=pace,beginner,good,near] [skill=turn,double] [tall=120]
import {readFileSync} from 'node:fs'
import {Run} from '../../web/run'
import {packAssists,unpackAssists} from '../../content/ride-events'
import {answers,askedOf,helpAtHome,homeRide,skills as all,tries,type Skill} from '../../content/exercises'
import {coreFile,newest} from '../../web/riding-core'
import {ownBody} from '../../web/ride/core'
import {neutral} from '../../content/horse'
import {Rider,skills} from './players'
const o=Object.fromEntries(process.argv.slice(2).map(a=>a.split('='))) as Record<string,string>
const n=Number(o.n??12),tall=Number(o.tall??110),wasm=new WebAssembly.Module(readFileSync(o.ride??'public/'+coreFile(newest(0))))
for(const what of (o.skill?.split(',')??all) as Skill[])for(const who of (o.who??'pace,beginner,good,near').split(',')){
 const c=homeRide(what,tall,newest(0)>=ownBody),as=skills[who as 'good'],skill={...as,help:helpAtHome(what,unpackAssists(packAssists({...as.help,turn:true},newest(0)))),body:as.body??{beat:.05,fold:.1}},right=Array(tries).fill(0),miss:Record<string,number>={};let home=0,time=0,sum=0
 for(let seed=1;seed<=n;seed++){
  const run=new Run(wasm,c,0,packAssists(skill.help,newest(0)),0,0,undefined,{version:newest(0),mount:neutral}),rider=new Rider(c,skill,seed)
  // He knows before the first pole what is asked, and comes in the canter for it.
  rider.told=i=>{const g=c.g[i];return g?.part===2?askedOf(c,g.num):undefined}
  while(!run.finished&&run.s[0]<120*c.limit*1.5){const ask=askedOf(c,c.g[run.s[24]]?.num??0);if(ask)rider.fast=(6-ask)*(ask>6?.9:.5);run.step(rider.ride(run.s))}
  const said=answers(c,run.rec.events as any);home+=+(run.s[29]===1);time+=run.s[0]/120;sum+=said.filter(a=>a.right).length
  for(const a of said){right[a.side-1]+=+a.right;if(a.miss)miss[a.miss]=(miss[a.miss]??0)+1}
 }
 console.log(what.padEnd(9),who.padEnd(9),(sum/n).toFixed(1)+' of 5','  '+right.map(v=>(100*v/n).toFixed(0).padStart(3)).join(' '),' home '+home+'/'+n,(time/n).toFixed(0)+' s',JSON.stringify(miss))
}
