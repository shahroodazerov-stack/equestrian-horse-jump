// Every number of the report against the event it came from, with rounds from
// the real simulation: ridden well, with one mistake, and with many.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {schooling,xc,type Course} from '../../content/courses'
import {lessons} from '../../content/lessons'
import {Happens,type Jump as Told} from '../../content/ride-events'
import {account,askedOf,inkOf,nameOf,runUp,stations} from '../../web/interface/account'
import {frame,labels,plan,runs} from '../../web/interface/plan'
import {ridden} from '../../web/interface/ridden'
import {choices,sentences,speak,weigh,type Scene} from '../../web/interface/trainer'
import {Run} from '../../web/run'
import {rand} from '../../web/mesh'
import {empty} from '../../web/sim'
import type {Ride} from '../../web/vault'
import {ride,wasm,type Style} from './rider'
const near=(a:number|undefined,b:number,by:number,what:string)=>assert.ok(a!==undefined&&Math.abs(a-b)<=by,`${what}: ${a} is not ${b}`)
const r=rand(5),gp=(site:number,track:number)=>visit(coursesAt(site)[track],site,site%6,false)
const courses=[lessons[1],schooling,gp(15,0),gp(19,3),gp(6,1),gp(9,2),trails[1]]
const faulty=():Style=>{const at=new Map<number,number>();return {early:f=>{if(!at.has(f))at.set(f,r()<.3?.55+.8*r():.25);return at.get(f)!}}}
const styles:Style[]=[{},faulty(),faulty(),{fatigue:.85},{aids:c=>{c[2]=1}},{steer:(v,s)=>s[21]>7&&s[21]<16&&s[20]%2?v+.55:v}]
const rides:Ride[]=courses.flatMap(c=>styles.map(q=>ride(c,(c.circuit?.mount??1)%3,q)))
const scene=(q:Ride,more:Partial<Scene>={}):Scene=>({course:q.c,horse:'Orion',status:q.result.status,time:q.result.time,limit:q.c.limit,lesson:-1,...more})
let jumps=0,numbers=0,again=0,silent=0
for(const q of rides){
 const a=account(q,[],wasm),c=q.c,name=c.id
 // The same ride once more, step by step, as the only witness.
 const run=new Run(wasm,c,q.horse,q.help,q.fatigue,q.start,q),path:[number,number][]=[[run.s[1],run.s[2]]],far=[0]
 while(run.s[0]<q.ticks&&!run.finished){run.step(empty());path.push([run.s[1],run.s[2]]);far.push(far.at(-1)!+Math.hypot(path.at(-1)![0]-path.at(-2)![0],path.at(-1)![1]-path.at(-2)![1]))}
 const start=q.events.find(e=>e.type===Happens.Start)!,end=q.events.find(e=>e.type===Happens.Finish)
 const ups=q.events.filter(e=>e.type===Happens.TakeOff)
 assert.equal(a.jumps.filter(j=>j.lift).length,ups.length,name+': one row for each take-off')
 for(const j of a.jumps){
  jumps++
  const up=j.lift;if(!up)continue
  assert.equal(j.fence,nameOf(c,up.index));assert.equal(j.pace,up.approach![0]);assert.equal(j.balance,up.approach![1]);assert.equal(j.side,up.approach![3])
  near(j.metres,far[up.tick]-far[start.tick],.05,name+' '+j.fence+' metres ridden')
  const mine=q.events.filter(e=>e.index===up.index&&e.tick>=up.tick&&e.tick<up.tick+200),touch=mine.filter(e=>e.type===Happens.Rattle),fall=mine.filter(e=>[Happens.Rail,Happens.Water,Happens.Refusal].includes(e.type as 6))
  assert.equal(j.faults,fall.reduce((n,e)=>n+e.value,0));assert.equal(j.word==='rail',mine.some(e=>e.type===Happens.Rail))
  if(touch.length){const low=Math.min(j.fore??9,j.hind??9);near(low,-Math.max(...touch.map(e=>e.value)),.0001,name+' '+j.fence+' touched')}
  else for(const v of [j.fore,j.hind])if(v!==undefined)assert.ok(v>-.03,`${name} ${j.fence}: nothing touched, and yet ${v}`)
  // Where the rider asked: from the step with the aid to the take-off.
  if(j.out!==undefined){const ask=q.steps.filter(s=>s.input[5]&8&&s.tick<=up.tick).at(-1)!;near(j.out,far[up.tick]-far[ask.tick],.25,name+' '+j.fence+' asked')}
  if(j.since!==undefined){const land=q.events.filter(e=>e.type===Happens.Landing&&e.tick<up.tick).at(-1)!;near(j.since,(up.tick-land.tick)/120,.001,'since the landing')}
  assert.ok(j.straight!<=far[up.tick]+.5)
 }
 if(q.result.status===1)assert.equal(+(a.jumps.reduce((n,j)=>n+j.faults,0)+a.timeFaults).toFixed(3),+q.result.score.toFixed(3),name+': the rows add up to the result')
 // One fence again: time to see it, and never put down in the air or on a take-off.
 for(const j of a.jumps){
  const goal=j.lift?.tick??j.tick,from=runUp(a.jumps,j),before=a.jumps.map(k=>k.lift?.tick??k.tick).filter(t=>t<goal-10)
  again++
  assert.ok(from===1||goal-from>=5*120&&goal-from<=15*120,`${name} ${j.fence}: taken up ${(goal-from)/120} s before`)
  if(from>1)for(const t of before)assert.ok(from<=t-3*120||from>=t+.9*120,`${name} ${j.fence}: taken up ${(from-t)/120} s after a take-off`)
 }
 // From fence to fence it is the whole ride, no second and no metre missing.
 if(end){
  near(a.sections.reduce((n,s)=>n+s.seconds,0),q.result.time,.03,name+' seconds')
  near(a.sections.reduce((n,s)=>n+s.ridden,0),far[end.tick]-far[start.tick],.2,name+' metres')
  near(a.sections.reduce((n,s)=>n+s.planned,0),c.len,.02*c.len,name+' planned metres')
  for(const s of a.sections){const e=s.to==='F'?end:q.events.filter(e=>e.type===Happens.TakeOff&&String(c.g[e.index].num)===s.to&&c.g[e.index].part<2).at(-1)!;assert.equal(Math.round(s.at+s.seconds*120),e.tick)}
 }
 // What she says holds numbers of this ride only.
 const facts=new Set<string>(),put=(v:number,...d:number[])=>d.forEach(k=>facts.add(v.toFixed(k)))
 for(const j of a.jumps){
  put(c.g[j.index].num,0);put(Math.round(c.g[j.index].h*100)/100,2);put(c.g[j.index].l,2)
  if(j.lift){const [v,b,,o]=j.lift.approach!;put(v*60,0);put(b*100,0);put(Math.abs(o)*100,0)}
  for(const v of [j.fore,j.hind,j.off])if(v!==undefined)put(Math.abs(v)*100,0)
  for(const v of [j.out,j.early,j.since])if(v!==undefined)put(v,1)
  if(j.straight!==undefined)put(Math.max(1,j.straight),0)
  if(j.touched!==undefined)put(Math.max(1,(.031-j.touched)*1000),0)
 }
 put(a.asked*60,0);put(a.extra,0);put(a.timeFaults,0);put(1.31,2);put(.42,2);put(c.limit-q.result.time,0);put(60*c.len/q.result.time,0)
 const pace=c.len/(q.result.time-1.31),half=a.jumps.slice(0,Math.ceil(a.jumps.length/2));put(60*half.reduce((n,j)=>n+j.pace!,0)/half.length,0)
 for(const s of a.sections){put(s.seconds,1);put(s.ridden,0);for(const v of [pace,a.asked])put(s.planned/v,1);for(const n of [s.from,s.to])facts.add(n)}
 for(let more=0;more<a.jumps.length;more++)put(more,0)
 for(const s of [scene(q),scene(q,{place:3,gap:1.31,pace}),scene(q,{place:1}),scene(q,{waiting:true})]){
  // A round with a mistake in it gets a sentence, one without may pass in silence.
  const said=speak(a,s);assert.ok(said||!a.jumps.some(j=>j.faults)&&!a.timeFaults,name+': nothing to say about '+q.result.status+' '+a.jumps.map(j=>j.fence+' '+j.word+' '+j.why+' '+j.faults).join(', '))
  if(!said){silent++;continue}
  if(process.env.READ)console.log('  '+said.text)
  assert.ok(!/undefined|NaN|!|\s{2}|\.\./.test(said.text),said.text)
  for(const n of said.text.replace(/(\d+)[ABC]\b/g,'$1').match(/\d+(\.\d+)?/g)??[]){numbers++;assert.ok(facts.has(n),`${name}: where does ${n} come from? ${said.text}`)}
  assert.ok(/\d/.test(said.text),'No fact: '+said.text);assert.ok(said.text.split(/\s+/).length<=26,'Too long: '+said.text)
 }
 // The drawing has every fence and the whole line.
 const line=a.line.filter(p=>p.tick>=start.tick),svg=plan(c,line,a.asked,new Map(a.jumps.filter(j=>j.faults).map(j=>[j.index,'down' as const])))
 assert.equal((svg.match(/class="jump/g)??[]).length,c.g.filter(g=>!g.alt).length);assert.ok(!/NaN|undefined/.test(svg))
 assert.equal((svg.match(/class="jump down"/g)??[]).length,new Set(a.jumps.filter(j=>j.faults&&!c.g[j.index].alt).map(j=>j.index)).size,'Every fence that fell is red')
 const ink=runs(line,a.asked);assert.equal(ink[0].from,0);assert.equal(ink.at(-1)!.to,line.length-1);ink.slice(1).forEach((k,i)=>assert.equal(k.from,ink[i].to))
}
console.log(`${rides.length} rounds, ${jumps} rows and ${numbers} numbers of the trainer lead back to their events, ${silent} times she says nothing, ${again} fences ridden again from a quiet moment`)

// One mistake at every other fence is one matter, and she names it as a pattern: first what
// fell, and then where the same was wrong and nothing fell.
{
 // The old riding needs room to turn. In London's real size the rails fall in the turns; here nothing but the early poles goes wrong.
 const c=gp(19,0),q=ride(c,1,{early:f=>f%4===1?1.2:.25}),a=account(q,[],wasm),top=weigh(a)[0]
 assert.equal(top.matter,'early');assert.ok(new Set(top.jumps.map(j=>j.index)).size>1)
 const down=a.jumps.filter(j=>j.faults).length,said=speak(a,scene(q))!;assert.match(said.id,down>1?/^many-early/:/^one-early/);assert.match(said.text,/The same at .+ where nothing fell\.$/)
 for(const j of top.jumps)assert.ok(said.text.includes(j.fence),`${j.fence} is missing: ${said.text}`)
 assert.equal(choices({...a,jumps:a.jumps.map(j=>top.jumps.includes(j)?{...j,word:'rail',faults:4}:j)} as typeof a,scene(q))[0].kinds[0][0],'many')
}
// Against your own best round, fence by fence.
{
 const c=gp(5,1),slow=ride(c,2,{aids:k=>{k[2]=-.6}}),fast=ride(c,2),a=account(slow,[slow,fast],wasm),b=account(fast,[fast,slow],wasm)
 assert.deepEqual(a.better,{score:fast.result.score,time:fast.result.time});assert.ok(a.sections.every(s=>s.best!==undefined))
 near(a.sections.reduce((n,s)=>n+s.best!,0),fast.result.time,.03,'The best round adds up as well')
 near(b.sections.reduce((n,s)=>n+s.best!,0),slow.result.time,.03,'and the other way round')
 assert.equal(account(fast,[fast],wasm).better,undefined)
}
// The report of revision 22 is read as it stands, back and front apart.
{
 const c=gp(15,1),q=ride(c,1),up=q.events.filter(e=>e.type===Happens.TakeOff)[3],jump:Told={index:up.index,call:'long',off:.41,cause:'distance',forward:6.2,up:3.1,takeOff:2.6,landing:2.2,peak:.5,top:-.2,fore:.17,hind:.04,impulsion:.7,balance:.66,landed:.6,aid:.1,strides:5,saved:true}
 q.version=22 as typeof q.version;q.events.splice(q.events.indexOf(up)+2,0,{...up,type:Happens.Jumped,tick:up.tick+110,value:.4,jump})
 const old=account(Object.assign({...q},{version:21}),[],wasm),j=old.jumps.find(k=>k.index===up.index)!
 assert.deepEqual([j.off,j.fore,j.hind,j.pace,j.strides,j.why,j.word],[.41,.17,.04,6.2,5,'long','lucky'])
}
// Old rides open on the new paper as well.
let old=0
for(const f of readdirSync('tests/traces')){
 const all=JSON.parse(readFileSync('tests/traces/'+f,'utf8'))
 for(const q of [all.rides??all].flat() as Ride[]){
  if(!q.c?.g||!q.events||q.c.mode===1||!q.steps)continue
  const core=q.version>4?wasm:new WebAssembly.Module(readFileSync('public/ride-v4.wasm')),a=account(q,[],core)
  assert.ok(a.jumps.every(j=>Number.isFinite(j.tick)));plan(q.c,a.line,a.asked,new Map());speak(a,scene(q));old++
 }
}
assert.ok(old>2)
// Sentences: one for each matter, no two alike.
assert.ok(sentences.length>=40&&sentences.length<=99,sentences.length+' sentences');assert.equal(new Set(sentences.map(q=>q.id)).size,sentences.length);assert.equal(new Set(sentences.map(q=>q.text.toString())).size,sentences.length)
// Numbers on the plan of every course: inside the frame, clear of each other.
let plans=0
for(const c of [...stops.flatMap((_,i)=>coursesAt(i)),...lessons,...trails,xc] as Course[]){
 const b=frame(c,c.mode===2?340:250),way=c.route.map((p,i)=>({x:p[0],y:p[1],speed:6,tick:i,metres:i})),all=labels(c,b,way);plans++
 for(const q of all)assert.ok(q.x-q.w/2>=0&&q.y-q.h/2>=0&&q.x+q.w/2<=b.w&&q.y+q.h/2<=b.h,`${c.id}: ${q.text} leaves the plan`)
 all.forEach((p,i)=>all.slice(i+1).forEach(q=>assert.ok(Math.abs(p.x-q.x)>(p.w+q.w)/2-.5||Math.abs(p.y-q.y)>(p.h+q.h)/2-.5,`${c.id}: ${p.text} lies on ${q.text}`)))
 const at=stations(c);c.g.forEach((g,i)=>{if(i&&!g.alt&&!c.g[i-1].alt)assert.ok(at[i]>at[i-1],c.id+': the fences come in order')})
}
assert.equal(inkOf(4,5),'slower');assert.equal(inkOf(5.5,5),'steady');assert.equal(inkOf(7,5),'faster');assert.ok(askedOf(lessons[0],0)>5)
// A detour is only blamed for what it cost: four metres are not the reason for being six seconds late.
{
 const q=rides.find(q=>q.c.limit&&q.result.status===1)!,a={...account(q,undefined,wasm),jumps:[],timeFaults:2.4,seconds:q.c.limit+6,sections:[]},say=(extra:number)=>speak({...a,extra},scene(q))!.text
 assert.doesNotMatch(say(4),/too many/);assert.match(say(4),/2\.4 faults for the time/);assert.match(say(60),/You rode 60 m too many/)
}
{
 // A stop has no take-off, so the distance to it is not known. It is still what cost most, and
 // not the rails that shook. A stop whose cause nobody knows is named as well.
 const q=rides.find(q=>q.c.limit&&q.result.status===1)!,a=account(q,undefined,wasm),[one,two,three]=a.jumps,lucky={word:'lucky',why:'landing',faults:0,touched:.01} as const
 const said=(why:'distance'|'none')=>speak({...a,done:true,clear:false,timeFaults:0,jumps:[{...one,...lucky},{...two,word:'stop',why,faults:20,off:undefined},{...three,...lucky}]},scene(q))!.text
 assert.equal(said('distance'),`Stop at ${two.fence}. Make the last six strides shorter or longer.`);assert.equal(said('none'),`Stop at ${two.fence}.`)
 // With faults for the time alone it is the time, however many rails shook.
 const slow={...a,done:true,clear:false,timeFaults:3.6,seconds:q.c.limit+9,jumps:[{...one,...lucky},{...three,...lucky}]};assert.match(speak(slow,scene(q))!.text,/^3\.6 faults for the time/)
 assert.match(speak({...slow,timeFaults:0,seconds:q.c.limit-5},scene(q))!.text,/rattled and stayed/)
}
// Where fences have fallen the page names every one of them with its reason, and none that stood.
{
 const q=rides.find(q=>q.c.limit&&q.result.status===1&&q.c.g.filter(g=>g.k).length>=7)!,a=account(q,undefined,wasm),j=a.jumps,stood=(i:number)=>({...j[i],word:'lucky',why:'landing',faults:0,touched:.01} as const),fell=(i:number,why:'landing'|'deep'|'leg',more={})=>({...j[i],word:'rail',why,faults:4,...more} as const)
 const say=(jumps:unknown[])=>speak({...a,done:true,clear:false,timeFaults:0,jumps:jumps as typeof j},scene(q))!.text,n=j.map(k=>k.fence)
 const evening=say([stood(0),fell(1,'landing'),stood(2),fell(3,'deep',{off:-.87}),fell(4,'landing'),stood(5)])
 assert.equal(evening,`Still flat from the fence before at ${n[1]} and ${n[4]}. Sit back as soon as you land. Also down: ${n[3]} (87\u00a0cm too close).`)
 assert.match(say([stood(0),fell(1,'landing',{since:1.2,before:n[0]}),stood(2),stood(3)]),new RegExp(`^Rail at ${n[1]}\\. The canter was still flat`),'One that fell is no pattern, however many shook')
 assert.match(say([fell(0,'leg'),{...fell(1,'deep',{off:-.4}),word:'stop',faults:20}]),new RegExp(`^Stop at ${n[1]}\\..*Also down|^Stop at ${n[1]}\\..*Down: ${n[0]} \\(a lower jump without your leg\\)`))
 assert.doesNotMatch(say([fell(1,'deep',{off:-.4}),stood(4)]),/Also/)
}
{
 let bad=0
 for(const q of rides)if(q.result.status===1){
  const a=account(q,[],wasm),down=[...new Set(a.jumps.filter(k=>k.word==='rail').map(k=>k.fence))];if(!down.length)continue
  bad++;const text=speak(a,scene(q))!.text;if(down.length<6)for(const f of down)assert.match(text,new RegExp(`(^|[^\\d])${f}(?![\\dA-C])`),`${q.c.id}: ${f} fell, and the page says: ${text}`)
 }
 assert.ok(bad>5,'rounds with rails down')
}
// Whoever stands for a moment and then canters off has a first piece of one point only. No drawn way may begin in its middle.
{
 const line=Array.from({length:60},(_,i)=>({x:i*.5,y:0,speed:i===9?90:6,tick:i*12,metres:i*.5})),drawn=ridden(schooling,line,6,new Set(),-1)
 assert.equal(runs(line,6)[0].to,runs(line,6)[0].from,'The first piece is one moment')
 for(const [,d] of JSON.stringify(drawn).matchAll(/class=\\"way \w+\\" d=\\"([^"]*)/g))assert.match(d,/^M/)
}
console.log(`${old} old rides open, ${sentences.length} sentences, numbers clear of each other on ${plans} plans`)
