// What stands in a place, as a list of finger prints: one line for each mesh with its
// name, where it lies and a hash of every number in it, and one for each painted canvas
// with a hash of all strokes. Two lists of the same place are equal when nothing moved.
//   npx tsx tools/arena/print.ts 1 7 23 > before.txt      (rows of content/circuit.ts, "low" for Performance only)
import * as T from 'three'
import {backlot} from '../../tests/rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {loadSkies} from '../../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const buf=new Float64Array(1),bits=new Uint32Array(buf.buffer)
const mix=(h:number,n:number)=>Math.imul(h^n,16777619)>>>0
const num=(h:number,v:number)=>{buf[0]=v+0||0;return mix(mix(h,bits[0]),bits[1])}
const list=(h:number,a:ArrayLike<number>)=>{for(let i=0;i<a.length;i++)h=num(h,a[i]);return h}
const word=(h:number,s:string)=>{for(let i=0;i<s.length;i++)h=mix(h,s.charCodeAt(i));return h}
const any=(h:number,v:unknown):number=>typeof v==='number'?num(h,v):typeof v==='string'?word(h,v):typeof v==='boolean'?mix(h,+v):v&&typeof v==='object'&&'data' in v&&'width' in v?list(h,(v as ImageData).data):0x9e37^h
// Every stroke on every canvas is written down instead of drawn.
let sheets:{h:number,n:number}[]=[]
const plain=document.createElement.bind(document)
const pen=()=>{
 const own={h:2166136261,n:0};sheets.push(own)
 const inner=(plain('canvas') as HTMLCanvasElement).getContext('2d') as unknown as Record<string,unknown>,set:Record<string,unknown>={}
 const ctx:object=new Proxy({},{
  get(_,k){
   if(typeof k!=='string')return undefined
   if(k in set)return set[k]
   const v=inner[k];if(k==='canvas')return element
   return typeof v==='function'?(...a:unknown[])=>{own.h=a.reduce<number>(any,word(own.h,k));own.n++;const out=(v as (...a:unknown[])=>unknown)(...a);return out&&typeof out==='object'&&'addColorStop' in out?{addColorStop:(...q:unknown[])=>{own.h=q.reduce<number>(any,own.h)}}:out}:v
  },
  set(_,k,v){set[k as string]=v;own.h=any(word(own.h,k as string),v);return true}
 })
 const element={width:300,height:150,style:{},dataset:{},getContext:()=>ctx}
 return element
}
Object.assign(document,{createElement:(name:string)=>name==='canvas'?pen():plain(name)})
const {venue}=await import('../../web/venue')
const only=process.argv.includes('low'),rich=process.argv.includes('rich')
for(const site of process.argv.slice(2).map(Number).filter(n=>n>=0))for(const low of only?[true]:rich?[false]:[true,false]){
 sheets=[];const sc=new T.Scene(),lines:string[]=[]
 venue(sc,visit(coursesAt(site)[3],site,0,stops[site].sand),low,!low)
 sc.updateMatrixWorld(true)
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh||o instanceof T.Line||o instanceof T.Points||o instanceof T.Light))return
  let h=list(2166136261,o.matrixWorld.elements),n=0
  const g=(o as T.Mesh).geometry as T.BufferGeometry|undefined
  if(g){for(const [k,a] of Object.entries(g.attributes))h=list(word(h,k),(a as T.BufferAttribute).array);if(g.index)h=list(h,g.index.array);n=g.attributes.position?.count??0}
  if(o instanceof T.InstancedMesh){h=list(h,o.instanceMatrix.array);if(o.instanceColor)h=list(h,o.instanceColor.array);n*=o.count}
  for(const m of [(o as T.Mesh).material].flat() as T.MeshStandardMaterial[])if(m)for(const k of ['map','alphaMap','bumpMap','emissiveMap','lightMap'] as const){const d=(m[k] as T.DataTexture|undefined)?.image?.data as ArrayLike<number>|undefined;if(d)h=list(word(h,k),d)}
  let up:T.Object3D|null=o,name='';while(up&&!name){name=up.name;up=up.parent}
  const p=o.getWorldPosition(new T.Vector3());lines.push(`${site} ${low?'low ':'rich'} ${(o.name||'('+name+')').padEnd(28)} ${p.toArray().map(v=>(v+0).toFixed(3)).join(' ')} ${n} ${h.toString(16)}`)
 })
 console.log(lines.join('\n'))
 for(const [i,s] of sheets.entries())console.log(`${site} ${low?'low ':'rich'} sheet ${i} ${s.n} ${s.h.toString(16)}`)
 console.log(`${site} ${low?'low ':'rich'} things ${word(0,JSON.stringify(sc.userData.ringThings??0)).toString(16)}`)
}
