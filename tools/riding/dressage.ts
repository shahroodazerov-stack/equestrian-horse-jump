// Riders who ride the dressage tests of the game by themselves, for the tests and for setting
// the judge. `asks` rides with help: they ask for each figure, as a player does with the keys
// of the guided ride. `aids` has only what a rider has: eyes, two reins, two legs, weight and
// hip. They look where they go, answer what the horse does ten times a second and know no
// more than a player sees.
//   npx tsx tools/riding/dressage.ts [asks|aids] [gp|special|music|event|test]
import {readFileSync} from 'node:fs'
import {Core} from '../../web/ride/core'
import {Judge,judgingOf} from '../../web/dressage'
import {dressage} from '../../content/courses'
import {packAssists,presets,St} from '../../content/ride-events'
import type {Movement} from '../../content/tests'
import {empty,type Controls} from '../../web/sim'
import {court,followTest} from '../../web/ride/court'
export type Hand=(s:Float32Array,j:Judge,m:Movement,x:Controls)=>void
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const tests=['test','event','gp','special','music'] as const
// Where the halt that comes next is, metres from here.
const toHalt=(s:Float32Array,j:Judge,m:Movement)=>{const e=m.path[m.path.length-1];return j.moves[j.index+1]?.gait===0?Math.hypot(e[0]-s[1],e[1]-s[2]):99}
export function asks():Hand{
 let last=0
 return (s,j,m,x)=>{
  x[6]=packAssists(presets.guided,court);x[0]=Math.round(followTest(s,m,j.j)*64)/64
  const kind=m.special,far=toHalt(s,j,m)
  if(s[5]!==m.gait&&s[0]%20===0)x[5]|=s[5]<m.gait?1:2
  if(kind===6&&j.j<m.path.length-10)x[2]=1
  if(kind===7||far<9)x[3]=1
  if(kind===4||Math.abs(kind)===5){x[4]=kind<0?-1:1;x[7]=kind}
  if(kind>=1&&kind<=3)x[7]=kind
  if(s[6]===3&&(kind===8?j.changes<4&&j.j>4&&s[0]-last>260:m.lead&&s[8]!==m.lead&&s[0]-last>240)){x[5]|=16;last=s[0]}
  if(far<2.2)x[5]=x[5]&~3|4
  if(m.gait===0&&j.hold>=j.holdGoal)x[5]|=8
 }
}
export function aids(error=0,seed=1):Hand{
 let last=0,r=seed,rein=0;const keep=empty();keep.push(0,0)
 const slip=()=>{r=r*16807%2147483647;return (r/2147483647-.5)*2*error}
 return (s,j,m,x)=>{
  x.push(0,0);x[6]=packAssists(presets.expert,court)
  const kind=m.special,far=toHalt(s,j,m),gait=s[6],speed=s[4]
  if(m.gait===0){if(gait)x[5]|=4;if(j.hold>=j.holdGoal)x[5]|=8;return}
  if(far<2.2){x[5]|=4;return}
  if(s[0]%12===1){
   const turn=followTest(s,m,j.j),side=kind===4?s[1]>0===Math.cos(s[3])<0?1:1:Math.sign(kind||1)
   // How fast, how short and how much spring they want.
   let want=m.gait===1?kind===6?2:1.7:m.gait===2?kind===6&&j.j<m.path.length-10?5:kind===7||kind===4||Math.abs(kind)===5?2.9:3.5:kind===6?6:kind===7?3:4.9
   if(far<9)want=2.8
   if(kind===1)want=0;if(kind===2)want=1.5;if(kind===3)want=1.8
   const high=kind>=1&&kind<=3,slow=want-speed+slip()
   let look=clip(turn*1.25,-1,1),both=0,left=0,right=0,l=0,rr=0
   if(gait!==m.gait){
    if(gait>m.gait)both=gait===2&&m.gait===1&&speed<2.1?0:.6;else l=rr=gait===2?.5:.9
    if(gait===2&&m.gait===3&&s[0]-last>150){keep[5]|=16;last=s[0]}
   }else{
    both=clip((high?.72:kind===7||kind===4||Math.abs(kind)===5?.45:m.gait===3?.25:.1)-slow*.35,0,.95)
    l=rr=clip((high?.8:kind===7?.35:0)+slow*.6)
   }
   if(m.lead&&gait===3&&s[8]!==m.lead&&s[0]-last>240){keep[5]|=16;last=s[0]}
   if(kind===8&&gait===3&&j.changes<4&&j.j>4&&s[0]-last>240){keep[5]|=16;last=s[0]}
   const bend=(q:number)=>{ // inner rein and inner leg to the side of q
    if(q>0){right+=.55*q;rr=Math.max(rr,.9*q);l*=1-.5*q}else{left-=.55*q;l=Math.max(l,-.9*q);rr*=1+.5*q}
   }
   if(gait===m.gait&&kind===4){
    // The middle of the court is the inside.
    const inn=-s[1]*Math.cos(s[3])-(30-s[2])*Math.sin(s[3])>0?1:-1
    if(inn>0){rr=.95;l=.2;left+=.4;right+=.2}else{l=.95;rr=.2;right+=.4;left+=.2}
    look=clip(turn*.8,-.6,.6)
   }else if(gait===m.gait&&Math.abs(kind)===5){
    if(side>0){l=.95;rr=.5;right+=.25}else{rr=.95;l=.5;left+=.25}
    look=clip(side*.45+turn*.8,-1,1)
   }else if(kind===3&&gait===3){look=m.lead;bend(m.lead*.5);if(m.lead>0){l=1;rr=1}else{l=rr=1}}
   else if(Math.abs(turn)>.05)bend(clip(turn*1.3,-1,1))
   rein=kind===1||kind===3?1:0
   keep[0]=Math.round(clip(look+slip()*.2,-1,1)*32)/32;left=clip(left+both);right=clip(right+both)
   keep[2]=right-left;keep[3]=(left+right)/2;keep[4]=high||kind===7||gait>m.gait?-.6:0
   keep[8]=Math.round(clip(l)*8)/8;keep[9]=Math.round(clip(rr)*8)/8
   if(s[St.Rein]<rein)keep[5]|=256;else if(s[St.Rein]>rein)keep[5]|=512
  }
  for(let i=0;i<10;i++)if(i!==6)x[i]=i===5?x[5]|keep[5]:keep[i]
  keep[5]=0
 }
}
export type Line={name:string,kind:number,mark:number,metrics:number[],seconds:number,means:Record<string,number>}
const seen:[string,(s:Float32Array)=>number][]=[['v',s=>s[4]],['side',s=>s[39]],['len',s=>s[St.Length]],['spring',s=>s[St.Spring]],['lofty',s=>s[St.Lofty]],['round',s=>s[St.Round]],['bal',s=>s[11]],['against',s=>s[St.Against]],['wild',s=>s[St.Wild]],['gait',s=>s[6]]]
export function rideTest(wasm:WebAssembly.Module,id:string,hand:Hand,setup={}){
 const core=new Core(wasm,dressage(id,id),{start:2,...setup}),s=core.state,j=new Judge(id,judgingOf(court)),lines:Line[]=[]
 let at=0,n=0,sums=seen.map(()=>0)
 while(!j.done&&!s[29]&&s[0]<120*700){
  const m=j.m,x=empty();hand(s,j,m,x);core.step(x,e=>{if(e.type===1)j.onStep(e.limb,e.tick,s[10]);if(e.type===13)j.onChange(e.value)})
  n++;seen.forEach(([,f],i)=>sums[i]+=f(s));j.update(s,!!(x[5]&8))
  if(j.index>at){const k=j.marks[at];lines.push({name:m.name,kind:m.special,mark:k.mark,metrics:k.metrics,seconds:n/120,means:Object.fromEntries(seen.map(([k],i)=>[k,sums[i]/n]))});at=j.index;n=0;sums=seen.map(()=>0)}
 }
 return {done:j.done,score:j.score,seconds:s[0]/120,lines,state:s}
}
export const module28=(file='public/ride28.wasm')=>new WebAssembly.Module(readFileSync(new URL('../../'+file,import.meta.url)))
if(process.argv[1]?.endsWith('riding/dressage.ts')){
 const [,,who='asks',only]=process.argv,wasm=module28()
 for(const id of only?[only]:tests){
  const r=rideTest(wasm,id,who==='aids'?aids():asks())
  if(only)for(const l of r.lines)console.log(l.name.padEnd(35),String(l.kind).padStart(2),l.mark.toFixed(1),l.metrics.map(x=>x.toFixed(2)).join(' '),'|',l.seconds.toFixed(0)+'s',Object.entries(l.means).map(([k,v])=>k+' '+v.toFixed(2)).join(' '))
  console.log(id,who,r.done?r.score.toFixed(1)+' %':'NOT FINISHED at '+r.lines.length,r.seconds.toFixed(0)+' s')
 }
}
