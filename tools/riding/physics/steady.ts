// The promises to the picture and to the replays, over whole rounds: no hoof
// slides, no foot or body jumps, the same inputs give the same ride, and a ride
// goes on from any snapshot as if nothing had happened.
import {Core,Dev,module,neutral,ride,rider,row,head,type Hand} from './lib'
import {ring,schooling} from '../../../content/courses'
import type {Controls} from '../../../web/sim'
const wasm=await module()
const hands:Record<string,Hand>={good:{fill:true,mend:true},fast:{pace:1,mend:true},'no skill':{ask:null}}
export function smooth(core:Core,hand:(s:Float32Array)=>Controls){
 const s=core.state,was=new Float32Array(192),most={slip:0,step:0,body:0,height:0,kink:0,pitch:0,turn:0},at={step:'',body:'',slip:'',height:'',pitch:'',kink:'',turn:''}
 const anchors:([number,number]|undefined)[]=[,,,,];let vy=0,vp=0
 const world=(a:Float32Array,i:number)=>{const l=48+4*i,x=Math.sin(a[3]),z=Math.cos(a[3]);return [a[1]+x*a[l]+z*a[l+2],a[33]+a[l+1],a[2]+z*a[l]-x*a[l+2]]}
 was.set(s)
 const r=ride(core,k=>{was.set(s);return hand(k)},()=>{
  if(s[0]<3)return
  const note=(k:keyof typeof most,x:number,what='')=>{if(x>most[k]){most[k]=x;at[k as keyof typeof at]=`${s[0]} air ${s[19].toFixed(2)} phase ${s[7].toFixed(2)} ${what}`}}
  for(let i=0;i<4;i++){
   const a=world(was,i),b=world(s,i)
   note('step',Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),'foot '+i)
   note('body',Math.hypot(s[48+4*i]-was[48+4*i],s[49+4*i]-was[49+4*i],s[50+4*i]-was[50+4*i]),'foot '+i)
   if(s[15]&1<<i&&s[Dev.Slider]!==i){if(anchors[i])note('slip',Math.hypot(b[0]-anchors[i]![0],b[2]-anchors[i]![1]),'foot '+i);else anchors[i]=[b[0],b[2]]}else anchors[i]=undefined
  }
  const y=s[16]-was[16],p=s[18]-was[18]
  note('height',Math.abs(y));if(s[0]>4)note('kink',Math.abs(y-vy)*120);note('pitch',Math.abs(p));note('turn',Math.abs(p-vp)*120);vy=y;vp=p
 })
 return {r,most,at}
}
if(process.argv[1].endsWith('steady.ts')){
 console.log(head('course','hand','slip mm','foot a tick, world cm','in body cm','height cm','change of speed up m/s','pitch rad'))
 for(const c of [schooling,ring[1],ring[3],ring[4],ring[5]])for(const [name,o] of Object.entries(hands)){
  const {most,at}=smooth(new Core(wasm,c,{seed:3}),rider(c,o))
  console.log(row(c.id,name,(most.slip*1000).toFixed(1),(most.step*100).toFixed(1),(most.body*100).toFixed(1),(most.height*100).toFixed(1),most.kink.toFixed(2),most.pitch.toFixed(3)))
  if(process.argv.includes('-v'))console.log(at)
 }
 // The same ride twice, then from fifty snapshots.
 let same=0,again=0,micro=0,ticks=0
 for(const c of [ring[2],ring[3]]){
  const inputs:Controls[]=[],a=new Core(wasm,c,{seed:5}),h=rider(c,{pace:.4,hand:.6,mend:true,ask:.1})
  const ra=ride(a,s=>{const k=h(s);inputs.push(k);return k}),end=a.state.slice()
  const b=new Core(wasm,c,{seed:5});let i=0
  const t0=process.hrtime.bigint();const rb=ride(b,()=>inputs[i++]);micro+=Number(process.hrtime.bigint()-t0)/1000;ticks+=rb.ticks
  same+=+(end.every((x,k)=>x===b.state[k])&&JSON.stringify(ra.events)===JSON.stringify(rb.events))
  let x=17;const stops=Array.from({length:50},(_,k)=>k%3?1+(x=x*48271%2147483647)%(ra.ticks-2):(j=>j[k%j.length]+20)(ra.events.filter(e=>e.type===3).map(e=>e.tick)))
  for(const stop of stops){
   const q=new Core(wasm,c,{seed:5});i=0
   while(q.state[0]<stop)q.step(inputs[i++],()=>{})
   const snap=q.snapshot(),p=new Core(wasm,c,{seed:5});p.restore(snap)
   while(!p.state[29])p.step(inputs[p.state[0]],()=>{})
   again+=+end.every((v,k)=>v===p.state[k])
  }
 }
 console.log(`same inputs twice: ${same} of 2, from snapshots: ${again} of 100, ${(micro/ticks).toFixed(2)} microseconds a step`)
}
