// The water of the physics on its way to the card: every place keeps its texel, a wave
// goes up the bank, slopes point the right way, and a jump in time changes nothing.
import {busy} from '../cpu'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {setWorld} from '../../web/physics/module'
import {Water,cells} from '../../web/physics/water'
import {lay,living,rested} from '../../web/nature/living-water'
import {bedChanges,livingPools,patch,spared,pondChanges,poolChanges} from '../../web/nature/living-shaders'
import {belongs,runOf} from '../../web/nature/run-of'
import {pondWater,poolWater} from '../../web/pond'
import {terrain} from '../../content/courses'
import {inWater,trails} from '../../content/country'
import {stateSize} from '../../content/ride-events'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const c=trails.find(t=>t.land==='autumn')!,m=cells-1
const [x,v]=c.route.find(([x,v])=>[[0,0],[4,0],[-4,0],[0,4],[0,-4]].every(([a,b])=>inWater(c,x+a,v+b)))!
function wade(w:Water,from=0,ticks=150,look?:(tick:number)=>void){
 const s=new Float32Array(stateSize)
 for(let t=1;t<=ticks;t++){s[0]=from+t;s[1]=x;s[2]=v-3+5*t/120;s[4]=5;s[33]=terrain(s[1],s[2]);s[19]=-1;for(let k=0;k<4;k++){s[49+4*k]=Math.max(0,.35*Math.sin(t*.35+k*1.6));s[50+4*k]=k*.3-.4}w.step(s);look?.(s[0])}
 return w
}
const sheet=living.liveMap.value.image.data as unknown as Float32Array,marks=living.liveMarks.value.image.data as unknown as Uint8Array
// 1. Heights, foam and slopes of the sheet are those of the water.
const w=wade(new Water(c));assert.ok(lay(w,150,false)&&living.liveAt.value.w===1)
{
 const {i,j}=w.square;let seen=0,high=0,mud=0,rain=0
 assert.ok(Math.abs(living.liveAt.value.x-(i+64)*.1)<1e-6&&Math.abs(living.liveAt.value.y+(j+64)*.1)<1e-6)
 for(let b=1;b<m;b++)for(let a=1;a<m;a++){
  const at=(p:number,q:number)=>((j+q)&m)*cells+((i+p)&m),k=at(a,b)
  if([k,at(a+1,b),at(a-1,b),at(a,b+1),at(a,b-1)].some(k=>!(w.rest![k]>0)))continue
  seen++;high=Math.max(high,Math.abs(sheet[4*k]))
  assert.ok(Math.abs(sheet[4*k]-w.high![k])<1e-7&&Math.abs(sheet[4*k+1]-w.foam![k])<1e-7)
  assert.ok(Math.abs(sheet[4*k+2]-(w.high![at(a+1,b)]-w.high![at(a-1,b)])/.2)<1e-5)
  // The page draws z the other way round.
  assert.ok(Math.abs(sheet[4*k+3]+(w.high![at(a,b+1)]-w.high![at(a,b-1)])/.2)<1e-5)
  mud=Math.max(mud,marks[4*k]);rain=Math.max(rain,marks[4*k+1])
 }
 assert.ok(seen>2000&&high>.01&&mud>60&&rain>60,[seen,high,mud,rain].join())
}
// 2. The same moment again after a jump back in time.
{const want=[Array.from(sheet),Array.from(marks)];wade(w);rested();lay(w,150,false);assert.deepEqual([Array.from(sheet),Array.from(marks)],want)}
// 3. What it costs: far less than a tick.
{
 let time=0,n=0;const all=new Water(c);wade(all,0,400,tick=>{const t=busy();lay(all,tick,false);time+=busy()-t;n++})
 console.log('Milliseconds a tick to fill the sheets',+(time/n).toFixed(3));assert.ok(time/n<4)
}
// 4. Without water there is nothing to look up.
assert.equal(lay(undefined,1,false),false);assert.equal(living.liveAt.value.w,0)
// 5. The lines that the shaders hang on are still there.
{
 const code=readFileSync('web/wild-ground.ts','utf8');for(const [line] of bedChanges)assert.ok(code.includes(line),'web/wild-ground.ts no longer has: '+line)
 const root=new T.Group(),mats=[pondWater().material,poolWater([2,2]).material];for(const q of mats)root.add(new T.Mesh(new T.PlaneGeometry(),q))
 assert.equal(livingPools(root),2)
 mats.forEach((q,k)=>{const s=T.ShaderLib.standard,shader={uniforms:{} as Record<string,T.IUniform>,vertexShader:s.vertexShader,fragmentShader:s.fragmentShader};q.onBeforeCompile(shader as never,undefined as never);assert.equal(q.userData.missing,undefined);assert.ok(shader.uniforms.liveMap&&shader.vertexShader.includes('liveOf(w.xz)'));for(const [,then] of k?poolChanges:pondChanges)assert.ok(shader.fragmentShader.includes(then))})
}
// 6. One point for each cell that is not at the edge, and no more triangles than were promised.
{const g=patch();assert.equal(g.getAttribute('along').count,(cells-2*spared)**2);assert.ok(g.index!.count/3<=30000)}
{const poles={},run={water:w,ground:{} as never};belongs(poles,run);assert.equal(runOf(poles),run);assert.equal(runOf(undefined),undefined)}
