// Behind the finish of the country: on every course he comes back to a walk on mown ground, meets
// nothing, and both lenses stand free, over the ground, and see him all the time. In the last
// picture he is small, and one sees the land and the sky.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {trails} from '../../content/country'
import {neutral} from '../../content/horse'
import {packAssists,presets} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {countryCrane,countryLens,crane,face,pullUp} from '../../web/show/finish/country'
import {RideOut} from '../../web/show/way-out'
import {inWater,relief} from '../../web/wild-relief'
const version=newest(2),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)))
let rode=0,off=0,slowest=0
for(const c of trails){
 const g=relief(c)!,f=c.g.at(-1)!,run=new Run(wasm,c,0,packAssists(presets.club,version),0,0,undefined,{version,mount:{...neutral}}),man=new Rider(c,skills.good,'2')
 while(!run.finished&&run.s[0]<120*c.limit*1.6)run.step(man.ride(run.s))
 run.finish(run.finished?0:6);const s=run.s
 if(s[29]!==1){console.log(c.land,'did not get home');continue}
 const kept=JSON.stringify(run.rec.result),t0=performance.now(),path=pullUp(c,s[1],s[2],s[3],g),t1=performance.now(),long=countryLens(c,path,g),t2=performance.now(),high=countryCrane(c,path,g);slowest=Math.max(slowest,t2-t1,performance.now()-t2,t1-t0)
 assert.ok(long,`${c.land}: no long lens`);assert.ok(high,`${c.land}: no crane`)
 const out=new RideOut(run,c,path);let was:readonly number[]|undefined,wide=0
 while(out.at<crane[1]){
  out.tick(()=>{});const where=`${c.land} after ${out.at.toFixed(1)} s`,near=g.near(s[1],s[2]);wide=Math.max(wide,near)
  assert.ok(near<10.5&&!inWater(c,s[1],s[2]),`${where}: ${near.toFixed(1)} m beside the mown ground`)
  for(const q of c.g)if(!q.k)for(const k of [1,-1])assert.ok(Math.hypot(s[1]-q.p[0]-k*q.d[1]*q.w/2,s[2]-q.p[1]+k*q.d[0]*q.w/2)>1,`${where}: against a post`)
  const him=[s[1],s[33]+1.6,-s[2]],clear=(at:readonly number[],what:string)=>{
   const d=Math.hypot(him[0]-at[0],him[2]-at[2]);assert.ok(d>3.4,`${where}: ${d.toFixed(1)} m before ${what}`)
   assert.ok(at[1]>g.height(at[0],-at[2])+1.2,`${where}: ${what} is in the ground`)
   for(let k=.1;k<.95;k+=.1)assert.ok(at[1]+(him[1]-at[1])*k>g.height(at[0]+(him[0]-at[0])*k,-at[2]-(him[2]-at[2])*k)+.1,`${where}: a hill before ${what}`)
  }
  if(out.at>=face[0]&&out.at<face[1])clear(long!.at,'the long lens')
  if(out.at>=crane[0]){
   const e=high!.see(out.at,s[1],s[2]);clear(e.at,'the crane');assert.ok([...e.at,...e.to,e.fov,e.away].every(Number.isFinite),where)
   if(was)assert.ok(Math.hypot(...e.at.map((v,i)=>v-was![i]))*120<6,`${where}: the crane jumps`);was=e.at
  }
 }
 // The last picture: he is in its lower half, small, and above the land there is sky.
 const last=high!.see(crane[1],s[1],s[2]),flat=(p:readonly number[])=>Math.hypot(p[0]-last.at[0],p[2]-last.at[2]),down=(p:readonly number[])=>Math.atan2(last.at[1]-p[1],flat(p)),mid=down(last.to),half=last.fov*Math.PI/360,row=(a:number)=>.5+Math.tan(a-mid)/Math.tan(half)/2,seat=row(down([s[1],s[33]+1.4,-s[2]])),sky=row(0)
 assert.ok(seat>.58&&seat<.86,`${c.land}: he stands at ${seat.toFixed(2)} of the last picture`);assert.ok(sky>.14&&sky<.45,`${c.land}: the horizon lies at ${sky.toFixed(2)}`)
 assert.ok(s[4]<4.2,`${c.land}: ${s[4].toFixed(1)} m/s at the end`);assert.equal(JSON.stringify(run.rec.result),kept);off=Math.max(off,wide);rode++
 if(process.env.SAY)console.log(c.land,'he',seat.toFixed(2),'horizon',sky.toFixed(2),'up',(last.at[1]-s[33]).toFixed(1),'away',last.away.toFixed(0),'lens',long!.at.map(v=>v.toFixed(0)).join(' '),long!.near.toFixed(1),'widest',wide.toFixed(1),'v',s[4].toFixed(1),'finish',f.p.map(v=>v.toFixed(0)).join(' '),'crane',high!.see(crane[0],s[1],s[2]).at.map(v=>v.toFixed(0)).join(' '))
}
console.log(`finish in the country: ${rode} of ${trails.length} courses, at most ${off.toFixed(1)} m from the track, slowest search ${slowest.toFixed(0)} ms`)
assert.ok(rode>=6)
