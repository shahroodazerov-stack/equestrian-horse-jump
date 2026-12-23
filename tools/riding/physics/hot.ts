// How often a rider falls from a hot horse, and whether he was warned. A fall is
// earned when he was thrown about before, lost a stirrup before, and had time to
// do something about it.
// npx tsx tools/riding/physics/hot.ts [rounds] [height]
import {readFileSync} from 'node:fs'
import {Core,Happens,St,neutral,row,head,type Traits} from './lib'
import {rounds} from '../round'
import {skills,Rider} from '../players'
import type {Controls} from '../../../web/sim'
const wasm=new WebAssembly.Module(readFileSync(process.env.RIDE??'public/ride22.wasm')),n=+(process.argv[2]??60),tall=+(process.argv[3]??110)
const hot:Traits={...neutral,power:75,scope:70,care:60,courage:60,temper:95,stamina:60,stride:55,trust:50}
const chase=(k:Controls)=>{k[1]=1;k[3]=0;return k}
const hands:[string,keyof typeof skills,(k:Controls)=>Controls,boolean][]=[['beginner','beginner',k=>k,true],['beginner, no help','beginner',k=>{k[6]=0;return k},true],['good','good',k=>k,true],['beginner, chases','beginner',chase,true],['no help, chases','beginner',k=>{k[6]=0;return chase(k)},true],['good, chases','good',chase,true],['no help, chases, plain horse','beginner',k=>{k[6]=0;return chase(k)},false]]
console.log(head(n+' rounds at '+(tall/100).toFixed(2),'falls','rounds for a fall','warned s before','thrown about before','stirrup lost before s','lowest seat, mean','thrown a round','stirrups a round','stumbles','slips','rails','home'))
for(const [name,who,twist,warm] of hands){
 let falls=0,home=0,low=0;const sum:Record<number,number>={},lead:number[]=[],before:number[]=[],iron:number[]=[]
 for(const {course:c,seed} of rounds(tall,n)){
  const core=new Core(wasm,c,{traits:warm?hot:neutral,seed}),s=core.state,r=new Rider(c,skills[who],seed)
  let least=1;const thrown:number[]=[];let lost=-1
  while(!s[29]&&s[0]<120*c.limit*2.4){
   core.step(twist(r.ride(s)),e=>{
    sum[e.type]=(sum[e.type]??0)+1
    if(e.type===Happens.Unseated)thrown.push(e.tick)
    if(e.type===Happens.StirrupLost&&lost<0)lost=e.tick
    if(e.type===Happens.RiderFall){falls++;const near=thrown.filter(t=>t<e.tick-30&&t>e.tick-1200);lead.push(near.length?(e.tick-near[0])/120:0);before.push(near.length);iron.push(lost>=0?(e.tick-lost)/120:0)}
   })
   least=Math.min(least,s[St.Seat])
  }
  low+=least;home+=+(s[29]===1)
 }
 const mid=(v:number[])=>v.length?v.sort((a,b)=>a-b)[v.length>>1]:NaN,per=(k:number)=>(sum[k]??0)/n
 console.log(row(name,falls,falls?(n/falls).toFixed(1):'–',lead.length?`${Math.min(...lead).toFixed(1)} least, ${mid(lead).toFixed(1)} middle`:'–',before.length?`${Math.min(...before)} least, ${mid(before)} middle`:'–',iron.length?`${Math.min(...iron).toFixed(1)} least, ${mid(iron).toFixed(1)} middle`:'–',low/n,per(Happens.Unseated),per(Happens.StirrupLost),per(Happens.Stumble),per(Happens.Slip),per(Happens.Rail),(100*home/n).toFixed(0)+' %'))
}
