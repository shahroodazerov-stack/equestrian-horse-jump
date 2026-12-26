// What is planted at the feet of the fences (web/nature/feet.ts): on dry ground, beside the flags of every fence and never
// between them, no taller than a man, and at nearly every fence of the eight lands.
import assert from 'node:assert/strict'
import '../../web/country-fence'
import {trails,inWater} from '../../content/country'
import {feetOf} from '../../web/nature/feet'
import {kinds} from '../../web/nature/company-shapes'
import {relief} from '../../web/wild-relief'
let all=0
for(const c of trails){
 const r=relief(c)!,list=feetOf(r),own=c.g.filter(g=>g.num&&g.k>=3&&g.k!==7&&g!==c.g.at(-1)),bare=own.filter(g=>!c.fords?.includes(g.num)&&!list.some(f=>f.g===g&&kinds[f.kind].tall*f.s>.7))
 all+=list.length;// Where two ways run side by side past one flag nothing may stand between them.
 assert.ok(bare.length<=3,`${c.land}: ${bare.length} fences stand naked: ${bare.map(g=>g.num)}`)
 for(const f of list){
  const say=`${c.land} fence ${f.g.num}: ${f.kind}`;assert.ok(kinds[f.kind],say)
  assert.ok(!inWater(c,f.x,f.v),say+' stands in the water');assert.ok(kinds[f.kind].tall*f.s<2.3,say+' is too tall')
  {const g=f.g,x=(f.x-g.p[0])*g.d[1]-(f.v-g.p[1])*g.d[0],z=-((f.x-g.p[0])*g.d[0]+(f.v-g.p[1])*g.d[1]),r=kinds[f.kind].wide*f.s*.5;assert.ok(x<0||z<-.09-r||Math.abs(x-g.w/2-.64)>.25+r,say+' hides the number')}
  for(const g of c.g)if(g.k){const x=f.x-g.p[0],v=f.v-g.p[1];assert.ok(Math.abs(x*g.d[1]-v*g.d[0])>=g.w/2||Math.abs(x*g.d[0]+v*g.d[1])>=(g===f.g?.1:6),say+' in the line of fence '+g.num)}
 }
}
console.log(`feet: ${all} plants at the fences of ${trails.length} lands`)
