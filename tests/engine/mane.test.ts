// The loose mane from the engine (engine/soft/mane.h). A picture for itself is the same as from script, joint by joint. A ride has weight in
// it: the hair rises when he falls away from it, claps down as he lands, comes to rest, keeps its length and stays out of the neck.
import '../rig-canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {pair} from '../../web/pair'
import {schooling} from '../../content/courses'
import {maneStrands} from '../../web/horse/mane-strands'
import {Engine,setEngine} from '../../web/engine/engine'
import type {Stride} from '../../web/horse/hair-swing'
const anim=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))),dye=new T.Color(.1,.1,.1),dyes={at:():[T.Color,T.Color]=>[dye,dye]}
const {horse}=pair(await mare(false),2,0,false,schooling),bones=horse.skeleton.bones,neck=bones.filter(b=>/^(Neck|Nape|Poll|LEar|REar)$/.test(b.name)),rest=neck.map(b=>b.matrix.clone())
const pose=(nod:number,turn=0)=>neck.forEach((b,i)=>b.matrix.copy(rest[i]).premultiply(new T.Matrix4().makeTranslation(.575,1.46,0).multiply(new T.Matrix4().makeRotationZ(nod)).multiply(new T.Matrix4().makeRotationY(turn)).multiply(new T.Matrix4().makeTranslation(-.575,-1.46,0))))
const stride=(phase:number,canter:number,trot:number,walk:number,touch=9,flight=0,ground=1):Stride=>({steps:[{phase,gaits:{walk,trot,canter}}],ground,touch,flight,bounce:.2})
for(const style of ['pulled','long','hogged'] as const){
 const root=new T.Group(),mane=new T.Group();root.add(mane)
 setEngine(undefined);const a=maneStrands(mane,horse,style,style!=='hogged',dyes);setEngine(anim);const b=maneStrands(mane,horse,style,style!=='hogged',dyes);assert.ok(b.strong&&!a.strong)
 const {rows,n,step,own}=a.rest,k3=(i:number,j:number)=>3*(i*(n+1)+j),ends=(p:ArrayLike<number>,c:number)=>{let s=0,m=0;for(let i=0;i<a.rest.crest;i++)if(own[4*i+3]===0){s+=p[k3(i,n)+c]-p[k3(i,0)+c];m++}return s/m}
 b.strong.free=false;let far=0,turned=0,other=0,all=0
 const both=(when:string,...of:Parameters<typeof a.set>)=>{
  a.set(...of);b.set(...of);const p=a.points,q=b.points,x=a.hairs.userData.curves,y=b.hairs.userData.curves;assert.equal(x.length,y.length)
  // Which lock's skin a joint lies on is a question of which is nearest. Where two are, rounding decides, and one lock in thousands lies otherwise.
  for(let i=0;i<p.length;i+=3){const d=Math.hypot(p[i]-q[i],p[i+1]-q[i+1],p[i+2]-q[i+2]);all++;if(d>1.5e-4)other++;else far=Math.max(far,d);assert.ok(d<.12,`${style} ${when}: ${d} m apart`)}
  for(let i=0;i<x.length;i++){const d=Math.abs(x[i]-y[i]);if(d<.01)turned=Math.max(turned,d);else other+=.25}
 }
 pose(0);both('at rest',0,0,0);both('in the wind',3,7,.2);pose(-.7);both('grazing',5,0,0);pose(.08,.3);both('turned',7,3,-.4)
 for(let q=0;q<8;q++){pose(.06*Math.sin(q));both('canter',9+q,6,.1,stride(q*.8,1,0,0));both('trot',9.3+q,3.4,0,stride(q*.8,0,.8,.2));both('in the air',9.5+q,7,0,stride(1,1,0,0,-.1*q,.8,0));both('landed',9.7+q,6,0,stride(1,1,0,0,.09*q,.8,.8))}
 // Wet, as the rain says it to the material.
 for(const m of [a,b])m.hairs.material.onBeforeCompile({uniforms:{soakNow:{value:new T.Vector4(.4,0,0,0)}},vertexShader:'',fragmentShader:''} as never,undefined as never)
 pose(0);both('wet',90,4,0,stride(2,1,0,0))
 for(const m of [a,b])m.hairs.material.onBeforeCompile({uniforms:{},vertexShader:'',fragmentShader:''} as never,undefined as never)
 console.log(`${style}: ${(1e3*far).toFixed(3)} mm from the one of script, ${other} of ${all} joints another way`);assert.ok(other<all*2e-3)

 // ---- by itself
 b.strong.free=true;pose(0);let t=200
 const go=(seconds:number,where:(t:number)=>void,see?:(p:Float32Array)=>void,speed=0)=>{for(const end=t+seconds;t<end;t+=1/60){where(t-end+seconds);b.set(t,speed,0);see?.(b.points)}}
 go(2,()=>{});const lies=Float32Array.from(b.points);
 // It hangs where script says that it hangs.
 a.set(t-1/60,0,0)
 const rested=Float32Array.from(a.points),low=ends(lies,1);let up=-9,down=9,longest=0,deep=0,seen=0
 const watch=(p:Float32Array)=>{const y=ends(p,1);up=Math.max(up,y);down=Math.min(down,y)
  for(let i=0;i<rows;i++)for(let j=1;j<=n;j++){const k=k3(i,j);longest=Math.max(longest,Math.abs(Math.hypot(p[k]-p[k-3],p[k+1]-p[k-2],p[k+2]-p[k-1])/step[i]-1));if(own[4*i+3]===1){seen++;if((p[k]-b.skin[k])*b.out[k]+(p[k+1]-b.skin[k+1])*b.out[k+1]+(p[k+2]-b.skin[k+2])*b.out[k+2]<-.006)deep++}}}
 // A leap: up with 3.4 m/s and down again.
 const leap=2*3.4/9.81;go(leap,s=>root.position.set(0,3.4*s-4.905*s*s,0),watch);const rise=up-low;up=-9;root.position.y=0;go(.5,()=>{},watch);const clap=low-down;go(2.5,()=>{})
 const by=(p:ArrayLike<number>,q:ArrayLike<number>)=>{const d=Array.from({length:rows},(_,i)=>Math.hypot(...[0,1,2].map(c=>p[k3(i,n)+c]-q[k3(i,n)+c]))).sort((x,y)=>x-y);return [d[rows>>1],d[Math.floor(rows*.95)]]},left=by(b.points,lies)
 // He turns his head away: the ends come after it.
 let late=0;go(.25,s=>pose(0,.5*s/.25),p=>{late=Math.max(late,Math.abs(ends(p,2)))});go(1.5,()=>pose(0,.5))
 console.log(`${style}: rises ${(100*rise).toFixed(1)} cm in the air, goes ${(100*clap).toFixed(1)} below its place at the landing, back within ${left.map(v=>(1e3*v).toFixed(1))} mm, rest ${by(lies,rested).map(v=>(1e3*v).toFixed(1))} mm from script`,longest.toFixed(4),`${deep} of ${seen} joints of the forelock in the forehead`)
 assert.ok(longest<.02&&deep<=.006*seen);assert.ok(b.points.every(Number.isFinite))
 if(style!=='hogged'){assert.ok(rise>(style==='long'?.05:.025),'it does not float');assert.ok(left[1]<.03);assert.ok(by(lies,rested)[1]<.012)}
 pose(0);root.position.y=0
 // A picture out of the blue does not know the ride.
 b.set(500,6,0,stride(1,1,0,0));const once=Float32Array.from(b.points);b.set(500.02,6,0,stride(1.2,1,0,0));b.set(700,6,0,stride(2,1,0,0));b.set(500,6,0,stride(1,1,0,0));assert.ok(once.every((v,i)=>v===b.points[i]),'it remembers across a jump in time')
 b.set(500,6,0,stride(1,1,0,0));assert.ok(once.every((v,i)=>v===b.points[i]),'the same moment twice')
 const s=performance.now();for(let i=0;i<120;i++)b.set(600+i/60,6,0,stride(i*.2,1,0,0));const e=performance.now();for(let i=0;i<120;i++)a.set(600+i/60,6,0,stride(i*.2,1,0,0))
 console.log(`${style}: ${((e-s)/120).toFixed(3)} ms a picture in the engine, ${((performance.now()-e)/120).toFixed(3)} in script`)
}
