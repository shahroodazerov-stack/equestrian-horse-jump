// The compiled animation (engine/anim) draws the horse and the rider as the script does, corner by corner, in every
// gait, over fences, near and far, on the full and on the light picture. SPEED=1 also says how long each takes.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {follow} from '../../web/horse/life'
import {pair} from '../../web/pair'
import {Engine,setEngine} from '../../web/engine/engine'
import {setWorld} from '../../web/physics/module'
import {ridden} from '../../tools/shoot/scripted'
import {byWeight} from '../../web/people/ride-skirts'
byWeight.loose=false
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));const anim=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
const model=await mare(false),camera=new T.PerspectiveCamera(45,16/9)
type Pair=ReturnType<typeof pair>
// How far apart the two may be, in the unit of each array: metres for places, 1 for directions.
const room:Record<string,number>={position:1.2e-4,normal:.012,flow:.012,core:1.2e-4,face:1.2e-4,uv:2e-4,color:1e-3,curves:.012}
const moving=(a:Pair)=>{const list=new Map<string,ArrayLike<number>&{length:number}>();a.root.traverse(o=>{const g=(o as T.Mesh).geometry;if(!g)return;for(const [n,q] of Object.entries(g.attributes))if((q as T.BufferAttribute).usage===T.DynamicDrawUsage)list.set(o.name+'/'+o.id%1e9+'/'+n,(q as T.BufferAttribute).array);if(o.userData.curves)list.set(o.name+'/'+o.id+'/curves',o.userData.curves)});return [...list]}
// The hair hangs on ropes, and those are pendulums: the last place of a number that is rounded differently grows until the air has
// stilled it again. So near by it is asked how far apart the two tails are in the middle, and at the worst place of a whole round.
// The engine has the corners of the short list alone, and its directions are whole numbers.
type Row=ArrayLike<number>&{length:number}
const hair=new Map<string,{sum:number,n:number,most:number}>()
function tails(what:string,x:Row,y:Row,when:string){
 const curves=what==='curves',size=curves?4:3,joints=curves?0:x.length===9*264*22?22:14,js=Array.from({length:joints},(_,j)=>j).filter(j=>j%2===0||j===joints-1),corners=curves?[]:Array.from({length:x.length/9/joints},(_,i)=>js.flatMap(j=>[3*(i*joints+j),3*(i*joints+j)+2])).flat()
 const count=curves?x.length/4:corners.length,step=y.length/count,unit=y instanceof Int16Array?32767:1,wide=curves?2*(x.length===8*264*22?22:14):0
 for(let k=0;k<count;k++){
  const a=size*(curves?k:corners[k]),b=step*k,d=Math.hypot(x[a]-y[b]/unit,x[a+1]-y[b+1]/unit,x[a+2]-y[b+2]/unit),place=curves?k%wide<wide/2:what==='position',key=(place?'places ':'ways ')+when
  const h=hair.get(key)??{sum:0,n:0,most:0};h.sum+=d;h.n++;if(!(d<=h.most))h.most=d;hair.set(key,h)
 }
 checked+=count*3
}
let checked=0;const worst=new Map<string,number>()
for(const [light,far] of [[false,6],[false,60],[true,6]] as const){
 const run=ridden({rider:'good',seed:1,site:5,tall:150,most:1500,version:33})
 setEngine(undefined);const a=pair(model,0,run.course.mode,light,run.course);setEngine(anim);const b=pair(model,0,run.course.mode,light,run.course)
 const spent=[0,0]
 // The first picture is worked out before anybody has looked, with every corner of the tail.
 for(let t=1;t<=run.rec.ticks;t+=2){
  run.seek(t)
  for(const [k,p] of [a,b].entries()){
   p.root.traverse(o=>{if(o.name==='Tail'&&t>1){camera.position.setFromMatrixPosition(o.matrixWorld).x+=far;camera.updateMatrixWorld();o.onBeforeRender(undefined as never,undefined as never,camera,undefined as never,undefined as never,undefined as never)}})
   const s=run.s;follow(p.way,{events:run.rec.events,c:run.course,version:33,steps:run.rec.steps},s);const from=performance.now()
   p.pose(s,s[0]/120,0,run.sinceTouchdown(run.s),false,run.prepared,run.leanAt(),run.lookAt(),33,run.shoesAt());spent[k]+=performance.now()-from;p.root.updateMatrixWorld(true)
  }
  if(t%20!==1&&!process.env.EVERY)continue
  const A=moving(a),B=moving(b);assert.equal(A.length,B.length)
  A.forEach(([name,x],i)=>{
   const y=B[i][1],[of,,what]=name.split('/')
   if(of.startsWith('Tail')){tails(what,x,y,(light?'light ':'')+far+' m');return}
   assert.equal(x.length,y.length,name);const bytes=x instanceof Int8Array,limit=(bytes?127:1)*room[what];assert(limit,what);let most=0
   for(let k=0;k<x.length;k++){const d=Math.abs(x[k]-y[k]);if(!(d<=most))most=d}
   const key=`${of} ${what} ${light?'light':''} ${far}`;worst.set(key,Math.max(worst.get(key)??0,most));checked+=x.length
  })
 }
 if(process.env.SPEED)console.log(`${light?'light':'full'}, ${far} m: script ${(spent[0]/run.rec.ticks*2).toFixed(2)} ms, engine ${(spent[1]/run.rec.ticks*2).toFixed(2)} ms a picture`)
}
if(process.env.SPEED)for(const [k,v] of worst)if(v)console.log(k,v)
for(const [k,v] of worst)assert(v<=room[k.split(' ').at(-3)!]*(/Suit|Coat/i.test(k)&&/normal/.test(k)?127:1),`${k}: ${v} apart`)
for(const [k,{sum,n,most}] of hair){const ropes=k.endsWith(' 6 m')&&!k.includes('light'),place=k.startsWith('places');if(process.env.SPEED)console.log('Tail',k,'middle',sum/n,'worst',most);assert(sum/n<(ropes?place?.002:.02:place?1e-5:2e-4)&&most<(ropes?place?.06:1.5:place?1e-4:.012),`Tail, ${k}: ${sum/n} apart in the middle, ${most} at most`)}
console.log(`OK ${checked} numbers of horse and rider are the same from the engine and from the script`)
