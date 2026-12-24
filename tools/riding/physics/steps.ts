// Steps up, drops and logs above a drop: whether he gets over, how he leaves and
// lands, and whether body and feet go over the edge without a jerk.
//   npx tsx tools/riding/physics/steps.ts [who=plain|brave|careful] [pace=0..1] [n=20]
import {Core,module,neutral,quiet,Happens,St,type RideEvent} from './lib'
import {gate,groundAt,line,type Course,type P,type Step} from '../../../content/courses'
import {packAssists} from '../../../content/ride-events'
const arg=(k:string,d:string)=>process.argv.find(a=>a.startsWith(k+'='))?.slice(k.length+1)??d
const wasm=await module(),n=+arg('n','20'),pace=+arg('pace','.3'),hold=+arg('hold','.3')
const who={plain:neutral,brave:{...neutral,courage:85,power:75},careful:{...neutral,care:85,courage:35}}[arg('who','plain')]!
// Fences and steps along one line, in metres from the start. h of a step is what changes.
type Piece={at:number,log?:number,step?:number,flat?:number}
export function track(pieces:Piece[]):Course{
 const v0=40,steps:Step[]=[],g=[gate([0,v0],[0,1])]
 for(const [i,q] of pieces.entries()){
  const l=q.log?.35:.15
  g.push(gate([0,v0+q.at],[0,1],i+1,q.log??Math.max(0,q.step??0),l,0,0,q.log?3:7,5))
  if(q.step)steps.push({p:[0,v0+q.at+(q.log?l:0)],d:[0,1],w:9,h:q.step,l:.15,flat:q.flat??14,back:12})
 }
 const end=v0+pieces.at(-1)!.at+34;g.push(gate([0,end],[0,1],pieces.length+1))
 const route:P[]=[[0,v0-8]];line(route,[0,end+6])
 return {id:'steps',name:'',mode:2,land:'test',fords:[],night:false,question:'',g,route,spawn:[0,v0-7],yaw:0,len:end-v0,limit:200,steps}
}
const cases:Record<string,Piece[]>={
 'up 0.6':[{at:45,step:.6}],'up 0.9':[{at:45,step:.9}],'up 1.1':[{at:45,step:1.1}],
 'drop 0.6':[{at:45,step:-.6}],'drop 1.0':[{at:45,step:-1}],'drop 1.5':[{at:45,step:-1.5}],
 'log, drop 0.8':[{at:45,log:.9,step:-.8}],'log, drop 1.4':[{at:45,log:.9,step:-1.4}],
 'up, up, 4.2 m':[{at:45,step:.8,flat:18},{at:49.2,step:.8}],'up, up, 6.0 m':[{at:45,step:.8,flat:18},{at:51,step:.8}],'up, log, 9 m':[{at:45,step:.9,flat:22},{at:54,log:.9}]}
// How far two of them may be apart: sweep=up+up, up+log, drop+log, drop+drop, log+up
const sweep=arg('sweep','')
if(sweep){for(const k of Object.keys(cases))delete cases[k];const [a,b]=sweep.split('+'),make=(k:string,at:number):Piece=>k==='up'?{at,step:.8,flat:22}:k==='drop'?{at,step:-.9,flat:22}:{at,log:.95};for(let d=3.5;d<=17;d+=.75)cases[sweep+' '+d.toFixed(2)]=[make(a,45),make(b,45+d)]}
const mean=(a:number[])=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,f=(x:number,k=2)=>Number.isFinite(x)?x.toFixed(k):'-'
console.log('case'.padEnd(16),'home  stop  trip fall  off   from  lands  up   air   fore  hind  tilt  before after  seat  jerk body foot')
for(const [name,pieces] of Object.entries(cases)){
 const c=track(pieces),home:number[]=[],stop:number[]=[],trip:number[]=[],fall:number[]=[],rows:number[][]=[]
 for(let k=1;k<=n;k++){
  const core=new Core(wasm,c,{traits:who,seed:k,ground:{grip:.9,deep:.1}}),s=core.state,all:RideEvent[]=[];let before=0,tilt=0,after=0,body=0,foot=0,was:number[]=[],wasFoot:number[][]=[],seat=1,air=0,landed=0
  const jumps:any[]=[]
  while(!s[29]&&s[0]<120*60){
   const m=quiet();if(s[0]<2)m[5]=1;m[1]=pace;m[3]=s[20]>0&&s[21]<14?hold:0;m[6]=packAssists({eye:2,takeOff:true,balance:true,seat:false})
   const v=s[4],y0=s[19]
   core.step(m,e=>{all.push(e);if(e.type===Happens.Jumped&&e.jump)jumps.push(e.jump)})
   if(y0<0&&s[19]>=0)before=v
   if(s[19]>=0)air++
   if(y0>=0&&s[19]<0){tilt=s[18];landed=s[0]}
   if(landed&&s[0]===landed+60)after=s[4]
   // Height of the trunk above the sea, and of each foot: how fast that changes.
   const now=[s[33]+s[16],...[0,1,2,3].map(i=>s[33]+s[49+4*i])]
   if(was.length&&s[0]>200&&s[21]<8||s[19]>=0||landed&&s[0]<landed+60){
    const speeds=now.map((y,i)=>(y-was[i])*120)
    if(wasFoot.length){body=Math.max(body,Math.abs(speeds[0]-wasFoot[0][0]));for(let i=1;i<5;i++)foot=Math.max(foot,Math.abs(speeds[i]))}
    wasFoot=[speeds]
   }else wasFoot=[]
   was=now;seat=Math.min(seat,s[St.Seat])
   for(let i=0;i<4;i++){const x=s[48+4*i],z=s[50+4*i],dx=Math.sin(s[3]),dz=Math.cos(s[3]),low=s[33]+s[49+4*i]-groundAt(c,s[1]+dx*x+dz*z,s[2]+dz*x-dx*z);if(low<-.02&&process.argv.includes('low'))console.log(name,k,'tick',s[0],'foot',i,f(low),'air',f(s[19]))}
   if(process.argv.includes('trunk')&&k===1&&(s[19]>.8||landed&&s[0]<landed+12))console.log(name,s[0],'air',f(s[19],3),'ground',f(s[33],3),'height',f(s[16],3),'abs',f(s[33]+s[16],3),'tilt',f(s[18],3),'lift',f(s[17],3))
   if(process.argv.includes('say')&&k===1&&s[0]%4===0&&(s[19]>=0||landed&&s[0]<landed+40||s[21]<2.5))console.log(name,s[0],'v',f(s[2]-85),'speed',f(s[4]),'ground',f(s[33]),'height',f(s[16]),'tilt',f(s[18]),'air',f(s[19]),'feet',[0,1,2,3].map(i=>f(s[48+4*i])+'/'+f(s[33]+s[49+4*i]-groundAt(c,s[1],s[2]-3))).join(' '),'mask',s[15])
  }
  if(process.argv.includes('why'))console.log(name,k,all.filter(e=>[7,3,15,22,23,24,25].includes(e.type)).map(e=>e.type+':'+(e.cause??'')).join(' '),'will',f(s[148]),'doubt',f(s[149]),'can',f(s[146]),'need',f(s[147]))
  home.push(+(s[29]===1&&!s[28]));stop.push(s[28]);trip.push(all.filter(e=>e.type===Happens.Stumble).length);fall.push(+(s[29]===5||s[29]===8))
  if(jumps.length){const j=jumps.at(-1);rows.push([j.off,j.takeOff,j.landing,j.up,air/120/jumps.length,j.fore,j.hind,tilt,before,after,seat,0,body,foot])}
 }
 const col=(i:number)=>mean(rows.map(r=>r[i])),top=(i:number)=>Math.max(...rows.map(r=>r[i]))
 console.log(name.padEnd(16),[f(mean(home)),f(mean(stop)),f(mean(trip)),f(mean(fall)),f(col(0)),f(col(1)),f(col(2)),f(col(3)),f(col(4)),f(col(5)),f(col(6)),f(col(7)),f(col(8),1),f(col(9),1),f(col(10)),'',f(top(12),1),f(top(13),1)].map(x=>x.padStart(5)).join(' '))
}
