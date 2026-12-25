// Who never touches the reins is told to turn, and after some seconds the horse goes by
// himself. Who steers, even badly, keeps the reins, and so does who takes them back.
import {strict as assert} from 'node:assert'
import {IdleHand} from '../../web/interface/idle-hand'
const dt=.125
// A round of `seconds`: `told` from `from` on, `steers` seconds of steering in every second.
function round(i:IdleHand,seconds:number,o:{from?:number,steers?:number,back?:number}={}){
 let follows=i.led,steered=0,at=0
 i.begin();follows=i.led
 for(let t=0;t<seconds;t+=dt){
  steered+=(o.steers??0)*dt
  if(o.back!==undefined&&t>=o.back)follows=false
  if(i.look(t*120,!follows&&t>=(o.from??9e9),steered,follows,dt)){follows=true;at=t}
 }
 return {at,follows}
}
const never=new IdleHand(),first=round(never,60,{from:10})
assert.ok(first.at>=12&&first.at<=13,'after two and a half seconds, at '+first.at)
assert.ok(round(never,60).follows,'and in the next round from the start')
assert.ok(!round(new IdleHand(),60).follows,'nobody told him to turn')
assert.ok(!round(new IdleHand(),60,{from:10,steers:.1}).follows,'he steers, so they are his')
const proud=new IdleHand();round(proud,20,{from:5})
assert.ok(!round(proud,60,{from:10,back:3}).follows,'he took them back, and the horse does not ask again')
const learns=new IdleHand();round(learns,20,{from:5});round(learns,60,{steers:.3})
assert.equal(learns.led,true);learns.begin();assert.equal(learns.led,false,'he has steered along for a whole round, and rides the next one himself')
console.log('A horse without a hand finds the line')
