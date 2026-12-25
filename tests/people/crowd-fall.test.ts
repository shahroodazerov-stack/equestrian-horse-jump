// What the stand feels when a rider falls. One breath, hands at mouths and heads,
// not a hand that claps and nobody who talks, those behind get up. Then the rider
// sits up and the whole stand claps. All of it from the ride at one tick.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {schooling} from '../../content/courses'
import {visit} from '../../content/circuit'
import {Happens as H,St,stateSize} from '../../content/ride-events'
import {crush,invite} from '../../web/people/crowd-parties'
import {actor,bearing,natures} from '../../web/people/crowd-acting'
import {poseOf} from '../../web/people/crowd-rest'
import {unpack} from '../../web/people/crowd-pack'
import {feel,fallLasts,sitsUp,type Told} from '../../web/people/crowd-mood'
import {reservation} from '../../web/seating'
import {rand} from '../../web/mesh'
import {Run} from '../../web/run'
import {tellOf} from '../../web/people/feature'
import {neutral} from '../../content/horse'
import {rider} from '../../tools/riding/physics/lib'
import {ring} from '../../content/courses'
import type {RideEvent} from '../../web/sim'
import type {Person} from '../../web/crowd'

const people:Person[]=[],r=rand(9)
for(let b=0;b<7;b++)for(const {row,col} of reservation(14,15,196,b+3))people.push({x:49.1+row*.84,y:1.59+row*.386,z:(b-3)*10.5-4.6+col*.614,yaw:-Math.PI/2+(r()-.5)*.3,size:1,phase:r()*6.283,shade:1})
for(let z=-35;z<35;z+=.7+1.6*r()*r())people.push({x:46.9,y:0,z,yaw:-Math.PI/2,size:1,phase:r()*6.283,shade:1,stand:true})
const list=invite(people,visit(schooling,1,0,false));crush(list)
const raw=readFileSync('public/crowd/near.bin'),{poses}=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer)
const all=natures(list),act=actor(poses),mood=feel(schooling),o=bearing(),tick=3000
const event=(type:number,value=1,index=-1,at=tick):RideEvent=>({type,tick:at,index,value,limb:-1,plane:-1,u:0,v:0})
const place=[30,-4] as const
// The pair in canter thirty metres away. The fall is at tick 3000, then the horse goes on alone.
const state=(seconds:number,down=false)=>{const s=new Float32Array(stateSize);s[19]=-1;s[24]=3;s[4]=5;s[3]=.6;s[0]=tick+seconds*120;s[1]=place[0]+3*seconds;s[2]=place[1]+2*seconds;if(down){s[St.Down]=Math.max(0,seconds);s[St.DownSide]=1}return s}
type Look={pose:string,weights:Map<string,number>,lift:number,bounce:number,lean:number,dismay:number,cheer:number,look:number}
const see=(s:Float32Array,told?:Told,free=1,over=Infinity):Look[]=>{const m=mood.read(s,over,told);return all.map(n=>{
 act(n,s[0]/120,m,free,o);const weights=new Map<string,number>();let sum=0,best=''
 for(let i=0;i<o.count;i++){const p=poses[o.pose[i]];sum+=o.weight[i];weights.set(p,(weights.get(p)??0)+o.weight[i]);assert(o.weight[i]>=0&&Number.isFinite(o.weight[i]))}
 for(const [p,w] of weights)if(w>(weights.get(best)??0))best=p
 assert(Math.abs(sum-1)<1e-5);for(const v of [o.lift,o.bounce,o.lean,o.dismay,o.cheer,o.look])assert(Number.isFinite(v))
 return {pose:best,weights,lift:o.lift,bounce:o.bounce,lean:o.lean,dismay:o.dismay,cheer:o.cheer,look:o.look}
})}
const share=(l:Look[],f:(q:Look)=>boolean)=>l.filter(f).length/l.length,of=(q:Look,...names:string[])=>names.reduce((a,n)=>a+(q.weights.get(n)??0),0)
const hands=(q:Look)=>of(q,'bad','head','mouth','shead','smouth','clasp')>.5,claps=(q:Look)=>of(q,'clapA','clapB','sclapA','sclapB'),up=(q:Look)=>of(q,'stand','smouth','shead','sclapA','sclapB','sfold')>.5
const seatedOnly=(l:Look[])=>l.filter((_,i)=>all[i].seated)
{
 const fell:Told={events:[event(H.RiderFall)],version:22,at:()=>place},at=(t:number,free=1)=>see(state(t,true),fell,free)
 const before=at(-.5),frozen=at(1.3),clapping=at(sitsUp+1.7),later=at(fallLasts-1)
 assert.deepEqual(at(1.3),frozen,'A second look, or a step back, finds other people')
 assert(share(frozen,hands)>.45&&share(before,hands)<.2,'Hands at mouth and head: '+share(frozen,hands));assert(share(frozen,q=>q.dismay>.5)>.95)
 assert(share(at(.6),q=>q.lift>.5)>.6,'Nobody holds their breath');assert(share(before,q=>q.look>.3)>.03&&share(frozen,q=>q.look>.05)===0,'Somebody goes on talking')
 for(let t=.3;t<sitsUp;t+=.1)assert(share(at(t),q=>claps(q)>.02)===0,'Somebody claps while the rider lies there, after '+t.toFixed(1)+' s')
 assert(share(seatedOnly(before),up)<.02&&share(seatedOnly(at(1.9)),up)>.25,'Those behind stay down: '+share(seatedOnly(at(1.9)),up));const first=seatedOnly(at(1.9)).filter((_,i)=>!all.filter(n=>n.seated)[i].behind);assert(share(first,up)===0,'The first row gets up and hides the rest')
 assert(share(clapping,q=>claps(q)>.5)>.75,'The stand does not clap: '+share(clapping,q=>claps(q)>.5));assert(share(clapping,q=>q.dismay>.2)<.02&&share(clapping,q=>q.cheer>.3)>.8)
 assert(share(later,q=>claps(q)>.1)<.02&&share(seatedOnly(later),up)<.02,'It never ends')
 // Nobody jumps from one bearing to another: 25 ms move no weight by much.
 let worst=0;for(let t=.05,last=at(.05);t<fallLasts;t+=1/40){const now=at(t);now.forEach((q,i)=>{const p=last[i];worst=Math.max(worst,Math.abs(q.bounce-p.bounce)*10,Math.abs(q.lean-p.lean)*4);for(const n of ['stand','rise','smouth','mouth','bad','watch'])worst=Math.max(worst,Math.abs(of(q,n)-of(p,n)))});last=now};assert(worst<.55,'Somebody jumps: '+worst.toFixed(2))
 // At the edge towards the cards a figure does what a card can do.
 // Besides those everybody's card has the ways of sitting of that one person, and no others.
 const seated=all.filter(n=>n.seated),ownWays=seated.map(n=>[...new Set([1,2,3].filter(k=>n.guest.rest?.includes(k)||k===1&&n.guest.rest?.includes(2)).map(k=>poseOf(n.guest.who!,k)))].filter(p=>p!=='watch'))
 for(const t of [1.3,sitsUp+1.7])seatedOnly(at(t,0)).forEach((q,i)=>assert(of(q,'watch','bad','clapA','clapB','rise','stand','up',...ownWays[i])>.999,'A card cannot show '+q.pose))
 // Everybody looks at the rider, not at the horse that goes on.
 const m=mood.read(state(1.5,true),Infinity,fell);assert(Math.hypot(m.eyes[0]-place[0],m.eyes[1]+place[1])<1e-3);assert(m.roar===0&&m.polite===0&&m.hush===1)
 const blind=mood.read(state(1.5,true));assert(blind.fall.age===1.5,'Without a record of the ride nobody notices the fall')
 console.log({hands:+share(frozen,hands).toFixed(2),up:+share(seatedOnly(at(1.9)),up).toFixed(2),clap:+share(clapping,q=>claps(q)>.5).toFixed(2),worst:+worst.toFixed(2)})
}
{
 // A spook is seen by those beside it, a touched rail by the whole corner, a lost stirrup by riders.
 const near=all.map(n=>Math.hypot(n.guest.x-place[0],n.guest.z+place[1])),close=near.map(d=>d<22),afar=near.map(d=>d>32),told=(e:RideEvent):Told=>({events:[e],version:22,at:()=>place})
 const felt=(e:RideEvent,t=.55)=>{const l=see(state(t),told(e));const part=(k:boolean[])=>share(l.filter((_,i)=>k[i]),q=>q.dismay>.15);return [part(close),part(afar)]}
 const spook=felt(event(H.Spook,.8)),buck=felt(event(H.Buck,.8)),thrown=felt(event(H.Unseated,.9));assert(spook[0]>.3&&spook[1]===0,'A spook: '+spook);assert(buck[0]>.3&&buck[1]===0);assert(thrown[1]>0)
 const s=state(1.5);s[St.Irons]=1;const calm=see(state(1.5),{events:[]}),lost=see(s,told(event(H.StirrupLost)));let riders=0;lost.forEach((q,i)=>{if(all[i].rides)riders+=+(q.lean<calm[i].lean-.05);else assert.equal(q.lean,calm[i].lean)});assert(riders>.8*all.filter(n=>n.rides).length&&riders>20,'Riders do not lean forward: '+riders)
 // A touch frightens, and when the rail stays up they breathe out. When it falls they groan.
 const g=schooling.g[2],s2=state(1.3);s2[1]=g.p[0];s2[2]=g.p[1];const touch:Told={events:[event(H.Rattle,.05,2)],version:22};assert(mood.read(s2,Infinity,touch).relief.age>0);s2[66]=tick+4;const m=mood.read(s2,Infinity,touch);assert(m.relief.age<0&&m.groan.age>0)
}
{
 // A real ride of the newest riding with a real fall: live, shown again, and after a step back
 // the stand feels the same at the same tick, and it knows where the rider lies.
 const wasm=await WebAssembly.compile(readFileSync('public/ride22.wasm')),mount={...neutral,power:75,scope:70,care:60,courage:60,temper:95,stamina:60,stride:55,trust:50};let seen=0
 for(let seed=1;seed<=12&&!seen;seed++){
  const course=ring[0],ground={grip:1,deep:0,seed},run=new Run(wasm,course,0,0,0,3,undefined,{version:22,mount,ground}),h=rider(course,{pace:1,ask:null,assist:0}),there:number[][]=[];while(!run.finished&&run.s[0]<120*200){run.step(h(run.s));there[run.s[0]]=[run.s[1],run.s[2]]}
  const fall=run.rec.events.find(e=>e.type===H.RiderFall);if(!fall)continue
  seen++;run.rec.ticks=run.s[0];const soul=feel(course),live=soul.read(run.s,Infinity,tellOf(run));assert(live.fall.power===1&&live.fall.age>sitsUp)
  assert(Math.hypot(live.fall.x-there[fall.tick][0],live.fall.z+there[fall.tick][1])<2.5,'They look at the wrong place: '+[live.fall.x,live.fall.z,...there[fall.tick]])
  const again=new Run(wasm,course,0,0,0,3,structuredClone(run.rec)),at=(t:number)=>{again.seek(t);return JSON.stringify(soul.read(again.s,Infinity,tellOf(again)))}
  const shown=at(run.s[0]);assert.equal(shown,JSON.stringify(live),'A replay finds another stand');const early=at(fall.tick+90);at(fall.tick-600);assert.equal(at(fall.tick+90),early,'A step back finds another stand');assert(soul.read((again.seek(fall.tick-2),again.s),Infinity,tellOf(again)).fall.age<0,'They know it before it happens')
 }
 assert(seen,'No rider fell')
}
