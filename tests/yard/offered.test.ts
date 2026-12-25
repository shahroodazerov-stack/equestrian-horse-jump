// You hold out your hand over the door, anywhere in the picture, and he comes to it. His head never jumps on the way there.
import assert from 'node:assert/strict'
import * as T from 'three'
import {carriage,type Wish} from '../../web/yard/loose'
import {meeting} from '../../web/yard/barn/meet'
import type {Box} from '../../web/yard/barn/door'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),bearing=236*Math.PI/180,out=V(Math.cos(bearing),0,Math.sin(bearing)),root=new T.Group();root.position.set(.25,0,-.35);root.rotation.y=Math.atan2(out.x,out.z);root.updateMatrixWorld(true)
const b={out,heading:-bearing,at:(x:number,y:number,z:number)=>root.localToWorld(V(x,y,z))} as unknown as Box,you=b.at(-.95,1.64,2.42),who={seed:3,lively:.5}
const l={lips:V(1.405,1.455,0),pose:(t:number,w:Wish)=>carriage(t,who,w)} as never,cam=new T.PerspectiveCamera(33,16/9);cam.position.copy(you);cam.lookAt(b.at(.06,1.52,.42));cam.updateMatrixWorld();cam.updateProjectionMatrix()
let touched=0,all=0,worst=0
for(const door of ['comes','looks'] as const)for(const habit of [undefined,{leg:-.8},{hand:.8},{pace:.8}])for(const x of [-.3,.1,.4])for(const y of [-.3,.15,.5]){
 const m={itch:'withers',tickle:'belly',door,lively:.5,greed:.6,pull:.5,ease:.5,seat:0,startles:[]} as never,q=meeting(b,l,m,who,.6,0,habit),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x,y),cam);let was=V(),v0=V(),near=false
 for(let i=0;i<420;i++){
  const p=q.step(1/30,you,{ray:ray.ray,on:i>100,speed:0}),at=V(1.405,1.455,0).applyMatrix4(p.face).applyMatrix4(p.root),v=at.clone().sub(was).multiplyScalar(30);was.copy(at)
  if(i>2){const jump=v.distanceTo(v0);worst=Math.max(worst,jump);assert.ok(jump<1.35,`${door} ${JSON.stringify(habit)} hand at ${x} ${y}: ${jump.toFixed(2)} m/s in one picture at ${(i/30).toFixed(2)}`)}
  v0.copy(v);near||=q.state.contact
 }
 all++;touched+=Number(near)
}
assert.ok(touched>=all*.5,`He comes to ${touched} of ${all} hands`)
console.log(`Offered: ${touched} of ${all} hands are met, the hardest start of his head is ${worst.toFixed(2)} m/s in one picture`)
