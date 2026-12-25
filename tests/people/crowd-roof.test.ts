// A stand under a roof has one open side. The front row has most of the light that comes in there and the last row
// a slit of it, though none of them sees the sky above. In a hall and for the shade of a building nothing changes.
import assert from 'node:assert/strict'
import * as T from 'three'
import {openness} from '../../web/people/crowd-light'
import type {Guest} from '../../web/people/crowd-parties'

const place=new T.Scene(),roof=new T.Mesh(new T.BoxGeometry(24,.4,60),new T.MeshStandardMaterial()),wall=new T.Mesh(new T.BoxGeometry(.4,14,60),new T.MeshStandardMaterial())
roof.position.set(56,12,0);wall.position.set(64,7,0);place.add(roof,wall)
const rows=(n:number)=>Array.from({length:n},(_,i)=>({x:49+i*.84,y:1.6+i*.42,z:0,sky:1}) as unknown as Guest)
const seen=(sided:boolean)=>{const l=[...rows(15),{x:20,y:0,z:0,sky:1} as unknown as Guest];openness(place,l,false,false,sided);return l.map(g=>+g.sky.toFixed(3))}
const without=seen(false),withit=seen(true),last=14
console.log('Sky over each row, from above only:',without.slice(0,15).join(' '),' with the open side:',withit.slice(0,15).join(' '))
assert(without[last]<.12&&withit[0]>.3,'The front row has no light from the ring')
assert(withit[0]-withit[last]>.08,'The last row has as much as the first')
assert(withit.slice(0,15).every((v,i)=>v>=without[i]&&v<=Math.max(without[i],.42)&&(!i||v<=withit[i-1]+.03)),'The light does not fall off towards the back')
assert.equal(withit[15],without[15],'Somebody in the ring is lit twice')
