// What of a canter arrives in the hands, on a motor that is a weight on a shaft: it comes up to speed
// slowly and does not start at all on too little. A model with cautious figures, not a measured controller.
import assert from 'node:assert/strict'
import {Happens,St,stateSize} from '../../content/ride-events'
import {Pulse} from '../../web/hands/pulse'
import {defaults} from '../../web/controls'
let now=0;Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true})
type Sent={at:number,duration:number,strongMagnitude:number,weakMagnitude:number}
const sent:Sent[]=[];Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[{vibrationActuator:{effects:[],playEffect:(_:string,e:any)=>{sent.push({...e,at:now});return Promise.resolve()}}}]},configurable:true})
const {rumble}=await import('../../web/haptics')
// The heavy motor is slower than the light one. Below a tenth neither starts.
const slow={strong:.055,weak:.03},stands=.1
function hands(l:Sent[],until:number){const out:{t:number,strong:number,weak:number}[]=[];const w={strong:0,weak:0};let i=-1
 for(let t=0;t<until;t++){while(l[i+1]&&l[i+1]!.at<=t)i++;const e=l[i],on=e&&t<e.at+e.duration
  for(const k of ['strong','weak'] as const){let u=on?e![`${k}Magnitude`]:0;if(u<stands)u=0;w[k]+=(u-w[k])*.001/slow[k]}
  out.push({t,...w})}
 return out}
const s=new Float32Array(stateSize);s[8]=1;s[19]=-1;s[St.Left]=-1
function ride(gait:number,feet:[number,number][],stride:number,much:Partial<Record<number,number>>={}){
 s[6]=gait;for(const [k,v] of Object.entries(much))s[+k]=v!;sent.length=0;now=0;const p=new Pulse();p.clear(30);const beats:{t:number,limb:number}[]=[]
 for(let n=0;n<6;n++)for(const [at,limb] of feet){const t=Math.round((n+at)*stride*1000);while(now<t){now=Math.min(t,now+8);const f=p.step(s);if(f)rumble(0,f.kind,defaults.rumble,f.hands,f.much)}
  const f=p.event({tick:0,type:Happens.Step,index:-1,value:6,limb} as never,s,true);if(f)rumble(0,f.kind,defaults.rumble,f.hands,f.much);beats.push({t,limb})}
 const h=hands(sent,now+400);return {h,beats}
}
const canter:[number,number][]=[[0,0],[.26,2],[.26,1],[.5,3]],{h,beats}=ride(3,canter,.58)
const all=(q:{strong:number,weak:number})=>Math.max(q.strong,.7*q.weak),peak=(t:number)=>Math.max(...h.slice(t,t+90).map(all)),low=(t:number)=>all(h[t]!)
const felt=beats.filter(b=>b.limb!==2)
for(const b of felt.slice(3)){assert.ok(peak(b.t)>.13,`Foot ${b.limb} reaches ${peak(b.t).toFixed(2)}`);assert.ok(low(b.t)<.5*peak(b.t),'Between two of them it is slow again')}
// The gap after the third beat is the longest silence: there the hand knows where the stride is.
const quiet=h.slice(1200,2900).filter(q=>all(q)<.03).length/1700;assert.ok(quiet>.2&&quiet<.7,'Silence '+quiet)
// A pull is felt in every stride for as long as it lasts, and more than the canter alone.
const pull=ride(3,canter,.58,{[St.Against]:.8}),leads=pull.beats.filter(b=>b.limb===3).slice(1),top=(l:typeof h,t:number)=>Math.max(...l.slice(t,t+130).map(q=>q.strong))
for(const b of leads)assert.ok(top(pull.h,b.t)>1.5*top(h,b.t),`${top(pull.h,b.t)} ${top(h,b.t)}`)
s[St.Against]=0
// A stumble and a stop are two blows each, and not the same two.
const two=(type:number,value:number)=>{const p=new Pulse();p.clear(30);const l=[p.event({type,value,limb:1,index:1} as never,s,true)!.kind];for(let i=0;i<60;i++){const f=p.step(s);if(f)l.push(f.kind)}return l}
assert.deepEqual([two(Happens.Stumble,.8),two(Happens.Refusal,4),[]],[['slip','pull'],['stop','knock'],[]])
console.log('In the hands: '+felt.slice(3,6).map(b=>`foot ${b.limb} ${peak(b.t).toFixed(2)}`).join(', ')+`, ${Math.round(100*quiet)}% of the stride silent`)
{// Triggers that move carry the reins from riding 33 on: all the time, left and right by themselves, and
 // the footfall under them is not cut short. Who has let go feels nothing, and one player nothing of the other.
 const {reins}=await import('../../web/haptics'),seen:[number,any][]=[];now+=5000
 Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[0,1].map(i=>({vibrationActuator:{effects:['trigger-rumble'],playEffect:(_:string,e:any)=>{seen.push([i,e]);return Promise.resolve()}}}))},configurable:true})
 const p=new Pulse();p.clear(33);s[6]=3;assert.equal(p.reins(s),undefined,'Older riding knows no pull')
 rumble(0,'hind',1);for(let t=0;t<580;t+=8){now+=8;const nod=.4+.4*Math.sin(t/580*2*Math.PI);s[190]=nod;s[191]=.5*nod;reins(0,p.reins(s),1);if(t===304)rumble(1,'land',1)}
 const own=seen.filter(q=>q[0]===0).map(q=>q[1]),after=own[1]
 assert.ok(own.length>10&&own.length<18);assert.ok(after.strongMagnitude>.5&&after.duration<52,'The footfall goes on under the reins')
 const l=own.slice(1).map(e=>e.leftTrigger);assert.ok(Math.max(...l)>.7&&Math.min(...l)<.1);assert.ok(own.slice(1).every(e=>e.rightTrigger<=.51*e.leftTrigger+.001))
 assert.equal(seen.filter(q=>q[0]===1).length,1)
 s[190]=s[191]=0;const n=seen.length;for(let t=0;t<200;t+=8){now+=8;reins(0,p.reins(s),1)}assert.equal(seen.length,n)
}
{// Before a no the hand hears it: the count does not grow, the stride begins with a stutter, the rein goes light.
 const near=(doubt:number)=>{const p=new Pulse();p.clear(33);s[St.Against]=0;s[St.Wavers]=doubt;s[St.Left]=1;s[190]=s[191]=.6;const of=(l:number)=>p.event({type:Happens.Step,limb:l,value:6,index:-1} as never,s,true)
  const hind=of(0)!,stutter=Array.from({length:20},()=>p.step(s)).filter(f=>f?.kind==='hoof').length;return {hind:hind.much,stutter,lead:of(3)!.much,rein:p.reins(s)![0]}}
 const sure=near(0),first=near(.36),no=near(1);assert.equal(sure.stutter,0);assert.equal(first.stutter,1);assert.equal(no.stutter,1)
 assert.ok(no.lead<.4*sure.lead&&first.lead<sure.lead&&no.rein<.6*sure.rein&&no.hind<sure.hind);assert.deepEqual(near(.15),sure,'A small doubt is his own')
}
