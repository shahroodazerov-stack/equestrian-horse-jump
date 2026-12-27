// The one who rides beside you against the clock: the next name on the board. The round is
// ridden once more in the simulation, from its few numbers in clock-rounds.ts, and it comes
// out as it did there, to the hundredth.
import type {Course} from '../../content/courses'
import {mountNames,neutral,type Mount} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {skills,type Skill} from '../../tools/riding/players'
import {aboard,sheeted} from '../career/watch/aboard'
import {groundOf} from '../ride/ground'
import {newest} from '../riding-core'
import {Run} from '../run'
import type {Ride} from '../vault'
export type Round=[rider:number,horse:number,seed:number,fast:number,total:number]
// One who holds a leg and leaves the rest to the horse, and two who do everything themselves.
export const riders:{skill:Skill,from:number,to:number}[]=[{skill:skills.pace,from:-1.25,to:.75},{skill:skills.near,from:-1.2,to:2.2},{skill:skills.good,from:-1.2,to:1.2}]
const horses:Mount[]=[neutral,Object.fromEntries(mountNames.map(k=>[k,k==='temper'||k==='stride'?50:82])) as Mount]
// Longer than this nobody on the board needs.
const longest=120*75
export function* riding(core:WebAssembly.Module,c:Course,[who,horse,seed,fast]:Round):Generator<undefined,Ride>{
 const version=newest(c.mode),{skill}=riders[who],run=new Run(core,c,0,packAssists(skill.help,version),0,0,undefined,{version,mount:horses[horse],ground:groundOf(c,version)}),rider=aboard(c,skill,seed,fast)
 while(!run.finished&&run.s[0]<longest&&!run.s[28]){run.step(rider.ride(run.s));if(run.s[0]%40===0)yield}
 return sheeted(run,run.finished?0:6)
}
export function roundOf(core:WebAssembly.Module,c:Course,q:Round):Ride{const s=riding(core,c,q);for(;;){const n=s.next();if(n.done)return n.value}}
