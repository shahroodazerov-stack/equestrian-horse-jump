// Everything the horse and the rider can do besides jumping, one after the
// other, each under the conditions that call for it.
import {Core,Happens,St,Dev,helped,module,neutral,quiet,ride,rider,row,head,straight,type Hand,type Traits} from './lib'
import {causeOf,packAssists} from '../../../content/ride-events'
import {ring} from '../../../content/courses'
const wasm=await module()
const timid:Traits={...neutral,courage:25,trust:40},hot:Traits={power:75,scope:70,care:60,courage:60,temper:95,stamina:60,stride:55,trust:50}
const bold:Traits={power:85,scope:80,care:60,courage:85,temper:45,stamina:70,stride:50,trust:80}
const mean=(x:number[])=>x.reduce((a,b)=>a+b,0)/Math.max(1,x.length),share=(n:number,of:number)=>Math.round(100*n/of)+' %'

const shy=(seed:number):Traits=>({...timid,courage:5+seed*37%50,trust:20+seed*53%60})
console.log('\nTimid horses and what the leg does. One fence of 1.20, 120 horses each.\n'+head('leg','looked','slowed to m/s','stopped','ran out','jumped with a doubt','will','least'))
for(const leg of [-.3,0,.4,.8,1]){
 let looked=0,stop=0,out=0,doubt=0;const pace:number[]=[],will:number[]=[]
 for(let seed=1;seed<=120;seed++){
  const c=new Core(wasm,straight([[40,1.2,0]]),{traits:shy(seed),seed}),s=c.state;let slow=9,done=false
  while(!done&&s[0]<1600&&!s[29]){const k=quiet();k[1]=leg;k[3]=.5;if(s[20]>=0&&s[St.Left]>=0&&s[St.Left]<.6)k[5]=8
   c.step(k,e=>{if(e.type===Happens.Look)looked++;if(e.type===Happens.RunOut)out++;if(e.type===Happens.Refusal&&!e.side)stop++;if(e.type===Happens.TakeOff){will.push(s[Dev.Will]);if(s[Dev.Will]<.28)doubt++};if([Happens.TakeOff,Happens.Refusal].includes(e.type as never))done=true})
   if(s[20]>=0&&s[21]<9)slow=Math.min(slow,s[4])}
  pace.push(slow)
 }
 console.log(row(leg,share(looked,120),mean(pace),share(stop,120),share(out,120),share(doubt,120),mean(will),Math.min(...will)))
}
console.log('\nThe line. The same horses, 1.20, more and more slanted, 60 each.\n'+head('angle','stopped','ran out','over','he passes the fence after s'))
for(const angle of [0,10,20,30,35,40,44,48]){
 let stop=0,out=0,over=0;const late:number[]=[]
 for(let seed=1;seed<=60;seed++){
  const course=straight([[40,1.2,0]]),a=angle*Math.PI/180;course.g[1].d=[Math.sin(a),Math.cos(a)]
  const c=new Core(wasm,course,{traits:shy(seed),seed}),s=c.state;let from=0,done=false
  while(!done&&s[0]<1600&&!s[29]){const k=quiet();k[1]=.3;k[3]=.5;c.step(k,e=>{if(e.type===Happens.RunOut)from=e.tick;if(e.type===Happens.Refusal){if(e.side){out++;late.push((e.tick-from)/120)}else stop++;done=true}if(e.type===Happens.TakeOff){over++;done=true}})}
 }
 console.log(row(String(angle),share(stop,60),share(out,60),share(over,60),mean(late)))
}
const rounds=(name:string,traits:Traits,o:Hand,setup:object={},hand?:(k:number[],s:Float32Array)=>void)=>{
 const n:Record<number,number>={},cause:Record<string,number>={},miss:number[]=[],fallen:number[]=[],lead={right:0,all:0};let faults=0,time=0,tank=0,count=0,fell=0,home=0,up=0,jumps=0
 for(const c of ring.slice(0,5))for(let seed=1;seed<=6;seed++){
  const core=new Core(wasm,c,{traits,seed,...setup}),h=rider(c,o),s=core.state
  const r=ride(core,x=>{const k=h(x) as unknown as number[];hand?.(k,x);return k as never});count++
  for(const e of r.events){n[e.type]=(n[e.type]??0)+1;if([Happens.Unseated,Happens.RiderFall,Happens.Stumble].includes(e.type as never))cause[causeOf(e)]=(cause[causeOf(e)]??0)+1}
  const f=r.events.find(e=>e.type===Happens.RiderFall);if(f)fallen.push((r.ticks-f.tick)/120)
  for(const j of r.jumps){miss.push(Math.abs(j.off));up+=j.up;jumps++}
  faults+=r.faults;time+=r.time;tank+=s[St.Tank];home+=+(r.status===1);fell+=+(r.status===8)
 }
 const per=(k:number)=>((n[k]??0)/count).toFixed(1)
 console.log(row(name,share(home,count),(faults/count).toFixed(1),mean(miss),up/jumps,per(Happens.Rail),per(Happens.Refusal),per(Happens.Stumble),per(Happens.Slip),per(Happens.Spook),per(Happens.Buck),per(Happens.Unseated),per(Happens.StirrupLost),per(Happens.StirrupFound),per(Happens.RiderFall),mean(fallen),tank/count,time/count,Object.entries(cause).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x.join(' ')).join(', ')))
}
const columns=['30 rounds','home','faults','miss m','up','rails','stops','stumbles','slips','spooks','bucks','unseated','iron lost','found','falls','s until out','tank','time','why unseated or tripped']
console.log('\nGround, with a good hand\n'+head(...columns))
const good:Hand={fill:true,mend:true}
for(const [grip,deep] of [[1,0],[.7,0],[.4,0],[.1,0],[1,.4],[1,.8],[.5,.6]])rounds(`grip ${grip}, deep ${deep}`,bold,good,{ground:{grip,deep}})
console.log('\nThe help, nobody rides but the line is right\n'+head(...columns))
rounds('none',neutral,{ask:null})
rounds('eye a little',neutral,{ask:null,assist:packAssists({eye:1,takeOff:false,balance:false,seat:false})})
rounds('eye',neutral,{ask:null,assist:packAssists({eye:2,takeOff:false,balance:false,seat:false})})
rounds('take-off',neutral,{ask:null,assist:packAssists({eye:0,takeOff:true,balance:false,seat:false})})
rounds('balance',neutral,{ask:null,assist:packAssists({eye:0,takeOff:false,balance:true,seat:false})})
rounds('all',neutral,{ask:null,assist:helped})
console.log('\nA hot horse\n'+head(...columns))
rounds('good hand',hot,good)
rounds('good hand, seat held',hot,{...good,assist:packAssists({eye:0,takeOff:false,balance:false,seat:true})})
rounds('quiet hand',hot,{hand:.45,mend:true})
rounds('chased',hot,{pace:1,mend:true})
rounds('chased, sits all wrong',hot,{pace:1,ask:null})
