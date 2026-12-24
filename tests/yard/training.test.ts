// The week: what each day builds and costs, how a horse is brought right for a
// show, and how trouble announces itself. With --print it shows six horses and
// what each week leaves in them.
import assert from 'node:assert/strict'
import {mountOf,recordOf,checkedRecord} from '../../content/horse'
import {boards,kinds,presets,states,whys,work,workOf,type Seven} from '../../content/yard/work'
import {ills,riskOf,troubles} from '../../content/yard/health'
import {six} from '../../content/yard/stallions'
import {moment,sound,temper,type Life} from '../../web/yard/life'
import {lifeFor} from '../../web/yard/origin'
import {within} from '../../web/yard/growth'
import {settled} from '../../web/yard/record'
import {advise,awayDays,carries,day,formOf,inHand,lastDays,nearest,planFor,readiness,sayReady,sayWhy,train,write7} from '../../web/yard/training'
import {answer,ill,signsOf,spared,visit} from '../../web/yard/health'
import {pass} from '../../web/yard/week'

const print=process.argv.includes('--print'),say=(...s:string[])=>{if(print)console.log(s.join('\n'))},mean=(v:number[])=>v.reduce((n,q)=>n+q,0)/v.length
const at=moment(2,10),horse=(i:number,more={})=>({id:i,look:i%6,age:6+i%8,scope:135+5*(i%6),grade:115,sex:0,coat:'darkbay',face:'none',legs:['none','none','none','none'],...more})
const lives=Array.from({length:120},(_,i)=>lifeFor(horse(i),7+i,at)),ready=(l:Life,days:readonly number[])=>readiness(train(l,days,at),at+1)
// In work for three weeks before anything is measured.
const inWork=(l:Life)=>[0,1,2].reduce(q=>train(q,[0,2,5,8,2,4,0],at),l),fit=lives.map(inWork)
const total=(l:Life,when=at+1)=>{const m=mountOf(settled(recordOf({id:1,name:'x',look:l.frame,sex:0,age:8},7),l,when));return mean([m.strength,m.suppleness,m.rideability,m.technique,m.care,m.courage,m.stamina])}

// --- The table -------------------------------------------------------------------------
assert.equal(kinds.length,10);assert.deepEqual(kinds.map(k=>k.key),['field','walk','flat','gallop','poles','hill','course','lunge','hack','box'],'The numbers of the save never change')
for(const w of work)assert.ok(w.name&&w.mends>0&&w.load>=0&&whys[w.key],w.key)
for(const q of boards){assert.equal(q.days.length,7);assert.ok(q.days.every(k=>k>=0&&k<10))}
assert.deepEqual([0,1,2].map(i=>nearest(presets[i])),[0,1,2]);assert.equal(workOf('hack'),8)
assert.deepEqual([1,3,7].map(n=>awayDays(n).reduce((s,q)=>s+q[1],0)),[1,3,7]);for(const n of [0,1,2,3,4,6])assert.equal(awayDays(n).length,7)

// --- Growth: load and rest, too little, too much -----------------------------------------------
{
 const year=(l:Life,plan:(l:Life,at:number)=>readonly number[])=>{let q=l;for(let w=4;w<50;w++){const now=moment(2,w);q=train(q,plan(q,now),now);q.sour=Math.max(0,q.sour-4);if(now-q.body.shod>7)q.body.shod=now;assert.ok(q.skill.every((v,i)=>v>=1&&v<=Math.max(within(l,now)[i],l.skill[i])+1e-9),'Never above what age and birth allow')}return q}
 const gain=(q:Life,l:Life)=>q.skill.reduce((n,v,i)=>n+v-l.skill[i],0)/6,young=[7,8].flatMap(age=>[0,1,2,3].map(i=>lifeFor(horse(i,{age,scope:160,grade:age*5+90}),3+i,moment(2,4))))
 const rows=young.map(l=>({groom:gain(year(l,()=>presets[1]),l),wise:gain(year(l,(q,t)=>advise(q,t).days),l),grass:gain(year(l,()=>presets[0]),l),much:gain(year(l,()=>[2,6,4,3,6,4,3]),l)})),m=(k:'groom'|'wise'|'grass'|'much')=>mean(rows.map(r=>r[k]))
 say('Points a year on each quality: the groom’s plan '+m('groom').toFixed(1)+', a week made for the horse '+m('wise').toFixed(1)+', only grass '+m('grass').toFixed(1)+', hard every day '+m('much').toFixed(1),'')
 assert.ok(m('wise')>m('groom')+.8,'A week made for this horse is worth something '+m('wise')+' '+m('groom'));assert.ok(m('groom')>2&&m('grass')<0&&m('grass')>-6,'Too little loses slowly '+m('grass'));assert.ok(m('much')<m('groom')-1,'Too much is worse than enough '+m('much'))
 // The same seven days in a wise and in a foolish order.
 const good=[5,0,8,4,0,2,3] as const,bad=[3,4,5,2,8,0,0] as const,legs=(d:readonly number[])=>mean(fit.map(l=>train({...l,body:{...l.body,legs:70}},d,at).body.legs)),grew=(d:readonly number[])=>mean(fit.slice(0,40).map(l=>{const t=train(l,d,at);return t.skill.reduce((n,v,i)=>n+v-l.skill[i],0)}))
 assert.ok(legs(good)>legs(bad)+1&&grew(good)>grew(bad),'Two easy days between two hard ones '+[legs(good),legs(bad),grew(good),grew(bad)])
 // A quick horse learns technique sooner, and a sour one learns nothing.
 const l=young[4],with_=(quick:number,sour=0)=>{const q=structuredClone(l);q.nature[4]=quick;q.drift[4]=0;q.sour=sour;q.skill[4]=30;return train(q,[4,0,2,4,0,2,4],at).skill[4]};assert.ok(with_(80)-30>1.3*(with_(20)-30)&&with_(50,75)-30<.6*(with_(50)-30))
 // One that never sees the lanes stops listening, if it is hot.
 const hot=structuredClone(young[5]);hot.nature[0]=15;hot.drift[0]=0;hot.skill[3]=30;assert.ok(train(hot,Array(21).fill(2),at).skill[3]<train(hot,Array.from({length:21},(_,i)=>i%7%3===1?8:2),at).skill[3])
}
// --- Ready or not --------------------------------------------------------------------------------
{
 const best=fit.map(l=>train(l,advise(l,at,'show').days,at)),much=fit.map(l=>train(l,[2,6,4,3,6,4,3],at)),twice=much.map(l=>train(l,[2,6,4,3,6,4,3],at)),d=mean(best.map((l,i)=>total(l)-total(much[i]))),dd=mean(best.map((l,i)=>total(l)-total(twice[i])))
 say('Well prepared against one week too hard: '+d.toFixed(1)+' points on the average of seven figures. Against two: '+dd.toFixed(1),'')
 assert.ok(d>4.5&&d<10&&dd>5&&dd<14,'Five to ten points: '+d+' '+dd)
 assert.ok(best.every(l=>readiness(l,at+1).state==='right'),'The trainer knows how to bring a horse right');assert.ok(much.every(l=>['over','flat','sore'].includes(readiness(l,at+1).state)))
 assert.ok(mean(best.map(l=>readiness(l,at+1).score))>mean(fit.map(l=>ready(l,presets[1]).score))+6,'better than the plan of the groom')
 // Not one recipe for all: a quiet horse is woken, a hot one is taken out, a timid one sees a course.
 const by=new Map<string,Life[]>();for(const l of lives.concat(Array.from({length:180},(_,i)=>lifeFor(horse(200+i),i,at)))){const k=advise(inWork(l),at,'show').key;by.set(k,[...by.get(k)??[],l])}
 assert.ok(by.size>=4,[...by.keys()].join());const of=(k:string,t:'calm'|'bold')=>mean(by.get(k)!.map(l=>temper(l,t)));assert.ok(of('awake','calm')>of('sharp','calm')+8&&of('quiet','calm')<of('sharp','calm')-8&&of('brave','bold')<of('sharp','bold')-8)
 say('Of 300 horses: '+[...by].map(([k,v])=>k+' '+v.length+' (calm '+of(k,'calm').toFixed(0)+', bold '+of(k,'bold').toFixed(0)+')').join(', '),'')
 // Grass before a show makes rested and rusty, a box makes a hot horse wild, a needle costs a little.
 assert.ok(mean(fit.map(l=>ready(l,[0,0,0,0,0,0,0]).score))<mean(fit.map(l=>ready(l,presets[1]).score)));const wild=fit.filter(l=>temper(l,'calm')<35);assert.ok(wild.length>5&&wild.every(l=>ready(l,[2,3,9,9,9,9,9]).state==='fresh'))
 for(const l of best){const r=readiness(l,at+1);assert.ok(sayReady(r,'Thalia').length>3&&!/undefined/.test(sayReady(r,'Thalia')));for(const s of sayWhy(r,'Thalia'))assert.ok(s.length>5&&!/undefined/.test(s));assert.ok(Object.values(r.by).every(n=>n>=-12&&n<=9));assert.deepEqual(readiness(JSON.parse(JSON.stringify(l)),at+1),r)}
 const shown=new Set(best.flatMap(l=>readiness(l,at+1).why.map(q=>q[0])));assert.ok(shown.size>=6,'Different reasons for different horses: '+[...shown])
 // The record stays one that the save takes, and the horse can be read from it again.
 const r=settled(recordOf({id:3,name:'x',look:0,sex:0,age:8},7),best[0],at);assert.deepEqual(checkedRecord(JSON.parse(JSON.stringify(r))),r)
 say('| Horse | Week | State | Score | Legs | In hand | Why |','| --- | --- | --- | ---: | ---: | ---: | --- |',...six.flatMap((k,i)=>{const l=inWork(lifeFor({...horse(i,{age:9,scope:155,grade:130}),id:0,look:i},7,at));return ([['groom',presets[1]],[advise(l,at,'show').key,advise(l,at,'show').days],['grass',presets[0]],['hard',[2,6,4,3,6,4,3]]] as [string,Seven][]).map(([n,d])=>{const q=train(l,d,at),r=readiness(q,at+1);return '| '+[k.name,n,r.state,r.score,q.body.legs.toFixed(0),inHand(q).toFixed(2),sayWhy(r,k.name).join(' ')].join(' | ')+' |'})}),'')
}
// --- The plan on the door ------------------------------------------------------------------------------
{
 const mine:Seven=[5,2,4,0,2,0,8],[l,plan]=write7(lives[3],mine);assert.deepEqual(planFor(l,plan),mine);assert.deepEqual(planFor(l,plan===1?2:1),presets[plan===1?2:1],'A press on the page of the week wins');assert.ok(sound(l))
 const q=pass(l,{away:false,rounds:0,tall:1,plan},at);assert.deepEqual(q.plan,mine);assert.equal(q.own,plan);assert.equal(pass(l,{away:false,rounds:0,tall:1,plan:0},at).own,undefined)
}
// --- Always a sign first --------------------------------------------------------------------------------------
{
 let hurts=0,signs=0,weeks=0;const seen=new Set<string>(),ends=new Set<string>()
 for(const [i,l0] of lives.slice(0,60).entries())for(const way of ['listens','goes on','nobody'] as const){
  let l=structuredClone(l0);l.field=i%3 as 0|1|2
  for(let w=0;w<94;w++){
   const now=at+w,before=signsOf(l).map(s=>s[0]),had=ill(l,now)
   if(way!=='nobody')for(const s of signsOf(l))if(s[3]===undefined){const a=answer(l,s[0],way==='listens'?w%2?1:2:0,now);assert.ok(a.price===0||a.price>=45);l=a.life}
   const away=way==='goes on'?w%2===0:w%4===0
   l=pass(l,{away,rounds:away?way==='goes on'?6:3:0,tall:way==='goes on'?1.05:1,plan:way==='goes on'?2:1},now);assert.ok(sound(l),JSON.stringify(l.signs)+JSON.stringify(l.body))
   for(const s of signsOf(l))seen.add(s[0]);signs+=signsOf(l).filter(s=>s[1]===now).length
   const h=ill(l,now+1);if(h&&!had){ends.add(h[0]);hurts++;weeks+=h[1]-now;assert.ok(before.length>0&&troubles.some(t=>t.turns?.[0]===h[0]&&before.includes(t.key)),h[0]+' out of nothing after '+before)}
   if(way==='listens'&&away===false)assert.ok(!(h&&!had),'Whoever listens at home is not surprised')
   if(h)assert.ok(spared(l,[3,6,4,3,6,4,3],now+1).every(k=>k<2),'A horse that is ill is not worked')
  }
  assert.ok(l.body.weight>28&&l.body.weight<72,'weight '+l.body.weight);if(way==='nobody'){assert.ok(l.body.legs>62,'The groom keeps it sound: '+l.body.legs);assert.ok(!l.body.hurt||l.body.hurt[1]-at-94<8)}
 }
 say('60 horses over two seasons in three hands: '+signs+' signs, '+hurts+' of them became something, '+(weeks/hurts).toFixed(1)+' weeks each','')
 assert.ok(seen.size===troubles.length,'Never seen: '+troubles.filter(t=>!seen.has(t.key)).map(t=>t.key));assert.ok(ends.size>=4&&hurts<signs/2)
 for(const t of troubles)for(const f of [t.sign,t.ease,t.on,t.help.says])assert.ok(f('Thalia','the near fore').length>8);for(const f of Object.values(ills))assert.ok(f('Thalia','near fore').length>8);assert.ok(ills.strain('','near fore').includes('near fore'))
 for(const t of troubles)if(t.turns)assert.ok(riskOf(t).includes(Math.round(100*t.turns[3])+'%')&&!/undefined/.test(riskOf(t)),'The risk stands on the button')
 // Somebody who does nothing but shows has more of it than somebody who listens.
 const lame=(greedy:boolean)=>mean(lives.slice(0,60).map(l0=>{let l=l0,n=0;for(let w=0;w<94;w++){const now=at+w;for(const s of signsOf(l))if(s[3]===undefined)l=answer(l,s[0],greedy?0:1,now).life;const away=greedy?w%2===0&&!ill(l,now):w%4===0&&!signsOf(l).length;l=pass(l,{away,rounds:away?greedy?6:3:0,tall:1,plan:greedy?2:1},now);n+=Number(!!ill(l,now+1))}return n}))
 const g=lame(true),c=lame(false);say('Weeks off in two seasons: greedy '+g.toFixed(1)+', careful '+c.toFixed(1),'');assert.ok(g>c*4&&c<3,'Greedy '+g+', careful '+c)
 // The farrier in time costs less than the farrier too late.
 const late=structuredClone(lives[5]);late.body.legs=80;late.body.shod=at-10;const fresh=visit(late,'farrier',at);assert.equal(fresh.price,120);assert.ok(train(fresh.life,[2,4,0,2,4,0,2],at).body.legs>train(late,[2,4,0,2,4,0,2],at).body.legs)
}
// Old and very young horses carry less, and nothing breaks at the ends of the scales.
{const old=lifeFor(horse(1,{age:18}),3,at),young=lifeFor(horse(1,{age:5}),3,at),mid=lifeFor(horse(1,{age:9}),3,at);assert.ok(carries(young,at)<carries(mid,at)*.95);assert.ok(train({...old,body:{...old.body,legs:60}},[6,4,3,6,4,3,6],at).body.legs<train({...mid,body:{...mid.body,legs:60}},[6,4,3,6,4,3,6],at).body.legs)
 const l=structuredClone(mid);for(const k of [0,1,2,3,4,5,6,7,8,9,10,77])day(l,k,at,{rounds:3});assert.ok(sound(l));assert.equal(lastDays(l).length,14);assert.ok(formOf(l).slice(0,3).every(n=>Number(n)>=0))}
console.log(kinds.length+' kinds of work, '+boards.length+' weeks for the board, '+Object.keys(states).length+' states and '+troubles.length+' troubles, each with a sign before it')
