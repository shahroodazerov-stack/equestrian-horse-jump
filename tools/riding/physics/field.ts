// How hard the country is: riders as a game has them, over all courses of mode 2,
// each ride in the weather of another day and behind another number of horses.
// npx tsx tools/riding/physics/field.ts [n=8] [who=gallop,first,beginner,good,near] [horse=plain|bold|Orion] [course=xc-alps] [dry] [why] [tune=name:value,name:value]
// n rides a course and horse. RIDE=/tmp/x.wasm takes another build.
import {fork} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {Core,Happens,St,module,neutral,row,head,type Traits} from './lib'
import {dice,type Dice} from '../../../content/people'
import {causeOf,packAssists,presets,type Assists} from '../../../content/ride-events'
import {horseNamed} from '../../../content/horses'
import {xc,type Course,type P} from '../../../content/courses'
import {trails} from '../../../content/country'
import {forecast} from '../../../web/light/conditions'
import {groundOf} from '../../../web/ride/ground'
import {newest} from '../../../web/riding-core'
import {ahead,angle,empty,followLine,nearest,type Controls} from '../../../web/sim'
import {Hands,type Timing} from '../hands'

const bold:Traits={power:75,scope:75,care:55,courage:85,temper:60,stamina:85,stride:60,trust:75}
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x)),bell=(r:Dice)=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())
type Skill={name:string,help:Assists,line:boolean,react:number,half:number,see:number,clock:number,wander:number,forget:number,sets:number,eye:boolean,asks:boolean,body?:Timing}
const none:Assists={eye:0,takeOff:false,balance:false,seat:false}
// The same people as in tools/riding/players.ts. `sets`: how well he brings him back before a fence, 0 to 1.
export const skills:Record<string,Skill>={
 gallop:{name:'only gallops, no help',help:none,line:true,react:.25,half:0,see:0,clock:0,wander:0,forget:0,sets:0,eye:false,asks:false},
 first:{name:'only gallops, help of a new player',help:presets.club,line:true,react:.25,half:0,see:0,clock:0,wander:0,forget:0,sets:0,eye:false,asks:false},
 beginner:{name:'beginner, all help',help:presets.guided,line:true,react:.45,half:0,see:0,clock:.2,wander:0,forget:.25,sets:.45,eye:false,asks:false},
 good:{name:'good',help:presets.club,line:false,react:.25,half:.2,see:.07,clock:.08,wander:.22,forget:.05,sets:1,eye:true,asks:true,body:{beat:.035,fold:.06}},
 near:{name:'near-perfect',help:presets.expert,line:false,react:.12,half:.02,see:.007,clock:.008,wander:.03,forget:.005,sets:1,eye:true,asks:true,body:{beat:.012,fold:.015}}
}
// The pace at which a fence of this kind is jumped, metres a second. Brush is
// galloped, timber wants a shorter stride, banks, ditches and steps a canter with power.
const pace=[8.6,8,6.8,8.1,7.6,8.7,8.1,7.2]
export function handOf(c:Course,k:Skill,seed:number){
 const r=dice('country',k.name,c.id,seed),path=c.route
 let j=0,next=-1,eye=0,late=0,skip=false,asked=-1,askAt=0,drift=0,stops=0,back=0,trim=0,hands=[0,0,0],mean=[0,0,0]
 const past:Float32Array[]=[],own=dice('body',k.name,c.id,seed);let body:Hands|undefined
 return (s:Float32Array):Controls=>{
  const m=empty(),t=s[0];m[6]=packAssists(k.help)
  past.push(s.slice(0,156));if(past.length>70)past.shift()
  const o=past[Math.max(0,past.length-1-Math.round(k.react*120))]
  j=nearest(path,s[1],s[2],j)
  const own25=s[St.Aids]>0&&!!k.body
  if(s[24]!==next){next=s[24];eye=r()<k.half?(r()<.5?-.5:.5):k.see*bell(r);late=k.clock*bell(r);skip=r()<k.forget;asked=-1}
  // Stopped: back ten metres and come again.
  if(s[28]!==stops){stops=s[28];back=120*13}
  if(back>0){back--;m[5]=back>120?64:0;if(back>120*12)m[5]=4;return m}
  drift+=-drift/180+k.wander*Math.sqrt(2/180)*bell(r)
  if(k.line)m[0]=Math.round(followLine(s,path,j)*1000)/1000
  else{
   const d=Math.max(2.4,s[4]*(s[4]>8?1.12:.9)),n=c.g[s[24]],e=n?(n.p[0]-s[1])*n.d[0]+(n.p[1]-s[2])*n.d[1]:0
   // His eyes are on a narrow fence, so he rides to the middle of it and square, not along the track.
   const looks=own25&&n&&n.w<2.6&&e>1&&e<24,to=e-d*.8,at=(x:number):P=>[n.p[0]-n.d[0]*x,n.p[1]-n.d[1]*x]
   const p=looks?at(to):ahead(path,j,d),q=looks?at(to-1):ahead(path,j,d+1),dir=Math.atan2(q[0]-p[0],q[1]-p[1]),x=p[0]+drift*Math.cos(dir)-s[1],y=p[1]-drift*Math.sin(dir)-s[2]
   m[0]=Math.round(clip(2*Math.sin(angle(Math.atan2(x,y)-s[3]))/Math.hypot(x,y)*s[4]/Math.min(1.21,5.95/Math.max(1,s[4])),-1,1)*64)/64
  }
  if(s[5]<4&&s[19]<0&&t%30===0)m[5]|=1
  // He sees a fence before his horse looks at it, and a narrow one before he is straight.
  const g=c.g[s[24]],far=o[20]===s[24]?o[21]:own25&&g?Math.hypot(g.p[0]-o[1],g.p[1]-o[2]):99,left=o[St.Left],stride=Math.max(3,o[9]||5)
  if(k.sets&&t%Math.round(k.react*120)===0&&g){
   const at=pace[g.k]+(g.k===3&&g.h<.8?-.6:0)-(own25?clip((2.6-g.w)/.7)*1.1:0),cruise=c.len/c.limit*1.06,near=far<(k.eye?44:26)&&!skip
   const want=near?mix(cruise,at,k.sets):cruise,fill=near?.7*k.sets:0,bal=o[11]
   if(s[19]<0&&k.eye)trim=clip(trim+(want*(1+.06*hands[1])-o[4])*.06,-.4,.4)
   const push=clip((want/9.5-1)/.435+trim+(near?.23:0),-.7,.6)
   let open=0
   if(k.eye&&left>.6&&left<6.5&&o[20]===s[24]){
    const e=o[St.Miss]/stride+eye*clip((left-1.2)/2.3,.15),miss=e-Math.round(e)
    open=clip(hands[1]+miss/(Math.max(.8,left-.4)*.12),-1,1)
   }
   mean=[clip(.75*fill+push+(o[St.LookHow]>.25?.4:0),-1,1),open,clip(.75*fill-push+(bal<.62&&!skip?.5:0),0,1)]
   // Too fast for this fence: he sits up and takes back, and has his leg free for the last strides.
   const fast=o[4]-want;if(own25&&near&&far<(g.w<2.6?34:24)&&fast>.3&&(left<0||left>1.6))mean=[-clip(fast*.7),Math.min(0,open),clip(.4+.5*fast)]
  }
  hands=hands.map((v,i)=>v+clip(mean[i]-v,-5/120,5/120))
  for(const i of [0,1,2])m[i+1]=Math.round(hands[i]*32)/32
  // From version 25 on leg, hand and seat are his own.
  if(s[St.Aids]&&k.body){
   body??=new Hands(k.help,k.body,()=>bell(own))
   body.ride(s,m,[m[1],m[2],m[3]],s[20]===s[24]&&s[St.Left]>=0&&s[St.Left]<1.6)
  }
  if(k.asks&&g&&s[20]===s[24]&&s[St.Left]>=0&&s[St.Left]<1.5&&(asked!==s[24]||t-askAt>60)&&s[St.Left]/Math.max(1.2,s[10])<(body?.2:.26)+late){m[5]|=8;asked=s[24];askAt=t}
  return m
 }
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const stable:Record<string,Traits>={plain:neutral,bold}
const courses=[xc,...trails]
export type Cell={n:number,home:number,clear:number,jumped:number,down:number,off:number,out:number,stops:number,wet:number,stumbles:number,slips:number,touch:number,time:number,left:number,empty:number,fences:number,deep:number,right:number,why:Record<string,number>}
const blank=():Cell=>({n:0,home:0,clear:0,jumped:0,down:0,off:0,out:0,stops:0,wet:0,stumbles:0,slips:0,touch:0,time:0,left:0,empty:0,fences:0,deep:0,right:0,why:{}})
type Job={who:string,horse:string,n:number,course?:string,dry?:boolean,tune?:Record<string,number>}
const day=(c:Course,i:number,dry?:boolean)=>dry?c:{...c,conditions:forecast(c,i*7919+c.g.length)} as Course
export function one(wasm:WebAssembly.Module,c:Course,k:Skill,traits:Traits,seed:number,tune?:Record<string,number>,each?:(s:Float32Array,m:Controls)=>void){
 const core=new Core(wasm,c,{traits,seed,ground:groundOf(c,newest(c.mode))}),s=core.state,hand=handOf(c,k,seed),events:any[]=[]
 if(tune)core.tune(tune)
 while(!s[29]&&s[0]<120*c.limit*2){const m=hand(s);core.step(m,e=>{if(e.type!==Happens.Step)events.push(e)});each?.(s,m)}
 return {s,events}
}
async function work(job:Job,part:number,of:number){
 const wasm=await module(),out=blank(),k=skills[job.who],traits=stable[job.horse]??{...neutral,...horseNamed(job.horse)!.traits};let turn=0
 for(const base of courses)for(let i=1;i<=job.n;i++){
  if(job.course&&base.id!==job.course||turn++%of!==part)continue
  const c=day(base,i,job.dry),{s,events}=one(wasm,c,k,traits,i,job.tune),has=(t:number)=>events.filter(e=>e.type===t)
  const late=has(Happens.TimeFaults).reduce((a,e)=>a+e.value,0),because=(w:string)=>{out.why[w]=(out.why[w]??0)+1}
  out.n++;out.home+=+(s[29]===1);out.jumped+=+(s[29]===1&&s[27]-late<=0);out.clear+=+(s[29]===1&&!s[27]);out.down+=+(s[29]===5);out.off+=+(s[29]===8);out.out+=+(![1,5,8].includes(s[29]))
  out.stops+=has(Happens.Refusal).length;out.wet+=has(Happens.Water).length;out.stumbles+=has(Happens.Stumble).length;out.slips+=has(Happens.Slip).length;out.touch+=new Set(has(Happens.Rattle).map(e=>e.index)).size
  out.time+=s[29]===1?s[26]/c.limit:0;out.left+=s[29]===1?s[St.Tank]:0;out.empty+=+(has(Happens.Empty).length>0)
  for(const e of has(Happens.TakeOff)){out.fences++;out.deep+=+(e.jump.call==='deep');out.right+=+(e.jump.call==='right')}
  const g=(e:any)=>['','','','timber','bank','brush','ditch'][c.g[e.index]?.k]??''
  for(const e of has(Happens.Refusal))because('stop '+g(e)+' '+causeOf(e))
  if(s[29]===5){const e=has(Happens.Solid)[0],jump=has(Happens.TakeOff).at(-1);because('DOWN '+g(e)+' '+(e?.cause?causeOf(e):'')+' ('+jump?.jump.cause+(s[St.Tank]<.3?', empty':'')+(jump.jump.off<-.5?', deep':jump.jump.off>.6?', long':'')+')')}
  if(s[29]===8)because('OFF '+causeOf(has(Happens.RiderFall)[0]))
  if(s[29]===1&&late)because('late')
 }
 return out
}
const join=(a:Cell,b:Cell)=>{for(const k in b){const v=b[k as 'n'],t=a as any;if(typeof v==='number')t[k]+=v;else for(const q in v as any)t[k][q]=(t[k][q]??0)+v[q]}return a}
const self=fileURLToPath(import.meta.url)
if(process.send)process.once('message',async({jobs,part,of}:{jobs:Job[],part:number,of:number})=>{const out:Cell[]=[];for(const j of jobs)out.push(await work(j,part,of));process.send!(out,()=>process.exit())})
export async function field(jobs:Job[],of=Number(process.env.JOBS??4)){
 const parts=await Promise.all(Array.from({length:of},(_,part)=>new Promise<Cell[]>((ok,no)=>{const p=fork(self,[],{execArgv:process.execArgv.length?process.execArgv:['--import','tsx']});p.once('message',m=>ok(m as Cell[]));p.once('exit',n=>n&&no(Error('Worker ended with '+n)));p.send({jobs,part,of})})))
 return jobs.map((_,i)=>parts.reduce((a,b)=>join(a,b[i]),blank()))
}
if(!process.send&&process.argv[1]===self){
 const o:Record<string,string>=Object.fromEntries(process.argv.slice(2).map(a=>{const i=a.indexOf('=');return i<0?[a,'1']:[a.slice(0,i),a.slice(i+1)]}))
 const tune=o.tune?Object.fromEntries(o.tune.split(',').map(a=>{const [k,v]=a.split(':');return [k,Number(v)]})):undefined
 const jobs:Job[]=(o.who??'gallop,beginner,good,near').split(',').flatMap(who=>(o.horse??'plain,bold').split(',').map(horse=>({who,horse,n:Number(o.n??8),course:o.course,dry:!!o.dry,tune})))
 const t=Date.now(),cells=await field(jobs),pc=(x:number,of:number)=>(100*x/Math.max(1,of)).toFixed(0)+' %'
 console.log(head('rider','horse','rides','home','clear at the fences','clear and in time','horse down','rider off','out','stops','wet feet','stumbles','slips','fences touched','time used','left at the end','ran empty','deep / right / long','why'))
 jobs.forEach((j,i)=>{const c=cells[i];console.log(row(skills[j.who].name,j.horse,String(c.n),pc(c.home,c.n),pc(c.jumped,c.n),pc(c.clear,c.n),pc(c.down,c.n),pc(c.off,c.n),pc(c.out,c.n),c.stops/c.n,c.wet/c.n,c.stumbles/c.n,c.slips/c.n,c.touch/c.n,c.time/Math.max(1,c.home),c.left/Math.max(1,c.home),pc(c.empty,c.n),[c.deep,c.right,c.fences-c.deep-c.right].map(x=>(100*x/c.fences).toFixed(0)).join(' / '),Object.entries(c.why).sort((a,b)=>b[1]-a[1]).slice(0,o.why?20:5).map(([w,n])=>w+' '+n).join(', ')))})
 console.log(((Date.now()-t)/1000).toFixed(0)+' s')
}
