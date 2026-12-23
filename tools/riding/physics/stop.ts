// What a stop looks like, in numbers: where each foot stands before the front rail
// while he runs up to it, sits down and comes to rest. With -v three of them, tick by tick.
// npx tsx tools/riding/physics/stop.ts [-v]
import {Core,Happens,St,module,neutral,quiet,row,head,straight,type Traits} from './lib'
const wasm=await module(),say=process.argv.includes('-v')
const shy=(seed:number):Traits=>({...neutral,courage:5+seed*37%50,trust:20+seed*53%60})
export type Stop={seed:number,from:number,fore:number,past:number,hind:number,under:number,turn:number,jump:number,rest:number}
const all:Stop[]=[]
for(let seed=1;seed<=160;seed++){
 const at=40+seed%13*.28,c=new Core(wasm,straight([[at,1.05+seed%4*.1,seed%3?0:1]]),{traits:shy(seed),seed}),s=c.state,rail=c.course.g[1].p[1]
 const line:string[]=[];let stop=0,done=false,was=new Float32Array(192),phase=0,jump=0,past=-9,early=''
 while(s[0]<2400&&!s[29]&&!done){
  const k=quiet();k[1]=stop?0:-.3-.5*(seed%3)/2;k[3]=.5;was.set(s)
  c.step(k,e=>{if(e.type===Happens.TakeOff&&!stop)done=true;if(e.type===Happens.Refusal&&!e.side)stop=stop||e.tick;if(e.type===Happens.RunOut)done=true})
  const feet=[0,1,2,3].map(i=>rail-(s[2]+s[48+4*i]))
  if(stop&&s[0]>stop){
   phase=Math.max(phase,Math.min(Math.abs(s[7]-was[7]),1-Math.abs(s[7]-was[7])))
   for(let i=0;i<4;i++)jump=Math.max(jump,Math.hypot(s[48+4*i]-was[48+4*i],s[49+4*i]-was[49+4*i]))
   past=Math.max(past,-Math.min(feet[1],feet[3]))
  }
  if((stop||s[20]>=0&&s[21]<5.5)&&s[0]%6===0)line.push(`${(s[0]/120).toFixed(2)} ${stop?'STOP':'    '} v ${s[4].toFixed(2)} gait ${s[6]} phase ${s[7].toFixed(2)} prep ${s[36].toFixed(2)} body ${(rail-s[2]).toFixed(2)}  feet ${feet.map((x,i)=>x.toFixed(2)+(s[15]>>i&1?'_':"'")).join(' ')} pitch ${s[18].toFixed(2)} h ${s[16].toFixed(2)}`)
  if(stop&&s[0]===stop+130){
   all.push({seed,from:0,fore:Math.min(feet[1],feet[3]),past,hind:Math.max(feet[0],feet[2]),under:Math.min(feet[0],feet[2])-Math.max(feet[1],feet[3]),turn:phase,jump,rest:s[4]});done=true
   if(say&&all.length<4)console.log('seed '+seed+'\n'+line.join('\n'))
  }
 }
}
const mid=(f:(x:Stop)=>number)=>{const a=all.map(f).sort((x,y)=>x-y);return [a[Math.floor(a.length*.1)],a[Math.floor(a.length/2)],a[Math.floor(a.length*.9)]].map(x=>x.toFixed(2)).join(' / ')}
console.log(all.length+' stops. A tenth of them below / the middle / a tenth above\n'+head('what','m')+'\n'+[
 row('forefoot nearest to the rail when he stands',mid(x=>x.fore)),
 row('how far a forefoot was past the rail at any moment (below 0: never)',mid(x=>x.past)),
 row('hind foot farthest from the rail when he stands',mid(x=>x.hind)),
 row('between the nearer hind foot and the farther forefoot',mid(x=>x.under)),
 row('largest jump of the phase in a tick',mid(x=>x.turn)),
 row('largest move of a foot in a tick',mid(x=>x.jump)),
 row('speed when he should stand',mid(x=>x.rest))].join('\n'))
