// A working muscle swells where it lies, by no more than skin can rise, and never under
// saddle and girth. What is drawn on the graphics card is written from the same table.
import '../rig-canvas'
import assert from 'node:assert/strict'
import * as T from 'three'
import {groups,slack} from '../../web/horse/muscles'
import {lobes,swell,swelling} from '../../web/horse/flex'
import {mare} from '../rig-canvas'

const skin=((await mare(false)).getObjectByName('Thalia') as T.SkinnedMesh).geometry.attributes.position
for(const g of groups)assert.ok(lobes.some(l=>l[0]===g),g+' has no place on the horse')
// Every belly lies on skin that is there.
for(const [g,x,y] of lobes){
 let near=9;for(let i=0;i<skin.count;i++)near=Math.min(near,Math.hypot(skin.getX(i)-x,skin.getY(i)-y))
 assert.ok(near<.01,`${g} at ${x},${y} lies beside the horse`)
}
const all=slack().fill(1,0,2*groups.length);let most=0,least=0
for(let i=0;i<skin.count;i++){
 const x=skin.getX(i),y=skin.getY(i),right=skin.getZ(i)>0,h=swelling(all,x,y,right);most=Math.max(most,h);least=Math.min(least,h)
 assert.ok(Math.abs(swelling(slack(),x,y,right))<1e-9)
 if(x>-.36&&x<.41&&y>1.06||x>.21&&x<.41)assert.ok(Math.abs(h)<1e-9,`the skin under the saddle moves at ${x.toFixed(2)},${y.toFixed(2)}`)
}
assert.ok(most>.011&&most<.0165,`all muscles at once rise by ${(1e3*most).toFixed(1)} mm`);assert.ok(least>-.004,'a groove is too deep')
// One side works without the other.
const left=slack();for(let i=0;i<groups.length;i++)left[2*i]=1
assert.equal(swelling(left,-.64,1.47,true),0);assert.ok(swelling(left,-.64,1.47,false)>.008)
assert.equal((swell.match(/ lobe_\(R,/g)??[]).length,lobes.length)
// GLSL knows no number without a point.
assert.ok(!/[(,*]-?\d+[,)*]/.test(swell.replace(/\[\d+\]/g,'')),'a whole number in the shader')
console.log('flex ok:',(1e3*most).toFixed(1),'mm at most,',(-1e3*least).toFixed(1),'mm drawn in')
