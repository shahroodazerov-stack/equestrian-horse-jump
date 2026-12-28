// The final where the last four ride each other's horses: who rides what, who has won, and that the
// horses are as different as the page says.
import assert from 'node:assert/strict'
import {presets} from '../../content/ride-events'
import {skills} from '../../tools/riding/players'
import {round} from '../../tools/riding/round'
import {finalOf,fresh,heights,restored,rideOn,type Kept} from '../../web/four/final'
import {guests} from '../../web/four/horses'
import {board,horseIn,jumpOff,lost,manner,next,ridden,rides,rivalRound,standings,you,type Final,type Four,type Round} from '../../web/four/rules'
import {roster} from '../../web/show'

// Four rounds on four horses, on the own one first. No horse twice in a round, nor twice in a row.
for(let k=0;k<4;k++){assert.deepEqual([0,1,2,3].map(i=>horseIn(i,k)).sort(),[0,1,2,3]);assert.equal(horseIn(0,k),k)}
const all=[0,1,2,3].flatMap(i=>[0,1,2,3].map(k=>horseIn(i,k)));for(let n=0;n<16;n++)assert(!all.slice(n+1,n+3).includes(all[n]),'A horse has two others before it goes again')

const r=(faults:number,time=50,status=1):Round=>({faults,time,status}),play=(q:Kept,mine:Round[]):Final=>finalOf({...q,mine})
let offs=0,mineIn=0,shared=0
for(let seed=1;seed<=300;seed++){
 const q={...fresh(seed,seed%6),tall:heights[seed%5]},empty=play(q,[]),me=you(empty)
 assert.equal(new Set(empty.four.map(f=>f.horse.name)).size,4);assert.deepEqual(next(empty),{round:0,horse:me})
 const mine:Round[]=[]
 for(let i=0;i<rides;i++){
  const f=play(q,mine),b=board(f),before=structuredClone(b);assert.equal(next(f)!.horse,horseIn(i,me));assert.equal(rideOn(q,f,horseIn(i,me)).lent===undefined,!i,'Only the first is his own')
  b.forEach((l,k)=>assert.equal(l.length,k<me?i+1:i,'Whoever starts before you has been'))
  mine.push(r(4*((seed+i)%2)));board(play(q,mine)).forEach((l,k)=>{if(k!==me)assert.deepEqual(l.slice(0,before[k].length),before[k],'What was ridden stays')})
  const even=standings(play(q,mine),true);assert(even.every(t=>t.rounds.length===i+1),'After a round everybody has ridden as often')
 }
 let f=play(q,mine);const j=jumpOff(f),s=standings(f),least=Math.min(...s.map(t=>t.faults));assert(board(f).every(l=>l.length===rides))
 assert.equal(!!j,s.filter(t=>t.faults===least).length>1,'A jump-off when two are level on top, and only then')
 if(j){
  offs++;if(j.riders.length<4)assert(!j.riders.includes(j.horse),'On the horse of none of them')
  assert.equal(!!next(f),j.riders.includes(me));assert.equal(j.over,!j.riders.includes(me))
  if(!j.over){mineIn++;assert(j.riders.every(k=>s.find(t=>t.k===k)!.place===1),'Level until it is ridden');f=play(q,[...mine,r(0,1)]);assert.equal(standings(f)[0].k,me,'Nobody beats one second');assert.equal(next(f),undefined)
   const last=standings(play(q,[...mine,r(0,20,2)])),at=last.find(t=>t.k===me)!;assert.equal(at.place,1+last.filter(t=>t.off?.status===1).length,'Who does not come home is behind those who do');assert(last.slice(j.riders.length).every(t=>t.faults>least))}
 }else assert.equal(next(f),undefined)
 const end=standings(f);shared+=Number(end[0].place===end[1].place);end.forEach((t,i)=>assert(!i||end[i-1].faults<=t.faults))
 assert.deepEqual(standings(f),standings(play(q,f.mine)),'The same dice, the same final')
 assert.equal(ridden(f,me).length,4);assert.equal(new Set(ridden(f,me).map(t=>t.k)).size,4)
}
assert(offs>30&&offs<200&&mineIn>10,'Jump-offs: '+offs);assert(shared<3)
// A round that is not finished counts, and he rides on.
{const f=play(fresh(5),[r(0,30,2)]);assert.equal(standings(f,true).find(t=>t.k===you(f))!.faults,lost);assert.equal(next(f)!.round,1)}

// The career lays its own four, and may let all of them ride by themselves.
{const g=guests(),four:Four[]=roster.slice(0,4).map((s,i)=>({id:i,name:s.name,team:s.team,skill:s.skill,horse:g[s.horse]})),f:Final={four,course:finalOf(fresh(1)).course,seed:9,mine:[]};assert.equal(next(f),undefined);assert(board(f).every(l=>l.length===4));assert.equal(standings(f)[0].place,1)}
// Everybody goes better on the own horse, and a horse with bad habits goes worse under a stranger. Under its own rider it goes as before.
{
 const c=finalOf(fresh(1)).course,q:Four={id:3,name:'',team:'',skill:.9,horse:guests().Romero},bad={...q.horse,hand:{pace:1,leg:0,hand:-1,turn:0}},mean=(h:typeof q.horse,own:boolean)=>{let n=0;for(let i=0;i<3000;i++){const x=rivalRound(q,h,own,c,i);n+=x.status===1?x.faults:lost}return n/3000}
 const own=mean(q.horse,true),away=mean(q.horse,false),worse=mean(bad,false);assert(own<away*.8,`${own} ${away}`);assert(worse>away*1.15,`${away} ${worse}`);assert.equal(mean(bad,true),own)
}
// Each of the ten best has a horse, and no two of them go alike.
const g=guests();for(const s of roster.slice(0,10))assert(g[s.horse],s.horse+' is missing')
assert.equal(new Set(Object.values(g).map(h=>h.says)).size,10);assert(manner(g.Marengo).rail>1.5*manner(g.Fontane).rail)
// In the saddle one feels it: the cold one takes longer than the hot one over the same fences, as long as the hot
// one lets himself be turned.
{const c=finalOf(fresh(1)).course,time=(n:string)=>{let t=0,k=0;for(let seed=0;seed<8;seed++){const q=round(c,skills.near,{seed,traits:g[n].mount,help:presets.expert});if(q.status===1&&!q.stops&&q.time<c.limit*1.1){t+=q.time;k++}}return t/k},hot=time('Marengo'),cold=time('Nordan');assert(cold-hot>1.2,`Nordan ${cold.toFixed(1)}, Marengo ${hot.toFixed(1)}`)}

// What is kept is small and is checked.
const q:Kept={...fresh(77,4,80),mine:[r(4),r(0,51.2)]},anew=fresh(1)
assert.deepEqual(restored(JSON.stringify(q),anew),q);for(const bad of [null,'','{}','7',JSON.stringify({...q,site:99}),JSON.stringify({...q,mine:[{}]}),JSON.stringify({...q,mount:6}),JSON.stringify({...q,seed:-1})])assert.equal(restored(bad,anew),anew)
{const f=finalOf(q),a=rideOn(q,f,(you(f)+1)%4),b=rideOn(q,f,(you(f)+2)%4);assert.equal(a.lent!.from,4);assert.notEqual(a.lent!.horse,b.lent!.horse);assert.deepEqual(a.g,b.g,'The same fences')}
console.log(`Four horses: ${offs} of 300 finals went to a jump-off, and nobody ever rode the same horse twice in a row`)
