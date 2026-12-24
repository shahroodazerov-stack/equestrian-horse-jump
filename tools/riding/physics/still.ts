// What happens to a rider who never moves in the saddle: he neither folds over a fence
// nor sits up behind it. npx tsx tools/riding/physics/still.ts [n=40] [tune=name:value,…]
import {Core,Happens,module,neutral,ride,rider,row,head,type Traits} from './lib'
import {ring} from '../../../content/courses'
import {packAssists} from '../../../content/ride-events'
const arg=(k:string,d:string)=>process.argv.find(a=>a.startsWith(k+'='))?.slice(k.length+1)??d,n=+arg('n','40'),wasm=await module()
const tune=Object.fromEntries(arg('tune','').split(',').filter(Boolean).map(x=>{const [k,v]=x.split(':');return [k,+v]}))
const hot:Traits={power:75,scope:70,care:60,courage:60,temper:95,stamina:60,stride:55,trust:50}
console.log(head('horse','leg','seat','falls','at fence','home','faults','stirrups lost'))
for(const [name,traits] of [['neutral',neutral],['hot',hot]] as const)for(const pace of [.3,1])for(const seat of [true,false]){
 let falls=0,home=0,faults=0,irons=0,at=0
 for(let seed=1;seed<=n;seed++){
  const core=new Core(wasm,ring[seed%5],{traits,seed});core.tune(tune)
  const r=ride(core,rider(ring[seed%5],{pace,hand:.5,mend:true,assist:packAssists({eye:0,takeOff:true,balance:true,seat})})),e=r.events.find(e=>e.type===Happens.RiderFall)
  if(e){falls++;at+=r.jumps.length}
  home+=+(r.status===1);faults+=r.faults;irons+=r.events.filter(e=>e.type===Happens.StirrupLost).length
 }
 console.log(row(name,pace,seat?'helped':'still',`${falls} of ${n}`,falls?at/falls:0,home,faults/n,irons/n))
}
