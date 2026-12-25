// Everything of a ride with one hand: on the keys under the left or the right one, and on
// either half of a controller. And who cannot hold a key taps.
import assert from 'node:assert/strict'
import {Input,defaultKeys,defaults,keySetOf,keySets,keys,layouts,legButtons,moveKey,padActions,padOf} from '../../web/controls'
import type {Saddle} from '../../web/ride/body'
let now=1000
const pad={id:'Xbox',index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[pad]},configurable:true})
Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true})
const own:Saddle={help:{eye:0,takeOff:false,balance:false,seat:false},target:3,air:false,country:false,own:true}
const told:string[]=[],hands=(cfg={})=>{told.length=0;pad.buttons.forEach(b=>{b.pressed=false;b.value=0});pad.axes.fill(0);const i=new Input({...defaults,...cfg},a=>{told.push(a)},()=>{});i.device='pad';i.saddle=()=>own;return i}
const down=(b:number,on=true)=>{pad.buttons[b]={pressed:on,value:Number(on)}},poll=(i:Input,ride=true)=>{now+=16;i.poll(ride,.016)}
const held=(i:Input,ms=300)=>{let c=i.read(0,now);for(let t=0;t<ms;t+=8)c=i.read(0,now+=8);return c}
// No key does two things, and what a ride needs lies on one side.
for(const set of keySets){const all=set.keys();assert.deepEqual(Object.keys(all).sort(),Object.keys(keys).sort());assert.equal(new Set(Object.values(all)).size,Object.keys(all).length,set.name)}
const right=keySets[1]!.keys(),far='QWERTASDFGZXCVB'
for(const [k,v] of Object.entries(right))assert.ok(!far.includes(v.replace('Key',''))||!v.startsWith('Key'),`${k} lies under the other hand: ${v}`)
const cfg={...defaults,bindings:defaultKeys()};assert.equal(keySetOf(cfg),0);cfg.bindings=right;assert.equal(keySetOf(cfg),1);moveKey(cfg,'jump','KeyG');assert.equal(keySetOf(cfg),-1)
{// On either half: the stick, both reins and both legs, with nothing from the other half.
 for(const [layout,stick,reins,legs,half] of [[3,0,6,4,[4,6,8,10,12,13,14,15]],[4,2,7,5,[0,1,2,3,5,7,9,11]]] as const){
  const i=hands({layout}),p=padOf({layout});poll(i);pad.axes[stick]=1;down(reins);down(legs);poll(i);const c=held(i,150)
  assert.ok(c[0]!>.5&&c[3]!>.3&&Math.abs(c[2]!)<.01&&c[8]!>.5&&c[9]!>.5,layouts[layout]!.name+' '+c)
  for(const k of ['jump','latL','latR','short','long','halt','lead','pause','cam'])assert.ok((half as readonly number[]).includes(p[k]!),`${layouts[layout]!.name}: ${k} on ${p[k]}`)
  assert.equal(new Set(padActions.map(k=>p[k])).size,padActions.length-1,'Only the two reins share a button');assert.deepEqual(legButtons({layout},'collect'),[reins]);assert.deepEqual(legButtons({layout},'jump'),[legs])
 }
}
{// The pages too: with the left half LT says yes and LB goes back, with the right half its stick moves.
 const i=hands({layout:3});poll(i,false);down(6);poll(i,false);down(6,false);down(4);poll(i,false);assert.deepEqual(told,['enter','back'])
 const j=hands({layout:4});poll(j,false);pad.axes[3]=1;poll(j,false);pad.axes[3]=0;down(0);poll(j,false);assert.deepEqual(told,['go-down','enter'])
 const k=hands();poll(k,false);down(4);poll(k,false);assert.deepEqual(told,['tab-prev'])
}
{// Held, a direction goes on. But a page that hangs for half a second while it is down still moves one line.
 const i=hands();poll(i,false);down(13);poll(i,false);now+=500;i.poll(false,.5);down(13,false);poll(i,false);assert.deepEqual(told,['go-down'])
 const j=hands();poll(j,false);down(13);for(let k=0;k<40;k++)poll(j,false);assert.ok(told.length>=3&&told.length<=5,'Held for 0.64 s: '+told.length)
}
{// Tapping: a leg is a whole one, whether the key was only touched or not let go, and a rein stays until the next tap.
 const strength=(ms:number)=>{const i=hands({hold:true});i.device='keys';held(i,50);const at=now;i.press('jump',true,false,at);let up=false,n=0,most=0
  for(let t=0;t<900;t+=8){now=at+t;if(!up&&t>=ms){up=true;i.press('jump',false,false,now)}const c=i.read(0,now);if(c[8]!>0){n++;most=Math.max(most,c[8]!)}}return [n,most]}
 assert.deepEqual(strength(20),strength(700));assert.equal(strength(20)[1],1)
 const i=hands({hold:true});i.device='keys';held(i,50);i.press('collect',true,false,now);i.press('collect',false,false,now+20);assert.ok(held(i,600)[3]!>.8);i.press('collect',true,false,now);assert.ok(held(i,300)[3]!<.05)
}
{// The stick pressed down offers to follow the line, and does not do it by itself: it goes down by mistake too. The key does.
 const i=hands();poll(i);down(10);poll(i);assert.deepEqual(told,['line-pad']);down(10,false);poll(i);told.length=0;i.device='keys';i.press('line',true);assert.deepEqual(told,['line'])
}
console.log('One hand is enough, and so is a tap')
