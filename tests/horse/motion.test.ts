// The quarters from behind, the shape over a fence and the horse behind them.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4,Quaternion,SkinnedMesh,Vector3} from 'three'
import {gaits} from '../../web/horse/gait-trunk'
import {rearWave,type Rear} from '../../web/horse/gait-rear'
import {approachShape,good,hoofForm,jumpClock,jumpShape,plain,pushFor,formOf,formAt,railGap,type Form,type Shape} from '../../web/horse/jump-form'
import {plain as still,styleOf,styles} from '../../web/horse/style-table'
import {CHEST} from '../../web/horse/rig-bend'
import {neutral} from '../../content/horse'
import {schooling} from '../../content/courses'
import {Run} from '../../web/run'
import {mare} from '../rig-canvas'
const {pair}=await import('../../web/pair')
const deg=180/Math.PI,range=(f:(x:number)=>number)=>{let lo=1e9,hi=-1e9;for(let i=0;i<240;i++){const v=f(i/240);lo=Math.min(lo,v);hi=Math.max(hi,v)}return hi-lo}

// Degrees over one stride, held to what has been measured on horses (docs/gaits.md),
// with a little room. The back bends sideways less than in the studies. The tip is
// that of the pelvis alone, the trunk adds the rest (tools/gaits.ts measures both).
const measured:[string,number,Partial<Record<keyof Rear,[number,number]>>][]=[
 ['walk',1.6,{roll:[8,10.5],yaw:[5.5,9.7],tip:[5,8],bend:[5,13.5]}],
 ['trot',3.3,{roll:[5.8,12.9],yaw:[3.5,6],tip:[5,8.5],bend:[3,8.6]}],
 ['canter',6,{yaw:[4.5,8.5],bend:[3,10.6],swing:[4,8]}]
]
for(const [name,speed,want] of measured)for(const lead of [-1,1]){
 const wave=(t:number)=>rearWave(t*2*Math.PI,lead,gaits(speed),1,1)
 for(const [part,[a,b]] of Object.entries(want) as [keyof Rear,[number,number]][]){
  const got=range(t=>wave(t)[part])*deg
  assert(got>a&&got<b,`${name}: ${part} goes through ${got.toFixed(1)}°, measured ${a} to ${b}`)
 }
}
// Nothing jumps where the phase starts again, or when the lead changes there.
for(const lead of [-1,1])for(const part of ['roll','yaw','tip','bend','swing','sway','ribs'] as const){
 const a=rearWave(1e-4,lead,gaits(6),1,1)[part],b=rearWave(2*Math.PI-1e-4,-lead,gaits(6),1,1)[part]
 assert(Math.abs(a-b)<.0035,`${part} jumps by ${a-b} at a change of lead`)
}

// The clock of a jump: untouched for old rides, never backwards, take-off on take-off.
for(let i=0;i<=100;i++)assert.equal(jumpClock(i/100,.9,21),i/100)
for(const T of [.5,.65,.8,1]){
 let last=0
 for(let i=0;i<=400;i++){const a=jumpClock(i/400,T,22);assert(a>=last-1e-9&&a<=1+1e-9);last=a}
 assert(Math.abs(jumpClock(pushFor(22,T)/T,T,22)-.145)<1e-9)
}

// Every kind of jump by every horse is one movement, for the shortest and the longest
// arc of the game. A step is what one tick of 1/120 s adds.
const none:Form={deep:0,long:0,tired:0,over:0,free:0},kinds:Form[]=[good,{...none,free:1},{...none,free:-1},{...none,deep:1},{...none,long:1},{...none,tired:1},{...none,over:1}]
const parts=['pitch','neck','head','chest','tuck','roll','yaw'] as const
let worst=0
for(const revision of [18,22])for(const T of [.5,.65,.9,1])for(const form of kinds)for(const manner of styles){
 const push=pushFor(revision,T),at=(tick:number)=>jumpShape(tick/120,T-tick/120,push,1,form,manner);let last:Shape|undefined
 for(let tick=0;tick<=T*120+45;tick++){
  const now=at(tick)
  for(const k in now)assert(Number.isFinite(now[k as keyof Shape]))
  if(last)for(const k of parts)worst=Math.max(worst,Math.abs(now[k]-last[k])*deg)
  last=now
 }
 // It ends in the canter, with nothing left over.
 for(const k of parts)assert(Math.abs(last![k])<.02,`${k} is still ${last![k]} after the landing`)
}
assert(worst<4.5,`a joint turns by ${worst.toFixed(1)}° in one tick`)
assert.deepEqual(approachShape(Infinity,0),approachShape(9,0))
// A hoof near a rail is where it is judged, whatever the horse and the jump.
for(const form of kinds)for(const manner of styles)for(const fore of [true,false])for(let f=0;f<=1;f+=.05)
 assert.deepEqual(Object.values(hoofForm(fore,.24,.9,f,form,manner)).map(Math.abs),[0,0,0])
for(let f=0;f<=1;f+=.05)assert(Object.values(hoofForm(true,2,.9,f)).every(x=>Math.abs(x)<1e-12),'a good jump of a plain horse is the one of the core')
// The report of the core says what kind of jump it was.
assert.deepEqual(formOf(undefined),none)
assert.equal(formOf({off:-.9}).deep,1);assert.equal(formOf({off:.8}).long,1);assert.equal(formOf({off:0},.1).tired,1)

const told=[{type:3,tick:100,index:0,jump:{off:0,up:4,impulsion:.8}},{type:5,tick:140,index:0},{type:22,tick:300,index:1},{type:3,tick:320,index:1,jump:{off:-.2,up:4,impulsion:.8}}],tall=()=>1.2
assert.equal(formAt(told,99,tall),good);assert.equal(formAt(told,310,tall).deep,0);assert.equal(formAt(told,320,tall).deep,.5)
assert(formAt(told,320,tall).over>formAt(told,319,tall).over+.1)
assert.equal(formAt([{type:3,tick:5,index:0}],9,tall),good)
// One stride more that still ends in the right spot is a good jump.
assert(formAt([{type:3,tick:5,index:0,jump:{off:-.04}},{type:22,tick:5,index:0,value:.04}],9,tall).deep<.1)
// As the core sends them: the take-off first, then the long spot in the same tick. The next
// jump has nothing of it.
{const jump={off:0,up:4,impulsion:.8},ride=[{type:3,tick:100,index:1,jump},{type:23,tick:100,index:1},{type:12,tick:190,index:1},{type:3,tick:400,index:2,jump}]
 assert.equal(formAt(ride,150,tall).long,.5);assert.equal(formAt(ride,450,tall).long,0)}

// Six horses, and one for every record.
assert.equal(styles[0],still);assert.deepEqual({...plain},{round:1,tight:0,twist:0,fling:1})
const known=Object.keys(still).filter(k=>k!=='top') as Exclude<keyof typeof still,'top'>[]
for(let i=0;i<6;i++)for(let j=0;j<i;j++)assert(known.filter(k=>Math.abs(styles[i][k]-styles[j][k])>.04).length>=6,`horses ${j} and ${i} move alike`)
assert.deepEqual(styleOf(neutral,7),styleOf(neutral,7));assert.notDeepEqual(styleOf(neutral,7),styleOf(neutral,8))
for(let seed=0;seed<300;seed++){
 const m={...neutral};for(const k of Object.keys(m) as (keyof typeof m)[])m[k]=(seed*37+k.length*53)%101
 const s=styleOf(m,seed)
 assert(known.every(k=>Number.isFinite(s[k]))&&s.knee>=-.35&&s.knee<=.9&&Math.abs(s.neck)<=.15&&s.back>=.6&&s.back<=1.4&&Math.abs(s.ears)<=1&&Math.abs(s.twist)<=1)
 const {stretch,basket,flex,...habits}=s.top!;assert(stretch!>=-.45&&stretch!<=.75&&basket!>=0&&basket!<=.9&&flex!>=0&&flex!<.35&&Object.values(habits).every(x=>x>=0&&x<=1))
}

// The whole horse through a real fence of the simulation, tick by tick, for every kind of
// jump and every horse. The core counts the fence when the horse is over its front rail:
// nothing may snap there. Half a metre before that rail is half a metre, whichever fence counts.
{
 const g=schooling.g[1],before=(m:number)=>railGap([schooling.g[0],g],g.p[0]-m*g.d[0],g.p[1]-m*g.d[1])
 assert(Math.abs(before(.5)-.5)<1e-9&&before(0)===0&&before(2)>1.9)
 const actor=pair(await mare(true),0,0,true,schooling),joints=actor.horse.skeleton.bones.filter(b=>!/Ear|Lid|Nostril|Jaw/.test(b.name))
 const ride=JSON.parse(readFileSync('public/rounds.json','utf8')).find((r:{id:string})=>r.id==='balanced');ride.c=schooling;ride.version=14
 const run=new Run(new WebAssembly.Module(readFileSync('public/ride.wasm')),schooling,0,ride.help,0,0,ride),turn=new Matrix4(),v=new Vector3()
 for(const [form,manner] of [...kinds.map(k=>[k,still] as const),...styles.map(m=>[good,m] as const)]){
  actor.way.form=form;actor.way.manner=manner;let last:Quaternion[]|undefined,most=0,where=''
  for(let tick=770;tick<=900;tick++){
   run.seek(tick);const s=run.s
   actor.pose(s,tick/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt(),run.rec.version,run.shoesAt())
   const spine=joints[0].matrix.clone().invert(),now=joints.map(b=>{const q=new Quaternion();turn.multiplyMatrices(spine,b.matrix).decompose(v,q,v.clone());return q})
   last?.forEach((q,i)=>{const a=q.angleTo(now[i])*deg;if(a>most){most=a;where=joints[i].name+' at tick '+tick}})
   last=now
  }
  assert(most<13.5,`${where} turns by ${most.toFixed(1)}° in one tick`)
 }
}

// The back has a joint more than the file, and every point of skin still has all of
// its weight. What lies under the saddle stays with the saddle.
for(const low of [true,false]){
 const model=await mare(low)
 const {horse}=pair(model,0,0,low,schooling) as unknown as {horse:SkinnedMesh},names=horse.skeleton.bones.map(b=>b.name),{position:p,skinIndex:j,skinWeight:w}=horse.geometry.attributes
 assert.equal(names.filter(n=>n===CHEST).length,1)
 // The model stays as it was, for the next pair made from it.
 const {bones,boneInverses}=(model.getObjectByName('Thalia') as SkinnedMesh).skeleton
 assert.equal(bones.length,48);assert.equal(boneInverses.length,48)
 const spine=names.indexOf('Spine'),chest=names.indexOf(CHEST);let front=0
 for(let i=0;i<p.count;i++){
  let sum=0
  for(let k=0;k<4;k++){
   const at=j.getComponent(i,k),part=w.getComponent(i,k);sum+=part
   assert(at<names.length&&part>=0)
   // From the pommel on the skin goes with the chest: a back that bends needs the length of the
   // saddle for it (rig-bend.ts). Under the seat, behind .15 m, it may not.
   if(at===chest&&part>.3){front++;assert(p.getX(i)>.15)}
  }
  assert(Math.abs(sum-1)<.02,`point ${i} has ${sum} of its weight`)
 }
 assert(front>100&&spine>=0)
}
console.log('Quarters inside the measured ranges, every jump in one movement (at most '+worst.toFixed(1)+'° a tick), six horses, whole weights')
