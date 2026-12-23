// What a horse does while nothing happens (web/horse/life.ts): the same for the same clock
// and horse, never sudden, and a resting hind foot stands on its toe.
import assert from 'node:assert/strict'
import {Matrix4,Quaternion,Vector3} from 'three'
import {idle,ridden} from '../../web/horse/life'
import {blank,calm,type Mood} from '../../web/horse/reactions'
import {St,stateSize} from '../../content/ride-events'
import {schooling} from '../../content/courses'
import {mare} from '../rig-canvas'
const {pair}=await import('../../web/pair')
const deg=180/Math.PI,seeds=[0,1,2,3,5,813]
const numbers=(m:Readonly<Mood>)=>Object.values(m).flat() as number[]
const s=new Float32Array(stateSize);s[7]=0;s[8]=1;s[11]=1;s[19]=-1;s[St.Tank]=1
for(const [i,[x,z]] of ([[-.70,-.167],[.66,-.167],[-.70,.167],[.66,.167]] as const).entries()){s[48+4*i]=x;s[50+4*i]=z}
s[15]=15
// The portrait and the quiet mode of the yard draw a fixed moment about two seconds in.
for(const seed of seeds)for(const t of [0,2,2.1])assert.deepEqual(idle(t,seed),{...calm},'a portrait moves')
const seen:Record<string,number>={}
for(const seed of seeds){
 for(let t=0;t<400;t+=1/120){
  const now=idle(t,seed),was=idle(t-1/120,seed)
  for(const k of ['roll','bank','tuck','sink'] as const)assert(Math.abs(now[k]-was[k])*deg<.5,`${k} jumps at ${t} s, horse ${seed}`)
  for(const k of ['neck','head','bend','face','tilt'] as const)assert(Math.abs(now[k]-was[k])*deg<2,`${k} jumps at ${t} s, horse ${seed}`)
  for(const k of ['jaw','nostril','puff','lid','swish'] as const)assert(Math.abs(now[k]-was[k])<.35,`${k} jumps at ${t} s, horse ${seed}`)
  for(const i of [0,1])assert(Math.abs(now.ears[i]-was.ears[i])<.14&&Math.abs(now.rest[i]-was.rest[i])<.02,`ear or foot jumps at ${t} s, horse ${seed}`)
  assert(!(now.rest[0]&&now.rest[1]),'he rests both hind legs')
  for(const [k,x] of [['yawn',now.jaw],['shake',Math.abs(now.tilt)/.14],['snort',now.puff],['tail',Math.abs(now.swish)],['rest',now.rest[0]+now.rest[1]],['look',Math.abs(now.bend)/.2]] as [string,number][])seen[k]=Math.max(seen[k]??0,x)
 }
 assert.deepEqual(idle(77.7,seed),idle(77.7,seed));assert.notDeepEqual(numbers(idle(77.7,seed)),numbers(idle(77.7,seed+1)))
 // Held at the ring he neither dozes nor yawns.
 for(let t=0;t<400;t+=.1){const m=idle(t,seed,0);assert(!m.rest[0]&&!m.rest[1]&&m.jaw<.01)}
}
for(const k in seen)assert(seen[k]>.75,k+' never happens')
// Ridden: quiet over a fence, and a horse that has worked heaves when he walks.
{
 const at=(more:Record<number,number>,w=1,t=50)=>{const q=s.slice();for(const k in more)q[k]=more[k];return ridden(blank(),t,3,q,w)}
 for(let t=0;t<100;t+=.13){const m=at({4:6.5,12:.4},0,t);assert(numbers(m).every(x=>Math.abs(x)<1e-9),'he fidgets over the fence')}
 assert(at({4:1.4,12:.42}).heave>.9&&at({4:1.4,12:.05}).heave===0&&at({4:6.5,12:.42}).heave===0)
}
// The whole horse at rest: the joints, and the toe on the ground.
{
 const actor=pair(await mare(true),0,0,true,schooling),joints=actor.horse.skeleton.bones.filter(b=>!/Ear|Lid|Nostril|Jaw/.test(b.name)),turn=new Matrix4()
 actor.way.follow=undefined
 let last:Quaternion[]|undefined,most=0,where='',toe=0
 for(let tick=0;tick<120*150;tick++){
  const t=tick/120,m=idle(t,2);if(!(m.rest[0]||m.rest[1]||m.jaw>.01||m.tilt)&&tick%240>1){last=undefined;continue}
  // At full rest nothing but the breath moves: one look a second is enough.
  if(m.rest[0]+m.rest[1]===1&&tick%120>1){last=undefined;continue}
  actor.way.mood=m;actor.pose(s,t)
  const spine=joints[0].matrix.clone().invert(),now=joints.map(b=>{const q=new Quaternion();turn.multiplyMatrices(spine,b.matrix).decompose(new Vector3(),q,new Vector3());return q})
  last?.forEach((q,i)=>{const a=q.angleTo(now[i])*deg;if(a>most){most=a;where=joints[i].name+' at '+t.toFixed(2)}});last=now
  for(const [k,i] of [[0,0],[1,2]]){
   const y=new Vector3(.084,0,0).applyMatrix4(actor.feet[i].matrix).y
   assert(y>-.006,`the toe is ${y} m in the ground at ${t} s`)
   if(m.rest[k]===1){toe=Math.max(toe,y);assert(y<.008,`the resting toe hangs ${y} m over the ground`)}
  }
 }
 assert(most<3,`${where} turns by ${most.toFixed(1)}° in a tick`)
 console.log(`A standing horse moves by at most ${most.toFixed(1)}° a tick (${where}), its resting toe is ${(toe*1000).toFixed(0)} mm over the ground`)
}
