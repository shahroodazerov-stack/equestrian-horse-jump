// A lawn in the sun has the same lightness from wherever the lens looks: in films of the shows 44 to 56. The paint alone
// lay twenty apart between a lens towards the sun and one with the sun in its back.
import assert from 'node:assert/strict'
import * as T from 'three'
import {stops,tracks,visit} from '../../content/circuit'
import {between,lawnFor,lawns} from '../../web/light/lawn'
import {soak} from '../../web/light/soak'
import {ringOf} from '../../tools/light/ground-tone'
import {lastLight} from '../../web/light/contact'
import {spotOf} from '../../web/light/places'

for(const place of Object.keys(lawns)){
 const c=ringOf(place,false),l=lawnFor(c)!
 assert.ok(l,place+' has a lawn by day')
 for(const i of [0,1,2])assert.ok(l.toward[i]<.8*l.away[i],place+': less of the sun towards it than away from it')
 const site=stops.findIndex(s=>s.place===place),height=spotOf(site)?.sun?.[1]??50
 // A leaf with the sun behind it is yellow, so what is left there leans to the blue. Under a sun lower than 35 degrees nothing is
 // left of the sky on it: 21 of blue beside 119 of green in the evening light of Aachen, on both of the photographs its hour was taken from.
 assert.ok((height<35||l.toward[2]/l.toward[1]>l.away[2]/l.away[1])&&l.shade>=1,place)
 // Seven evenings have the lens of their day, and with it its lawn.
 assert.equal(lawnFor(visit(tracks[0],site,0,true)),undefined,place+': sand keeps its light')
 assert.equal(lawnFor(visit(tracks[0],site,0,false,false,true)),['aachen','calgary','dublin','hickstead','hamburg','stgallen','labaule'].includes(place)?l:undefined,place+': the evening')
}
assert.equal(between(-1),0);assert.equal(between(1),1);assert.ok(between(0)>.4&&between(0)<.7)
// The line finds its place in the light of the ground and of the blades, before what else is built in there.
for(const m of [new T.MeshStandardMaterial(),new T.MeshLambertMaterial()]){
 soak(m,m instanceof T.MeshLambertMaterial?'foliage':'turf');lastLight(m,'-test','uniform float test_;','reflectedLight.directDiffuse*=test_;',{})
 const lib=m instanceof T.MeshLambertMaterial?T.ShaderLib.lambert:T.ShaderLib.physical,shader={uniforms:{},vertexShader:lib.vertexShader,fragmentShader:lib.fragmentShader}
 m.onBeforeCompile(shader as never,undefined as never);assert.ok(shader.fragmentShader.includes('directDiffuse*=test_;'))
}
console.log('Lawns: '+Object.entries(lawns).map(([p,l])=>`${p} ${l.toward[1].toFixed(2)} to ${l.away[1].toFixed(2)}`).join(', '))
