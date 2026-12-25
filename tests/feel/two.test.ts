// Two people at one computer, each with a controller, or one with the keys: whoever rides has
// the reins, and the one who waits cannot reach in.
import assert from 'node:assert/strict'
import {Input,defaults} from '../../web/controls'
import {input as barn} from '../../web/yard/barn/input'
import type {Saddle} from '../../web/ride/body'
type Pad={id:string,index:number,connected:boolean,axes:number[],buttons:{pressed:boolean,value:number}[]}
const pad=(index:number,id:string):Pad=>({id,index,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))})
let pads:Pad[]=[],now=1000
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>pads},configurable:true})
Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true})
const own:Saddle={help:{eye:0,takeOff:false,balance:false,seat:false},target:3,air:false,country:false,own:true}
const told:string[]=[],hands=(shared=false)=>{told.length=0;const i=new Input({...defaults},a=>{told.push(a)},()=>{});i.device='keys';i.saddle=()=>own;i.shared=()=>shared;return i}
const down=(p:Pad,b:number,on=true)=>{p.buttons[b]={pressed:on,value:Number(on)}}
const poll=(i:Input,ride=true)=>{now+=16;i.poll(ride,.016)},turn=(i:Input)=>i.read(0,now)[0]!
{// On the pages each of the two controllers works, and the pictures are those of the one in use.
 const [a,b]=pads=[pad(0,'Xbox'),pad(1,'DualSense')],i=hands();poll(i,false)
 down(b!,0);poll(i,false);assert.deepEqual([told,i.index,i.pad],[['enter'],1,'DualSense']);down(b!,0,false);poll(i,false)
 down(a!,1);poll(i,false);assert.deepEqual([told,i.index],[['enter','back'],0])
}
{// The next rider takes his own, with the press that asks for the canter, and nobody pulls it from him.
 const [a,b]=pads=[pad(0,'Xbox'),pad(1,'DualSense')],i=hands(true);poll(i,false);down(a!,0);poll(i,false);i.fresh();poll(i);down(a!,0,false);poll(i)
 down(b!,0);poll(i);assert.equal(i.index,1);assert.ok(i.held.has('jump'),'The press that takes over counts');down(b!,0,false);b!.axes[0]=1;poll(i);assert.ok(turn(i)>.5)
 a!.axes[0]=-1;down(a!,0);poll(i);assert.equal(i.index,1);assert.ok(turn(i)>.5&&!i.held.has('jump'),'The one who waits plays with his buttons')
 i.press('left',true);assert.ok(!i.held.has('left'),'and with the keys');i.press('pause',true);assert.ok(told.includes('pause'),'but he can stop the clock');i.press('pause',false)
 // His controller is gone: the clock stops, and the other one does not ride on in his place.
 told.length=0;pads=[a!];poll(i);assert.deepEqual(told,['lost'])
}
{// Over a long line his hands rest, and the other one presses. The next aid of the rider brings the reins back.
 const [a,b]=pads=[pad(0,'Xbox'),pad(1,'DualSense')],i=hands(true);i.fresh();a!.axes[0]=1;for(let n=0;n<60;n++)poll(i);a!.axes[0]=0;now+=5000
 down(b!,0);poll(i);assert.equal(i.index,1);down(b!,0,false);poll(i);down(a!,0);poll(i);assert.equal(i.index,0);assert.ok(i.held.has('jump'))
}
{// He rides with the keys. The other controller neither steers nor buzzes, and may go to sleep.
 const [a]=pads=[pad(0,'Xbox')],i=hands(true);poll(i);i.press('right',true,false,now);now+=300
 a!.axes[0]=-1;down(a!,0);poll(i);assert.equal(i.device,'keys');assert.equal(i.motor,-1);assert.ok(turn(i)>.5&&!i.held.has('jump'))
 pads=[];poll(i);assert.deepEqual(told,[]);assert.ok(i.held.has('right'))
}
{// Alone he changes from the keys to the controller in the middle of a ride, as ever.
 const [a]=pads=[pad(0,'Xbox')],i=hands();poll(i);i.press('right',true,false,now);i.press('right',false,false,now+9);down(a!,0);poll(i);assert.equal(i.device,'pad');assert.equal(i.motor,0);assert.ok(i.held.has('jump'))
}
{// In the barn the hand follows whichever of the two is moved.
 const [a,b]=pads=[pad(0,'Xbox'),pad(1,'DualSense')],none={addEventListener(){},style:{touchAction:''}},i=barn(none as never);b!.axes[0]=1;i.step(.1);assert.ok(i.hand.x>.1&&i.by==='pad')
 b!.axes[0]=0;i.step(.1);const x=i.hand.x;a!.axes[0]=-1;i.step(.1);assert.ok(i.hand.x<x)
}
console.log('Whoever rides has the reins')
