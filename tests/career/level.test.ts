// The strength of the other riders: a smooth number that changes them and
// nothing else, fields like those of real sport at 100, and careers from before
// there was a number. Run: npx tsx tests/career/level.test.ts
import {strict as ok} from 'node:assert'
import * as S from '../../content/strength'
import {calendar,places} from '../../content/season-plan'
import {classes,sheets} from '../../web/contest'
import {lineups,ranking,stamp} from '../../web/rivals'
import * as K from '../../web/career'
import {advice,later,setLevel,since} from '../../web/career/level'
import {measure,old,share,speed} from '../../tools/career/strength'
import {checked,fresh} from '../../web/vault'
import {stops} from '../../content/circuit'
import {opened} from '../../web/contest'

// --- The curve -------------------------------------------------------------------
let last=S.field(0),bend=0
for(let n=.5;n<=110;n+=.5){const f=S.field(n);ok.ok(f.rails<last.rails&&f.pace>last.pace,'One more is a little more: '+n);ok.ok(last.rails-f.rails<.03&&f.pace-last.pace<.002,'and never a jump: '+n);bend=Math.max(bend,last.rails-f.rails);last=f}
ok.deepEqual(S.field(100),{rails:1,pace:1});ok.deepEqual([S.whole(-4),S.whole(230),S.whole(73.6),S.whole(NaN)],[0,110,74,100])
ok.deepEqual([20,50,80,100,110].map(n=>S.wordOf(n)),S.words.map(w=>w.en));ok.ok(S.words.every(w=>w.de&&w.about.de&&!/!/.test(w.about.en+w.about.de)))
// --- Fields as they are at 100 -----------------------------------------------------
const seeds=[3,11],at=new Map([20,50,80,100,110].map(n=>[n,measure(n,seeds)]))
for(const [tall,real] of Object.entries(S.sport)){const q=share(at.get(100)!.get(tall)!);ok.ok(Math.abs(q-real)<.125,`At 100 a field over ${tall} is ${Math.round(100*q)} % clear, in real sport ${Math.round(100*real)} %`)}
for(const key of ['all','grandprix 130','grandprix 160','speed 110'])for(const [a,b] of [[20,50],[50,80],[80,100],[100,110]]){const p=at.get(a)!.get(key)!,q=at.get(b)!.get(key)!;ok.ok(share(q)>share(p)&&speed(q)>speed(p),`${key}: ${b} is stronger than ${a}`)}
// The settings of before feel the same as their numbers: as many clear rounds, and as much
// quicker or slower than each other. Metres a second themselves can't be compared any more.
// On riding 30 whoever is good rides a jump-off half a metre a second faster than on the one
// that these were measured on, and the others went with him, at every number alike.
// Both on the ground that the numbers of `old` come from: many courses have a kinder beginning
// since then.
opened.laid=()=>Object.fromEntries(stops.map((_,site)=>[site,[1e6,0,0]]))
const now=S.before.map(n=>measure(n,seeds).get('all')!),even=(i:number)=>speed(now[i])/speed(now[1]),was=(i:number)=>old[i].speed/old[1].speed
for(const [i,o] of old.entries())ok.ok(Math.abs(share(now[i])-o.clear)<.06&&Math.abs(even(i)-was(i))<.006,`${o.name}: clear ${share(now[i]).toFixed(3)}, was ${o.clear}, winners ${even(i).toFixed(3)} of those in the middle, were ${was(i).toFixed(3)}`)
opened.laid=undefined
// --- The same rider on the same day --------------------------------------------------
// Whoever is clear at 50 is clear at 100: the number moves everybody the same way.
const found=(more:Partial<K.Setup>={})=>K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:5,...more}),c=found(),y=c.state!
{
 let same=0,turned=0
 for(const s of calendar(1).filter(s=>!places[s.place].land).slice(0,30)){
  const line=lineups(y.world,5,1,s.week,ranking(y.world,stamp(1,s.week)))[s.id],i=classes(s).findIndex(k=>k.kind==='grandprix');if(i<0)continue
  const [a,b]=[50,100].map(n=>sheets(y.world,s,1,classes(s)[i],i,line,5,0,n).rows);ok.deepEqual(a.map(q=>[q.id,q.h]),b.map(q=>[q.id,q.h]),'The same riders on the same horses')
  for(const [k,q] of a.entries())if(!q.r[0][0]&&!q.r[0][2]){if(!b[k].r[0][0]&&!b[k].r[0][2])same++;else turned++}
 }
 ok.ok(same>60&&!turned,`${same} stay clear, ${turned} do not`)
}
// --- It changes the others and nothing else ----------------------------------------------
{
 const [a,b]=[20,100].map(level=>{const c=found({level}),y=c.state!;while(y.week<9)K.endWeek(c);return c})
 ok.deepEqual({...b.state,level:0,started:0},{...a.state,level:0,started:0},'The world goes on the same, whatever the number')
 const s=calendar(1).find(s=>s.week===9&&!s.level&&!places[s.place].land)!,ride=(c:K.Career)=>{ok.equal(K.arrive(c,s.id,[1]),'');ok.equal(K.enter(c,1),'');return K.ticket(c)!}
 const p=ride(a),q=ride(b);ok.deepEqual([p.course,p.horse,p.fatigue,p.cls,a.cash],[q.course,q.horse,q.fatigue,q.cls,b.cash],'The same course, horse, fee and prize')
 const [ra,rb]=[a,b].map(c=>c.state!.visit!.live!.rows);ok.ok(ra.reduce((n,r)=>n+r.r[0][0],0)>rb.reduce((n,r)=>n+r.r[0][0],0),'More rails at 20')
 K.ridden(a,{status:1,score:0,time:50,tired:.1});ok.equal(a.state!.log.at(-1)!.d,20,'The number stands beside the result')
}
// --- What the career says about it --------------------------------------------------------
{
 const rec=(n:number,d:number|undefined,k:K.Class['kind']='speed',of=25):K.Rec=>({s:1,w:3,p:'rome',l:0,k,h:120,o:'Paperboat',n,of,f:0,t:60,e:0,q:0,...(d===undefined?{}:{d})}),say=(level:number,places:number[],d=level)=>{setLevel(c,level);y.log=places.map(n=>rec(n,d));return advice(c,'en')}
 ok.equal(say(60,[1,1,1,1,1]),undefined,'Five classes say nothing yet');const up=say(60,[1,3,1,1,8,1,1,2,1,4])!;ok.ok(up.from===60&&up.to>65&&up.to<80,'Six wins in ten: '+up.to);ok.equal(up.why,'You won six of the last ten classes.')
 ok.equal(say(60,[4,9,1,12,6,3,15,2,7,10]),undefined,'A win now and then is as it should be');const down=say(90,[18,22,0,16,20,14,23,19,12,21])!;ok.ok(down.to<85&&down.to>70,'Never near the front: '+down.to);ok.equal(down.why,'Your best place in the last ten classes was 12th.');ok.equal(advice(c,'de')!.why,'In den letzten zehn Prüfungen war Platz 12 dein bester.')
 ok.equal(y.level,90,'Nothing changes by itself');later(c);ok.equal(advice(c),undefined,'Said once and declined');y.week+=10;ok.ok(advice(c));y.week-=10
 y.log=[...Array(10).fill(0).map(()=>rec(1,90)),...[1,2,1].map(n=>rec(n,60))];setLevel(c,60);ok.equal(since(c).length,3,'Results against another field do not count');ok.equal(advice(c),undefined)
 y.log=Array(10).fill(0).map(()=>rec(1,60,'nations'));ok.equal(advice(c),undefined);say(110,Array(10).fill(1));ok.equal(advice(c),undefined,'There is nothing above 110');ok.equal(say(0,Array(10).fill(0)),undefined);y.log=[];setLevel(c,100)
}
// One course at the start of the game: more rails, a lower number.
ok.ok(S.like({down:0,fences:10,tall:100})>S.like({down:2,fences:10,tall:100})&&S.like({down:6,fences:10,tall:100})<=20);for(let d=0;d<=10;d++)ok.ok(S.like({down:d,fences:10,tall:110})>=10)
// --- Careers from before ---------------------------------------------------------------------
for(const hard of [0,1,2]){
 const c=found({hard});delete c.state!.level;const got=checked({...fresh(),career:JSON.parse(JSON.stringify(c))}).career!.state!
 ok.equal(S.levelOf(got),S.before[hard]);ok.equal(got.hard,hard)
}
{const c=found({level:74}),got=checked({...fresh(),career:JSON.parse(JSON.stringify(c))}).career!.state!;ok.equal(S.levelOf(got),74);for(const level of [-1,111,50.5,'x'])ok.throws(()=>K.checkedState({...JSON.parse(JSON.stringify(c.state)),level}))}
console.log('One number moves the others and nobody else, and at 100 they ride like real fields')
