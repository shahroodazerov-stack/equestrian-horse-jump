// A rider who takes the line or the pace away in the last strides. The horse stops where he can, and where he can't any more he goes.
// He never stands from one tick to the next as if he had met a wall (riding 37).
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {Happens as H,packAssists} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {sampleGround} from '../../tools/riding/sample'
import {Run} from '../../web/run'
const wasm=new WebAssembly.Module(readFileSync('public/ride37.wasm')),sites=[5,4,10,2,9,3]
let dice=15851;const any=()=>(dice=dice*1103515245+12345&0x7fffffff)/0x7fffffff
let stops=0,worst=0,over=0
for(let i=0;i<24;i++){
 const c=raised(coursesAt(sites[i%6])[0]!,140),skill=skills[i%2?'near':'good']
 const run=new Run(wasm,c,0,packAssists(skill.help),0,3,undefined,{version:37,mount:{...neutral,...traitsOf(i%3)},ground:sampleGround(c)}),rider=new Rider(c,skill,String(2000+i))
 let next=-1,from=0,steer=0,how=0,at:number[]|undefined,was=0,stop=-99
 while(!run.finished&&run.s[0]<120*150){
  const k=rider.ride(run.s),s=run.s
  if(s[24]!==next){next=s[24];from=3+9*any();steer=(any()<.5?-1:1)*(.3+.7*any());how=Math.floor(any()*4)}
  // At every other fence he pulls him off the line, takes him back, or lets go of everything.
  if(s[19]<0&&s[21]<from&&next%2===1){if(how<2)k[0]=steer;else if(how===2){k[1]=-1;k[2]=0;k[3]=0}else k[2]=k[3]=k[5]=0}
  const n=run.rec.events.length;run.step(k)
  for(const e of run.rec.events.slice(n)){if(e.type===H.Refusal&&!e.side){stops++;stop=e.tick}if(e.type===H.Cleared)over++}
  const to=[s[1],s[2]],goes=at?Math.hypot(to[0]-at[0],to[1]-at[1])*120:0
  if(at&&s[0]<stop+90)worst=Math.max(worst,was-goes)
  at=to;was=goes
 }
}
console.log(`${stops} stops and ${over} fences jumped by riders who spoil it, the hardest takes ${worst.toFixed(2)} m/s in one tick`)
assert.ok(stops>=15,'nobody stops');assert.ok(over>100);assert.ok(worst<.8,'he stops as at a wall')
