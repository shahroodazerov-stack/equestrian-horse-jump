// The water that a horse throws up in the country: it follows from the steps of the ride alone,
// so a jump in the replay shows the same. It comes out of water and never off dry land, stands as
// high as it should, is down again in time and stays within what was set aside for it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {trails,waterAt} from '../../content/country'
import {groundAt} from '../../content/courses'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {setWorld} from '../../web/physics/module'
import {castsOf,lasts,limit,listed,share,slots,way,type Cast} from '../../web/nature/plunge'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import type {Impression} from '../../web/footing'
import {sampleGround} from '../../tools/riding/sample'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const version=newest(2),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version).replace('./',''))),skill=skills.good
const steps=(r:Run)=>(r as unknown as {contacts:Impression[]}).contacts
const same=(a:Cast[],b:Cast[],what:string)=>assert.deepEqual(a,b,what)
for(const land of ['alps','autumn','shore']){
 const c=trails.find(t=>t.land===land)!,r=new Run(wasm,c,0,packAssists(skill.help),0,3,undefined,{version,mount:{...neutral,...traitsOf(0)},ground:sampleGround(c)}),rider=new Rider(c,skill,1)
 const kept=new Map<number,Cast[]>(),seen=new Map<number,Cast>();let most=0,few=0,draws=0,out=0,walls=0,top=0,shed=0
 while(!r.finished&&r.s[0]<120*c.limit*1.8){
  r.step(rider.ride(r.s));const t=r.s[0],all=castsOf(c,steps(r),t,r.s),l=listed(all,false),low=listed(all,true)
  most=Math.max(most,l.triangles);few=Math.max(few,low.triangles);draws=Math.max(draws,l.draws);if(!all.length)assert.equal(l.draws,0);out+=Number(!all.length)
  assert.ok(l.on.length<=slots&&l.drops<=limit.high&&low.drops<=limit.low);if(l.on.length<all.length)shed++
  // Most of what one sees is there: only at its very end something may give way.
  for(const q of all){
   const deep=(waterAt(c,q.x,q.v)??-9)-groundAt(c,q.x,q.v)
   if(q.kind<2)assert.ok(deep>.01,`${land} ${t}: water flies off dry land`);else assert.ok(deep<=.03&&share(q,false).drops<200,'only drips fall on land')
   assert.ok(t-q.tick<=lasts&&q.life<=1.6);if(q.landing&&!seen.has(q.seed)){walls++;for(let i=0;i<=20;i++)top=Math.max(top,...[.2,.3,.4,.5].map(s=>way(q,i/20,0,q.side,s,1.1).up))}
  }
  // A hoof opens the water where it meets it, and it is the same splash when he stands on the bed a tenth of a second
  // later: it neither goes out nor starts anew nor jumps to another place.
  const now=new Map(all.filter(q=>q.landing).map(q=>[q.seed,q]))
  for(const [k,q] of now){const o=seen.get(k);if(o)assert.ok(Math.hypot(q.x-o.x,q.v-o.v)<.35&&Math.abs(q.tick-o.tick)<4,`${land} ${t}: the splash jumps ${Math.hypot(q.x-o.x,q.v-o.v).toFixed(2)} m, ${(q.tick-o.tick).toFixed(1)} ticks`);seen.set(k,q)}
  for(const [k,q] of seen)if(!now.has(k)){assert.ok(t-q.tick>.9*120*q.life,`${land} ${t}: a splash goes out after ${(t-q.tick).toFixed(0)} ticks`);seen.delete(k)}
  if(all.length&&t%97===0)kept.set(t,all)
 }
 // High: boots or more. Not a fountain.
 if(land!=='shore')assert.ok(walls>=4&&top>1.1&&top<3.2,`${land}: ${walls} walls, ${top.toFixed(2)} m`)
 assert.ok(out>r.s[0]*.7,'most of the way nothing is drawn');assert.ok(most<=60000&&draws<=3,`${most} triangles`);assert.ok(few<=most*.3,`Performance ${few}`)
 // A jump into the middle, backwards and forwards.
 const ride=structuredClone(r.finish(r.finished?0:6));ride.c=c;const again=new Run(wasm,c,0,ride.help,0,3,ride)
 for(const t of [...kept.keys()].sort((a,b)=>b*7919%101-a*7919%101).slice(0,24)){again.seek(t);same(castsOf(c,steps(again),t,again.s),kept.get(t)!,`${land}: a jump to ${t} shows other water`)}
 console.log(land,'most triangles',most,'Performance',few,'walls',walls,'highest tongue',top.toFixed(2),'m, moments compared',Math.min(24,kept.size),'ticks where the oldest gave way',shed)
}
// Whatever leaves the surface comes back to it, and nothing starts below it.
const q:Cast={tick:0,x:0,v:0,y:0,dir:0,speed:9,u:6.5,carry:3,mass:1,side:1,seed:.3,kind:0,opens:.15,life:1.55,landing:true}
for(const w of [-1,1])for(let a=0;a<=1;a+=.1)for(let b=0;b<=1;b+=.25){
 let was=0,high=0;for(let t=0;t<=1.6;t+=1/60){const p=way(q,a,b,w,t);if(t<=b*q.opens)assert.ok(Math.abs(p.up)<1e-9);if(t<.2)assert.ok(p.up>-1e-6);high=Math.max(high,p.up);was=p.up}
 assert.ok(was<0,'it is down again');assert.ok(high>.03)
}
