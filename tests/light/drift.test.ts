// The clouds of the photograph drift with their shadows, from the time alone, and nothing ever jumps.
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {cloudsOf,windAloft} from '../../web/light/clouds'
import {driftAt,driftSky,drifts,layer} from '../../web/light/drift'
const at=(city:string)=>stops.findIndex(s=>s.city===city),ring=(city:string,night=false)=>visit(coursesAt(at(city))[1],at(city),0,true,night)
// The same wind above and below.
let n=0
for(const c of [...stops.map((_,i)=>visit(coursesAt(i)[1],i,0,true)),...trails]){const k=cloudsOf(c);if(k){n++;assert.deepEqual(k.drift,windAloft(c))}assert.ok(Math.hypot(...windAloft(c))>1)}
assert.ok(n>8)
// The first picture is the photograph, and a round is over before anything fades.
const wind=[3,-8] as const,first=driftAt(wind,0);assert.equal(Math.hypot(first.gone[0],first.gone[1],first.over),0)
assert.equal(driftAt(wind,layer.lasts-layer.fades).over,0);assert.ok(layer.lasts-layer.fades>100)
// How far what is seen has gone. When the next layer takes over it is the one that was already there.
for(let t=1;t<700;t+=.1){
 const a=driftAt(wind,t),b=driftAt(wind,t+.1);assert.ok(a.over>=0&&a.over<=1)
 if(Math.floor(t/layer.lasts)===Math.floor((t+.1)/layer.lasts)){assert.ok(Math.abs(b.over-a.over)<.01);assert.ok(Math.hypot(b.gone[0]-a.gone[0],b.gone[1]-a.gone[1])<.001)}
 else{assert.ok(a.over>.999&&b.over===0);assert.ok(Math.hypot(b.gone[0]-a.gone[2],b.gone[1]-a.gone[3])<.001)}
 assert.deepEqual(driftAt(wind,t),a)
}
// Nights and halls stay as they are, and a painted sky too.
assert.ok(!drifts(ring('Athens',true)));assert.ok(!drifts(ring('Geneva')));assert.ok(drifts(ring('Rome')))
const sc=new T.Scene(),dome=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({uniforms:{gone:{value:new T.Vector4()},over:{value:0}}}));dome.name='Cloud layer';sc.add(dome)
assert.equal(driftSky(sc,ring('Rome')),undefined);dome.material.name='Photographed sky'
const go=driftSky(sc,ring('Rome'))!;go(60);const was=dome.material.uniforms.gone.value.clone();assert.ok(was.length()>.1);go(100);go(60);assert.ok(was.equals(dome.material.uniforms.gone.value))
console.log('drifting clouds: ok')
