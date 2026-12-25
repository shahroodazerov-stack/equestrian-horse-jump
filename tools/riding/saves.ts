// Can a rider who feels a stop coming still talk him over? A careless rider goes round on a horse who has reason to doubt.
// At the first sign (Wavers) the ride forks: once he goes on as he was, and once for each answer. What counts is whether
// he jumps that fence.   N=10 H=130 AT=120 SIGN=.35 npx tsx tools/riding/saves.ts
import {Core} from '../../web/ride/core'
import {causes,presets,St} from '../../content/ride-events'
import {entitled,rounds,wasm} from './round'
import {Rider,skills} from './players'
import {neutral} from '../../content/horse'
const n=+(process.env.N??10),height=+(process.env.H??130),at=+(process.env.AT??120),sign=+(process.env.SIGN??.35),help=(process.env.HELP??'club') as 'club'
const answers=['goes on as he was','legs in the beat','legs in the beat, straight','legs held on, straight','takes back, straight'] as const
const good:Record<string,number>={},why:Record<string,number>={};let signs=0,early=0
for(const e of rounds(height,n)){
 const make=()=>new Core(wasm(),e.course,{traits:{...neutral,...entitled(at)},fatigue:0,start:3,ground:{grip:1,deep:0},seed:e.seed,nature:1})
 const sim=make(),s=sim.state,said:number[][]=[],man=new Rider(e.course,{...skills[(process.env.WHO??'beginner') as 'beginner'],help:presets[help]},e.seed);let asked=-1
 while(!s[29]&&s[0]!<120*100){
  const i=s[20]!
  if(s[St.Wavers]!>sign&&i>=0&&s[19]!<0&&i!==asked&&s[21]!>4){
   asked=i;signs++;let plain='';early+=s[21]!
   for(const name of answers){
    const twin=make(),z=twin.state;for(const q of said)twin.step(q,()=>{})
    const rider=new Rider(e.course,{...skills[(process.env.WHO??'beginner') as 'beginner'],help:presets[help]},e.seed);let end='',held=0
    for(let t=0;t<120*8&&!end;t++){
     const m=rider.ride(z).slice() as number[];while(m.length<10)m.push(0)
     if(name!==answers[0]){
      const ph=z[7]!%1;if(ph>.42&&ph<.5&&!held)held=18;const on=held>0;if(held)held--
      if(name.startsWith('legs')){m[1]=Math.max(m[1]!,.8);m[8]=m[9]=name.includes('held')?1:on?1:0;m[2]=m[3]=0}else{m[3]=.6;m[1]=0;m[8]=m[9]=0}
      if(name.includes('straight'))m[0]=Math.max(-1,Math.min(1,-(z[22]!)*.35))
     }
     twin.step(m as never,q=>{if(q.type===7&&q.index===i){end='stop';if(name===answers[0])plain=causes[(q as {cause?:number}).cause??0]!}else if(q.type===3&&q.index===i)end='jump'})
    }
    good[name]=(good[name]??0)+ +(end==='jump')
   }
   why[plain||'he never got there']=(why[plain||'he never got there']??0)+1
  }
  const m=man.ride(s).slice();said.push(m as number[]);sim.step(m,()=>{})
 }
}
console.log(`${signs} times he said it, ${(early/signs).toFixed(1)} m before the fence. Why he stopped: ${JSON.stringify(why)}`)
for(const k of answers)console.log(k.padEnd(28),`jumps ${good[k]} of ${signs}`)
