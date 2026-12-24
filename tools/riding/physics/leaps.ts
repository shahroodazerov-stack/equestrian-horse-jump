// Looks for a trunk that leaps from one tick to the next in rides over the country, with
// riders who do anything at all. npx tsx tools/riding/physics/leaps.ts [seeds=6] [part=0/4]
import {Core,Happens,module,neutral,type Traits} from './lib'
import {wild} from './wild'
import {trails} from '../../../content/country'
import {followLine,nearest} from '../../../web/sim'
const arg=(k:string,d:string)=>process.argv.find(a=>a.startsWith(k+'='))?.slice(k.length+1)??d
const [part,parts]=arg('part','0/1').split('/').map(Number),wasm=await module(),seeds=Number(arg('seeds','6'))
const hard:Traits={power:95,scope:90,care:90,courage:20,temper:98,stamina:20,stride:95,trust:10},top:Traits={power:88,scope:80,care:75,courage:85,temper:50,stamina:50,stride:50,trust:80}
let rides=0,bad=0,at=0
for(const c of trails)for(const [n,traits] of [neutral,hard,top].entries())for(let seed=2;seed<2+seeds;seed++){
 if(at++%parts!==part)continue
 rides++
 const core=new Core(wasm,c,{traits,seed,ground:{grip:1-seed%5*.22,deep:seed%3*.45}}),s=core.state
 let j=0,last='',vy=0,y=0,p=0,worst={kink:0,tick:0,why:''}
 const hand=wild(seed+100*n,q=>{j=nearest(c.route,q[1],q[2],j);return followLine(q,c.route,j)})
 while(!s[29]&&s[0]<30000){
  y=s[16];core.step(hand(s),e=>{if(e.type!==Happens.Step)last=`${e.type}@${s[0]}`})
  const v=(s[16]-y)*120,kink=Math.abs(v-vy);vy=v
  if(s[0]>3&&kink>worst.kink)worst={kink,tick:s[0],why:`${last} air ${s[19].toFixed(2)} down ${s[142].toFixed(2)} gait ${s[6]} speed ${s[4].toFixed(1)}`}
  p=s[18]
 }
 if(worst.kink>.7){bad++;console.log(c.id,'horse',n,'seed',seed,worst.kink.toFixed(2),'tick',worst.tick,worst.why)}
}
console.log(`part ${part}: ${bad} of ${rides} rides`)
