// Across the country the way back to a missed fence leads round the others. It went over another
// fence from 127 of 1350 places, most often the other choice at the same number, and a stop there counts.
import {strict as assert} from 'node:assert'
import {trails} from '../../content/country'
import {roundAgain} from '../../web/ride/round-again'
let ways=0;const over:string[]=[]
for(const c of trails)for(const [i,g] of c.g.entries()){
 if(!g.k)continue
 for(const [past,aside,moving] of [[-3,0,false],[6,3,true],[6,-3,true],[25,8,true],[25,-8,true]] as const){
  const path=roundAgain([g.p[0]+g.d[0]*past+g.d[1]*aside,g.p[1]+g.d[1]*past-g.d[0]*aside],g,c.g,moving,Math.atan2(g.d[0],g.d[1]))
  ways++
  const met=c.g.find(o=>o!==g&&o.k&&path.some(([u,v],k)=>{
   if(k<6)return false // where he stands is not for the way to choose
   const [q,r]=path[k-1]!,along=((u-q)*o.d[0]+(v-r)*o.d[1])/(Math.hypot(u-q,v-r)||1),a=u-o.p[0],b=v-o.p[1]
   if(o.num===g.num&&along>.9)return false // the first part of the same combination, jumped again
   return Math.abs(a*o.d[0]+b*o.d[1])<1.6&&Math.abs(a*o.d[1]-b*o.d[0])<(o.w??4)/2+.5
  }))
  if(met)over.push(`${c.id} ${i} over ${c.g.indexOf(met)}`)
 }
}
assert.ok(!over.length,over.join(', '))
console.log(`${ways} ways back, ${over.length} over another fence`)
