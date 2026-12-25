// The head from ahead: wide over the eyes, narrow under the crest. Skin, coat and bridle know
// the same numbers, or the paint slips and the noseband sinks in.
import '../rig-canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {drawnIn,narrow,narrowed,narrowPars} from '../../web/horse/head-form'
import {fit} from '../../web/fit'
import {pair} from '../../web/pair'
import {schooling} from '../../content/courses'
import {mare} from '../rig-canvas'

// The tool, the page and the shader say one and the same function.
const numbers=(s:string)=>[...new Set([...s.matchAll(/(?<![\w.])\d*\.\d+|(?<![\w.])\d+\.?/g)].map(m=>+m[0]))].filter(v=>v&&v!==1).sort((a,b)=>a-b)
const cut=(s:string,a:string,b:string)=>{const i=s.indexOf(a);assert.ok(i>=0,a);return s.slice(i,s.indexOf(b,i))}
const py=readFileSync('tools/assets/horse/head.py','utf8'),ts=readFileSync('web/horse/head-form.ts','utf8')
const tool=numbers(cut(py,'return (x-1.16)','\n')+cut(py,'t,k=frame(x,y);on=','return 1-on')),page=numbers(cut(ts,'const on=S(','\n}'))
assert.deepEqual(page,tool);assert.deepEqual(numbers(cut(narrowPars,'float on','}')),tool)

// Eyes, ears, forehead and neck stay where they were.
for(const [x,y] of [fit.eye,fit.ear,fit.jaw,[1.30,1.955],[.8,1.7],[0,1.2]])assert.ok(Math.abs(narrow(x,y)-1)<.03,`${x} ${y} ${narrow(x,y)}`)
// Between the crest and the nostrils it may not fall in: there he looked melted. The sides run straight down (slice 17).
assert.ok(narrow(1.29,1.70)>1&&narrow(1.32,1.66)>.95&&narrow(1.38,1.58)<.92&&narrow(fit.bit[0],fit.bit[1])<.95);assert.ok(narrowed(fit.bit)[2]>fit.bit[2]&&narrowed(fit.bit)[0]===fit.bit[0])
const model=await mare(false),skin=(model.getObjectByName('Thalia') as T.SkinnedMesh).geometry.attributes.position
const wide=(x:number,y:number,r=.02)=>{let z=0;for(let i=0;i<skin.count;i++)if(Math.hypot(skin.getX(i)-x,skin.getY(i)-y)<r)z=Math.max(z,Math.abs(skin.getZ(i)));return z}
const eyes=wide(fit.eye[0],fit.eye[1]),cheek=wide(1.33,1.65,.03),lips=wide(1.33,1.52,.03),muzzle=wide(1.41,1.50,.03)
assert.ok(cheek<.66*eyes,`from ahead the lower face is ${(100*cheek/eyes).toFixed()} % as wide as the eyes`);assert.ok(Math.max(lips,muzzle)<.62*eyes&&muzzle>.40*eyes)

// The bridle goes in with the face and lies on it, on neither side in it. What does not reach the face is left alone.
const box=new T.BoxGeometry(.1,.1,.1);assert.equal(drawnIn(box),box)
const {root,horse}=pair(model,0,0,false,schooling),p=horse.geometry.attributes.position,face:T.Vector3[]=[]
assert.ok(horse.geometry.attributes.rest,'the first horse has the head of living horses')
for(let i=0;i<p.count;i++)if(p.getX(i)>1.12&&p.getY(i)>1.38&&p.getY(i)<1.95)face.push(new T.Vector3().fromBufferAttribute(p,i))
let sunk=0,all=0
root.traverse(o=>{
 const m=o as T.SkinnedMesh;if(!m.isSkinnedMesh||m===horse||!/leather/i.test(m.geometry.userData.part??''))return
 const q=m.geometry.attributes.position,v=new T.Vector3()
 for(let i=0;i<q.count;i+=7){
  v.fromBufferAttribute(q,i);if(v.x<1.24||v.y>1.74||v.y<1.53||Math.abs(v.z)<.04)continue
  let near=9,at=face[0];for(const f of face){const d=(f.x-v.x)**2+(f.y-v.y)**2;if(f.z*v.z>0&&Math.abs(f.z-v.z)<.03&&d<near){near=d;at=f}}
  if(near<1e-4){all++;if(Math.abs(at.z)-Math.abs(v.z)>.006)sunk++}
 }})
assert.ok(!all||sunk<=.05*all,`${sunk} of ${all} points of the bridle lie in the cheek`)
console.log('The head tapers, and the bridle with it.',{eyes:+eyes.toFixed(3),cheek:+cheek.toFixed(3),lips:+lips.toFixed(3),muzzle:+muzzle.toFixed(3),bridle:all})
