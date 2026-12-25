// What lives in the yard besides the horse one has come to see: his neighbours, the birds
// of the season, somebody at work in the morning, and at night an owl. Plain numbers by
// the second since one came in, so that they can be tested. barn-play.ts plays them.
import type {Bird} from './air'
import {mix} from './takes'
// `box` is inside at home, `show` the stables at a show, `school` the hall at home where one jumps, and the rest is out of doors.
export type Where='box'|'show'|'school'|'yard'|'field'
// The hour of the day, the week of the year, and how wet it is, from 0 to 1.
export type Day={at:number,week:number,wet:number}
export type Sound={at:number,sound:string,take:number,db:number,pan:number,
 // The highest tone that still comes through the boards.
 cut:number,rate:number}
export type Bed={bed:'summer'|'crickets'|'leaves'|'rain'|'hay',db:number,pan:number,cut:number}
export const dark=(d:Day)=>d.at<5.5||d.at>=21
const week=(d:Day)=>((d.week%52)+52)%52,inside=(w:Where)=>w==='box'||w==='show'||w==='school',warm=(d:Day)=>week(d)>=20&&week(d)<=36
// Who sings here in which weeks. The swallows are in Africa from September to April.
export function birdsOf(d:Day):readonly Bird[]{
 const w=week(d)
 return w<8||w>=46?['robin','rook','sparrow','robin','pigeon']:w<15?['robin','blackbird','finch','sparrow','rook']:w<25?['blackbird','swallow','cuckoo','finch','sparrow','blackbird','pigeon']:w<36?['swallow','sparrow','swallow','pigeon','finch']:['robin','rook','sparrow','pigeon']
}
// How many seconds lie between two of them: many at dawn, few at noon.
export const often=(d:Day)=>d.at<9.5?3.1:d.at>17?5.2:6.8
// One thing is done at a time, and after a while another. Between them nobody does anything.
export const scene=26
type Work='sweep'|'water'|'past'|'tractor'|'smith'|'latch'|'feeding'|'none'
export const workOf=(where:Where,d:Day):readonly Work[]=>dark(d)?['none']:where==='field'?d.at<17?['none','tractor','none','none','smith']:['none']:
 where==='show'?['past','none','water','latch','none']:
 d.at<10.5?['sweep','past','water','feeding','sweep','none','smith','past','tractor']:d.at<15?['past','none','sweep','none','smith','none','latch']:['past','water','feeding','none','latch','none']
// Scene number n of a visit. Another week begins somewhere else, and never with nothing.
export function workAt(n:number,where:Where,d:Day):Work{
 const all=workOf(where,d);let first=mix(week(d)*131+Math.round(d.at*4)+17)%all.length
 if(all.some(w=>w!=='none'))while(all[first%all.length]==='none')first++
 return all[(first+n)%all.length]
}
const ways=(w:Where)=>w==='field'?[-41,6000] as const:w==='yard'?[-34,9000] as const:[-36,3400] as const
// The sounds of one scene, each with its second in it.
function done(n:number,where:Where,d:Day):Sound[]{
 const work=workAt(n,where,d),h=mix(n*4241+week(d)*61+977),side=h%2?1:-1,far=.25+.5*((h>>>4)%64)/63,[db,cut]=ways(where),out:Sound[]=[]
 const add=(at:number,sound:string,more=0,pan=side*far,take=h>>>9,rate=1)=>out.push({at,sound,take,db:db+more,pan,cut,rate})
 if(work==='sweep')for(let k=0;k<6;k++)add(1.2+k*3.3+.3*((h>>>(k+3))%8)/8,'sweep',-2-k*.8,side*(far-.09*k),h+k)
 if(work==='water'){add(2,'latch',1);add(4.6,'bucket',2);add(9.4,'bucket',0,side*far,(h>>>9)+1);add(12.5,'latch',0,side*far,(h>>>9)+1);add(16.8,'latch',-2,side*.1,(h>>>9)+2);add(19,'bucket',-1,side*.1,(h>>>9)+3)}
 if(work==='latch')add(4+(h>>>12)%9,'latch',1)
 if(work==='smith'&&n%2===0)for(let k=0;k<3;k++)add(2+k*5.6,'hammer',-5,side*far,h+k)
 if(work==='tractor')add(3,'tractor',-6,side*.6)
 // One hears the bucket, calls, and is answered from the other end of the aisle.
 if(work==='feeding'){add(1.5,'bucket',0);add(3.4,'neigh',where==='field'?0:3);add(5.6+(h>>>14)%3,'neigh',-3,-side*.7,(h>>>9)+1,.94);add(12,'bucket',2,side*.2,(h>>>9)+1)}
 // A horse is led along the aisle: four feet, one after the other, a second to the round.
 if(work==='past'){const step=.27+.02*((h>>>7)%4),count=44;for(let k=0;k<count;k++){const u=2*k/(count-1)-1;add(3+k*step+.012*((h>>>(k%20))%3),'road',-4-13*u*u+(k%2?-1.5:0),side*u*.85,mix(h+k*31)%16,.86+.03*((h>>>16)%4))}}
 return out
}
// What the neighbours do: they breathe out, they shift their weight, a shoe meets the floor.
const beside=4.3
function horse(k:number,where:Where,d:Day):Sound|undefined{
 const h=mix(k*7013+week(d)*37+31),u=(h>>>4)%100/100,night=dark(d);if(u>(where==='field'||where==='school'?.18:night?.34:.55))return
 const at=(k+.1+.8*((h>>>11)%64)/63)*beside,pan=((h>>>17)%2?1:-1)*(.35+.6*((h>>>18)%16)/15),kind=(h>>>22)%10,[,cut]=ways(where),rate=.86+.03*((h>>>26)%8),far=-3*((h>>>12)%3)
 const [sound,db]:[string,number]=night?kind<6?['blow',-36]:['stamp',-40]:kind<4?['blow',-34]:kind<5?['snort',-35]:kind<8?['stamp',-36]:['iron',-39]
 return where!=='field'&&where!=='school'||sound==='blow'||sound==='snort'?{at,sound,take:h>>>8,db:db+far,pan,cut:Math.min(cut,3000),rate}:undefined
}
// Everything between two seconds of a visit.
export function soundsOf(where:Where,d:Day,from:number,to:number):Sound[]{
 const out:Sound[]=[],take=(q:Sound|undefined,add=0)=>{if(q&&q.at+add>=from&&q.at+add<to)out.push({...q,at:q.at+add})}
 for(let n=Math.max(0,Math.floor(from/scene)-1);n*scene<to;n++)for(const q of done(n,where,d))take(q,n*scene)
 for(let k=Math.max(0,Math.floor(from/beside)-1);k*beside<to;k++)take(horse(k,where,d))
 if(dark(d)){
  // An owl calls from the wood, and sometimes another one has something to say to that.
  if(where!=='show'&&d.wet<.3)for(let k=Math.max(0,Math.floor(from/38)-1);k*38<to;k++){const h=mix(k*911+week(d)*7+5),at=k*38+6+(h>>>6)%9,pan=((h>>>3)%2?.7:-.7);if(h%5>3)continue;take({at,sound:'owl',take:0,db:-36,pan,cut:9000,rate:1});take({at:at+3.4,sound:'owl',take:1+(h>>>12)%2,db:-36,pan,cut:9000,rate:1});if(h%5<2)take({at:at+9.5,sound:'owl',take:1+(h>>>13)%2,db:-43,pan:-pan,cut:4000,rate:1.05})}
  return out
 }
 const all=birdsOf(d),gap=often(d)*(where==='show'?2:1),[loud,cut]=inside(where)?[-41,5200]:[-31,12000]
 for(let k=Math.max(0,Math.floor(from/gap)-1);k*gap<to;k++){
  const h=mix(k*7919+week(d)*131+1289);if(d.wet>.3&&h%4)continue
  const near=((h>>>4)%64)/63,sound=all[mix(k*6151+week(d))%all.length]
  // The swallows nest under the roof and are at home in here too.
  const own=sound==='swallow'&&where==='box'
  take({at:(k+.1+.75*((h>>>10)%256)/255)*gap,sound,take:h>>>18,db:loud+(own?3:0)-9*(1-near)**2,pan:(((h>>>23)%128)/63.5-1)*.85,cut:own?9000:cut,rate:1})
 }
 return out
}
export function bedsOf(where:Where,d:Day):Bed[]{
 const out:Bed[]=[],shut=inside(where),cut=shut?2600:14000,less=shut?-9:0,dry=d.wet<.3
 if(dry&&warm(d))out.push(dark(d)?{bed:'crickets',db:-46+less,pan:.2,cut:Math.min(20000,cut*1.6)}:{bed:'summer',db:-43+less,pan:0,cut})
 // In winter there is nothing on the oaks that could rustle.
 if(!shut&&week(d)>=17&&week(d)<46)out.push({bed:'leaves',db:-42,pan:0,cut})
 if(!shut&&d.wet>.02)out.push({bed:'rain',db:-51+13*d.wet**.7,pan:0,cut})
 // Hay is there all day, but most of it is eaten in the morning and in the evening.
 if(shut&&where!=='school')out.push({bed:'hay',db:d.at<10||d.at>16.5&&!dark(d)?-41:dark(d)?-50:-46,pan:-.55,cut:1700})
 return out
}
