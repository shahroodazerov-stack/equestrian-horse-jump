import {tr} from '../content/text'
import {Controls,empty} from './sim'
import {clip} from './mesh'
import {Heading,apart,stick,usual} from './ride/stick'
import {Body,goes,noPad,type Saddle} from './ride/body'
// The names are those of the jumping saddle. What a key does in a dressage test
// stands in `tested`.
export const keys={
 up:['KeyW',tr`Canter, weight forward`],down:['KeyS',tr`Slower gait, weight back`],left:['KeyA',tr`Turn left`],right:['KeyD',tr`Turn right`],jump:['Space',tr`Leg`],collect:['ShiftLeft',tr`Both reins`],short:['KeyQ',tr`Left rein`],long:['KeyE',tr`Right rein`],lead:['KeyX',tr`Change lead`],halt:['KeyH',tr`Halt`],back:['KeyB',tr`Step back from a halt`],latL:['KeyZ',tr`Left leg`],latR:['KeyV',tr`Right leg`],reinIn:['Digit1',tr`Shorter reins`],reinOut:['Digit2',tr`Longer reins`],seatUp:['Digit3',tr`Lighter seat`],seatIn:['Digit4',tr`Deeper seat`],cam:['KeyC',tr`Change camera`],retry:['KeyR',tr`Restart`],pause:['Escape',tr`Pause`],hud:['KeyU',tr`Hide graphics`],line:['KeyL',tr`Follow the line for me`],map:['KeyM',tr`Course guide`]
}
export const tested:Record<string,string>={up:tr`More pace`,down:tr`Less pace`,jump:tr`Salute`,collect:tr`Collect`,short:tr`Shorten the stride`,long:tr`Lengthen the stride`,latL:tr`Leg-yield left`,latR:tr`Leg-yield right`}
export type Settings={bindings:Record<string,string>,help:number,quality:number,render:number,fps:number,blur:number,depth:boolean,shake:number,hud:number,hudSize:number,captions:boolean,commentary:boolean,written:boolean,contrast:boolean,text:number,reduced:boolean,hold:boolean,master:number,fx:number,horseMix:number,groundMix:number,spaceMix:number,bellMix:number,cueMix:number,voiceMix:number,quiet:boolean,rumble:number,layout:number,curve:number,beeps:boolean,offsetMs:number,music:number,mute:boolean,map:boolean,showStrap:boolean,showNext:boolean,showGap:boolean,showNumber:boolean,showMap:number,showWord:boolean,showBeat:number,hasBeat:boolean,cues:boolean,dist:number,fov:number,sensitivity:number,deadzone:number,invert:boolean,aids?:import('./interface/aids').Aids,pad?:Record<string,number>,swap?:boolean,signs?:{rein?:number,seat?:number}}
export const defaultKeys=()=>Object.fromEntries(Object.entries(keys).map(([a,v])=>[a,v[0]]))
// The keys lie under the left hand. The other set has all of a ride under the right one, for who
// has only that, or rides better with it: I, J, K and L in place of W, A, S and D. Esc and the
// arrows work beside both.
const rightHand:Record<string,string>={up:'KeyI',down:'KeyK',left:'KeyJ',right:'KeyL',jump:'Space',collect:'Semicolon',short:'KeyU',long:'KeyO',lead:'Period',halt:'KeyH',back:'KeyN',latL:'KeyM',latR:'Comma',reinIn:'Digit7',reinOut:'Digit8',seatUp:'Digit9',seatIn:'Digit0',cam:'KeyP',retry:'Minus',hud:'BracketRight',line:'BracketLeft',map:'Equal'}
export const keySets=[{name:tr`Left hand`,keys:defaultKeys},{name:tr`Right hand`,keys:()=>({...defaultKeys(),...rightHand})}]
// Which of the two it is, or -1 for keys of his own.
export const keySetOf=(cfg:Pick<Settings,'bindings'>)=>keySets.findIndex(q=>Object.entries(q.keys()).every(([k,v])=>cfg.bindings[k]===v))
export const defaults:Settings={bindings:defaultKeys(),help:1,quality:0,render:1,fps:0,blur:1,depth:true,shake:.6,hud:0,hudSize:1,captions:false,commentary:true,written:false,contrast:false,text:1,reduced:false,hold:false,master:1,fx:.8,horseMix:1,groundMix:1,spaceMix:1,bellMix:1,cueMix:1,voiceMix:.9,quiet:false,rumble:.7,layout:0,curve:usual.curve,showBeat:1,hasBeat:false,beeps:false,offsetMs:0,music:.32,mute:false,map:true,showStrap:true,showNext:true,showGap:true,showNumber:true,showMap:1,showWord:true,cues:true,dist:6.1,fov:47,sensitivity:1,deadzone:usual.deadzone,invert:false}
const named:Record<string,string>={ShiftLeft:tr`Shift`,ShiftRight:'R Shift',ControlLeft:tr`Ctrl`,AltLeft:tr`Alt`,Space:tr`Space`,Escape:tr`Esc`,ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',Backspace:'⌫',Enter:'Enter',Tab:tr`Tab`}
// What is printed on a key of the player's own keyboard: on a German one Z and Y have changed
// places, on a French one A and Q. Numbers stay numbers, though some print them above.
const printed=new Map<string,string>()
if(typeof navigator!=='undefined')void (navigator as {keyboard?:{getLayoutMap?():Promise<Map<string,string>>}}).keyboard?.getLayoutMap?.().then(m=>m.forEach((sign,code)=>{if(!code.startsWith('Digit')&&/^\S$/u.test(sign))printed.set(code,sign.toUpperCase())})).catch(()=>{})
export const keyname=(code:string)=>printed.get(code)??named[code]??code.replace(/^(Key|Digit)/,'').replace('Numpad','Num ')
// The arrow keys always steer and Esc always stops the clock, whatever the letters are set to.
const spare:Record<string,string>={Escape:'pause',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}

// Buttons by their number in the standard layout. "go" and "steady" are
// read as triggers: a light squeeze gives a light aid.
type Layout={name:string,buttons:Record<number,string>,go:number,steady:number,steer:number,look:number,own?:Record<string,number>,menu?:[number,string][]}
const common={3:'cam',8:'retry',9:'pause',11:'centre',12:'up',13:'down',14:'latL',15:'latR'}
export const layouts:Layout[]=[
 {name:tr`Reins on the triggers`,buttons:{...common,0:'jump',1:'stop',2:'lead',4:'short',5:'long'},go:7,steady:6,steer:0,look:2},
 {name:tr`Legs on the triggers`,buttons:{...common,7:'jump',1:'stop',2:'lead',4:'short',5:'long',0:'up'},go:-1,steady:6,steer:0,look:2},
 {name:tr`Left-handed`,buttons:{...common,0:'jump',1:'stop',2:'lead',4:'long',5:'short'},go:6,steady:7,steer:2,look:0},
 // Everything of a ride on one half of the controller: a stick, one trigger for both reins, the
 // button above it for both legs. What is needed seldom lies on the other half. `menu` is what
 // these buttons say on the pages, in place of the usual.
 {name:tr`Left hand only`,buttons:{4:'jump',10:'stop',12:'up',13:'down',14:'latL',15:'latR',8:'pause',9:'retry',3:'cam',11:'centre',0:'lead',2:'short',1:'long'},go:-1,steady:6,steer:0,look:2,
  own:{jump:4,short:6,long:6,latL:14,latR:15,halt:10,lead:13,pause:8,cam:12,retry:9,centre:11,reinIn:3,reinOut:0,seatUp:1,seatIn:2,line:5},menu:[[6,'enter'],[4,'back'],[10,'tab-next']]},
 {name:tr`Right hand only`,buttons:{5:'jump',11:'stop',3:'up',0:'down',2:'latL',1:'latR',9:'pause',8:'retry',12:'cam',10:'centre',13:'lead',14:'short',15:'long'},go:-1,steady:7,steer:2,look:0,
  own:{jump:5,short:7,long:7,latL:2,latR:1,halt:11,lead:0,pause:9,cam:3,retry:8,centre:10,reinIn:12,reinOut:13,seatUp:15,seatIn:14,line:4}}
]
// The buttons of a controller are the player's own. A layout says where each action lies
// to begin with, `pad` in the settings what he has moved since. Steering and weight are
// on a stick, and a dressage test keeps the buttons of its layout.
export type Hand=Pick<Settings,'layout'|'pad'|'swap'>
export const padActions=['jump','latL','latR','short','long','reinIn','reinOut','seatUp','seatIn','lead','halt','cam','retry','pause','centre','line'] as const
export function padOf({layout,pad}:Hand):Record<string,number>{
 const swap=(layouts[layout]??layouts[0]).go<0,all:Record<string,number>={jump:0,halt:1,lead:2,cam:3,retry:8,pause:9,centre:11,line:10,reinIn:12,reinOut:13,seatUp:15,seatIn:14,latL:swap?6:4,latR:swap?7:5,short:swap?4:6,long:swap?5:7}
 Object.assign(all,(layouts[layout]??layouts[0]).own)
 for(const k of padActions){const b=pad?.[k];if(Number.isInteger(b)&&b!>=0&&b!<16)all[k]=b!}
 return all
}
// A button that had something to do already changes places with the old one. Says with whom.
export function movePad(cfg:Hand,k:string,to:number):string|undefined{
 const all=padOf(cfg),was=all[k],other=padActions.find(q=>q!==k&&all[q]===to);if(was===to)return
 cfg.pad={...cfg.pad,[k]:to};if(other)cfg.pad[other]=was
 return other
}
export function moveKey(cfg:Settings,k:string,to:string):string|undefined{
 const was=cfg.bindings[k],other=Object.keys(cfg.bindings).find(q=>q!==k&&cfg.bindings[q]===to);if(was===to)return
 cfg.bindings[k]=to;if(other)cfg.bindings[other]=was
 return other
}
export const sticks=(cfg:Hand)=>{const l=layouts[cfg.layout]??layouts[0];return cfg.swap?{steer:l.look,look:l.steer}:{steer:l.steer,look:l.look}}
// A dressage test and the rides from before the aids of a rider. Of the player's own
// choice camera, restart and pause count there too.
function layoutOf(cfg:Hand):Layout{
 const l=layouts[cfg.layout]??layouts[0],buttons={...l.buttons},own=padOf(cfg)
 for(const k of ['cam','retry','pause']){const at=Number(Object.entries(buttons).find(([,v])=>v===k)![0]),to=own[k];if(at===to)continue;const there=buttons[to];buttons[to]=k;if(there)buttons[at]=there;else delete buttons[at]}
 return {...l,...sticks(cfg),buttons}
}
// Which button of a layout gives an aid, for the prompts.
export function buttonFor(cfg:Hand,aid:string){
 const l=layoutOf(cfg)
 if(aid==='up'&&l.go>=0)return l.go
 if(aid==='collect')return l.steady
 if(aid==='halt'||aid==='back')aid='stop'
 return Number(Object.entries(l.buttons).find(([,v])=>v===aid)?.[0]??-1)
}
// And from version 25 on: a rein on each trigger and the leg under the thumb, or
// the other way round. There is one leg, and both buttons of the legs give it.
export function aidButtons(cfg:Hand,aid:string):number[]{
 const p=padOf(cfg),l=layouts[cfg.layout]??layouts[0],swap=l.go<0&&!l.own
 if(aid==='jump')return swap?[p.latL,p.latR]:[p.jump]
 return legButtons(cfg,aid)
}
// From version 26 on each leg has a button of its own, and the cross sets the reins and
// the seat: up and down, right and left.
export function legButtons(cfg:Hand,aid:string):number[]{
 const p=padOf(cfg)
 return aid==='collect'?[...new Set([p.short,p.long])]:aid==='back'?[p.halt]:aid==='jump'&&(layouts[cfg.layout]??layouts[0]).go<0&&!layouts[cfg.layout]?.own&&!cfg.pad?.jump?[p.latL,p.latR]:aid in p?[p[aid]]:[buttonFor(cfg,aid)]
}
export type Device='keys'|'pad'|'touch'
const directions:[number,number,string][]=[[12,-1,'go-up'],[13,1,'go-down'],[14,-1,'go-left'],[15,1,'go-right']]
// What a notch of the reins or of the seat is in the actions of a ride.
const notches:Record<string,number>={reinIn:256,reinOut:512,seatUp:1024,seatIn:2048}
// A controller or a keyboard that has not been touched for so long, in milliseconds, rests:
// before the start line, and after it while two share the computer.
const rest=1200,rests=4000
// How long that leg is, in milliseconds: just long enough for all of its strength.
const legs=165
export class Input{
 held=new Map<string,number>();steps:number[]=[];queue=0;analog=0;pressure=0;triggers=0;pull=0;pad='';prev:boolean[]=[];capture='';index=-1
 device:Device=globalThis.matchMedia?.('(pointer:coarse)').matches?'touch':'keys'
 private thumb=new Heading();private repeat=0;private turned=0;private heading='';private pulled=false;private backing=false
 private body=new Body();private pad25=noPad();private lean=0
 // The buttons of the other controllers. When the one in charge was last used, whether anybody
 // has given an aid in this ride, and for how many pictures each has ridden, the keys as -1.
 private others=new Map<number,boolean[]>();private busy=-1e9;private taken=false;private ridden=new Map<number,number>()
 // What the keys have done since the last step, each at its own time, and since when the
 // horse knows of the ones that are down.
 private told:{k:string,on:boolean,at:number}[]=[];private down=new Map<string,number>();private heardAt=-1e9
 constructor(public cfg:Settings,public action:(a:string)=>void,public steerCam:(x:number,y:number)=>void){}
 ups=()=>1 // Gait steps for one press of the key.
 halted=()=>false
 reverses=()=>false // Holding the lower gait at a halt steps back, as after a refusal.
 changed=()=>{} // The player took up another device.
 heard=(_button:number)=>{} // A button came while the page of the controls waits for one.
 // Who rides with the aids of a rider, and where the horse is with them (from 25 on).
 saddle=():Saddle|undefined=>undefined
 // Where two ride at once each has a device of his own: a controller by its number, or -1 for keys.
 only?:number
 // Somebody else sits beside the one who rides and has a controller or the keyboard too.
 shared=()=>false
 // A new ride: nobody has the reins yet.
 fresh(){this.taken=false;this.busy=-1e9;this.ridden.clear()}
 private get mine(){return this.device==='pad'?this.index:-1}
 // Nobody takes the reins from one who is using them. Whoever has ridden more of this ride has
 // them back at once, if the other one took them while he rested.
 private free(by:number){const own=(n:number)=>this.ridden.get(n)??0;return own(by)>own(this.mine)||performance.now()-this.busy>(this.shared()?rests:rest)}
 use(d:Device){if(d!==this.device&&(!this.shared()||this.free(d==='pad'?this.index:-1))){this.device=d;this.changed()}}
 // The controller that lies in a hand, and none that lies on the table while the keys ride.
 get motor(){return this.device==='pad'?this.index:-1}
 // The player steers at this moment, with whatever he has in hand.
 get steering(){return this.held.has('left')||this.held.has('right')||Math.abs(this.pad25.x)>.2}
 clear(){this.steps.length=0;this.queue=0;this.held.clear();this.told.length=0;this.down.clear();this.body.fingers.clear();this.analog=this.pressure=this.triggers=0;this.pad25=noPad();this.thumb.clear();this.lean=0}
 find(key:string){return Object.keys(this.cfg.bindings).find(k=>this.cfg.bindings[k]===key)??spare[key]}
 // `at` is when the finger moved, which can be a picture earlier than the page hears of it.
 press(k:string,on:boolean,force=false,at=performance.now()){
  if(k==='stop'){
   // One button brings the horse back to a halt and then steps him back.
   if(!on){this.lift('back',at);return}
   k=this.halted()?'back':'halt'
  }
  // Keys and mouse of the one who waits. He can always stop the clock.
  if(on&&!force&&k!=='pause'&&this.device==='pad'&&this.shared()&&!this.free(-1))return
  const horse=this.saddle(),leg=['jump','latL','latR'].includes(k)
  // Whoever taps instead of holding gives a whole leg with each press, however short or long.
  const whole=this.cfg.hold&&leg&&!!horse?.own&&!horse.help.takeOff&&!horse.test
  if(whole&&!on){this.held.delete(k);return}
  const toggle=this.cfg.hold&&!whole&&['short','long','collect','latL','latR','back'].includes(k)&&!force
  if(!on){if(!toggle)this.lift(k,at);return}
  if(toggle&&this.held.has(k)){this.lift(k,at);return}
  this.held.set(k,at);this.told.push({k,on:true,at});if(whole)this.told.push({k,on:false,at:at+legs})
  if(horse?.own&&k in notches){this.queue|=notches[k];return}
  if(horse&&['up','down','jump'].includes(k)){
   this.steps.push(...goes(k==='jump'?'leg':k as 'up'|'down',horse,this.ups(),this.held.has('up')||this.pad25.y>.5))
   // Before the judge the same key salutes, once he stands.
   if(k==='jump'&&(!horse.own||horse.help.takeOff||horse.test))this.queue|=8
   return
  }
  const code=({up:1,down:2,halt:4,jump:8,lead:16,collect:32} as Record<string,number>)[k]||0
  if(code===1)for(let i=this.ups();i>0;i--)this.steps.push(1)
  else if(code===2||code===4)this.steps.push(code)
  else if(code)this.queue|=code
  // The stick is pressed down by mistake when somebody steers hard, so a controller asks first.
  if(k==='line'&&force)this.action('line-pad')
  else if(['cam','pause','retry','hud','line','map','centre'].includes(k))this.action(k)
 }
 private lift(k:string,at:number){if(this.held.delete(k))this.told.push({k,on:false,at})}
 // The keys as they were at the time of this step. A press that was over before the horse
 // could hear of it still lasts one step, and so does the gap between two.
 private hear(now:number){
  // Out of a pause he takes up what is held and nothing that was tapped in it.
  if(!(Math.abs(now-this.heardAt)<300)){this.down=new Map(this.held);this.told.length=0}
  this.heardAt=now
  const seen=new Set<string>()
  this.told=this.told.filter(e=>{
   if(e.at>now||seen.has(e.k)){seen.add(e.k);return true}
   seen.add(e.k);if(e.on)this.down.set(e.k,e.at);else this.down.delete(e.k)
  })
 }
 // A tap on a key is a touch on the rein. The turn grows while it is held.
 private rein(k:string,now:number){
  const from=this.down.get(k)
  return from===undefined?0:.45+.55*clip((now-from)/190)
 }
 // The hands in one step of the ride. `now` is the time of that step: when several are made up
 // after a slow picture, each of them has the hands of its own moment.
 read(spec:number,now=performance.now()):Controls{
  this.hear(now)
  this.backing=this.down.has('down')&&(this.backing||this.halted()&&this.reverses()&&now-this.down.get('down')!>420)
  const h=(k:string)=>this.down.has(k)?1:0,at=this.saddle()
  if(at){
   const since=(k:string)=>this.down.has(k)?Math.max(0,now-this.down.get(k)!):undefined
   const steer=Math.round(clip((this.body.look(since)+(at.test?this.pad25.x:this.thumb.at(this.pad25.x)))*this.cfg.sensitivity,-1,1)*64)/64
   const c=this.body.read(at,since,steer,this.pad25)
   c[5]|=(this.steps.shift()||0)|this.queue|(h('back')||this.backing?64:0);this.queue=0;c[6]=this.cfg.help
   return c
  }
  const c=empty(),long=(k:string)=>h(k)&&now-this.down.get(k)!>320?1:0
  // Steps of a 64th keep a recorded round small and lose nothing by hand.
  c[0]=Math.round(clip((this.rein('right',now)-this.rein('left',now)+this.analog)*this.cfg.sensitivity,-1,1)*64)/64
  c[1]=.68*(long('up')-long('down'))+this.triggers;c[2]=h('long')-h('short')
  c[3]=Math.max(h('collect'),this.pressure);c[4]=h('latR')-h('latL')
  c[5]=(this.steps.shift()||0)|this.queue|(h('back')||this.backing?64:0);this.queue=0
  c[6]=this.cfg.help;c[7]=(spec===4||Math.abs(spec)===5)?spec:h('jump')&&spec>0&&spec<=3?spec:0
  return c
 }
 // What is pressed on a controller now has been answered already, and says nothing on the next page.
 answered(){for(const g of navigator.getGamepads?.()??[])if(g?.connected){const v=g.buttons.map(b=>b.pressed);this.others.set(g.index??0,v);if((g.index??0)===this.index)this.prev=v}}
 stick(x:number,y:number){return stick(x,y,this.cfg)}
 // Which controller counts. On the pages it is the one that was pressed last. In a ride it is
 // the rider's, and another one takes over once his has rested, as at the start, when it is
 // the other one's turn. The press that takes over counts as well.
 private holder(ride:boolean){
  const now=performance.now(),all=[...navigator.getGamepads?.()??[]].filter(g=>!!g?.connected) as Gamepad[],at=(g:Gamepad)=>g.index??0
  if(this.only!==undefined){
   const own=all.find(g=>at(g)===this.only)
   if(own){this.pad=own.id;this.index=this.only}else if(this.pad){this.pad='';this.index=-1;this.prev=[];this.clear();this.action('lost')}
   return own
  }
  if(this.pad&&!all.some(g=>at(g)===this.index)){
   // It is gone. Whoever rides with the keys goes on as if nothing had happened.
   const his=this.device==='pad';this.pad='';this.index=-1;this.prev=[];this.pad25=noPad()
   if(his){this.clear();this.busy=-1e9;this.device='keys';this.changed();if(ride)this.action('lost')}
   return
  }
  let pad=all.find(g=>at(g)===this.index)??all[0]
  // The press that brought him here from a page is no aid yet.
  const leans=(g:Gamepad)=>Math.hypot(g.axes[0]||0,g.axes[1]||0)>.25,pads=this.device==='pad'&&!!pad
  this.taken||=ride&&(this.held.size>0||pads&&(leans(pad!)||pad!.buttons.some((b,i)=>b.pressed&&!this.prev[i])))
  if(this.taken&&(this.held.size||pads&&(leans(pad!)||pad!.buttons.some(b=>b.pressed)))){this.busy=now;this.ridden.set(this.mine,(this.ridden.get(this.mine)??0)+1)}
  for(const g of all){
   if(g===pad)continue
   const v=g.buttons.map(b=>b.pressed),old=this.others.get(at(g));this.others.set(at(g),v)
   if(!old||!v.some((on,i)=>on&&!old[i])||ride&&!this.free(at(g)))continue
   this.others.set(at(pad!),pad!.buttons.map(b=>b.pressed));if(ride)this.clear();this.pull=0;pad=g;this.prev=old;this.busy=now;this.taken=ride
   // Its name is new, and with it the pictures of the buttons.
   this.pad=g.id;this.index=at(g);this.device='pad';this.changed()
  }
  if(pad){this.pad=pad.id;this.index=at(pad)}
  // Nothing of his reaches the horse while the other one rides with the keys.
  if(pad&&ride&&this.device!=='pad'&&this.shared()&&!this.free(at(pad))){this.prev=pad.buttons.map(b=>b.pressed);this.pad25=noPad();return}
  return pad
 }
 // A controller is looked at and does not call. It says when it last changed, and that is when
 // the finger moved. One that does not say was pressed somewhere between two looks.
 private looked=0
 private moved(pad:Gamepad):number{
  const now=performance.now(),last=this.looked,said=pad.timestamp;this.looked=now
  if(said>last&&said<=now)return said
  return now-last<200?(last+now)/2:now
 }
 poll(ride:boolean,dt:number){
  const pad=this.holder(ride);if(!pad)return
  const seen=this.moved(pad)
  const v=pad.buttons.map(b=>b.pressed)
  if(v.some((on,i)=>on&&!this.prev[i])||Math.hypot(pad.axes[0]||0,pad.axes[1]||0)>.5)this.use('pad')
  if(this.capture&&!ride){const i=v.findIndex((on,i)=>on&&!this.prev[i]&&i<16);this.prev=v;if(i>=0)this.heard(i);return}
  const old=layoutOf(this.cfg),at=ride&&this.saddle()
  if(at){
   // Turn and weight on one stick. The reins and the legs lie where the player has them,
   // at first a rein on each trigger. A trigger gives as much as it is pulled.
   const [x,y]=apart(...this.stick(pad.axes[old.steer]||0,pad.axes[old.steer+1]||0)),[lx,ly]=this.stick(pad.axes[old.look]||0,pad.axes[old.look+1]||0)
   const pull=(i:number)=>pad.buttons[i]?.value||0,squeeze=(v:number)=>clip((v-.06)/.9),p=padOf(this.cfg),soft=(i:number)=>i===6||i===7,leg=(i:number)=>soft(i)?squeeze(pull(i)):0
   v[6]=pull(6)>.35;v[7]=pull(7)>.35
   this.pad25={x,y:-y,left:squeeze(pull(p.short)),right:squeeze(pull(p.long)),legs:at.own&&(soft(p.latL)||soft(p.latR))?[leg(p.latL),leg(p.latR)]:undefined}
   // The stick pushed forward asks for the next gait as W does, pulled back for the one below.
   const lean=-y>.6?1:-y<-.6?-1:Math.abs(y)<.35?0:this.lean
   if(lean!==this.lean){this.lean=lean;if(lean)this.steps.push(...goes(lean>0?'up':'down',at,this.ups(),false))}
   this.steerCam(lx*dt*2.3,ly*dt*3)
   const aids:Record<number,string>=at.own?{}:{12:'up',13:'down',14:'latL',15:'latR'}
   for(const k of padActions){
    if(k==='short'||k==='long'){delete aids[p[k]];continue}
    if(k==='latL'||k==='latR'){if(!at.own)aids[p[k]]='jump';else if(!soft(p[k]))aids[p[k]]=k;continue}
    // The older riding knows no notches: the cross asks for gaits there.
    if(k in notches&&!at.own)continue
    aids[p[k]]=k==='halt'?'stop':k
   }
   for(const [i,k] of Object.entries(aids))if(!!v[+i]!==!!this.prev[+i])this.press(k,!!v[+i],true,seen)
  }else if(ride){
   const l=old,[steer]=this.stick(pad.axes[l.steer]||0,pad.axes[l.steer+1]||0),[x,y]=this.stick(pad.axes[l.look]||0,pad.axes[l.look+1]||0)
   const go=l.go<0?0:pad.buttons[l.go]?.value||0
   this.analog=steer;this.triggers=Math.round(go*32)/32
   this.pressure=Math.round((pad.buttons[l.steady]?.value||0)*32)/32
   this.steerCam(x*dt*2.3,y*dt*3)
   // The first pull on the trigger asks for canter, as the W key does.
   if(go>.4!==this.pulled){this.pulled=go>.4;if(this.pulled&&this.ups()>1){this.steps.push(...Array(this.ups()).fill(1))}}
   for(const [i,k] of Object.entries(l.buttons))if(!!v[+i]!==!!this.prev[+i])this.press(k,!!v[+i],true,seen)
  }else{
   const [x,y]=this.stick(pad.axes[2]||0,pad.axes[3]||0)
   this.pull=(pad.buttons[7]?.value||0)-(pad.buttons[6]?.value||0);this.steerCam(x*dt*2.3,y*dt*3)
   const only=layouts[this.cfg.layout],says=new Map<number,string>([[0,'enter'],[1,'back'],[4,'tab-prev'],[5,'tab-next'],[9,'padstart'],[8,'pad-again'],[3,'pad-y'],[2,'pad-x'],...only?.menu??[]])
   for(const [i,k] of says)if(v[i]&&!this.prev[i])this.action(k)
   // One hand on the right half has only that stick.
   const at=only?.own?sticks(this.cfg).steer:0,sx=pad.axes[at]||0,sy=pad.axes[at+1]||0
   const way=directions.find(([i,sign,k])=>v[i]||(k==='go-up'||k==='go-down'?Math.abs(sy)>=Math.abs(sx)&&sy*sign>.55:Math.abs(sx)>Math.abs(sy)&&sx*sign>.55))?.[2]??''
   // The time it has been held is counted in pictures, 50 ms for each at the most: when the page
   // hangs while it is down, one short press is still one line.
   const now=performance.now();this.repeat-=Math.min(50,now-this.turned);this.turned=now
   if(way!==this.heading){this.heading=way;this.repeat=380;if(way)this.action(way)}
   else if(way&&this.repeat<0){this.repeat=95;this.action(way)}
  }
  this.prev=v
 }
}
