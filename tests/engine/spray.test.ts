// The sand from the hoofs as the engine flies it beside the script that it comes from: grain for grain the same place, size, turn and colour.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {sandSpray} from '../../web/spray'
import type {Impression} from '../../web/footing'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))),mesh=()=>new T.InstancedMesh(new T.IcosahedronGeometry(.014,0),new T.MeshLambertMaterial(),900)
let grains=0,odd=0,far=0,dye=0;const time=[0,0]
for(const [site,low] of [[5,false],[0,true],[9,false]] as const){
 const spray=sandSpray(site,low),a=mesh(),b=mesh()
 // Four beats of a canter and a landing, each hoof leaving some ticks after it came.
 for(let k=0;k<14;k++)spray.strike({x:3+k*.8,v:-20+k*.3,dir:1.2+.02*k,tick:100+k*9,limb:k%4,speed:1.5+k*.5,landing:k>10,hard:.5,push:.3,off:k%5===4?undefined:109+k*9,releaseDir:1.3,late:k%3*.01} as Impression)
 for(let tick=100;tick<330;tick+=3.25){
  const first=k_(tick);setEngine(undefined);const t0=performance.now(),n=spray.draw(a,tick,first);const t1=performance.now();setEngine(e);const m=spray.draw(b,tick,first);time[0]+=t1-t0;time[1]+=performance.now()-t1
  // A grain that lands within the rounding of a float may be there on one side only.
  const p=a.instanceMatrix.array,q=b.instanceMatrix.array;let i=first,j=first
  while(i<n&&j<m){
   const d=Math.hypot(p[16*i+12]-q[16*j+12],p[16*i+13]-q[16*j+13],p[16*i+14]-q[16*j+14])
   if(d>.002){odd++;if(n-i>m-j)i++;else j++;continue}
   for(let c=0;c<16;c++)far=Math.max(far,Math.abs(p[16*i+c]-q[16*j+c]));for(let c=0;c<3;c++)dye=Math.max(dye,Math.abs(a.instanceColor!.array[3*i+c]-b.instanceColor!.array[3*j+c]))
   i++;j++;grains++
  }
  odd+=n-i+m-j
 }
}
function k_(tick:number){return tick%2<1?0:37}
console.log(`${grains} grains, furthest apart ${far.toExponential(1)}, colour ${dye.toExponential(1)}, ${odd} on one side only. Script ${time[0].toFixed(1)} ms, engine ${time[1].toFixed(1)}`)
assert.ok(grains>20000&&far<2e-3&&dye<1e-6&&odd<grains*1e-3)
setEngine(undefined)
