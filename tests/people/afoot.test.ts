// The rider who has got down (web/people/afoot.ts): a loop without a seam, both boots on the sand and
// where they were, arms as long as they are, a hand on the neck and not in it. For all six of them.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stage} from './jolt-kit'
import {loadRider} from '../../web/rider'
import {LOOP,afoot,looks} from '../../web/people/afoot'
for(const who of process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5])test('rider '+who+' beside the horse',async()=>{
 if(who>2)await loadRider(who)
 const {actor,show}=await stage(true,who),{limbs,torso,person,face}=actor,joints=()=>[torso.position,face.position,...limbs.flatMap(l=>[l.arm.position,l.sleeve.position,l.wrist,l.shin.position,l.shoe.position,l.hand.position])].map(v=>v.clone())
 const pose=(look:typeof looks[number],t:number)=>{afoot(actor,look,t);show({type:99,still:true},Math.min(t,60));return joints()}
 const {upper,fore,thigh,shin}=person.fit
 for(const look of looks){
  const first=pose(look,0),again=(()=>{afoot(actor,look,LOOP);show({type:99,still:true},0);return joints()})()
  first.forEach((p,i)=>assert.ok(p.distanceTo(again[i])<1e-5,`${look}: joint ${i} jumps by ${p.distanceTo(again[i])} at the seam`))
  let was=first,worst=0,which='';const feet=limbs.map(l=>l.shoe.position.clone())
  for(let k=1;k<=LOOP*12;k++){
   const t=k/12,now=pose(look,t)
   now.forEach((p,i)=>{const d=p.distanceTo(was[i])*12;if(d>worst){worst=d;which=i+' at '+t.toFixed(2)}});was=now
   limbs.forEach((l,j)=>{
    assert.ok(l.shoe.position.distanceTo(feet[j])<1e-6,look+': a foot slides')
    assert.ok(Math.abs(l.sleeve.position.distanceTo(l.arm.position)-upper)<1e-4&&Math.abs(l.wrist.distanceTo(l.sleeve.position)-fore)<1e-4,`${look} ${t}: an arm is not as long as it is`)
    assert.ok(Math.abs(l.shin.position.distanceTo(l.thigh.position)-thigh)<1e-4&&Math.abs(l.shoe.position.distanceTo(l.shin.position)-shin)<1e-4,`${look} ${t}: a leg is not as long as it is`)
    // Elbow and hand stay out of the trunk.
    const q=torso.worldToLocal(l.sleeve.position.clone().applyMatrix4(actor.root.matrixWorld));assert.ok(Math.abs(q.z)>.115||Math.abs(q.x)>.10,`${look} ${t}: elbow ${j} in the ribs ${q.toArray().map(v=>v.toFixed(3))}`)
   })
  }
  if(process.env.SHOW)console.log(who,look,'fastest',worst.toFixed(2),'m/s, joint',which)
  assert.ok(worst<2.6,`${look}: joint ${which} moves at ${worst.toFixed(1)} m/s`)
 }
 // Back in the saddle everything is as it was.
 afoot(actor);show({type:99,still:true},1);const sat=joints();assert.equal(actor.root.userData.afoot,undefined);assert.ok(sat[0].y>1.6)
})
// Getting down: from the seat as it was drawn to the first moment of the loop, for all six, without a jump, a limb of
// another length, a leg through the croup or a boot that slides when it has landed.
import {DOWN} from '../../web/people/afoot'
for(const who of process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5])test('rider '+who+' gets down',async()=>{
 if(who>2)await loadRider(who)
 const {actor,show}=await stage(true,who),{limbs,torso,person,face}=actor,{upper,fore,thigh,shin}=person.fit,names=['hip','head',...['left','right'].flatMap(s=>['shoulder','elbow','wrist','knee','ankle'].map(n=>s+' '+n))]
 const joints=()=>[torso.position,face.position,...limbs.flatMap(l=>[l.arm.position,l.sleeve.position,l.wrist,l.shin.position,l.shoe.position])].map(v=>v.clone())
 show({type:99,still:true},1);const sat=joints(),at=(t:number)=>{afoot(actor,'joy',t,{down:true});show({type:99,still:true},1);return joints()}
 at(0).forEach((p,i)=>assert.ok(p.distanceTo(sat[i])<.012,`${names[i]} jumps by ${p.distanceTo(sat[i]).toFixed(3)} when it begins`))
 let was=at(0),worst=0,which='',low=9;const n=90,lands=[1.56,1.76]
 for(let k=1;k<=n;k++){
  const t=k/n*(DOWN+.2),now=at(t);now.forEach((p,i)=>{const d=p.distanceTo(was[i])*n/(DOWN+.2);if(d>worst){worst=d;which=names[i]+' at '+t.toFixed(2)}})
  limbs.forEach((l,j)=>{
   assert.ok(Math.abs(l.sleeve.position.distanceTo(l.arm.position)-upper)<2e-3&&Math.abs(l.wrist.distanceTo(l.sleeve.position)-fore)<2e-3,`${t.toFixed(2)}: arm ${j} is not as long as it is`)
   assert.ok(Math.abs(l.shin.position.distanceTo(l.thigh.position)-thigh)<2e-3&&Math.abs(l.shoe.position.distanceTo(l.shin.position)-shin)<2e-3,`${t.toFixed(2)}: leg ${j} is not as long as it is`)
   if(t>lands[0]&&t<lands[1])assert.ok(l.shoe.position.distanceTo(was[6+5*j])<1e-3,`${t.toFixed(2)}: boot ${j} slides by ${l.shoe.position.distanceTo(was[6+5*j]).toFixed(4)}`)})
  const boot=limbs[1].shoe.position;if(Math.abs(boot.z)<.20&&t<1.2)low=Math.min(low,boot.y);was=now
 }
 if(process.env.SHOW)console.log(who,'fastest',worst.toFixed(2),'m/s,',which,'the boot goes over the croup at',low.toFixed(2),'m, the seat was at',sat[0].y.toFixed(2),sat[0].x.toFixed(2))
 assert.ok(worst<6.5,`${which} moves at ${worst.toFixed(1)} m/s`);assert.ok(low>1.66,`the boot goes through the croup at ${low.toFixed(2)}`)
 const end=at(DOWN),loop=(()=>{afoot(actor);show({type:99,still:true},1);afoot(actor,'joy',0);show({type:99,still:true},1);return joints()})();end.forEach((p,i)=>assert.ok(p.distanceTo(loop[i])<.02,`${names[i]} is ${p.distanceTo(loop[i]).toFixed(3)} beside the loop`));afoot(actor)
})
