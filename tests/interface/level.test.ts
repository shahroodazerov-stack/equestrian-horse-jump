// The strength of the other riders: what the number does, what it leaves
// alone, and what is proposed after a first course.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {because,formerly,helpsAfter,most,others,placeAt,propose,real,seen,step,whole,word,type Seen} from '../../web/interface/level'
import {account} from '../../web/interface/account'
import {field,par} from '../../web/show'
import {lessons} from '../../content/lessons'
import {honest} from '../../web/interface/lesson'
import {school,wasm} from './school'
// The three settings the career has had are three places on this line.
assert.deepEqual(formerly.map(others),[{rail:1.25,pace:.982},{rail:1,pace:1},{rail:.72,pace:1.02}])
for(let n=step;n<=most;n+=step){const a=others(n-step),b=others(n);assert.ok(b.rail<a.rail&&b.pace>a.pace,'Not stronger at '+n)}
assert.deepEqual([0,20,50,80,100,110].map(word),['Below first shows','First shows','National','International','Five star','Above five star'])
assert.deepEqual([-9,42.6,47.4,400].map(whole),[0,45,45,110])
// Nothing changes for whoever has not chosen.
const classes=[0,1,3,5,8].map(site=>visit(coursesAt(site)[0],site,0,stops[site].sand))
for(const c of classes)assert.deepEqual(field(c,0,1),field(c,0,1,undefined,real))
// A round with one rail, ridden at a quiet pace: where it ends up.
const place=(n:number,faults:number)=>placeAt(n,faults,classes)
const levels=[10,20,35,50,65,80,100,110],one=levels.map(n=>place(n,4)),none=levels.map(n=>place(n,0))
console.log('level      '+levels.map(n=>String(n).padStart(5)).join('')+'\nclear      '+none.map(n=>String(n).padStart(5)).join('')+'\none rail   '+one.map(n=>String(n).padStart(5)).join(''))
assert.ok(one[0]<one[3]&&one[3]<one[6]&&one[6]<=one[7]&&none[0]<none[6],'A stronger field leaves you the same place')
// What is proposed, and why.
const base:Seen={fences:7,jumped:7,met:7,down:0,stops:0,done:true,swift:.93,pace:6,cost:[]},q=(o:Partial<Seen>)=>propose({...base,...o})
assert.deepEqual([q({}),q({swift:.96}),q({swift:1.02}),q({met:5,down:1}),q({met:3,down:2,stops:1}),q({done:false,met:2,stops:3})].map(p=>p.level+' '+p.aids),['50 club','65 club','80 expert','20 club','10 guided','10 guided'])
assert.equal(because({...base,met:5,cost:[['turn',3]]}),'Clear, with 5 of 7 fences met well. Work on the turns.')
assert.equal(because(base),'All 7 fences right.');assert.equal(because({...base,met:5,down:1}),'5 of 7 fences right, 1 rail down.')
// The helps: who was clear without one does not get it back, and one bad round costs one step at the most.
assert.deepEqual([helpsAfter('club','expert',true),helpsAfter('club','expert',false),helpsAfter('guided','expert',false),helpsAfter('guided','club',false),helpsAfter('guided','club',true),helpsAfter('guided','guided',false)],[undefined,undefined,'club','novice',undefined,undefined])
assert.deepEqual([helpsAfter('expert','club',true),helpsAfter('club','guided',true)],['expert','club'],'Nobody is told that he can do without')
assert.deepEqual([helpsAfter('club',undefined,true),helpsAfter('guided',undefined,false)],[undefined,'guided'],'A mix of his own')
// The beginner of the tests is offered a field for a beginner, with facts.
const c=lessons[honest],told=new Map<string,number>()
for(let seed=1;seed<=12;seed++){
 const ride=school(seed).kept.find(r=>r.c.id===c.id&&r.result.status===1);assert.ok(ride,'No course ridden')
 const w=seen(account(ride,[],wasm),ride,c.g.filter(g=>g.k).length,c.len,par(c,0)),p=propose(w)
 assert.ok(p.level<=65&&p.level>=10,'Level '+p.level+' for a beginner');assert.match(because(w),/\d/);assert.ok(because(w).split('. ').length<=2)
 const line=p.level+' '+p.aids+': '+because(w);told.set(line,(told.get(line)??0)+1)
}
assert.ok(told.size>1);console.log([...told].map(([l,n])=>n+' × '+l).join('\n'))
