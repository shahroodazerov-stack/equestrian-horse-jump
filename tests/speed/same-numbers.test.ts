// Faster ways to the same numbers: every bit has to be that of three.js.
import assert from 'node:assert/strict'
import * as T from 'three'
import {reshade} from '../../web/view/normals'
import {shadeQuads} from '../../web/hand-flags'
import {once} from '../../content/distances'
let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647
const same=(a:ArrayLike<number>,b:ArrayLike<number>,what:string)=>{assert.equal(a.length,b.length);for(let i=0;i<a.length;i++)if(!Object.is(a[i],b[i])&&!(a[i]===0&&b[i]===0))assert.fail(what+' differs at '+i+': '+a[i]+' and '+b[i])}
const g=new T.PlaneGeometry(6,2,21,7),h=g.clone()
for(let n=0;n<20;n++){
 const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,(r()-.5)*(n%3?.2:0))
 h.attributes.position.array.set(p.array);g.computeVertexNormals();reshade(h);same(h.attributes.normal.array,g.attributes.normal.array,'A cloth')
}
// Four corners each, two triangles that share an edge.
const quads=300,at=Float32Array.from({length:quads*12},()=>(r()-.5)*40),ours=new Float32Array(at.length),index:number[]=[]
at.fill(1,0,12) // One without any size.
for(let k=0;k<quads*4;k+=4)index.push(k,k+1,k+2,k+1,k+3,k+2)
const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(at,3));q.setIndex(index);q.computeVertexNormals();shadeQuads(at,ours)
same(ours,q.attributes.normal.array,'A flag')
console.log('same numbers: ok')

// Where the way passes: measured without a square root, but as if with one.
{
 const plain=(route:[number,number][],[x,y]:[number,number])=>{let near=false,n=0;for(const q of route){const here=Math.hypot(q[0]-x,q[1]-y)<6.05;if(here&&!near)n++;near=here}return n===1}
 let s=7;const r=()=>(s=s*48271%2147483647)/2147483647
 for(let i=0;i<4000;i++){
  const x=60*r()-30,y=60*r()-30,route=Array.from({length:12},()=>{const a=7*r(),d=6.05+(r()-.5)*[1e-14,1e-6,4,40][i%4];return [x+d*Math.cos(a),y+d*Math.sin(a)] as [number,number]})
  assert.equal(once(route,[x,y]),plain(route,[x,y]))
 }
}
