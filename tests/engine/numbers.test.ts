// The lines of three.js that tools/three/numbers.ts replaces are all there, they reckon the same, and a matrix stays a list of
// numbers side by side when the same code has met lists of other things.
import assert from 'node:assert/strict'
import {copyFileSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {setFlagsFromString} from 'node:v8'
import * as own from 'three'
import {broken} from '../../tools/three/numbers'
const from='node_modules/three/build/',text=readFileSync(from+'three.core.js','utf8'),out=broken(text)
assert.throws(()=>broken(out),/three\.js has changed/,'a second time it is another text')
setFlagsFromString('--allow-natives-syntax')
const even=new Function('e','return %HasDoubleElements(e)') as (e:number[])=>boolean
const at=mkdtempSync(join(tmpdir(),'three-'))
try{
 writeFileSync(join(at,'package.json'),'{"type":"module"}');writeFileSync(join(at,'three.core.js'),out);copyFileSync(from+'three.module.js',join(at,'three.module.js'))
 const mine=await import(pathToFileURL(join(at,'three.module.js')).href) as typeof own
 assert.deepEqual(Object.keys(mine).sort(),Object.keys(own).sort())
 const mixed=[.5,'x',2,3] as unknown as number[],told=[mine,own].map(T=>{
  const q=new T.Quaternion(.1,.3,-.2,.9).normalize(),m=new T.Matrix4().compose(new T.Vector3(1.5,-2,.25),q,new T.Vector3(1,2,.5)),n=new T.Matrix3().setFromMatrix4(m),v=new T.Vector3(),said:number[]=[...new T.Matrix4().elements,...new T.Matrix3().elements]
  let worst=0
  for(let i=0;i<30000;i++){
   v.fromArray(mixed,i%2*2);const c=m.clone();v.setFromMatrixColumn(c,i%4);if(i<4)said.push(...v.toArray(),...c.elements)
   const d=n.clone();v.setFromMatrix3Column(d,i%3);if(i<3)said.push(...v.toArray(),...d.elements);if(!even(c.elements)||!even(d.elements)||!even(m.elements))worst++
  }
  return {said,worst}
 })
 assert.deepEqual(told[0].said,told[1].said);assert.equal(told[0].worst,0)
 console.log(`Matrices that fell apart: ${told[0].worst} of 30,000, in three.js as published ${told[1].worst}`)
}finally{rmSync(at,{recursive:true})}
