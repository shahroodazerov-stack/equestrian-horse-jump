// Is one key or one habit enough to go clear? A rider who steers well and otherwise does the
// same thing all the time, with the keys and hands that the game has (web/ride/body.ts).
// npx tsx tools/riding/habits.ts [height in cm] [rounds] [expert,club,guided] [name of the habit]
import {packAssists,presets,type Assists} from '../../content/ride-events'
import {Body,goes,noPad} from '../../web/ride/body'
import {skills} from './players'
import {clear,entitled,round,rounds} from './round'
import {moment} from './horseman'

export type Now={t:number,s:Float32Array,air:boolean}
export type Habit=(q:Now)=>string[]
const press=14 // ticks, 115 ms
const every=(seconds:number)=>(q:Now)=>q.t%Math.round(seconds*120)<press?['jump']:[]
// Both legs as the leading foreleg lands, in a trot at every step.
const beat=(q:Now)=>{
 const s=q.s,half=s[5]===2?.5:1,at=s[5]===2?.12:moment,x=((s[7]-at)/half%1+1.5)%1-.5
 return !q.air&&Math.abs(x*half/Math.max(.6,s[10]))<press/240?['jump']:[]
}
export const habits:Record<string,Habit>={
 'steers and does nothing else':()=>[],
 'legs twice a second':every(.5),
 'legs every .65 s':every(.65),
 'legs every .8 s':every(.8),
 'legs held':()=>['jump'],
 'forward held':()=>['up'],
 'back held':()=>['down'],
 'both reins held':()=>['collect'],
 'legs twice a second, both reins held':q=>[...every(.5)(q),'collect'],
 'legs in the beat':beat,
 'legs in the beat, forward held':q=>[...beat(q),'up'],
 'legs in the beat, both reins held':q=>[...beat(q),'collect']
}
// Two things at the right time. Whoever does this rides, but not well.
export const simple:Record<string,Habit>={
 'legs in the beat, forward in the air':q=>q.air?['up']:beat(q),
 'legs in the beat, reins on the ground, forward in the air':q=>q.air?['up']:[...beat(q),'collect']
}
export function tryHabit(habit:Habit,tall:number,n:number,help:Assists){
 let clean=0,faults=0,home=0,falls=0
 for(const e of rounds(tall,n)){
  const body=new Body(),held=new Map<string,number>()
  const r=round(e.course,{...skills.near,help},{seed:e.seed,traits:entitled(tall),act:(s,m,sim)=>{
   const at={help,target:s[5],air:s[19]>=0,country:false,own:sim.version>=26},keys=new Set(habit({t:s[0],s,air:at.air}))
   let steps=0
   for(const k of [...held.keys()])if(!keys.has(k))held.delete(k)
   for(const k of keys)if(!held.has(k)){held.set(k,s[0]);if(k==='up'||k==='jump')for(const a of goes(k==='up'?'up':'leg',at,1,false))steps|=a}
   const c=body.read(at,k=>held.has(k)?(s[0]-held.get(k)!)/.12:undefined,m[0],noPad())
   for(const k of [0,1,2,3,4])m[k]=c[k]
   m[5]=c[5]|steps;m[6]=packAssists(help,sim.version);m[7]=0;m[8]=c[8]??0;m[9]=c[9]??0
  }})
  if(r.status===1){home++;faults+=r.faults}
  clean+=+clear(r);falls+=r.falls
 }
 return {clear:clean/n,faults:home?faults/home:NaN,home:home/n,falls}
}
if(process.argv[1]?.endsWith('riding/habits.ts')){
 const [,,tall='130',n='24',helps='expert,club',only='']=process.argv,pct=(x:number)=>(100*x).toFixed(0).padStart(3)+' %'
 for(const name of helps.split(',') as (keyof typeof presets)[]){
  console.log(`${(+tall/100).toFixed(2)} m, ${n} rounds, ${name}: clear, mean faults of those who finish, finished`)
  for(const [k,h] of Object.entries({...habits,...simple})){
   if(!k.includes(only))continue
   const r=tryHabit(h,+tall,+n,presets[name]);console.log(' '+k.padEnd(60)+pct(r.clear)+'  '+r.faults.toFixed(1).padStart(5)+'  '+pct(r.home))
  }
 }
}
