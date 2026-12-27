// The first rides across the country. Whoever has never ridden the leg makes no gallop out of a
// canter, so the page lends it to him: with the line he is home without a fault inside the time.
// Once he steers himself he runs past a narrow fence sooner or later, at a gallop, and would never
// find back. The horse then leads him behind that fence. ROUNDS=4 for a real count.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {trails} from '../../content/country'
import {Happens,packAssists,unpackAssists} from '../../content/ride-events'
import {Astray,type Asks} from '../../web/interface/astray'
import {nightAids} from '../../web/interface/first-class'
import {LostLine} from '../../web/interface/lost-line'
import {coreFile,newest} from '../../web/riding-core'
import {groundOf} from '../../web/ride/ground'
import {Run} from '../../web/run'
import {approach} from '../../web/stride'
import {Beginner} from '../interface/beginner'
const v=newest(2),core=new WebAssembly.Module(readFileSync('public/'+coreFile(v))),n=+(process.env.ROUNDS??1),lent={...nightAids,takeOff:true}
function ride(c:(typeof trails)[number],aids:typeof lent,line:boolean,seed:number,led=true){
 const help=packAssists(aids,v),run=new Run(core,c,0,help,0,0,undefined,{version:v,ground:groundOf(c,v)}),s=run.s,b=new Beginner(100+seed,1,true),found=new LostLine,eye=new Astray(true)
 let asks:Asks|undefined,moving=0,gallop=0;run.follow=run.rec.follow=line;run.steadies=!line
 b.input.ups=()=>Math.max(1,4-s[5]!);b.input.halted=()=>s[4]!<.3;b.input.reverses=()=>true;b.input.saddle=()=>({help:unpackAssists(help),target:s[5]!,air:s[19]!>=0,country:true,own:true})
 while(!run.finished&&s[0]!<120*600){
  if(s[0]!%15===0){
   asks=eye.look(s,run.hand,run.path,run.j,c.g[s[25]!<0?0:s[24]!]!,true)
   if(led&&!line&&found.look(asks,!!run.round,{tick:s[0]!,stops:s[28]!,follows:run.follow,novice:true,country:true}))run.follow=true
  }
  b.look(s[0]!/120,{line:'',near:approach(c,s),target:s[25]!<0?0:s[24]!,alone:run.follow,path:run.path,j:run.j},c,s)
  const m=b.input.read(0);m[6]=help;if(s[0]!%60===30&&s[5]!<4&&!run.round)m[5]!|=1
  run.step(m,e=>{if(e.type===Happens.TakeOff||e.type===Happens.Landing){eye.jumped();if(e.type===Happens.Landing&&found.landed(!!run.round))run.follow=false}})
  if(s[4]!>1){moving++;gallop+=+(s[6]===4)}
 }
 return {home:s[29]===1,faults:s[27]!,share:gallop/moving,time:s[26]!}
}
const some=trails.filter((_,i)=>n>1||i%2===0),seeds=Array.from({length:n},(_,i)=>i+1)
const all=(aids:typeof lent,line:boolean)=>some.flatMap(c=>seeds.map(k=>ride(c,aids,line,k)))
const share=(q:ReturnType<typeof all>)=>q.reduce((s,r)=>s+r.share,0)/q.length
const own=ride(some[0]!,nightAids,true,1),line=all(lent,true),reins=all(lent,false)
console.log(`Own leg: gallops ${(100*own.share).toFixed(0)} %, ${own.time.toFixed(0)} s. Lent, along the line: ${(100*share(line)).toFixed(0)} %, ${line.filter(r=>r.home).length} of ${line.length} home, ${line.filter(r=>!r.faults).length} clear. His reins: ${(100*share(reins)).toFixed(0)} %, ${reins.filter(r=>r.home).length} home`)
assert.ok(line.every(r=>r.home)&&share(line)>.7);assert.ok(line.filter(r=>!r.faults).length>=line.length*.7)
assert.ok(reins.filter(r=>r.home).length>=reins.length*.85,'Who steers himself gets home too')
