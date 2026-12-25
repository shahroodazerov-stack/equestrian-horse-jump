// The final in Geneva: wherever he rides, one group of lamps reaches him from the right and
// one from the left, steep enough to light the ring and never from straight overhead, and his
// two shadows turn slowly as he goes from bridge to bridge. And a lawn is lit like a lawn.
import assert from 'node:assert/strict'
import * as T from 'three'
import {stops} from '../../content/circuit'
import {bridgeAxis,finalLight} from '../../web/light/nightfall'
import {turfAt} from '../../web/nature/show-turf'
import {turfTone} from '../../web/light/places'
import {ringOf,toneOf} from '../../tools/light/ground-tone'

let low=90,high=0,turn=0
for(const g of [finalLight.right,finalLight.left])for(let x=-44;x<=44;x+=4){
 let before:T.Vector3|undefined
 for(let z=-59;z<=59;z+=1){
  const a=bridgeAxis(g,x,z,new T.Vector3()).normalize(),up=Math.asin(a.y)*180/Math.PI
  low=Math.min(low,up);high=Math.max(high,up);assert.equal(Math.sign(a.x),g.side)
  if(before)turn=Math.max(turn,a.angleTo(before)*180/Math.PI);before=a
 }
 // From one bridge to the next the light goes from ahead of him to behind him.
 const ways=Array.from({length:46},(_,i)=>bridgeAxis(g,x,-45+2*i,new T.Vector3()).z);assert.ok(Math.min(...ways)<-5&&Math.max(...ways)>5,'the light passes him')
}
assert.ok(low>34&&high<62,`the lamps stand ${low.toFixed(0)} to ${high.toFixed(0)} degrees high`)
assert.ok(turn<4,`his shadow turns ${turn.toFixed(1)} degrees in a metre`)

// Photographs of shows on grass: 42 to 58 in the sun, and in the shade never the floor of a cellar.
const say:string[]=[]
for(const s of stops)if(!s.sand&&s.place){
 const paint=turfAt(s.place).green.map((v,i)=>v*.88*turfTone[i]),t=toneOf(ringOf(s.place,false),paint)
 assert.ok(t.sun>41&&t.sun<58,`${s.city}: turf in the sun has a lightness of ${t.sun.toFixed(0)}`);assert.ok(t.shade>15,`${s.city}: turf in the shade has ${t.shade.toFixed(0)}`)
 say.push(`${s.city} ${t.sun.toFixed(0)}/${t.shade.toFixed(0)}`)
}
console.log(`Final: lamps ${low.toFixed(0)} to ${high.toFixed(0)} degrees high. Turf in sun and shade: ${say.join(', ')}`)
