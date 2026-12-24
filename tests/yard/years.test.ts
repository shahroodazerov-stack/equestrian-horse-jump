// The years of a horse on one line: where a day lies on it, what its diary says there,
// and that body, coat, mane and season go from the first day to today without a jump.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {between,birthdays,brushAt,figureAt,furAt,hasYears,maneAt,markAt,marksOf,moultAt,painter,seasonAt,spotOf,tailAt,tallAt,wetAt,weekAt} from '../../web/yard/years'
import {ageSaid,metres} from '../../content/yard/years'
import {moment,type Life} from '../../web/yard/life'
import {lightness} from '../../web/yard/genes'

const near=(a:number,b:number,by:number,what='')=>assert.ok(Math.abs(a-b)<=by,`${what} ${a} is not ${b}`)
// --- The line. There and back is the same place, and the first year is the longest.
for(const all of [3,40,260,900])for(const u of [0,.1,.5,.93,1])near(spotOf(weekAt(u,all),all),u,1e-9)
{const b=birthdays(260);assert.deepEqual(b.map(q=>q.year),[1,2,3,4]);assert.ok(b[0].u>.35,'The first year has room');assert.ok(b.every((q,i)=>!i||q.u>b[i-1].u))}
assert.equal(birthdays(30).length,0);assert.ok(birthdays(52*24).length<=24)

// --- What stands on it.
const born=moment(1,15),l={born,dam:'own3',size:168,diary:[[born,'born',2,40],[born,'stood',48],[born,'named','Orion'],[born+4,'learned','halter'],[born+30,'seen','calm',1,0],[born+154,'backed'],[born+212,'first','Paris',110],[born+214,'first','Rome',110]]} as unknown as Life
const list=marksOf(l,born+260,'Orion',[{horse:'Orion',season:5,week:40,place:2,town:'Rome',kind:'speed',tall:120,faults:[0],time:61} as never])
assert.deepEqual(list.map(m=>m.line.replace(/\u00a0/g,' ')),['Stood after 48 minutes.','Named Orion.','First headcollar: done.','First rider up.','First show: Paris, 1.10 m.','Rome, Speed class 1.20 m: 2nd.']);assert.match(list.at(-1)!.line,/Rome.*2nd/)
assert.ok(list.every((m,i)=>m.u>=0&&m.u<=1&&(!i||m.u-list[i-1].u>.02)),'No two marks on one place')
assert.equal(markAt(list,list[3].u)?.line,'First rider up.');assert.equal(markAt(list,(list[2].u+list[3].u)/2),undefined)
// Nothing of tomorrow stands on it, and a horse that came grown has no such page.
assert.ok(marksOf(l,born+100,'Orion').every(m=>m.w<=100))
assert.ok(hasYears(l,born+3));assert.ok(!hasYears(l,born));assert.ok(!hasYears({...l,dam:'x',diary:[]} as unknown as Life,born+300));assert.ok(!hasYears(undefined,1))

// --- The body grows and never shrinks, and it ends as the grown horse of the scene.
for(let w=1;w<=320;w++){
 assert.ok(tallAt(l,w)>=tallAt(l,w-1));const a=figureAt(w-1),b=figureAt(w);for(const k of ['neck','head','ear','leg','bone'] as const){assert.ok(b[k]>=a[k]-1e-9);near(a[k],b[k],.02,k+w)}
 near(maneAt(w),maneAt(w-1),.03);near(tailAt(w),tailAt(w-1),.03);assert.ok(brushAt(w)>=0)
}
{const g=figureAt(320);for(const v of [...g.trunk,g.neck,g.head,g.ear,g.leg,g.bone])near(v,1,1e-6);assert.equal(tallAt(l,400),168);assert.ok(figureAt(0).leg>figureAt(0).trunk[1]*1.6,'A foal is legs')}
near(wetAt(0),1,1e-6);near(wetAt(1),0,1e-6);near(moultAt(0),0,1e-6);near(moultAt(40),1,1e-6)
// Winter coats: most on a weanling, hardly any in July.
assert.ok(furAt(40,moment(2,3))>furAt(300,moment(6,3)));near(furAt(300,moment(6,28)),1,.01)

// --- The coat. A grey is born dark and never gets darker again, and no colour jumps.
const grey='Ee Aa nn dd Gn nn nn nn nn nn 5050555048',light=(p:{coat:readonly number[]})=>p.coat[0]*.3+p.coat[1]*.6+p.coat[2]*.1,paint=painter(grey,700)
assert.ok(lightness(grey,10)!>60);assert.ok(light(paint(0))<.13);assert.ok(light(paint(620))>.35)
for(let w=60;w<700;w++)assert.ok(light(paint(w))>=light(paint(w-1))-2e-3,'Lighter every year, week '+w)
for(const genes of [grey,'EE Aa nn dd nn nn nn nn nn nn 5080505045','ee aa nn dd nn nn nn ff nn nn 5030505045','Ee aa nn dd SS nn nn nn nn nn 5050505045'])for(let w=1,q=painter(genes,700);w<700;w++)for(let i=0;i<3;i++)near(q(w).coat[i],q(w-1).coat[i],.02,'coat in week '+w)
assert.deepEqual(between(paint(0),paint(300),0),paint(0))

// --- The year goes round: snow in January, none in July, green in June, gold in October.
assert.ok(seasonAt(moment(3,1)).snow>.9);assert.equal(seasonAt(moment(3,28)).snow,0);assert.ok(seasonAt(moment(3,24)).green>.9);assert.ok(seasonAt(moment(3,43)).gold>.8)
for(let w=1;w<=105;w++)for(const k of ['cold','green','gold','snow'] as const)near(seasonAt(moment(2,0)+w)[k],seasonAt(moment(2,0)+w-1)[k],.62,k+w)

// --- The words.
assert.deepEqual([0,1,5,20,52,70,260].map(ageSaid).map(s=>s.replace(/\u00a0/g,' ')),['First day','1 week','5 weeks','4 months','1 year','1 year, 4 months','5 years']);assert.equal(metres(105),'1.05')
// Keys and pad go through the two calls that all pages over the barn share.
{const s=readFileSync(new URL('../../web/yard/pages/years.ts',import.meta.url),'utf8');assert.match(s,/takes\(/);assert.match(s,/passOn\(/)}
console.log('The years of a horse: '+list.length+' marks, '+birthdays(260).length+' birthdays')
