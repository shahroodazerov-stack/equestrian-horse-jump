// The lap of honour that the player rides: once round the ring, clear of every fence and
// everything that is planted, for every way a hand may pull. Whoever does nothing is
// carried round, whoever pulls all the time never rides into anything, and nobody passes
// the winner.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {free} from '../../web/show/ground'
import {Reins,greets,hand,rests} from '../../web/show/honour/lap'
import {Marcher,bare,loose} from '../../web/show/honour/march'
import {circle} from '../../web/show/honour/round'
import {plant} from './planted'
assert.ok(hand(0)===0&&hand(greets)===0&&hand(1.1)>.9&&rests>greets)
const wasm=new WebAssembly.Module(readFileSync(new URL('../../public/ride26.wasm',import.meta.url))),version=26
let all=0,courses=0,laps=0,slowest=0,tight=99,near=99,rode=0
for(const site of stops.keys())for(const [k,plain] of coursesAt(site).entries()){
 if(all++%11&&site!==5)continue
 const c=visit(plain,site,0,stops[site].sand);if(c.mode!==0&&c.mode!==3||c.land)continue
 plant(c);free(c,0,0);courses++
 const where=`${stops[site].name} ${site}/${k}`,t=performance.now(),l=circle((x,y)=>free(c,x,y),1);slowest=Math.max(slowest,performance.now()-t)
 const turn=l.way.slice(1).reduce((n,p,i)=>{const a=l.way[Math.max(0,i-1)],b=l.way[i],w=Math.atan2(p[0]-b[0],p[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1]);return n+(i?Math.atan2(Math.sin(w),Math.cos(w)):0)},0)
 assert.ok(turn<-5.3,`${where}: not once round, ${turn.toFixed(1)}`)
 if(l.room<1.35)continue
 laps++;tight=Math.min(tight,l.room)
 if(laps%5!==1&&site!==5||rode>7)continue
 rode++
 // The winner goes his way, you are the second, and somebody comes behind you.
 for(const pull of [()=>0,(i:number)=>i%480<240?1:-1,(i:number)=>Math.sin(i/70)]){
  const three=[0,1,2].map(i=>new Marcher(wasm,bare(c),i,version,3,l,16+(2-i)*loose,i*23)),hands=three.map(()=>new Reins(c,l));let least=99,off=99
  for(let i=0;i<30*120;i++)for(const [j,m] of three.entries()){
   const s=m.run.s,ask=j===1?pull(i):0
   m.tick(j?three[j-1].at:undefined,()=>{},0,{turn:hands[j].turn(m.at,s,ask),most:Math.min(...three.map(q=>hands[j].most(q.at))),...(j===1?{pace:.6}:{})})
   off=Math.min(off,free(c,s[1],s[2]));if(j)least=Math.min(least,three[j-1].at-m.at)
   assert.ok(s[4]>2.4&&s[4]<8.5,`${where}: ${s[4].toFixed(1)} m/s after ${(i/120).toFixed(1)} s`)
  }
  assert.ok(off>.45,`${where}: ${off.toFixed(2)} m from a fence`);assert.ok(least>2.7,`${where}: ${least.toFixed(1)} m between two noses`)
  assert.ok(three[0].at>120,`${where}: only ${three[0].at.toFixed(0)} m in half a minute`);near=Math.min(near,off)
 }
}
console.log(`lap of honour: ${laps} of ${courses} courses all the way round, ${tight.toFixed(2)} m free, never nearer than ${near.toFixed(2)} m, slowest search ${slowest.toFixed(0)} ms`)
assert.ok(laps>=.55*courses)
