// The horse on the day he came: what is written down and when, what an old or a broken save
// makes of it, when the two pictures may be seen, and that they never come twice by themselves.
// Run: npx tsx tests/career/grown.test.ts
import assert from 'node:assert/strict'
import * as K from '../../web/career'
import {asHeCame,checkedCame} from '../../web/career/grown/came'
import {arrives,between,grown,seen,still,step,told} from '../../web/career/grown/rules'
import {buildOf,moved} from '../../web/horse/build'
import type {HorseRecord} from '../../content/horse'
import {checked,fresh} from '../../web/vault'

const copy=<X,>(x:X):X=>JSON.parse(JSON.stringify(x)) as X
const begun=(seed=5)=>K.found({name:'New Rider',team:'GRE',rider:0,look:2,horse:'Dakota',hard:1,level:50,seed},0,undefined,{})
const saved=(c:K.Career)=>{const d=copy({...fresh(),career:c});return checked(d as never).career as K.Career}
// Works a horse to so much strength, as the yard keeps it in the record.
const work=(c:K.Career,h:K.Horse,strength:number,condition=h.came!.condition)=>{const r=K.recordFor(c.state!,h);h.record={...r,training:{...r.training,strength},health:{...r.health,condition}} as HorseRecord}

// --- What is written down ---
{
 const c=begun(),h=c.state!.horses[0],r=K.recordFor(c.state!,h),q=h.came!
 assert.deepEqual(q,{at:K.now(c),strength:Math.round(r.training.strength),condition:Math.round(r.health.condition),age:Math.round(r.age),grade:h.grade},'the first horse is written down on the first day')
 assert.ok(Object.values(q).every(Number.isInteger),'whole numbers only')
 assert.ok(JSON.stringify(q).length<80,'a few numbers and no more')
 // Bought later: his own day, and the one of the first horse stays as it was.
 const was=copy(q);c.cash=9e5;const lot=c.state!.market.findIndex(m=>m.paid<=c.cash),i=c.state!.horses.length
 c.state!.week+=3;assert.ok(lot>=0&&K.buy(c,lot),'one can be bought');const b=c.state!.horses[i]
 assert.equal(b.came!.at,K.now(c),'bought: the day he is signed for');assert.equal(b.came!.grade,b.grade);assert.deepEqual(h.came,was,'nobody is written down twice')
 // Whoever else stands there from now on, an owner's horse, one that is lent, a foal of the
 // stud that has its box: noted looks at the list and not at how he got into it.
 for(const extra of [{owner:'philippa'},{lent:1},{}] as const)c.state!.horses.push(K.newHorse(60+c.state!.horses.length,1,c.season,{name:'Other',...extra} as never))
 c.state!.horses.push(K.newHorse(90,1,c.season,{name:'Guest',guest:c.season*52+c.state!.week} as never))
 K.noted(c);for(const o of c.state!.horses.slice(i+1,-1))assert.equal(o.came?.at,K.now(c),'written down on the first look')
 assert.equal(c.state!.horses.at(-1)!.came,undefined,'one that stays for a show has no such day')
 // And the week goes on: weeks don't touch it.
 const all=copy(c.state!.horses.filter(o=>o.came).map(o=>[o.id,o.came]));c.state!.horses.pop();K.endWeek(c)
 for(const [id,came] of all as [number,unknown][]){const o=c.state!.horses.find(q=>q.id===id);if(o)assert.deepEqual(o.came,came)}
}

// --- The body of that day ---
{
 const c=begun(),h=c.state!.horses[0];work(c,h,84,57);const r=K.recordFor(c.state!,h),old=asHeCame(r,h.came!)
 assert.equal(old.training.strength,h.came!.strength);assert.equal(old.health.condition,h.came!.condition);assert.equal(old.age,h.came!.age)
 const plain=(q:HorseRecord)=>{const {age:_,training:{strength:__,...t},health:{condition:___,...l},...o}=copy(q);return {...o,t,l}}
 assert.deepEqual(plain(old),plain(r),'everything else is the horse himself');assert.equal(r.training.strength,84,'and today is not touched')
 const a=buildOf(old),b=buildOf(r);assert.ok(b.topline>a.topline&&b.quarters>a.quarters);assert.equal(a.head,b.head);assert.equal(a.neck<b.neck,true)
 // The measure is the skin itself, at the places the eye goes to.
 const at=[-.62,1.15,.28] as const,p=moved(a,at),q=moved(b,at);assert.ok(between(a,b)>=1000*Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])-1e-9);assert.equal(between(a,a),0)
}

// --- When it can be seen ---
{
 const c=begun(),h=c.state!.horses[0],from=h.came!.strength
 work(c,h,95);assert.equal(grown(c,h),undefined,'not on the day itself')
 c.state!.week+=9;let first=0
 for(let s=from;s<=99;s++){work(c,h,s);const g=grown(c,h);if(g){first||=s;assert.ok(g.by>=seen)}else assert.ok(!first,'and it stays once it is there')}
 assert.ok(first>from+8&&first<from+45,`seen from ${first}, he came with ${from}`)
 work(c,h,first);const g=grown(c,h)!;assert.deepEqual([g.then.at,g.now.at,g.then.grade,g.now.grade],[h.came!.at,K.now(c),h.came!.grade,h.grade])
 work(c,h,first-1);assert.equal(grown(c,h),undefined)
 // Shown once, it stays through a thin week.
 h.came!.told=h.grade;const g2=grown(c,h);assert.ok(g2&&g2.by<seen&&g2.by>=still)
 h.guest=9;assert.equal(grown(c,h),undefined);delete h.guest
}

// --- By itself, and never twice ---
{
 const c=begun(),h=c.state!.horses[0],q=h.came!;c.state!.week+=20;work(c,h,92)
 assert.deepEqual(arrives(c),[],'stronger only: his page has it, and nobody is interrupted')
 h.grade=q.grade+step-5;assert.deepEqual(arrives(c),[]);assert.equal(arrives(c,true)[0]?.horse,h,'in the winter a height is enough')
 h.grade=q.grade+step;assert.equal(arrives(c)[0]?.horse,h)
 told(h);assert.deepEqual([...arrives(c),...arrives(c,true)],[],'once')
 const again=saved(c);assert.equal(again.state!.horses[0].came?.told,h.grade,'and the save knows');assert.deepEqual([...arrives(again),...arrives(again,true)],[])
 h.grade+=step-5;assert.deepEqual([...arrives(c),...arrives(c,true)],[],'nor for less than a further 15 cm')
 h.grade+=5;assert.equal(arrives(c)[0]?.horse,h)
 // Ready for more but weaker than he came: nothing to be shown with pride.
 q.strength=99;work(c,h,60);assert.ok(grown(c,h)!.by>=still);assert.deepEqual(arrives(c),[])
 // Of two the one that has come further.
 q.strength=45;work(c,h,92);const b=K.newHorse(70,1,c.season,{name:'Other',grade:120});c.state!.horses.push(b);b.came={...q,grade:120};delete b.came.told;work(c,b,92);b.grade=h.grade+5
 assert.deepEqual(arrives(c).map(g=>g.horse.name),['Other',h.name])
}

// --- Saves ---
{
 const c=begun(),h=c.state!.horses[0];assert.deepEqual(saved(c).state!.horses[0].came,h.came,'through a save and back')
 // One from before: it opens, nothing is made up, and the first look is the first day.
 const old=copy(c);old.state!.week=30;for(const o of old.state!.horses)delete o.came
 const o=saved(old),p=o.state!.horses[0];assert.ok(o.state&&p.name===h.name);assert.equal(p.came,undefined);assert.equal(grown(o,p),undefined)
 K.noted(o);assert.equal(p.came!.at,K.now(o));assert.equal(grown(o,p),undefined,'nothing to be seen that day')
 // Broken: the horse stays and is looked at anew.
 for(const bad of [null,7,'x',[],{},{...h.came,at:-1},{...h.came,strength:140},{...h.came,strength:45.5},{...h.came,age:'8'},{...h.came,grade:90},{...h.came,condition:NaN},{...h.came,at:1e9}]){
  const d=copy(c);d.state!.horses[0].came=bad as never;const s=saved(d);assert.ok(s?.state,JSON.stringify(bad));assert.equal(s.state!.horses[0].came,undefined,JSON.stringify(bad));assert.equal(s.state!.horses[0].name,h.name)
 }
 const {told:_,...rest}={...h.came!,told:9};assert.deepEqual(checkedCame({...rest,told:9}),h.came,'a told that cannot be goes alone')
 assert.deepEqual(checkedCame({...h.came,more:1}),h.came,'and nothing else is carried along')
}
console.log('Then and now: what is written down, when it can be seen, once only, old and broken saves')
