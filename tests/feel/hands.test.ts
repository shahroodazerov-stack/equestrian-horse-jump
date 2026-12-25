// From the finger to the horse: every press counts at its own time and for as long as it
// lasted, also when a picture took long, and a key is not only on and off.
import assert from 'node:assert/strict'
import {Input,defaults} from '../../web/controls'
import {Heading,apart} from '../../web/ride/stick'
import type {Saddle} from '../../web/ride/body'
let pad:unknown=null
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[pad]},configurable:true})
let done=0;const check=(name:string,f:()=>void)=>{f();done++;console.log('ok',name)}
const own:Saddle={help:{eye:0,takeOff:false,balance:false,seat:false},target:3,air:false,country:false,own:true}
const hands=()=>{const i=new Input({...defaults},()=>{},()=>{});i.saddle=()=>own;return i}
// The steps from a to b, in milliseconds, as the ride asks for them.
const step=1000/120,steps=(i:Input,a:number,b:number)=>Array.from({length:Math.round((b-a)/step)},(_,k):number[]=>i.read(0,a+k*step))
const pressed=(all:number[][])=>all.filter(c=>(c[8]??0)>0).length
check('a tap between two steps is felt',()=>{
 const i=hands();steps(i,0,100);i.press('jump',true,false,101);i.press('jump',false,false,103)
 const all=steps(i,100+step,300);assert.equal(pressed(all),1);assert.ok(all[0]![8]!>0&&all[0]![9]!>0)
})
check('a slow picture changes neither the time nor the length of an aid',()=>{
 const smooth=hands(),slow=hands();steps(smooth,0,100);steps(slow,0,100)
 const a=[...steps(smooth,100,150)];smooth.press('jump',true,false,150);a.push(...steps(smooth,150,230));smooth.press('jump',false,false,230);a.push(...steps(smooth,230,300))
 // The page hears of both at once, after a picture of a fifth of a second.
 slow.press('jump',true,false,150);slow.press('jump',false,false,230);const b=steps(slow,100,300)
 assert.equal(a.length,b.length);assert.ok(Math.abs(pressed(a)-pressed(b))<=1&&pressed(b)>=9,`${pressed(a)} ${pressed(b)}`)
 const first=(q:number[][])=>q.findIndex(c=>c[8]!>0);assert.ok(Math.abs(first(a)-first(b))<=1)
})
check('a button of a controller counts from when it went down, however long the picture took',()=>{
 const real=performance.now,first=(says:boolean,late:number)=>{
  let now=0;performance.now=()=>now
  const p={id:'x',index:0,connected:true,axes:[0,0,0,0],timestamp:0,buttons:Array.from({length:17},()=>({pressed:false,value:0}))};pad=p
  const i=hands();i.device='pad';const legs=[...steps(i,0,100)];now=100;i.poll(true,0)
  // Down after 105 ms, and the page looks again after a picture of `late`.
  p.buttons[0]={pressed:true,value:1};if(says)p.timestamp=105;now=100+late;i.poll(true,0);legs.push(...steps(i,100,100+late+50))
  pad=null;return legs.findIndex(c=>(c[8]??0)>0)*step
 }
 try{
  for(const late of [16,50,100])assert.ok(Math.abs(first(true,late)-105)<=step+1,`${late} ms: ${first(true,late)}`)
  assert.ok(first(false,100)<160,'Without its word it is halfway')
 }finally{performance.now=real}
})
check('two quick taps are two',()=>{
 const i=hands();steps(i,0,100);for(const [on,t] of [[true,101],[false,102],[true,104],[false,105]] as const)i.press('latL',on,false,t)
 const legs=steps(i,100+step,300).map(c=>c[8]!>0),begins=legs.filter((on,k)=>on&&!legs[k-1]).length;assert.equal(begins,2)
})
check('what was tapped in a pause stays there, what is held goes on',()=>{
 const i=hands();steps(i,0,100);i.press('jump',true,false,400);i.press('jump',false,false,450);i.press('collect',true,false,500)
 const all=steps(i,3000,3100);assert.equal(pressed(all),0);assert.ok(all.at(-1)![3]!>.2)
})
check('the turn begins small, grows to all of it and softens when it is let go',()=>{
 const i=hands();steps(i,0,100);i.press('right',true,false,100);const on=steps(i,100,700).map(c=>c[0]!);i.press('right',false,false,700);const off=steps(i,700,1100).map(c=>c[0]!)
 assert.ok(on[0]!>0&&on[0]!<.5,'the first step '+on[0]);assert.equal(on.at(-1),1);assert.ok(on.every((v,k)=>!k||v>=on[k-1]!))
 assert.ok(off[0]!>.5&&off.at(-1)===0&&off.every((v,k)=>!k||v<=off[k-1]!))
 const j=hands();steps(j,0,100);j.press('right',true,false,100);const tap=steps(j,100,150);j.press('right',false,false,150);assert.ok(Math.max(...tap.map(c=>c[0]!))<.65,'A tap is a part of it')
})
check('a rein that is let go is given back within a fifth of a second',()=>{
 const i=hands();steps(i,0,100);i.press('collect',true,false,100);const on=steps(i,100,800);i.press('collect',false,false,800);const off=steps(i,800,1000)
 assert.ok(on.at(-1)![3]!>.9&&off.at(-1)![3]===0)
})
check('a thumb pushed to the side does not lean, and both together still do both',()=>{
 assert.equal(apart(1,.25)[1],0);assert.equal(apart(.2,1)[0],0);assert.equal(apart(1,0)[0],1)
 const [x,y]=apart(.7,-.7);assert.ok(x>.6&&y<-.6);assert.deepEqual(apart(0,0),[0,0])
})
check('a controller is read in the step, and a light trigger is a light rein',()=>{
 const buttons=Array.from({length:17},()=>({pressed:false,value:0}));pad={id:'Fixture',index:0,connected:true,buttons,axes:[0,0,0,0]}
 const i=hands();const at=(v:number)=>{buttons[6]!.value=v;i.poll(true,0);return i.read(0,performance.now())}
 const light=at(.3),firm=at(.9);const left=(c:number[])=>c[3]!-c[2]!/2
 assert.ok(left(light)>.15&&left(light)<.4&&left(firm)>.85,`${left(light)} ${left(firm)}`)
})
check('the horse hears where the thumb is going, and a still thumb is what it is',()=>{
 const way=(f:(t:number)=>number,ms:number)=>{const h=new Heading();return Array.from({length:Math.round(ms/step)},(_,k)=>h.at(f(k*step)))}
 const over=way(t=>Math.max(-.8,Math.min(.8,.8-(t-100)*.016)),500),first=over.findIndex(v=>v<-.4)*step
 assert.ok(first>100&&first<175,`the other side after ${first} ms, and the thumb is there after 175`)
 assert.ok(Math.abs(over.at(-1)!+.8)<.01);assert.ok(over.every(v=>Math.abs(v)<=1))
 const lets=way(t=>Math.max(0,.8-Math.max(0,t-100)*.01),400);assert.ok(lets.every(v=>v>=0),'who lets go is not turned the other way')
 const rest=way(t=>.5+.008*Math.sin(t),600).slice(20);assert.ok(rest.every(v=>Math.abs(v-.5)<.03),'a thumb that trembles is a still one')
})
console.log(done+' checks from the finger to the horse passed')
