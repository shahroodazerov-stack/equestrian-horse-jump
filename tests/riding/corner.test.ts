// A corner in the country is as wide as the place where he jumps it, and the way
// past it is short beside the point. Fences may be as narrow as 1.6 m.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import type {Course} from '../../content/courses'
import {neutral} from '../../content/horse'
import {Core} from '../../web/ride/core'
import {empty,followLine,type RideEvent} from '../../web/sim'
import {packAssists} from '../../content/ride-events'
const wasm=new WebAssembly.Module(readFileSync('public/ride24.wasm')),help=packAssists({eye:2,takeOff:true,balance:true,seat:true})
// One fence of brush after 60 m on level ground, ridden `aside` metres to the right of its middle.
function over(w:number,l:number,corner:number|undefined,aside:number,seed=1,traits=neutral,rides=true){
 const gate=(v:number,k:number,num:number)=>({p:[0,v] as [number,number],d:[0,1] as [number,number],w:k?w:12,h:k?1.05:0,l:k?l:0,k,num,part:0,alt:0,style:0,...(k&&corner!==undefined?{corner}:{})})
 const c:Course={id:'corner',name:'',mode:0,night:false,question:'',route:Array.from({length:240},(_,i)=>[aside,i*.5-60] as [number,number]),g:[gate(-55,0,0),gate(0,5,1),gate(30,0,2)],spawn:[aside,-58],yaw:0,len:120,limit:60}
 const core=new Core(wasm,c,{traits,seed}),s=core.state,all:RideEvent[]=[]
 while(!s[29]&&s[0]<3000){const m=empty();m[0]=followLine(s,c.route,Math.max(0,Math.min(239,Math.round((s[2]+60)*2))));if(rides){m[1]=.4;m[3]=.5;m[6]=help}core.step(m,e=>all.push(e))}
 return {jump:all.find(e=>e.type===32)?.jump,stops:s[28],out:all.some(e=>e.type===24)}
}
// The way he flies over is the depth at that place: at the full side as over a spread, at the point as over an upright.
const flat=over(3.4,1.4,undefined,0).jump!,slim=over(3.4,.02,undefined,0).jump!,thick=over(3.4,1.4,1,.9).jump!,thin=over(3.4,1.4,1,-.9).jump!,middle=over(3.4,1.4,1,0).jump!
assert.ok(flat&&slim&&thick&&thin&&middle)
for(const [a,b] of [[slim,thin],[thin,middle],[middle,thick],[thick,flat]])assert.ok(a.peak<b.peak+.012,'The wider the place the more he has to jump, '+a.peak.toFixed(2)+' and '+b.peak.toFixed(2))
assert.ok(thick.peak>thin.peak+.08)
// Horses who would rather not: how many run past it.
const shy={...neutral,courage:18,trust:20,temper:70},gone=(w:number,l:number,corner:number|undefined,aside:number)=>{let n=0;for(let k=1;k<=60;k++){const r=over(w,l,corner,aside,k,shy,false);n+=+r.out}return n/60}
assert.equal(gone(4.6,.6,undefined,0),0,'nobody runs past a wide one');assert.equal(gone(3.4,1.4,1,.6),0)
assert.ok(gone(3.4,1.4,1,-1)>.05,'beside the point some do')
// And a round with one is the same to the last bit after a jump back in time.
const c:Course={id:'corner',name:'',mode:0,night:false,question:'',route:[[0,-60],[0,60]],g:[[-55,0,12],[0,5,3.4],[30,0,12]].map(([v,k,w],i)=>({p:[.5,v],d:[0,1],w,h:k?1.05:0,l:k?1.4:0,k,num:i,part:0,alt:0,style:0,...(k?{corner:-1}:{})})),spawn:[.8,-58],yaw:0,len:120,limit:60}
const run=(back:boolean)=>{const core=new Core(wasm,c,{traits:neutral,seed:3}),s=core.state;let shot:Uint8Array|undefined;while(!s[29]&&s[0]<1800){const m=empty();m[1]=.4;m[3]=.5;m[6]=help;core.step(m,()=>{});if(back&&s[19]>.3&&!shot){shot=core.snapshot();for(let i=0;i<60;i++)core.step(m,()=>{});core.restore(shot)}}return [...s.slice(0,160)]}
assert.deepEqual(run(true),run(false))
console.log('ok corners and narrow fences')
