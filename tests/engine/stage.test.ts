// The parts of the picture that the engine took over, beside the script that
// they come from: the same corners, normals, colours and light, number by number.
import {backlot} from '../rig-canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {lightAround} from '../../web/engine/stage'
import {courtSurface,type Impression} from '../../web/footing'
import {canvasTexture} from '../../web/mesh'
import {handFlags} from '../../web/hand-flags'
import {harmonics,raysOf} from '../../web/light/bounce'
import {terraces,type Patron} from '../../web/terrace'
import {schooling} from '../../content/courses'
import {rocking} from '../../web/venue/rocking'
import {rockWings} from '../../web/arena/fence-rock'
import type {Rails} from '../../web/rail-motion'
await backlot()
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
const apart=(a:ArrayLike<number>,b:ArrayLike<number>,n=a.length)=>{assert.equal(a.length,b.length);let most=0;for(let i=0;i<n;i++){const d=Math.abs(a[i]-b[i]);if(!(d<=most))most=d}return most}
const both=<X>(make:()=>X)=>{setEngine(undefined);const script=make();setEngine(e);const own=make();setEngine(undefined);return [script,own] as const}
const cost=(name:string,times:number[][])=>console.log(name.padEnd(28),times.map(t=>{t.sort((a,b)=>a-b);return t[t.length>>1].toFixed(3)}).join(' ms in script, ')+' ms in the engine')
const timed=(list:number[],f:()=>void)=>{const t=performance.now();f();list.push(performance.now()-t)}

{ // Forty people with every kind of flag, and all three banners.
 const [a,b]=both(()=>{
  const sc=new T.Scene(),people:Patron[]=Array.from({length:40},(_,k)=>({x:k*1.3-20,y:3,z:-15,yaw:.1*k,size:.95,width:1,kind:k%5,shirt:0,phase:k*.71,lean:.2,shade:1,row:7,team:k%5}))
  const held=['denmark','brazil','sweden'].map((kind,i)=>({x:i*4,z:-20,people:[-1,1].map(corner=>({x:i*4+corner*.6,y:4,z:-20,yaw:.2,size:1,width:1,kind:0,shirt:0,phase:i,lean:.2,shade:1,row:8,corner,[kind]:true}) as unknown as Patron)}))
  const stands=[{x:0,z:-15,people},...held];terraces(stands)
  const wave=handFlags(sc,stands,schooling)!,flags=sc.getObjectByName('Hand flags') as T.Mesh
  assert.equal(flags.userData.count,40);assert.equal(flags.userData.banners,3)
  return {wave,g:flags.geometry}
 })
 const s=new Float32Array(400),times:number[][]=[[],[]];let place=0,lean=0
 for(let tick=0;tick<40000;tick+=397){
  s[0]=tick;s[1]=tick%60-30;s[2]=tick%70;s[17]=tick%3*.4
  ;[a,b].forEach((q,i)=>timed(times[i],()=>q.wave(s)))
  place=Math.max(place,apart(a.g.attributes.position.array,b.g.attributes.position.array));lean=Math.max(lean,apart(a.g.attributes.normal.array,b.g.attributes.normal.array))
 }
 console.log('flags: corners at most',place.toExponential(1),'m apart, normals',lean.toExponential(1));cost('40 flags and 3 banners',times)
 assert.ok(place<1e-4);assert.ok(lean<4e-3)
 const has=()=>e.report().memory.find(m=>m[0]==='anim')![1],before=has();b.g.dispose();const again=e.alloc(24*b.g.attributes.position.count,'anim');assert.equal(has(),before,'its memory is free again');again.free()
 assert.equal(b.g.attributes.position.array.length,0)
}
for(const low of [true,false]){ // A canter along the ring, a landing in it, and a look back at an earlier moment.
 const [a,b]=both(()=>courtSurface(new T.Scene(),canvasTexture(8,8,()=>{}),low,true))
 const marks:Impression[]=[];for(let i=0;i<240;i++)marks.push({x:3+.17*Math.sin(i*2.1)+.02*i,v:-20+.21*i,dir:.1+.3*Math.sin(i*.2),tick:9*i,limb:i%4,speed:5+2*Math.sin(i*.1),landing:i%40<2,...(i%3?{off:9*i+20,releaseDir:.2}:{})})
 const times:number[][]=[[],[]];let place=0,lean=0,shade=0,most=0,next=0
 for(let tick=0;tick<2300;tick+=2.4){
  while(next<marks.length&&marks[next].tick<=tick){a.stepAt(marks[next]);b.stepAt(marks[next]);next++}
  const at=Math.min(239,tick/9),x=3+.02*at,v=-20+.21*at
  ;[a,b].forEach((q,i)=>timed(times[i],()=>q.update(x,v,tick)))
  assert.equal(a.active,b.active);most=Math.max(most,a.active)
  const n=3*a.active*(low?15:25)**2,A=a.g.attributes,B=b.g.attributes
  place=Math.max(place,apart(A.position.array,B.position.array,n));lean=Math.max(lean,apart(A.normal.array,B.normal.array,n));shade=Math.max(shade,apart(A.color.array,B.color.array,n))
  assert.equal(apart(A.uv.array,B.uv.array,n/3*2),0)
 }
 console.log(`sand, ${low?'Performance':'Cinematic'}: ${most} tiles, corners at most`,place.toExponential(1),'m apart, normals',lean.toExponential(1),'colours',shade.toExponential(1));cost('prints around the horse',times)
 assert.ok(most>=30);assert.ok(place<2e-5);assert.ok(lean<2e-3);assert.ok(shade<3e-4)
 // The memory grows in the middle: the picture still has its numbers.
 const kept=Array.from(b.g.attributes.position.array as Float32Array);e.reserve(e.bytes*2);assert.equal(apart(b.g.attributes.position.array,kept),0)
 b.g.dispose()
}
{ // A place with something in every direction.
 const look={rays:raysOf(),room:new Float32Array(4*48*24),sky:new Float32Array(4*48*24)}
 for(let i=0;i<48*24;i++){const u=i%48,v=i/48|0;look.room.set([.3+.2*Math.sin(u*.4),.3,.2+.01*v,v<14?1:v<17?.5+.4*Math.sin(u):0],4*i);look.sky.set([.4,.6+.02*u,1.2,1],4*i)}
 const own=lightAround(e,look),half=new T.Vector3(50,40,64),eye=new T.Vector3(0,1.6,0),p=new T.Vector3(),A=Array.from({length:9},()=>new T.Vector3()),B=A.map(()=>new T.Vector3()),times:number[][]=[[],[]];let far=0
 for(let i=0;i<400;i++){
  p.set(45*Math.sin(i*.7),1+.5*Math.sin(i),60*Math.cos(i*.31))
  timed(times[0],()=>harmonics(look,half,eye,p,A));timed(times[1],()=>own.read(half,eye,p,B))
  far=Math.max(far,...A.map((v,k)=>v.distanceTo(B[k])))
 }
 console.log('light: harmonics at most',far.toExponential(1),'apart, of',A[0].length().toFixed(2));cost('light around the rider',times);assert.ok(far<5e-3)
}
{ // A fence somewhere in the ring whose four wings rock, with its strip of flowers in the mesh of the whole border.
 const times:number[][]=[[],[]],leaning=[0,0,0,0],rails={wing:(_:number,k:number)=>leaning[k]} as unknown as Rails
 const [a,b]=both(()=>{
  const sc=new T.Scene(),local=new T.Group(),border=new T.Group(),paint=new T.MeshStandardMaterial();sc.add(local,border);border.name='Flower border';local.position.set(17,0,-31);local.rotation.y=2.3
  const wood=new T.BoxGeometry(.5,1.6,.6,12,20,8)
  const wings=[[-2.1,0],[2.1,0],[-2.1,1.2],[2.1,1.2]].map(([x,z],k)=>{const q=new T.Mesh(wood,paint);q.position.set(x,.8,-z);q.rotation.y=.3*k;local.add(q);return q})
  const strip=new T.Mesh(new T.PlaneGeometry(3,1.4,60,70).translate(17,.7,-31),paint);strip.userData.wings=true;border.add(strip)
  local.userData.spans=[{which:0,from:100,count:1500},{which:3,from:2000,count:1700}]
  return {go:[rocking(local,0,3.6,1.2,1.6),rockWings(local,0,3.6,1.2)!],all:[...wings,strip]}
 })
 const corners=(q:T.Mesh)=>q.geometry.getAttribute('position').array as Float32Array,built=a.all.map(q=>corners(q).slice());let far=0,moved=0
 for(let tick=0;tick<300;tick++){
  leaning.forEach((_,k)=>{leaning[k]=tick===299||k===2?0:.09*Math.sin(tick*.13+k)*Math.exp(-tick/120)})
  ;[a,b].forEach((q,i)=>{setEngine(i?e:undefined);timed(times[i],()=>q.go.forEach(f=>f(rails,tick)))});setEngine(undefined)
  a.all.forEach((q,k)=>{far=Math.max(far,apart(corners(q),corners(b.all[k])));moved=Math.max(moved,apart(corners(q),built[k]))})
  assert.equal(apart(corners(b.all[2]),built[2]),0,'the wing that was not hit')
 }
 for(const q of [a,b])q.all.forEach((m,k)=>assert.equal(apart(corners(m),built[k]),0,'back where it was built'))
 console.log('wings: corners at most',far.toExponential(1),'m apart, the farthest moved',moved.toFixed(3),'m. The first blow',times.map(t=>t[0].toFixed(2)).join(' and '),'ms');cost('a fence that rocks',times)
 assert.ok(moved>.1);assert.ok(far<2e-5)
}
