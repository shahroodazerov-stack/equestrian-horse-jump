// The strap of the headcollar in the hand: found on both sides, stands off him while it is
// held, does not move farther away, and is as before when the hand has gone.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {halter} from '../../web/yard/barn/halter'
import type {Loose} from '../../web/yard/loose'

// A strap a finger thick at each cheek, along the line on which the real one lies.
function horse(){
 const root=new T.Group(),head=new T.Group(),collar=new T.Group(),at:number[]=[],out:number[]=[];collar.name='collar';head.add(collar);root.add(head)
 for(const s of [-1,1])for(let k=0;k<=80;k++){const u=k/80,p=new T.Vector3(1.258-.086*u,1.672+.243*u,s*(.082+.051*u));for(const b of [-.0125,0,.0125])for(const h of [0,.005]){at.push(p.x+b*.96,p.y+b*.28,p.z+s*h);out.push(0,0,h?s:-s)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(out,3))
 const m=new T.Mesh(g);m.name='collar-leather';collar.add(m);return {l:{root,head} as unknown as Loose,m,g}
}
const hold=()=>({at:new T.Vector3(),out:new T.Vector3(),up:new T.Vector3(),nose:new T.Vector3()})
test('the hand finds the strap on both sides, and it looks away from him',()=>{
 const {l}=horse(),h=halter(l)
 for(const s of [1,-1] as const){const p=h.at(s,hold())!;assert.ok(p);assert.ok(p.at.distanceTo(new T.Vector3(1.232,1.751,s*.106))<.02,p.at.toArray().join());assert.ok(p.out.z*s>.8);assert.ok(p.up.y>.8);assert.ok(p.nose.x>.8);assert.ok(Math.abs(p.nose.dot(p.up))<1e-6)}
})
test('it stands off him in the hand, and only there',()=>{
 const {l,m,g}=horse(),h=halter(l),p=h.at(1,hold())!;h.give(1,1);const now=m.geometry.attributes.position,old=g.attributes.position;let near=0,far=0
 for(let i=0;i<now.count;i++){const a=new T.Vector3().fromBufferAttribute(old,i),d=a.distanceTo(new T.Vector3().fromBufferAttribute(now,i));if(a.distanceTo(p.at)<.012)near=Math.max(near,d);if(a.distanceTo(p.at)>.14||a.z<0)far=Math.max(far,d)}
 assert.ok(near>.017&&near<.022,String(near));assert.equal(far,0)
 h.give(1,0);for(let i=0;i<now.count;i++)assert.ok(Math.abs(now.getX(i)-old.getX(i))<1e-6);h.dispose();assert.equal(m.geometry,g)
})
test('without a headcollar there is nothing to hold',()=>{
 const l={root:new T.Group(),head:new T.Group()} as unknown as Loose;assert.equal(halter(l).at(1,hold()),undefined)
})
