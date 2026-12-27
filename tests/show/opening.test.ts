// The greeting before the bell: on every course there is a place where he can trot in, halt and
// bow with what the place is known for behind him, the lens sees him all the way, and he stands
// where he was meant to.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {coreFile,newest} from '../../web/riding-core'
import {free,open} from '../../web/show/ground'
import {Arrive} from '../../web/show/opening/arrive'
import {mark} from '../../web/show/opening/mark'
import {landmark,sightOf} from '../../web/show/opening/sights'
import {sight} from '../../web/show/replay/shots'
import {plant} from './planted'
const last=newest(0),riding=[21,25,last],cores=riding.map(v=>new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(v),import.meta.url))))
let n=0,courses=0,slowest=0,off=0,long=0,least=9
for(const site of stops.keys())for(const [k,plain] of coursesAt(site).entries()){
 // Every course of a place that is known for something, and some of all others.
 const c=visit(plain,site,0,stops[site].sand);if(n++%3&&!sightOf(c))continue
 if(c.mode!==0&&c.mode!==3||c.land)continue
 plant(c);courses++
 const where=`${stops[site].name} ${k}`,was=JSON.stringify(c),t0=performance.now(),m=mark(c)!;slowest=Math.max(slowest,performance.now()-t0)
 assert.ok(m,`${where}: no place to greet the jury`)
 assert.ok(free(c,m.lens[0],-m.lens[2])>.5,`${where}: the camera stands in something`)
 const which=courses%3,a=new Arrive(c,site%3,riding[which],m,which?neutral:undefined,cores[which])
 while(!a.greeted&&a.ticks<1400){
  a.tick(()=>{});const s=a.sample(1);if(a.ticks%20)continue
  least=Math.min(least,free(c,s[1],s[2]));assert.ok(free(c,s[1],s[2])>.6,`${where}: he trots into something`)
  for(const h of [.8,2.3]){const to=[s[1],h,-s[2]] as [number,number,number];assert.ok(Math.min(sight(c,m.lens,to),open(c,m.lens,to))>-.05,`${where}: hidden after ${(a.ticks/120).toFixed(1)} s`)}
 }
 const s=a.sample(1),miss=Math.hypot(s[1]-m.at[0],s[2]-m.at[1]);off=Math.max(off,miss);long=Math.max(long,a.ticks/120)
 assert.ok(a.greeted&&s[4]<.05,`${where}: he does not stand still`)
 assert.ok(miss<1.5,`${where}: ${miss.toFixed(1)} m beside his place`)
 assert.ok(a.salute>2.2&&a.salute<2.6,`${where}: the bell rings ${a.salute.toFixed(1)} s after his hand left the reins`)
 // What the place is known for is behind him, in the middle of the picture.
 const known=landmark(c)
 if(known){const to=Math.atan2(known.at[0]-m.lens[0],known.at[2]-m.lens[2]),him=Math.atan2(s[1]-m.lens[0],-s[2]-m.lens[2]);assert.ok(Math.abs(Math.sin(to-him))<.36,`${where}: ${(Math.asin(Math.sin(to-him))*57.3).toFixed(0)} degrees beside it`)}
 assert.equal(JSON.stringify(c),was,`${where}: the course has changed`)
}
console.log(`opening ${courses} courses, at most ${off.toFixed(2)} m beside the place, ${least.toFixed(2)} m free, ${long.toFixed(1)} s, slowest search ${slowest.toFixed(0)} ms`)
// Every venue has four drawn courses where there were more, so every third is looked at instead of every sixth.
assert.ok(courses>=36&&long<9.5,`${courses} courses, ${long.toFixed(1)} s`)
