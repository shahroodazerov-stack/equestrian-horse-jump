// A fence in a ring is solid from every side. Somebody rides at fences on purpose, at the middle, at the wings, from behind and at a
// slant, and never stands in a wing or between poles that hang. And he can always be turned away again.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {packAssists} from '../../content/ride-events'
import {engineFences} from '../../web/ride/core'
import {coreFile} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(engineFences))),help=packAssists({eye:0,takeOff:false,balance:true,seat:true},engineFences),{sin,cos,abs,atan2,max,min,hypot}=Math
let ticks=0,inside=0,met=0,longest=0
for(const site of [2,6,9,11,16])for(const seed of [1,3,5,18]){
 const c=visit(coursesAt(site)[0],site,1,stops[site].sand),run=new Run(wasm,c,0,help,.1,0,undefined,{version:engineFences,ground:{grip:1,deep:0,seed}}),s=run.s
 let q=seed*7919+site*31+1,aim=c.g[1],off=0,x=0,v=0,still=0;const dice=()=>(q=q*48271%2147483647)/2147483647
 while(!run.finished&&s[0]<120*70){
  // Every four seconds another fence. Who stands goes backwards for a second first, as a rider does.
  if(s[0]%480===1){do aim=c.g[Math.floor(dice()*c.g.length)];while(!aim.k);off=(dice()-.5)*(aim.w+2)}
  const k=empty(),to=atan2(aim.p[0]+off*aim.d[1]-s[1],aim.p[1]-off*aim.d[0]-s[2])-s[3];k[6]=help
  k[0]=max(-1,min(1,2*atan2(sin(to),cos(to))));k[1]=.4;if(still>150&&still<300)k[5]|=64;else if(s[5]<3&&s[0]%60===0)k[5]|=1
  run.step(k);ticks++;if(hypot(s[1]-x,s[2]-v)>.35){x=s[1];v=s[2];still=0}else longest=max(longest,++still)
  if(s[19]>=0)continue
  const dx=sin(s[3]),dv=cos(s[3])
  c.g.forEach((g,i)=>{
   if(g.k!==1||hypot(g.p[0]-s[1],g.p[1]-s[2])>4)return
   for(const e of [.72,0,-.8]){
    const a=s[1]+e*dx-g.p[0],b=s[2]+e*dv-g.p[1],across=abs(a*g.d[1]-b*g.d[0])-g.w/2,along=a*g.d[0]+b*g.d[1]
    if(abs(along)<.35&&across<.7)met++
    if(across>.10&&across<.60&&(abs(along)<.08||g.l>.3&&abs(along-g.l)<.08)||across<-.1&&!s[64+i]&&along>.12&&along<g.l-.12)inside++
   }
  })
 }
}
assert(met>400,'He never came near a fence');assert(inside<=met/500,`He stood in a fence for ${inside} of ${met}`)
assert(longest<120*20,`He stood for ${(longest/120).toFixed(0)} s and nobody could turn him`)
console.log(`${ticks} ticks, ${met} close to a fence, ${inside} in one, longest halt ${(longest/120).toFixed(1)} s`)
// In the country he crept into a log at the walk and stood in it. And who comes down on top of one still gets over it.
let wild=0,within=0
for(const [land,seed] of [['bluegrass',3],['shore',38]] as const){
 const c=trails.find(t=>t.land===land)!,run=new Run(wasm,c,0,help,.1,0,undefined,{version:engineFences,ground:{grip:1,deep:0,seed}}),s=run.s,g=c.g.find(q=>q.k===3&&q.h>.5)!
 while(!run.finished&&s[0]<120*150){
  const k=empty(),far=hypot(g.p[0]-s[1],g.p[1]-s[2]),to=atan2(g.p[0]-s[1],g.p[1]-s[2])-s[3];k[6]=help;k[0]=max(-1,min(1,2*atan2(sin(to),cos(to))));k[1]=.4
  if(s[5]<(far>18?4:1)&&s[0]%60===0)k[5]|=1;run.step(k);if(s[19]>=0||far>3)continue
  wild++;for(const e of [.72,0]){const a=s[1]+e*sin(s[3])-g.p[0],b=s[2]+e*cos(s[3])-g.p[1],along=a*g.d[0]+b*g.d[1];if(abs(a*g.d[1]-b*g.d[0])<g.w/2-.1&&along>.1&&along<g.l-.1)within++}
 }
}
assert(wild>1000,'He never came near a log');assert.equal(within,0,'He stood in a log')
