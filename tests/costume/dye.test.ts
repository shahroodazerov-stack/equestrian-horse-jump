// Dyed cloth: navy is dark and nearly grey, a pale or a bright colour is what the player picked, and nobody's
// colour turns into another.
import assert from 'node:assert/strict'
import * as T from 'three'
import {dyed} from '../../web/costume/dye'

const hue=(c:T.Color)=>c.getHSL({h:0,s:0,l:0}).h
const navy=dyed(new T.Color('#101f3d'));assert.ok(navy.b/navy.r>1.8&&navy.b/navy.r<4,`blue against red ${navy.b/navy.r}`);assert.ok(navy.b<.06)
for(const h of ['#e2e0da','#f4f3ee','#c8a24a','#d43b2f'])for(const k of ['r','g','b'] as const)assert.ok(Math.abs(dyed(new T.Color(h))[k]-new T.Color(h)[k])<.03,h)
for(const h of ['#101f3d','#1f3d7a','#5a1420','#123524','#7a1f2a','#3a2415']){
 const c=new T.Color(h),d=dyed(c),turn=Math.abs(hue(c)-hue(d));assert.ok(Math.min(turn,1-turn)<.05,`${h} turned by ${turn}`)
}
// Black cloth is no hole: it sends something back.
// The shade sheet for black dress cloth has 2 % of the light, a part of it off the outside of the threads, so no dye lies much under one.
const light=(c:T.Color)=>.2126*c.r+.7152*c.g+.0722*c.b
for(const h of ['#000000','#151313','#101f3d','#151a2e']){const l=light(dyed(new T.Color(h)));assert.ok(l>.007&&l<.03,`${h} sends back ${l}`)}
// And a colour that is picked lighter stays the lighter one.
let last=0;for(let v=0;v<256;v++){const l=light(dyed(new T.Color(`rgb(${v},${v},${v})`)));assert.ok(l>=last,`grey ${v}`);last=l}
console.log('navy',navy.getHexString(),'burgundy',dyed(new T.Color('#5a1420')).getHexString())
