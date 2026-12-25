// The fence at home that goes up a hole while the ride goes on. First the engine: nothing
// else changes when it does, the horse jumps the new height, and the pole falls from it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {rising} from '../../content/home'
import {neutral,type Mount} from '../../content/horse'
import {Happens,St,packAssists,presets,type Jump} from '../../content/ride-events'
import {setWorld} from '../../web/physics/module'
import {Run} from '../../web/run'
import {empty,type Controls} from '../../web/sim'
import {HomeRide,lap,mounted,ridden,round} from '../../web/yard/homeride'
import {beginAt,hole,knownOf,met,ownRing,startAt,tallOf,took,type Went} from '../../web/yard/hole'
import {moment,sound} from '../../web/yard/life'
import {lifeFor} from '../../web/yard/origin'
import {marksOf} from '../../web/yard/years'
import {slateOf} from '../../content/yard/box'
import {newHeight} from '../../content/yard/hole'
import {sentence} from '../../content/yard/diary'

const print=process.env.PRINT==='1',V=26,h=packAssists(presets.guided,V)
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const wasm=new WebAssembly.Module(readFileSync(`public/ride${V}.wasm`))
function out(mount:Mount={...neutral}){
 const run=new Run(wasm,mounted(),0,h,0,0,undefined,{version:V,mount});run.line=round();run.follow=true
 const home=new HomeRide(run),jumps:{i:number,h:number,j:Partial<Jump>}[]=[],falls:{tick:number,i:number,h:number}[]=[]
 const tick=()=>{const c=empty(),s=run.s;c[6]=h;c[1]=.25;if(s[5]<3&&s[0]%60===4)c[5]=1;run.step(c as Controls,e=>{home.event(e);if(e.type===Happens.Jumped&&e.jump)jumps.push({i:e.index,h:run.course.g[e.index].h,j:e.jump});if(e.type===Happens.Rail)falls.push({tick:e.tick,i:e.index,h:run.course.g[e.index].h})});home.step()}
 return {run,s:run.s,tick,jumps,falls}
}
// --- The search for a round runs on a thread of its own and rides over the same fences. The
// tables of the languages wait for a file while they load, which no such thread can do.
{
 const r=await build({entryPoints:['web/career/watch/worker.ts'],bundle:true,write:false,format:'esm',metafile:true,logLevel:'error',external:['node:*']})
 assert.deepEqual(Object.keys(r.metafile.inputs).filter(f=>f.startsWith('content/text')),[],'No text in the search for a round')
}
// --- Building the same course again every two seconds changes no bit of the ride.
{
 const a=out(),b=out();for(let t=0;t<120*40;t++){a.tick();b.tick();if(t%240===100)(b.run.sim as unknown as {rebuilt(q?:number[][]):void}).rebuilt(b.run.rec.built)
  for(let k=0;k<192;k++)if(!Object.is(a.s[k],b.s[k]))assert.fail(`tick ${t} number ${k}: ${a.s[k]} and ${b.s[k]}`)}
 assert.ok(a.jumps.length>1);console.log('Built again 20 times on the way: the same ride to the last bit,',a.jumps.length,'jumps')
}
// --- The same approach, and just before it the pole goes to another height.
const strong:Mount={...neutral,power:78,scope:78,care:70,courage:75}
const over=(cm:number,mount=strong)=>{const q=out(mount);for(let t=0;t<120*3;t++)q.tick();q.run.setFence(rising,cm/100);for(let t=0;t<120*30&&!q.jumps.some(j=>j.i===rising);t++)q.tick();return {...q,first:q.jumps.find(j=>j.i===rising)}}
{
 const [low,high]=[110,140].map(cm=>over(cm));if(print)console.log(low.first,high.first)
 assert.equal(low.first!.h,1.1);assert.equal(high.first!.h,1.4)
 assert.ok(high.first!.j.peak!>low.first!.j.peak!+.15,`He goes up ${low.first!.j.peak!.toFixed(2)} m and ${high.first!.j.peak!.toFixed(2)} m`)
 console.log('Body over 1.10 up by',low.first!.j.peak!.toFixed(2),'m, over 1.40 by',high.first!.j.peak!.toFixed(2),'m, upwards',low.first!.j.up!.toFixed(2),'and',high.first!.j.up!.toFixed(2),'m/s')
}
// --- A pole at 1.40 falls from 1.40. A horse at its limit goes round and round until one goes.
{
 for(const [cm,power] of [[110,24],[140,50]]){const q=out({...neutral,power,scope:power,care:10,courage:99,trust:99});for(let t=0;t<120*3;t++)q.tick()
  q.run.setFence(rising,cm/100);q.run.line=lap();q.run.j=0;for(let t=0;t<120*300&&!q.falls.some(f=>f.i===rising);t++)q.tick()
  const f=q.falls.find(f=>f.i===rising),{rails}=q.run,n=q.jumps.filter(j=>j.i===rising).length;assert.ok(f,`${cm} never falls in ${n} jumps`);for(let t=0;t<240;t++)q.tick()
  const ys=[-30,0,20,40,80,200].map(d=>rails.at(rising,0,f.tick+d)?.y??cm/100)
  assert.ok(Math.abs(ys[0]-cm/100)<.03&&ys.at(-1)!<.6,`${cm}: ${ys.map(y=>y.toFixed(2))}`);console.log('A pole at',(cm/100).toFixed(2),'m falls at jump',n+1,ys.map(y=>y.toFixed(2)).join(' '))
 }
}
// --- Hole by hole, in the ride itself: nobody sees the pole go up, and it goes up after every clear one.
{
 const run=new Run(wasm,mounted(),0,h,0,0,undefined,{version:V,mount:strong});run.line=round();run.follow=true
 const home=new HomeRide(run,140),up:[number,number,number][]=[],g=run.course.g[rising],s=run.s;assert.equal(g.h,1.15)
 home.raised=cm=>{const x=g.p[0]-s[1],y=g.p[1]-s[2],d=Math.hypot(x,y);up.push([cm,s[0]/120,(x*Math.sin(s[3])+y*Math.cos(s[3]))/d]);assert.ok(d>14&&s[64+rising]===0);assert.equal(g.h,cm/100)}
 for(let t=0;t<120*200;t++){const c=empty();c[6]=h;c[1]=.25;if(s[5]<3&&t%60===4)c[5]=1;run.step(c as Controls,e=>home.event(e));home.step();if(up.length===4){home.keep();break}}
 assert.deepEqual(up.map(u=>u[0]),[120,125,130,135]);assert.ok(up.every(u=>u[2]<-.45),'He looks the other way');const every=(up[3][1]-up[0][1])/3;assert.ok(every<32,'One round takes '+every)
 const at=home.hole!;for(let t=0;t<120*30;t++){const c=empty();c[6]=h;c[1]=.25;run.step(c as Controls,e=>home.event(e));home.step()}
 assert.ok(home.hole!.tries===at.tries+1&&home.hole!.cm===135&&g.h===1.35&&home.hole!.best===135,'It stays where the rider wants it, and counts');console.log('From one hole to the next',every.toFixed(1),'s')
}
// --- What the rules say.
{
 const go=(...w:Went[])=>w.reduce(met,beginAt(120));assert.equal(startAt(120),95);assert.equal(startAt(120,135),110);assert.equal(hole,5)
 assert.equal(go('clear','clear').cm,105);assert.equal(go('clear','rail').cm,100);assert.ok(!go('clear','rail').shut);assert.equal(go('rail','clear','rail').cm,100)
 const two=go('clear','clear','clear','rail','rail','clear','clear');assert.ok(two.shut&&two.cm===110&&two.best===110,'Two rails and it stays, and one may still jump it')
 assert.ok(!go('stop','rail','rail').shut,'Low ones are for warming up');assert.ok(go('clear','clear','clear','clear','stop').shut);assert.equal(met({...beginAt(165),cm:175},'clear').cm,175)
}
// --- What stays.
{
 const at=moment(2,24),l=lifeFor({id:1,look:0,age:9,scope:140,grade:115,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none']} as never,11,at-20),was=ridden(l,at,240,9)!
 const good={...beginAt(115),cm:135,best:130,last:'clear' as Went,tries:9,asked:4},over={...good,last:'rail' as Went,tries:11,asked:7}
 const a=took(was,at,good,true),b=took(was,at,over,true),again=took(a,at,{...good,best:125},false);assert.ok(sound(a)&&sound(b)&&sound(again))
 assert.deepEqual(tallOf(a),[130,at,0,at]);assert.ok(a.trust>was.trust+1&&b.trust<was.trust&&a.body.legs>b.body.legs,'A good one at the end is worth more than one more height')
 assert.equal(again.trust,a.trust,'Trust is won once a week');assert.deepEqual(tallOf(again),[130,at,0,at],'A lower day takes nothing away')
 const later=took(a,at+11,{...good,best:135},true);assert.deepEqual(tallOf(later),[135,at+11,130,at]);assert.equal(took(was,at,beginAt(115),true),was)
 assert.equal(newHeight(tallOf(a)!),'1.30\u00a0m at home');assert.equal(newHeight(tallOf(later)!),'1.35\u00a0m at home, 5 cm more than in June')
 assert.equal(sentence(later.diary.at(-1)!),'1.35\u00a0m at home.');assert.deepEqual(slateOf({name:'x',sex:0,age:9},later,at+11).rows[0],['At home','1.35\u00a0m',''])
 assert.equal(marksOf(later,at+12,'x').filter(m=>m.line.includes('at home')).length,1);assert.equal(tallOf(l),undefined);assert.equal(tallOf({...l,tall:['x']} as never),undefined)
 // Good weeks at this fence are kept, a bad end costs one, and it goes when nobody asks for it.
 let k=was;for(let w=0;w<5;w++)k=took(k,at+w,good,true);assert.equal(knownOf(k,at+4),5);assert.equal(knownOf(took(k,at+5,over,true),at+5),4);assert.equal(knownOf(took(k,at+4,good,false),at+4),5,'Once a week');assert.equal(knownOf(k,at+6),5);assert.equal(knownOf(k,at+10),3);assert.equal(knownOf(k,at+60),0);assert.ok(sound(k))
 assert.equal(knownOf({...k,upright:['x',2]} as never,at),0);assert.ok(ownRing({...neutral},5).power>neutral.power+5&&ownRing({...neutral},0).power===neutral.power)
 console.log(newHeight(tallOf(later)!),'| trust after a clear one',(a.trust-was.trust).toFixed(1),'after a rail',(b.trust-was.trust).toFixed(1),'| legs',(a.body.legs-was.body.legs).toFixed(1),(b.body.legs-was.body.legs).toFixed(1))
}
