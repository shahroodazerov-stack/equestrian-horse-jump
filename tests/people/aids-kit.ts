// Rides of version 25 with every aid ridden by hand, each one made to show one thing: a leg, a
// half-halt, a rein, a horse that pulls, and one fence ridden right, left behind, too early
// or landed on the neck. For aids.test.ts, for the clay sheets ({"ride":{"aid":"early"}}) and,
// saved, for ride=FILE of quick.mjs:
//   npx tsx tests/people/aids-kit.ts early /tmp/early.json
// That one is ridden over the first fence of the schooling round, so that it stands in a real arena.
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {gate,line,schooling,type Course,type P} from '../../content/courses'
import {Happens,St,packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {Run} from '../../web/run'
import {empty,type Controls} from '../../web/sim'
const own=packAssists({eye:0,takeOff:false,balance:false,seat:false}),led=packAssists({eye:2,takeOff:false,balance:false,seat:false})
export const aids=['nothing','leg','halfhalt','sit','forward','left','right','pull','good','answers','behind','early','neck','steer'] as const
export type Aid=typeof aids[number]
export const zeroAt=600,ringAt=250 // the tick at which the aid begins on the flat, on the straight and in the ring
const wasm=()=>new WebAssembly.Module(readFileSync('public/ride25.wasm'))
function track(at:number,h:number):Course{
 const g=[gate([0,-50],[0,1]),gate([0,-50+at],[0,1],1,h,0,0,0,1),gate([0,-30+at],[0,1],2)],route:P[]=[[0,-50]];line(route,[0,-30+at])
 return {id:'test',name:'test',mode:0,night:false,question:'',g,route,spawn:[0,-56],yaw:0,len:at,limit:300}
}
// How a key closes a hand and leans a body, as in web/ride/body.ts.
const closes=(t:number)=>t<0?0:.45+.5*Math.min(1,t/.42),leans=(t:number)=>t<0?0:.5+.5*Math.min(1,t/.26)
const span=(t:number,a:number,b:number)=>t>=a&&t<b
export type Hold=(m:Controls,t:number,s:Float32Array)=>void
const flat:Record<string,Hold>={
 nothing:()=>{},leg:(m,t)=>{if(Math.abs(t)<.001)m[5]|=8},
 // Three strides: in the beat it takes and gives, and he sits for it.
 halfhalt:(m,t)=>{for(let k=0;k<3;k++)if(span(t,.62*k,.62*k+.36)){m[3]=closes(t-.62*k)}if(span(t,0,1.7))m[4]=-leans(t)},
 sit:(m,t)=>{if(span(t,0,1.2))m[4]=-leans(t)},forward:(m,t)=>{if(span(t,0,1.4))m[4]=leans(t)},
 left:(m,t)=>{if(span(t,0,1)){m[2]=-closes(t);m[3]=closes(t)/2}},right:(m,t)=>{if(span(t,0,1)){m[2]=closes(t);m[3]=closes(t)/2}},
 pull:(m,t)=>{if(span(t,0,3))m[3]=.95},steer:(m,t)=>{if(span(t,0,1.5))m[0]=.8}
}
// The fold by the share of the arc. Before the take-off by the metres to the fence.
type Fence={up:(air:number)=>number,before?:(metres:number)=>number,after?:(t:number)=>number}
const fence:Record<string,Fence>={
 good:{up:a=>a<.03?0:a<.62?.85:-.25},behind:{up:()=>0},
 // With a finger on a key: he feels the push, and then he folds.
 answers:{up:a=>a<.19?0:a<.62?Math.min(1,.5+(a-.19)*2):-.25},early:{up:a=>a<.62?1:-.25,before:d=>d<6?1:0},neck:{up:a=>a<.03?0:1,after:t=>t<.34?1:0}
}
const straight=(m:Controls,s:Float32Array)=>{m[0]=Math.max(-.1,Math.min(.1,-.2*s[1]-1.2*s[3]))}
// Fences lie where he meets them well, so that only the rider differs.
const kept=new Map<string,Run>()
export function aided(aid:Aid,ring=false,h=1.25):Run{
 const key=[aid,ring,h].join();if(kept.has(key))return kept.get(key)!
 const zero=ring?ringAt:zeroAt,over=fence[aid],mount={...neutral,trust:85,temper:aid==='pull'?80:30,courage:90,care:60},ground={grip:1,deep:0,seed:4}
 let at=over?52:900,best:Run|undefined,off=9
 for(let i=0;i<(ring?40:14);i++){
  // In the ring the fence stays where it is and he strikes off a little later.
  const help=ring?led:own,c=ring?schooling:track(at,h),r=new Run(wasm(),c,0,help,0,3,undefined,{version:25,mount,ground}),s=r.s
  let ready=true,landed=0,jumped:number|undefined
  const last=over?2400:zero+560
  while(!r.finished&&s[0]<last){
   const m=empty();m[6]=help;const t=(s[0]-zero)/120
   if(!ring||s[0]>2*i)if(s[5]<3&&s[0]%20===1)m[5]=1
   if(!ring&&(aid!=='steer'||t<0||t>1.5))straight(m,s)
   if(over){
    // A leg in every stride up to the fence.
    const to=(1-s[7])/Math.max(.1,s[10]);if(to>.30)ready=true;if(ready&&to<=.17&&s[19]<0){m[5]|=8;ready=false}
    if(s[19]>=0)m[4]=over.up(s[19]);else if(landed)m[4]=over.after?.((s[0]-landed)/120)??0;else if(over.before&&s[21]>0&&s[24]===1)m[4]=over.before(s[21])
   }else flat[aid](m,t,s)
   r.step(m,e=>{if(e.type===Happens.Landing)landed=e.tick;if(e.type===Happens.Jumped)jumped=e.jump?.off})
   if(landed&&s[0]>landed+300)break
  }
  const d=structuredClone(r.finish(r.finished?0:6));d.c=c
  const done=()=>new Run(wasm(),c,0,d.help,0,3,d)
  if(!over){best=done();break}
  if(jumped===undefined){at+=.7;continue}
  if(ring){if(r.rec.events.some(e=>e.type===Happens.Refusal))continue}
  if(Math.abs(jumped)<off){off=Math.abs(jumped);best=done()}
  if(off<.05)break
  at-=jumped
 }
 if(!best)throw Error('He did not jump: '+aid)
 kept.set(key,best);return best
}
// The tick from which a sheet counts: the aid, or the take-off.
export const begins=(r:Run,aid:Aid)=>fence[aid]?r.rec.events.find(e=>e.type===Happens.TakeOff)!.tick:r.course===schooling?ringAt:zeroAt
export const isFence=(aid:Aid)=>!!fence[aid]
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [aid='good',file]=process.argv.slice(2),r=aided(aid as Aid,!!file),from=begins(r,aid as Aid)
 if(file)writeFileSync(file,JSON.stringify({...r.rec,id:'aid-'+aid}))
 console.log(aid,'begins at',from,'of',r.rec.ticks,r.rec.events.filter(e=>e.type!==1).map(e=>e.type+'@'+e.tick+(e.jump?JSON.stringify({off:e.jump.off,fold:e.jump.fold,mouth:e.jump.mouth}):'')).join(' '))
 for(let t=from-30;t<from+240;t+=10){r.seek(t);const s=r.s;console.log(String(t-from).padStart(4),'air',s[19].toFixed(2),'dist',s[21].toFixed(1),'gait',s[6],'v',s[4].toFixed(1),...(['ReinL','ReinR','Leg','Weight','Against','Hang'] as const).map(k=>k+' '+s[St[k]].toFixed(2)))}
}
