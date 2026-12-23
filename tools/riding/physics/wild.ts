// A hand that does everything at any time: gaits, halts, rein back, aids, leads
// and sharp turns, on every kind of horse and ground. Nothing may jump or slide.
// npx tsx tools/riding/physics/wild.ts [seeds]
import {Core,module,quiet,row,head,type Traits} from './lib'
import {smooth} from './steady'
import {ring,schooling,xc} from '../../../content/courses'
import {trails} from '../../../content/country'
const wasm=await module()
const horses:Traits[]=[{power:50,scope:50,care:50,courage:50,temper:50,stamina:50,stride:50,trust:60},{power:95,scope:90,care:90,courage:20,temper:98,stamina:20,stride:95,trust:10},{power:20,scope:15,care:10,courage:95,temper:5,stamina:90,stride:5,trust:95}]
export const wild=(seed:number,follow:(s:Float32Array)=>number)=>{
 let x=seed*7919+1;const r=()=>(x=x*48271%2147483647)/2147483647,k=quiet();let until=0,free=0
 return (s:Float32Array)=>{
  k[5]=0
  if(s[0]>=until){
   until=s[0]+20+r()*200;free=r()<.35?1:0
   k[0]=r()*2-1;k[1]=r()*2.4-1.2;k[2]=r()*2-1;k[3]=r()*1.3-.15;k[6]=Math.floor(r()*24)
   const b=r();k[5]=b<.35?1:b<.45?2:b<.5?4:b<.65?8:b<.72?16:0
  }
  if(s[6]===0&&r()<.02)k[5]|=1;else if(s[6]===0)k[5]|=64
  const c=quiet();for(let i=0;i<7;i++)c[i]=k[i];if(!free)c[0]=follow(s)
  for(const i of [0,1,2,3])c[i]=Math.max(-1,Math.min(1,c[i]))
  return c
 }
}
import {followLine,nearest} from '../../../web/sim'
if(process.argv[1].endsWith('wild.ts')){
 console.log(head('course','slip mm','foot a tick, world cm','in body cm','height cm','change of speed up m/s','pitch rad','where'))
 for(const c of [schooling,ring[1],ring[3],xc,trails[0]]){
  const top:Record<string,number>={},where:Record<string,string>={}
  for(const [n,traits] of horses.entries())for(let seed=1;seed<=+(process.argv[2]??12);seed++){
   const core=new Core(wasm,c,{traits,seed,start:seed%4===0?0:3,ground:{grip:1-(seed%5)*.22,deep:(seed%3)*.45}});let j=0
   const {most,at}=smooth(core,wild(seed+100*n,s=>{j=nearest(c.route,s[1],s[2],j);return followLine(s,c.route,j)}))
   for(const [k,v] of Object.entries(most))if(!(v<=(top[k]??0))){top[k]=v;where[k]=`horse ${n} seed ${seed}: ${at[k as 'slip']}`}
   for(const v of core.state)if(!Number.isFinite(v))console.log('not a number',c.id,n,seed)
  }
  console.log(row(c.id,(top.slip*1000).toFixed(1),(top.step*100).toFixed(1),(top.body*100).toFixed(1),(top.height*100).toFixed(1),top.kink.toFixed(2),top.pitch.toFixed(3),Object.entries(where).map(([k,v])=>k+' '+v).join('; ')))
 }
}
