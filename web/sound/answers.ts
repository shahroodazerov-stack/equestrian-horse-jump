import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import type {RideEvent} from '../sim'
import {Reader} from '../show/moments'
import {mix} from './takes'
// The stand answers a rail: a breath in when it only moved, a groan when it
// falls, and a softer one for a refusal. It takes people a quarter to half a
// second, and they do it once. Two rails in a double are one groan and, if they
// are far enough apart, a sigh. What was brave or close and went well gets a low
// "ooh": the biggest fence of the course, a treble without a fault, a stride too
// many or too few. Two or three in a round, or nobody would notice them.
export type Answer={tick:number,kind:'gasp'|'groan'|'ooh',size:number,force:number,again:boolean}
// How full a place sounds, 1 for a stadium or a hall and near 0 for a field.
// From the four sides of the ring as the venue describes them. A hall has none
// of its own: it is closed all round. Rounds outside the tour are ridden in Athens.
export function people(c:Course){
 if(c.mode===2)return .12
 const sides=stops[c.circuit?.site??0].sides
 if(!sides)return 1
 return Math.min(1,.05+sides.reduce((n,s)=>n+(s.stand==='terrace'?.55:s.stand?1:s.open?.12:s.roof?.4:.8),0)/4)
}
// The one fence of a course that everybody has looked at beforehand.
const bigs=new WeakMap<Course,number>()
export function biggest(c:Course){
 let i=bigs.get(c)
 if(i===undefined){
  i=c.g.reduce((n,g,k)=>g.k===1&&(n<0||g.h+.6*g.l>=c.g[n].h+.6*c.g[n].l)?k:n,-1);bigs.set(c,i)
 }
 return i
}
export class Answers{
 // Due now, or in a moment if the ride has just ended. The engine plays and
 // empties it.
 list:Answer[]=[]
 private wait?:Answer
 private reader?:Reader
 private last=-Infinity
 private groan=-Infinity
 clear(){this.list.length=0;this.wait=this.reader=undefined;this.last=this.groan=-Infinity}
 event(e:RideEvent,c:Course,s:Float32Array){
  // No line and no fence, no ride: a sound on its own, as in the tests of the bell.
  if(!c.g.length)return
  this.read(c).event(e,s);this.hear(c)
 }
 step(c:Course,s:Float32Array){
  if(!c.g.length)return
  this.read(c).step(s);this.hear(c)
  if(this.wait&&s[0]>=this.wait.tick){this.list.push(this.wait);this.wait=undefined}
 }
 private read(c:Course){return this.reader?.c===c?this.reader:this.reader=new Reader(c)}
 private hear(c:Course){
  let over=false
  const reader=this.reader!
  for(const m of reader.take()){
   const late=mix(m.tick),size=people(c)
   const gasp=(force:number)=>{
    if(this.wait||m.tick-this.last<150)return
    this.last=m.tick
    this.wait={tick:m.tick+30+late%22,kind:'gasp',size,force,again:false}
   }
   if(m.kind==='rub')gasp(Math.min(1,m.value/.03))
   // Close enough for the stand to have seen it go.
   else if(m.kind==='clear'&&m.jump&&!m.jump.touched&&m.jump.air>0&&m.jump.air<.012)gasp(.15)
   else if(m.kind==='clear'&&m.jump&&c.mode!==1){
    const j=m.jump,big=m.gate===biggest(c),treble=j.parts===3&&j.part===3&&reader.jumps.slice(-3).every(x=>!x.down&&!x.touched)
    const off=Math.max(Math.abs(j.spot),Math.abs(j.report?.off??0)),risky=off>.65||j.danger>.62
    if((big||treble||risky)&&!this.wait&&m.tick-this.last>420){
     this.last=m.tick
     this.wait={tick:m.tick+32+late%26,kind:'ooh',size,force:risky?1:big?.75:.6,again:false}
    }
   }
   else if(m.kind==='out'||m.kind==='finish')over=true
   else if(m.kind==='unseated')gasp(.6)
   // Whatever they were about to say, a rider on the ground takes their breath.
   else if(m.kind==='fall'){this.last=this.groan=m.tick;this.wait={tick:m.tick+30+late%15,kind:'gasp',size,force:1,again:false}}
   else if(m.kind==='knock'||m.kind==='stop'){
    const since=m.tick-this.groan
    if(since<110)continue
    // A breath not yet drawn turns into the groan.
    this.groan=this.last=m.tick
    this.wait={tick:m.tick+36+late%30,kind:'groan',size,force:m.kind==='stop'?.6:1,again:m.kind==='knock'&&since<380}
   }
  }
  // The ride is over and so are its steps: say now what is still to come.
  if(over&&this.wait){this.list.push(this.wait);this.wait=undefined}
 }
}
