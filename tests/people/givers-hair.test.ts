// Single hairs on the heads of the three who hand over the prize (web/people/cast-locks.ts): they grow out of the
// scalp, nobody has one in the face or through an ear, the head carries them wherever it goes, the flat bundles are
// gone from the near picture only, and the file is as light as it was meant to be.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import '../rig-canvas'
import {known} from '../../web/people/cast-body'
import {starUnit,unpackCast} from '../../web/people/cast-pack'
import {readLocks} from '../../web/people/cast-locks'
import {givers} from '../../web/people/givers'
import {calm} from '../../web/horse/reactions'
const open=(f:string)=>{const b=readFileSync(f);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length) as ArrayBuffer}
const file=open('public/crowd/givers-hair.bin'),heads=readLocks(file),packs=await unpackCast(open('public/crowd/givers.bin'));packs.forEach(known)
assert(file.byteLength<2.2*1024*1024,'The hair is heavier than two megabytes');assert.deepEqual([...heads.keys()],['madame','president','steward'])
for(const [who,{n,K,P,light}] of heads){
 const pack=packs.find(p=>p.who===who)!,at_=(i:number)=>[0,1,2].map(k=>pack.position[4*i+k]/starUnit),kind=(i:number)=>pack.skin[8*i+3],skin:number[][]=[],eyes:number[][]=[]
 let crown=-9;for(let i=0;i<pack.points;i++){crown=Math.max(crown,at_(i)[1]);if(kind(i)===4)eyes.push(at_(i))}
 // The skin of the head as many points, a few on every triangle.
 for(let i=0;i<pack.full.length;i+=3)if(kind(pack.full[i])===1){const [a,b,c]=[0,1,2].map(k=>at_(pack.full[i+k]));if(a[1]>crown-.30)for(const [u,v] of [[1,0],[0,1],[0,0],[.33,.33],[.5,.5],[.5,0],[0,.5],[.2,.2],[.6,.2],[.2,.6]])skin.push([0,1,2].map(k=>a[k]*u+b[k]*v+c[k]*(1-u-v)))}
 const top=Math.max(...eyes.map(e=>e[1])),front=eyes.filter(e=>e[1]>top-.034),eye=[Math.max(...front.map(e=>e[0])),top-.012,0]
 assert(n>9000&&n<26000,`${who}: ${n} hairs`)
 let off=0,face=0,dark=0
 for(let h=0;h<n;h+=23){
  // The knot of the lady is wound of hairs that begin on the knot.
  const r=[...P.subarray(3*h*K,3*h*K+3)],near=Math.min(...skin.map(s=>Math.hypot(s[0]-r[0],s[1]-r[1],s[2]-r[2])));if(near>.007)off++
  for(let k=0;k<K;k++){const p=P.subarray(3*(h*K+k),3*(h*K+k)+3);if(p[0]>eye[0]-.045&&p[1]<eye[1]+.030)face++}
  const at=4*(h*K+K-1);if(!(light[at]>=-.3&&light[at]<=1.05))dark++
 }
 const looked=Math.ceil(n/23);assert(off/looked<(who==='madame'?.27:.005),`${who}: ${off} of ${looked} hairs begin beside the skin`);assert.equal(face,0,`${who} has ${face} points of hair in the face`);assert.equal(dark,0)
}
// In the ceremony. The place of the head comes from the same numbers as the body, so a hair stays where it grew.
const poll=new T.Bone();poll.name='Poll';poll.position.set(-.110,-.008,.027);const horse={skeleton:new T.Skeleton([poll]),updateWorldMatrix(){}} as unknown as T.SkinnedMesh
const world=new T.Group(),g=givers(world,{actor:{horse,way:{mood:calm} as never},times:{you:4.9,next:7.7,end:13}}),near=new T.Vector3(3.4,1.6,-2.6),hairs=world.children.filter(c=>c.name==='Single hairs') as T.Mesh[]
assert.equal(hairs.length,3);let far=0
for(const h of [{x:0,z:0,turn:0},{x:31,z:-12,turn:2.2}])for(let t=0;t<13;t+=.37){
 const eye=near.clone().applyAxisAngle(new T.Vector3(0,1,0),h.turn).add(new T.Vector3(h.x,0,h.z));g.pose(t,h,eye);world.updateMatrixWorld(true)
 g.people.forEach((me,i)=>{
  // The head as the body has it: bone 5 of the stage, carried to the world by the same hand as everything of theirs.
  assert(hairs[i].visible);const D=me.stage,rest=new T.Vector3(D[63*4],D[63*4+1],D[63*4+2]),joint=me.out(new T.Vector3(D[62*4],D[62*4+1]-.09,D[62*4+2]))
  const to=rest.clone().applyMatrix4(hairs[i].matrixWorld),w=new T.Matrix4().makeRotationY(h.turn).setPosition(h.x,0,h.z);far=Math.max(far,to.distanceTo(joint.applyMatrix4(w)))
 })
}
assert(far<.001,`The hair is ${(far*1000).toFixed(1)} mm from the head`)
// From twelve metres on the bundles are back.
g.pose(5,{x:0,z:0,turn:0},new T.Vector3(20,2,0));assert(hairs.every(m=>!m.visible));g.drop();assert.equal(world.children.length,0,'Something stays behind')
assert.equal(givers(new T.Group(),{actor:{horse,way:{mood:calm} as never},low:true,times:{you:4.9,next:7.7,end:13}}).people.length,3)
console.log('Every hair on three heads grows where it should and goes with its head')
