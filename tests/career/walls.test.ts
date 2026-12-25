// The boards of winners: who stood there before the career began, that your own name goes up
// and stays, that a first season is enough for it on a small one, and what the four pay.
// Run: npx tsx tests/career/walls.test.ts
import {strict as ok} from 'node:assert'
import {fork} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {calendar,places,showOf} from '../../content/season-plan'
import {four,inRow,nine,past,rows,yearOf} from '../../content/season-walls'
import * as K from '../../web/career'
import {classes} from '../../web/contest'
import {asHolder,bonus,isFour,lately,next,run} from '../../web/career/four'
import {allRings,has,lastYear,onBoard,rings,slats,winners} from '../../web/career/walls'
import {play,type Level} from '../../tools/career/play'

const start=(seed=7,team='BEL')=>K.found({name:'Robin Sample',team,rider:0,look:0,horse:'Paperboat',hard:1,seed}),shows=calendar(1).filter(has),copy=<T>(v:T):T=>structuredClone(v)
ok.equal(yearOf(1),2026);ok.equal(allRings,32)

// --- Before the career -----------------------------------------------------------------------
// Every seed looks at every board of a year, which is 40 s, so each has a process of its own.
const seeds=[1,7,23,404],child=!!process.send
const others=Promise.all(child?[]:seeds.slice(1).map((_,i)=>new Promise<void>((yes,no)=>{const c=fork(fileURLToPath(import.meta.url),[String(i+1)],{execArgv:process.execArgv,stdio:['ignore','ignore','inherit','ipc']});c.once('error',no);c.once('exit',n=>n===0?yes():no(new Error(`The boards of seed ${seeds[i+1]} failed`)))})))
for(const seed of [seeds[child?+process.argv[2]:0]]){
 const c=start(seed),before=JSON.stringify(c);let his=0,hers=0,rivals=0;const lands=new Set<string>(),who=new Map<string,number>()
 for(const s of shows){
  const list=winners(c,s);ok.deepEqual(winners(start(seed),s),list,'The same career has the same past');const small=classes(s).some(k=>k.upto)
  ok.ok(list.length>=12&&list.length<=rows,`${s.id} has ${list.length} names`);ok.ok(list.every((w,i)=>w.s<1&&w.n&&w.t&&w.h&&(!i||w.s<=list[i-1].s)),s.id)
  if(!small)ok.equal(new Set(list.map(w=>w.s)).size,list.length,'One winner a year')
  // George of Hickstead stands on the last line for good, and it was not the small one.
  else ok.equal(list.filter(w=>w.small).length,(list.length>>1)-Number(list.at(-1)!.n==='George Adeyemi'),`${s.id}: half of a small board is the Small Grand Prix`)
  ok.ok(list.every(w=>w.n!=='Robin Sample'),'You have won nothing before you began')
  for(const w of list){who.set(w.n,(who.get(w.n)??0)+1);if(w.h===nine.horse){ok.equal(w.n,nine.who);his++;lands.add(places[s.place].flag)}if(w.n==='Hanneke Boswinkel'){hers++;ok.equal(s.place,'rotterdam');ok.ok(w.s<-20,'A long time ago')}}
  if(c.state!.duels&&list.slice(0,5).some(w=>c.state!.world.riders.some(q=>q.n===w.n)))rivals++
 }
 ok.equal(lands.size,nine.countries);ok.ok(his>=nine.countries&&his<nine.countries+4,`Nattergal has won ${his} times in nine countries`);ok.equal(hers,1)
 ok.ok(rivals>shows.length*.8,`${rivals} of ${shows.length} boards have somebody on them who still rides`)
 // Nobody has won everything, and the names are not all different either.
 const most=Math.max(...who.values());ok.ok(most>5&&most<60,`${most} times the same name`);ok.equal(JSON.stringify(c),before,'Asking writes nothing')
}
if(child)process.exit(0)
ok.ok(Object.keys(past).every(id=>shows.some(s=>s.id===id)))
// The mare of Rotterdam stays on her board as long as it hangs there.
{const c=start();c.season=12;ok.equal(winners(c,showOf(12,'25rotterdam')!).at(-1)!.n,'Hanneke Boswinkel')}

// --- Whole careers ----------------------------------------------------------------------------
let own=0,first=0,careers=0,paid=0,doors=0
for(const [level,seed,seasons,field] of [['weak',3,1,20],['fair',4,2,50],['strong',2,2,50],['fair',9,1,50]] as [Level,number,number,number][]){
 let won:{id:string,small:boolean,s:number}[]=[]
 const {career:c}=play({level,seed,seasons,field,on:{week(_,at){
  // On the evening of a win the name hangs there, and it is the first of its class.
  const y=at.career.state!;for(const q of y.log)if(q.n===1&&(onBoard({kind:q.k})||q.small)&&q.k!=='championship'){const s=showOf(q.s,q.w+q.p);if(s&&has(s)&&!won.some(p=>p.id===s.id&&p.s===q.s&&p.small===!!q.small)){
   won.push({id:s.id,small:!!q.small,s:q.s});if(q.s!==at.career.season)continue
   const top=winners(at.career,s).filter(w=>!!w.small===!!q.small)[0];ok.ok(top.you&&top.s===q.s&&top.h===q.o,`${s.id}: ${JSON.stringify(top)}`)
   const mine=slats(at.career,s).find(w=>!!w.small===!!q.small)!;ok.ok(mine.you&&mine.year===yearOf(q.s)&&mine.name==='Robin Sample'||mine.name===y.name,s.id)
  }}
 }}})
 careers++;if(won.length)own++;if(won.some(w=>w.s===1))first++
 // What was ridden is on the board afterwards, whoever has won it.
 for(const s of shows){const list=winners(c,s);ok.ok(list.length>=12&&list.every((w,i)=>!i||w.s<=list[i-1].s),s.id);const w=c.state!.walls?.[s.id];if(s.week<50)ok.ok(w&&w.some(q=>q[0]>0),`${s.id} is written down`)}
 for(const w of won){const s=showOf(c.season,w.id)??showOf(w.s,w.id)!;ok.ok(winners(c,s).some(q=>q.you&&q.s===w.s&&!!q.small===w.small),`The name stays on ${w.id}`);// Out in the country there is a board as well, but no ring.
  ok.equal(rings(c).includes(s.place),places[s.place].site!==undefined,s.place)}
 ok.equal(new Set(rings(c)).size,rings(c).length);ok.ok(rings(c).length<=allRings)
 for(const w of won.filter(w=>w.s===c.season-1)){const s=showOf(c.season,w.id);if(s)ok.ok(lastYear(c,s,w.small?{kind:'jumpoff',upto:120}:{kind:'grandprix'})?.you,'Last year it was you')}
 // The save opens with all of it, and without it, and what is broken in it costs nothing else.
 const text=JSON.stringify(c.state!.walls);ok.ok(text.length<13e3*(c.season+1),`${text.length>>10} KB of boards`);ok.ok(Object.values(c.state!.walls!).every(l=>l.length<=rows))
 ok.equal(JSON.stringify(K.checkedState(copy(c.state!)).walls),text)
 const older=copy(c);delete older.state!.walls;older.state=K.checkedState(older.state!);ok.equal(older.state.walls,undefined)
 for(const w of won){const s=showOf(c.season,w.id)??showOf(w.s,w.id)!;ok.ok(winners(older,s).some(q=>q.you&&q.s===w.s),'An older save has your own wins from the log')}
 for(const s of shows)ok.ok(winners(older,s).length>=12)
 const bad=copy(c.state!) as unknown as {walls:Record<string,unknown>},id=shows[0].id;bad.walls={[id]:[[1,'Somebody','BEL','Horse'],[1.5,'X','BEL','Y'],[1,'<b>','BEL','Y'],[1,'X','XXX','Y'],null,'x'],nowhere:[[1,'X','BEL','Y']],[shows[1].id]:7}
 ok.deepEqual(K.checkedState(bad as unknown as typeof c.state & object).walls,{[id]:[[1,'Somebody','BEL','Horse']]});for(const v of [null,7,[],'x',{}])ok.equal(K.checkedState({...copy(c.state!),walls:v} as never).walls,undefined)
 paid+=c.state!.log.filter(q=>q.n===1&&isFour(q.w+q.p)).length;if(asHolder(c,next(c).id))doors++
}
ok.ok(first>=2,`${first} of ${careers} careers have a name on a board in the first year`)

// --- The four ----------------------------------------------------------------------------------
ok.equal(new Set(four).size,4);ok.ok(four.every(id=>{const s=showOf(1,id);return s&&s.level===5&&has(s)}))
{
 const c=start(),y=c.state!,win=(id:string,s:number)=>{const q=calendar(1).find(p=>p.id===id)!;y.log.push({s,w:q.week,p:q.place,l:q.level,k:'grandprix',h:160,o:'Paperboat',n:1,of:40,f:0,t:41,e:0,q:0} as never);c.season=s;y.week=q.week}
 ok.equal(run(c),0);ok.ok(!asHolder(c,next(c).id),'Nobody is let in who has won none of them')
 const at=(n:number,then:string)=>{ok.equal(run(c),n);ok.equal(next(c).id,then);ok.ok(asHolder(c,then));for(const id of four)if(id!==then)ok.ok(!asHolder(c,id))}
 win(four[1],1);at(1,four[2]);win(four[2],1);at(2,four[3]);win(four[3],1);at(3,four[0]);ok.equal(next(c).s,2,'It goes on over the winter')
 win(four[0],2);at(4,four[1]);win(four[1],2);at(1,four[2]);ok.deepEqual([1,2,3,4].map(bonus),inRow.slice(1))
 // One that is lost is the end of it.
 c.season=2;y.week=calendar(1).find(q=>q.id===four[2])!.week+1;y.walls={[four[2]]:[[2,'Halvard Nesset','NOR','Nattergal']]};ok.equal(run(c),0);ok.equal(lately(c)[0].won?.n,'Halvard Nesset')
}
await others
console.log({own,first,careers,fours:paid,doors})
