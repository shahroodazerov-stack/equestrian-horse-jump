// The last evening in Paris: which evening it is, what there is to look at, how long the
// lamps burn, and what a horse brings from it to the ride of tomorrow.
import assert from 'node:assert/strict'
import test from 'node:test'
import {calendar,places} from '../../content/season-plan'
import {formerly} from '../../content/circuit'
import {classes,courseOf} from '../../web/contest'
import {recordOf} from '../../content/horse'
import {eveOfParis,burning,dread,ends,glowOf,looksOf,outAt,patience,rowOf,saw,worthOf} from '../../web/yard/hall/rules'
import {cared,type Evening} from '../../web/yard/evening'
import {feeling,moment} from '../../web/yard/life'
import {lifeFor} from '../../web/yard/origin'
import {mountFor,shyOn} from '../../web/yard/rounds'

const at=moment(1,12),horse={id:3,look:3,age:9,scope:160,grade:145,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none']} as never
const shy=(...fears:string[])=>{const l=lifeFor(horse,7,at);l.fears=[...fears,'bag','lorry','farrier'].slice(0,3) as typeof l.fears;l.likes=['apple','carrot','roll'];l.memory=[];l.trust=60;return l}
const paris=calendar(1).filter(s=>s.place==='paris')
const career=(show:(typeof paris)[number],next:number)=>({state:{visit:{season:1,show:show.id,next,drawn:1}}}) as never
const evening=(show:(typeof paris)[number],next:number):Evening=>({h:horse,at,day:classes(show)[next].day-1,next:classes(show)[next].day,to:classes(show)[next],rounds:1,down:0,place:'paris'})

test('The hall is open on the evening before the Grand Prix of Paris, and on no other',()=>{
 assert.ok(paris.length>1)
 for(const show of paris){
  const list=classes(show),last=list.findIndex(k=>k.kind==='grandprix'||k.kind==='final');assert.ok(last>0,show.id)
  const open=list.map((_,i)=>!!eveOfParis(career(show,i),evening(show,i)))
  list.forEach((k,i)=>assert.equal(open[i],k.day===list[last].day&&i<=last,show.id+' '+k.name))
  assert.equal(eveOfParis(career(show,last),evening(show,last))!.course.id,courseOf(show,1,list[last]).id)
 }
 const elsewhere=calendar(1).find(s=>s.place==='geneva')!,i=classes(elsewhere).findIndex(k=>k.kind==='grandprix'||k.kind==='final')
 assert.equal(eveOfParis(career(elsewhere,i),evening(elsewhere,i)),undefined)
 assert.equal(places.paris.site,5)
})
// Water under a fence: the Grand Prix of Paris has none since it was drawn, the one before has.
const show=paris.find(s=>s.level===5)!,cls=classes(show).find(k=>k.kind==='grandprix'||k.kind==='final')!,course=formerly(places.paris.site!)[0]
test('There is one thing to look at for each number of the course',()=>{
 const looks=looksOf(course,shy('water'),at),numbers=[...new Set(course.g.filter(g=>g.k).map(g=>g.num))]
 assert.deepEqual(looks.map(q=>q.num),numbers);assert.ok(looks.some(q=>q.kind==='water'&&q.fear>.5));assert.ok(looks.filter(q=>q.kind!=='water').every(q=>q.fear===0))
 // Who fears a line fears the double as a whole.
 const line=looksOf(course,shy('line'),at);for(const q of line)assert.equal(q.fear>0,course.g.some(g=>g.num===q.num&&g.part>1),String(q.num))
})
test('The lamps go out from the far end, and there is time for two or three things',()=>{
 for(let i=1;i<outAt.length;i++)assert.ok(outAt[i]>outAt[i-1]);assert.ok(ends>outAt.at(-1)!&&ends<=90)
 assert.equal(glowOf(0,outAt[0]-1),1);assert.ok(glowOf(0,outAt[0]+.5)<.1);assert.ok(burning(3,60)&&!burning(0,60));assert.equal(rowOf(30,[-42,-15,11,35]),3)
 // Six seconds of looking and seven of walking for one that he fears.
 const l=shy('water','upright'),q=looksOf(course,l,at).find(q=>q.kind==='upright')!;assert.ok(patience(l,q)>2.5&&patience(l,q)<7,String(patience(l,q)))
 assert.ok(patience(l,q)>patience(shy('water'),{fear:0}))
})
test('What he has seen he minds less tomorrow, and pulling is worth less',()=>{
 const l=shy('water'),calm=saw(l,{kind:'water'},0,at),pulled=saw(l,{kind:'water'},5,at)
 assert.ok(feeling(calm,'water',at)>feeling(pulled,'water',at)&&feeling(pulled,'water',at)>feeling(l,'water',at));assert.equal(worthOf(0),24)
 assert.ok(dread(calm,'water',at)<dread(l,'water',at)*.6)
 const much=(q:typeof l)=>shyOn(q,at,course).reduce((n,[,how])=>n+how,0);assert.ok(much(calm)<much(l))
 const mount=(q:typeof l)=>mountFor(recordOf(horse,7),q,at,course);assert.ok(mount(calm).courage>=mount(l).courage+3,mount(l).courage+' '+mount(calm).courage)
 // The evening is a walk like any other, whatever he looks at.
 const e=evening(show,classes(show).findIndex(k=>k.kind===cls.kind)),walked=cared(l,at,e.day,'stiff',0,'walk',true);assert.deepEqual(walked.eve?.slice(4),[1,1])
 // What he does not fear stays as it is for the ride.
 assert.deepEqual(shyOn(saw(l,{kind:'spread'},0,at),at,course),shyOn(l,at,course))
})
