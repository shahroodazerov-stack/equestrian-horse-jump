// The aids of a rider, version 25: what each of them does, and what it costs to
// ride without it. The keys and the controller go the same way as in the game.
import assert from 'node:assert/strict'
import {Core,Happens,St,module,neutral,straight,type Jump} from '../../tools/riding/physics/lib'
import {Body,goes,noPad} from '../../web/ride/body'
import {packAssists} from '../../content/ride-events'
import type {Controls} from '../../web/sim'
const wasm=await module(),own=packAssists({eye:0,takeOff:false,balance:false,seat:false}),level={...neutral,trust:80,temper:30}
let done=0;const check=(name:string,f:()=>void)=>{f();done++;console.log('ok',name)}
const hand=():Controls=>[0,0,0,0,0,0,own,0]
type Do=(s:Float32Array,m:Controls)=>void
// A canter without fences, straight, for so many seconds.
function canter(seconds:number,act:Do,each:(s:Float32Array)=>void=()=>{}){
 const core=new Core(wasm,straight([[900,1.1,0]]),{traits:level,seed:4}),s=core.state
 while(s[0]<120*(3+seconds)){const m=hand();if(s[0]<2)m[5]=1;else if(s[5]<3&&s[0]%20===0)m[5]=1;if(s[0]>360)act(s,m);core.step(m,()=>{});if(s[0]>360)each(s)}
 return s
}
// One tap a stride, `early` seconds before the hind feet come under.
const taps=(early:number):Do=>{let ready=true;return (s,m)=>{const to=(1-s[7])/s[10];if(to>early+.12)ready=true;if(ready&&to<=early){m[5]|=8;ready=false}}}
check('a leg in the beat drives him on, one beside it does not',()=>{
 const drive=(early:number)=>{let pace=0,n=0,beat=0;canter(8,taps(early),s=>{pace+=s[4];n++;if(s[St.Leg]>.99)beat=s[St.Beat]});return {pace:pace/n,beat}}
 const right=drive(.17),late=drive(.03),half=drive(.42)
 assert.ok(right.beat>.95&&late.beat<.75&&half.beat<.3,`${right.beat} ${late.beat} ${half.beat}`)
 assert.ok(right.pace>late.pace+.03&&right.pace>half.pace+.12,`${right.pace} ${late.pace} ${half.pace}`)
})
check('nagging makes him dull',()=>{
 let nag=0,quiet=0;canter(6,(s,m)=>{if(s[0]%14===0)m[5]|=8},s=>{nag=Math.max(nag,s[0]>900?s[4]:0)});canter(6,taps(.17),s=>{quiet=Math.max(quiet,s[0]>900?s[4]:0)})
 assert.ok(nag<quiet,`${nag} ${quiet}`)
})
check('a hand that takes and gives collects, a hand that holds is fought',()=>{
 const both=(f:(t:number)=>number)=>canter(6,(s,m)=>{m[3]=f((s[0]-360)/120);taps(.17)(s,m)})
 const gives=both(t=>t%.9<.42?.8:0),holds=both(()=>.9),none=both(()=>0)
 assert.ok(gives[11]>none[11]+.03,`balance ${gives[11]} against ${none[11]}`)
 assert.ok(holds[St.Against]>.6&&gives[St.Against]<.2,`against the hand ${holds[St.Against]} ${gives[St.Against]}`)
 assert.ok(holds[11]<gives[11]-.05,`and he falls apart ${holds[11]} ${gives[11]}`)
})
check('the outside rein turns him',()=>{
 const round=(rein:number)=>{let way=0;canter(3,(s,m)=>{m[0]=.7;m[2]=-rein;m[3]=Math.abs(rein)/2},s=>{way=s[3]});return way}
 const outside=round(.8),none=round(0),inside=round(-.8)
 assert.ok(outside>none*1.1&&outside>inside*1.2,`${outside} ${none} ${inside} rad in three seconds`)
})
// One upright, met as he comes to it, with a fold that begins and ends when it is told to.
function over(fold:(air:number)=>number,rein=(_left:number,_air:number)=>0){
 let jump:Jump|undefined,at=60
 for(let i=0;i<8;i++){
  const core=new Core(wasm,straight([[at,1.2,0]]),{traits:level,seed:4}),s=core.state;core.tune({eyeOff:0,shyOften:0,buckOften:0,boldBase:6});jump=undefined
  const leg=taps(.17)
  const said:string[]=[]
  while(!s[29]&&s[0]<2400&&!jump){const m=hand();if(s[5]<3&&s[0]%20===0)m[5]=1;m[0]=Math.max(-.1,Math.min(.1,-.2*s[1]-1.2*s[3]));leg(s,m);if(s[19]>=0)m[4]=fold(s[19]);m[3]=rein(s[St.Left],s[19]);core.step(m,e=>{if(e.type!==Happens.Step)said.push(s[0]+':'+e.type);if(e.type===Happens.Jumped)jump=e.jump})}
  if(!jump)throw Error('he did not jump: '+said.join(' '))
  if(Math.abs(jump.off)<.02)break
  at-=jump.off
 }
 return jump!
}
check('who goes with him leaves him room, who does not hangs on his mouth',()=>{
 const good=over(a=>a<.03?0:a<.62?.85:-.25),still=over(()=>0),late=over(a=>a<.45?0:a<.75?.85:-.25),catches=over(a=>a<.03?0:a<.62?.85:-.25,(left,a)=>a>=0||left>=0&&left<.8?.9:0)
 assert.ok(Math.abs(good.fold!)<.12&&good.mouth!<.05,`fold ${good.fold}, mouth ${good.mouth}`)
 assert.ok(still.fold!<-.4&&still.mouth!>.15,`left behind ${still.fold}, mouth ${still.mouth}`)
 assert.ok(good.hind>still.hind+.05&&good.hind>late.hind,`room behind ${good.hind} ${late.hind} ${still.hind}`)
 assert.ok(catches.mouth!>.5&&good.fore>catches.fore+.02,`held in the air ${catches.mouth}, room in front ${good.fore} ${catches.fore}`)
})
check('keys and a controller are the same aids',()=>{
 const at={help:{eye:0,takeOff:false,balance:false,seat:false} as const,target:3,air:false,country:false},held=(...k:string[])=>(q:string)=>k.includes(q)?1000:undefined
 const read=(...k:string[])=>new Body().read(at,held(...k),0,noPad())
 assert.deepEqual(read('collect').slice(2,5),[0,.9375,0]);assert.ok(read('short')[2]<-.8&&read('long')[2]>.8&&read('long')[3]>.4)
 assert.equal(read('up')[4],1);assert.equal(read('down')[4],-1);assert.equal(read('up')[1],0,'the weight is no leg')
 const pad=new Body().read(at,()=>undefined,0,{x:0,y:.5,left:.5,right:.5});assert.deepEqual(pad.slice(2,5),[0,.5,.5])
 // With everything ridden for him the forward key is the pace, as it always was.
 const helped=new Body().read({...at,help:{eye:2,takeOff:true,balance:true,seat:true}},held('up'),0,noPad());assert.equal(helped[1],.75);assert.equal(helped[4],0)
 assert.deepEqual(goes('up',{...at,help:{eye:2,takeOff:true,balance:true,seat:true},own:true,country:true},1,false),[1],'on the horse with a body and with the help of the leg a second push forward is the gallop')
 assert.deepEqual(goes('leg',{...at,target:0},3,false),[1,1,1]);assert.deepEqual(goes('down',at,3,false),[],'sitting back does not end the canter')
 assert.deepEqual(goes('leg',{...at,country:true},1,true),[1],'forward with a leg is the gallop');assert.deepEqual(goes('leg',at,1,true),[])
 // Back to the trot takes a deep seat and both reins for a second.
 const b=new Body();let trot=0;for(let i=0;i<200;i++)if(b.read(at,held('down','collect'),0,noPad())[5]&2)trot++;assert.equal(trot,1)
})
check('on the keys the outside rein holds him in the turn and does not pull him out of it',()=>{
 const at={help:{eye:0,takeOff:false,balance:false,seat:false} as const,target:3,air:false,country:false,own:true},held=(...k:string[])=>(q:string)=>k.includes(q)?1000:undefined
 const hands=(look:number,...k:string[])=>{const m=new Body().read(at,held(...k),look,noPad());return [m[3]-m[2]/2,m[3]+m[2]/2]}
 const [left,right]=hands(1,'short');assert.ok(left>.35&&left<.5&&right>.2&&right<left,`outside ${left}, inside ${right}`)
 assert.deepEqual(hands(-1,'long').reverse(),[left,right],'the same on the other side')
 assert.ok(hands(0,'short')[0]>.9&&hands(0,'short')[1]===0,'Straight on it is the whole hand');assert.ok(hands(1,'long')[1]>.9&&hands(1,'long')[0]===0,'and so is the inside one')
 assert.deepEqual(hands(1,'collect'),hands(0,'collect'),'A half-halt stays a half-halt in the turn')
 const b=new Body();b.read(at,held('short'),1,noPad());let soft=0;for(let i=0;i<30;i++){const m=b.read(at,held('short'),0,noPad());if(m[3]-m[2]/2<.8)soft++}assert.ok(soft>=30,'A look that is let go for a moment changes nothing in the hand')
})
console.log(done+' checks of the aids passed')
