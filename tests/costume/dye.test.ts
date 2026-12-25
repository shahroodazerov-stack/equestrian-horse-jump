// Dyed cloth: navy is dark and nearly grey, a pale or a bright colour is what the player picked, and nobody's
// colour turns into another.
import assert from 'node:assert/strict'
import * as T from 'three'
import {dyed} from '../../web/costume/dye'

const hue=(c:T.Color)=>c.getHSL({h:0,s:0,l:0}).h
const navy=dyed(new T.Color('#101f3d'));assert.ok(navy.b/navy.r>1.8&&navy.b/navy.r<4,`blue against red ${navy.b/navy.r}`);assert.ok(navy.b<.035)
for(const h of ['#e2e0da','#f4f3ee','#c8a24a','#d43b2f'])for(const k of ['r','g','b'] as const)assert.ok(Math.abs(dyed(new T.Color(h))[k]-new T.Color(h)[k])<.03,h)
for(const h of ['#101f3d','#1f3d7a','#5a1420','#123524','#7a1f2a','#3a2415']){
 const c=new T.Color(h),d=dyed(c),turn=Math.abs(hue(c)-hue(d));assert.ok(Math.min(turn,1-turn)<.05,`${h} turned by ${turn}`)
}
// Black cloth is no hole: it sends something back.
assert.ok(dyed(new T.Color('#000000')).r>.003)
console.log('navy',navy.getHexString(),'burgundy',dyed(new T.Color('#5a1420')).getHexString())
