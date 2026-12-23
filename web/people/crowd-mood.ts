// What the public feels, and how strongly. Everything is read from the state of
// the ride at one tick, or from ride events that carry their own tick, so a
// replay, a rewind and a slow motion all find the same faces.
import type {Course} from '../../content/courses'

const {min,max,hypot}=Math,clip=(x:number)=>max(0,min(1,x)),ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)}
export type Feeling='hush'|'breath'|'gasp'|'groan'|'relief'|'roar'|'polite'
// Hush and breath are levels now. The others began `age` seconds ago at a place.
export type Mood={hush:number,breath:number,roar:number,polite:number,
 gasp:{x:number,z:number,age:number,power:number},groan:{x:number,z:number,age:number,power:number},relief:{x:number,z:number,age:number,power:number}}
export type Happened={name:string,tick:number,x:number,v:number,value?:number}
// The words of the ride, translated for the stands: which feeling, and how much
// of it at strength 0 and at strength 1. See ride-events.md.
export const reactions:Record<string,{feeling:'gasp'|'groan'|'relief',from:number,to:number}>={
 Rub:{feeling:'gasp',from:.18,to:.5},LongSpot:{feeling:'gasp',from:.2,to:.8},Chip:{feeling:'gasp',from:.12,to:.5},RunOut:{feeling:'gasp',from:.6,to:1},Unseated:{feeling:'gasp',from:.4,to:1},Stumble:{feeling:'gasp',from:.25,to:.9},
 Spook:{feeling:'gasp',from:.1,to:.4},StirrupLost:{feeling:'gasp',from:.15,to:.3},Rail:{feeling:'groan',from:.8,to:1},Refusal:{feeling:'groan',from:.8,to:1},RiderFall:{feeling:'groan',from:1,to:1}
}
export const lasting={gasp:2.2,groan:3.4,relief:2.4}
const none=()=>({x:0,z:0,age:-1,power:0})
export function feel(course:Course|undefined){
 const heard:Happened[]=[],jumping=course&&(course.mode===0||course.mode===3),field=course?.mode===2
 return {
  // Hand in ride events as they come. The same event twice counts once.
  hear(e:Happened){if(reactions[e.name]&&!heard.some(h=>h.name===e.name&&h.tick===e.tick))heard.push(e);if(heard.length>64)heard.shift()},
  read(s:Float32Array,touchdown=Infinity):Mood{
   const m:Mood={hush:0,breath:0,roar:0,polite:0,gasp:none(),groan:none(),relief:none()}
   if(!course||!(jumping||field))return m
   const now=s[0]/120,last=course.g.length-1,air=s[19]>=0,next=course.g[min(last,max(0,s[24]))]
   let clear=true
   for(let i=0;i<course.g.length;i++){
    const hit=Math.abs(s[64+i]);if(!hit)continue;clear=false
    const age=(s[0]-hit)/120;if(age>=0&&age<lasting.groan&&(m.groan.age<0||age<m.groan.age))m.groan={x:course.g[i].p[0],z:-course.g[i].p[1],age,power:1}
   }
   for(const e of heard){
    const r=reactions[e.name],age=now-e.tick/120,at=m[r.feeling];if(age<0||age>lasting[r.feeling])continue
    const power=r.from+(r.to-r.from)*clip(e.value??1);if(at.age<0||power>=at.power)m[r.feeling]={x:e.x,z:-e.v,age,power}
   }
   const over=jumping&&!air&&s[24]===last&&Number.isFinite(touchdown)&&touchdown>=0
   if(over){if(clear)m.roar=touchdown;else m.polite=touchdown;return m}
   // Voices drop from forty metres out, and nobody moves over the fence.
   const d=hypot(next.p[0]-s[1],next.p[1]-s[2]),riding=ease(s[4]/3)
   m.hush=riding*(next.k===1?.30+.70*ease((46-d)/32):.45);m.breath=air?1:riding*.6*ease((9-d)/7);if(air)m.hush=1
   return m
  }
 }
}
