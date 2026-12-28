// A rider who comes to every fence with a stirrup gone and hardly any balance left. Nobody falls out of a clear sky in this
// game, and in hundreds of careless rounds nobody fell at all. So who wants to see a fall, or test one, rides with this.
import type {Course} from '../../content/courses'
import {packAssists,presets,St} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {Run} from '../../web/run'
import {Rider,skills} from './players'
const air=19,focus=20,dist=21
export function loosely(run:Run,within=14){
 const own=run.step.bind(run),s=run.s
 run.step=(cmd,on)=>{if(s[focus]>=0&&s[dist]<within&&s[air]<0&&!s[St.Down]){s[St.Seat]=.06;s[St.Irons]=1}own(cmd,on)}
 return run
}
// He rides without any help, and a quarter of the time he pulls or steers for no reason. Up to the tick in which he comes off after a stop, or nothing.
export function carelessly(wasm:WebAssembly.Module,c:Course,seed:number,version:number,seconds=100){
 const help=packAssists({...presets.expert,turn:false,takeOff:false,balance:false,seat:false,eye:0},version),man=new Rider(c,skills.beginner,seed)
 const run=loosely(new Run(wasm,c,0,help,.3,0,undefined,{version,mount:{...neutral,brave:-.9} as typeof neutral,ground:{grip:.9,deep:0,seed}})),s=run.s
 let q=seed*7919+1,pulls=false,side=0;const dice=()=>(q=q*48271%2147483647)/2147483647
 while(!run.finished&&s[0]<120*seconds&&!s[St.Down]){
  const cmd=man.ride(s);if(s[0]%60===0){pulls=dice()<.25;side=dice()*2-1}
  if(pulls){cmd[0]=side*.7;cmd[1]=dice()<.5?1:-1}
  cmd[6]=help;run.step(cmd)
 }
 const stop=run.rec.events.findLast(e=>e.type===7);return s[St.Down]&&stop&&s[0]-stop.tick<30?{run,stop}:undefined
}
