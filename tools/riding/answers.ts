// How soon and how strongly the horse answers each aid. A good rider canters round, and in quiet strides between the
// fences the ride forks: the same ride goes on for a second, once as it was and once with one aid more. What differs
// between the two is the answer, and nothing else.
//   npx tsx tools/riding/answers.ts         RIDE22=other.wasm HELP=club WHO=good N=6 PHASE=.55
import {Core} from '../../web/ride/core'
import {presets,St} from '../../content/ride-events'
import {entitled,rounds,wasm} from './round'
import {Rider,skills} from './players'
import {neutral} from '../../content/horse'
const help=presets[(process.env.HELP??'expert') as 'expert'],skill={...skills[(process.env.WHO??'good') as 'good'],help},n=+(process.env.N??6)
const press=+(process.env.PHASE??.42) // where in the stride the leg in the beat begins
type Aid=(m:number[],t:number,beat:boolean)=>void
const legs=(m:number[],v:number)=>{while(m.length<10)m.push(0);m[8]=m[9]=v}
const aids:Record<string,Aid>={
 'the way, a touch (.12 s)':(m,t)=>{m[0]=t<.12?.6:0},
 'the way, full':m=>{m[0]=1},
 'right rein alone (.6)':m=>{m[2]=.6;m[3]=.5},
 'both reins, soft (.35)':m=>{m[3]=.35},
 'both reins, firm (.9)':m=>{m[3]=.9},
 'hands open (from .5)':m=>{m[3]=0},
 'leg in the beat (.15 s)':(m,t,beat)=>legs(m,beat?1:0),
 'leg beside the beat':(m,t)=>legs(m,t<.15?1:0)
}
// What a rider could notice, and how much of it he does: about what two rides differ by when one looks or feels.
const felt:[string,number,number][]=[['speed m/s',4,.10],['way he turns, degrees',3,1],['neck to the side',St.Bend,.05],['weight in the hand',St.Hand,.05],['right rein now',St.PullR,.12],['what he says to the leg',St.Beat,.3],['left hind foot m',48,.05],['right hind foot m',56,.05],['back up and down m',16,.012],['spring',St.Spring,.05],['against the hand',St.Against,.05],['balance',11,.02],['power',St.Impulsion,.03],['stride m',St.Length,.05],['sideways m/s',St.Drift,.05]]
type Got={at:number[],much:number[]}
const table=new Map<string,Got[]>();let forks=0,began=0 // the leg in the beat waits for the beat, and its answer counts from there
for(const e of rounds(110,n)){
 const make=()=>new Core(wasm(),e.course,{traits:{...neutral,...entitled(110)},fatigue:0,start:3,ground:{grip:1,deep:0},seed:e.seed,nature:1}),sim=make(),man=new Rider(e.course,skill,e.seed),said:number[][]=[],s=sim.state;let last=0
 while(!s[29]&&s[0]<120*70){
  const m=man.ride(s).slice()
  if(s[0]-last>200&&s[6]===3&&s[19]<0&&(s[St.Left]<0||s[St.Left]>7)&&Math.abs(m[0])<.2&&s[0]>600&&Math.abs(s[34])<.6){
   last=s[0];forks++
   const run=(name?:string)=>{
    const twin=make();for(const q of said)twin.step(q,()=>{})
    const out:number[][]=[],open=name==='hands open (from .5)'||name==='held';let pressed=0;began=0
    for(let t=0;t<120;t++){
     const q=[0,0,0,open?.5:.2,0,0,m[6],0,0,0];if(t>=30&&name&&name!=='held'){const ph=twin.state[7]%1,leg=name.startsWith('leg in')&&(pressed>0?pressed<18:ph>press&&ph<press+.08);if(leg&&!pressed++)began=t-30;aids[name](q,(t-30)/120,leg)}
     twin.step(q,()=>{});if(t>=30)out.push(felt.map(([,i])=>twin.state[i]))}
    return out}
   const plain=run(),held=run('held')
   for(const name of Object.keys(aids)){
    const a=run(name),from=began,b=name.startsWith('hands')?held:plain,row=table.get(name)??felt.map(()=>({at:[],much:[]}));table.set(name,row)
    felt.forEach(([,,big],k)=>{const d=a.map((q,t)=>(q[k]-b[t][k])*(k===1?57.3:1)),first=d.findIndex(v=>Math.abs(v)>big);row[k].at.push(first<0?Infinity:(first-from)/120*1000);row[k].much.push(d.reduce((x,v)=>Math.abs(v)>Math.abs(x)?v:x,0))})
   }
  }
  said.push(m);sim.step(m,()=>{})
 }
}
const mid=(v:number[])=>[...v].sort((a,b)=>a-b)[v.length>>1]
console.log(`${forks} forks. For each aid: milliseconds until a rider can notice it (middle of all), and the most it comes to in .75 s`)
for(const [name,row] of table)console.log(name.padEnd(27)+felt.map(([w],k)=>{const t=mid(row[k].at);return t===Infinity?'':`${w} ${t.toFixed(0)} ms, ${mid(row[k].much).toFixed(2)}`}).filter(Boolean).join(' | '))
