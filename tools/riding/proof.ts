// Does riding with one's own hands beat steering alone? Clear rounds in % of the same courses, by
// what somebody holds and how practised they are:
//   J=keys/hour/club N=60 npx tsx tools/riding/proof.ts
// In alone and prompted the game steers the perfect line by itself, so they are not somebody who steers.
// J is alone, prompted, or keys|stick / new|hour|sure / club|expert. TALL=110. RIDE22 names
// another riding, H=curve:.2,lag:.07 another stick.
import {presets} from '../../content/ride-events'
import {skills,type Skill} from './players'
import {followLine,nearest} from '../../web/sim'
import {Steady} from '../../web/ride/steady'
import {walk} from './walk'
import {clear,entitled,round,rounds} from './round'
const [what,how,named]=process.env.J!.split('/'),n=+process.env.N!,tall=+(process.env.TALL??110)
// club, or expert+turn+seat for a preset with some more, or club-turn for one with less. eye1 and eye2 are the two steps of that help.
const helpOf=(name:string)=>{
 const [base,...more]=name.split(/(?=[+-])/),a={...presets[base as 'club']} as Record<string,number|boolean>
 for(const q of more){const k=q.slice(1),on=q[0]==='+',eye=/^eye(\d)?$/.exec(k);if(eye)a.eye=on?+(eye[1]??1):0;else a[k]=on}
 return a as never as typeof presets.club
}
const help=named?helpOf(named):undefined
// new: first tries. hour: after about an hour. sure: a practised player. best: hundreds of rounds. My estimate of people, not a measurement of them.
const hands:Record<string,Partial<Skill>&{beat:number,fold:number}>={
 new:{react:.35,half:.35,see:.16,clock:.15,wander:.40,feel:.2,forget:.15,think:.6,beat:.075,fold:.12},
 hour:{react:.28,half:.26,see:.11,clock:.11,wander:.28,feel:.13,forget:.08,think:.45,beat:.05,fold:.08},
 sure:{react:.25,knows:.07,half:.15,see:.06,clock:.07,wander:.18,feel:.07,forget:.03,think:.35,beat:.03,fold:.05},
 best:{react:.2,knows:.07,half:.07,see:.03,clock:.03,wander:.09,feel:.03,forget:.01,think:.25,beat:.015,fold:.025}}
import {thumb} from './thumbs'
import {usual} from '../../web/ride/stick'
for(const a of (process.env.H??'').split(',').filter(Boolean)){const [k,v]=a.split(':');if(k==='curve')usual.curve=+v;else if(k==='dead')usual.deadzone=+v;else (thumb as any)[k]=+v}
let sk:Skill
if(what==='alone')sk=skills.pace;else if(what==='prompted')sk=skills.prompted;else{const {beat,fold,...x}=hands[how!]!;sk={...skills.good,...x,name:'keyboard',body:{beat,fold,keys:what==='keys',stick:what==='stick'}} as Skill}
// The help for the turn brings a quiet hand with it, as in web/run.ts. HAND=0 leaves it out.
const hand=new Steady(),steadies=!sk.line&&process.env.HAND!=='0'&&!!help?.turn
let c=0,rails=0,bad=0,late=0,time=0
for(const e of rounds(tall,n)){hand.clear();const {path}=walk(e.course);let j=0;const r=round(e.course,sk,{seed:e.seed,traits:entitled(tall),help:help,act:(s,m)=>{
  j=nearest(path,s[1]!,s[2]!,j);if(!steadies||s[19]!>=0||s[6]!<3||s[28])return
  m[0]=Math.round(hand.hand(m[0]!,followLine(s,path,j),Math.hypot(path[j]![0]-s[1]!,path[j]![1]-s[2]!))*64)/64}});c+=+clear(r);rails+=r.rails;bad+=+(r.status!==1);late+=+(r.clock>0);time+=r.time/r.limit}
console.log(`${tall} ${process.env.J!.padEnd(18)} ${(process.env.H??'').padEnd(18)} clear ${(100*c/n).toFixed(0)}% ±${(100*Math.sqrt(c/n*(1-c/n)/n)).toFixed(0)}  rails ${(rails/n).toFixed(2)}  not home ${bad}  late ${late}  time ${(100*time/n).toFixed(1)}% of the allowed  of ${n}`)
