// The leathers of the stirrups from the engine (engine/anim/stirrup_leather.h) and from the script, web/costume/stirrup.ts: the same place by
// place, flat on the flap and turned into the iron. SPEED=1 also says what they cost.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {stirrupLeather} from '../../web/costume/stirrup'
const root=new T.Group(),script=stirrupLeather(root,'black',6);setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const own=stirrupLeather(root,'black',6),of=(l:typeof script,n:string)=>l.mesh.geometry.getAttribute(n).array as Float32Array,iron=new T.Quaternion()
const pull=(k:number,side:number)=>{for(const l of [script,own])l.at.forEach((p,i)=>p.set(.02*Math.sin(k+i)-.05*i,1.32-.108*i,side*(.24+.05*Math.sin(.7*i+k)*i/6)))}
let far=0,turned=0,least=1
for(let k=0;k<240;k++){
 const side=k%2?1:-1,hangs=k%3?iron.setFromEuler(new T.Euler(.3*Math.sin(k),Math.sin(1.7*k),.4*Math.cos(k))):undefined
 pull(k,side);script.lay(side,hangs);own.lay(side,hangs)
 const [a,b,n,m]=[of(script,'position'),of(own,'position'),of(script,'normal'),of(own,'normal')]
 for(let i=0;i<a.length;i+=3){far=Math.max(far,Math.hypot(a[i]-b[i],a[i+1]-b[i+1],a[i+2]-b[i+2]));turned=Math.max(turned,Math.hypot(n[i]-m[i],n[i+1]-m[i+1],n[i+2]-m[i+2]));least=Math.min(least,Math.hypot(m[i],m[i+1],m[i+2]))}
}
console.log(`Stirrup leathers: at most ${(far*1000).toFixed(4)} mm and ${(turned*57.3).toFixed(2)} degrees apart`)
assert.ok(far<5e-5&&turned<.02&&least>.999)
if(process.env.SPEED)for(const [name,l] of [['script',script],['engine',own]] as const){let t=0;for(let k=0;k<4000;k++){pull(k,1);const a=performance.now();l.lay(1,iron);t+=performance.now()-a}console.log(`${name}: ${(t/4000).toFixed(4)} ms`)}
