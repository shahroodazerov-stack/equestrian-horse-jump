// What stands far off: the domes behind Deodoro and the shower over the Highlands cost next to
// nothing, throw no shadow, and the foot of the rainbow stands where he can see it.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trailOf} from '../../content/country'
import {lands as skies} from '../../web/light/places'
import {granite} from '../../web/nature/domes'
import {rainCurtain} from '../../web/nature/rain-curtain'
import {lands} from '../../web/wild-peaks'
import type {Relief} from '../../web/wild-relief'

const look=['plate','azimuth','bias','gain','key','fill','sun','clock'],hills=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({uniforms:Object.fromEntries(look.map(k=>[k,{value:0}]))}));hills.name='Surveyed horizon'
const sc=new T.Scene(),root=new T.Group();sc.add(hills,root)
const r={box:new T.Vector4(-300,-700,900,1200),c:trailOf('jungle')} as unknown as Relief
let sum=0
for(const low of [false,true]){granite(root,sc,r,{value:0},low);sum=Math.max(sum,(root.children.at(-1) as T.Mesh).geometry.index!.count/3)}
const s=lands.heather.rain!,rain=rainCurtain(s,0,0,hills.material,1,false)
assert.equal(root.children.length,2);assert.ok(sum<=9300,'domes '+sum);assert.equal(rain.geometry.index!.count/3,48)
for(const o of [...root.children,rain]){assert.ok(!o.castShadow&&o.userData.horizon&&o.userData.noShadow,o.name);const at=(o as T.Mesh).geometry.attributes.position.array;assert.ok(at.every(Number.isFinite),o.name)}
// The bow is 42 degrees from the point opposite the sun. On the horizon that is so far to its side:
const [az,el]=skies.heather.sun,foot=(180-Math.acos(-Math.cos(42*Math.PI/180)/Math.cos(el*Math.PI/180))*180/Math.PI),leg=(az+180-foot+360)%360
assert.ok(Math.abs(leg-s.at)<s.half*.75,'the shower stands where the bow is: '+leg.toFixed()+' and '+s.at)
console.log(`Far shapes: domes ${sum} triangles, shower 48, the bow stands at ${leg.toFixed()} degrees`)
