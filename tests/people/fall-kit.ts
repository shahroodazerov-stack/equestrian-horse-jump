// What every fall has to keep to, the drawn one and the one by weight. See fall.test.ts.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {Happens as H} from '../../content/ride-events'
import {stage,zero,type Scene} from './jolt-kit'
const names=['hip','head',...[0,1].flatMap(i=>['shoulder','elbow','wrist','thigh','knee','ankle'].map(n=>n+i))]
const scenes:Record<string,Scene>={
 'over the shoulder after a stop':{type:H.RiderFall,side:1,still:true,speed:0,also:[{type:H.Refusal,value:4,approach:[5,0,0,0,0,0,0]}]},
 'after a stumble in the canter':{type:H.RiderFall,side:-1,speed:6,also:[{type:H.Stumble,value:.9,limb:1}]},
 'off the side in the canter':{type:H.RiderFall,side:1,speed:6.2,also:[{type:H.Spook,value:.7,side:-1}]},
 'off the side in a slow canter':{type:H.RiderFall,side:-1,speed:4.4},'off the side at a gallop':{type:H.RiderFall,side:1,speed:9}
}
// `early`: what threw him came so many ticks before, and he had his own weight since then (ride-carried.ts).
// `leap`: how much a joint may change its way from one tick to the next, in mm, by the second of the fall.
export async function falls(version:number,riders:readonly number[],leap:(t:number)=>number,early=0){
 let deepest=0,hardest=0
 for(const who of riders){
  const {actor,show}=await stage(true,who,0,false,version),f=actor.person.fit
  const joints=()=>[actor.torso.position,actor.face.position,...actor.limbs.flatMap(l=>[l.arm.position,l.sleeve.position,l.wrist,l.thigh.position,l.shin.position,l.shoe.position])].map(v=>v.clone().applyMatrix4(actor.rider.matrixWorld))
  for(const [name,made] of Object.entries(scenes)){
   const scene=early?{...made,also:(made.also??[{type:H.Unseated,value:.6,side:made.side}]).map(e=>({...e,tick:zero-early}))}:made
   for(let i=-early-8;i<0&&early;i++)show(scene,i/120)
   const seen:Vector3[][]=[];let shoulder=9,head=9,near=9
   for(let i=0;i<=372;i++){
    show(scene,i/120);const now=joints(),t=i/120;seen.push(now)
    now.forEach((p,k)=>{assert(Number.isFinite(p.x+p.y+p.z));if(t>.3){deepest=Math.min(deepest,p.y-.045);assert(p.y>(k<2||/shoulder|wrist|ankle|thigh/.test(names[k])?.035:-.06),`${who} ${name}: ${names[k]} is at ${(p.y*100).toFixed(0)} cm at ${t.toFixed(2)} s`)}})
    for(const l of actor.limbs)for(const [a,b,n] of [[l.thigh.position,l.shin.position,f.thigh],[l.shin.position,l.shoe.position,f.shin],[l.arm.position,l.sleeve.position,f.upper],[l.sleeve.position,l.wrist,f.fore]] as const)assert(Math.abs(a.distanceTo(b)-n)<.002,`${name}: a bone changes its length`)
    // The arm or the shoulder is down before the head, and hooves pass him by.
    if(shoulder>8&&Math.min(now[2].y,now[8].y,now[3].y,now[9].y,now[4].y,now[10].y)<.10)shoulder=t
    if(head>8&&now[1].y<.115)head=t
    if(t>.65&&!scene.still)for(const foot of actor.feet){const h=new Vector3().setFromMatrixPosition(foot.matrixWorld);for(const k of [0,1,2,8,5,11,6,12])near=Math.min(near,Math.hypot(now[k].x-h.x,now[k].z-h.z))}
    // Told to the cameras: where he is and for how long.
    assert(actor.way.fallen&&actor.way.fallen.at.distanceTo(now[0])<.6&&Math.abs(actor.way.fallen.since-t)<1e-6)
   }
   assert(shoulder<.75&&shoulder<=head,`${who} ${name}: he comes down on his head`);assert(near>.12,`${who} ${name}: a hoof is ${(near*100).toFixed(0)} cm from him`)
   // A leap is a change of speed: 25 mm from one tick to the next, more only at the blow.
   for(let i=2;i<seen.length;i++)seen[i].forEach((p,k)=>{
    const d=p.clone().sub(seen[i-1][k]).sub(seen[i-1][k].clone().sub(seen[i-2][k])).length()*1000,t=i/120
    hardest=Math.max(hardest,d);assert(d<leap(t),`${who} ${name}: ${names[k]} leaps ${d.toFixed(0)} mm at ${t.toFixed(3)} s`)
   })
   // In the end he sits: seat on the ground, head well above it, one hand down, and still.
   const end=seen[360],[hip,crown]=end;assert(hip.y<.20&&crown.y>.62&&crown.y<1,`${who} ${name}: he does not sit, head at ${crown.y.toFixed(2)}`);assert(Math.min(end[4].y,end[10].y)<.13,`${who} ${name}: no hand on the ground, ${end[4].y.toFixed(2)} ${end[10].y.toFixed(2)}`)
   const creeps=seen[371][0].distanceTo(seen[360][0]),boot=Math.min(end[7].y,end[13].y);assert(creeps<.01&&boot<.10,`${who} ${name}: creeps ${(creeps*1000).toFixed(0)} mm, lowest ankle ${(boot*100).toFixed(0)} cm`)
   // He looks after the horse.
   const gaze=new Vector3(1,0,0).applyQuaternion(actor.face.quaternion).setY(0).normalize(),to=actor.root.position.clone().add(new Vector3(.6,0,0)).sub(crown).setY(0).normalize();assert(gaze.dot(to)>(scene.still?.2:.35),`${who} ${name}: he looks away from the horse, ${gaze.dot(to).toFixed(2)}`)
   // Back and forth, and after another fall. What his weight did with him before is only known as long as this is the last fall.
   if(early)show(scene,.4);else show(scenes['off the side at a gallop'],1);show(scene,1.1);joints().forEach((p,k)=>assert(p.distanceTo(seen[132][k])<1e-9,'Another way to the same tick shows another fall'))
  }
  // In the saddle again nothing is left of it.
  show({type:0},.3);assert(!actor.way.fallen);assert(actor.rider.matrixWorld.equals(actor.root.matrixWorld))
 }
 return `He sits up after every fall. Hardest blow ${hardest.toFixed(0)} mm a tick, lowest middle of a joint ${((deepest+.045)*100).toFixed(1)} cm above the ground`
}
