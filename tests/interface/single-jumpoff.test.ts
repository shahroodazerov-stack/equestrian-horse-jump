// A Grand Prix ridden on its own, outside the career: whoever is clear comes back over
// fences of the round before, at the same height, and after that the class is over.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {len,type Course} from '../../content/courses'
import {jumpOffOf} from '../../web/interface/first-class'
import {field,twoRounds} from '../../web/show'
const fences=(c:Course)=>c.g.filter(g=>g.k),top=(c:Course)=>Math.max(...c.g.filter(g=>g.k===1).map(g=>g.h))
stops.forEach((stop,site)=>{
 const first=visit(coursesAt(site)[0],site,0,stop.sand),off=jumpOffOf(first),known=fences(first)
 assert.ok(twoRounds(first)&&!twoRounds(off),stop.city+': after the jump-off the class is over')
 assert.ok(fences(off).length>=5&&fences(off).length<known.length,stop.city+': the jump-off is shorter')
 // One of them may be new, as the plan allows it for some rings.
 const strange=fences(off).filter(g=>!known.some(q=>len(q.p,g.p)<.6));assert.ok(strange.length<=1,`${stop.city}: ${strange.length} fences were not in the first round`)
 assert.ok(Math.abs(top(off)-top(first))<.05,stop.city+': the height stays')
 assert.deepEqual(off.circuit,first.circuit)
 assert.ok([1,2,3].some(day=>field(first,0,day,off).some(q=>q.off)),stop.city+': somebody else comes back on one of three days')
})
// The rounds of a career keep their names: the small Grand Prix has two rounds too.
const named=(id:string)=>twoRounds({id} as Course)
assert.deepEqual(['masters5','masters105','masters5h160','masters5h160x','masters105s','masters5sh120','night105h120','nights105h120'].filter(id=>!named(id)),[])
assert.deepEqual(['masters5jh140','masters105jh145','masters5sjh120','night105jh120','nights105jh120','gp5s','gp5mjh120','challenge5'].filter(named),[])
console.log('A single Grand Prix goes to a jump-off over its own fences')
