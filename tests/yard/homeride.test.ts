// The free ride at home on the newest riding: nobody ends it. It goes round by itself
// as long as the help steers, any fence may come next, a fence from behind and many
// stops are only stops, and after a fall one gets on again at the gate.
import assert from 'node:assert/strict'
import {dice} from '../../content/people'
import {readFileSync} from 'node:fs'
import {Happens,St,packAssists,presets} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {setWorld} from '../../web/physics/module'
import {Run} from '../../web/run'
import {angle,empty,type Controls} from '../../web/sim'
import {rideFrom} from '../../web/interface/lesson-again'
import {HomeRide,mayRide,mounted,ridden,rode,round,warmth} from '../../web/yard/homeride'
import {moment,sound,type Life} from '../../web/yard/life'
import {lifeFor} from '../../web/yard/origin'

const print=process.env.PRINT==='1',V=26
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const wasm=new WebAssembly.Module(readFileSync(`public/ride${V}.wasm`))
function out(help:keyof typeof presets,mount={...neutral}){
 const h=packAssists(presets[help],V),run=new Run(wasm,mounted(),0,h,0,0,undefined,{version:V,mount});if(help==='guided'){run.line=round();run.follow=true}
 const home=new HomeRide(run),seen:number[]=[]
 const tick=(m:Partial<Record<number,number>>={})=>{const c=empty();c[6]=h;for(const [k,v] of Object.entries(m))c[+k]=v!;run.step(c as Controls,e=>{seen.push(e.type);home.event(e)});home.step()}
 return {run,home,seen,tick,s:run.s}
}
// --- Hands off. He goes round, over everything that stands there, for five minutes.
{
 const {run,home,s,tick,seen}=out('guided');let far=0
 for(let t=0;t<120*300&&!run.finished;t++){tick({1:.25,...(s[5]<3&&t%60===4?{5:1}:{})});far=Math.max(far,Math.abs(s[1])/45,Math.abs(s[2])/60);if(print&&t%2400===0)console.log(t/120,s[1].toFixed(0),s[2].toFixed(0),'v',s[4].toFixed(1),'jumps',home.jumps,'rails',home.rails,'stops',home.stops,'falls',home.falls,'tank',s[St.Tank].toFixed(2),'trust',s[St.Trust].toFixed(2),'heat',s[St.Heat].toFixed(2))}
 assert.equal(s[29],0);assert.ok(home.jumps>14&&home.stops<2&&!home.falls&&far<.97&&s[St.Tank]>.39)
 console.log('Five minutes hands off:',home.jumps,'jumps',home.rails,'rails',home.stops,'stops',home.falls,'falls, tank',s[St.Tank].toFixed(2),'status',s[29],'out',far.toFixed(2))
}
// --- From behind, straight at the middle of it. He goes round it or stops, and nothing is over.
for(const pace of [2,3])for(const n of [2,3]){
 const {run,home,s,tick}=out('guided'),{p,d}=run.course.g[n];run.follow=false;run.line=undefined
 const w=n===2?[[-25,20],[0,42],[22,24]]:[[-25,-20],[-22,-36],[-6,-34]];let k=0,near=99
 for(let t=0;t<120*60&&!run.finished;t++){
  const a_=(s[1]-p[0])*d[0]+(s[2]-p[1])*d[1],to=k<3?w[k]:[p[0]+d[0]*(a_-7),p[1]+d[1]*(a_-7)];if(k<3&&Math.hypot(to[0]-s[1],to[1]-s[2])<9)k++
  tick({0:Math.max(-1,Math.min(1,angle(Math.atan2(to[0]-s[1],to[1]-s[2])-s[3])*1.6)),1:s[5]<pace?0:.1,...(s[5]<pace&&t%60===4?{5:1}:s[5]>pace&&t%30===4?{5:2}:{})})
  if(k===3){near=Math.min(near,Math.hypot(s[1]-p[0],s[2]-p[1]));if(a_<-4||home.stops)break}
 }
 console.log('From behind at',pace,'fence',n,':',home.stops,'stops, nearest',near.toFixed(1),'m, status',s[29])
 assert.equal(s[29],0)
}
// --- A hand that knows nothing: steers and presses as it comes, for four minutes.
for(const [seed,help] of [[1,'guided'],[2,'club'],[3,'expert']] as const){
 const {run,home,s,tick}=out(help),r=dice(seed,1);let steer=0,leg=0,hand=0,why='',most=0
 for(let t=0;t<120*240&&!why;t++){
  if(t%70===0){steer=r()<.45?0:(r()*2-1)*(r()<.3?1:.45);leg=r()<.6?.4:0;hand=r()<.2?.7:0}
  tick({0:steer,1:leg,3:hand,5:(s[5]<3&&t%50===4?1:0)|(t%50<9?8:0)});most=Math.max(most,s[28])
  why=home.ended
 }
 console.log('Seed',seed,help,':',(s[0]/120).toFixed(0)+' s',home.jumps,'jumps',home.rails,'rails',home.stops,'stops',home.falls,'falls',why||'goes on','tank',s[St.Tank].toFixed(2),'trust',s[St.Trust].toFixed(2))
 assert.notEqual(why,'over','Only a fall ends it');if(why)assert.ok(home.falls>0||s[29]===5)
}
// --- After a fall he stands at the gate again, with everything he had.
{
 const {run,home,s,tick}=out('guided');for(let t=0;t<120*25;t++)tick({1:.25,...(s[5]<3&&t%60===4?{5:1}:{})})
 rideFrom(run,0);home.again()
 assert.deepEqual([s[0],s[1],s[2],s[4],s[29]],[0,-30,-51.5,0,0]);const n=home.jumps;for(let t=0;t<120*25;t++)tick({1:.25,...(s[5]<3&&t%60===4?{5:1}:{})})
 assert.ok(home.jumps>n&&!s[29]);console.log('On again at the gate')
}
// --- Who stands ready for it, and what stays: once a week, after a minute, and only a little.
{
 const at=moment(2,10),l=lifeFor({id:1,look:0,age:9,scope:140,grade:115,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none']} as never,11,at)
 assert.ok(mayRide(l,at)&&mayRide(l,at,{fresh:35}));assert.ok(!mayRide(l,at,{fresh:34})&&!mayRide(l,at,{hurt:{until:3}})&&!mayRide({...l,body:{...l.body,legs:49}},at)&&!mayRide({...l,born:at-52*3},at),'Tired, lame or too young')
 assert.equal(ridden(l,at,59,4),undefined);const once=ridden(l,at,60,4)!
 assert.ok(sound(once)&&rode(once,at)&&!rode(once,at+1)&&once.trust>l.trust&&once.trust<=l.trust+1.0001);assert.deepEqual(once.diary.at(-1),[at,'rode',4])
 assert.equal(ridden(once,at,600,30),undefined,'More of it is for joy');assert.ok(ridden(once,at+1,60,0));assert.equal(ridden({...once,did:[at,7]} as Life,at,61,0)!.did![1],15)
 const n=l.skill.map((v,i)=>Math.abs(once.skill[i]-v));assert.ok(Math.max(...n)<1.5,'One easy day, no more: '+n)
 assert.equal(warmth(10,.2),0);assert.ok(warmth(130,.88)<warmth(300,.5)&&warmth(9e3,0)<=.62)
 console.log('Once a week: trust',(once.trust-l.trust).toFixed(1),'skills up to',Math.max(...n).toFixed(2))
}
