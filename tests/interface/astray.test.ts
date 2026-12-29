// Whoever leaves the line is told so, and told the right way. Three ride here: one who never
// steers, one who only presses the key that the page names, and one who steers well, who
// must hear nothing. And a horse that runs past a fence is turned back to it.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {coursesAt,stops} from '../../content/circuit'
import {floorOf} from '../../content/small'
import {trails} from '../../content/country'
import {suggested,type Course} from '../../content/courses'
import {neutral} from '../../content/horse'
import {Happens,packAssists,presets} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {Astray} from '../../web/interface/astray'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {angle,nearest} from '../../web/sim'
const cores=new Map<number,WebAssembly.Module>(),core=(v:number)=>cores.get(v)??cores.set(v,new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(v),import.meta.url)))).get(v)!
type How='never'|'told'|'good'
function ride(c:Course,how:How,seconds:number){
 const v=newest(c.mode),good=how==='good',skill=good?skills.good:skills.pace,help=packAssists(good?skill.help:presets.guided,v),run=new Run(core(v),c,0,help,0,0,undefined,{version:v,mount:neutral,ground:{grip:1,deep:0,seed:7}}),rider=new Rider(c,skill,'astray '+c.id)
 run.follow=false
 const eye=new Astray(how!=='good');let first=0,told=0,jumped=0,stops=0,asks:ReturnType<Astray['look']>,hand=0
 for(let i=0;i<seconds*120&&!run.finished;i++){
  const s=run.s,m=rider.ride(s),g=c.g[s[25]<0?0:s[24]]
  if(how==='never')m[0]=0
  // He sees the number over the fence when it is before him, and rides at it.
  if(how==='told'){const e=g?angle(Math.atan2(g.p[0]-s[1],g.p[1]-s[2])-s[3]):9;m[0]=asks?asks.turn*.7:s[19]<0&&Math.abs(e)<.7?Math.max(-1,Math.min(1,e*2)):0}
// He is pulled past the second fence, and from then on he does what the page says.
  hand=m[0]
  run.step(m,e=>{if(e.type===Happens.Refusal&&e.side&&e.index===run.s[24]){eye.ranOut(e.side)}if(e.type===Happens.Refusal)stops++;if(e.type===Happens.TakeOff){eye.jumped();jumped++}})
  if(i%15===0){asks=eye.look(s,hand,run.path,run.j,c.g[s[25]<0?0:s[24]],c.mode===2);if(asks){told+=.125;first||=s[0]/120}}
 }
 return {first,told,jumped,stops,off:eye.off,time:run.s[0]/120,status:run.s[29],eye}
}
const rings=[...stops.keys()].flatMap(site=>coursesAt(site).filter(c=>c.mode===0||c.mode===3).filter((_,k)=>k===(site*3)%7)),ring=rings.filter((_,i)=>i%6===0),land=trails.filter((_,i)=>i%4===0)
let alarms=0,rode=0,came=0,latest=0
for(const c of [...ring,...land]){
 const field=c.mode===2,lost=ride(c,'never',field?60:30)
 // Since riding 35 he goes straight on where nobody steers. Who comes to the first fence that way and is stopped there has not left the line.
 assert.ok(lost.first||lost.jumped>1||lost.stops&&!lost.off,`${c.name}: beside the line for ${lost.off.toFixed(0)} s and no word`);latest=Math.max(latest,lost.first)
 const told=ride(c,'told',field?150:95);if(told.jumped>2)came++;
 const good=ride(c,'good',field?150:95);alarms+=good.told;rode+=good.time
 console.log(`${c.name.slice(0,24).padEnd(25)} silent: told after ${lost.first.toFixed(1)} s. obeying: ${told.jumped} of ${c.g.length} jumps, ends ${told.status}. well: ${good.told.toFixed(1)} s of words in ${good.time.toFixed(0)}, ${good.jumped} jumps`)
}
// Past a fence on its left and on its right, and back to it with nothing but the words. The
// horse is a point here that canters and turns, on every course there is, and the boards stop
// him, 86 metres apart or as far as they stand in a wider ring. He rides at the number as soon as nothing more is said.
let past=0,back=0,slow=0
for(const c of [...rings,...trails])for(const [k,g] of c.g.entries())for(const side of [-1,1]){
 if(!g.k||g.part>1)continue
 const s=new Float32Array(200),eye=new Astray(),W=Math.max(43,floorOf(c).half-1),L=Math.max(58,floorOf(c).north-1),path=suggested(c),field=c.mode===2,v=field?8:6;s[19]=-1;s[25]=9;s[4]=v
 s[1]=g.p[0]+6*g.d[0]+side*5*g.d[1];s[2]=g.p[1]+6*g.d[1]-side*5*g.d[0];s[3]=Math.atan2(g.d[0],g.d[1]);if(!field&&(Math.abs(s[1])>W-1||Math.abs(s[2])>L-1))continue
 let j=nearest(path,g.p[0],g.p[1],0,path.length),over=0,asks:ReturnType<Astray['look']>
 eye.look(s,0,path,j,g,field);eye.ranOut(side)
 for(let i=1;i<60*120&&!over;i++){
  s[0]=i;j=nearest(path,s[1],s[2],j);if(i%15===0)asks=eye.look(s,.5,path,j,g,field)
  const e=angle(Math.atan2(g.p[0]-s[1],g.p[1]-s[2])-s[3]),turn=asks?asks.turn*.7:Math.max(-1,Math.min(1,2*e))
  s[3]+=turn*(field?.85:1)/120;const was=(s[1]-g.p[0])*g.d[0]+(s[2]-g.p[1])*g.d[1];s[1]+=Math.sin(s[3])*v/120;s[2]+=Math.cos(s[3])*v/120
  if(!field){s[1]=Math.max(-W,Math.min(W,s[1]));s[2]=Math.max(-L,Math.min(L,s[2]))}
  const x=s[1]-g.p[0],y=s[2]-g.p[1];if(was<0&&x*g.d[0]+y*g.d[1]>=0&&Math.abs(x*g.d[1]-y*g.d[0])<g.w/2-.2&&Math.cos(s[3])*g.d[1]+Math.sin(s[3])*g.d[0]>.75)over=i/120
 }
 past++;if(over){back++;slow=Math.max(slow,over)}else console.log('not back:',c.name,k,side,g.p.map(v=>v.toFixed(0)).join(),g.d.map(v=>v.toFixed(1)).join())
}
console.log({courses:ring.length+land.length,came,alarms,rode:Math.round(rode),latest,past,back,slow})
assert.ok(came>=ring.length,'whoever obeys gets on');assert.ok(alarms<rode*.004,'whoever rides well is left alone');assert.ok(latest<22);// In the real rings the fences stand in each other's way more often than in ours before them: there it was one of a hundred.
assert.ok(back>past*.97,`${past-back} of ${past} do not find back`)
