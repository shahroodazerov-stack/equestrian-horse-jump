// Lays out the courses for the halls that are smaller than the other rings:
// eleven to thirteen efforts and short turns on 44 by 100 m in Paris and on
// 50 by 90 m in Geneva. Every course is ridden by a near-perfect and by a good
// rider before it is accepted. The same seeds give the same courses.
//   npx tsx tools/courses/small.ts > content/small-plans.json
import {len,type Course,type P} from '../../content/courses'
import {off} from '../../content/distances'
import {raised} from '../../content/classes'
import {masters,type Plan} from '../../content/masters'
import {planned as floors} from '../../content/small'
import {skills} from '../riding/players'
import {clear,round} from '../riding/round'
const {PI,cos,sin,atan2,asin,hypot,abs,floor,min,max}=Math
let seed=1;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
const pick=<T,>(a:readonly T[])=>a[floor(r()*a.length)],int=(a:number,b:number)=>a+floor(r()*(b-a+1))
const once=(route:P[],p:P)=>{const R=(1.8+3.3)**2;let near=false,n=0;for(const q of route){const x=q[0]-p[0],y=q[1]-p[1],h=x*x+y*y<R;if(h&&!near&&++n>1)return false;near=h}return n===1}
// Straight runs between the bends, as the course builder joins them.
function straights(turns:number[][]){
 const [x,,q,h]=turns[0];let at:P=[x+h*q,-47],heading=PI/2;const out:{at:P,d:P,l:number}[]=[]
 for(let j=0;j<=turns.length;j++){
  const d:P=[cos(heading),sin(heading)]
  if(j===turns.length){out.push({at,d,l:abs(d[1]*45-at[1])});break}
  const [a,b,q1,h1]=turns[j],t=heading-PI/2*h1,to:P=[a+q1*cos(t),b+q1*sin(t)]
  if((to[0]-at[0])*d[0]+(to[1]-at[1])*d[1]<3)return
  out.push({at,d,l:len(at,to)})
  if(j+1<turns.length){const [x2,y2,q2,h2]=turns[j+1],D=hypot(x2-a,y2-b),k=(q2*h2-q1*h1)/D;if(abs(k)>.97)return;heading=atan2(y2-b,x2-a)-asin(k)}else heading=-PI/2
  const t2=heading-PI/2*h1;if(((t2-t)*h1+4*PI)%(2*PI)>4.6)return
  at=[a+q1*cos(t2),b+q1*sin(t2)]
 }
 return out
}
type Kind={bends:number[],efforts:[number,number],long:[number,number],hard:boolean,tall:number}
const kinds:Record<string,Kind>={
 masters:{bends:[5,5,6],efforts:[12,13],long:[400,540],hard:false,tall:130},
 challenge:{bends:[5,6,6,7],efforts:[13,15],long:[450,690],hard:true,tall:0},
 round:{bends:[4,5],efforts:[11,12],long:[350,480],hard:false,tall:130},
 sprint:{bends:[3,4],efforts:[7,9],long:[250,360],hard:false,tall:125}
}
function fill(clear:boolean[][],hard:boolean){
 const rows:number[][]=[];let treble=0,double=0
 for(const [i,open] of clear.entries()){
  const row:number[]=[],end=open.length-1,ok=(s:number)=>!!open[s]
  let s=int(10,i?13:18);for(let k=0;k<14&&!ok(s);k++)s++
  while(ok(s)){
   row.push(s)
   const want=r(),gap=hard?int(9,12):11
   if(want<(hard?.45:.3)&&ok(s+gap)&&double+treble<3){s+=gap;row.push(s);double++;if(want<.08&&!treble&&ok(s+11)){s+=11;row.push(s);treble++;double--}}
   let next=s+pick(hard?[15,15,15,18]:[15,15,18,18,22]);for(let k=0;k<6&&next<=end&&!ok(next);k++)next++
   s=next
  }
  rows.push(row)
 }
 return {rows,treble,double}
}
let name=0
const fair=(c:Course,k:Kind)=>{
 const q=k.tall?raised({...c,id:c.id+'-'+name++},k.tall):c,near=[1,2,3,4,5,6].map(s=>round(q,skills.near,{seed:s}));if(near.filter(clear).length<5||near.some(x=>x.stops||x.status!==1))return false
 const good=[1,2,3,4,5,6].map(s=>round(q,skills.good,{seed:s}));return good.filter(clear).length>=2&&good.every(x=>x.status===1)
}
function layout(site:number,kind:string){
 const k=kinds[kind],{half,north}=floors[site];seed=site*7919+Object.keys(kinds).indexOf(kind)*104729+17
 const stats:Record<string,number>={},no=(s:string)=>{stats[s]=(stats[s]??0)+1};let told=Date.now()
 for(let tries=0;tries<4e7;tries++){
  if(Date.now()-told>15000){told=Date.now();console.error(site,kind,tries,JSON.stringify(stats))}
  const n=pick(k.bends),turns:number[][]=[],wide=half-3.4
  let up=1,hand=r()<.5?-1:1
  for(let j=0;j<n;j++){
   const q=int(8,10);turns.push([int(floor(-wide+q),floor(wide-q)),up>0?int(2,floor(north-3.4-q)):int(-54+q,-14),q,hand])
   if(j<n-1&&r()<.45)hand=-hand
   up=r()<.9?-up:up
  }
  const [x,,q,h]=turns[0];if(abs(x+h*q)>wide-1||turns.at(-1)![1]<0){no('start');continue}
  const runs=straights(turns);if(!runs){no('join');continue}
  if(runs.at(-1)!.l<30){no('short');continue}
  let bare:Course;try{bare=masters([turns as Plan[0],turns.map(()=>[]).concat([[]])],site,'','',k.hard,false,true)}catch{no('throw');continue}
  if(!bare.route.every(([x,y])=>abs(x)<=wide&&y>=-54.5&&y<=north-3.4)){no('legal');continue}
  if(bare.len<k.long[0]||bare.len>k.long[1]){no('len');continue}
  const way=bare.route.filter((_,i)=>i%3===0),open=runs.map(({at,d,l},i)=>{const end=l-(i===runs.length-1?11:8),out:boolean[]=[];for(let s=0;s<=end;s++)out.push(s>=10&&once(way,[at[0]+d[0]*s,at[1]+d[1]*s]));return out})
  if(open.flat().filter(Boolean).length<k.efforts[0]*5){no('crowded');continue}
  for(let i=0;i<40;i++){
   const {rows,treble,double}=fill(open,k.hard),fences=rows.flat().length
   if(fences<k.efforts[0]||fences>k.efforts[1]||double+treble<(kind==='sprint'?1:2)||rows.at(-1)!.length<1){no('fences');continue}
   const c=masters([turns as Plan[0],rows],site,'','',k.hard,false,true),g=c.g.slice(1,-1)
   if(g.some(q=>q.part>3)||!g.every(q=>once(c.route,q.p))){no('pass');continue}
   // Between two fences on one line a whole number of strides, and never two fences closer than the wings are wide.
   if(g.some((q,i)=>{const o=g[i-1];if(!o||o.d[0]*q.d[0]+o.d[1]*q.d[1]<.9995)return false;return off(len(o.p,q.p)-o.l)>.05})){no('stride');continue}
   if(g.some((q,i)=>g.some((o,j)=>j>i&&len(o.p,q.p)<6.6))){no('close');continue}
   if(!fair(c,k)){no('ride');continue}
   return {turns,rows,len:Math.round(c.len),efforts:fences}
  }
 }
 throw Error('No course for '+site+' '+kind)
}
const out:Record<string,Record<string,unknown>>={},only=process.argv[2]
for(const site of Object.keys(floors).map(Number)){if(only&&+only!==site)continue;out[site]={};for(const kind of Object.keys(kinds)){const m=layout(site,kind);out[site][kind]={turns:m.turns,rows:m.rows};console.error(site,kind,m.len+' m',m.efforts+' efforts',m.turns.length+' turns')}}
void [min,max]
console.log(JSON.stringify(out).replace(/("\w+":\{"turns")/g,'\n $1')+'')
