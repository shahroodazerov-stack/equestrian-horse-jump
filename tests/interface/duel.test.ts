// Two riders in turns: who has won, who goes first, and that the same course waits for both.
import assert from 'node:assert/strict'
import {begin,compare,heights,next,other,put,restored,saddle,winner,type Setup} from '../../web/interface/duel'
import {hash} from '../../web/sim'
import type {Ride} from '../../web/vault'
const setup:Setup={sides:[{name:'Anna',horse:0,help:'guided'},{name:'Tom',horse:2,help:'expert'}],site:5,tall:120}
const ride=(score:number,time:number,status=1)=>({result:{score,time,status}}) as Ride
assert.ok(compare(ride(0,50),ride(4,40))<0,'A rail costs more than ten seconds');assert.ok(compare(ride(4,40),ride(4,40.01))<0);assert.equal(compare(ride(0,40.001),ride(0,40.004)),0,'Level on the board is level')
assert.ok(compare(ride(8,60),ride(0,10,4))<0,'Whoever comes home beats him who does not');assert.equal(compare(ride(4,1,4),ride(0,9,6)),0)
const d=begin(setup),first=d.course
assert.equal(saddle(d),0);assert.equal(winner(d),undefined);assert.equal(other(d,'GRE','x'),undefined)
put(d,ride(0,48));assert.equal(winner(d),undefined);next(d)
assert.equal(saddle(d),1);assert.equal(hash(d.course),hash(first),'The same fences');assert.equal(d.course.id,first.id);assert.equal(d.course.circuit!.mount,2,'on his own horse')
assert.deepEqual(other(d,'GRE','Thalia'),{name:'Anna',team:'GRE',horse:'Thalia',faults:0,time:48})
put(d,ride(4,44));assert.equal(winner(d),0);assert.deepEqual(d.wins,[1,0]);next(d)
assert.deepEqual([d.round,saddle(d),d.done.length],[2,0,0],'The winner goes first, the other one knows what there is to beat')
put(d,ride(4,44));next(d);put(d,ride(0,47));assert.equal(winner(d),1);next(d);assert.equal(saddle(d),1);assert.deepEqual(d.wins,[1,1])
// Level twice: nobody has the last word twice.
put(d,ride(0,45));next(d);put(d,ride(0,45));assert.equal(winner(d),-1);assert.deepEqual(d.wins,[1,1]);next(d);assert.equal(saddle(d),0)
for(const tall of heights){const c=begin({...setup,tall}).course;assert.ok(c.len>200&&c.len<520,'A short course: '+c.len);assert.ok(Math.abs(Math.max(...c.g.filter(g=>g.k).map(g=>g.h))-tall/100)<.11)}
assert.deepEqual(restored(JSON.stringify(setup),['a','b']),setup);for(const bad of [null,'','{}','7',JSON.stringify({...setup,site:99}),JSON.stringify({...setup,sides:[]})])assert.equal(restored(bad,['a','b']).sides[1].name,'b')
console.log('Two riders: the better one goes first, the other one sees what there is to beat')
// A name is words on a page, whatever somebody types or an old save holds.
assert.deepEqual(restored(JSON.stringify({...setup,sides:[{...setup.sides[0],name:'<i>A&B'},{...setup.sides[1],name:'<b>'}]}),['a','b']).sides.map(s=>s.name),['iAB','b'])
