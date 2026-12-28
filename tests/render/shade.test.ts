// The lamps of a place and what stands in their way, from the meshes of three.js to the block for the card.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {shaded,type Shaded} from '../../web/engine/render/pieces-core'
import {thingsOf} from '../../web/engine/render/things'
const load=()=>new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
const e=load();setEngine(e)
const root=new T.Group(),concrete=new T.MeshStandardMaterial(),mesh=(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o}
mesh(new T.BoxGeometry(14,.6,120),concrete,38,7.3,0)                                         // a balcony
mesh(new T.PlaneGeometry(90,130).rotateX(Math.PI/2),new T.MeshStandardMaterial({transparent:true}),0,14,0) // glass under the lamps
mesh(new T.BoxGeometry(.05,1,.05),concrete,0,1,0)                                             // a post
mesh(new T.BoxGeometry(5,5,5),concrete,0,3,0).visible=false
const truss=new T.InstancedMesh(new T.BoxGeometry(80,.5,.5),concrete,3);for(let i=0;i<3;i++)truss.setMatrixAt(i,new T.Matrix4().makeTranslation(0,16.5,-40+40*i));root.add(truss)
const things=thingsOf(root);assert.equal(things.length/9,12+3*12,'the balcony and three trusses, neither glass nor the post')
for(let i=1;i<9*12;i+=3)assert(things[i]>6.9&&things[i]<7.7)
// Rows of lamps over the ring, looking down.
const lamps:number[]=[];for(let x=-36;x<=36;x+=8)for(let z=-50;z<=50;z+=20)lamps.push(x,15,z,0,-1,0,900,900,900,.9,.3,.02,60,.2,0,0,0,0,0)
const box=[-48,0,-66,48,16,66],x=e.x,at=new Float32Array(x.memory.buffer,x.render_lamps_room(lamps.length/19),lamps.length);at.set(lamps)
const place=x.render_lamps_build(lamps.length/19,0,...box as [number,number,number,number,number,number]),light=(px:number)=>{let s=0;for(let z=-40;z<=40;z+=8){const v=e.f32(x.render_lamps_irradiance(place,px,.1,z,0,1,0),6);s+=v[1]+v[4]}return s/11}
const free=[0,38].map(light),t=performance.now(),s=shaded(load(),{id:1,lamps:Float32Array.from(lamps),small:false,box,things})[0] as Extract<Shaded,{rows:Float32Array}>,ms=performance.now()-t
assert.equal(s.failed,undefined);assert(s.open>.6&&s.open<.97,'open '+s.open)
e.f32(x.render_lamps_rows(place),s.rows.length).set(s.rows)
const now=[0,38].map(light);assert(Math.abs(now[0]/free[0]-1)<.03,'the ring as before');assert(now[1]<free[1]*.35,`${now[1]} of ${free[1]} under the balcony`)
console.log(`Shade: ${(100*s.open).toFixed(0)}% of the light arrives, under the balcony ${(100*now[1]/free[1]).toFixed(0)}%, worked out in ${ms.toFixed(0)} ms`)
