// The packed game carries smaller models. What comes out of them is the same to the bit.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer'
import '../../web/view/unpack'
// @ts-expect-error a tool without types
import {lighter} from '../../tools/speed/models.mjs'
Object.assign(globalThis,{self:globalThis})
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready])
const open=async(b:Buffer)=>{const g=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length) as ArrayBuffer,''),out:[string,ArrayLike<number>][]=[]
 g.scene.traverse(o=>{if(o instanceof T.Mesh){for(const [k,a] of Object.entries({...o.geometry.attributes,index:o.geometry.index}))if(a){const q=a as T.BufferAttribute;out.push([o.name+' '+k+' '+q.itemSize+q.normalized,Array.from({length:q.count*q.itemSize},(_,i)=>q.getComponent(i/q.itemSize|0,i%q.itemSize))])}
  for(const [k,l] of Object.entries(o.geometry.morphAttributes))l!.forEach((a,i)=>out.push([o.name+k+i,a.array]))}})
 for(let i=0;i<(g.parser.json.accessors as unknown[]).length;i++)out.push(['list '+i,((await g.parser.getDependency('accessor',i)) as T.BufferAttribute).array])
 return out.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)}
for(const f of ['horse/hair','horse/body-lite','stable/cat','flora/park']){
 const was=readFileSync('public/'+f+'.glb'),now=lighter(was) as Buffer
 assert.ok(f==='flora/park'?now===was:now.length<.9*was.length,f);assert.equal(lighter(now),now,'Twice is once')
 const a=await open(was),b=await open(now);assert.ok(a.length>3);assert.equal(a.length,b.length)
 a.forEach(([k,v],i)=>{assert.equal(k,b[i][0]);assert.equal(v.length,b[i][1].length);for(let n=0;n<v.length;n++)if(v[n]!==b[i][1][n])assert.fail(f+' '+k+' differs at '+n)})
}
console.log('models: ok')
