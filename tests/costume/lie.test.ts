// The way along the arm, web/costume/lie.ts, goes softly from corner to corner of a sleeve, on both arms of every rider:
// where each triangle had a way of its own, hard sun showed them one by one. Every corner of a sleeve has one, it lies in
// the cloth, and following it one gets further down the arm.
//   npx tsx tests/costume/lie.test.ts     WHO=1 for one rider
import assert from 'node:assert/strict'
import {Vector3,type SkinnedMesh} from 'three'
import {ride} from '../people/seat-kit'
const {loadRider}=await import('../../web/rider'),wrong:string[]=[],all=process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5];await Promise.all(all.map(loadRider))
console.log('rider   corners   bare, %   out of the cloth, mean   neighbours that differ, %: one by one   now')
for(const who of all){
 const m=(await ride(who,'halt')).actor.root.getObjectByName('Rider suit') as SkinnedMesh,{position:p,normal:n,_lie:l,_rest:r,color:c}=m.geometry.attributes,x=m.geometry.index!.array
 const arm=(i:number)=>Math.round(r.getW(i)*32.767)===0&&c.getW(i)<.25&&(c.getY(i)-.2)*.8>.06,mine=new Set([...x].filter(arm)),u=new Vector3(),v=new Vector3(),w=new Vector3()
 let bare=0,out=0;for(const i of mine){u.fromBufferAttribute(l,i);if(u.length()<.9)bare++;else out+=Math.abs(u.normalize().dot(v.fromBufferAttribute(n,i).normalize()))}
 // What a triangle alone would say, against its neighbour across an edge, and what its corners say now.
 const s=(i:number)=>new Vector3(r.getX(i),r.getY(i),r.getZ(i)),line=[-1,1].map(side=>{const at=[...mine].filter(i=>r.getZ(i)*side>0),top=new Vector3(),low=new Vector3();let a=0,b=0;for(const i of at){const d=(c.getY(i)-.2)*.8;if(d<.16){top.add(s(i));a++}else if(d>.38){low.add(s(i));b++}}return low.divideScalar(b).sub(top.divideScalar(a)).normalize()})
 // By more than 35 degrees, or in how far it is by more than a quarter.
 const edges=new Map<string,Vector3>();let turns=0,was=0,both=0,sides=0
 for(let k=0;k<x.length;k+=3){
  const t=[x[k],x[k+1],x[k+2]];if(!t.every(i=>mine.has(i)))continue
  const d=line[r.getZ(t[0])>0?1:0],h=t.map(i=>s(i).dot(d)),a=u.fromBufferAttribute(p,t[1]).sub(w.fromBufferAttribute(p,t[0])).clone(),b=v.fromBufferAttribute(p,t[2]).sub(w).clone(),N=a.clone().cross(b),g=b.clone().cross(N).multiplyScalar(h[1]-h[0]).add(N.clone().cross(a).multiplyScalar(h[2]-h[0])).divideScalar(Math.max(1e-20,N.lengthSq()))
  for(let j=0;j<3;j++){
   const [i,e]=[t[j],t[(j+1)%3]];sides++;if(u.fromBufferAttribute(l,i).angleTo(v.fromBufferAttribute(l,e))>.61)turns++
   const key=[i,e].sort((a,b)=>a-b).join(),had=edges.get(key);if(had){both++;if(had.angleTo(g)>.61||Math.abs(Math.log(had.length()/g.length()))>.223)was++}else edges.set(key,g)
  }
 }
 const now=100*turns/sides,before=100*was/both;console.log(String(who).padEnd(6),String(mine.size).padStart(9),(100*bare/mine.size).toFixed(1).padStart(9),(out/mine.size).toFixed(2).padStart(15),before.toFixed(1).padStart(45),now.toFixed(1).padStart(11))
 if(bare/mine.size>.01)wrong.push(`${who}: ${bare} corners of the sleeves have no way`)
 if(out/mine.size>.15)wrong.push(`${who}: the way does not lie in the cloth`)
 if(now>1)wrong.push(`${who}: from one corner to the next the way turns by more than 35 degrees at ${now.toFixed(1)} % of the edges`)
}
assert(!wrong.length,'\n'+wrong.join('\n'))
