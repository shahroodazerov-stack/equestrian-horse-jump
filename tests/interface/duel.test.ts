// Two riders in turns: who has won, who goes first, and that the same course waits for both.
import assert from 'node:assert/strict'
import {begin,champion,choices,compare,heights,next,other,put,restored,saddle,winner,type Setup} from '../../web/interface/duel'
import {parts,surname} from '../../web/interface/names'
import type {Line} from '../../web/show'
import {comment} from '../../web/show/commentary'
import {fromSingle} from '../../web/show/from-single'
import {en} from '../../web/show/lines/en'
import type {Moment} from '../../web/show/moments'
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
// The first with three rounds has won the match, and he goes first in the next one.
{
 const m=begin(setup);let n=0
 for(;champion(m)===undefined&&n<9;n++){put(m,ride(0,48));next(m);put(m,ride(0,n===1?49:47));if(champion(m)===undefined)next(m)}
 assert.deepEqual([n,m.wins,champion(m)],[4,[1,3],1]);const again=begin(setup,champion(m));assert.deepEqual([saddle(again),again.wins,again.course.circuit!.mount],[1,[0,0],2])
}
// The one who has lost chooses: another city, or the same one ten centimetres higher.
{
 const m=begin(setup),city=(site:number)=>m.course.circuit!.site===site;assert.deepEqual(choices(m),[]);put(m,ride(0,48));next(m);put(m,ride(4,40))
 assert.deepEqual(choices(m),[{site:10,tall:120},{site:5,tall:130}]);const was=hash(m.course);next(m,choices(m)[1]);assert.ok(city(5)&&hash(m.course)!==was);assert.equal(m.setup.tall,130);assert.deepEqual(m.setup.sides,setup.sides);assert.deepEqual(m.wins,[1,0])
 put(m,ride(0,48));next(m,{site:9,tall:100});assert.ok(city(5)&&m.setup.tall===130,'Both ride the same course');put(m,ride(0,48));assert.deepEqual(choices(m),[],'Level: the same course decides')
 next(m);put(m,ride(0,50));next(m);put(m,ride(0,49));next(m,choices(m)[0]);assert.ok(city(10));assert.equal(m.course.circuit!.mount,m.setup.sides[saddle(m)].horse)
 // Never the same city twice in a match, and no height that does not exist.
 const seen=new Set<number>();for(let i=0,site=5;i<5;i++,site=(site+5)%32)seen.add(site);assert.equal(seen.size,5)
 const top=begin({...setup,tall:heights.at(-1)!});put(top,ride(0,48));next(top);put(top,ride(4,40));assert.deepEqual(choices(top),[{site:10,tall:150}])
 assert.equal(setup.site,5,'What was chosen for the next match stays')
}
console.log('Two riders: the better one goes first, the other one sees what there is to beat')
// A name is words on a page, whatever somebody types or an old save holds.
assert.deepEqual(restored(JSON.stringify({...setup,sides:[{...setup.sides[0],name:'<i>A&B'},{...setup.sides[1],name:'<b>'}]}),['a','b']).sides.map(s=>s.name),['iAB','b'])
// The names as they come: a number is not a family name.
assert.deepEqual([parts('Rider 2'),parts('Anna B'),parts('Elena Vardis')],[{first:'',family:'Rider 2'},{first:'',family:'Anna B'},{first:'Elena',family:'Vardis'}]);assert.equal(surname('Rider 2'),'RIDER 2')
// Nobody has won while the other one still has to ride. After him the class is over.
{
 const c=begin(setup).course,you={name:'Anna',team:'GRE',horse:'Thalia'},his:Line={name:'Tom',team:'GER',horse:'Valentin',faults:4,time:44}
 for(const [rows,more,start] of [[[],1,{pos:1,of:2}],[[his],0,{pos:2,of:2}]] as const){
  const s=fromSingle(c,0,you,rows,'only',undefined,more)!;assert.deepEqual(s.start,start)
  let over=0
  for(let seed=0;seed<40;seed++)for(const q of comment(en,c,s,seed,[{kind:'finish',at:6000,faults:0,clock:43}] as unknown as Moment[],undefined,9,8).said)if(/that’s the class|it holds|\bwins\b/i.test(q.text))over++
  assert.equal(over>0,!more,more?'Said too soon':'Nobody says who has won')
 }
}
