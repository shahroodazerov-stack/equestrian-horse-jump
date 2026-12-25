// The folds of a coat, web/costume/falls.ts, found by real cloth and kept as pictures. Here: the pictures are there and no bigger than
// they need be, on each of the six riders the line they are wound round runs down the middle of the sleeve, with the crook where the arm
// bends, canter and leap are told apart, and the shadow falls from the same folds.
//   npx tsx tests/costume/falls.test.ts
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {SkinnedMesh,Vector3} from 'three'
import {ride} from '../people/seat-kit'
import {webpSize} from '../rig-canvas'
import {COATS} from '../../web/cloth'
import {falling,falls,ways} from '../../web/costume/falls'
import type {Suit} from '../../web/people/suit'
const {loadRider}=await import('../../web/rider'),mm=(x:number)=>(x*1000).toFixed(0)
for(const who of ['men','women']){
 const file=`public/cloth/coat-${who}.webp`,size=statSync(file).size
 assert.deepEqual(webpSize(readFileSync(file)),[1024,2560],'five pictures, and beside each the sky it sees');assert.ok(size<200_000,`${file} has ${size} bytes`)
}
await Promise.all([0,1,2,3,4,5].map(loadRider))
for(const who of [0,1,2,3,4,5]){
 const m=(await ride(who,'canter',false)).actor.root.getObjectByName('Rider suit') as SkinnedMesh,{_rest:r,color:c}=m.geometry.attributes,suit={buffers:m.geometry.attributes} as unknown as Suit,w=ways(suit)
 assert.equal(w.length,14);assert.equal(ways(suit),w,'worked out once')
 for(const arm of [0,1]){
  const [o,d,a,b,q,crook,across]=w.slice(7*arm,7*arm+7),p=new Vector3(),far:number[]=[],slip:number[]=[],round=Array<number>(12).fill(0)
  for(const x of [d,crook,across])assert.ok(Math.abs(x.length()-1)<1e-3)
  assert.ok(Math.abs(d.dot(crook))<1e-3&&Math.abs(d.dot(across))<1e-3&&Math.abs(crook.dot(across))<1e-3)
  for(let i=0;i<r.count;i++){
   const s=(c.getY(i)-.2)*.8;if(Math.round(r.getW(i)*32.767)!==0||c.getW(i)>.25||s<.12||s>.48||(r.getZ(i)>0?1:0)!==arm)continue
   p.set(r.getX(i)*2,r.getY(i)*2,r.getZ(i)*2).sub(o);const t=p.dot(d);p.addScaledVector(d,-t).sub(a).addScaledVector(b,-t).addScaledVector(q,-t*t)
   far.push(p.length());slip.push(Math.abs(t-s));round[Math.floor((Math.atan2(p.dot(across),p.dot(crook))/Math.PI+1)*5.9999)]++
  }
  far.sort((x,y)=>x-y);slip.sort((x,y)=>x-y);const at=(l:number[],f:number)=>l[Math.floor(l.length*f)]
  console.log(`rider ${who}, ${arm?'right':'left '} sleeve: the cloth lies ${mm(at(far,.02))} to ${mm(at(far,.98))} mm round its line, the measure along it is off by ${mm(at(slip,.9))} mm at most for nine in ten`)
  assert.ok(at(far,.02)>.015&&at(far,.98)<.105,'the line runs inside the sleeve');assert.ok(at(slip,.9)<.03);assert.ok(Math.min(...round)>0,'cloth all round it');assert.ok(crook.x>.2,'the crook lies in front')
 }
 const f=falls(suit,who,1),pictures=f.fall_.value;assert.equal(pictures.y,COATS+(who%2?0:5));assert.equal(pictures.x,1)
 falling(f,[60,90],[18,18]);assert.equal(pictures.w,0);assert.ok(f.how_.value.x<f.how_.value.y,'the elbow that is bent more has more of the crook');assert.equal(f.how_.value.z,0)
 falling(f,[60,90],[50,50]);assert.equal(pictures.w,1);assert.equal(f.how_.value.z,1);falling(f,[0,170],[30,30]);assert.ok(f.how_.value.x>=-1&&f.how_.value.y<=1.15);assert.ok(pictures.w>0&&pictures.w<1)
 assert.ok(m.customDepthMaterial,'its shadow has the folds, too')
}
