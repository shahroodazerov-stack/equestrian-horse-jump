// The page after a dressage test names the movement that cost most and the best one, and has
// somebody to beat for every result.
import {strict as assert} from 'node:assert'
import {pct,test,type Mark} from '../../content/tests'
import {gp,practice,special} from '../../web/competition'
import {dearest,figureName,noteOf,testField,testWords} from '../../web/interface/test-words'
const reasons=['Straighten the line','Restore the rhythm','Prepare the requested aid','Rebalance earlier','Time the transition','Listen for the phrase','Omitted'],sheet=(f:(i:number)=>number):Mark[]=>test('gp',4).filter(m=>m.special!==99).map((m,i)=>({name:m.name,coef:m.coef,mark:f(i),reason:reasons[i%7],tick:i*900,metrics:[1,1,1,1,1]}))
const marks=sheet(i=>i===11?2:i===3?8.6:6+i%3*.4),me=(score:number)=>({name:'Elena Vardis',team:'GRE',horse:'Thalia',score}),rows=testField(gp,0,me(pct(marks))),said=testWords(marks,rows)
console.log(said);console.log(testWords(sheet(()=>8.1),rows))
assert.equal(dearest(marks),marks[11]);assert.ok(said.startsWith(figureName(marks[11].name)+', 2.0.'));assert.ok(said.includes('Best '+figureName(marks[3].name)+', 8.6.'));assert.ok(/With a 7 there (you are \d+(st|nd|rd|th)|it is \d\d\.\d%)\./.test(said))
assert.ok(!/·/.test(said));for(const r of reasons){assert.notEqual(noteOf(r),r);assert.ok(noteOf(r).length<20)}
for(const c of [gp,special,practice[1]])for(const score of [31,52,59.67,64,70,77,92]){
 const q=testField(c,0,me(score)),mine=q.find(r=>r.you)!;assert.equal(q.length,12);assert.deepEqual(q,testField(c,0,me(score)),'the same class every time')
 assert.ok(q.every((r,i)=>!i||q[i-1].faults!>=r.faults!));assert.equal(mine.place,1+q.filter(r=>r.faults!>score).length);if(score===92)assert.equal(mine.place,1)
}
const top=testField(gp,0,undefined).map(r=>r.faults!);console.log('the class:',top.join(' '));assert.ok(top[0]<84&&top[0]>74&&top.at(-1)!<60)
