// The neck comes out of the withers in one line (web/horse/neck-root.ts), also when his head comes up at a landing.
// The crest of the same horse in the same pose, with the shares as they lie on the disk and as they are now.
import assert from 'node:assert/strict'
import {Matrix4,Vector3,type SkinnedMesh} from 'three'
import {mare} from '../rig-canvas'
import {Happens} from '../../content/ride-events'
import {ridden} from '../../tools/shoot/scripted'
import {follow} from '../../web/horse/life'
import {neckRoot} from '../../web/horse/neck-root'
import {pair} from '../../web/pair'
const run=ridden({rider:'near',seed:1,site:5,tall:150,most:3000}),lands=run.rec.events.filter(e=>e.type===Happens.Landing).map(e=>e.tick)
for(const low of [false,true]){
 const plain=(await mare(low)).getObjectByName('Thalia') as SkinnedMesh,first=plain.geometry.attributes,was={J:first.skinIndex.clone(),W:first.skinWeight.clone()},order=plain.skeleton.bones.map(b=>b.name)
 const actor=pair(await mare(low),0,run.course.mode,true,run.course),horse=actor.horse as SkinnedMesh,g=horse.geometry,p=g.attributes.position,bones=horse.skeleton.bones,W=g.attributes.skinWeight
 for(let i=0;i<p.count;i++)assert(Math.abs(W.getX(i)+W.getY(i)+W.getZ(i)+W.getW(i)-1)<1e-3)
 const kept=W.array.slice();neckRoot(horse);assert.deepEqual(W.array,kept,'done twice')
 // The crest on the middle line, from the front of the saddle cloth to the middle of the neck, a point every two centimetres.
 const line:number[]=[];for(let x=.38;x<.80;x+=.02){let best=-1;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<.012&&Math.abs(p.getZ(i))<.012&&(best<0||p.getY(i)>p.getY(best)))best=i;if(best>=0)line.push(best)}
 const sharpest=(at:(i:number)=>Vector3)=>{const q=line.map(at);let most=0;for(let k=2;k<q.length-2;k++){const a=q[k].clone().sub(q[k-2]).setZ(0),b=q[k+2].clone().sub(q[k]).setZ(0);most=Math.max(most,a.angleTo(b))}return most*180/Math.PI}
 let before=0,now=0
 for(const land of lands)for(let t=land-6;t<land+40;t+=4){
  run.seek(t);const s=run.s.slice();follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps} as never,s)
  actor.pose(s,s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());actor.root.updateMatrixWorld(true)
  const all=order.map(n=>{const k=bones.findIndex(b=>b.name===n);return new Matrix4().multiplyMatrices(bones[k].matrixWorld,horse.skeleton.boneInverses[k])})
  before=Math.max(before,sharpest(i=>{const v=new Vector3(),r=new Vector3().fromBufferAttribute(p,i);for(let k=0;k<4;k++)v.addScaledVector(r.clone().applyMatrix4(all[was.J.getComponent(i,k)]),was.W.getComponent(i,k));return v}))
  now=Math.max(now,sharpest(i=>horse.applyBoneTransform(i,new Vector3().fromBufferAttribute(p,i)).clone()))
 }
 console.log(`${low?'light':'fine '} body, ${lands.length} landings: the sharpest bend of the crest within eight centimetres ${before.toFixed(0)} -> ${now.toFixed(0)} degrees`)
 assert(before>40&&now<35&&now<.6*before,'the neck sinks into the withers')
}
process.exit()
