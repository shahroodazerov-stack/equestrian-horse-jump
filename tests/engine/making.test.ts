// What the engine works out while a place loads against the older ways in script: the same light, to what the eye and a byte can tell.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import * as T from 'three'
import {setEngine,Engine} from '../../web/engine/engine'
import {galleryBounce} from '../../web/gallery-bounce'
import {galleryShade} from '../../web/gallery-shade'
import {airlight} from '../../web/airlight'
import {fenceDepth,fenceFeet} from '../../web/fence-depth'
import {openness} from '../../web/people/crowd-light'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
let ms:string[]=[]
// Both ways, and how long each took.
function both<X>(what:string,make:()=>X):[old:X,own:X]{
 const time=(on:boolean)=>{setEngine(on?e:undefined);const from=performance.now(),x=make();return [x,performance.now()-from] as const}
 try{const [a,x]=time(false),[b,y]=time(true);ms.push(`${what} ${x.toFixed(0)} to ${y.toFixed(0)} ms`);return [a,b]}finally{setEngine(undefined)}
}
const near=(a:ArrayLike<number>,b:ArrayLike<number>,least:number,share=0)=>{assert.equal(a.length,b.length);let off=0,most=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);most=Math.max(most,d);if(d>least)off++};assert.ok(off<=share*a.length,`${off} of ${a.length} differ, by up to ${most}`)}
// Rows of a stand with a roof on posts, round three sides of a ring.
function stand(){
 const root=new T.Group(),boxes:T.BufferGeometry[]=[]
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,turn=0)=>{const g=new T.BoxGeometry(w,h,d,6,1,6);g.rotateY(turn);g.translate(x,y,z);boxes.push(g)}
 for(const s of [-1,1])for(let i=0;i<9;i++)box(s*(50+i*1.1),.4+i*.5,0,1.1,.8+i,90)
 for(let i=0;i<9;i++)box(0,.4+i*.5,-(66+i*1.1),70,.8+i,1.1,.02);for(const s of [-1,1]){box(s*56,11,0,16,.3,94,.01);for(let k=-4;k<=4;k++)box(s*62,5.5,k*11,.3,11,.3)}
 for(const g of boxes){const n=g.attributes.position.count,c=new Float32Array(3*n);for(let i=0;i<n;i++)c.set([.8,.7+.1*Math.sin(i),.6],3*i);g.setAttribute('color',new T.BufferAttribute(c,3));root.add(new T.Mesh(g,new T.MeshStandardMaterial()))}
 return root
}
const sun=new T.Vector3(.5,.62,.31).normalize()
test('stands: shade, light of the walls, light for the rider, air',()=>{
 for(const low of [false,true]){
  const [a,b]=both('stands',()=>{
   const root=stand(),{cover,stats,map}=galleryShade([root],sun,false,false,low),shaded=root.children.flatMap(o=>[...(o as T.Mesh).geometry.attributes.color.array])
   const field=airlight({sun,soft:false,late:false,key:0xffffff,sky:0xaaccff},cover,[{kind:'oak',x:30,y:0,z:20,h:12,w:5} as never]).field.image.data as Uint8Array
   const back=galleryBounce([root],{site:0,sand:true,low,late:false,night:false,soft:false,sun,cover},(x,z)=>1-.5*cover(x,0,z))
   return {stats,shaded,map:map.image.data as Uint8Array,field,back,lit:root.children.flatMap(o=>[...(o as T.Mesh).geometry.attributes.color.array]),riding:back.indirect!.image.data as unknown as Uint8Array}
  })
  assert.deepEqual(a.stats,b.stats);near(a.map,b.map,0);near(a.shaded,b.shaded,1e-6);near(a.field,b.field,0);near(a.lit,b.lit,1e-6);near(a.riding,b.riding,0)
  for(const k of ['faces','occupied','vertices','probes'] as const)assert.equal(a.back[k],b.back[k],k)
 }
})
test('the sky over a head, with a roof, towards the ring and in the rain',()=>{
 const root=stand(),people=()=>Array.from({length:4000},(_,i)=>({x:(i%2?1:-1)*(50+i%9),y:.4+(i%9)*.5,z:(i%80)-40})) as never[]
 for(const [rain,sided] of [[false,false],[false,true],[true,false]] as const){
  const [a,b]=both('sky',()=>{const p=people(),o=openness(root,p,rain,false,sided);return {sky:p.map(q=>(q as {sky:number}).sky),solid:o.solid,probes:o.probes,over:p.map(q=>+o.over(q))}})
  near(a.sky,b.sky,1e-6,.002);assert.equal(a.solid,b.solid);assert.equal(a.probes,b.probes);assert.deepEqual(a.over,b.over)
 }
})
test('the feet of a fence',()=>{
 const [a,b]=both('fence',()=>{
  const g=new T.TorusKnotGeometry(1,.2,400,20);g.translate(0,1.3,0);g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.array.length).fill(.7),3));fenceDepth(g)
  return {c:g.attributes.color.array,feet:fenceFeet.get(g)!}
 })
 near(a.c,b.c,1e-6);near(a.feet,b.feet,1e-6)
})
test('all memory comes back',()=>{
 const now=()=>e.report().memory.find(([p])=>p==='stream')![1],work=()=>{setEngine(e);openness(stand(),[{x:50,y:1,z:0} as never],true);galleryShade([stand()],sun,false,false,true);setEngine(undefined)}
 work();const before=now();for(let i=0;i<5;i++)work();assert.equal(now(),before);console.log('   '+ms.join(', '))
})
