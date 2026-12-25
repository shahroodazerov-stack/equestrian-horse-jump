// The holes in the picture are the holes of the physics: as deep, growing while the hoof
// stands in them, and the same after a jump in time as on the way there.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {setWorld} from '../../web/physics/module'
import {Ground,type Rain} from '../../web/physics/ground'
import {arenaSand,layFor,sandOf} from '../../web/nature/arena-sand'
import {readHole,trail} from '../../web/nature/holes'
import {turfHoles} from '../../web/nature/turf-holes'
import {coursesAt,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {groundAt,type Course} from '../../content/courses'
import {stateSize} from '../../content/ride-events'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const end=600
// Four hoofs that come down one after the other, each time a little farther on.
function ridden(c:Course,x=0,v=0,rain?:Rain){
 const g=new Ground(c,rain),s=new Float32Array(stateSize)
 for(let t=1;t<=end;t++){
  s.fill(0);s[0]=t;s[1]=x;s[2]=v+6*t/120;s[4]=6;s[19]=-1
  for(let k=0;k<4;k++){const phase=(t+k*17)%66,on=phase<28;if(on)s[15]|=1<<k;s[48+4*k]=(k%2?.6:-.5)+(14-phase)*6/120*(on?1:0);s[49+4*k]=on?0:.2;s[50+4*k]=(k&2?.13:-.13)}
  g.step(s)
 }
 return g
}
const sand=visit(coursesAt(5)[0],5,0,true),land=trails.find(t=>t.land==='autumn')!
// 1. One record: deepest under the heaviest weight, and settled when the hoof has gone.
{
 const g=ridden(sand),out=new Float32Array(16),k=6,p=g.print(k);let last=0
 for(let t=p.from;t<p.to+8;t++){const done=readHole(g,k,t,out);assert.ok(out[8]>=last-1e-7);last=out[8];assert.equal(done,t>p.to+5)}
 assert.ok(Math.abs(last-p.sink)<1e-7&&Math.abs(out[9]-p.toe)<1e-7&&p.sink>.01);assert.ok(Math.abs(out[0]-p.x)<1e-6&&Math.abs(out[1]+p.v)<1e-6)
}
// 2. The list goes forward and back and always holds what was there then.
{
 const g=ridden(sand),kept=new Map<number,string>(),out=new Float32Array(16)
 const l=trail(1000,{write(k,g,t){const done=readHole(g,k,t,out);kept.set(k,Array.from(out).join());return done},drop(k){kept.delete(k)},fresh(){kept.clear()}})
 const at=(t:number)=>{l.follow(g,t);return JSON.stringify([...kept].sort((a,b)=>a[0]-b[0]))},want=new Map<number,string>()
 for(let t=1;t<=end;t++)want.set(t,at(t))
 for(const t of [590,311,312,340,97,420,96,600,1])assert.equal(at(t),want.get(t),'another picture at '+t)
 assert.ok(want.get(end)!.length>want.get(100)!.length)
}
// 3. Sand and turf take them, and nothing is written while nothing moves.
{
 const floor=new T.MeshStandardMaterial(),map=new T.Texture();layFor(floor,sand);arenaSand(floor,{width:90,length:120,mid:0,base:[.6,.5,.4],colour:[.5,.42,.34],sun:new T.Vector3(1,2,1)},{albedo:map,ridden:map})
 const bed=sandOf(floor)!,g=ridden(sand),before=bed.count;bed.follow(g,end);assert.equal(bed.count,before+g.count);bed.follow(g,200);assert.ok(bed.count<before+g.count&&bed.count>before);bed.clear();assert.equal(bed.count,before);floor.dispose()
 const [x,v]=land.route[40],sc=new T.Scene(),turf=ridden(land,x,v),holes=turfHoles(sc,land,new T.DirectionalLight()),geo=holes.mesh.geometry as T.InstancedBufferGeometry
 holes.follow(turf,end);assert.equal(geo.instanceCount,turf.count);const tilt=geo.getAttribute('tilt') as T.InstancedBufferAttribute,version=tilt.version;holes.follow(turf,end);assert.equal(tilt.version,version)
 for(let k=0;k<turf.count;k++){const p=turf.print(k);assert.ok(Math.abs(tilt.getX(k)-groundAt(land,p.x,p.v)-.05)<1e-4)}
 const s=T.ShaderLib.standard,shader={uniforms:{} as Record<string,T.IUniform>,vertexShader:s.vertexShader,fragmentShader:s.fragmentShader};(holes.mesh.material as T.Material).onBeforeCompile(shader as never,undefined as never)
 for(const word of ['water_=smoothstep','soil*.30,water_','sun_,cut','sl=slope'])assert.ok(shader.fragmentShader.includes(word),word)
 // The piece faces up, or the sun never reaches it. And a hole lies below nought: the larger of it and of something that
 // fades to nought would fill it, so a clod may only be set where there is one.
 {const at=geo.getAttribute('position'),ix=geo.index!,put=(i:number)=>{const X=at.getX(ix.getX(i)),Y=at.getY(ix.getX(i));return new T.Vector3(.3*X-.95*Y,0,.95*X+.3*Y)};for(let i=0;i<ix.count;i+=3){const a=put(i);assert.ok(put(i+1).sub(a).cross(put(i+2).sub(a)).y>0,'a print faces down')}
  assert.ok(!/[^)]h=max\(h,/.test(shader.fragmentShader),'a hole is filled up')}
 // Mud runs back behind the hoof: the picture is told when the hoof left and how much of the hole goes, and counts on by itself.
 const mud=ridden(land,x,v,{grip:.6,deep:.6,wet:1,passes:40}),how=geo.getAttribute('how') as T.InstancedBufferAttribute;holes.clear();holes.follow(mud,end);let closing=0
 for(let k=0;k<mud.count;k++){const p=mud.print(k),z=how.getZ(k);if(!p.closes||!p.to){assert.equal(z,0);continue}closing++;assert.equal(Math.floor(z),p.to);assert.ok(Math.abs(z%1-p.closes)<.01)}
 assert.ok(closing>4,'no print in mud');assert.equal((shader.uniforms.clock as T.IUniform<number>).value,end);assert.ok(shader.vertexShader.includes('gone/(gone+1.6)'))
 console.log('Holes',{closing,sand:g.count,turf:turf.count})
}
