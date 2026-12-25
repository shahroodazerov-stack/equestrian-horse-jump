// The fence at home that goes up a hole, ridden by script: how high a horse of a given
// grade comes, in how many jumps and minutes, and what it costs.
//   npx tsx tools/yard/hole.ts [grades=110,140] [who=pace,beginner,good] [n=6] [minutes=8] [say=1]
//   [known=5] so many good weeks at this fence before
//   [weeks=12] rides it after so many weeks of a plan of the groom (plan=2: poles and flatwork)
import {readFileSync} from 'node:fs'
import {recordOf} from '../../content/horse'
import {pass} from '../../web/yard/week'
import {St,packAssists} from '../../content/ride-events'
import {setWorld} from '../../web/physics/module'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {HomeRide,lap,mounted,ridden,round} from '../../web/yard/homeride'
import {ownRing,took,tallOf} from '../../web/yard/hole'
import {moment} from '../../web/yard/life'
import {lifeFor} from '../../web/yard/origin'
import {settled} from '../../web/yard/record'
import {mountFor} from '../../web/yard/rounds'
import {Rider,skills} from '../riding/players'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const wasm=new WebAssembly.Module(readFileSync('public/ride26.wasm')),o=Object.fromEntries(process.argv.slice(2).map(a=>a.split('=') as [string,string])),at=moment(2,10)
const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/Math.max(1,v.length)
console.log('| grade | hand | highest | jumps | rails | stops | seconds | strength | legs | trust |\n|---|---|---|---|---|---|---|---|---|---|')
for(const grade of (o.grades??'110,140').split(',').map(Number))for(const who of (o.who??'pace,beginner,good').split(',') as (keyof typeof skills)[]){
 const rows:number[][]=[]
 for(let n=0;n<Number(o.n??6);n++){
  let l=lifeFor({id:1+n,look:n%6,age:9,scope:Math.min(165,grade+15),grade,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none']} as never,11+n,at);for(let w=0;w<Number(o.weeks??0);w++)l=pass(l,{away:false,rounds:0,tall:grade/100,plan:Number(o.plan??2)},at-Number(o.weeks)+w)
  const mount=ownRing(mountFor(settled(recordOf({id:1,name:'x',look:l.frame,sex:0,age:9},7),l,at),l,at),Number(o.known??0))
  const skill=skills[who],h=packAssists(skill.help,26),course=mounted(),way=round(),again=lap();for(let k=0;k<40;k++)way.push(...again)
  // The scripted rider knows one way: up the long side and then the lap, again and again.
  const his={...course,route:[[-30,-51.5],[-29.6,-30],...Array.from({length:40},()=>again).flat()] as [number,number][]}
  const run=new Run(wasm,course,0,h,0,0,undefined,{version:26,mount}),home=new HomeRide(run,grade+Number(o.known??0)),s=run.s,log:string[]=[];if(!n&&o.say)console.log(JSON.stringify(mount),'legs',l.body.legs)
  if(skill.line){run.line=round();run.follow=true}
  const man=new Rider(his,skill,n);let q=home.hole!,shutAt=0
  while(!run.finished&&s[0]<120*60*Number(o.minutes??8)){
   let m=empty();if(who==='pace'){m[6]=h;m[1]=.25;if(s[5]<3&&s[0]%60===4)m[5]=1}else{m=man.ride(s);if(s[5]<3&&s[0]%60===4)m[5]|=1}
   run.step(m,e=>home.event(e));home.step()
   if(home.hole!==q){const g=home.hole!;log.push(`${q.cm}${g.last==='clear'?'':g.last==='rail'?' R':' S'}`);q=g;if(q.shut){shutAt=s[0]/120;break}}
  }
  const first=ridden(l,at,home.seconds,home.jumps)??l,now=took(first,at,home.hole!,true);if(o.say)console.log(grade,who,n,log.join(', '),run.finished?'ended '+s[29]:'',tallOf(now))
  rows.push([q.best,q.tries,home.rails,home.stops,shutAt||s[0]/120,s[St.Tank],now.body.legs-first.body.legs,now.trust-l.trust,Number(run.finished)])
 }
 const c=(i:number,d=1)=>mean(rows.map(r=>r[i])).toFixed(d);console.log(`| ${grade} | ${who} | ${c(0,0)} (${Math.min(...rows.map(r=>r[0]))} to ${Math.max(...rows.map(r=>r[0]))}) | ${c(1)} | ${c(2)} | ${c(3)} | ${c(4,0)} | ${c(5,2)} | ${c(6)} | ${c(7)} | ${rows.some(r=>r[8])?'fell '+c(8,2):''}`)
}
