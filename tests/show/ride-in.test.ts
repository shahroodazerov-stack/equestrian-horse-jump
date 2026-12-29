// The opening of a class: the pair trots down the lane and through the gate of the arena,
// stops where the ride begins or turns towards it along the boards, and the camera inside the ring sees both all the time.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {isDrawn} from '../../content/drawn'
import {coursesAt,formerly,stops,visit} from '../../content/circuit'
import {floorOf,inside,shownIn} from '../../content/small'
import {neutral} from '../../content/horse'
import {coreFile,newest} from '../../web/riding-core'
import {entryOf} from '../../web/arena/entry'
import {RideIn,lasts,meets,noLane,porch} from '../../web/show/ride-in'
import {open} from '../../web/show/ground'
import {posted,sight} from '../../web/show/replay/shots'
import {plant} from './planted'
const core=(f:string)=>new WebAssembly.Module(readFileSync(new URL('../../public/'+f,import.meta.url))),last=newest(0),riding=[21,23,last],cores=[core('ride.wasm'),core('ride23.wasm'),core(coreFile(last))]
let n=0,courses=0,hidden=0,off=0,stopped=0,met=0,cut=0,away=0
// Every eighth course, and each one that was drawn for its own ring. A ring in its real size is only known to the ridings from 30 on.
// One place alone: its number behind the name of the test.
const one=process.argv[2]===undefined?undefined:Number(process.argv[2])
for(const site of stops.keys())if(one===undefined||one===site)for(const [k,plain] of [...formerly(site),...coursesAt(site).filter(isDrawn)].entries()){
 if(!isDrawn(plain)&&n++%8)continue
 // One from before a ring had its real size is shown where it has room.
 const c=shownIn(visit(plain,site,0,stops[site].sand));if(c.mode!==0&&c.mode!==3||c.land)continue
 plant(c);courses++
 const where=`${stops[site].name} ${k}`,fences=JSON.stringify(c),which=floorOf(c).outline?2:courses%3,far=which===2&&!noLane(c)?14:0,r=new RideIn(cores[which],c,site%3,riding[which],which===2?neutral:undefined,far),at=porch(c),after=meets(c),heard:number[]=[]
 let was=r.sample(1)[2],blocked=0
 assert.ok(noLane(c)?was<-64&&was>-66.6:was+far<-66&&was+far>-76,`${where}: he begins at ${was.toFixed(1)}`)
 while(r.ticks<(lasts+far/3.1)*120){
  r.tick(e=>heard.push(e.type))
  // Out of the bow he may drift back towards the gate by a finger or two.
  const s=r.sample(1);assert.ok(s[2]>=was-.03&&s[2]-was<.05,`${where}: a jump of ${(s[2]-was).toFixed(2)} m`);was=s[2]
  // Between the posts of the gate, whose opening is 5.4 m wide.
  if(s[2]<-58.6)assert.ok(Math.abs(s[1]-entryOf(c))<.8,`${where}: beside the gate`)
  // After the lane another lens has him: no tree and no post of the start line stands before him.
  if(r.ticks%30===0&&s[2]>-58){const to=[s[1],1.4,-s[2]] as [number,number,number];met++;if(posted(c,after,s[1],-s[2])||Math.min(sight(c,after,to),open(c,after,to))<0)cut++;if(Math.sin(s[3])*(after[0]-s[1])+Math.cos(s[3])*(-after[2]-s[2])<0)away++}
  if(r.ticks%30===0&&s[2]>-76){const to=[s[1],1.4,-s[2]] as [number,number,number];if(Math.min(sight(c,at,to),open(c,at,to))<0)blocked++}
 }
 const s=r.sample(1),by=c.spawn[0]-entryOf(c)
 if(Math.abs(by)<2.8&&c.spawn[1]<-40){
  off=Math.max(off,Math.hypot(s[1]-c.spawn[0],s[2]-c.spawn[1]))
  // On his own feet he comes to a halt in three steps and not at once.
  assert.ok(s[4]<(which===2?1:.4),`${where}: he still goes ${s[4].toFixed(1)} m/s`);stopped++
 }else{
  // On his way to the start line, inside the boards.
  assert.ok(s[4]>(noLane(c)?1:2)&&s[2]>-58.6&&Math.abs(s[1])<floorOf(c).half-.3,`${where}: at ${s[1].toFixed(1)}, ${s[2].toFixed(1)} with ${s[4].toFixed(1)} m/s`)
  // In a hall he goes where there is room.
  if(floorOf(c).outline)assert.ok(inside(floorOf(c),s[1],-s[2])>1,`${where}: beside the boards`);else assert.ok((s[1]-entryOf(c))*by>-.3,`${where}: he turns away from the start`)
 }
 // At a walk four hooves come down where eight do at a trot.
 assert.ok(heard.filter(t=>t===1).length>(noLane(c)?16:30)&&heard.every(t=>[1,13].includes(t)),`${where}: ${heard.filter(t=>t!==1)}`)
 assert.equal(JSON.stringify(c),fences);if(blocked>2)hidden++
}
if(one!==undefined){console.log(`ride in: ${courses} courses of ${stops[one].name}, ${hidden} with something in the way`);process.exit()}
assert.ok(courses>40&&stopped>5&&off<1.2,`stops ${off.toFixed(2)} m from the place`);assert.ok(hidden<=courses*.05,`${hidden} of ${courses} openings are hidden by something`)
assert.ok(cut<=met*.03,`something stands before him in ${cut} of ${met} pictures after the gate`);assert.ok(away<=met*.1,`he rides away from the lens in ${away} of ${met}`)
console.log(`ride in: ${courses} courses, stops within ${off.toFixed(2)} m, ${hidden} with something in the way`)
