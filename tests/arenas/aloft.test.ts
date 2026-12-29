// What flies and sails far off: every flight keeps its real pace, comes back, stands clear of the ring, and a whole place is one draw.
import assert from 'node:assert/strict'
import * as T from 'three'
import {aloft,flights} from '../../web/arena/real/aloft'

const speeds:Record<string,[number,number]>={jet:[62,260],trail:[200,260],prop:[38,62],heli:[25,75],vulture:[7,13],frigate:[7,14],ferry:[5,9]}
let most=0
for(const [place,all] of Object.entries(flights)){
 for(const f of all){
  const [lo,hi]=speeds[f.is],v=Math.abs(f.speed);assert(v>=lo&&v<=hi,`${place}: a ${f.is} at ${v} m/s`);assert(f.phase>=0&&f.phase<1,place)
  if(f.round){assert(f.round[1]-f.round[3]*.2>35,`${place}: a bird at ${f.round[1]} m`);continue}
  const [a,b]=[f.from!,f.to!],long=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/v
  // Nothing passes low over the ring: a machine under two hundred metres stays three hundred metres away from the middle.
  for(let i=0;i<=60;i++){const [x,y,z]=[0,1,2].map(k=>a[k]+(b[k]-a[k])*i/60);if(f.is!=='ferry')assert(y>200||Math.hypot(x,z)>300,`${place}: a ${f.is} ${Math.round(y)} m up over ${Math.round(x)}, ${Math.round(z)}`)}
  assert(long<600,`${place}: a ${f.is} that takes ${Math.round(long)} s`)
 }
 // No two of a kind on the same way at the same moment.
 for(const f of all)for(const g of all)if(f!==g&&f.from&&g.from&&f.from.join()===g.from.join()&&f.is===g.is)assert(Math.abs(f.phase-g.phase)>.2,`${place}: two in line`)
 for(const night of [false,true])for(const low of [false,true]){
  const root=new T.Group(),step=aloft({sc:new T.Scene(),root,low,night,evening:false,sun:new T.Vector3(.5,.6,.6).normalize()} as never,place)
  assert(root.children.length<=1,'one draw');const o=root.children[0] as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined;if(!o)continue
  const p=o.geometry.attributes.position,tris=p.count/3;most=Math.max(most,tris);assert(tris<(low?3600:7600),`${place}: ${tris} triangles`)
  for(let i=0;i<p.count*3;i++)assert(Number.isFinite(p.array[i]));for(const name of ['from_','way_','more'])for(const v of o.geometry.attributes[name].array)assert(Number.isFinite(v),name)
  step(1200);assert.equal(o.material.uniforms.time.value,10);assert(!o.castShadow)
 }
}
assert.deepEqual(Object.keys(flights).sort(),['barcelona','cascais','falsterbo','mexico','miami','monaco','newyork','ramatuelle','rio','vejer','wellington'])
assert.doesNotThrow(()=>aloft({sc:new T.Scene(),root:new T.Group(),low:false,night:false,evening:false,sun:new T.Vector3(0,1,0)} as never,'nowhere')(5))
console.log(`aloft ok: ${Object.values(flights).flat().length} flights over ${Object.keys(flights).length} places, ${most} triangles at most, one draw each.`)
