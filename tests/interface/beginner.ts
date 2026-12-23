// Somebody who has never sat on a horse, for the tests. Knows no key and no
// rule. Does only what the words on the screen say at that moment, reads them
// first, reacts 0.4 to 0.7 s late, steers with errors, asks too early or too
// late, and overlooks every fifth instruction until it has stood there for a
// while. The keys go through the real Input, on a clock of the game.
// The same seed rides the same ride.
import type {Course} from '../../content/courses'
import {Input,defaults} from '../../web/controls'
import {rand} from '../../web/mesh'
import {angle} from '../../web/sim'
import type {Approach} from '../../web/stride'
// What stands on the screen. Aids are written in braces, as in the lessons.
export type Seen={line:string,cue?:string,ready?:boolean,near?:Approach,target:number,alone?:boolean,path?:readonly (readonly [number,number])[],j?:number}
let clock=0
performance.now=()=>clock*1000
const aidsIn=(t:string)=>[...t.matchAll(/\{(\w+)\}/g)].map(m=>m[1])
const wordsIn=(t:string)=>t.replace(/\{\w+\}/g,'x').split(/\s+/).filter(Boolean).length
type Heard={text:string,from:number,at:number,skipped:boolean,done:boolean}
export class Beginner{
 input=new Input({...defaults},()=>{},()=>{})
 private r:()=>number
 private known=new Set<string>();private told=0;private line?:Heard;private cue?:Heard
 private jumps=0;private plan=0;private planned=-1;private wander=0;private seen:[number,number][]=[];private holding=new Map<string,number>()
 private touch=0;private pause=0
 private bias=0;private heeded=''
 private later:[number,()=>void][]=[]
 constructor(seed:number,public steady=1){this.r=rand(seed);this.input.device='keys'}
 private within=(a:number,b:number)=>a+(b-a)*this.r()
 private tap(k:string,for_=.12){this.input.press(k,true);this.later.push([clock+for_,()=>this.input.press(k,false)])}
 private hold(k:string,until:number){if(!this.holding.has(k))this.input.press(k,true);this.holding.set(k,until)}
 private hear(text:string,was:Heard|undefined,quick:boolean):Heard|undefined{
  if(!text)return
  if(was?.text===text)return was
  const skipped=aidsIn(text).length>0&&++this.told%5===0
  // The same words a second time are known at a glance.
  const known=this.known.has(text);this.known.add(text)
  return {text,from:clock,at:clock+this.within(.4,.7)+(quick||known?0:.2*Math.min(14,wordsIn(text)))+(skipped?5:0),skipped,done:false}
 }
 // An instruction in words becomes a finger on a key.
 private obey(h:Heard|undefined){
  if(!h||clock<h.at)return
  const t=h.text,keys=aidsIn(t).filter(k=>!['left','right','jump'].includes(k))
  for(const k of keys){
   const before=t.slice(0,t.indexOf('{'+k+'}'))
   if(/\b(let go|release)\b[^.]*$/i.test(before)){if(!h.done){this.holding.delete(k);this.input.press(k,false)}}
   else if(/\bhold\b[^.]*$/i.test(before)&&k==='down'&&/then|again/i.test(t)){
    // Back a few metres, then at it again, as the words say.
    if(!h.done){this.hold('down',clock+3.2);this.later.push([clock+3.6,()=>this.tap('up')])}
   }
   else if(/\bhold\b[^.]*$/i.test(before)||h===this.cue&&k!=='up')this.hold(k,clock+this.within(.25,.45))
   else if(!h.done)this.tap(k)
  }
  h.done=true
 }
 // Called for every step of the ride, before the keys are read.
 look(t:number,q:Seen,c:Course,s:Float32Array){
  clock=t
  this.line=this.hear(q.line,this.line,false);this.cue=this.hear(q.cue??'',this.cue,true)
  this.obey(this.line);this.obey(this.cue)
  // "Too soon" makes him wait, "too late" makes him hurry.
  if(this.line&&clock>=this.line.at&&this.heeded!==this.line.text){this.heeded=this.line.text;const w=/too soon/i.test(q.line)?1:/too late|sooner\.|Nobody asked/i.test(q.line)?-1:0;if(w)this.bias=Math.max(-.2,Math.min(.2,this.bias+w*.1))}
  this.later=this.later.filter(([at,go])=>at>clock||(go(),false))
  for(const [k,until] of this.holding)if(clock>until){this.holding.delete(k);this.input.press(k,false)}
  this.ask(q,s);this.steer(q,c,s)
 }
 // The first two times the flash of the mark has to be seen before the thumb
 // moves. After that he sees it coming, and is still not exact.
 private ask(q:Seen,s:Float32Array){
  const a=q.near
  if(s[19]>=0&&this.planned>=0){this.jumps++;this.planned=-1;this.plan=0}
  if(s[4]<1&&this.planned>=0){this.planned=-1;this.plan=0}
  if(!a||!a.last)return
  if(this.planned!==a.index){
   if(this.jumps<2){if(!q.ready)return;this.plan=clock+this.within(.4,.7)}
   else{if(a.strides>2.6||a.strides<.4)return;this.plan=clock+Math.max(.05,a.left/Math.max(1,s[4])-.27+this.bias+this.within(-.3,.3)*this.steady)}
   if(this.r()<.06)this.plan+=.5
   this.planned=a.index
  }
  if(this.plan&&clock>=this.plan){this.plan=0;this.tap('jump')}
 }
 again(){this.planned=-1;this.plan=0;this.line=this.cue=undefined;this.seen=[]}
 // Looks at the number over the next fence and goes there, not knowing that a
 // turn needs room.
 private steer(q:Seen,c:Course,s:Float32Array){
  if(q.alone){for(const k of ['left','right'])if(this.input.held.has(k))this.input.press(k,false);return}
  const g=c.g[q.target];if(!g||s[4]<.3||s[19]>=0)return
  const [dx,dy]=g.d,x=s[1]-g.p[0],y=s[2]-g.p[1],along=x*dx+y*dy,across=x*dy-y*dx,far=-along
  const under=far<=6&&far>-3&&Math.abs(across)<3.4,front=far>6?far*.3:17,ax=g.p[0]-dx*(under?0:front),ay=g.p[1]-dy*(under?0:front)
  // Right in front of it nobody steers any more.
  if(under&&far<2.5){for(const k of ['left','right'])if(this.input.held.has(k))this.input.press(k,false);this.seen=[];return}
  this.wander+=((this.r()-.5)*2.4-this.wander*.7)/120*3
  // With a line on the ground he looks at it, a good length ahead.
  let [px,py]=[ax,ay]
  if(q.path&&q.j!==undefined){let k=q.j,way=0;const want=4+.9*s[4];while(k<q.path.length-1&&way<want){way+=Math.hypot(q.path[k+1][0]-q.path[k][0],q.path[k+1][1]-q.path[k][1]);k++}[px,py]=q.path[k]}
  const off=angle(Math.atan2(px-s[1],py-s[2])-s[3])+this.wander*.12*this.steady
  this.seen.push([clock,off]);while(this.seen.length>1&&this.seen[0][0]<clock-.3)this.seen.shift()
  // One touch on the rein, then a look at what it did.
  if(clock<this.touch)return
  for(const k of ['left','right'])if(this.input.held.has(k))this.input.press(k,false)
  if(clock<this.touch+this.pause)return
  const e=this.seen[0][1],size=Math.abs(e)
  if(size<.045)return
  this.touch=clock+Math.min(.7,size/1.05*this.within(.7,1.3));this.pause=size>.6?0:this.within(.22,.42)
  this.input.press(e>0?'right':'left',true)
 }
}
