// Lays out championship courses for the surveyed venues and rides each of
// them with the simulation before it is accepted. Deterministic: the same
// seeds give the same tracks.  npx tsx tools/courses/search.ts > content/world-plans.json
import {readFileSync} from 'node:fs'
import {masters,type Plan} from '../../content/masters'
import {build,type TourPlan} from '../../content/tour'
import {len,type Course,type P} from '../../content/courses'
import {paceSections,Pace} from '../../content/pace'
import {Run} from '../../web/run'
import {nearest,followLine,empty} from '../../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const from=Number(process.argv[2]??10),to=Number(process.argv[3]??31)
const {PI,cos,sin,atan2,asin,hypot,abs,sign,floor,min}=Math
let seed=1;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
const pick=<T,>(a:readonly T[])=>a[floor(r()*a.length)],int=(a:number,b:number)=>a+floor(r()*(b-a+1))
const legal=(route:P[])=>route.every(([x,y])=>abs(x)<=41.5&&abs(y)<=54.5)
const once=(route:P[],p:P,w:number)=>{const R=(w*.5+3.62)**2;let near=false,n=0;for(const q of route){const x=q[0]-p[0],y=q[1]-p[1],h=x*x+y*y<R;if(h&&!near&&++n>1)return false;near=h}return n===1}
function ride(c:Course,horse:number,forward:boolean){
 const run=new Run(wasm,c,horse,0),zones=paceSections(c)
 while(!run.finished&&run.s[0]<c.limit*140){const m=empty();m[6]=0;if(run.s[0]<3)m[5]=1;if(forward)m[2]=c.mode===3?Number(horse!==1&&abs(run.s[32])<.25):Number(zones[run.j]===Pace.Extend);run.step(m);if(abs(run.s[1])>=41.9||abs(run.s[2])>55.9)return}
 const {status,score,time}=run.finish().result
 return status===1&&!score?time:undefined
}
// A clear round with the pace held steady must miss the gold time, while a
// player who reacts a third of a second late still makes it.
function gold(c:Course){
 const zones=paceSections(c),out:number[]=[]
 const go=(h:number,style:string,delay:number,help:number,auto=false)=>{
  const r=new Run(wasm,c,h,help),s=r.s,past:number[]=[];if(auto)r.follow=true
  let j=0,asked=0,at=-1
  while(!r.finished&&s[0]<c.limit*140&&!s[28]){
   const m=empty();m[6]=help;if(s[0]<3)m[5]=1
   if(!auto){j=nearest(c.route,s[1],s[2],j);m[0]=Math.round(1000*followLine(s,c.route,j))/1000}
   past.push(auto&&s[19]>=0?0:zones[r.j]);const late=past[past.length-1-delay]
   m[2]=Number(style==='rush'||style!=='steady'&&late===Pace.Extend)
   if(style!=='omit'&&s[20]===s[24]&&s[20]>asked&&s[21]<(auto?5.801:4.7)&&c.g[s[20]].part<2){asked=s[20];if(auto)at=s[0]+delay;else m[5]|=8}
   if(at===s[0])m[5]|=8
   r.step(m)
  }
  return {time:s[26],clear:s[29]===1&&!s[27]&&!s[28],bad:!!s[28]||s[27]>0||s[29]>1,status:s[29],refused:r.rec.events.some(e=>e.type===7&&e.index===1)}
 }
 for(const h of [0,1,2]){
  const steady=go(h,'steady',18,1);if(steady.status!==1)return
  const auto=ride(c,h,true);if(!auto)return
  let slow=auto;for(const [d,help,a] of [[36,1,false],[18,2,false],[12,1,true],[24,1,true],[36,1,true],[42,1,true]] as const){const t=go(h,'club',d,help,a);if(!t.clear)return;slow=Math.max(slow,t.time)}
  const target=Math.ceil(slow+.25);if(target>steady.time-.35||target>c.limit)return
  if(!go(h,'rush',18,1).bad||!go(h,'omit',18,1).refused)return
  out.push(target)
 }
 return out
}
// Straight runs between the bends, as the course builder joins them.
function straights(turns:number[][]){
 const [x,,q,h]=turns[0];let at:P=[x+h*q,-47],heading=PI/2;const out:{at:P,d:P,l:number}[]=[]
 for(let j=0;j<=turns.length;j++){
  const d:P=[cos(heading),sin(heading)]
  if(j===turns.length){out.push({at,d,l:abs(d[1]*45-at[1])});break}
  const [a,b,q1,h1]=turns[j],t=heading-PI/2*h1,to:P=[a+q1*cos(t),b+q1*sin(t)]
  if((to[0]-at[0])*d[0]+(to[1]-at[1])*d[1]<3)return
  out.push({at,d,l:len(at,to)})
  if(j+1<turns.length){const [x2,y2,q2,h2]=turns[j+1],D=hypot(x2-a,y2-b),k=(q2*h2-q1*h1)/D;if(abs(k)>.97)return;heading=atan2(y2-b,x2-a)-asin(k)}else heading=b>0?-PI/2:PI/2
  const t2=heading-PI/2*h1;if(((t2-t)*h1+4*PI)%(2*PI)>4.6)return
  at=[a+q1*cos(t2),b+q1*sin(t2)]
 }
 return out
}
const strides=[14,15,15,16,16,18,19,22]
type Runs=NonNullable<ReturnType<typeof straights>>
// Metres along each straight where a fence stands clear of every other line.
function free(all:P[],runs:Runs){
 const route=all.filter((_,i)=>i%3===0)
 return runs.map(({at,d,l},i)=>{const end=l-(i===runs.length-1?11:10),out:boolean[]=[];for(let s=0;s<=end;s++)out.push(s>=11&&once(route,[at[0]+d[0]*s,at[1]+d[1]*s],4.65));return out})
}
function fill(clear:boolean[][],hard:boolean){
 const rows:number[][]=[];let treble=0,double=0
 for(const [i,open] of clear.entries()){
  const row:number[]=[],end=open.length-1,ok=(s:number)=>!!open[s]
  let s=int(11,i?14:19);for(let k=0;k<14&&!ok(s);k++)s++
  while(ok(s)){
   row.push(s)
   const want=r(),gap=hard?int(9,12):11,gap2=hard?int(9,12):11
   if(want<(hard?.34:.26)&&ok(s+gap)){
    s+=gap;row.push(s);double++
    if((want<.13||treble<1&&i>2)&&ok(s+gap2)){s+=gap2;row.push(s);treble++;double--}
   }
   let next=s+pick(strides);for(let k=0;k<9&&next<=end&&!ok(next);k++)next++
   s=next
  }
  rows.push(row)
 }
 return {rows,treble,double}
}
let tick=Date.now()
const stats:Record<string,number>={};const no=(k:string)=>{stats[k]=(stats[k]??0)+1}
function layout(site:number,hard:boolean,taken:Set<string>){
 seed=site*7919+(hard?104729:17)+(hard&&site===31?51217:0) // Barcelona would repeat Tokyo
 for(let tries=0;tries<4e7;tries++){
  if(process.env.STATS&&Date.now()-tick>8000){tick=Date.now();console.error(tries,JSON.stringify(stats))}
  const n=hard?pick([8,8,9]):pick([6,6,7]),turns:number[][]=[]
  let up=1,hand=r()<.5?-1:1
  for(let j=0;j<n;j++){
   const q=int(9,13);turns.push([int(-41+q,41-q),up*int(4,41),q,hand])
   if(j<n-1&&(j===n-2?r()<.3:r()<.45))hand=-hand
   up=r()<.86?-up:up
  }
  const [x,,q,h]=turns[0];if(abs(x+h*q)>35||turns[0][1]<20){no('start');continue}
  if(turns.some(([,y,q])=>abs(y)+q>54))continue
  const runs=straights(turns);if(!runs){no('join');continue}
  const total=runs.reduce((a,v)=>a+v.l,0);if(total<(hard?460:330)||runs.at(-1)!.l<38){no('short');continue}
  let bare:Course;try{bare=masters([turns as Plan[0],turns.map(()=>[]).concat([[]])],site,'','',hard)}catch{no('throw');continue}
  if(!legal(bare.route)){no('legal');continue}
  if(bare.len<(hard?835:605)||bare.len>(hard?1010:780)){no('len');continue}
  const clear=free(bare.route,runs);if(clear.flat().filter(Boolean).length<(hard?215:165)){no('crowded');continue}
  for(let k=0;k<60;k++){
   const {rows,treble,double}=fill(clear,hard),fences=rows.flat().length
   if(fences<(hard?21:18)||fences>(hard?28:23)||double<2||treble<1||treble>3||rows.at(-1)!.length<2){no('fences'+fences);continue}
   const c=masters([turns as Plan[0],rows],site,'','',hard)
   if(!c.g.some(g=>g.k===2)||!c.g.some(g=>g.part===(hard?3:2))){no('water');continue}
   if(c.g.some(g=>g.part>3)||!c.g.every(g=>once(c.route,g.p,g.w))){no('pass');continue}
   if(hard){const zones=paceSections(c);if(!zones.includes(Pace.Extend)||!zones.includes(Pace.Settle))continue;const gaps=new Set(c.g.flatMap((g,j)=>g.part>1?[Math.round(len(g.p,c.g[j-1].p))]:[]));if(gaps.size<2)continue}
   const key=turns.map(t=>Math.round(t[0]/6)+','+Math.round(t[1]/9)).join();if(taken.has(key))continue
   const times=[0,1,2].map(h=>ride(c,h,hard));if(times.some(t=>t===undefined)){no('ride');continue}
   if(!hard&&[0,1,2].some(h=>ride(c,h,true)===undefined&&false))continue
   const medal=hard?gold(c):undefined;if(hard&&!medal){no('gold');continue}
   taken.add(key);return {turns,rows,gold:medal,times:times.map(t=>Math.ceil(t!)),len:Math.round(c.len)}
  }
 }
 throw Error('No course for '+site)
}
function round(site:number,off:boolean){
 seed=site*6151+(off?39916801:23)
 for(let tries=0;tries<2e6;tries++){
  const n=off?3:4,xs=()=>{const a=off?[-32,-3,29]:[-34,-11,12,34];const m=a.map(v=>v+int(off?-3:-2,off?5:2));return r()<.5?m:m.reverse()},south=xs(),north=xs()
  if(sign(south[0]-south[n-1])!==sign(north[0]-north[n-1]))continue
  if(!off&&r()<.7)[north[1],north[2]]=[north[2],north[1]]
  const ends=Array.from({length:n-1},(_,i)=>(i%2?-1:1)*int(off?23:28,38)),stations:number[][]=[]
  for(let i=0;i<n;i++){
   const up=i%2?-1:1,lo=i?abs(ends[i-1])-7:32,hi=i<n-1?abs(ends[i])-9:33,row:number[]=[];let v=-lo+int(0,6),chain=0
   while(v<hi){row.push(v);if(r()<.36&&chain<1&&v+11<hi){v+=11;row.push(v);chain++}v+=pick([15,16,18,19,22,24])}
   stations.push(row.map(v=>v*up))
  }
  const plan:TourPlan=['','',south,north,ends,stations,0]
  let c:Course;try{c=build(plan,site,off)}catch{continue}
  if(!legal(c.route)||c.g.length-2<(off?8:12)||c.g.length-2>(off?11:15)||!c.g.some(g=>g.part===2)||c.g.some(g=>g.part>3))continue
  if(!c.g.every(g=>once(c.route,g.p,g.w))||c.g.some((g,i)=>g.part>1&&abs(len(g.p,c.g[i-1].p)-11)>=.7))continue
  if([0,1,2].some(h=>ride(c,h,off)===undefined))continue
  return {south,north,ends,stations}
 }
 throw Error('No round for '+site)
}
const a=new Set<string>(),b=new Set<string>(),out:Record<string,unknown>={}
if(process.argv[4])for(let site=from;site<=to;site++){const h=layout(site,true,b);out[site]={challenge:h};console.error(site,'|',h.len,h.rows.flat().length,h.times.join('/'),h.gold!.join('/'))}
else for(let site=from;site<=to;site++){
 const m=layout(site,false,a),h=layout(site,true,b),g=round(site,false),s=round(site,true);out[site]={masters:m,challenge:h,round:g,sprint:s}
 console.error(site,m.len,m.rows.flat().length,m.times.join('/'),'|',h.len,h.rows.flat().length,h.times.join('/'),'|',g.stations.flat().length,s.stations.flat().length)
}
console.log(JSON.stringify(out))
