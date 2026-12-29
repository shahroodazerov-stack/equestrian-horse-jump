// What the horse does to the rider: each jolt is one movement that begins and ends in the
// quiet seat, nothing leaps from one tick to the next, a leather keeps its length and a lost
// iron hangs clear of the horse. Without an event the seat is what it was, to the bit.
import assert from 'node:assert/strict'
import {Vector3,type Matrix4} from 'three'
import {balanceAt,blank,buck,hanging,ironsAt,joltAt,runOut,slip,spook,stop,stumble,unseated,type Jolt} from '../../web/people/ride-jolt'
import {flank} from '../../web/people/ride-fit'
import {Happens as H,St,stateSize} from '../../content/ride-events'
import {stage,zero,type Scene} from './jolt-kit'
const flat=(p:Partial<Jolt>)=>(Object.keys(blank()) as (keyof Jolt)[]).flatMap(k=>([p[k]??blank()[k]].flat(3) as number[]))
const kinds:[string,(t:number,a:number)=>Partial<Jolt>][]=[
 ['unseated left',(t,a)=>unseated(t,a,-1)],['unseated right',(t,a)=>unseated(t,a,1)],['spook',(t,a)=>spook(t,a,-1)],['buck',buck],['stumble',stumble],['stop',(t,a)=>stop(t,a,1)],['slip',(t,a)=>slip(t,a,1)],
 ['run-out',(t,a)=>runOut(a*Math.min(1,t/.3)*Math.max(0,1-t/2),1)]
]
for(const [name,f] of kinds){
 assert(flat(f(0,1)).every(x=>Math.abs(x)<1e-9),name+' begins with a leap');assert(flat(f(3,1)).every(x=>Math.abs(x)<1e-9),name+' never ends')
 let far=0;for(let t=0;t<3;t+=1/60)far=Math.max(far,...flat(f(t,1)).map(Math.abs));assert(far>.05,name+' cannot be seen')
}
// Left and right are mirror images. A good seat in the middle is no jolt at all.
{const a=unseated(.3,.8,1),b=unseated(.3,.8,-1);for(const k of ['across','tip','bend','turn','tilt'] as const)assert(Math.abs(a[k]!+b[k]!)<1e-9);assert.deepEqual(a.hold,[...b.hold!].reverse());assert.deepEqual(a.foot,[...b.foot!].reverse())}
assert(flat(hanging(1,0)).every(x=>Math.abs(x)<1e-12))
const s=(more:Record<number,number>={})=>{const s=new Float32Array(stateSize);s[19]=-1;s[St.Seat]=1;for(const k in more)s[k]=more[k];return s}
assert.equal(joltAt([],50,s(),22),undefined);assert.equal(joltAt([{type:H.Buck,tick:10,value:1}],900,s(),22),undefined);assert(joltAt([],50,s({[St.Seat]:.1}),22)!.hold[0]>.7)
assert.equal(joltAt([],50,s({[St.Seat]:0}),18),undefined,'an old ride has no seat to lose')
// A landing that takes the balance twice, in one tick or in two, takes it little by little too. The seat fell by 3 cm in that tick.
for(const [one,two] of [[100,100],[92,100]]){
 const told=[{type:H.Unseated,tick:one,value:.65,side:1},{type:H.Unseated,tick:two,value:.26,side:-1}];let seat=1,lean=0,last={seat,lean}
 for(let tick=88;tick<140;tick++){
  // The core: the balance comes back, and a blow takes it in one tick.
  seat=1-(1-seat)*Math.exp(-.52/120);lean*=Math.exp(-.9/120);for(const e of told)if(e.tick===tick){seat-=e.value/1.7;lean+=e.side*e.value}
  const now=balanceAt(told,tick,s({[St.Seat]:seat,[St.Lean]:lean}));assert(Math.abs(now.seat-last.seat)<.04&&Math.abs(now.lean-last.lean)<.04,`the balance leaps by ${(now.seat-last.seat).toFixed(2)} ${tick-two} ticks after the second blow`);last=now
 }
 assert(Math.abs(last.seat-seat)<1e-6&&Math.abs(last.lean-lean)<1e-6)
}
assert(ironsAt([],50,s({[St.Irons]:2}),22)[1].free===1&&ironsAt([],50,s({[St.Irons]:2}),22)[0].free===0)
{const told=[{type:H.StirrupLost,tick:10,side:1},{type:H.StirrupFound,tick:200,side:1}];assert(ironsAt(told,100,s({[St.Irons]:2}),22)[1].free===1);assert(ironsAt(told,215,s(),22)[1].free>.3);assert(ironsAt(told,300,s(),22)[1].free===0)}

const {actor,show}=await stage()
const joints=()=>[actor.torso.position,actor.face.position,...actor.limbs.flatMap(l=>[l.arm.position,l.sleeve.position,l.wrist,l.thigh.position,l.shin.position,l.shoe.position])].map(v=>v.clone())
const scenes:Record<string,Scene>={
 'a spook to the left':{type:H.Spook,value:.8,side:-1,also:[{type:H.Unseated,value:.5,side:1}]},'a buck':{type:H.Buck,value:.8},'a stumble':{type:H.Stumble,value:.8,limb:1,also:[{type:H.Unseated,value:.4,side:1}]},
 'thrown off balance':{type:H.Unseated,value:.9,side:-1},'a stop':{type:H.Refusal,value:4,still:true,speed:0,also:[{type:H.Unseated,value:.6,side:1}]},'a run-out':{type:H.RunOut,side:1},'a lost iron':{type:H.StirrupLost,side:1,also:[{type:H.StirrupFound,side:1,tick:zero+170}]}
}
// What the canter does by itself is no fault of the jolt.
const calm:Vector3[][]=[];for(let i=0;i<=300;i++){show({type:0},i/120);calm.push(joints())}
let most=0,sharpest=0
for(const [name,scene] of Object.entries(scenes)){
 let last:Vector3[]|undefined,before:Vector3[]|undefined
 for(let i=-2;i<=300;i++){
  const state=show(scene,i/120),now=joints(),base=scene.still||i<0?undefined:calm[i]
  const off=now.map((p,k)=>base?p.clone().sub(base[k]):p)
  // A head may be thrown at three metres a second, but no speed may come from nowhere.
  if(last&&(base||scene.still)&&i>0)off.forEach((p,k)=>{const step=p.clone().sub(last![k]),d=step.length()*1000,turn=before?step.sub(last![k].clone().sub(before[k])).length()*1000:0;most=Math.max(most,d);sharpest=Math.max(sharpest,turn);assert(d<34&&turn<9,`${name}: joint ${k} leaps ${d.toFixed(0)} mm, ${turn.toFixed(0)} more than the tick before, at ${(i/120).toFixed(3)} s`)})
  before=last;last=base||scene.still?off:undefined;void state
 }
}
// The bones keep their length whatever happens.
{
 const f=actor.person.fit
 for(const scene of Object.values(scenes))for(let i=0;i<=240;i+=7){show(scene,i/120);for(const l of actor.limbs)for(const [a,b,n] of [[l.thigh.position,l.shin.position,f.thigh],[l.shin.position,l.shoe.position,f.shin],[l.arm.position,l.sleeve.position,f.upper],[l.sleeve.position,l.wrist,f.fore]] as const)assert(Math.abs(a.distanceTo(b)-n)<.002,'A bone has changed its length')}
}
// The empty iron swings, keeps clear of the horse and does not stay with the boot.
{
 const bone=actor.person.skeleton.bones.find(b=>b.name==='IronR')!,boot=actor.person.skeleton.bones.find(b=>b.name==='FootR')!,eye=new Vector3(),xs:number[]=[]
 const f=actor.person.fit as unknown as Record<string,number[]>
 const at=(m:Matrix4)=>eye.set(f.ankleR[0]+.10,f.ankleR[1]+.05,f.ankleR[2]).applyMatrix4(m).clone()
 show({type:0},.5);assert(at(bone.matrix).distanceTo(at(boot.matrix))<1e-6,'The iron is not on the boot')
 for(let i=60;i<160;i++){show(scenes['a lost iron'],i/120);const p=at(bone.matrix).applyMatrix4(actor.bones[0].matrix.clone().invert());xs.push(p.x);assert(p.z>flank(p.x,p.y)-.01,'The iron is in the horse')}
 assert(Math.max(...xs)-Math.min(...xs)>.08,'The iron does not swing')
 show(scenes['a lost iron'],2.4);assert(at(bone.matrix).distanceTo(at(boot.matrix))<1e-6,'The iron was not found again')
}
// A step back shows the same rider, and without an event he sits as he always has.
{const a=(show(scenes['a buck'],.35),joints());show(scenes['a spook to the left'],.5);show(scenes['a buck'],.35);assert.deepEqual(joints(),a)}
{const a=(show({type:0},.4),joints());const told=actor.way;void told;show({type:H.Buck,value:1,also:[]},-.2);const b=(show({type:0},.4),joints());assert.deepEqual(b,a)}
console.log(`Every jolt is one movement, at most ${most.toFixed(0)} mm a tick beside the canter and never ${(sharpest+.5).toFixed(0)} mm faster than the tick before`)
// A blow that pushes him over as far as it goes leaves nothing of how he sat before. From riding 37 on the event says it, and the picture goes on from there.
{
 const s=new Float32Array(200),sat={type:H.Unseated,tick:1000,value:.8,side:1,u:.565,v:.62};s[St.Seat]=.05;s[St.Lean]=1
 const at=(tick:number)=>balanceAt([sat],tick,s)
 assert.ok(Math.abs(at(1000).lean-.565)<.02&&Math.abs(at(1000).seat-.62)<.02,'he does not go on from how he sat')
 for(let t=1000;t<1040;t++)assert.ok(Math.abs(at(t+1).lean-at(t).lean)<.05,'he is thrown over in one tick')
}
