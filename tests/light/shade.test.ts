// Shade is dark, but not black: in every arena a place without the sun keeps a tenth to
// two fifths of the light beside it, as in photographs. And at night four masts throw
// four shadows, none of them drawn a second time.
import assert from 'node:assert/strict'
import * as T from 'three'
import {hours,stops,visit} from '../../content/circuit'
import {schooling} from '../../content/courses'
import {eveningSpot,spotOf} from '../../web/light/places'
import {limits,shadeOf,shutRing,through} from '../../web/light/shade'
import {bankBox,ringOnly} from '../../web/light/nightfall'
import {crosslight} from '../../web/crosslight'

let n=0
stops.forEach((stop,i)=>{for(const late of [false,true]){
 if(late&&!hours(i).includes('evening'))continue
 const spot=late?eveningSpot(i):spotOf(i)
 // A sun behind cloud or just over the hills leaves more, and that is right.
 if(!spot?.sun||spot.rig?.disc===false||spot.sun[1]<20||spot.veil)continue
 const {left}=shadeOf(visit(schooling,i,0,!!stop.sand,false,late))!
 // So does the milky white sky of a damp summer, which gives nearly as much light as the sun (Tokyo).
 const milky=stop.place==='tokyo'
 assert.ok(left>limits[0]&&left<(milky?.50:limits[1]),stop.city+(late?' in the evening ':' ')+left.toFixed(2));n++
}})
// Six evenings that stood here have had the low sun of their photographs since December, and leave more light in the shade, as said above.
assert.ok(n>=29)
for(const place of Object.keys(through))assert.ok(stops.some(s=>s.place===place),place)

// By day it is left to the distant map, but only where the pair stays inside the rail.
const show=visit(schooling,stops.findIndex(s=>s.place==='athens'),0,false)
assert.deepEqual([show,{...show,home:true as const},{...show,land:'x'},{...show,mode:2},{...show,mode:1}].map(shutRing),[true,false,false,false,false])
// A stand outside the ring throws no shadow into it at night, a fence does.
const sc=new T.Scene(),box=(x:number,y:number,h:number)=>{const m=new T.Mesh(new T.BoxGeometry(3,h,3));m.position.set(x,y,0);m.castShadow=true;sc.add(m);return m}
const fence=box(10,.8,1.6),stand=box(60,6,12),bridge=box(0,14,2)
sc.updateMatrixWorld(true);ringOnly(sc)
assert.deepEqual([fence,stand,bridge].map(o=>o.castShadow),[true,false,false])
// Trees and horses are cards with their places in an attribute. A wood outside throws nothing into the ring, a tree in it does.
const cards=(...at:[number,number][])=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0],3));g.setAttribute('place',new T.InstancedBufferAttribute(new Float32Array(at.flatMap(([x,z])=>[x,0,z,1])),4));g.instanceCount=at.length;const o=new T.Mesh(g);o.castShadow=true;return o}
const wood=cards([70,0],[-62,30],[0,-90]),oak=cards([70,0],[20,-20]);sc.add(wood,oak);ringOnly(sc)
assert.deepEqual([wood,oak].map(o=>o.castShadow),[false,true])
assert.ok(bankBox.half*2/bankBox.size<.025,'a hoof is five points of the map wide')
sc.userData.realBanks=true
assert.equal(crosslight(sc,undefined as never,false),undefined,'drawn shadows come only without the real ones')
console.log(`Shade: ${n} suns leave between ${limits[0]} and ${limits[1]} of the light, four masts shade the ring only`)
