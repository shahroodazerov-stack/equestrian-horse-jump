// How often a round of the board can be found as a real ride, and how long that takes.
//   node_modules/.bin/tsx tools/four/seen.ts [finals 6] [height 130] [from 0] [tries 48]
import {find} from '../../web/career/watch/find'
import {finalOf,fresh} from '../../web/four/final'
import {horseIn,rides,rivalRound} from '../../web/four/rules'
import {newest} from '../../web/riding-core'
import {wasm} from '../riding/round'
const [n=6,tall=130,from=0,tries=48]=process.argv.slice(2).map(Number),sites=[5,9,16,20];let all=0,hit=0,ms=0,most=0
const by:Record<number,[number,number]>={}
for(let k=from;k<from+n;k++){
 const f=finalOf({...fresh(k*31+7,k%6),tall,site:sites[k%4]})
 f.four.forEach((q,i)=>{for(let at=0;at<rides;at++){
  if(q.skill===undefined||(k+i+at)%3)continue
  const h=f.four[horseIn(at,i)].horse,r=rivalRound(q,h,!at,f.course,f.seed+at*97+i*13+1);if(r.status!==1)continue
  const t=performance.now(),got=find(f.course,{faults:r.faults,time:r.time,status:0},h.mount,undefined,`${f.seed}/${at}/${i}`,tries,{core:wasm(),version:newest(0)}),took=performance.now()-t
  all++;ms+=took;most=Math.max(most,took);if(got)hit++;const b=by[r.faults]??=[0,0];b[1]++;if(got)b[0]++
  console.log(q.name,h.name,r.faults,r.time,got?`found after ${got.tries}, ${(100*(got.stretch-1)).toFixed(1)} %`:'nothing',Math.round(took)+' ms')
 }})
}
console.log(`${hit} of ${all}, ${Math.round(ms/all)} ms each, at most ${Math.round(most)}`,JSON.stringify(by))
