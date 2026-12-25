// What a rider wears round the neck (web/costume/neckwear.ts): the men a turned-down collar and a tie, one woman a stock with a
// pin, two a stand collar that is piped. It lies over the shirt and under the coat, and goes with the shirt below it.
import assert from 'node:assert/strict'
import {Vector3,type BufferAttribute,type SkinnedMesh} from 'three'
import {ride} from '../people/seat-kit'
import {pieces} from '../../web/people/suit'
const {loadRider}=await import('../../web/rider'),riders=[0,1,2,3,4,5];await Promise.all(riders.map(loadRider))
for(const who of riders){
 const {actor}=await ride(who,'halt' as never,false),suit=actor.root.getObjectByName('Rider suit') as SkinnedMesh,g=suit.geometry,{position:p,normal:n,color:c,_rest:r,skinWeight:w}=g.attributes,list=g.index as BufferAttribute
 const fit=actor.person.fit,foot=new Vector3(...fit.neck),up=new Vector3(...fit.skull).sub(foot).normalize(),ahead=new Vector3(1,0,0).addScaledVector(up,-up.x).normalize(),v=new Vector3(),a=new Vector3(),b=new Vector3()
 const linen=(i:number)=>Math.round(r.getW(i)*32.767)===pieces.indexOf('linen'),kind=(i:number)=>c.getY(i)>.9?'tie':c.getY(i)>.42?'leaf':c.getY(i)>.25?'piped':c.getY(i)>.05?'gone':'shirt'
 const place=(i:number)=>{v.fromBufferAttribute(p,i).sub(foot);const h=v.dot(up),x=v.dot(ahead);return {h,x,z:v.z}},some:Record<string,number[]>={},all=new Set<number>()
 for(let i=0;i<list.count;i++)all.add(list.getX(i));for(const i of all)if(linen(i))(some[kind(i)]??=[]).push(i)
 const man=who%2>0,stock=who===2;assert.equal(!!some.tie,man||stock,'a tie for the men, a stock for one');assert.equal(!!some.piped,!man&&!stock,'a piped collar for the others');assert.equal(!!some.leaf,man||stock)
 // Steps of a 255th that do not add up to one draw a corner towards the ground.
 for(const k of ['tie','leaf','piped'])for(const i of some[k]??[])assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<.001,'whole shares')
 // No triangle looks the other way than its corners.
 let wrong=0,count=0,long=0;const o=new Vector3()
 for(let f=0;f<list.count;f+=3){const l=[list.getX(f),list.getX(f+1),list.getX(f+2)];if(!l.every(i=>linen(i)&&c.getY(i)>.25))continue;count++;o.fromBufferAttribute(p,l[0]);a.fromBufferAttribute(p,l[1]).sub(o);b.fromBufferAttribute(p,l[2]).sub(o);long=Math.max(long,a.length(),b.length());a.cross(b);b.set(0,0,0);for(const i of l)b.add(v.fromBufferAttribute(n,i));if(a.dot(b)<0)wrong++}
 assert.ok(wrong<count*.004,`${wrong} of ${count} triangles are inside out`);assert.ok(long<.02,`a side of ${(long*1000).toFixed(0)} mm`)
 const tops=(l:number[])=>Math.max(...l.map(i=>place(i).h)),low=(l:number[])=>Math.min(...l.map(i=>place(i).h))
 if(man){
  // Two points in front, as low on the left as on the right, and the tie between them from the top of the collar into the coat.
  const tip=[-1,1].map(s=>Math.min(...some.leaf.filter(i=>place(i).z*s>.02&&place(i).x>.05).map(i=>place(i).h)));assert.ok(tip.every(h=>h<-.030&&h>-.060),`points at ${tip.map(h=>(h*1000).toFixed(0))} mm`);assert.ok(Math.abs(tip[0]-tip[1])<.006,'even points')
  const wide=Math.max(...some.tie.filter(i=>place(i).h<-.08).map(i=>place(i).z))-Math.min(...some.tie.filter(i=>place(i).h<-.08).map(i=>place(i).z));assert.ok(low(some.tie)<-.095&&tops(some.tie)>.005,'the tie is long enough');assert.ok(wide>.035&&wide<.065,`a tie of ${(wide*1000).toFixed(0)} mm`)
 }
 console.log(`rider ${who}: ${Object.entries(some).map(([k,l])=>k+' '+l.length).join(', ')} corners, ${count} triangles, longest side ${(long*1000).toFixed(1)} mm`)
}
