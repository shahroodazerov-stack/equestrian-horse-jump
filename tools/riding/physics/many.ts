// Many rounds in one table: how often each thing happens, for three horses,
// three hands and three heights. Not the designer's table, only a look whether
// the numbers of the simulation stay in a sane range.
import {Core,Happens,helped,module,neutral,ride,rider,row,head,type Hand,type Traits} from './lib'
import {causeOf} from '../../../content/ride-events'
import {ring} from '../../../content/courses'
import type {Course} from '../../../content/courses'
const wasm=await module()
const horses:Record<string,Traits>={plain:neutral,
 top:{power:88,scope:80,care:75,courage:75,temper:55,stamina:75,stride:50,trust:75},
 hot:{power:75,scope:70,care:60,courage:60,temper:95,stamina:60,stride:55,trust:50}}
const hands:Record<string,Hand>={'one pace':{},'one pace, helped':{assist:helped},good:{fill:true,mend:true,ask:.15}}
// The same course with all fences near one height, wide ones in proportion.
export const raised=(c:Course,h:number):Course=>{
 const low=Math.min(...c.g.filter(g=>g.k===1).map(g=>g.h)),high=Math.max(...c.g.filter(g=>g.k===1).map(g=>g.h))
 return {...c,g:c.g.map(g=>g.k!==1?g:{...g,h:h-.1+.1*(g.h-low)/Math.max(.01,high-low),l:g.l?h*.9:0})}
}
const only=process.argv[2]
console.log(head('horse, hand, height','clear','rails','stops','rubs','chip','long','stumble','unseated','iron','fall','look','spook','buck','slip','tank','trust','heat','causes of rails and stops'))
for(const [horse,traits] of Object.entries(horses))for(const [name,o] of Object.entries(hands))for(const h of [1.1,1.4,1.6]){
 if(only&&!horse.startsWith(only))continue
 let clear=0,n=0;const count:Record<number,number>={},why:Record<string,number>={},sum=[0,0,0]
 for(const c of ring.slice(0,5))for(let seed=1;seed<=6;seed++){
  const d=raised(c,h),core=new Core(wasm,d,{traits,seed}),r=ride(core,rider(d,o));n++
  if(r.status===1&&!r.events.some(e=>[Happens.Rail,Happens.Water,Happens.Refusal].includes(e.type as never)))clear++
  for(const e of r.events)count[e.type]=(count[e.type]??0)+1
  for(const e of r.events)if(e.type===Happens.Refusal){const k='stop: '+causeOf(e);why[k]=(why[k]??0)+1}
  for(const j of r.jumps)if(Math.min(j.fore,j.hind)<-.034){const k=j.cause+' '+j.call;why[k]=(why[k]??0)+1}
  sum[0]+=core.state[140];sum[1]+=core.state[130];sum[2]+=core.state[129]
 }
 const per=(k:number)=>((count[k]??0)/n).toFixed(1)
 console.log(row(`${horse}, ${name}, ${h.toFixed(2)}`,Math.round(100*clear/n)+' %',per(Happens.Rail),per(Happens.Refusal),per(Happens.Rattle),per(Happens.Chip),per(Happens.LongSpot),per(Happens.Stumble),per(Happens.Unseated),per(Happens.StirrupLost),per(Happens.RiderFall),per(Happens.Look),per(Happens.Spook),per(Happens.Buck),per(Happens.Slip),...sum.map(x=>x/n),Object.entries(why).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>k+' '+v).join(', ')))
}
