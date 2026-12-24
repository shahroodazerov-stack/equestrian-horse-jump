import {tr} from '../content/text'
import {Controls,empty} from './sim'
import {clip} from './mesh'
import {Body,goes,noPad,type Saddle} from './ride/body'
// The names are those of the jumping saddle. What a key does in a dressage test
// stands in `tested`.
export const keys={
 up:['KeyW',tr`Canter, weight forward`],down:['KeyS',tr`Slower gait, weight back`],left:['KeyA',tr`Turn left`],right:['KeyD',tr`Turn right`],jump:['Space',tr`Leg`],collect:['ShiftLeft',tr`Both reins`],short:['KeyQ',tr`Left rein`],long:['KeyE',tr`Right rein`],lead:['KeyX',tr`Change lead`],halt:['KeyH',tr`Halt`],back:['KeyB',tr`Step back from a halt`],latL:['KeyZ',tr`Left leg`],latR:['KeyV',tr`Right leg`],reinIn:['Digit1',tr`Shorter reins`],reinOut:['Digit2',tr`Longer reins`],seatUp:['Digit3',tr`Lighter seat`],seatIn:['Digit4',tr`Deeper seat`],cam:['KeyC',tr`Change camera`],retry:['KeyR',tr`Restart`],pause:['Escape',tr`Pause`],hud:['KeyU',tr`Hide graphics`],line:['KeyL',tr`Follow the line for me`],map:['KeyM',tr`Course guide`]
}
export const tested:Record<string,string>={up:tr`More pace`,down:tr`Less pace`,jump:tr`Salute`,collect:tr`Collect`,short:tr`Shorten the stride`,long:tr`Lengthen the stride`,latL:tr`Leg-yield left`,latR:tr`Leg-yield right`}
export type Settings={bindings:Record<string,string>,help:number,quality:number,render:number,fps:number,blur:number,depth:boolean,shake:number,hud:number,hudSize:number,captions:boolean,commentary:boolean,contrast:boolean,text:number,reduced:boolean,hold:boolean,master:number,fx:number,horseMix:number,groundMix:number,spaceMix:number,bellMix:number,cueMix:number,voiceMix:number,quiet:boolean,rumble:number,layout:number,curve:number,beeps:boolean,offsetMs:number,music:number,mute:boolean,map:boolean,showStrap:boolean,showNext:boolean,showGap:boolean,showNumber:boolean,showMap:number,showWord:boolean,cues:boolean,dist:number,fov:number,sensitivity:number,deadzone:number,invert:boolean,aids?:import('./interface/aids').Aids}
export const defaultKeys=()=>Object.fromEntries(Object.entries(keys).map(([a,v])=>[a,v[0]]))
export const defaults:Settings={bindings:defaultKeys(),help:1,quality:0,render:1,fps:0,blur:1,depth:true,shake:.6,hud:0,hudSize:1,captions:false,commentary:true,contrast:false,text:1,reduced:false,hold:false,master:1,fx:.8,horseMix:1,groundMix:1,spaceMix:1,bellMix:1,cueMix:1,voiceMix:.9,quiet:false,rumble:.7,layout:0,curve:.5,beeps:false,offsetMs:0,music:.32,mute:false,map:true,showStrap:true,showNext:true,showGap:true,showNumber:true,showMap:1,showWord:true,cues:true,dist:6.1,fov:47,sensitivity:1,deadzone:.12,invert:false}
const named:Record<string,string>={ShiftLeft:tr`Shift`,ShiftRight:'R Shift',ControlLeft:tr`Ctrl`,AltLeft:tr`Alt`,Escape:tr`Esc`,ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',Backspace:'⌫',Enter:'Enter',Tab:tr`Tab`}
export const keyname=(code:string)=>named[code]??code.replace(/^(Key|Digit)/,'').replace('Numpad','Num ')
// The arrow keys always steer, whatever the letters are set to.
const spare:Record<string,string>={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}

// Buttons by their number in the standard layout. "go" and "steady" are
// read as triggers: a light squeeze gives a light aid.
type Layout={name:string,buttons:Record<number,string>,go:number,steady:number,steer:number,look:number}
const common={3:'cam',8:'retry',9:'pause',11:'centre',12:'up',13:'down',14:'latL',15:'latR'}
export const layouts:Layout[]=[
 {name:tr`Standard`,buttons:{...common,0:'jump',1:'stop',2:'lead',4:'short',5:'long'},go:7,steady:6,steer:0,look:2},
 {name:tr`Legs on the triggers`,buttons:{...common,7:'jump',1:'stop',2:'lead',4:'short',5:'long',0:'up'},go:-1,steady:6,steer:0,look:2},
 {name:tr`Left-handed`,buttons:{...common,0:'jump',1:'stop',2:'lead',4:'long',5:'short'},go:6,steady:7,steer:2,look:0}
]
// Which button of a layout gives an aid, for the prompts.
export function buttonFor(layout:number,aid:string){
 const l=layouts[layout]??layouts[0]
 if(aid==='up'&&l.go>=0)return l.go
 if(aid==='collect')return l.steady
 if(aid==='halt'||aid==='back')aid='stop'
 return Number(Object.entries(l.buttons).find(([,v])=>v===aid)?.[0]??-1)
}
// And from version 25 on: a rein on each trigger and the leg under the thumb, or
// the other way round.
export function aidButtons(layout:number,aid:string):number[]{
 const swap=(layouts[layout]??layouts[0]).go<0
 return aid==='collect'?swap?[4,5]:[6,7]:aid==='short'?[swap?4:6]:aid==='long'?[swap?5:7]:aid==='jump'?swap?[6,7]:[0]:aid==='halt'||aid==='back'?[1]:[buttonFor(layout,aid)]
}
// From version 26 on each leg has a button of its own, and the cross sets the reins and
// the seat: up and down, right and left.
export const settle:Record<number,string>={12:'reinIn',13:'reinOut',15:'seatUp',14:'seatIn'}
export function legButtons(layout:number,aid:string):number[]{
 const swap=(layouts[layout]??layouts[0]).go<0,set=Object.entries(settle).find(([,v])=>v===aid)
 return set?[Number(set[0])]:aid==='latL'?[swap?6:4]:aid==='latR'?[swap?7:5]:aidButtons(layout,aid)
}
export type Device='keys'|'pad'|'touch'
const directions:[number,number,string][]=[[12,-1,'go-up'],[13,1,'go-down'],[14,-1,'go-left'],[15,1,'go-right']]
// What a notch of the reins or of the seat is in the actions of a ride.
const notches:Record<string,number>={reinIn:256,reinOut:512,seatUp:1024,seatIn:2048}
export class Input{
 held=new Map<string,number>();steps:number[]=[];queue=0;analog=0;pressure=0;triggers=0;pull=0;pad='';prev:boolean[]=[];capture='';index=-1
 device:Device=globalThis.matchMedia?.('(pointer:coarse)').matches?'touch':'keys'
 private repeat=0;private heading='';private pulled=false;private backing=false
 private body=new Body();private pad25=noPad();private lean=0
 constructor(public cfg:Settings,public action:(a:string)=>void,public steerCam:(x:number,y:number)=>void){}
 ups=()=>1 // Gait steps for one press of the key.
 halted=()=>false
 reverses=()=>false // Holding the lower gait at a halt steps back, as after a refusal.
 changed=()=>{} // The player took up another device.
 // Who rides with the aids of a rider, and where the horse is with them (from 25 on).
 saddle=():Saddle|undefined=>undefined
 use(d:Device){if(d!==this.device){this.device=d;this.changed()}}
 clear(){this.steps.length=0;this.queue=0;this.held.clear();this.analog=this.pressure=this.triggers=0;this.pad25=noPad();this.lean=0}
 find(key:string){return Object.keys(this.cfg.bindings).find(k=>this.cfg.bindings[k]===key)??spare[key]}
 press(k:string,on:boolean,force=false){
  if(k==='stop'){
   // One button brings the horse back to a halt and then steps him back.
   if(!on){this.held.delete('back');return}
   k=this.halted()?'back':'halt'
  }
  const toggle=this.cfg.hold&&['short','long','collect','latL','latR','back'].includes(k)&&!force
  if(!on){if(!toggle)this.held.delete(k);return}
  if(toggle&&this.held.has(k)){this.held.delete(k);return}
  this.held.set(k,performance.now())
  const at=this.saddle()
  if(at?.own&&k in notches){this.queue|=notches[k];return}
  if(at&&['up','down','jump'].includes(k)){
   this.steps.push(...goes(k==='jump'?'leg':k as 'up'|'down',at,this.ups(),this.held.has('up')||this.pad25.y>.5))
   // Before the judge the same key salutes, once he stands.
   if(k==='jump'&&(!at.own||at.help.takeOff||at.test))this.queue|=8
   return
  }
  const code=({up:1,down:2,halt:4,jump:8,lead:16,collect:32} as Record<string,number>)[k]||0
  if(code===1)for(let i=this.ups();i>0;i--)this.steps.push(1)
  else if(code===2||code===4)this.steps.push(code)
  else if(code)this.queue|=code
  if(['cam','pause','retry','hud','line','map','centre'].includes(k))this.action(k)
 }
 // A tap on a key is a touch on the rein. The turn grows while it is held.
 private rein(k:string,now:number){
  const from=this.held.get(k)
  return from===undefined?0:.45+.55*clip((now-from)/190)
 }
 read(spec:number):Controls{
  const now=performance.now()
  this.backing=this.held.has('down')&&(this.backing||this.halted()&&this.reverses()&&now-this.held.get('down')!>420)
  const h=(k:string)=>this.held.has(k)?1:0,at=this.saddle()
  if(at){
   const steer=Math.round(clip((this.rein('right',now)-this.rein('left',now)+this.pad25.x)*this.cfg.sensitivity,-1,1)*64)/64
   const c=this.body.read(at,k=>this.held.has(k)?now-this.held.get(k)!:undefined,steer,this.pad25)
   c[5]|=(this.steps.shift()||0)|this.queue|(h('back')||this.backing?64:0);this.queue=0;c[6]=this.cfg.help
   return c
  }
  const c=empty(),long=(k:string)=>h(k)&&now-this.held.get(k)!>320?1:0
  // Steps of a 64th keep a recorded round small and lose nothing by hand.
  c[0]=Math.round(clip((this.rein('right',now)-this.rein('left',now)+this.analog)*this.cfg.sensitivity,-1,1)*64)/64
  c[1]=.68*(long('up')-long('down'))+this.triggers;c[2]=h('long')-h('short')
  c[3]=Math.max(h('collect'),this.pressure);c[4]=h('latR')-h('latL')
  c[5]=(this.steps.shift()||0)|this.queue|(h('back')||this.backing?64:0);this.queue=0
  c[6]=this.cfg.help;c[7]=(spec===4||Math.abs(spec)===5)?spec:h('jump')&&spec>0&&spec<=3?spec:0
  return c
 }
 // Past the dead zone the stick starts from nothing. The curve gives fine
 // turns near the middle and still reaches full bend at the rim.
 stick(x:number,y:number){
  const r=Math.hypot(x,y),d=this.cfg.deadzone
  if(r<=d)return [0,0]
  const push=clip((r-d)/(.96-d)),bend=push**(1+this.cfg.curve*1.4)
  return [x/r*bend,y/r*bend]
 }
 poll(ride:boolean,dt:number){
  const pad=navigator.getGamepads?.()?.find(g=>g?.connected)
  if(!pad){if(this.pad){this.pad='';this.index=-1;this.clear();this.prev=[];this.use('keys');if(ride)this.action('lost')}return}
  this.pad=pad.id;this.index=pad.index
  const v=pad.buttons.map(b=>b.pressed)
  if(v.some((on,i)=>on&&!this.prev[i])||Math.hypot(pad.axes[0]||0,pad.axes[1]||0)>.5)this.use('pad')
  const old=layouts[this.cfg.layout]??layouts[0],at=ride&&this.saddle()
  if(at){
   // Turn and weight on one stick, a rein on each trigger, and the leg under the thumb
   // or on both shoulders. The second layout changes legs and reins over.
   const [x,y]=this.stick(pad.axes[old.steer]||0,pad.axes[old.steer+1]||0),[lx,ly]=this.stick(pad.axes[old.look]||0,pad.axes[old.look+1]||0)
   const pull=(i:number)=>pad.buttons[i]?.value||0,swap=old.go<0,squeeze=(v:number)=>clip((v-.06)/.9)
   v[6]=pull(6)>.35;v[7]=pull(7)>.35
   this.pad25={x,y:-y,left:squeeze(pull(swap?4:6)),right:squeeze(pull(swap?5:7)),legs:at.own&&swap?[squeeze(pull(6)),squeeze(pull(7))]:undefined}
   // The stick pushed forward asks for the next gait as W does, pulled back for the one below.
   const lean=-y>.6?1:-y<-.6?-1:Math.abs(y)<.35?0:this.lean
   if(lean!==this.lean){this.lean=lean;if(lean)this.steps.push(...goes(lean>0?'up':'down',at,this.ups(),false))}
   this.steerCam(lx*dt*2.3,ly*dt*3)
   const legs:Record<number,string>=swap?{}:{4:'latL',5:'latR'}
   const aids:Record<number,string>=at.own?{...common,...settle,0:'jump',1:'stop',2:'lead',...legs}:{...common,0:'jump',1:'stop',2:'lead',[swap?6:4]:'jump',[swap?7:5]:'jump'}
   for(const [i,k] of Object.entries(aids))if(!!v[+i]!==!!this.prev[+i])this.press(k,!!v[+i],true)
  }else if(ride){
   const l=old,[steer]=this.stick(pad.axes[l.steer]||0,pad.axes[l.steer+1]||0),[x,y]=this.stick(pad.axes[l.look]||0,pad.axes[l.look+1]||0)
   const go=l.go<0?0:pad.buttons[l.go]?.value||0
   this.analog=steer;this.triggers=Math.round(go*32)/32
   this.pressure=Math.round((pad.buttons[l.steady]?.value||0)*32)/32
   this.steerCam(x*dt*2.3,y*dt*3)
   // The first pull on the trigger asks for canter, as the W key does.
   if(go>.4!==this.pulled){this.pulled=go>.4;if(this.pulled&&this.ups()>1){this.steps.push(...Array(this.ups()).fill(1))}}
   for(const [i,k] of Object.entries(l.buttons))if(!!v[+i]!==!!this.prev[+i])this.press(k,!!v[+i],true)
  }else{
   const [x,y]=this.stick(pad.axes[2]||0,pad.axes[3]||0)
   this.pull=(pad.buttons[7]?.value||0)-(pad.buttons[6]?.value||0);this.steerCam(x*dt*2.3,y*dt*3)
   for(const [i,k] of [[0,'enter'],[1,'back'],[4,'tab-prev'],[5,'tab-next'],[9,'padstart'],[3,'pad-y'],[2,'pad-x']] as const)if(v[i]&&!this.prev[i])this.action(k)
   const sx=pad.axes[0]||0,sy=pad.axes[1]||0
   const way=directions.find(([i,sign,k])=>v[i]||(k==='go-up'||k==='go-down'?Math.abs(sy)>=Math.abs(sx)&&sy*sign>.55:Math.abs(sx)>Math.abs(sy)&&sx*sign>.55))?.[2]??''
   const now=performance.now()
   if(way!==this.heading){this.heading=way;this.repeat=now+380;if(way)this.action(way)}
   else if(way&&now>this.repeat){this.repeat=now+95;this.action(way)}
  }
  this.prev=v
 }
}
