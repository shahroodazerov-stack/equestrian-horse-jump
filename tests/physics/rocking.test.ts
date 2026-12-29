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

// From riding 36 on a wing can go over and stay there. It lies on the ground where the ride says, and is not moved again.
{
 const h=Math.SQRT1_2,over={stand:(_:number,k:number)=>k===3?[.1,.3,.8,h,0,0,h]:[0,0,0,0,0,0,1]} as unknown as Rails
 rock(over,4);const lies=corners(all[3]),tops=[];for(let n=0;n<lies.length;n+=3)tops.push([lies[n]+2,lies[n+1]+.8,-lies[n+2]+1.2])
 // Its foot slid 80 cm the way of the horse and it fell that way: thirty centimetres thick, and its head is 1.6 m on.
 assert.ok(Math.min(...tops.map(p=>p[1]))>-1e-6&&Math.abs(Math.max(...tops.map(p=>p[1]))-.6)<1e-6,JSON.stringify(tops));assert.ok(Math.abs(Math.max(...tops.map(p=>p[2]))-1.2-.8-1.6)<1e-6);assert.ok(tops.every(p=>Math.abs(p[0]-2.1)<.0501))
 for(const k of [0,1,2])corners(all[k]).forEach((v,n)=>assert.ok(Math.abs(v-built[k][n])<1e-6,'another wing'))
 const at=all[3].geometry.getAttribute('position') as T.BufferAttribute,sent=at.version;rock(over,5);assert.equal(at.version,sent,'what lies there is not sent again')
 rock({stand:()=>undefined,wing:()=>0} as unknown as Rails,6);corners(all[3]).forEach((v,n)=>assert.ok(Math.abs(v-built[3][n])<1e-6))
}
