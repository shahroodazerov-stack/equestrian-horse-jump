// The shirt stays inside the collar of the coat, also when the rider bends over a fence. Before
// this it came through collar and shoulder in large patches, and the film behind the main menu
// is taken from just there. And when he looks far round to the next fence, to either side: that turned a hundred points of it out.
//   npx tsx tests/costume/collar.test.ts     WHO=1 for one rider
import assert from 'node:assert/strict'
import {Matrix4,Vector3,type SkinnedMesh} from 'three'
import {ride} from '../people/seat-kit'
import {pieces} from '../../web/people/suit'
const {loadRider}=await import('../../web/rider'),riders=process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5]
await Promise.all(riders.map(loadRider))
const wrong:string[]=[];console.log('rider   shirt outside the collar   deepest')
for(const who of riders){
 const r=await ride(who,'jump',false),person=r.actor.person;let suit!:SkinnedMesh
 person.root.traverse(o=>{if(o.name==='Rider suit')suit=o as SkinnedMesh})
 const g=suit.geometry,{position:p,_rest:rest,skinIndex:j,skinWeight:w}=g.attributes,kind=(i:number)=>Math.round(rest.getW(i)*32767/1000),list=g.index!.array
 const collar:number[]=[],shirt=new Set<number>(),of=(n:'collar'|'linen')=>pieces.indexOf(n)
 for(let i=0;i<list.length;i+=3){if(kind(list[i])===of('collar'))collar.push(list[i],list[i+1],list[i+2]);else if(kind(list[i])===of('linen'))for(let k=0;k<3;k++)shirt.add(list[i+k])}
 const foot=new Vector3(...person.fit.neck),up=new Vector3(...person.fit.skull).sub(foot).normalize(),v=new Vector3(),m=new Matrix4(),at=new Map<number,Vector3>()
 // The cuffs are linen too. Only what lies about the neck counts.
 const near=[...shirt].filter(i=>{v.fromBufferAttribute(p,i).sub(foot);const h=v.dot(up);return h>-.09&&v.addScaledVector(up,-h).length()<.14})
 assert(collar.length>900&&near.length>300,'collar and shirt are there')
 const place=(i:number)=>{
  const to=at.get(i)??at.set(i,new Vector3()).get(i)!;to.set(0,0,0);v.fromBufferAttribute(p,i)
  for(let k=0;k<4;k++){const u=w.getComponent(i,k),b=j.getComponent(i,k);if(u)to.addScaledVector(v.clone().applyMatrix4(m.multiplyMatrices(person.skeleton.bones[b].matrix,person.skeleton.boneInverses[b])),u)}
  return to
 }
 let most=0,deep=0,n=0;const {actor,run}=r,a=new Vector3(),b=new Vector3(),c=new Vector3(),d=new Vector3(),q=new Vector3(),t=new Vector3(),axis=new Vector3(),from=new Vector3()
 r.each((_,s)=>{
  if(n++%20)return
  // Every second time he looks round, to the left and to the right.
  const round=n%40>1?n%80>40?.8:-.8:0
  if(round)actor.pose(s,s[0]/120,0,run.sinceTouchdown(s),false,run.prepared,run.leanAt(s),{head:round,eye:0},run.rec.version)
  for(const i of new Set([...collar,...near]))place(i)
  // The middle of the neck at this moment: the middle of the shirt about it.
  from.set(0,0,0);for(const i of near)from.addScaledVector(at.get(i)!,1/near.length)
  let out=0
  for(const i of near){
   const s=at.get(i)!;d.copy(from).sub(s);axis.copy(up).transformDirection(m.multiplyMatrices(person.skeleton.bones[3].matrix,person.skeleton.boneInverses[3]));d.addScaledVector(axis,-d.dot(axis)).normalize()
   // Cloth of the coat between a point of the shirt and the neck: the point is outside.
   for(let k=0;k<collar.length;k+=3){
    const A=at.get(collar[k])!;a.copy(at.get(collar[k+1])!).sub(A);b.copy(at.get(collar[k+2])!).sub(A);c.crossVectors(d,b);const det=a.dot(c);if(Math.abs(det)<1e-12)continue
    t.copy(s).sub(A);const x=t.dot(c)/det;if(x<0||x>1)continue;q.crossVectors(t,a);const y=d.dot(q)/det;if(y<0||x+y>1)continue
    const far=b.dot(q)/det;if(far>.0015&&far<.02){out++;deep=Math.max(deep,far);break}
   }
  }
  most=Math.max(most,out)
 })
 console.log(`${who}`.padEnd(6),`${most} of ${near.length} points`.padStart(22),(deep*1000).toFixed(1).padStart(11)+' mm')
 if(most>near.length*.01)wrong.push(`rider ${who}: ${most} points of the shirt are outside the collar, up to ${(deep*1000).toFixed(1)} mm`)
}
assert(!wrong.length,'\n'+wrong.join('\n'))
