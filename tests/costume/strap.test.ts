// The harness of the helmet (web/costume/strap.ts): a divider below the ear, on the left a pin buckle with a second
// layer, a keeper and an end that hangs, on the right a sewn fold. Nothing in the skin, nothing empty, nothing torn.
import assert from 'node:assert/strict'
import {Mesh,MeshBasicMaterial,Raycaster,SkinnedMesh,Vector3,type BufferAttribute,type BufferGeometry} from 'three'
import {ride} from '../people/seat-kit'
import {loadRider} from '../../web/rider'
await Promise.all([0,1,2,3,4,5].map(loadRider))
for(const who of [0,1,2,3,4,5]){
 const {actor}=await ride(who,'halt' as never,false),suit=actor.root.getObjectByName('Rider suit') as SkinnedMesh,skin=actor.root.getObjectByName('Rider skin') as SkinnedMesh
 const g=suit.geometry as BufferGeometry,{position:p,normal:n,color:c,_rest:r,skinIndex:j}=g.attributes,eye=new Vector3().copy(suit.userData.jaw.value)
 const kind=(i:number)=>Math.round(r.getW(i)*32.767),tone=(i:number)=>Math.floor(c.getW(i)*16),rel=(i:number)=>[p.getX(i)-eye.x,p.getY(i)-eye.y,p.getZ(i)]
 const full=g.index as BufferAttribute,seen=new Set<number>();for(let f=0;f<full.count;f++)seen.add(full.getX(f))
 const strap=[...seen].filter(i=>kind(i)===4&&c.getW(i)>.6&&rel(i)[1]>-.3),metal=[...seen].filter(i=>kind(i)===9&&tone(i)===(who%2?1:0)&&rel(i)[1]>-.2&&rel(i)[1]<-.05)
 assert.ok(strap.length>3000,'the straps are there');assert.ok(metal.length>200,'the buckle is there');assert.ok(metal.every(i=>p.getZ(i)<0),'one buckle, on the left')
 const head=j.getX(strap[0]);assert.ok([...strap,...metal].every(i=>j.getX(i)===head),'all of it goes with the head')
 // Every triangle faces the way its corners look, or it is a hole from outside.
 const mine=new Set([...strap,...metal]),a=new Vector3(),b=new Vector3(),o=new Vector3(),m=new Vector3();let all=0,wrong=0,long=0
 for(let f=0;f<full.count;f+=3){
  const i=[full.getX(f),full.getX(f+1),full.getX(f+2)];if(!i.every(k=>mine.has(k)))continue;all++
  o.fromBufferAttribute(p,i[0]);a.fromBufferAttribute(p,i[1]).sub(o);b.fromBufferAttribute(p,i[2]).sub(o);long=Math.max(long,a.length(),b.length());a.cross(b);m.set(0,0,0);for(const k of i)m.add(b.fromBufferAttribute(n,k));if(a.dot(m)<0)wrong++
 }
 assert.ok(wrong<3,`rider ${who}: ${wrong} of ${all} triangles are inside out`);assert.ok(long<.03,`a triangle of ${(long*1000).toFixed(0)} mm`)
 // Over the skin: from outside a ray meets the leather first.
 const face=new Mesh(skin.geometry,new MeshBasicMaterial({side:2})),ray=new Raycaster();let deep=0,most=0,asked=0,lies=0;const lobe=Math.min(...metal.map(i=>rel(i)[0]))-.012 // behind it the ear hides the strap
 for(let e=0;e<strap.length;e+=9){
  const i=strap[e];if(rel(i)[1]>-.01||rel(i)[0]<lobe)continue;const out=new Vector3().fromBufferAttribute(n,i).normalize();o.fromBufferAttribute(p,i);if(out.dot(m.set(-.06,-.04,0).add(eye).sub(o).normalize())>-.6)continue
  ray.set(o.clone().addScaledVector(out,.02),out.clone().negate());ray.far=.035;const hit=ray.intersectObject(face)[0];asked++;if(hit)lies++
  if(hit){const d=.02-hit.distance;most=Math.max(most,d);if(d>.0022)deep++}
 }
 // The loose end reaches further down than the strap it lies on, and the buckle sits on the jaw, below the ear.
 const mid=metal.reduce((s,i)=>s+rel(i)[1],0)/metal.length;assert.ok(mid<-.06&&mid>-.1,`the buckle is ${(mid*-1000).toFixed(0)} mm below the eyes`)
 const wide=Math.max(...metal.map(i=>p.getX(i)))-Math.min(...metal.map(i=>p.getX(i)));assert.ok(wide>.014&&wide<.030,'a buckle of a finger\'s breadth')
 console.log(`rider ${who}: ${strap.length} corners of leather, ${metal.length} of steel, ${all} triangles, ${deep} of ${asked} places deeper than 2.2 mm (most ${(most*1000).toFixed(1)}), ${lies} of them near the skin, longest side ${(long*1000).toFixed(1)} mm`)
 assert.ok(lies>asked*.5,`rider ${who}: the strap floats`)
 assert.ok(deep<asked*.02,`rider ${who}: the strap is in the skin`)
}
