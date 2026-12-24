// How often he goes round what stands in the ring, on the line and beside it:
// good riders on the courses as they are, and one who rides straight at things.
// npx tsx tools/riding/physics/ring.ts /tmp/things.json   (written by it the first time)
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {coursesAt,stops} from '../../../content/circuit'
import {raised} from '../../../content/classes'
import {neutral} from '../../../content/horse'
import {hash} from '../../../web/sim'
import {Core,Dev,head,module,ride,rider,row} from './lib'
const file=process.argv[2]??'/tmp/things.json'
if(!existsSync(file)){
 const {thingsOf}=await import('./things'),out:Record<string,[number,number,number][]>={}
 for(const site of stops.keys())for(const c of coursesAt(site).slice(0,2))if(c.mode===0||c.mode===3)out[c.id]=thingsOf(c,site,!!stops[site].sand)
 writeFileSync(file,JSON.stringify(out))
}
const things=JSON.parse(readFileSync(file,'utf8')) as Record<string,[number,number,number][]>,wasm=await module()
const close=(s:Float32Array,t:readonly (readonly number[])[])=>t.reduce((a,[u,v,r])=>Math.min(a,Math.hypot(s[1]-u,s[2]-v)-r),99)
console.log(head('riding','rides','home','things minded a ride','share of the way he turns by himself','closest m','stood still s'))
for(const [name,mad] of [['on the line, neat',0],['on the line, tight',.6],['wanders without a plan',2]] as const){
 let n=0,home=0,minded=0,own=0,ticks=0,near=99,still=0,same=0
 for(const site of stops.keys())for(const c of coursesAt(site).slice(0,2)){
  const own1=things[c.id];if(!own1)continue
  const core=new Core(wasm,raised(c,120),{traits:neutral,seed:n+1,things:own1}),hand=rider(core.course,{fill:true,mend:true}),s=core.state;let k=0,aim=0
  const steer=(q:Float32Array)=>{const m=hand(q);if(mad===2){if(q[0]%150===1)aim=Math.sin(q[0]*7.13+n*3.1);m[0]=aim;if(q[5]<3&&q[0]%60===0)m[5]=1}else if(mad)m[0]=Math.max(-1,Math.min(1,m[0]*(1+mad)));return m}
  const r=ride(core,steer,q=>{ticks++;const d=close(q,own1);near=Math.min(near,d);if(q[4]<.05)still++;if(k++>120*90)q[29]=q[29]||2})
  n++;home+=+(r.status===1);minded+=core.minded.length
 }
 console.log(row(name,String(n),(100*home/n).toFixed(0)+' %',minded/n,'',near,still/120/n))
}
