// What each of the two has in hand. On the keyboard one rides with W, A, S and D and the other
// with the arrows: up is the leg, down pulls, and the sides steer. On a controller it is as in
// every ride. Whoever presses first has the first free side.
import type {Lane} from '../../content/parallel'
import {Input,defaultKeys,type Settings} from '../controls'
import {aid} from '../glyph'
import type {Racer} from './rules'
export type Device='letters'|'arrows'|number
const codes={letters:{jump:'KeyW',collect:'KeyS',left:'KeyA',right:'KeyD'},arrows:{jump:'ArrowUp',collect:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'}}
type Aid=keyof typeof codes.letters
const isLetters=(c:string)=>Object.values(codes.letters).includes(c)
export const deviceOf=(code:string):Device|undefined=>isLetters(code)?'letters':Object.values(codes.arrows).includes(code)?'arrows':undefined
export const legOf=(d:Device)=>d==='letters'||d==='arrows'?codes[d].jump:''
// The letters lie on the left of a keyboard and the arrows on the right, so that nobody reaches
// across. A controller takes the side that is free.
export function seatFor(d:Device,taken:readonly(Device|undefined)[]):Lane|undefined{
 if(taken.includes(d))return
 const own=d==='arrows'?1:0
 return taken[own]===undefined?own:taken[own?0:1]===undefined?(own?0:1):undefined
}
export class Hands{
 readonly input:Input
 // The leg went down since somebody last asked. What is held from before is no new press.
 private legs=0;private sides=0
 constructor(readonly device:Device,cfg:Settings,rider:()=>Racer|undefined,call:(a:'pause'|'lost')=>void){
  const keys=typeof device==='string'
  // The horse is asked with the leg alone, so what is set for tapping and for the marks is not needed here.
  const own:Settings={...cfg,hold:false,bindings:{...defaultKeys(),...keys?codes[device]:{}}}
  this.input=new Input(own,a=>{if(a==='pause'||a==='lost')call(a)},()=>{})
  this.input.device=keys?'keys':'pad';this.input.only=keys?-1:device
  this.input.ups=()=>1
  this.input.halted=()=>{const s=rider()?.run.s;return !!s&&s[4]<.3}
  this.input.saddle=()=>{const q=rider();return q&&{help:q.helps,test:false,target:q.run.s[5],air:q.run.s[19]>=0,country:false,own:true,power:true}}
  this.stopped=()=>{const s=rider()?.run.s;return !!s&&s[28]>0&&s[4]<.3}
 }
 private stopped
 key(code:string,on:boolean,at:number){
  if(typeof this.device!=='string')return
  const k=(Object.keys(codes[this.device]) as Aid[]).find(k=>codes[this.device as 'letters'][k]===code);if(!k)return
  if(on){if(k==='jump')this.legs++;else if(k==='left')this.sides=-1;else if(k==='right')this.sides=1}
  // In front of a fence that stopped him the same key takes him back.
  if(k==='collect'){if(on)this.input.press(this.stopped()?'back':'collect',true,true,at);else for(const q of ['back','collect'])this.input.press(q,false,true,at)}
  else this.input.press(k,on,true,at)
 }
 private down=false;private leant=0
 poll(dt:number){
  if(typeof this.device!=='number')return
  this.input.poll(true,dt)
  // Any of the four buttons under the thumb says yes. The stick or the cross chooses.
  const pad=navigator.getGamepads?.()[this.device];if(!pad)return
  const on=pad.buttons.slice(0,4).some(b=>b.pressed);if(on&&!this.down)this.legs++;this.down=on
  const x=pad.buttons[14]?.pressed?-1:pad.buttons[15]?.pressed?1:Math.abs(pad.axes[0]||0)>.6?Math.sign(pad.axes[0]):0
  if(x&&x!==this.leant)this.sides=x;this.leant=x
 }
 // Whether he has pressed since the last time, once for each press.
 get yes(){const n=this.legs;this.legs=0;return n>0}
 get side(){const n=this.sides;this.sides=0;return n}
 forget(){this.legs=this.sides=0}
 // The mark of a key or a button, as it is printed on what he holds.
 mark(k:Aid|'back'){return aid(this.input,k==='back'&&this.input.device==='keys'?'collect':k,true,true)}
 get motor(){return typeof this.device==='number'?this.device:-1}
}
// A controller that is pressed on now and was not before.
export class Watch{
 private was=new Map<number,boolean>()
 look():number[]{
  const out:number[]=[]
  for(const g of navigator.getGamepads?.()??[]){
   if(!g?.connected)continue
   const on=g.buttons.slice(0,4).some(b=>b.pressed)||!!g.buttons[9]?.pressed,had=this.was.get(g.index)
   if(on&&had===false)out.push(g.index);this.was.set(g.index,on)
  }
  return out
 }
}
