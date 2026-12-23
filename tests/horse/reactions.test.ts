// What the horse feels: every reaction is one movement that begins and ends in the
// canter, a seek shows the same horse as riding there, and the hooves stay the core's.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4,Quaternion,Vector3} from 'three'
import {follow} from '../../web/horse/life'
import {blank,buck,calm,flinch,look,moodAt,runOut,slip,spook,state,stop,stumble,type Mood,type Told} from '../../web/horse/reactions'
import {styles} from '../../web/horse/style-table'
import {Happens as H,St,stateSize} from '../../content/ride-events'
import {schooling} from '../../content/courses'
import {landmarks} from '../../web/anatomy'
import {Run} from '../../web/run'
import {mare} from '../rig-canvas'
import {hoofRoom} from './hoof-room'
const {pair}=await import('../../web/pair')
const deg=180/Math.PI,all=Object.keys(calm) as (keyof Mood)[]
const numbers=(p:Partial<Mood>)=>all.flatMap(k=>[p[k]??calm[k]].flat() as number[])

// One at a time. A step is what one tick adds. Turns of the trunk and the pelvis move
// whole legs, a head may be quicker.
const kinds:[string,(t:number,a:number)=>Partial<Mood>][]=[
 ['look',(t,a)=>look(t,a*Math.min(1,t/.3)*Math.max(0,1-t/3),a)],['spook left',(t,a)=>spook(t,a,-1)],['spook right',(t,a)=>spook(t,a,1)],
 ...[0,1,2,3].map(i=>['stumble '+i,(t:number,a:number)=>stumble(t,a,i)] as [string,(t:number,a:number)=>Partial<Mood>]),
 ...[0,1,2,3].map(i=>['slip '+i,(t:number,a:number)=>slip(t,a,i,i<2?-1:1)] as [string,(t:number,a:number)=>Partial<Mood>]),
 ['buck',(t,a)=>buck(t,a,1)],['stop',stop],['rail',(t,a)=>flinch(t,a,true)]
]
const slow=['pitch','chest','tuck','roll','yaw','bank','swing'] as const,quick=['neck','head','bend','face','tilt'] as const
for(const [name,f] of kinds){
 assert(numbers(f(0,1)).every(x=>Math.abs(x)<1e-9),name+' begins with a jump')
 let last=numbers(f(0,1)),far=0
 for(let i=1;i<=420;i++){
  const now=f(i/120,1),was=f((i-1)/120,1),list=numbers(now)
  assert(list.every(Number.isFinite))
  for(const k of slow)assert(Math.abs((now[k]??0)-(was[k]??0))*deg<1.5,`${name}: ${k} turns by ${((now[k]??0)-(was[k]??0))*deg}° in a tick`)
  for(const k of quick)assert(Math.abs((now[k]??0)-(was[k]??0))*deg<4,`${name}: ${k} turns by ${((now[k]??0)-(was[k]??0))*deg}° in a tick`)
  last=list;far=Math.max(far,...list.map(Math.abs))
 }
 assert(last.every(x=>Math.abs(x)<1e-9),name+' never ends');assert(far>.05,name+' cannot be seen')
 // A weak one is a small one.
 for(const t of [.1,.2,.4]){const [weak,strong]=[numbers(f(t,.3)),numbers(f(t,.8))];strong.forEach((x,i)=>assert(Math.abs(weak[i])<=Math.abs(x)+1e-9||Math.abs(x)<.02,`${name} is no smaller at .3`))}
}
// Left and right are mirror images.
{const a=spook(.25,.8,1),b=spook(.25,.8,-1);for(const k of ['bank','bend','face','tilt','swing','yaw','roll'] as const)assert(Math.abs(a[k]!+b[k]!)<1e-9);assert(Math.abs(a.neck!-b.neck!)<1e-9&&a.ears![0]===b.ears![1])}
assert.deepEqual(numbers(runOut(0,1)).map(Math.abs),numbers(calm));assert(numbers(state(3,0,0)).every(x=>Math.abs(x)<1e-9))

// The events of a ride. Nothing on its mind is exactly nothing, and old rides know only
// a stop and a touched rail.
const s=(more:Record<number,number>={})=>{const s=new Float32Array(stateSize);s[19]=-1;s[St.Tank]=1;for(const k in more)s[k]=more[k];return s}
assert.equal(moodAt([],50,s(),22),calm);assert.deepEqual({...calm},blank())
const told:Told[]=[{type:H.Spook,tick:100,value:.8,side:1},{type:H.RunOut,tick:900,side:-1},{type:H.Refusal,tick:960,value:4,side:-1},{type:H.Refusal,tick:1500,value:4},{type:H.Look,tick:2000,value:.7,index:3}]
assert.equal(moodAt(told,99,s(),22),calm);assert(moodAt(told,130,s(),22).bend>.2);assert.equal(moodAt(told,600,s(),22),calm)
assert(moodAt(told,950,s(),22).bend<-.2,'he ducks out to the left with the head to the right');assert.equal(moodAt(told,1200,s(),22),calm)
assert(moodAt(told,1540,s(),18).neck>.15);assert.equal(moodAt(told,2050,s({[St.LookHow]:.7}),18),calm)
assert(moodAt(told,2050,s({[St.LookHow]:.7}),22).neck>.1);assert.equal(moodAt(told,2500,s(),22),calm)
assert(moodAt([],50,s({[St.Tank]:.1}),22).heave>.9);assert(moodAt([],50,s({[St.Heat]:.9,[St.Hand]:.7}),22).jaw>.3)
// Everything at once still leaves the neck on the horse.
{const m=moodAt([H.Buck,H.Stumble,H.Slip,H.Spook,H.Refusal].map(type=>({type,tick:100,value:1,limb:1,side:1})),125,s({[St.LookHow]:1,[St.Heat]:1}),22);assert(Math.abs(m.neck)<=.8&&Math.abs(m.bend)<=.55&&m.ears.every(e=>Math.abs(e)<=1))}

// The whole horse in the canter of the schooling round, with everything that can happen
// to it, tick by tick: no joint turns faster than it does in a jump, elbow and hock stay
// open, every hoof is where the core has it.
{
 const actor=pair(await mare(true),0,0,true,schooling),joints=actor.horse.skeleton.bones.filter(b=>!/Ear|Lid|Nostril|Jaw/.test(b.name))
 const ride=JSON.parse(readFileSync('public/rounds.json','utf8')).find((r:{id:string})=>r.id==='balanced');ride.c=schooling;ride.version=14
 const run=new Run(new WebAssembly.Module(readFileSync('public/ride.wasm')),schooling,0,ride.help,0,0,ride),turn=new Matrix4()
 const legs=['LH','LF','RH','RF'],bones=legs.map(l=>['Upper','Lower','Cannon'].map(k=>actor.horse.skeleton.getBoneByName(l+k)!)),binds=[0,1,2,3].map(landmarks)
 // The middle joint of each leg: elbow in front, hock behind.
 const shut=(i:number)=>{
  const fore=i%2>0,b=binds[i],at=(k:number,p:Vector3)=>p.clone().applyMatrix4(bones[i][k].matrix),[p,q,r]=fore?[at(0,b[0]),at(0,b[1]),at(1,b[2])]:[at(1,b[1]),at(1,b[2]),at(2,b[3])]
  return p.sub(q).angleTo(r.sub(q))*deg
 }
 const dips:Record<number,number[]>={[H.Stumble]:[-.15,-.19,.84],[H.Slip]:[-.06,.05,.42],[H.Buck]:[.07,-.20,.5]}
 const through=(from:number,to:number,e:Told)=>{
  let last:Quaternion[]|undefined,most=0,where='';const least=[180,180,180,180]
  for(let tick=from;tick<=to;tick++){
   run.seek(tick);const s=new Float32Array(stateSize);s.set(run.s);s[St.Tank]=1
   {const [up,tilt,span]=dips[e.type]??[0,0,1],t=(tick-e.tick)/120/span,h=t>0&&t<1?Math.sin(Math.PI*t)**2:0;s[16]+=up*h*e.value!;s[18]+=tilt*h*e.value!;follow(actor.way,{events:[e],c:schooling,version:22},s)}
   actor.pose(s,tick/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt())
   const spine=joints[0].matrix.clone().invert(),now=joints.map(b=>{const q=new Quaternion();turn.multiplyMatrices(spine,b.matrix).decompose(new Vector3(),q,new Vector3());return q})
   last?.forEach((q,i)=>{const a=q.angleTo(now[i])*deg;if(a>most){most=a;where=joints[i].name+' at tick '+tick}});last=now
   for(let i=0;i<4;i++){least[i]=Math.min(least[i],shut(i));if(s[15]&1<<i)hoofRoom(s,i,new Vector3().setFromMatrixPosition(actor.feet[i].matrix),0,schooling)}
  }
  return {most,where,least}
 }
 // tools/gaits.ts finds 27° in a sixtieth of a second just after a take-off, and an elbow
 // that shuts to 30° over the rail (docs/gaits.md). A stumble may come near the first and
 // must stay well clear of the second: the core lets the chest down by 15 cm in it.
 const fast=13.5,elbow=38,hock=60;let most=0,least=[180,180,180,180]
 for(const [type,more] of [[H.Spook,{side:1}],[H.Spook,{side:-1}],...[0,1,2,3].map(limb=>[H.Stumble,{limb}]),[H.Slip,{limb:0,side:-1}],[H.Slip,{limb:2,side:1}],[H.Slip,{limb:1,side:-1}],[H.Buck,{}],[H.Refusal,{}],[H.RunOut,{side:1}]] as [number,object][])for(const begin of [440,455,470,485,500]){
  const got=through(begin-2,begin+150,{type,tick:begin,value:1,...more}),what=type+' '+JSON.stringify(more)+' at '+begin
  assert(got.most<fast,`${what}: ${got.where} turns by ${got.most.toFixed(1)}° in one tick`)
  got.least.forEach((a,i)=>assert(a>(i%2?elbow:hock),`${what}: ${legs[i]} shuts to ${a.toFixed(0)}°`))
  most=Math.max(most,got.most);least=least.map((a,i)=>Math.min(a,got.least[i]))
 }
 // Riding there and seeking there is one picture, and the same event twice is no other.
 const at=(e?:Told)=>{run.seek(470);const s=new Float32Array(stateSize);s.set(run.s);follow(actor.way,{events:e?[e]:[],c:schooling,version:22},s);actor.pose(s,470/120,0,Infinity,false,run.prepared,run.leanAt(),run.lookAt(),14,run.shoesAt());return joints.map(b=>b.matrix.toArray())}
 const e:Told={type:H.Spook,tick:450,value:.8,side:1},first=at(e);at();assert.deepEqual(at(e),first)
 assert.equal(styles[0],actor.way.manner)
 console.log(`Every reaction is one movement. Joints at most ${most.toFixed(1)}° a tick, elbows open to ${Math.min(least[1],least[3]).toFixed(0)}°, hocks to ${Math.min(least[0],least[2]).toFixed(0)}°`)
}
