// The wings on the screen: only the wing that is hit moves, it turns about the edge of its
// foot, and afterwards every corner is back where it was built.
import assert from 'node:assert/strict'
import * as T from 'three'
import type {Rails} from '../../web/rail-motion'
import {rocking} from '../../web/venue/rocking'
const local=new T.Group(),shape=new T.BoxGeometry(.1,1.6,.6),paint=new T.MeshStandardMaterial();local.position.set(4,0,-9);local.rotation.y=.7
const post=(x:number,z:number)=>{const m=new T.Mesh(shape,paint);m.position.set(x,.8,-z);local.add(m);return m}
const all=[post(-2,0),post(2,0),post(-2,1.2),post(2,1.2)],flag=new T.Mesh(new T.BoxGeometry(.3,.2,.01),paint);flag.position.set(2,1.95,0);local.add(flag)
const pole=new T.Group();pole.userData.jumpingPole=true;pole.add(new T.Mesh(new T.BoxGeometry(3.9,.1,.1),paint));local.add(pole)
const lean=[0,.08,0,0],rock=rocking(local,0,3.6,1.2,1.6),rails={wing:(_:number,k:number)=>lean[k]} as unknown as Rails
const corners=(m:T.Mesh)=>Array.from(m.geometry.getAttribute('position').array)
const built=all.map(corners),others=[flag,pole.children[0] as T.Mesh].map(corners)
rock({wing:()=>0} as unknown as Rails,1);assert.equal(all[1].geometry,shape,'a fence that stands still costs nothing')
rock(rails,2)
for(const k of [0,2,3])corners(all[k]).forEach((v,n)=>assert.ok(Math.abs(v-built[k][n])<1e-6,'another wing'))
;[flag,pole.children[0] as T.Mesh].map(corners).forEach((c,k)=>assert.deepEqual(c,others[k],'flag and pole do not go along'))
const now=corners(all[1]);let top=0,low=9;for(let n=0;n<now.length;n+=3){if(built[1][n+1]>0)top=Math.max(top,built[1][n+2]-now[n+2]);low=Math.min(low,now[n+1]+.8)}
assert.ok(Math.abs(top-1.6*Math.sin(.08))<.01,`the top goes ${top} m the way of the horse`);assert.ok(low>-.002,`nothing sinks in: ${low}`)
lean[1]=0;rock(rails,3);all.forEach((m,k)=>corners(m).forEach((v,n)=>assert.ok(Math.abs(v-built[k][n])<1e-6)))
