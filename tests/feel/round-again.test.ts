// After a stop the leg takes him on: he steps back, comes round and is at the fence again. A rider with his own
// legs gives nothing but the leg, and once he pushed his horse into the fence with it until the time was up.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {Happens,packAssists,presets} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {presetAids} from '../../web/interface/aids'
import {groundOf} from '../../web/ride/ground'
import {coreFile,newest} from '../../web/riding-core'
import {roundAgain} from '../../web/ride/round-again'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
const version=newest(0),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version)))
const timid={...neutral,courage:0,scope:0,trust:0,care:0}
let over=0,rides=0
for(const site of [1,5,8,12])for(const line of [true,false])for(const legs of [true,false]){
 const course=raised(coursesAt(site)[0],120),help=packAssists(presetAids.novice,version)
 const run=new Run(wasm,course,0,help,0,0,undefined,{version,mount:timid,ground:groundOf(course)}),s=run.s,rider=new Rider(course,{...skills.beginner,help:presets.club},'b1')
 let stop=0,away=0,again='',seen=0;const at=[0,0]
 while(!run.finished&&!again&&s[0]<120*120&&!(stop&&s[0]-stop>120*60)){
  let m=rider.ride(s);m[6]=help
  if(stop){
   // Somebody who presses the key of the leg about twice a second, and nothing else. Or does nothing.
   run.follow=line;m=empty();m[6]=help;const n=s[0]-stop
   if(legs&&n>60)m[8]=m[9]=n%80<20?1:0
   if(!away&&Math.hypot(s[1]-at[0],s[2]-at[1])>8)away=n/120
  }
  run.step(m)
  for(;seen<run.rec.events.length;seen++){const e=run.rec.events[seen];if(e.type===Happens.Refusal&&!stop){stop=s[0];at[0]=s[1];at[1]=s[2]}else if(stop&&(e.type===Happens.TakeOff||e.type===Happens.Refusal))again=(e.type===Happens.TakeOff?'over it':'another stop')+' after '+((s[0]-stop)/120).toFixed(0)+' s'}
 }
 assert(stop,'he stops at '+course.id)
 if(!legs){assert(!away&&!again,'without a leg he stands');continue}
 console.log(course.id,line?'on the line':'on his own','away after',away.toFixed(1)+' s,',again)
 assert(away&&away<10&&again,'a leg takes him away and back to the fence');rides++;if(again.startsWith('over'))over++
}
assert(over>=rides*.6,over+' of '+rides);console.log('After a stop the leg takes him round again:',over,'of',rides,'are over it at once.')
// In the ring the way back goes past the other fences. It led over one of them from more than a third of the places.
{
 let ways=0,over=0
 for(let site=0;site<stops.length;site++)for(const c of coursesAt(site)){
  if(c.mode===1||c.mode===2)continue
  for(const g of c.g){
   if(!g.k)continue
   const path=roundAgain([g.p[0]-3.3*g.d[0],g.p[1]-3.3*g.d[1]],g,undefined,false,undefined,undefined,8,false,c.g);ways++
   if(c.g.some(o=>o.k&&o.num!==g.num&&path.some(([u,v],i)=>{
    if(!i)return false
    const [a,b]=path[i-1],A=(a-o.p[0])*o.d[0]+(b-o.p[1])*o.d[1],B=(u-o.p[0])*o.d[0]+(v-o.p[1])*o.d[1]
    return A*B<=0&&A!==B&&Math.abs((u-o.p[0])*o.d[1]-(v-o.p[1])*o.d[0])<(o.w??4)/2+.4
   })))over++
  }
 }
 console.log('ways back in the ring',ways,'over another fence',over);assert(ways>1500&&over<ways*.02)
}
