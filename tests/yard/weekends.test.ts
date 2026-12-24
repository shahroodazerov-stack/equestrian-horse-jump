// Six shows in a row, ten careers, two horses in each. What the evening finds, what
// is right and what Monday offers never comes three times running, and all four
// findings and all three answers come up.
import assert from 'node:assert/strict'
import {again,weekends} from '../../tools/yard/weekends'
import {cares,finds} from '../../web/yard/evening'

const many=Array.from({length:10},(_,i)=>weekends(i+1,6))
for(const [i,t] of many.entries()){
 assert.ok(t.nights.length>=10,`Career ${i+1} has an evening at each show: ${t.nights.length}`);assert.equal(t.mondays.length,12)
 for(const [n,q] of again(t).entries())for(const k of ['finds','right','first'] as const)assert.ok(q[k]<3,`Career ${i+1}, horse ${n+1}, ${k} ${q[k]} times running:\n${t.lines.join('\n')}`)
 // Each evening is a decision: the best energy and the best back never lie in one row.
 for(const q of t.nights){const top=(k:0|1)=>cares.reduce((a,b)=>q.row[b][k]>q.row[a][k]?b:a);assert.notEqual(top(0),top(1))}
}
const all=many.flatMap(t=>t.nights);for(const f of finds)assert.ok(all.filter(q=>q.find===f).length>5,f);for(const c of cares)assert.ok(all.filter(q=>q.right===c).length>3,c)
console.log('Six weekends:',all.length,'evenings,',finds.map(f=>f+' '+all.filter(q=>q.find===f).length).join(', '))
