import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {atHome} from '../../content/home'
import type {RideEvent} from '../sim'
import {Reader} from '../show/moments'
import {mix} from './takes'
import {together} from './ear'
import {sitsUp} from './place'
import {St} from '../../content/ride-events'
// The stand answers a rail: a breath in when it only moved, a groan when it
// falls, and a softer one for a refusal. It takes people a quarter to half a
// second, and they do it once. Two rails in a double are one groan and, if they
// are far enough apart, a sigh. What was brave or close and went well gets a low
// "ooh": the biggest fence of the course, a treble without a fault, a stride too
// many or too few. Two or three in a round, or nobody would notice them.
// They clap twice before the finish: when the first combination of a round stays
// up, and after the last fence of a clear one, where the hush before it breaks.
// And once more when a rider who fell sits up again: that is relief, and no cheering.
// From the middle of a clear round on they answer every fence that stays up, each time a
// little louder: a breath let out, a few voices, half a cheer. Then they hold it again.
// `force` of a cheer is .5 for the first, 1 for the second and 0 for the last. `few` are the
// people nearest to him, on his left (-1) or right (1).
export type Answer={tick:number,kind:'gasp'|'groan'|'ooh'|'cheer'|'stir',size:number,force:number,again:boolean,few?:number}
// How full a place sounds, 1 for a stadium or a hall and near 0 for a field.
// From the four sides of the ring as the venue describes them. A hall has none
// of its own: it is closed all round. Rounds outside the tour are ridden in Athens.
export function people(c:Course){
 if(atHome(c))return 0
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
// All parts of this combination are still up, and it is the first of the course
// of which that is true. Only the state of the ride decides, so a seek agrees.
function first(c:Course,i:number,s:Float32Array){
 const g=c.g[i],clean=(n:number)=>c.g.every((q,k)=>q.num!==n||!q.k||!s[64+k])
 return clean(g.num)&&!c.g.some((q,k)=>k<i&&q.part===1&&q.num!==g.num&&clean(q.num))
}
export class Answers{
 // Due now, or in a moment if the ride has just ended. The engine plays and
 // empties it.
 list:Answer[]=[]
 private wait?:Answer
 private reader?:Reader
 private last=-Infinity
 private groan=-Infinity
 private down=0
 clear(){this.list.length=this.down=0;this.wait=this.reader=undefined;this.last=this.groan=-Infinity}
 // Who is in front of the two has changed, see race.ts. A rail that they groan at comes first.
 race(x:Pick<Answer,'kind'|'force'>,c:Course,tick:number){
  const w=this.wait,size=people(c);if(!size||w&&(w.kind==='groan'||w.kind==='cheer'&&w.force>=x.force))return
  this.last=tick;this.wait={tick:Math.max(tick+20,w?.tick??0),size,again:false,...x}
 }
 event(e:RideEvent,c:Course,s:Float32Array){
  // No line and no fence, no ride: a sound on its own, as in the tests of the bell.
  if(!c.g.length||!people(c))return
  this.read(c).event(e,s);this.hear(c,s)
 }
 step(c:Course,s:Float32Array){
  if(!c.g.length||!people(c))return
  this.read(c).step(s);this.hear(c,s)
  const down=s[St.Down];if(down>=sitsUp&&this.down<sitsUp&&this.down>0)this.list.push({tick:s[0],kind:'cheer',size:people(c),force:0,again:false})
  this.down=down
  if(this.wait&&s[0]>=this.wait.tick){this.list.push(this.wait);this.wait=undefined}
 }
 // A pole rocks in its cups, by `force` of the blow. They have seen it go and wait for it.
 sway(force:number,c:Course,s:Float32Array){
  const size=people(c),tick=s[0];if(!size||s[St.Down]>0||this.wait&&this.wait.kind!=='gasp')return
  if(!this.wait&&tick-this.last<150)return
  this.last=tick;this.wait={tick:this.wait?.tick??tick+24+mix(tick)%14,kind:'gasp',size,force:Math.max(this.wait?.force??0,.15+.85*force),again:false}
 }
 private read(c:Course){return this.reader?.c===c?this.reader:this.reader=new Reader(c)}
 private hear(c:Course,s:Float32Array){
  let over=false
  const reader=this.reader!
  for(const m of reader.take()){
   // A rider lies on the ground. Whatever the horse does now, nobody says a word.
   if(s[St.Down]>0&&m.kind!=='fall')continue
   const late=mix(m.tick),size=people(c)
   const gasp=(force:number,few?:number,after=30)=>{
    if(this.wait||m.tick-this.last<150)return
    if(!few)this.last=m.tick
    this.wait={tick:m.tick+after+late%22,kind:'gasp',size,force,again:false,...(few?{few}:{})}
   }
   if(m.kind==='rub')gasp(Math.min(1,m.value/.03))
   // Close enough for the stand to have seen it go.
   // Over the last one of a clear round that breath is the cheer itself.
   else if(m.kind==='clear'&&m.jump&&!m.jump.touched&&m.jump.air>0&&m.jump.air<.012&&!(m.jump.last&&!m.faults))gasp(.15)
   else if(m.kind==='clear'&&m.jump&&(m.jump.last&&!m.faults||m.jump.parts>1&&m.jump.part===m.jump.parts&&first(c,m.gate,s))&&c.mode!==1&&c.mode!==2){
    this.last=m.tick
    this.wait={tick:m.tick+30+late%12,kind:'cheer',size,force:m.jump.last?1:.5,again:false}
   }
   else if(m.kind==='clear'&&m.jump&&c.mode!==1){
    const j=m.jump,big=m.gate===biggest(c),treble=j.parts===3&&j.part===3&&reader.jumps.slice(-3).every(x=>!x.down&&!x.touched)
    const off=Math.max(Math.abs(j.spot),Math.abs(j.report?.off??0)),risky=off>.65||j.danger>.62,g=c.g[m.gate]
    // A hard fence that looked easy: they have seen it too. Twice in a round at most.
    const fine=together(s)>.75&&(j.parts>1&&j.part===j.parts||g.h+.3*g.l>c.g.reduce((n,q)=>Math.max(n,q.k?q.h+.3*q.l:0),0)-.16)&&m.tick-this.last>1500
    if((big||treble||risky||fine)&&!this.wait&&m.tick-this.last>420){
     this.last=m.tick
     this.wait={tick:m.tick+32+late%26,kind:'ooh',size,force:risky?1:big?.75:.6,again:false}
    }
    // Not between the parts of a combination: the next one is a stride away.
    else if(!m.faults&&!s[28]&&(j.parts<2||j.part===j.parts)&&!this.wait&&m.tick-this.last>150){
     // A jump-off is short, and they are with him from the second fence on.
     const all=Math.max(1,c.g.reduce((n,q)=>n+(q.k&&!q.alt?1:0),0)),done=c.g.reduce((n,q,k)=>n+(q.k&&!q.alt&&k<=m.gate?1:0),0)/all,from=all<11?.15:.42
     if(c.mode!==2&&done>from&&done<1){this.last=m.tick;this.wait={tick:m.tick+30+late%14,kind:'stir',size,force:Math.min(1,(done-from)/(.92-from)),again:false}}
    }
   }
   else if(m.kind==='out'||m.kind==='finish')over=true
   // A stride is missing: they hold their breath while he is in the air.
   else if(m.kind==='long')gasp(Math.min(1,.35+m.value*.6),undefined,18)
   else if(m.kind==='unseated'){if(m.value>.3)gasp(.35+.65*Math.min(1,m.value))}
   else if(m.kind==='stumble'){if(m.value>.45)gasp(Math.min(1,m.value))}
   else if(m.kind==='runout')gasp(.45)
   else if(m.kind==='spook')gasp(.3+.4*Math.min(1,m.value),m.side||1)
   // Whatever they were about to say, a rider on the ground takes their breath.
   else if(m.kind==='fall'){this.last=this.groan=m.tick;this.wait={tick:m.tick+30+late%15,kind:'gasp',size,force:1,again:false}}
   else if(m.kind==='knock'||m.kind==='stop'){
    const since=m.tick-this.groan
    if(since<110)continue
    // A breath not yet drawn turns into the groan.
    this.groan=this.last=m.tick
    // The first one hurts most, and the more the later it comes. The fourth rail is not news any more, and at the sixth they feel sorry.
    const rails=c.g.reduce((n,_,k)=>n+(s[64+k]?1:0),0),tired=rails>5?.3:rails>3?.6:rails>1?.85:.8+.45*Math.min(1,s[30]/Math.max(1,c.g.length-2))
    this.wait={tick:m.tick+36+late%30,kind:'groan',size,force:m.kind==='stop'?.6:tired,again:m.kind==='knock'&&since<380}
   }
  }
  // The ride is over and so are its steps: say now what is still to come.
  if(over&&this.wait){this.list.push(this.wait);this.wait=undefined}
 }
}
