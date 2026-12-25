// The lap of honour that the player rides: once round the ring, and where the fences leave no
// way the crew has opened one. Along the stand on the few courses that have none even then. Clear of every fence and everything that is planted, for every
// way a hand may pull. Whoever does nothing is carried round, whoever pulls all the time
// never rides into anything, and nobody passes the winner.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorOf} from '../../content/small'
import {free} from '../../web/show/ground'
import {Reins,cheers,greets,hail,hailing,rests,rides} from '../../web/show/honour/lap'
import {Marcher,bare,loose} from '../../web/show/honour/march'
import {bedOf,fresh} from '../../web/show/honour/carry'
import {also,cleared,emptied} from '../../web/show/honour/crew'
import {enough,infront,lane,parade,post,stride} from '../../web/show/honour/place'
import {about,bendAt} from '../../web/show/honour/round'
import {coreFile,newest} from '../../web/riding-core'
import {plant} from './planted'
import {lasts,wayOf} from '../../web/people/ride-moments'
// One greeting is over before the next may begin, and two in a row are never the same, whoever rides. The lens before him
// goes back over his shoulder while he is still at it.
assert.ok(rests>cheers&&cheers>=lasts.stand&&cheers>greets)
for(let who=0;who<6;who++){const five=[0,1,2,3,4].map(n=>wayOf(who,n));assert.equal(new Set(five).size,5);assert.equal(wayOf(who,5),five[0]);assert.notEqual(five[4],five[0])}
const version=newest(0),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)))
let asked=0,found=0,all=0,courses=0,laps=0,paris=0,halls=0,slowest=0,tight=99,bend=99,near=99,taken=0,raked=0,shaded=0,rode=0,sides=0,opened=0,most=0
for(const site of stops.keys())for(const [k,plain] of coursesAt(site).entries()){
 if(all++%11&&site!==5)continue
 const c=visit(plain,site,0,stops[site].sand);if(c.mode!==0&&c.mode!==3||c.land)continue
 plant(c);free(c,0,0);courses++;if(site===5)halls++
 const where=`${stops[site].name} ${site}/${k}`,t=performance.now(),free_=about(c,1)??about(c,-1),crew=free_?undefined:emptied(c,1),round=free_??crew?.lane;slowest=Math.max(slowest,performance.now()-t)
 let on=c
 let l=round
 if(round){
  assert.ok(crew?crew===emptied(c,1):round===about(c,round.side),'it is looked for once')
  if(crew){
   // Few enough go that it is still the course of today, and none of the others is touched. One of six may go where they practise.
   const stage=cleared(c,crew,parade(crew.course,1,3).slots[0]),stays=c.g.filter(g=>!stage.gone.includes(g));on=stage.course;opened++;most=Math.max(most,stage.gone.length)
   assert.deepEqual(on.g,stays,where);assert.ok(stage.gone.length<=Math.max(8,c.g.filter(g=>g.k).length/2+2)&&stays.filter(g=>g.k).length>=Math.min(6,c.g.filter(g=>g.k).length-1),`${where}: ${stage.gone.length} fences go`);for(const g of stage.gone)assert.ok(free(c,...g.p)<.6&&free(on,...g.p)>free(c,...g.p),`${where}: the ring of the round has changed`)
  }
  // Where the lens stands on its tripod for the first picture, nothing is left before it.
  {const stage=cleared(c,crew??{course:c,lane:round,gone:[],stuff:[]},parade(on,1,3).slots[0]),at=post(stage.course,round,26,56),more=infront(stage.course,at,round,26,56),shot=also(c,stage,more)
  taken=Math.max(taken,more.length);assert.ok(more.length<=5,`${where}: ${more.length} fences before the lens`);assert.equal(infront(shot.course,at,round,26,56).length,0,where);assert.ok(shot.gone.length===stage.gone.length+more.length&&stage.stuff.every(t=>shot.stuff.includes(t)),where)
  // Where they stood the sand is raked with ground of the ring on which no fence stands or stood.
  const beds=shot.gone.map(bedOf),held=[...beds,...shot.course.g.map(bedOf)],sand=floorOf(shot.course)
  for(const b of beds){
   const [x,v]=fresh(b,held,sand),middle=[b.x+x,b.v+v];raked++
   if(held.some(q=>q!==b&&Math.abs((middle[0]-q.x)*q.d[0]+(middle[1]-q.v)*q.d[1])<q.far+.3&&Math.abs((middle[0]-q.x)*q.d[1]-(middle[1]-q.v)*q.d[0])<q.wide+.3))shaded++
   assert.ok(Math.abs(middle[0])<sand.half&&middle[1]<sand.north&&middle[1]>-sand.south,`${where}: raked with ground from outside the ring`)
  }}
  const turn=round.way.slice(1).reduce((n,p,i)=>{const a=round.way[Math.max(0,i-1)],b=round.way[i],w=Math.atan2(p[0]-b[0],p[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1]);return n+(i?Math.atan2(Math.sin(w),Math.cos(w)):0)},0)
  assert.ok(turn<-5.3,`${where}: not once round, ${turn.toFixed(1)}`)
  laps++;if(site===5)paris++;tight=Math.min(tight,round.room);bend=Math.min(bend,...round.way.map((_,i)=>bendAt(round.way,i)))
  if(laps%5!==1&&site!==5&&!(crew&&opened%6===1)||rode>9)continue
  rode++
 }else{
  l=[lane(c,1),lane(c,-1)].sort((a,b)=>b.room-a.room)[0]
  if(l.room<enough||sides>3)continue
  sides++
 }
 const long=round?30:rides(l!.way.length*stride-42)
 // The winner goes his way, you are the second, and somebody comes behind you.
 for(const pull of [()=>0,(i:number)=>i%480<240?1:-1,(i:number)=>Math.sin(i/70)]){
  const three=[0,1,2].map(i=>new Marcher(wasm,bare(c),i,version,3,l!,16+[18.3,10.5,0][i],i*23)),hands=three.map(()=>new Reins(on,l!));let least=99,off=99
  for(let i=0;i<long*120;i++)for(const [j,m] of three.entries()){
   const s=m.run.s,ask=j===1?pull(i):0
   m.tick(j?three[j-1].at:undefined,()=>{},0,{turn:hands[j].turn(m.at,s,ask),most:Math.min(...three.map(q=>hands[j].most(q.at))),gap:loose(j===2),...(j===1?{pace:.6}:{})})
   off=Math.min(off,free(on,s[1],s[2]));if(j)least=Math.min(least,three[j-1].at-m.at)
   assert.ok(s[4]>2.4&&s[4]<8.5,`${where}: ${s[4].toFixed(1)} m/s after ${(i/120).toFixed(1)} s`)
  }
  // Wherever he greets the stand the lens before him stands on free sand, and nothing is between them.
  if(round&&three[1].at>0)for(let d=20;d<150;d+=5){asked++;const k=hailing(on,l!,d);if(!k)continue;const p=[l!.way[Math.round(d/stride)][0],l!.way[Math.round(d/stride)][1]],e=hail(l!,d,Float32Array.of(0,p[0],p[1],0),k,false);found++;assert.ok(free(on,e.at[0],-e.at[2])>.4&&e.fov>12&&e.fov<48,`${where}: the lens before him at ${d} m`)}
  assert.ok(off>.7,`${where}: ${off.toFixed(2)} m from a fence`);assert.ok(least>2.7,`${where}: ${least.toFixed(1)} m between two noses`)
  assert.ok(three[0].at>34+long*4,`${where}: only ${three[0].at.toFixed(0)} m in ${long.toFixed(0)} seconds`);near=Math.min(near,off)
 }
}
console.log(`lap of honour: ${laps} of ${courses} courses all the way round (${paris} of ${halls} in Paris, ${opened} opened by the crew, at most ${most} fences, and ${taken} more before the lens), ${sides} ridden along the stand, ${tight.toFixed(2)} m free, no bend under ${bend.toFixed(1)} m, never nearer than ${near.toFixed(2)} m, slowest search ${slowest.toFixed(0)} ms`)
console.log(`sand raked over ${raked} times, ${shaded} with the shade of another fence`);assert.ok(shaded<=.02*raked)
console.log(`a lens before him in ${found} of ${asked} places`);assert.ok(found>.7*asked);assert.ok(laps>=.9*courses);assert.ok(halls>3&&paris===halls)
