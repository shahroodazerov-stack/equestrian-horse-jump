// The rein lies on the outside of the neck in every gait and over a fence, on both sides, and
// it does not jump from one tick to the next. Before this it ran through the neck as soon as
// the hands went forward, and from the saddle no rein could be seen. In a turn his eyes are up to nine centimetres
// beside the middle of the neck, and the rein on the other side has to be seen from there as well.
// And it leads toward the head, or it is a handle that bends in behind the neck beside each fist.
//   npx tsx tests/costume/rein.test.ts     WHO=1 for one rider
import assert from 'node:assert/strict'
import {Vector3,type SkinnedMesh} from 'three'
import {gaits,ride} from '../people/seat-kit'
const {seat}=await import('../../web/view/saddle')
const {loadRider}=await import('../../web/rider');await Promise.all([0,1,2].map(loadRider))
const wrong:string[]=[],LEAST=25,WIDE=3,LEADS=.37 // His eyes are half a metre nearer to his fists than when this was 30 cm. As he sees it that was a tenth of a degree over a fence and three in the canter; now it is never less than three
console.log('horse gait      in the neck   seen from the saddle   step     leads')
for(const who of process.env.WHO?[+process.env.WHO]:[0,1,2])for(const gait of gaits){
 if(gait==='small')continue
 const r=await ride(who,gait),a=r.actor,horse=a.horse as SkinnedMesh,g=horse.geometry,p=g.attributes.position,poll=horse.skeleton.bones.findIndex(b=>b.name==='Poll'),near:number[]=[]
 for(let i=0;i<p.count;i++){let head=0;for(let k=0;k<4;k++)if(g.attributes.skinIndex.getComponent(i,k)>=poll)head+=g.attributes.skinWeight.getComponent(i,k);if(head<.5&&p.getX(i)>.40&&p.getY(i)>1.3)near.push(i)}
 const crown=new Vector3(0,-9,0);for(let i=0;i<p.count;i++)if(p.getY(i)>crown.y&&Math.abs(p.getZ(i))<.03)for(let k=0;k<4;k++)if(g.attributes.skinIndex.getComponent(i,k)===poll&&g.attributes.skinWeight.getComponent(i,k)>.9)crown.set(p.getX(i),p.getY(i),0)
 let leads=0,count=0,deep=-9,step=0,n=0,shown=99,wide=99;const was=[new Float64Array(3*21),new Float64Array(3*21)],q=new Vector3(),v=new Vector3(),t=new Vector3(),m=new Vector3()
 // In that view his hands come up into the picture.
 a.root.userData.eyes=true
 for(const beside of gait==='canter'?[0,.09]:[0]){
 const eye=new Vector3(),start=n;let landed=false
 r.each((_,s)=>{
  // Before a fence he grows tall, until he is over the top, and his eyes with him.
  const tall=gait==='jump'&&(landed?0:s[19]<.5)?1:0;if(s[19]>.5)landed=true
  eye.set(seat.forward-seat.sits*tall,seat.up+seat.stands*tall+.85*Math.max(0,s[17]),beside);a.root.userData.lens=eye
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
  a.reins.forEach(([rein],j)=>{let seen=0,most=0,ends=0
   for(let i=0;i<=20;i++){
    rein.along(i/20,q);if(field&&i>2&&i<20){const w=field.get(Math.round(q.x/.015)+','+Math.round(q.y/.015))?.[j]??0;deep=Math.max(deep,(w-Math.abs(q.z))*1000)}
    const way=Math.hypot(q.x-was[j][i*3],q.y-was[j][i*3+1],q.z-was[j][i*3+2])*1000;if(i%20)most=Math.max(most,way);else ends=Math.max(ends,way);was[j].set([q.x,q.y,q.z],i*3)
   }
   // Leather goes no faster than the mouth and the fist that hold it, and a little of its own.
   if(n>start+1)step=Math.max(step,most-ends)
   if(field){
    // From the eyes of the rider: how many centimetres of rein, counted from the fist, stand beside the neck before it goes behind it. What lies under the fist itself doesn't count.
    rein.along(.98,v);for(let i=97;i>0;i--){rein.along(i/100,q);let free=true;for(let u=.35;u<.99&&free;u+=.02){m.lerpVectors(eye,q,u);const w=field.get(Math.round(m.x/.015)+','+Math.round(m.y/.015));if(w&&m.z<w[1]-.004&&m.z>.004-w[0])free=false}if(!free){if(seen||i<82)break;v.copy(q);continue}seen+=q.distanceTo(v)*100;v.copy(q)}
    // Who has to turn short right behind the fence leads with the inner hand. The outer one comes over the crest, and its rein runs down behind the neck, as it should.
    if(gait!=='jump'||s[19]>=0||(j?1:-1)*s[32]>-.13){shown=Math.min(shown,seen);wide=Math.min(wide,rein.along(.98,m).sub(eye).angleTo(t.copy(v).sub(eye))*180/Math.PI)}
    // How far up the picture it leads before that: 0 the fist, 1 the poll of the horse.
    const high=(q:Vector3)=>(q.y-eye.y)/(q.x-eye.x),fist=high(rein.along(1,m));leads+=(high(v)-fist)/(high(t.copy(crown).applyMatrix4(horse.skeleton.bones[poll].matrix))-fist);count++
   }
  });n++
 })
 }
 console.log(`${who} ${gait}`.padEnd(14),deep.toFixed(1).padStart(8),(shown.toFixed(0)+' cm, '+wide.toFixed(1)).padStart(19),step.toFixed(1).padStart(14),(leads/count).toFixed(2).padStart(10))
 if(deep>4)wrong.push(`${who} ${gait}: the rein is ${deep.toFixed(1)} mm in the neck`)
 if(shown<LEAST)wrong.push(`${who} ${gait}: from the saddle only ${shown.toFixed(0)} cm of the rein can be seen before the neck hides it`)
 if(wide<WIDE)wrong.push(`${who} ${gait}: the rein beside the neck is only ${wide.toFixed(1)} degrees long for him`)
 if(gait!=='jump'&&leads/count<LEADS)wrong.push(`${who} ${gait}: from the saddle the rein leads ${(leads/count*100).toFixed(0)} % of the way to the head and bends away`)
 if(gait!=='halt'&&step>8)wrong.push(`${who} ${gait}: the rein runs ${step.toFixed(1)} mm in a tick ahead of mouth and hand`)
}
assert(!wrong.length,'\n'+wrong.join('\n'))
