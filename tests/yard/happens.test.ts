// What a week at home brings. The first weeks have one thing each, later there is one every
// few weeks, nothing comes again too soon, and whoever is not there loses nothing.
import assert from 'node:assert/strict'
import * as K from '../../web/career.ts'
import {sentence} from '../../content/yard/diary'
import {afterWeek} from '../../web/yard/calendar'
import {clipped,did,kinds,thisWeek,without,type Kind} from '../../web/yard/happens'
import {moment,sound,weekOf} from '../../web/yard/life'
import {lifeOf,keep} from '../../web/yard/record'

const print=process.argv.includes('--print')
const found=(seed:number,week:number)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:seed%6,horse:'Paperboat',hard:1,seed},120000);c.state!.week=week;return c}
const at=(c:K.Career)=>moment(c.season,c.state!.week)
const end=(c:K.Career)=>{afterWeek(c.state!,c.season,[]);c.state!.week++}
const log:string[]=[]
// --- From January on: three weeks, three things, none twice.
for(let seed=1;seed<=40;seed++){
 const c=found(seed,4),got:Kind[]=[];for(let i=0;i<3;i++){const q=thisWeek(c);assert.ok(q&&!q.done,`Career ${seed}, week ${c.state!.week}: a first week at home without anything in it`);assert.deepEqual(thisWeek(c),q,'The same question has the same answer');got.push(q.kind);end(c)}
 assert.equal(new Set(got).size,3,got.join(' '));log.push(got.join(' '))
}
assert.ok(new Set(log).size>=4,'Every career begins with the same three weeks')
// --- A year at home, once with you and once without.
let most=0,least=99
for(let seed=1;seed<=20;seed++)for(const there of [true,false]){
 const c=found(seed,1),y=c.state!,seen:[Kind,number][]=[]
 for(let w=0;w<48;w++){
  const q=thisWeek(c)
  if(q){
   seen.push([q.kind,at(c)]);const h=y.horses.find(h=>h.id===q.id)!,was=lifeOf(y,h,at(c))
   if(there){const l=did(was,q.kind,at(c),.8,2);assert.ok(sound(l)&&l.trust>was.trust,q.kind);assert.deepEqual(did(l,q.kind,at(c),.8),l,'Once a week');keep(y,h,l,at(c));assert.equal(thisWeek(c)?.done,true)}
   else assert.equal(without(structuredClone(was),q.kind,at(c)).trust,was.trust,'Nobody is punished for a week away')
  }
  end(c);assert.ok(sound(lifeOf(y,y.horses[0],at(c))))
 }
 for(const k of kinds){const own=seen.filter(q=>q[0]===k).map(q=>q[1]);own.slice(1).forEach((n,i)=>assert.ok(n-own[i]>=(k==='loose'?14:26),k+' came again after '+(n-own[i])))}
 for(const [k,n] of seen)if(k!=='loose')assert.ok(weekOf(n)<=9||weekOf(n)>=43,k+' in week '+weekOf(n))
 seen.slice(1).forEach((q,i)=>assert.ok(q[0]!==seen[i][0],'Twice in a row'))
 most=Math.max(most,seen.length);least=Math.min(least,seen.length)
}
assert.ok(least>=3&&most<=8,`Between ${least} and ${most} a year`)
// --- What is left of it: a line that is not empty, and a clip that grows out.
{
 const c=found(3,4),y=c.state!,h=y.horses[0],l=did(lifeOf(y,h,at(c)),'clip',at(c),.9,2)
 assert.deepEqual([0,4,8,12,13].map(w=>clipped(l,at(c)+w)[1]>0),[true,true,true,false,false]);assert.equal(clipped(l,at(c))[0],2)
 for(const k of kinds)assert.ok(sentence(did(lifeOf(y,h,at(c)),k,at(c),.9).diary.at(-1)!,h.name).length>8,k)
 const loose=without(structuredClone(lifeOf(y,h,at(c))),'loose',at(c));assert.ok(sentence(loose.diary.at(-1)!,h.name).length>8)
 assert.ok(!sound({...l,met:[['fire',1,1]]})&&!sound({...l,clip:[7,1]}),'A save that was changed by hand')
}
// --- The Monday after a show belongs to the show.
{const c=found(5,6),y=c.state!;(y as {visit?:unknown}).visit={};assert.equal(thisWeek(c),undefined)}
if(print)console.log(log.join('\n'))
console.log(`40 careers, ${new Set(log).size} different beginnings, ${least} to ${most} things a year with one horse`)
