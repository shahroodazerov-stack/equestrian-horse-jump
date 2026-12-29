// A mane leaves the crest and falls, whether he carries his neck, lies with it level or grazes. With the neck level one lock in twenty once stood
// up in a loop of 11 cm: it was held against the skin on the other side of the crest.
//   npx tsx tests/horse/mane-level.test.ts
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {pair} from '../../web/pair'
import {schooling} from '../../content/courses'
import {maneStrands} from '../../web/horse/mane-strands'
import {Engine,setEngine} from '../../web/engine/engine'
const engine=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))),dye=new T.Color(.1,.1,.1),dyes={at:():[T.Color,T.Color]=>[dye,dye]}
const {horse}=pair(await mare(false),2,0,false,schooling),neck=horse.skeleton.bones.filter(b=>/^(Neck|Nape|Poll|LEar|REar)$/.test(b.name)),rest=neck.map(b=>b.matrix.clone())
const nod=(by:number)=>neck.forEach((b,i)=>b.matrix.copy(rest[i]).premultiply(new T.Matrix4().makeTranslation(.575,1.46,0).multiply(new T.Matrix4().makeRotationZ(by)).multiply(new T.Matrix4().makeTranslation(-.575,-1.46,0))))
for(const strong of [false,true])for(const style of ['pulled','long'] as const){
 setEngine(strong?engine:undefined);const root=new T.Group(),mane=new T.Group();root.add(mane)
 const m=maneStrands(mane,horse,style,true,dyes),{n,crest}=m.rest,said:string[]=[];if(m.strong)m.strong.free=false
 for(const by of [.1,0,-.3,-.6,-.9,-1.2]){
  nod(by);for(let i=0;i<(strong?90:1);i++)m.set(100-50*by+i/60,0,0)
  const p=m.points;let most=0
  for(let i=0;i<crest;i++)for(let j=1,r=3*i*(n+1)+1;j<=n;j++)most=Math.max(most,p[r+3*j]-p[r])
  said.push((100*most).toFixed(1));assert.ok(most<(by<-.7?.042:.022),`${style}, ${strong?'engine':'script'}, neck ${by}: a lock stands ${(100*most).toFixed(1)} cm over the crest`)
 }
 console.log(`${style} mane, ${strong?'engine':'script'}: the highest lock over the crest, from the raised neck to grazing: ${said.join(', ')} cm`)
}
process.exit()
