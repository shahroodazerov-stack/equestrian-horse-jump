// What the player does shows in the body of the rider, seen from behind where the player is, and at once: a half-halt lets his back
// grow, the hand that steers takes shoulder and look along, the left leg is the left leg. Before, a half-halt moved him by four
// pixels of 1080 lines, and which leg it was could not be seen at all. One pixel is 4.3 mm at the distance of the lens.
//   npx tsx tests/people/answer.test.ts     WHO=3 one alone, SHOW=1 the table
import assert from 'node:assert/strict'
import {ridden} from '../../tools/shoot/scripted'
import {mare} from '../rig-canvas'
import {behind} from './behind-kit'
import {St} from '../../content/ride-events'
import {aidsLength,aidsOf,trackAids} from '../../web/people/ride-aids'
const {pair}=await import('../../web/pair'),{loadRider}=await import('../../web/rider'),{lookOf}=await import('../../web/wardrobe')
const names=['Elena','Marcus','Marta','Halvard','Luana','Valentin'],who_=process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5],wrong:string[]=[];await Promise.all(who_.map(loadRider))
const hold=(what:string,v:number,lo:number,hi:number)=>{if(!(v>=lo&&v<=hi))wrong.push(`${what} is ${v.toFixed(0)}, wanted ${lo} to ${hi}`)}
// Straight on in a canter with room ahead, one stride of it. The horse is the same each time, only the command is another one.
const run=ridden({rider:'good',version:32}),low=await mare(true),ticks=Array.from({length:8},(_,i)=>760+i*7)
const calm={Flow:0,ReinL:.5,ReinR:.5,Leg:0,Weight:0,Frame:.47,Forehand:0,Hang:0,Against:0,Perch:0} as const
type Said={steer?:number,take?:number,left?:number,right?:number,lead?:number}
for(const who of who_){
 const actor=pair(low,0,0,true,run.course,false,{...lookOf(0),who})
 const seen=(t:number,said:Said,after:number)=>{
  if(run.s[0]!==t)run.seek(t);const s=run.s.slice(),look=run.lookAt(run.s),a:number[]=Array(aidsLength).fill(0),none=[0,0,0,0,0,0,1,0,0,0]
  for(const [k,v] of Object.entries(calm))s[St[k as keyof typeof St]]=v
  for(let i=0;i<240;i++)trackAids(a,s,none)
  // The riding counts a leg. Its hands follow a key over half a second, and here they have not moved yet: what is seen is what he does by himself.
  if(said.left||said.right)s[St.Leg]=1
  for(let i=0;i<after;i++)trackAids(a,s,[said.steer??0,0,0,said.take??0,0,said.lead&&!i?16:0,1,0,said.left??0,said.right??0])
  actor.pose(s,t/120,0,run.sinceTouchdown(run.s),false,run.prepared,run.leanAt(run.s),{...look,rider:{...look.rider!,aids:aidsOf(a)!}},run.version,run.shoesAt(run.s))
  const l=actor.limbs,b=behind(actor);return [actor.face.position.y*1000,actor.torso.position.y*1000,b.chestRoll,b.headTurn,l[0].shoe.position.z*1000,l[1].shoe.position.z*1000,l[0].shoe.position.x*1000,l[1].shoe.position.x*1000]
 }
 const moves=(said:Said,after:number)=>{const all=ticks.map(t=>{const now=seen(t,said,after),was=seen(t,{},after);return now.map((v,i)=>v-was[i])});return all[0].map((_,i)=>all.reduce((n,r)=>n+r[i],0)/all.length)}
 const half=moves({take:1},36),right=moves({steer:1},18),left=moves({steer:-1},18),one=moves({left:1},9),other=moves({right:1},9),leads=Math.sign(run.s[8]),lead=moves({lead:1},24),outer=lead[leads>0?7:6],inner=lead[leads>0?6:7],on=names[who]+', '
 if(process.env.SHOW)for(const [n,q] of Object.entries({half,right,left,one,other,lead}))console.log(names[who].padEnd(9),n.padEnd(6),`helmet up ${q[0].toFixed(0)} mm, hips up ${q[1].toFixed(0)}, right shoulder down ${q[2].toFixed(1)} degrees, looks right ${q[3].toFixed(1)}, left boot ${q[4].toFixed(0)}, right boot ${q[5].toFixed(0)}`)
 hold(on+'a half-halt after three tenths of a second: his helmet comes up, mm,',half[0],35,150);hold(on+'and his hips go down',-half[1],5,110)
 hold(on+'steering right after fifteen hundredths: his right shoulder goes down, tenths of a degree,',10*right[2],15,120);hold(on+'and he looks there, degrees,',right[3],4,30)
 hold(on+'steering left: his left shoulder',-10*left[2],15,120);hold(on+'and he looks there',-left[3],4,30)
 hold(on+'the left leg: that heel turns to the horse, mm,',Math.abs(one[4]),12,120);hold(on+'and the right one stays',Math.abs(one[5]),0,.35*Math.abs(one[4]))
 hold(on+'the right leg',Math.abs(other[5]),12,120);hold(on+'and the left one stays',Math.abs(other[4]),0,.35*Math.abs(other[5]))
 // Asked for the other lead he sits over to the new side, and the outer leg goes behind the girth.
 hold(on+'the other lead after two tenths: his outer leg goes back, mm,',-outer,45,150);hold(on+'and the inner one stays',Math.abs(inner),0,.35*Math.abs(outer))
 hold(on+'and the shoulder on the new side goes down, tenths of a degree,',-10*leads*lead[2],15,120)
}
assert(!wrong.length,'\n'+wrong.join('\n'))
console.log('A half-halt, a hand that steers, each leg and the other lead show in him at once')
