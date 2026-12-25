// The championships of the main menu on the riding that their rivals were measured on: whoever keeps one pace
// does not win, the others can be beaten, and what was begun before is finished on the
// riding and against the rivals it was begun with. Run: npx tsx tests/career/medals.test.ts
import {strict as ok} from 'node:assert'
import {ring} from '../../content/courses'
import {advance,create,order,placeOf,programs,ridingOf,rivalResult,stagesOf,tiredOf} from '../../web/competition'
import {galloped,older,rated,tested} from '../../web/career/riding'
import {checked,fresh} from '../../web/vault'

const short=programs.find(p=>p.id==='short')!,event=programs.find(p=>p.id==='event')!
// --- Which riding --------------------------------------------------------------------
const s=create('short',0);ok.equal(ridingOf(s,short.stages[0]),rated);ok.equal(stagesOf(s),short.stages)
ok.deepEqual(event.stages.map(c=>ridingOf(create('event',0),c)),[tested,galloped,rated,rated],'The dressage goes on the schooled horse, the country on the riding of its eight courses')
{const begun={...create('event',0),v:25,open:undefined};ok.deepEqual(event.stages.map(c=>ridingOf(begun,c)),[tested,older,25,25],'What was begun on 25 ends on it')}
s.fatigue=.14;ok.ok(tiredOf(s,short.stages[1])<.06&&tiredOf(s,short.stages[1])>.02,'A round in the legs is felt a little')
// --- From a save ------------------------------------------------------------------------
{
 const was=create('short',0);delete was.v;was.fatigue=.14
 const old=checked(JSON.parse(JSON.stringify({...fresh(),session:was}))).session!;ok.equal(old.v,undefined);ok.equal(ridingOf(old,short.stages[0]),older);ok.equal(tiredOf(old,short.stages[1]),.14)
 // It is ridden to its end over the fences it was begun over, and nobody else is.
 ok.deepEqual(stagesOf(old),ring.slice(3,5));for(const id of ['jump','short','team','event'])ok.ok(stagesOf({id}).every((c,i)=>c.mode||c.g.every((g,j)=>g.h===ring[({jump:[0,1,2,3,4],short:[3,4],team:[0,1],event:[-1,-1,0,3]} as Record<string,number[]>)[id][i]].g[j].h)),id);ok.equal(stagesOf(create('dress',0)),stagesOf({id:'dress'}))
 // The first round of the third rider on the list, as it was before there was a second riding.
 const q=old.field.find(q=>!q.player)!,c=stagesOf(old)[0];ok.deepEqual(rivalResult(q,c,old.seed),rivalResult(q,c,old.seed,older));ok.notDeepEqual(rivalResult(q,c,old.seed),rivalResult(q,c,old.seed,rated))
 advance(old,{status:1,score:0,time:66},.3);ok.deepEqual(old.field.find(p=>p.bib===q.bib)!.results[0],rivalResult(q,c,old.seed,older))
 const now=checked(JSON.parse(JSON.stringify({...fresh(),session:create('jump',1)}))).session!;ok.equal(now.v,rated)
 ok.throws(()=>checked(JSON.parse(JSON.stringify({...fresh(),session:{...create('jump',1),v:3}}))))
}
// --- The field ----------------------------------------------------------------------------
{
 const n=200,share=(stage:number,v:number)=>{let clear=0,all=0;for(let k=0;k<20;k++){const s=create('jump',0,500+k);for(const q of s.field)if(!q.player){const r=rivalResult(q,ring[stage],s.seed+stage*17,v);all++;clear+=+(r.status===1&&!r.score)}}return clear/all}
 const gold=(rounds:[number,number][],v:number)=>{let won=0;for(let k=0;k<n;k++){const s={...create('short',k%3,900+k*13),v};for(const [score,time] of rounds)if(!s.ended)advance(s,{status:1,score,time},.3);const rows=order(s);won+=+(placeOf(s,rows,rows.find(q=>q.player)!)===1)}return won/n}
 // The rounds of the scripted riders over the last two courses, on 23 and on the
 // riding of today: one who keeps one pace, two rails, two quiet rounds, and one who
 // turns short in the second. See tools/career/medals.ts.
 for(const {v,one,quiet,quick,most} of [{v:23,one:[[32,66],[40,65.3]],quiet:[[0,70.7],[0,69.5]],quick:[[0,70.7],[0,64.8]],most:.12},{v:rated,one:[[44,66.7],[48,66.4]],quiet:[[0,69.8],[0,68.7]],quick:[[0,67.7],[0,64.8]],most:.45}] as {v:number,one:[number,number][],quiet:[number,number][],quick:[number,number][],most:number}[]){
  const five=[0,1,2,3,4].map(k=>share(k,v));ok.ok(five[0]>.35&&five[0]<.65&&five[4]>.12&&five[4]<.4&&five[0]>five[4]+.1,`Fewer are clear where it is higher, on ${v}: ${five.map(q=>q.toFixed(2))}`)
  ok.equal(gold(one,v),0,'One pace never wins');ok.equal(gold([[4,68],[4,67]],v),0,'Nor do two rails')
  const slow=gold(quiet,v),fast=gold(quick,v);ok.ok(slow<most&&fast>.55&&fast>slow+.4,`Two clear rounds on ${v} win ${slow} at a quiet pace and ${fast} at a quick one`)
  console.log(`On ${v}, clear in the five rounds ${five.map(q=>Math.round(q*100)+' %').join(', ')}. Two clear rounds win ${Math.round(slow*100)} % quietly, ${Math.round(fast*100)} % quickly`)
 }
}
