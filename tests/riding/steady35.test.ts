// Riding 35: he goes straight on after a landing. On 34 the help that drives him pressed one leg and
// then the other, he yielded to each of them, and so he swung from side to side for three seconds after
// every fence in the country. And within one stride of a turn he turned by 10 and by 38 degrees a second.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {trails} from '../../content/country'
import {Happens,packAssists} from '../../content/ride-events'
import {presetAids} from '../../web/interface/aids'
import {nightAids} from '../../web/interface/first-class'
import {coreFile} from '../../web/riding-core'
import {groundOf} from '../../web/ride/ground'
import {Run} from '../../web/run'
import {empty,type Controls} from '../../web/sim'
const modules=new Map([34,35].map(v=>[v,new WebAssembly.Module(readFileSync('public/'+coreFile(v)))]))
const calm=()=>[...empty(),0,0] as Controls,deg=180/Math.PI
function ride(id:string,version:number){
 const c=trails.find(t=>t.id===id)!,help=packAssists({...nightAids,takeOff:true},version),run=new Run(modules.get(version)!,c,0,help,0,0,undefined,{version,ground:groundOf(c,version)}),s=run.s
 run.follow=run.rec.follow=true
 let land=-1e4,side=0,changes=0,ticks=0,sum=0,last=0;const spots:Uint8Array[]=[]
 while(!run.finished&&s[0]!<120*600){
  const m=calm();m[6]=help;if(s[0]!%60===30&&s[5]!<4&&!run.round)m[5]!|=1
  run.step(m,e=>{if(e.type===Happens.Landing)land=s[0]!})
  if(s[19]!>=0||s[6]!<3)continue
  if(s[0]!-last>1500&&Math.abs(s[32]!)<.05&&s[21]!>40){last=s[0]!;spots.push(run.sim.snapshot())}
  if(s[0]!-land>=360)continue
  const lean=Math.atan2(s[4]!*s[32]!,9.81)*deg,to=lean>8?1:lean<-8?-1:0
  ticks++;sum+=lean*lean;if(to&&to!==side){if(side)changes++;side=to}
 }
 // A steady turn from the middle of a gallop.
 const club=packAssists({...presetAids.club},version),turns=spots.slice(0,5).map(p=>{
  run.sim.restore(p);const all:number[]=[]
  for(let t=0;t<360;t++){const m=calm(),beat=s[7]!>.48&&s[7]!<.72;m[0]=1;m[6]=club;m[9]=beat?.8:0;run.sim.step(m,()=>{});if(t>=180)all.push(s[32]!*deg)}
  return {mean:all.reduce((a,b)=>a+b)/all.length,swing:Math.max(...all)-Math.min(...all)}
 }),mean=(k:'mean'|'swing')=>turns.reduce((a,t)=>a+t[k],0)/turns.length
 return {home:s[29],a:changes/ticks*7200,lean:Math.sqrt(sum/ticks),turn:mean('mean'),swing:mean('swing')}
}
for(const id of ['brave-autumn','brave-lavender']){
 const old=ride(id,34),now=ride(id,35),say=(r:typeof old)=>`${r.a.toFixed(1)} times a minute, leaning ${r.lean.toFixed(1)}°, a turn of ${r.turn.toFixed(0)}°/s swings by ${r.swing.toFixed(0)}`
 console.log(`${id}: after a landing he changes side ${say(old)}. Now ${say(now)}`)
 assert(old.a>20,'The old riding is no measure any more')
 assert(now.a<8,`${id}: he swings ${now.a} times a minute after a landing`);assert(now.lean<7,`${id}: he leans by ${now.lean}° after a landing`)
 assert(now.turn>25&&now.turn<48,`${id}: he turns by ${now.turn}°/s`);assert(now.swing<18&&now.swing<.7*old.swing,`${id}: within a stride the turn swings by ${now.swing}°/s`)
}
