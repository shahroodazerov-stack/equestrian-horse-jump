// The trainer at the rail. The page shows what she says with the keys and the numbers, and
// here it is heard. She says a thing once and then lets the rider do it: the page may show
// a sentence for as long as it is true, a person who repeats it every stride is a machine.
import {release} from '../../sound/sounding'
import type {Shelf} from '../voice/shelf'
import {aloud,closing,hers} from './words'
type Desk={a?:AudioContext,voice?:GainNode,under(seconds:number,db:number):void}
// Where she is from the saddle: the side, how much quieter, and how dull.
export type Spot={pan:number,db:number,cut:number}
type Wanted={key:string,say:string[],now:boolean,until:number}
// Seconds before the same thing is said again, and how long a sentence may wait for the
// one before it to end.
const again=9,soon=2.6,patient=1.6
// With less than this to go she ends her sentence, even if the next one is about this stride.
const nearly=.7
export class Trainer{
 private page='';private wanted?:Wanted;private last=new Map<string,number>();private turn=new Map<string,number>()
 private node?:AudioBufferSourceNode;private gain?:GainNode;private way?:{side:StereoPannerNode,far:BiquadFilterNode,level:GainNode};private ends=0;private asked=0
 // `busy` says if somebody else is talking, `on` if anybody is to be heard, `mare` if he is
 // a she, `where` how she sounds from here. In a round she stands in the ring and he rides
 // round her. After it she stands beside him.
 constructor(private shelf:Pick<Shelf,'find'|'read'>,private desk:Desk,private on=()=>true,private busy=()=>false,private mare=()=>false,private clock=()=>performance.now()/1000,private where:()=>Spot|undefined=()=>undefined){}
 get speaking(){return !!this.desk.a&&this.desk.a.currentTime<this.ends}
 // Once a picture, with her sentence on the page, or nothing.
 hear(page:string){
  if(page!==this.page){this.page=page;const w=page?aloud(page):undefined;if(w)this.want(w,patient);else if(!this.wanted?.key.startsWith('after'))this.wanted=undefined}
  this.step();if(this.speaking)this.move(.12)
 }
 private move(slow:number){
  const {a}=this.desk,w=this.way;if(!a||!w)return
  const {pan,db,cut}=this.where()??{pan:0,db:0,cut:16000},set=(p:AudioParam,v:number)=>slow?p.setTargetAtTime(v,a.currentTime,slow):p.value=v
  set(w.side.pan,pan);set(w.level.gain,10**(db/20));set(w.far.frequency,cut)
 }
 // After a round. Whoever else is talking may finish first.
 after(id:string){const w=closing(id);if(w){this.want(w,14);this.wait()}}
 // One sentence that somebody else has chosen. How many seconds it takes, or nothing if
 // she is not to be heard with it.
 tell(text:string):number|undefined{
  const clip=this.on()?this.shelf.find('trainer',[text])?.[0]?.clip:undefined;if(!clip)return
  this.wanted={key:text,say:[text],now:true,until:this.clock()+patient};this.step();return clip.seconds
 }
 private wait(){this.step();if(this.wanted)setTimeout(()=>this.wait(),200)}
 private want(w:{key:string,say:string[],now:boolean},patience:number){
  const t=this.clock(),was=this.last.get(w.key)
  this.wanted=was!==undefined&&t-was<(w.now?soon:again)?undefined:{...w,until:t+patience}
 }
 private step(){
  const w=this.wanted;if(!w)return
  if(this.clock()>w.until){this.wanted=undefined;return}
  if(this.busy()||this.speaking&&(!w.now||this.ends-this.desk.a!.currentTime<nearly))return
  this.wanted=undefined;const {a,voice}=this.desk;if(!a||!voice||a.state!=='running'||!this.on())return
  // Another way of saying it each time, as far as they are recorded.
  const mare=this.mare(),all=w.say.flatMap(s=>this.shelf.find('trainer',[mare?hers(s):s])??[]);if(!all.length)return
  const n=this.turn.get(w.key)??0,clip=all[n%all.length].clip,ask=++this.asked;this.turn.set(w.key,n+1);this.last.set(w.key,this.clock())
  void this.shelf.read(clip).then(b=>{
   if(!b||ask!==this.asked||this.clock()>w.until+.4)return
   this.quiet(.08);const gain=this.gain=a.createGain(),node=this.node=a.createBufferSource();const far=a.createBiquadFilter(),level=a.createGain(),side=a.createStereoPanner();far.type='lowpass';far.Q.value=-3;this.way={side,far,level};this.move(0)
   gain.connect(far).connect(level).connect(side).connect(voice);node.buffer=b;node.connect(gain);node.start()
   node.onended=()=>{for(const n of [node,gain,far,level,side])n.disconnect()};this.ends=a.currentTime+clip.seconds;this.desk.under(clip.seconds,3)
  })
 }
 private quiet(seconds:number){
  const {a}=this.desk;if(!a||!this.node||!this.speaking)return
  this.gain!.gain.setTargetAtTime(0,a.currentTime,seconds/3);release(a,[[this.node,[this.gain!]]],seconds);this.ends=0
 }
 // A new ride: what she said in the last one is forgotten, but not in which words.
 clear(){this.asked++;this.page='';this.wanted=undefined;this.last.clear();this.quiet(.1)}
}
