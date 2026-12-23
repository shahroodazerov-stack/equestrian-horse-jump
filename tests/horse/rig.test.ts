// docs/horse-rig.md, web/horse/rig-points.ts and the skeleton that ships must
// say the same. Riders and the yard build on these names and figures.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {rigPoints,pointAt,ironHeight,type PointName} from '../../web/horse/rig-points'
import {landmarks,neckRoot,poll} from '../../web/anatomy'
import {fit} from '../../web/fit'
const {pair}=await import('../../web/pair')

const model=await mare(false),horse=model.getObjectByName('Thalia') as T.SkinnedMesh,joints=horse.skeleton.bones.map(b=>b.name)
const rows=(title:string)=>readFileSync('docs/horse-rig.md','utf8').split('\n## ').find(p=>p.startsWith(title))!.split('\n').filter(l=>/^\| [A-Za-z]/.test(l)).slice(1).map(l=>l.split('|').slice(1,-1).map(c=>c.trim()))
const num=(s:string)=>Number(s.replace('−','-').replace('∓',''))

// Every joint is listed once, and nothing else.
const listed=rows('The 48 joints').flatMap(r=>r[0].split(', ').map(name=>({name,at:r[2].split(', ').map(num),mirrored:r[2].includes('∓')})))
assert.equal(joints.length,48)
assert.deepEqual(listed.map(j=>j.name).sort(),[...joints].sort())
for(const b of horse.skeleton.bones)assert(b.matrix.equals(new T.Matrix4()),'A joint does not rest at identity')
const centre=(name:string)=>listed.find(j=>j.name===name)!.at
for(const [i,leg] of ['LH','LF'].entries()){
 const p=landmarks(i),names=i?['Upper','Lower','Cannon','Foot']:['Upper','Lower','Cannon','Foot']
 names.forEach((n,k)=>[0,1,2].forEach(a=>assert(Math.abs(centre(leg+n)[a]-Math.abs(p[k].getComponent(a))*(a||i?1:-1))<1e-9,leg+n)))
}
assert.deepEqual(centre('Neck'),neckRoot.toArray());assert.deepEqual(centre('Poll'),poll.toArray())
assert.deepEqual(centre('Jaw'),fit.jaw)

// The table of points and the module.
const table=rows('The fixed points').flatMap(r=>{
 const names=r[0].split(', '),on=r[1].split(', ')
 return names.map((name,i)=>({name,joint:on[i]??on[0],at:[num(r[2]),num(r[3]),(r[4].includes('∓')&&!i?-1:1)*num(r[4])]}))
})
const points=rigPoints()
assert.deepEqual(table.map(p=>p.name).sort(),Object.keys(points).sort())
for(const {name,joint,at} of table){
 const p=points[name as PointName]
 assert.equal(p.joint,joint,name);assert.deepEqual(at.map(v=>v||0),[...p.at],name);assert(joints.includes(joint))
}
// What lies on the skin really lies there.
const {position}=horse.geometry.attributes,v=new T.Vector3(),w=new T.Vector3()
for(const name of ['withers','back','croup','dock','girth','crest','poll','forehead','nose','chin','nostrilL','nostrilR','foreHoofL','hindHoofR'] as const){
 let near=1;v.set(...points[name].at)
 for(let i=0;i<position.count;i++)near=Math.min(near,w.fromBufferAttribute(position,i).distanceTo(v))
 // The iron shoe lifts the sole off the ground.
 assert(near<(name.includes('Hoof')?.025:.018),name+' '+near)
}
// In a pose the points travel with the horse, and the ride uses these very points.
const actor=pair(await mare(true),0,0,true),s=new Float32Array(128)
const stand=()=>{s.fill(0);s[19]=-1;s[8]=s[11]=1;for(let i=0;i<4;i++){s[48+4*i]=i%2?.699:-.71;s[50+4*i]=i<2?-.167:.167}}
stand();s[1]=12;s[2]=-7;s[3]=.6;actor.pose(s,0)
const bones=actor.horse.skeleton,a=pointAt(bones,'gripL'),b=pointAt(bones,'gripR'),nose=pointAt(bones,'nose'),dock=pointAt(bones,'dock')
assert(a.distanceTo(b)>.18&&a.distanceTo(b)<.19)
const ahead=nose.clone().sub(dock).setY(0).normalize()
assert(Math.abs(Math.atan2(ahead.x,-ahead.z)-.6)<.05,'heading')
assert(Math.hypot(pointAt(bones,'back').x-12,pointAt(bones,'back').z-7)<.1)
for(const [i,name] of (['stirrupBarL','stirrupBarR'] as const).entries()){
 // The strap hangs from the bar inside the saddle and passes here on its way down.
 actor.root.updateMatrixWorld(true)
 const {at}=actor.limbs[i].leather,here=pointAt(bones,name),line=new T.Line3(),q=new T.Vector3()
 const near=Math.min(...at.slice(1).map((end,k)=>{line.set(at[k],end);line.closestPointToPoint(actor.root.worldToLocal(here.clone()),true,q);return q.distanceTo(actor.root.worldToLocal(here.clone()))}))
 assert(near<.012,name+' '+near)
}
const {thigh,shin,hip}=actor.person.fit
assert(Math.abs(ironHeight(thigh+shin,hip,0)-points.ironL.at[1])<.002)
console.log('The rig agrees with its page:',joints.length,'joints,',table.length,'points')
