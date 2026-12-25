// The rein lies on the outside of the neck in every gait and over a fence, on both sides, and
// it does not jump from one tick to the next. Before this it ran through the neck as soon as
// the hands went forward, and from the saddle no rein could be seen.
//   npx tsx tests/costume/rein.test.ts     WHO=1 for one rider
import assert from 'node:assert/strict'
import {Vector3,type SkinnedMesh} from 'three'
import {gaits,ride} from '../people/seat-kit'
const {loadRider}=await import('../../web/rider');await Promise.all([0,1,2].map(loadRider))
const wrong:string[]=[]
console.log('horse gait      in the neck   seen from the saddle   step')
for(const who of process.env.WHO?[+process.env.WHO]:[0,1,2])for(const gait of gaits){
 if(gait==='small')continue
 const r=await ride(who,gait),a=r.actor,horse=a.horse as SkinnedMesh,g=horse.geometry,p=g.attributes.position,poll=horse.skeleton.bones.findIndex(b=>b.name==='Poll'),near:number[]=[]
 for(let i=0;i<p.count;i++){let head=0;for(let k=0;k<4;k++)if(g.attributes.skinIndex.getComponent(i,k)>=poll)head+=g.attributes.skinWeight.getComponent(i,k);if(head<.5&&p.getX(i)>.40&&p.getY(i)>1.3)near.push(i)}
 let deep=-9,step=0,n=0,shown=9;const was=[new Float64Array(3*21),new Float64Array(3*21)],q=new Vector3(),v=new Vector3(),t=new Vector3(),m=new Vector3()
 r.each(()=>{
  const full=n%12===0;let field:Map<string,[number,number]>|undefined
  if(full){
   // The widest skin in every square of 15 mm, on both sides.
   field=new Map()
   for(const i of near){
    t.set(0,0,0);v.fromBufferAttribute(p,i)
    for(let k=0;k<4;k++){const w=g.attributes.skinWeight.getComponent(i,k);if(w)t.addScaledVector(m.copy(v).applyMatrix4(horse.skeleton.bones[g.attributes.skinIndex.getComponent(i,k)].matrix),w)}
    const key=Math.round(t.x/.015)+','+Math.round(t.y/.015),had=field.get(key)??[0,0];had[t.z>0?1:0]=Math.max(had[t.z>0?1:0],Math.abs(t.z));field.set(key,had)
   }
  }
  a.reins.forEach(([rein],j)=>{let seen=0
   for(let i=0;i<=20;i++){
    rein.along(i/20,q);if(field&&i>2&&i<20){const w=field.get(Math.round(q.x/.015)+','+Math.round(q.y/.015))?.[j]??0;deep=Math.max(deep,(w-Math.abs(q.z))*1000)}
    if(n&&i<20)step=Math.max(step,Math.hypot(q.x-was[j][i*3],q.y-was[j][i*3+1],q.z-was[j][i*3+2])*1000);was[j].set([q.x,q.y,q.z],i*3)
   }
   if(field){
    // From the eyes of the rider: how much of the rein stands beside the neck and not behind it.
    const eye=new Vector3(-.17,2.55,0)
    for(let i=8;i<20;i++){rein.along(i/20,q);let free=true;for(let u=.35;u<.99&&free;u+=.02){m.lerpVectors(eye,q,u);const w=field.get(Math.round(m.x/.015)+','+Math.round(m.y/.015))?.[j]??0;if(w>Math.abs(m.z)+.004)free=false}if(free)seen++}
    shown=Math.min(shown,seen/12)
   }
  });n++
 })
 console.log(`${who} ${gait}`.padEnd(14),deep.toFixed(1).padStart(8),(100*shown).toFixed(0).padStart(16)+' %',step.toFixed(1).padStart(14))
 if(deep>4)wrong.push(`${who} ${gait}: the rein is ${deep.toFixed(1)} mm in the neck`)
 if(shown<.55)wrong.push(`${who} ${gait}: from the saddle only ${(100*shown).toFixed(0)} % of the rein can be seen`)
 if(gait!=='halt'&&step>(gait==='jump'?60:30))wrong.push(`${who} ${gait}: the rein jumps ${step.toFixed(1)} mm in a tick`)
}
assert(!wrong.length,'\n'+wrong.join('\n'))
