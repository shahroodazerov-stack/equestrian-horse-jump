// The sleeve in the crook of the elbow, web/costume/elbow.ts. Whoever is seen from close by gets a coat of his own, ironed there. Here:
// the crumples go with the shade that was painted for them, next to no triangle turns over at any bend, the sleeve stays round the arm,
// nobody else's coat changes, and between two bends nothing jumps.
//   npx tsx tests/costume/elbow.test.ts     WHO=1 for one rider
import assert from 'node:assert/strict'
import {SkinnedMesh,Vector3,type BufferAttribute} from 'three'
import {ride} from '../people/seat-kit'
const {loadRider}=await import('../../web/rider');await Promise.all([0,1,2].map(loadRider))
console.log('rider   corners moved   most, cm   bent against the next, degrees   uneven light, %   turned over, %   most in a tick, mm')
for(const who of process.env.WHO?[+process.env.WHO]:[0,1,2]){
 const r=await ride(who,'jump',false),a=r.actor,m=a.root.getObjectByName('Rider suit') as SkinnedMesh,first=m.geometry.attributes.position as BufferAttribute,kept=['position','normal','_rest','color'].map(n=>[n,m.geometry.attributes[n],(m.geometry.attributes[n].array as Float32Array).slice()] as const)
 const list=m.geometry.index!,v=new Vector3(),w=new Vector3();let n=0,most=0,jump=0,moved:number[]=[],faces:number[]=[],sharp=[0,0],spots=[0,0],over=0,before:Vector3[]=[],still:Vector3[]=[]
 const at=(b:BufferAttribute,i:number,out=new Vector3())=>m.applyBoneTransform(i,out.fromBufferAttribute(b,i))
 // By how many degrees one triangle is bent against the next, on the arm as it is held now, and how uneven the light is that was painted on.
 const rough=(b:BufferAttribute,c:BufferAttribute)=>{
  const by=new Map<string,Vector3>(),key=(p:Vector3)=>p.toArray().map(x=>Math.round(x*2e4)).join();let bent=0,light=0,all=0
  for(const f of faces){const i=[0,1,2].map(k=>list.getX(f+k)),p=i.map(i=>at(b,i)),N=p[1].clone().sub(p[0]).cross(w.copy(p[2]).sub(p[0])).normalize();for(let k=0;k<3;k++){light+=Math.abs(c.getZ(i[k])-c.getZ(i[(k+1)%3]))/3;const e=[key(p[k]),key(p[(k+1)%3])].sort().join(),o=by.get(e);if(o){all++;bent+=o.angleTo(N)*180/Math.PI}else by.set(e,N)}}
  return [bent/all,light/faces.length]
 }
 r.each(()=>{
  const now=m.geometry.attributes.position as BufferAttribute
  if(n===10){assert.equal(now,first,'from far away he wears the coat they all share');m.userData.close=true}
  if(n===12){
   assert.notEqual(now,first,'from close by he has one of his own');const own=new Set<number>();for(let i=0;i<now.count;i++)if(now.getX(i)!==first.getX(i)||now.getY(i)!==first.getY(i)||now.getZ(i)!==first.getZ(i))own.add(i)
   // Only what lies on the arms. The skirts move as well, and skirts.test.ts measures those.
   for(const i of own)if((m.geometry.attributes.color.getY(i)-.2)*.8<.03)own.delete(i)
   moved=[...own];for(let f=0;f<list.count;f+=3)if([0,1,2].every(k=>own.has(list.getX(f+k))))faces.push(f)
  }
  if(n>=12){
   a.root.updateMatrixWorld(true);const here=moved.map(i=>at(now,i)),old=moved.map(i=>at(first,i,v).clone());here.forEach((p,k)=>{most=Math.max(most,p.distanceTo(old[k])*100);if(before.length)jump=Math.max(jump,(p.clone().sub(before[k]).distanceTo(old[k].clone().sub(still[k])))*1000)});before=here;still=old
   if(n%6===0){
    const s=[rough(first,kept[3][1] as BufferAttribute),rough(now,m.geometry.attributes.color as BufferAttribute)];for(const k of [0,1]){sharp[k]+=s[k][0]/40;spots[k]+=s[k][1]/40}const up=m.geometry.attributes.normal as BufferAttribute
    const against=(b:BufferAttribute,q:BufferAttribute,f:number)=>{const i=[0,1,2].map(k=>list.getX(f+k)),p=i.map(k=>v.fromBufferAttribute(b,k).clone()),N=p[1].clone().sub(p[0]).cross(w.copy(p[2]).sub(p[0]));return N.length()>4e-6&&i.every(k=>N.dot(v.fromBufferAttribute(q,k))<0)}
    for(const f of faces)if(against(now,up,f)&&!against(first,kept[1][1] as BufferAttribute,f))over+=100/40/faces.length
   }
  }
  n++
 })
 console.log(String(who).padEnd(8),String(moved.length).padStart(12),most.toFixed(1).padStart(10),(sharp.map(x=>x.toFixed(1)).join(' to ')).padStart(18),(spots.map(x=>(x*100).toFixed(1)).join(' to ')).padStart(18),over.toFixed(2).padStart(12),jump.toFixed(1).padStart(16))
 assert(moved.length>1000&&faces.length>1000,'the cloth round both elbows');assert(most<3,'the sleeve stays round his arm');assert(sharp[1]<sharp[0]+1&&spots[1]<spots[0]*.9,'folds instead of crumples, and the shade that was painted for them goes too');assert(over<1,'next to no triangle is turned over, and those lie deep in the crook');assert(jump<4,'folds deepen and do not jump')
 for(const [name,b,was] of kept)assert.deepEqual(b.array,was,'the coat they share is as it was: '+name)
}
