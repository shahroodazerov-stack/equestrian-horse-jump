// The lens behind a rider in a wood goes past every trunk on the side on which he did, softly, and stays where it is where nothing
// stands (web/view/clear.ts).
import assert from 'node:assert/strict'
import {trails} from '../../content/country'
import {clear,cleared,standsIn} from '../../web/view/clear'
import type {Things} from '../../web/ride/core'
const c=trails[0],side=.76,back=4.25
let q=7;const dice=()=>(q=q*48271%2147483647)/2147483647
// He weaves through a wood at six metres a second, and nothing stands nearer to his line than his own shoulders.
const way=(t:number)=>({x:7*Math.sin(t*.32)+1.2*Math.sin(t*.9),v:6*t}),yaw=(t:number)=>{const a=way(t-.01),b=way(t+.01);return Math.atan2(b.x-a.x,b.v-a.v)}
const line=Array.from({length:4000},(_,i)=>way(i/60)),wood:Things=[]
while(wood.length<900){const x=dice()*40-20,v=dice()*380,r=.12+.25*dice()**2;if(line.every(p=>Math.hypot(p.x-x,p.v-v)>r+.55))wood.push([x,v,r])}
function ride(){
 const past=cleared(),s=new Float32Array(64);let was=0,worst=9,step=0,much=0,most=0,n=0
 for(let i=0;i<60*60;i++){
  const t=i/60+1,p=way(t),a=yaw(t),dx=Math.sin(a),dv=Math.cos(a);s[0]=Math.round(t*120);s[1]=p.x;s[2]=p.v;s[3]=a
  const x=p.x-back*dx+side*dv,v=p.v-back*dv-side*dx,o=past(c,s,x,v,!i);if(i)step=Math.max(step,Math.abs(o-was));was=o;n++
  much+=Math.abs(o);most=Math.max(most,Math.abs(o));const X=x+o*dv,V=v-o*dx;if(i>120)for(const [a_,b_,r] of wood)worst=Math.min(worst,Math.hypot(a_-X,b_-V)-r)
 }
 return {worst,step,mean:much/n,most}
}
standsIn(c,[]);assert.equal(ride().most,0,'It moves where nothing stands')
const none=(()=>{const keep=clear.most;clear.most=0;standsIn(c,wood);const r=ride();clear.most=keep;return r.worst})()
const with_=ride();assert(none<0,'The wood is too open to test anything')
assert(with_.worst>.06,`It comes to ${with_.worst.toFixed(2)} m of a trunk`)
assert(with_.step<.09,`It jumps ${with_.step.toFixed(3)} m from one picture to the next`)
assert.deepEqual(ride(),with_)
const t=performance.now();for(let i=0;i<5;i++)ride();const cost=(performance.now()-t)/5/3600*1000
console.log(`nearest ${none.toFixed(2)} m without, ${with_.worst.toFixed(2)} m with it, ${with_.step.toFixed(3)} m from picture to picture at most, ${cost.toFixed(1)} µs`)
