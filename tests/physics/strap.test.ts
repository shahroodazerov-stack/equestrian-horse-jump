// Leather that hangs: it is never longer than it is, sags by its weight, comes tight with
// a jerk, lies on the horse, and the iron of a lost stirrup swings and knocks.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Leather,type Hold} from '../../web/physics/strap'
import type {Capsule} from '../../web/physics/tail'
const module=new WebAssembly.Module(readFileSync('public/world.wasm')),{hypot,sin,max,min,abs}=Math
const long=(p:Float32Array)=>{let l=0;for(let i=3;i<p.length;i+=3)l+=hypot(p[i]-p[i-3],p[i+1]-p[i-2],p[i+2]-p[i-1]);return l}
const still=(v=0,yaw=0,speed=0)=>({x:0,y:0,v,yaw,speed}),low=(p:Float32Array)=>min(...Array.from({length:p.length/3},(_,i)=>p[3*i+1]))
const hand=[.2,1.6,.1] as const,bit=(x:number)=>[x,1.55,.06] as const
// A rein. The more of it he is given, the deeper it hangs, and at rest it carries only itself.
const sag=[1.01,1.05,1.15].map(length=>{const s=new Leather(module);let p!:Float32Array,was=0;for(let t=0;t<240;t++){p=s.to(0,t,{a:hand,b:bit(1.2),length},still());if(t===200)was=low(p)}
 assert.ok(abs(long(p)-length)<.004,`${long(p)}`);assert.ok(abs(low(p)-was)<.002,'it hangs still');assert.ok(s.felt(0).tight<4);return 1.55-low(p)})
assert.ok(sag[0]<sag[1]-.03&&sag[1]<sag[2]-.05&&sag[2]>.18,`${sag}`)
// He puts his nose forward: once the rein is straight it comes tight, and only then.
{
 const s=new Leather(module);let snap=0,pull=0,early=0
 for(let t=0;t<260;t++){const x=1.2+(t>200?.0035*(t-200):0),p=s.to(0,t,{a:hand,b:bit(x),length:1.15},still()),f=s.felt(0),far=hypot(x-.2,.05,.04);if(f.snap&&!snap)snap=f.snap;if(far<1.08)early=max(early,t>20?f.tight:0);pull=max(pull,f.tight);if(far<1.14)assert.ok(long(p)<1.158,`${long(p)}`)}
 assert.ok(snap>.3&&snap<.6&&pull>8&&early<4,`${snap} ${pull} ${early}`)
}
// A stirrup without a foot beside a horse who canters on: it swings, stays outside of him
// and knocks against him; when he stands it comes to rest, straight down.
const side:Capsule={a:[-.4,1.1,0],b:[.4,1.1,0],half:.30},iron=(y:number):Hold=>({a:[0,1.55+y,.27],length:.75,weight:.2,iron:.45,stiff:.4,round:[side]})
{
 const go=()=>{const s=new Leather(module);let v=0,far=0,knock=0,p!:Float32Array
  for(let t=0;t<960;t++){const run=t<480,speed=run?6+1.2*sin(t*.09):0;v+=speed/120;p=s.to(3,t,iron(run?.05*sin(t*.09):0),still(v,run?.3*sin(t*.02):0,speed))
   for(let i=0;i<16;i++){const x=min(.4,max(-.4,p[3*i]));assert.ok(hypot(p[3*i]-x,p[3*i+1]-1.1,p[3*i+2])>.296,'the strap goes into the horse')}
   assert.ok(long(p)<.76);if(run)far=max(far,abs(p[45]));knock=max(knock,s.felt(3).knock)}
  return {s,p:Array.from(p),far,knock}}
 const a=go();assert.ok(a.far>.10&&a.knock>.2,`${a.far} ${a.knock}`);assert.ok(abs(a.p[45])<.03&&a.p[46]<.83,`${a.p.slice(45)}`);assert.deepEqual(go().p,a.p)
 // Taken up again from a saved point it is the same to the last bit.
 const kept=a.s.save(),on=()=>{let p!:Float32Array;for(let t=960;t<1040;t++)p=a.s.to(3,t,iron(.04*sin(t*.1)),still(.02*(t-960)));return Array.from(p)},want=on();a.s.restore(kept);assert.deepEqual(on(),want)
}
console.log({'sag in cm':sag.map(v=>+(100*v).toFixed(1))})
