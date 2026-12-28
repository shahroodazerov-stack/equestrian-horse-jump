// A ring with a covered stand and a red wall, from the meshes of three.js to what a surface reads.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {gathered} from '../../web/engine/render/pieces-core'
import {blockOf,bouncedAt,field,type Bounced} from '../../web/engine/render/bounced'
import {surfacesOf} from '../../web/engine/render/things'
const load=()=>new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
setEngine(load())
const root=new T.Group(),grey=new T.MeshStandardMaterial({color:0x808080,side:T.DoubleSide}),red=new T.MeshStandardMaterial({color:0xd02010,side:T.DoubleSide})
const box=(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o)}
box(grey,42,9,0,24,.5,120);box(grey,54,4.5,0,.5,9,120);box(red,-34,3,0,.5,6,120)
const {step,nx,ny,nz,low}=field,W=48,H=24,high=16,sky=new Float32Array(3*W*H);for(let i=0;i<W*H*1.5;i++)sky[3*W*H-1-i]=1 // the upper half is white
const t=performance.now(),[answer]=gathered(load(),{id:1,...surfacesOf(root),sky,beams:new Float32Array(0),numbers:new Float32Array([-(nx-1)/2*step,low,-(nz-1)/2*step,step,nx,ny,nz,high,.35,.32,.27,.2,.25,.12,28,45,128,4,W,H])}),ms=performance.now()-t
assert(!('failed' in answer)||!answer.failed);const {rows,report}=answer as unknown as {rows:Uint16Array<ArrayBuffer>,report:Bounced['report']}
const b:Bounced={map:blockOf(rows),high,report},grade=(c:readonly number[])=>(c[0]+c[1]+c[2])/3
for(let i=0;i<rows.length;i++)assert((rows[i]&0x7c00)!==0x7c00,'a number that is none at '+i)
// Every place was lit by eye for its ring, and there nothing may change.
for(const [x,z] of [[0,0],[8,20],[-6,-25]])assert(Math.abs(grade(bouncedAt(b,[x,1.4,z],[0,1,0]))-1)<.06,'the ring as before')
const deep=grade(bouncedAt(b,[50,2,0],[0,1,0])),front=grade(bouncedAt(b,[33,2,0],[0,1,0]));assert(deep<.3&&deep>.005&&front>deep*1.5,`${deep} at the back of the stand, ${front} in front`)
const under=grade(bouncedAt(b,[36,7.5,0],[0,-1,0])),back=grade(bouncedAt(b,[50,7.5,0],[0,-1,0]));assert(under>back,'the ground lights the roof from below, most at its edge')
// Over the ring the ground colours what looks down by itself. Under the roof that must not come twice: what the two together give is the colour of the ground.
const {up,tall,mean}=report!,below=(c:number)=>mean[c]*(1-up[c]+tall[c])*bouncedAt(b,[44,7.5,0],[0,-1,0])[c],warm=below(0)/below(2);assert(Math.abs(warm/(.35/.27)-1)<.12,`red to blue ${warm} under the roof, and ${.35/.27} on the ground`)
const wall=bouncedAt(b,[-31,1.6,0],[-1,0,0]),away=bouncedAt(b,[0,1.6,0],[-1,0,0]);assert(wall[0]/wall[2]>1.15*away[0]/away[2],'red comes back from the red wall')
console.log(`Bounced light: ${(100*deep).toFixed(0)}% at the back of a covered stand, ${(100*front).toFixed(0)}% at its front, worked out in ${(ms/1000).toFixed(1)} s`)
