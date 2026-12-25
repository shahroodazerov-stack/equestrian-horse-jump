// The season without a screen: facts out of real rides, the three rivals in
// the world, the plan of a year. Run: npx tsx tests/career/season.test.ts
import {strict as ok} from 'node:assert'
import {nations} from '../../content/people'
import {calendar,places,showOf} from '../../content/season-plan'
import type {Course} from '../../content/courses'
import {trailOf} from '../../content/country'
import {classes,courseOf,settle,sheets,standings,type Class,type Row} from '../../web/contest'
import {castIds,castOf,companion,green,lineups,nattergal,newYear,people,plant,ranking,stamp,takes} from '../../web/rivals'
import * as K from '../../web/career'
import {inWeek,opening} from '../../content/season-plan'
import {checked,fresh} from '../../web/vault'
import * as N from '../../web/career/notice'
import {blank,type Fact,type Result} from '../../web/career/facts'
import * as P from '../../web/career/plan'
import {aimText,because} from '../../content/season-shape'
import {saddle} from '../../tools/career/saddle'
import {play} from '../../tools/career/play'
import {ride} from '../../tools/career/money'
import * as M from '../../content/money'
import {desk,join} from '../../web/career/desk'
import {checkedMemory,checkedPlan} from '../../web/career/saved'

const began=performance.now(),said=(what:string)=>console.log(what+' ('+Math.round((performance.now()-began)/100)/10+' s)')
// --- Facts out of real rides ------------------------------------------------------
const cls=(kind:Class['kind'],stages=1,more:Partial<Class>={}):Class=>({kind,name:kind,day:4,tall:130,purse:10000,fee:0,points:10,need:130,stages,...more})
const where={at:60,place:'rome',level:2,cls:cls('grandprix',2),stage:0,h:3,fresh:88}
{
 const show=calendar(1).find(s=>s.id==='12barcelona')!,k=classes(show).find(q=>q.kind==='grandprix')!,plain=courseOf(show,1,k)
 ok.ok(plain.g.some(g=>g.k===2),'This track has open water')
 // Everything low except one fence that no horse can jump clean: the rail has
 // to come from there, whatever the notice says.
 const only=(num:number,part=0):Course=>({...plain,g:plain.g.map(g=>g.k!==1?g:g.num===num&&(!part||g.part===part)?{...g,h:2}:{...g,h:.8,l:g.l&&.6})})
 const singles=plain.g.filter(g=>g.k===1&&!g.part).map(g=>g.num);let felled=0
 for(const n of singles.slice(0,5)){
  const c=only(n),ride=saddle(c,{pace:-.3}),f=N.roundFact(where,c,ride.events,ride.result)
  const hit=[...f.rails??[],...f.stops??[]];if(!hit.length)continue
  felled++;ok.deepEqual([...new Set(hit.map(q=>q.n))],[n],'A rail at fence '+n+' is a rail at fence '+n);ok.equal(hit[0].kind,plain.g.find(g=>g.num===n)!.l?'oxer':'upright')
 }
 ok.ok(felled>1,'Tall fences come down: '+felled)
 const double=plain.g.find(g=>g.k===1&&g.part===2)!,c=only(double.num,2),pair=N.roundFact(where,c,...(r=>[r.events,r.result] as const)(saddle(c,{pace:-.3})))
 if(pair.rails)ok.deepEqual([pair.rails[0].n,pair.rails[0].part,pair.rails[0].kind],[double.num,2,'combination'])
 // Too slow for the water: he stops there twice and that is the end.
 const wet=plain.g.find(g=>g.k===2)!,slow=saddle(plain,{pace:-.8}),f=N.roundFact(where,plain,slow.events,slow.result)
 ok.equal(f.end,2);ok.deepEqual(f.stops!.map(q=>[q.n,q.kind]),[[wet.num,'water'],[wet.num,'water']]);ok.equal(f.best,undefined);ok.equal(f.saved,undefined)
 // A clean round with the aids: no word about anything that did not happen.
 const good=saddle(plain,{aids:true}),clean=N.roundFact(where,plain,good.events,good.result)
 ok.deepEqual(clean,{k:'round',at:60,place:'rome',level:2,cls:'grandprix',tall:130,day:4,stage:0,h:3,fresh:88,end:1,faults:0,time:Math.round(good.result.time*100)/100,limit:plain.limit})
 // The faults of every ride are the rails, the stops and the clock.
 let rides=0
 for(const s of calendar(1).filter(s=>s.level>0&&s.level<4&&!places[s.place].land).slice(0,8))for(const [i,o] of [{pace:-.75},{press:.09},{pace:-.5,press:.05},{aids:true}].entries()){
  const k=classes(s)[i%classes(s).length],c=courseOf(s,1,k),r=saddle(c,{...o,seed:i+s.week,until:c.limit*1.5}),f=N.roundFact(where,c,r.events,r.result);rides++
  ok.equal(f.faults,4*((f.rails?.length??0)+(f.stops?.length??0))+(f.late??0),s.id+' '+k.name);ok.equal(f.end,r.result.status);ok.equal(f.time,Math.round(r.result.time*100)/100)
  for(const q of [...f.rails??[],...f.stops??[]]){const g=c.g.filter(g=>g.k&&g.num===q.n&&(g.part||undefined)===q.part);ok.equal(g.length,1);ok.equal(N.kindOf(c,g[0]),q.kind);ok.equal(!!q.last,q.n===c.g.filter(g=>g.k).at(-1)!.num);ok.equal(!!q.first,q.n===1)}
 }
 const land=trailOf('alps')!,ride=saddle(land,{aids:true,until:90}),half=N.roundFact({...where,cls:cls('ride')},land,ride.events,ride.result);ok.equal(half.end,6,'Pulled up halfway')
 ok.equal(N.kindOf(land,land.g.find(g=>land.fords!.includes(g.num))!),'ford');ok.deepEqual([...new Set(land.g.filter(g=>g.k).map(g=>N.kindOf(land,g)))].sort(),['brush','combination','ford','timber'])
 said(rides+felled+4+' real rides tell the truth')
}
// The new riding reports more. Written by hand until it is there.
{
 const c=courseOf(calendar(1).find(s=>s.id==='12barcelona')!,1,cls('grandprix',2)),at=(n:number)=>c.g.findIndex(g=>g.k&&g.num===n&&g.part<2),jump=(value:number,saved=false)=>({value,jump:{saved,off:saved?.6:.05}})
 const log:N.Seen[]=[{type:20,index:-1,tick:10},{type:3,index:at(1),tick:20},{type:4,index:at(1),tick:30},{type:32,index:at(1),tick:40,...jump(.6)},
  {type:22,index:at(2),tick:50},{type:3,index:at(2),tick:60},{type:4,index:at(2),tick:70},{type:32,index:at(2),tick:80,...jump(.3,true)},
  {type:23,index:at(3),tick:90},{type:3,index:at(3),tick:95},{type:4,index:at(3),tick:100},{type:6,index:at(3),tick:104,value:4},{type:27,index:-1,tick:110},
  {type:24,index:at(4),tick:118,side:1},{type:7,index:at(4),tick:120,value:4},{type:21,index:at(4),tick:140},{type:4,index:at(4),tick:150},{type:32,index:at(4),tick:160,...jump(.88)}]
 const f=N.roundFact(where,c,log,{status:1,score:8,time:70})
 ok.deepEqual(f.fright!.map(q=>q.n),[1],'A look that names no fence belongs to the next one. Fence 4 had a stop and is no fright');ok.deepEqual(f.saved!.map(q=>q.n),[2],'A bad distance with a rail is no save')
 ok.deepEqual(f.stops!.map(q=>q.n),[4],'A horse that ducks out and gets past has stopped once');ok.equal(f.lost!.n,3);ok.equal(f.best!.n,4)
 const off=N.roundFact(where,c,[...log,{type:30,index:-1,tick:200}],{status:8,score:8,time:70});ok.equal(off.fell!.n,4,'Off after the last fence that was mentioned');ok.equal(off.lost,undefined)
}
// --- Facts out of a class ----------------------------------------------------------
{
 const row=(id:number,...r:Row['r']):Row=>({id,h:'Horse',r}),gp=cls('grandprix',2),w={at:60,place:'rome',level:2,cls:gp},closed=(k:Class,rows:Row[],ids={})=>{const b=standings(k,rows).find(q=>!q.row.id)!;return N.resultFact({...w,cls:k},{rows,horse:1,place:b.place,prize:0,points:0},ids)}
 const near=closed(gp,[row(4,[0,70,0],[0,38.4,0]),row(0,[0,71,0],[0,38.2,0]),row(5,[0,70,0],[0,38,0]),row(6,[4,60,0])],{luana:4,halvard:6,valentin:9})
 ok.deepEqual([near.pos,near.of,near.off,near.clear,near.with,near.led],[2,4,1,1,{id:5,s:-.2},1]);ok.deepEqual(near.cast,[{who:'halvard',pos:4,f:4},{who:'luana',pos:3,s:.2}])
 const won=closed(gp,[row(4,[0,70,0],[4,38.4,0]),row(5,[4,71,0]),row(0,[0,71,0],[0,40,0])]);ok.deepEqual([won.pos,won.with,won.led],[1,{id:4,f:4},undefined])
 const out=closed(gp,[row(4,[0,70,0],[4,38,0]),row(0,[8,20,1])]);ok.deepEqual([out.pos,out.with,out.off,out.clear],[0,{id:4},undefined,undefined],'No number where one did not finish')
 const speed=cls('speed'),lead=closed(speed,[row(1,[0,60,0]),row(2,[4,58,0]),row(3,[0,62,0]),row(0,[0,59,0]),row(4,[0,58.99,0])]);ok.deepEqual([lead.pos,lead.with,lead.led],[2,{id:4,s:-.01},1])
 ok.equal(closed(speed,[row(0,[0,59,0]),row(4,[0,58,0])]).led,undefined,'The first to start has not led')
 ok.equal(closed(gp,[row(4,[0,70,0],[0,38,0]),row(5,[0,70,0],[0,38,0]),row(0,[4,70,0])]).with!.f,-4,'Not in the jump-off: the first round decided')
}
said('Facts out of rides and classes')
// --- The three in the world ---------------------------------------------------------
// Compared as they are saved, and without printing a world of three hundred riders.
const same=(a:unknown,b:unknown,why:string)=>ok.ok(JSON.stringify(a)===JSON.stringify(b),why)
const copy=<X>(x:X):X=>JSON.parse(JSON.stringify(x))
function setup(seed:number,team='BEL'):K.Setup{return {name:'Robin Sample',team,rider:0,look:0,horse:'Paperboat',hard:1,seed}}
{
 const c=K.found(setup(11)),y=c.state!,ids=castIds(y.world),as=copy(y.world)
 ok.equal(y.world.riders.filter(q=>q.cast).length,3);ok.deepEqual(Object.keys(ids).sort(),['halvard','luana','valentin'])
 ok.deepEqual(plant(y.world,11,1,y.week,[51.05,4.05]),ids,'Planted once');same(y.world,{...as,near:[51.05,4.05]},'and only once')
 const h=castOf(y.world,'halvard')!,v=castOf(y.world,'valentin')!,l=castOf(y.world,'luana')!
 ok.deepEqual([h.b,h.h[0][0],h.h[0][1],v.b,l.b],[48,nattergal,17,28,22],'On the first day they are as old as the story says')
 ok.equal(l.p.length,0,'Luana starts with nothing, like you');ok.ok(h.p.length>15&&v.p.length>15,'The others have ridden their season')
 const place=(id:number)=>K.ranks(c).find(q=>q.id===id)!.place;ok.ok(place(h.id)<20&&place(v.id)<70)
 while(c.season<2)K.endWeek(c)
 ok.ok(castOf(y.world,'halvard')!.h.some(q=>q[0]===nattergal&&q[1]===18),'Nattergal does not vanish at seventeen');ok.ok(l.p.length>5,'Luana has points of her own')
 ok.equal(companion(castOf(y.world,'halvard')!,0),nattergal);ok.equal(companion(castOf(y.world,'halvard')!,3),'');ok.notEqual(green(castOf(y.world,'halvard')!)[0],nattergal,'The young one starts at a small show')
 ok.deepEqual(castIds(y.world),ids,'The same numbers a year later')
 checked({...fresh(),career:copy(c)})
 for(let s=2;s<14;s++)newYear(y.world,11,s);ok.equal(y.world.riders.filter(q=>q.cast).length,3);ok.ok(!ranking(y.world,stamp(14,20)).some(q=>q.id===ids.halvard),'Halvard has stopped and is still known');ok.equal(castOf(y.world,'halvard')!.b,58)
}
// Nobody rides another round because they are there.
{
 const w=people(8),bare={...copy(w),riders:copy(w.riders.filter(q=>!q.cast))},list=ranking(bare,stamp(1,20)),both=[...list,...w.riders.filter(q=>q.cast).map((q,i)=>({id:q.id,points:0,place:30+i}))];let met=0
 for(const week of [9,24,29]){ // weeks without a team class, where three more riders change the teams
  const a=lineups(bare,8,1,week,list),b=lineups(w,8,1,week,both)
  for(const s of inWeek(1,week)){
   const guests=b[s.id].riders.filter(id=>w.riders.find(q=>q.id===id)!.cast);met+=guests.length

   ok.deepEqual(b[s.id].riders.filter(id=>!guests.includes(id)),a[s.id].riders,s.id)
   classes(s).forEach((k,i)=>{if(k.final)return;const alone=sheets(bare,s,1,k,i,a[s.id],8).rows,all=sheets(w,s,1,k,i,b[s.id],8).rows;same(all.filter(q=>!guests.includes(q.id)),alone,s.id+' '+k.name)})
  }
 }
 ok.ok(met>2)
}
// A career from before today: a class is running, and the week ends as it would have.
for(const seed of [3,4,5]){
 const c=K.found(setup(seed,'GER')),y=c.state!;y.world.riders=y.world.riders.filter(q=>!q.cast);for(let i=0;i<9;i++)K.endWeek(c)
 const s=inWeek(1,y.week).find(s=>!s.level&&!places[s.place].land)!;ok.equal(K.arrive(c,s.id,[1]),'');ok.equal(K.enter(c,1),'')
 const old=copy(c),now=copy(c),before=K.rankOf(now);const ids=plant(now.state!.world,seed,1,now.state!.week,[52,7.6])
 ok.equal(Object.keys(ids).length,3);same(now.state!.visit,old.state!.visit,'The class goes on');ok.equal(K.rankOf(now),before)
 checked({...fresh(),career:copy(now)})
 for(const q of [old,now]){K.ridden(q,{status:1,score:4,time:66,tired:.1});q.state!.visit!.live=undefined;K.endWeek(q)}
 const others=(q:K.Career)=>q.state!.world.riders.filter(p=>!p.cast)
 same(others(now),others(old),'Everybody else has the same week behind them');same(now.state!.news,old.state!.news,'The week ends the same');same(now.state!.tours,old.state!.tours,'The week ends the same');ok.deepEqual(now.state!.log,old.state!.log)
 const top=K.ranks(now),at=(id:number)=>top.find(q=>q.id===id)!.place;ok.ok(at(ids.halvard!)<14,'Halvard joins near the top: '+at(ids.halvard!));ok.ok(at(ids.valentin!)<60,'Valentin: '+at(ids.valentin!))
 ok.deepEqual(plant(now.state!.world,seed,1,now.state!.week),ids);ok.equal(now.state!.world.riders.length,old.state!.world.riders.length+3)
 takes(now.state!.world,'valentin',{name:'Blue Ferry',age:9,scope:160,grade:150});ok.ok(castOf(now.state!.world,'valentin')!.h.some(h=>h[0]==='Blue Ferry'))
}
said('The three ride in the world, once, and nobody else rides otherwise')
// --- The plan ---------------------------------------------------------------------------
{
 const seen=new Map<string,number>();let shows=0,plans=0,off=0
 for(const level of ['weak','fair','strong'] as const)for(let seed=1;seed<=10;seed++){
  let first:P.Plan|undefined,at=0,rode=0;const teams=['BEL','GER','USA','ITA','SWE','ESP','MEX','GBR','AUS','FRA']
  play({seed,level,seasons:seed<4?2:1,team:teams[seed-1],on:{
   plan(p,{career:c,memory:m}){
    plans++;if(c.state!.week===opening){first=p;rode=0;ok.ok(p.stops.length>=10&&p.stops.length<=14,`${level} ${seed}: ${p.stops.length} shows`)}
    ok.deepEqual(p.stops.map(q=>q.week),[...p.stops.map(q=>q.week)].sort((a,b)=>a-b));for(const [i,q] of p.stops.entries())ok.ok(!i||q.week-p.stops[i-1].week>1,'A week at home between two shows')
    ok.deepEqual([...new Set(p.aims.map(a=>a.chapter))].length,p.aims.length,'One aim for each chapter')
    const look=P.outlook(c,p.stops);ok.ok(look.least>=M.limit,'The money lasts: '+look.least);for(const l of look.legs){ok.ok(l.classes>0,l.show);for(const f of Object.values(l.fresh))ok.ok(f>=62,`${level} ${seed} ${l.show}: ${f}`)}
    for(const q of p.stops){
     const s=showOf(c.season,q.show)!;ok.ok(q.why.length,'A reason for '+q.show);ok.ok(K.admission(c,s).open||q.or,'A door that is shut has a small show beside it')
     for(const w of q.why){
      seen.set(w.k,(seen.get(w.k)??0)+1)
      if(w.k==='near')ok.ok(w.km<=350);if(w.k==='indoor')ok.ok(places[s.place].indoor)
      if(w.k==='water')ok.ok(P.waterIn(s,c.season)===w.tall&&w.high>w.tall&&p.stops.some(r=>r.week>q.week&&showOf(c.season,r.show)!.place===w.then))
      if(w.k==='again')ok.ok(m.facts.some(f=>f.k==='round'&&f.h===w.h&&f.place===w.at&&f.stops?.some(r=>r.kind==='water')))
      if(w.k==='back')ok.ok(c.state!.log.some(r=>r.p===s.place&&r.n===w.pos));if(w.k==='door')ok.ok(!c.state!.log.some(r=>r.l>=w.level))
      if(w.k==='surface')ok.equal(c.state!.log.filter(r=>r.o===c.state!.horses.find(h=>h.id===w.h)!.name&&!places[r.p].land&&(places[r.p].sand||places[r.p].indoor)===w.sand&&r.c).length,w.clear)
      for(const l of ['en'] as const){const t=because(w,{horse:()=>'Paperboat',place:id=>places[id].city},l);ok.ok(t.length>8&&t.length<150&&!/undefined|NaN|!|\bno of|kein von/.test(t),t)}
     }
     if(q.or)ok.equal(K.admission(c,showOf(c.season,q.or)!).open,true)
    }
    for(const a of p.aims)for(const l of ['en'] as const){const t=aimText(a,{horse:()=>'Paperboat',place:id=>places[id]?.city??'?'},l);ok.ok(!/undefined|\?/.test(t),t)}
   },
   arrive({career:c}){shows++;rode++;ok.ok(c.cash>=M.limit);at=c.state!.week},
   missed(_,d){if(!d.show)off++}}})
  ok.ok(first&&rode>8,`${level} ${seed} rides ${rode} shows`)
 }
 // 23 of 553 with the Grands Prix that begin with a question.
 ok.ok(off<shows*.05,`Shows of a plan that could not be ridden: ${off} of ${shows}`)
 said(`${plans} plans, ${shows} shows ridden, ${off} of the plan missed. Reasons: ${[...seen].sort((a,b)=>b[1]-a[1]).map(q=>q.join(' ')).join(', ')}`)
}
// The player changes the plan and hears what it costs.
{
 const c=K.found(setup(7)),m=blank(),p=P.propose(c,m),free=calendar(1).filter(s=>!s.level&&!places[s.place].land&&!p.stops.some(q=>Math.abs(q.week-s.week)<1)),next=p.stops[3]
 same(P.propose(c,m),p,'The same career gets the same plan')
 const more=P.add(c,p,free.find(s=>s.week===next.week+1)!.id),cost=P.price(c,p,more);ok.equal(more.stops.length,p.stops.length+1);ok.ok(cost.money<0,'One more show costs money: '+cost.money)
 const less=P.drop(p,next.show),gain=P.price(c,p,less);ok.equal(less.stops.length,p.stops.length-1);ok.ok(gain.money>0)
 const far=calendar(1).find(s=>s.level===4)!,bold=P.price(c,p,P.swap(c,p,next.show,far.id));ok.equal(bold.shut?.show,far.id,'A door that is shut is said to be shut')
 ok.ok(P.propose(c,m,{keep:more.stops}).stops.some(s=>s.mine&&s.week===next.week+1),'What the player chose stays')
 const crowd=[4,5,6,7].reduce((q,w)=>P.add(c,q,inWeek(1,w).find(s=>!s.level&&!places[s.place].land)!.id),p);ok.ok(P.price(c,p,crowd).tired!.fresh<P.rested,'Five weeks in a row are too many')
 const d=P.due(c,p);ok.ok(p.stops[0].week>c.state!.week?!d:d!.show)
 while(!P.due(c,p)?.show)P.pass(c,m,p,undefined,5)
 const was=c.state!.week;ok.equal(was,p.stops[0].week);const quiet=P.pass(c,m,p);ok.ok(quiet.weeks>1&&quiet.for==='show'||['offer','invited'].includes(quiet.for),'The weeks pass until the next show');ok.ok(quiet.facts.length&&quiet.facts.every(f=>f.at>=stamp(1,was)))
}
// The first two shows of a career are at two places: the courses of one place are the same
// a month later.
{
 const at=(id:string)=>showOf(1,id)!.place
 for(const team of Object.keys(nations)){
  const c=K.found({...setup(7),team}),m=blank(),y=c.state!,first=P.propose(c,m).stops[0];y.week=first.week+1;y.log.push({s:1,w:first.week,p:at(first.show)} as K.Rec)
  const next=P.propose(c,m).stops[0];ok.notEqual(at(next.show),at(first.show),`${team} rides twice in ${at(first.show)}`)
 }
}
// --- The desk, with one real ride, and what comes back out of a save -------------------------
{
 const c=K.found(setup(7)),m=blank();c.state!.world.riders=c.state!.world.riders.filter(q=>!q.cast);join(c,m);const n=c.state!.world.riders.length,ids=copy(m.ids);join(c,m);ok.equal(c.state!.world.riders.length,n);same(m.ids,ids,'Joined once')
 const d=desk(c,m),p=P.propose(c,m),first=showOf(1,p.stops[0].show)!;while(c.state!.week<first.week)d.endWeek()
 ok.equal(d.arrive(first.id,[1]).why,'');const at=classes(first).findIndex(k=>!K.classOpen(c,first,k));while(c.state!.visit!.next<at)K.skip(c);ok.equal(d.enter(1),'')
 const t=K.ticket(c)!,ride=saddle(t.course,{aids:true,until:t.course.limit*2}),order:string[]=[],r=d.ridden(t.course,ride.events,ride.result,{tired:.2},f=>order.push(f.k,String(m.facts.at(-1)!==undefined&&m.facts.some(q=>q.k==='result'))))!
 same(order,['round','false'],'The round is told before the class is closed');ok.equal(r.round.time,Math.round(ride.result.time*100)/100);ok.ok(r.verdict.again||r.result!.pos===r.verdict.place);ok.ok(r.facts.every(f=>m.facts.includes(f)))
 c.state!.visit!.live=undefined;delete c.state!.visit!.live;d.look(2);d.look(2);same(d.looked,[2],'Looked at once');const name=c.state!.market[2].name;while(d.looked.length)d.endWeek();ok.ok(m.facts.some(f=>f.k==='trade'&&f.what==='gone'&&m.horses[f.h].name===name),'The horse that was looked at is gone')
 const stored=checkedMemory(copy(m))!;same(stored,m,'The memory comes back whole');same(checkedPlan(copy(p),1),p,'And so does the plan')
 ok.equal(checkedMemory({v:1,facts:'x'}),undefined);const odd=copy(m);(odd.facts as unknown[]).push({k:'round',at:60,place:'nowhere'},{k:'said',at:60,scene:'<b>'},{k:'later',at:60});same(checkedMemory(odd),m,'What cannot be read is left out')
 ok.equal(checkedPlan(p,2),undefined,'Last year\'s plan is over');ok.equal(checkedPlan({...p,stops:[...p.stops,{show:'99nowhere',week:9,h:[],why:[]}]},1)!.stops.length,p.stops.length)
 said('One desk writes everything down, and a save gives it back')
}
// --- The table of money -----------------------------------------------------------------
{
 for(const [name,[value,unit,basis,from,says]] of Object.entries(M.figures))ok.ok(value>0&&unit&&(basis==='decided'?!from:from in M.sources&&says),name+' says where it comes from')
 // One quiet year with one horse: what the yard costs against what lessons bring.
 const weeks=Array.from({length:47},(_,i)=>i+3),yard=(n:number)=>weeks.reduce((t,w)=>t+M.total(M.bills(w,n)),0),taught=(rep:number,shows:number)=>weeks.reduce((t,_,i)=>t+M.lessons(rep,i<shows),0)
 ok.ok(taught(0,14)>yard(1),'Lessons keep one horse');ok.ok(taught(0,14)<yard(3),'They do not keep three');ok.equal(M.bills(3,4)[0].what,'wages','Tomek is paid first')
 ok.ok(M.lessons(0)+M.ways.dealer.sum-M.total(M.bills(3,1))>150,'Even a week with the farrier in it can be earned')
 // Prizes start small and never fall with the stars, and the first of a small Grand Prix does not pay the way there.
 for(let l=1;l<6;l++)for(let i=0;i<3;i++)ok.ok(M.purses[l][i]>=M.purses[l-1][i])
 const c=K.found(setup(4)),s=calendar(1).find(s=>!s.level&&!places[s.place].land)!,gp=classes(s).find(k=>k.kind==='grandprix')!;ok.ok(gp.purse*.25<K.trip(c,s,1).cost)
 // The weak one struggles and lives, the strong one goes on wishing. Against the
 // field these sums were made with, which was called True to life and is 99 now.
 // One of them has luck now and then, so they are taken together: nine in a row, because
 // on riding 30 the middle of three (2, 5 and 3) stands above that of eighteen by luck alone.
 // The richest of 45 winters was held under 20,000 until national classes paid a real prize. One of them may be
 // the winter after a big win, 31,802 here, and the one behind it is not.
 {const all=[1,2,3,4,5,6,7,8,9].map(seed=>ride('weak',seed,5,false,99)),cash=all.flatMap(r=>r.cash).sort((a,b)=>a-b),sum=(k:'red'|'dealer')=>all.reduce((n,r)=>n+r[k],0);ok.ok(all.every(r=>r.low>=M.limit&&r.horses.every(h=>h)),'Never beyond the bank');ok.ok(cash[22]<8000&&cash[43]<22000&&cash[44]<40000,'And never rich: '+cash);ok.ok(all.every(r=>r.red<80)&&sum('red')>15&&sum('dealer')>15,sum('red')+' weeks in the red, '+sum('dealer')+' at the dealer')}
 {const r=ride('strong',3,7,false,99);ok.ok(r.cash[0]<30000,'The first year makes nobody rich');ok.ok(r.next.every(n=>Number.isFinite(n))&&r.left.every((n,i)=>n>r.cash[i]*2),'There is always more to want than money')}
 // From the end of the overdraft back above nothing within a year, with one horse that is never lost.
 for(const seed of [1,4]){let up=0,n=0;const r=play({seed,level:'weak',seasons:1,extra:-17900,on:{week(_,at){n++;if(!up&&at.career.cash>0)up=n}}});ok.ok(up&&r.bank.halves===1&&r.career.state!.horses.some(h=>h.id===1),'Half of the horse is sold and the horse stays')}
 // The only horse for a younger one: two true prices in the memory, and the money is right.
 // Not every weak rider gets there in three years, so the first who does is taken.
 // Since horses can be hurt some do it twice, and the money has to be right then too.
 {let sold=0,seed=4,r=play({seed,level:'weak',seasons:3,lets:true});while(!r.bank.swaps&&seed<9)r=play({seed:++seed,level:'weak',seasons:3,lets:true})
  let stay=1;for(const f of r.memory.facts)if(f.k==='trade')stay+=f.what==='bought'?1:['sold','retired','returned'].includes(f.what)?-1:0
  const t=r.memory.facts.filter(f=>f.k==='trade'&&(f.what==='sold'||f.what==='bought'))
  for(const f of t)if(f.k==='trade'){if(f.what==='sold')sold+=f.price!;else if(!f.from)sold-=f.price!}   // one on loan costs nothing
  ok.ok(r.bank.swaps>0);ok.equal(sold,r.bank.years.reduce((n,y)=>n+(y.horses??0),0),'The facts and the account say the same');// One that an owner sent on trial has a fact of its own and may be here at the end.
  ok.equal(r.career.state!.horses.filter(h=>!h.call).length,stay,'Every horse that came or went is a fact')}
 // The table is the only one now, so there is nothing left to try out beside it.
 said('A weak rider lives on the new table and a strong one goes on wishing')
}
// Everything again with the same seed.
{const run=()=>JSON.stringify(play({seed:5,level:'fair',seasons:2}).memory);ok.ok(run()===run(),'The same seed plays the same career');said('Plans hold, and the same seed gives the same years')}
