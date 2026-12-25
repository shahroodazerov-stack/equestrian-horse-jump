// The way of a dressage test, for somebody new. He steers along what lies on the sand and drifts off
// the big circle for some seconds. The judge has then not seen a whole circle when he is back at the
// letter. The way goes on round, and he gets on with his test. Along the figure alone, which ends at the
// letter, he turned about that letter.
import {strict as assert} from 'node:assert'
import {module31,rideTest} from '../../tools/riding/dressage'
import {follows} from '../../tools/riding/follows'
import {ahead} from '../../web/interface/way-ahead'
import {followTest} from '../../web/ride/court'
const wasm=module31()
function ride(line:boolean,seed:number){
 const base=follows('club',seed);let circle=0
 const q=rideTest(wasm,'test',(s,j,m,x,c)=>{
  base(s,j,m,x,c);const round=m.name.includes('20 m circle');if(round)circle++
  // For some seconds he turns much too tightly.
  const off=round&&circle>240&&circle<240+seed*100
  x[0]=off?-.5:followTest(s,line?{...m,path:ahead(j)}:m,j.j)
 },{seed})
 return {...q,circle:circle/120}
}
for(const seed of [5,7]){
 const [on,off]=[ride(true,seed),ride(false,seed)]
 console.log(seed,`circle ${on.circle.toFixed(0)} s along the line, ${off.circle.toFixed(0)} s along the figure, ${on.score.toFixed(1)} %`)
 assert.ok(on.done&&on.circle<off.circle-5&&on.circle<30)
}
