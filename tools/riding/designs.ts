// How the courses of the landscapes ride, one by one: who gets home on the
// straight way and who on the longer one, and which fence costs the most.
//   npx tsx tools/riding/designs.ts [n=6] [who=good,beginner] [horse=plain,bold] [land=autumn,alps] [way=direct,wide] [why]
// The riders and the weather are those of tools/riding/physics/field.ts.
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {handOf,skills,type one} from './physics/field'
import {Core,Happens,St,module,neutral,type Traits} from './physics/lib'
import {causeOf} from '../../content/ride-events'
import {forecast} from '../../web/light/conditions'
import {label,suggested,type Course} from '../../content/courses'
import {trails} from '../../content/country'
import {groundOf} from '../../web/ride/ground'
import {newest} from '../../web/riding-core'
import {angle,empty,type Controls} from '../../web/sim'

const bold:Traits={power:75,scope:75,care:55,courage:85,temper:60,stamina:85,stride:60,trust:75}
// Whoever takes the longer way meets only its fences.
export const longer=(c:Course):Course=>({...c,route:suggested(c,true),g:c.g.filter((g,i)=>!c.g[i+1]?.alt).map(g=>({...g,alt:0}))})
// The rider of field.ts goes on to the next fence when his horse has run past
// one, and is sent home for it. This one rides a loop and comes again.
export const lap:typeof one=(wasm,c,k,traits,seed,_tune,each)=>{
 const core=new Core(wasm,c,{traits,seed,ground:groundOf(c,newest(c.mode))}),s=core.state,hand=handOf(c,k,seed),events:any[]=[],seen=new Float32Array(s.length);let past=0,marks:[number,number][]=[]
 while(!s[29]&&s[0]<120*c.limit*2){
  seen.set(s);seen[28]-=past;let m:Controls=hand(seen)
  if(marks.length){
   const [x,v]=marks[0],a=x-s[1],b=v-s[2],d=Math.hypot(a,b),t=s[0];m=empty();m[6]=1
   m[0]=Math.max(-1,Math.min(1,2*Math.sin(Math.max(-1.5,Math.min(1.5,angle(Math.atan2(a,b)-s[3]))))/Math.min(d,6)*Math.max(2,s[4])/Math.min(1.21,5.95/Math.max(1,s[4]))))
   // He trots, because a loop between two related fences has no room for a canter.
   if(s[5]<2&&t%30===0)m[5]|=1;if(s[4]>4)m[3]=.5
   if(d<2.2||d<6&&a*Math.sin(s[3])+b*Math.cos(s[3])<0)marks.shift()
  }
  core.step(m,e=>{
   if(e.type!==Happens.Step)events.push(e)
   if(e.type===Happens.Refusal&&(e as any).side){
    past++;const g=c.g[e.index],a=c.g[s[24]],side=Math.sign((s[1]-g.p[0])*g.d[1]-(s[2]-g.p[1])*g.d[0])||1,at=(q:typeof g,f:number,x:number):[number,number]=>[q.p[0]+f*q.d[0]+x*q.d[1],q.p[1]+f*q.d[1]-x*q.d[0]]
    // The loop stays clear of the fence before: whoever jumps that one again is out.
    const last=c.g.filter(q=>q.num<a.num).at(-1)!,room=Math.min(52,Math.hypot(last.p[0]-a.p[0],last.p[1]-a.p[1]))-9
    marks=[at(g,2,side*(g.w/2+7)),at(g,-7,side*(g.w/2+8)),at(a,-room*.6,side*8),at(a,-room-1,side*3),at(a,-room+5,0)]
   }
  });each?.(s,hand as never)
 }
 return {s,events}
}
export type Tally={n:number,home:number,clear:number,intime:number,time:number,down:number,off:number,out:number,stops:number,at:Record<string,number>}
export async function ride(land:string,wide:boolean,who:string,horse:string,from:number,n:number):Promise<Tally>{
 const base=trails.find(t=>t.land===land)!,way=wide?longer(base):base,wasm=await module(),q:Tally={n:0,home:0,clear:0,intime:0,time:0,down:0,off:0,out:0,stops:0,at:{}}
 for(let i=from;i<from+n;i++){
  const c={...way,conditions:forecast(base,i*7919+base.g.length)} as Course,{s,events}=lap(wasm,c,skills[who],horse==='bold'?bold:neutral,i),late=events.filter(e=>e.type===Happens.TimeFaults).reduce((a,e)=>a+e.value,0)
  const home=s[29]===1,mark=(i:number,why:string)=>{const g=c.g[i],t=(g?label(g):'?')+' '+why;q.at[t]=(q.at[t]??0)+1}
  q.n++;q.home+=+home;q.clear+=+(home&&s[27]-late<=0);q.intime+=+(home&&!s[27]);q.time+=home?s[26]/c.limit:0;q.down+=+(s[29]===5);q.off+=+(s[29]===8);q.out+=+![1,5,8].includes(s[29])
  for(const e of events)if(e.type===Happens.Refusal||e.type===Happens.RunOut){if(e.type===Happens.Refusal)q.stops++;mark(e.index,(e.type===Happens.RunOut?'past ':'stop ')+causeOf(e))}
  if(s[29]===5)mark(events.filter(e=>e.type===Happens.TakeOff).at(-1)?.index??0,'down');if(s[29]===8)mark(s[St.Next]??0,'off')
  if(![1,5,8].includes(s[29]))mark(s[24],"ended "+s[29])
 }
 return q
}
const self=fileURLToPath(import.meta.url)
if(process.argv[1]===self){
 const o:Record<string,string>=Object.fromEntries(process.argv.slice(2).map(a=>{const i=a.indexOf('=');return i<0?[a,'1']:[a.slice(0,i),a.slice(i+1)]}))
 if(o.job){const [land,way,who,horse,from,n]=o.job.split(':');console.log(JSON.stringify(await ride(land,way==='wide',who,horse,+from,+n)))}
 else{
  const list=(k:string,d:string)=>(o[k]??d).split(','),n=+(o.n??6),jobs=list('land',trails.map(t=>t.land).join(',')).flatMap(land=>list('way','direct,wide').flatMap(way=>list('who','good,beginner').flatMap(who=>list('horse','plain,bold').map(horse=>[land,way,who,horse,1,n].join(':')))))
  const out=new Map<string,Tally>(),queue=[...jobs]
  await Promise.all(Array.from({length:+(process.env.JOBS??3)},async()=>{for(let j=queue.shift();j;j=queue.shift())out.set(j,await new Promise<Tally>((ok,no)=>{let text='';const p=spawn(process.execPath,['--import','tsx',self,'job='+j],{stdio:['ignore','pipe','inherit']});p.stdout.on('data',d=>text+=d);p.on('close',k=>k?no(Error(j)):ok(JSON.parse(text)))}))}))
  const pc=(x:number,of:number)=>(100*x/Math.max(1,of)).toFixed(0).padStart(3)+' %'
  console.log('land       way    rider    horse  home   clear  in time  down   off    out    stops  time  where')
  for(const j of jobs){const [land,way,who,horse]=j.split(':'),q=out.get(j)!;console.log([land.padEnd(10),way.padEnd(6),who.padEnd(8),horse.padEnd(5),pc(q.home,q.n),pc(q.clear,q.n),pc(q.intime,q.n),pc(q.down,q.n),pc(q.off,q.n),pc(q.out,q.n),(q.stops/q.n).toFixed(1),(q.time/Math.max(1,q.home)).toFixed(2),Object.entries(q.at).sort((a,b)=>b[1]-a[1]).slice(0,o.why?20:6).map(([w,k])=>w+' '+k).join(', ')].join('  '))}
 }
}
