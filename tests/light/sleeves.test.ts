// From the saddle an arm never ends in the picture. The sleeves are made for that lens and are open above the
// elbow; at a landing, at a pat on the neck and with reduced motion one looked into two empty tubes there.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {coursesAt,visit,stops} from '../../content/circuit'
import {raised} from '../../content/classes'
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {setWorld} from '../../web/physics/module'
import {Rider,skills} from '../../tools/riding/players'
import {cameraman,type Take} from '../../web/view/cameras'
// What the horse feels goes into the pose here, and it asks the page for the game.
;(document as any).getElementById??=()=>null
await import('../../web/horse/feature')
const {pair}=await import('../../web/pair')
const version=newest(0),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),horse=await mare(true),every=3
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
for(const [site,tall,track,who,seed,comfort] of [[5,145,1,'good',5,false],[5,145,0,'near',7,true],[3,145,0,'beginner',4,false]] as const){
 const c=visit(raised(coursesAt(site)[track],tall),site,0,stops[site].sand,false,false),skill=skills[who]
 const run=new Run(wasm,c,0,packAssists(skill.help),0,3,undefined,{version,mount:{...neutral,power:90,scope:90,care:85}}),man=new Rider(c,skill,seed)
 const actor=pair(horse,0,0,true,c),eye=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(eye,()=>({blur:1,shake:.6,speed:1,depth:1,side:0})),p=new T.Vector3(),q=new T.Vector3()
 ;(actor as any).way.ride=run.rec;actor.root.userData.eyes=comfort?2:1
 // The last ring of the cloth, and how far the shader carries it on from there (`on` in web/costume/sleeve.ts).
 const tubes:T.Mesh[]=[];actor.root.traverse(o=>{if(o.name==='Saddle sleeve')tubes.push(o as T.Mesh)});assert.equal(tubes.length,2)
 const {position,reaching}=tubes[0].geometry.attributes,x=Array.from({length:position.count},(_,i)=>position.getX(i)),end=Math.max(...x)-.004,ring=x.flatMap((v,i)=>v>end?[i]:[]);assert(ring.length>8)
 let open=0,back=0,first=0
 while(!run.finished&&run.s[0]<120*c.limit*1.8){
  run.step(man.ride(run.s));const s=run.s;if(s[0]%every)continue
  const touchdown=run.sinceTouchdown(),turn=run.leanAt(),look=run.lookAt()
  actor.pose(s,s[0]/120,0,touchdown,false,run.prepared,turn,look,version,run.shoesAt(s))
  actor.root.position.set(s[1],s[33],-s[2]);actor.root.rotation.y=Math.PI/2-s[3];actor.root.updateMatrixWorld(true)
  const {pos,target,fov,lens,near,armless}=crew.frame(c,actor,{s,dt:every/120,time:s[0]/120,cam:2,comfort,dist:6.1,fov:47,bottomInset:0,touchdown,hindLens:false,turn,look,rails:run.rails} as Take)
  const e=eye.clone();e.position.copy(pos);e.lookAt(target);e.rotateZ(lens.roll);e.fov=fov;e.updateProjectionMatrix();e.updateMatrixWorld();back=Math.max(back,-actor.root.worldToLocal(p.copy(pos)).x)
  if(!armless&&tubes.some(m=>ring.some(i=>{
   q.fromBufferAttribute(position,i).lerp(p.fromBufferAttribute(reaching,i),.5).add(m.userData.on).applyMatrix4(m.matrix).applyMatrix4(actor.root.matrixWorld).applyMatrix4(e.matrixWorldInverse)
   if(-q.z<near)return false;q.applyMatrix4(e.projectionMatrix);return Math.abs(q.x)<1&&Math.abs(q.y)<1
  }))){open++;first||=s[0]}
 }
 console.log(`${stops[site].key??site} ${tall} ${who}${comfort?' with reduced motion':''}: ${run.s[0]} ticks, an open sleeve in ${open} pictures${first?', first at '+first:''}, the lens at most ${back.toFixed(2)} m behind the middle of the horse`)
 assert.equal(open,0,'a sleeve ends in the picture at '+first);assert(back<.5,'the lens goes back behind his arms')
}
console.log('sleeves: ok')
