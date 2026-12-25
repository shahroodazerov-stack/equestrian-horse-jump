// Somebody who has never sat on a horse, for the tests. Knows no key and no
// rule. Does only what the words on the screen say at that moment, reads them
// first, reacts 0.4 to 0.7 s late, steers with errors, puts the leg on beside the
// beat at first and closer to it with every stride, folds too early or too late, and
// overlooks every fifth instruction until it has stood there for a while. The keys go
// through the real Input, on a clock of the game.
// The same seed rides the same ride.
import type {Course} from '../../content/courses'
import {St} from '../../content/ride-events'
import {Input,defaults} from '../../web/controls'
import {rand} from '../../web/mesh'
import {angle} from '../../web/sim'
import type {Approach} from '../../web/stride'
// What stands on the screen. Aids are written in braces, as in the lessons.
export type Seen={eased?:boolean,line:string,cue?:string,near?:Approach,target:number,alone?:boolean,path?:readonly (readonly [number,number])[],j?:number}
let clock=0
performance.now=()=>clock*1000
// The line that asks for a hand in the air. It is not meant for the moment it is read.
const inTheAir=/Hold \{up\} (?:in the air|as \S+ takes off)/
const aidsIn=(t:string)=>[...t.matchAll(/\{(\w+)\}/g)].map(m=>m[1])
const wordsIn=(t:string)=>t.replace(/\{\w+\}/g,'x').split(/\s+/).filter(Boolean).length
type Heard={text:string,from:number,at:number,skipped:boolean,done:boolean}
export class Beginner{
 input=new Input({...defaults},()=>{},()=>{})
 private r:()=>number
 private known=new Set<string>();private told=0;private line?:Heard;private cue?:Heard
 private legs=0;private legging=0;private aimed=false;private folds=0;private plan=0;private planned=-1;private wander=0;private seen:[number,number][]=[];private holding=new Map<string,number>()
 private one?:string;private till=0;private touch=0;private pause=0;private knock=0;private stopped=0;private waited?:Heard
 private later:[number,()=>void][]=[]
 // `schooled`: straight from the lessons. He knows by himself that the last strides want a leg.
 constructor(seed:number,public steady=1,private schooled=false){if(schooled)this.legs=30;this.r=rand(seed);this.input.device='keys'}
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
  const t=h.text,keys=aidsIn(t).filter(k=>!['left','right','jump','latL','latR'].includes(k)&&!inTheAir.test(t))
  // In a turn the hand stays closed while the words stand, and the leg is one leg.
  if(/Left turn|Right turn|Leave \{/.test(t)){if(/Leave/.test(t))for(const k of ['short','long']){this.holding.delete(k);this.input.press(k,false)}h.done=true;return}
  for(const k of keys){
   const before=t.slice(0,t.indexOf('{'+k+'}'))
   if(/\b(let go|release)\b[^.]*$/i.test(before)){if(!h.done){this.holding.delete(k);this.input.press(k,false)}}
   else if(/\bhold\b[^.]*$/i.test(before)&&k==='down'&&/then|again/i.test(t)){
    // Back a few metres, then at it again, as the words say.
    if(!h.done){this.hold('down',clock+3.2);this.later.push([clock+3.6,()=>this.tap('up')])}
   }
   else if(/\bhold\b[^.]*$/i.test(before)||h===this.cue&&k!=='up')this.hold(k,clock+this.within(.25,.45))
   else if(!h.done){this.tap(k);if(/twice/.test(t))this.later.push([clock+.4,()=>this.tap(k)])}
  }
  h.done=true
 }
 // Called for every step of the ride, before the keys are read.
 look(t:number,q:Seen,c:Course,s:Float32Array){
  clock=t
  this.line=this.hear(q.line,this.line,false);this.cue=this.hear(q.cue??'',this.cue,true)
  this.obey(this.line);this.obey(this.cue)
  const due=this.later.filter(([at])=>at<=clock);this.later=this.later.filter(([at])=>at>clock);for(const [,go] of due)go()
  for(const [k,until] of this.holding)if(clock>until){this.holding.delete(k);this.input.press(k,false)}
  this.leg(q,s);this.fold(q,s);this.steer(q,c,s)
 }
 // The words say when: on the third beat, and before version 26 as he lifts. He goes on for a
 // few strides after they are gone, and what he taps is a little less beside the beat every time.
 // On a horse that waits for his legs he first knocks as often as he can.
 private leg(q:Seen,s:Float32Array){
  const h=this.line,own=s[St.Aids]>1&&!q.eased,rate=Math.max(.6,s[10])
  if(this.schooled&&q.near&&q.near.strides<8)this.legging=clock+.1
  if(h&&clock>=h.at&&/\{jump\}|Keep it/.test(h.text)){this.legging=clock+2.5;this.one=undefined}
  const one=h&&clock>=h.at?/\{(lat[LR])\}(?: again,)? once a stride|with \{(lat[LR])\}/.exec(h.text):null
  if(one){this.one=one[1]??one[2];this.till=clock+1.2;this.legging=Math.max(this.legging,this.till)}
  if(clock>this.till)this.one=undefined
  // A horse that has stopped under him twice for want of a leg gets one in every stride from then on.
  if(own&&h!==this.waited&&h&&clock>=h.at&&/waits for your legs/.test(h.text)){this.waited=h;this.stopped++}
  if(own&&(this.schooled||this.stopped>1))this.legging=clock+.1
  if(own&&s[5]<3){if(clock<=this.legging&&clock>this.knock){this.knock=clock+this.within(.38,.6);this.tap('jump',this.within(.1,.2))}return}
  if(clock>this.legging||s[19]>=0||s[5]<3)return
  const to=own?((1.5+.17*rate-s[7]%1)%1)/rate:(1-s[7]%1)/rate
  if(to>(own?.75/rate:.45))this.aimed=false
  if(this.aimed)return
  if(!this.plan)this.plan=.17+this.within(-1,1)*Math.max(.09,.24-.02*this.legs)*this.steady
  if(to<=this.plan||to<.02){this.plan=0;this.aimed=true;this.legs++;if(this.r()>.12)this.tap(this.one??'jump',own?/longer, once a/.test(h?.text??'')?this.within(.2,.32):this.within(.1,.2):.09);if(h&&clock>=h.at&&/\{collect\} (?:and give, once a stride|with each squeeze)/.test(h.text))this.hold('collect',clock+this.within(.2,.3))}
 }
 // Told to go with him, he waits for the horse to leave the ground: twice too late, and
 // then he sees it coming.
 private fold(q:Seen,s:Float32Array){
  const a=q.near
  if(!inTheAir.test(q.line)||!a?.last){if(s[19]<0)this.planned=-1;return}
  if(this.planned===a.index||s[19]>=0)return
  const left=a.left/Math.max(1,s[4]);if(left>.55)return
  this.planned=a.index;this.folds++
  this.later.push([clock+Math.max(.02,left+(this.folds<3?this.within(.12,.4):this.within(-.12,.2)*this.steady)),()=>this.hold('up',clock+this.within(.3,.5))])
 }
 again(){this.planned=-1;this.plan=0;this.legging=0;this.line=this.cue=undefined;this.seen=[]}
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
