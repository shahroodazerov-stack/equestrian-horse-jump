// One hand on the screen, whether it comes from a mouse, a finger or a stick.
import {clip} from '../../mesh'

export type Hand={x:number,y:number,down:boolean,on:boolean}      // -1 to 1 across and up
// `by` is what moved it last.
export type Input={readonly steering:boolean,hand:Hand,by:'mouse'|'touch'|'keys'|'pad',step:(dt:number)=>void,dispose:()=>void}
const arrows:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,1],KeyS:[0,-1]}
// With `keys` the arrows move the hand and the space bar presses, and nothing
// else on the page hears of it. As a question, the arrows are the hand's only
// while the answer is yes, and otherwise go from button to button.
export function input(canvas:HTMLElement,keys:boolean|(()=>boolean)=false):Input{
 const hand:Hand={x:0,y:0,down:false,on:false},ends=new AbortController(),o={signal:ends.signal},was=canvas.style.touchAction
 // Otherwise the browser takes a stroke for a swipe through the page.
 canvas.style.touchAction='none'
 const move=(e:PointerEvent)=>{const b=canvas.getBoundingClientRect();hand.x=clip((e.clientX-b.left)/b.width*2-1,-1,1);hand.y=clip(1-(e.clientY-b.top)/b.height*2,-1,1);hand.on=true}
 canvas.addEventListener('pointerdown',e=>{self.by=e.pointerType==='touch'?'touch':'mouse';move(e);hand.down=true;canvas.setPointerCapture(e.pointerId)},o)
 canvas.addEventListener('pointermove',move,o)
 for(const k of ['pointerup','pointercancel','lostpointercapture'] as const)canvas.addEventListener(k,()=>{hand.down=false},o)
 const held=new Set<string>();let pad=false,pace=0
 if(keys){
  const key=(e:KeyboardEvent)=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return
   const space=e.code==='Space',on=e.type==='keydown'
   if(!arrows[e.code]&&!space)return
   if(arrows[e.code]&&typeof keys==='function'&&!keys()&&!held.size)return
   // A button that has the cursor is pressed with Enter, never with the arrows.
   e.preventDefault();e.stopImmediatePropagation();self.by='keys';hand.on=true
   if(space)hand.down=on;else if(on)held.add(e.code);else held.delete(e.code)
  }
  addEventListener('keydown',key,{...o,capture:true});addEventListener('keyup',key,{...o,capture:true});addEventListener('blur',()=>{held.clear();hand.down=false},o)
 }
 const self:Input={hand,by:'mouse',get steering(){return held.size>0},
  // The left stick moves the hand over the horse, the right trigger presses.
  step(dt){
   if(held.size){
    // It sets off slowly and gets going, so that one tap is a small move.
    pace=Math.min(1,pace+dt*2.6);let x=0,y=0;for(const k of held){x+=arrows[k][0];y+=arrows[k][1]}
    hand.x=clip(hand.x+x*(.25+pace)*dt,-1,1);hand.y=clip(hand.y+y*(.25+pace)*dt,-1,1)
   }else pace=0
   // Of several controllers the one that is in use.
   const all=[...navigator.getGamepads?.()??[]].filter(q=>q?.connected),g=all.find(q=>Math.hypot(q!.axes[0]??0,q!.axes[1]??0)>.2||(q!.buttons[7]?.value??0)>.25||q!.buttons[0]?.pressed)??all[0];if(!g)return
   const dead=(v:number)=>Math.abs(v)<.16?0:(v-Math.sign(v)*.16)/.84,x=dead(g.axes[0]??0),y=dead(g.axes[1]??0),press=(g.buttons[7]?.value??0)>.25||!!g.buttons[0]?.pressed
   if(x||y||press){pad=hand.on=true;self.by='pad'}
   if(!pad)return
   hand.x=clip(hand.x+x*Math.abs(x)*1.7*dt,-1,1);hand.y=clip(hand.y-y*Math.abs(y)*1.7*dt,-1,1)
   if(press||hand.down&&!press)hand.down=press
   if(!x&&!y&&!press)pad=false
  },
  dispose(){ends.abort();canvas.style.touchAction=was}
 }
 return self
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
