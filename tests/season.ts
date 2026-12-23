// The season without a screen: facts out of real rides, the three rivals in
// the world, the plan of a year. Run: npx tsx tests/season.ts
import {strict as ok} from 'node:assert'
import {calendar,places} from '../content/season-plan'
import type {Course} from '../content/courses'
import {trails} from '../content/country'
import {classes,courseOf,settle,sheets,standings,type Class,type Row} from '../web/contest'
import {castIds,castOf,lineups,nattergal,newYear,people,plant,ranking,stamp,takes} from '../web/rivals'
import * as K from '../web/career'
import {inWeek,opening} from '../content/season-plan'
import {checked,fresh} from '../web/vault'
import * as N from '../web/career/notice'
import {blank,type Fact,type Result} from '../web/career/facts'
import {saddle} from '../tools/career/saddle'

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
 const land=trails[0],ride=saddle(land,{aids:true,until:90}),half=N.roundFact({...where,cls:cls('ride')},land,ride.events,ride.result);ok.equal(half.end,6,'Pulled up halfway')
 ok.equal(N.kindOf(land,land.g.find(g=>land.fords!.includes(g.num))!),'ford');ok.deepEqual([...new Set(land.g.filter(g=>g.k).map(g=>N.kindOf(land,g)))].sort(),['brush','ford','timber'])
 said(rides+felled+4+' real rides tell the truth')
}
// The new riding reports more. Written by hand until it is there.
{
 const c=courseOf(calendar(1).find(s=>s.id==='12barcelona')!,1,cls('grandprix',2)),at=(n:number)=>c.g.findIndex(g=>g.k&&g.num===n&&g.part<2),jump=(distance:number,mean=60)=>({pace:mean,line:mean,balance:mean,distance,scope:50})
 const log:N.Seen[]=[{type:20,index:-1,tick:10},{type:3,index:at(1),tick:20},{type:4,index:at(1),tick:30},{type:32,index:at(1),tick:40,jump:jump(60)},
  {type:22,index:at(2),tick:50},{type:3,index:at(2),tick:60},{type:4,index:at(2),tick:70},{type:32,index:at(2),tick:80,jump:jump(20)},
  {type:23,index:at(3),tick:90},{type:3,index:at(3),tick:95},{type:4,index:at(3),tick:100},{type:6,index:at(3),tick:104,value:4},{type:27,index:-1,tick:110},
  {type:7,index:at(4),tick:120,value:4},{type:24,index:at(4),tick:121,value:4},{type:21,index:at(4),tick:140},{type:4,index:at(4),tick:150},{type:32,index:at(4),tick:160,jump:jump(90,88)}]
 const f=N.roundFact(where,c,log,{status:1,score:8,time:70})
 ok.deepEqual(f.fright!.map(q=>q.n),[1],'A look that names no fence belongs to the next one. Fence 4 had a stop and is no fright');ok.deepEqual(f.saved!.map(q=>q.n),[2],'A bad distance with a rail is no save')
 ok.deepEqual(f.stops!.map(q=>q.n),[4],'A run-out told twice is one stop');ok.equal(f.lost!.n,3);ok.equal(f.best!.n,4)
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
const copy=<X>(x:X):X=>JSON.parse(JSON.stringify(x)),setup=(seed:number,team='BEL'):K.Setup=>({name:'Robin Sample',team,rider:0,look:0,horse:'Paperboat',hard:1,seed})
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
