// One hand on the screen, whether it comes from a mouse, a finger or a stick.
import {clip} from '../../mesh'

export type Hand={x:number,y:number,down:boolean,on:boolean}      // -1 to 1 across and up
export type Input={hand:Hand,step:(dt:number)=>void,dispose:()=>void}
export function input(canvas:HTMLElement):Input{
 const hand:Hand={x:0,y:0,down:false,on:false},ends=new AbortController(),o={signal:ends.signal},was=canvas.style.touchAction
 // Otherwise the browser takes a stroke for a swipe through the page.
 canvas.style.touchAction='none'
 const move=(e:PointerEvent)=>{const b=canvas.getBoundingClientRect();hand.x=clip((e.clientX-b.left)/b.width*2-1,-1,1);hand.y=clip(1-(e.clientY-b.top)/b.height*2,-1,1);hand.on=true}
 canvas.addEventListener('pointerdown',e=>{move(e);hand.down=true;canvas.setPointerCapture(e.pointerId)},o)
 canvas.addEventListener('pointermove',move,o)
 for(const k of ['pointerup','pointercancel','lostpointercapture'] as const)canvas.addEventListener(k,()=>{hand.down=false},o)
 let pad=false
 return {hand,
  // The left stick moves the hand over the horse, the right trigger presses.
  step(dt){
   const g=navigator.getGamepads?.().find(q=>q?.connected);if(!g)return
   const dead=(v:number)=>Math.abs(v)<.16?0:(v-Math.sign(v)*.16)/.84,x=dead(g.axes[0]??0),y=dead(g.axes[1]??0),press=(g.buttons[7]?.value??0)>.25||!!g.buttons[0]?.pressed
   if(x||y||press)pad=hand.on=true
   if(!pad)return
   hand.x=clip(hand.x+x*Math.abs(x)*1.7*dt,-1,1);hand.y=clip(hand.y-y*Math.abs(y)*1.7*dt,-1,1)
   if(press||hand.down&&!press)hand.down=press
   if(!x&&!y&&!press)pad=false
  },
  dispose(){ends.abort();canvas.style.touchAction=was}
 }
}
// One picture in steps of a sixtieth, with the hand on its way between them. A
// slow machine would otherwise brush with half as many strokes.
export function ticking(){
 const was:Hand={x:0,y:0,down:false,on:false},at:Hand={...was}
 return (dt:number,hand:Hand,tick:(dt:number,hand:Hand)=>void)=>{
  const all=Math.min(dt,.1),jump=!was.on||hand.down&&!was.down,x=jump?hand.x:was.x,y=jump?hand.y:was.y;at.down=hand.down;at.on=hand.on
  for(let left=all;left>1e-5;left-=1/60){const d=Math.min(left,1/60),u=(all-left+d)/all;at.x=x+(hand.x-x)*u;at.y=y+(hand.y-y)*u;tick(d,at)}
  Object.assign(was,hand)
 }
}
