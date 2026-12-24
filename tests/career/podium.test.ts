// The page of the first three. Every word of it is said once in both languages,
// and three careers are read for pages that come back too soon.
import {strict as ok} from 'node:assert'
import {podium as en} from '../../content/story/en/podium'
import {podium as de} from '../../content/story/de/podium'
import {blank,type Fact,type Memory,type Result,type Round,type Rider} from '../../web/career/facts'
import {chosen,podium,placeOf,type Page} from '../../web/career/podium'
import {play} from '../../tools/career/play'

const start=Date.now(),parts=['call','page','see','line'] as const
ok.deepEqual(Object.keys(de.call),Object.keys(en.call));ok.deepEqual(Object.keys(de.page),Object.keys(en.page))
for(const p of parts)for(const k of Object.keys(en[p])){
 ok.equal(de[p][k].length,en[p][k].length,p+' '+k)
 if(p==='page')en.page[k].forEach((t,i)=>{ok.equal(de.page[k][i][1],t[1],k+' is said by the same people');ok.equal(de.page[k][i].length,t.length,k)})
 if(p==='see')en.see[k].forEach((t,i)=>ok.equal(/^[~^]/.exec(t)?.[0],/^[~^]/.exec(de.see[k][i])?.[0],k))
 if(p==='line')en.line[k].forEach((t,i)=>ok.equal(de.line[k][i][0],t[0],k+' is said by the same people'))
}
const nation=(id:number)=>id?'BEL':'NOR',names=(id:number)=>id?['','Louise Dervaux','Luana Prates','Halvard Nesset','Valentin Thorau'][id]??'Bram Terpstra':'Kim Rasmussen',seen=new Set<string>()
const sound=(x:string,l:string,max=130)=>ok.ok(!/[{}!'"]|undefined|NaN|  /.test(x)&&/^[A-ZÄÖÜŻ\d]/.test(x)&&/[.?]$/.test(x)&&x.length<=max,`${l} (${x.length}): ${x}`)
function read(m:Memory,q:Result,heard:string[],time?:number):{en:Page,de:Page}|undefined{
 const o={at:q.at,seed:5,names,nation,...(time?{time}:{})},n=heard.length,a=podium(m,q,o,heard,'en');if(!a){ok.equal(heard.length,n);return}
 const size=heard.length,b=podium(m,q,o,heard,'de')!;ok.equal(b.key,a.key,'The same page in both languages');ok.equal(b.who,a.who);ok.equal(!!b.late,!!a.late)
 ok.deepEqual(podium(m,q,o,heard,'en'),a,'Drawn again, the same');ok.equal(heard.length,size,'Asked again, nothing is chosen again')
 for(const [l,p] of [['en',a],['de',b]] as const){sound(p.call,l+' call',190);sound(p.see,l+' '+p.key,150);ok.ok(p.line&&p.who,p.key);sound(p.line!,l+' '+p.key);if(p.late)sound(p.late,l+' '+p.key)}
 for(const t of chosen(heard.at(-1)!))seen.add(t)
 ok.ok(heard.every(t=>t.length<=40),'A career drops longer entries when it is loaded: '+heard.at(-1))
 return {en:a,de:b}
}
// --- Each kind of page, brought about and asked until it has said all it can --------
const at=(s:number,w:number)=>s*52+w,cls={place:'rome',level:3,cls:'grandprix',tall:145} as const
const round=(q:Partial<Round>):Round=>({k:'round',at:at(3,20),day:4,...cls,stage:0,h:1,fresh:90,end:1,faults:0,time:62.4,limit:70,best:{n:5,kind:'oxer'},...q}),result=(q:Partial<Result>):Result=>({k:'result',at:at(3,20),day:4,...cls,h:1,pos:1,of:32,prize:0,points:0,with:{id:1,s:.84},...q})
const old=[round({at:at(1,9),place:'paris',level:0,tall:115,faults:8,rails:[{n:3,kind:'oxer'},{n:4,kind:'upright'}]})],wins=(n:number,q:Partial<Result>={}):Fact[]=>Array.from({length:n},(_,i)=>result({at:at(2,1+i%40),place:'dublin',level:1,...q}))
const plain:Fact[]=[...old,...wins(4),...wins(1,{place:'paris',at:at(2,44)})]
const memory=(facts:Fact[],more:Partial<Memory>={}):Memory=>({...blank(),ids:{luana:2,halvard:3,valentin:4},horses:{1:{name:'Paperboat',sex:0,look:0,born:-5,from:'home'},2:{name:'Corvus',sex:1,look:1,born:-6,from:'market'}},facts,...more})
const all=[...Object.keys(en.page),...Object.keys(en.see)]
type Case={past:Fact[],r?:Partial<Round>,q?:Partial<Result>,more?:Partial<Memory>}
const beat=(who:Rider,id:number,pos=1):Case=>({past:[...plain,result({at:at(3,2),pos:4,with:undefined,cast:[{who,pos:7,s:.4}]})],q:{pos,with:{id,s:pos===1?.62:-.62},cast:[{who,pos:pos===1?2:1,s:pos===1?.62:-.62}]}})
const cases:Record<string,Case[]>={
 maiden:[{past:[...old,round({at:at(1,12)}),round({at:at(1,14)})]},{past:old,q:{with:{id:1,f:4}}}],aachen:[{past:plain,q:{place:'aachen',level:5},r:{place:'aachen',level:5}}],
 big:[{past:plain,q:{place:'geneva',level:5},r:{place:'geneva',level:5}},{past:plain,q:{place:'geneva',level:5,with:{id:1,f:4}},r:{place:'geneva',level:5}}],
 team1:[{past:plain,q:{cls:'nations',team:1,pos:9},r:{cls:'nations'}}],team2:[{past:plain,q:{cls:'nations',team:2,pos:9},r:{cls:'nations'}}],team3:[{past:plain,q:{cls:'nations',team:3,pos:9},r:{cls:'nations'}}],
 luana:[beat('luana',2)],halvard:[beat('halvard',3)],valentin:[beat('valentin',4)],behindluana:[beat('luana',2,2)],behindhalvard:[beat('halvard',3,3)],behindvalentin:[beat('valentin',4,2)],
 owner:[{past:plain,more:{horses:{1:{name:'Minsmere',sex:1,look:0,born:-5,owner:'philippa'}}}}],back:[{past:[...plain,{k:'body',at:at(3,2),h:1,what:'hurt',weeks:6}]}],
 there:[{past:[...plain,round({at:at(2,20),end:8,fell:{n:4,kind:'oxer'}})]}],hisfirst:[{past:[...plain,round({h:2,at:at(3,2)}),round({h:2,at:at(3,3)})],q:{h:2},r:{h:2}}],
 firstgp:[{past:[...old,...wins(4,{cls:'clock'})]}],third_:[{past:[...plain,...wins(2,{place:'rome',at:at(2,46)})]}],tenth:[{past:[...old,...wins(24)]}],
 old:[{past:plain,more:{horses:{1:{name:'Paperboat',sex:0,look:0,born:-13}}}}],close:[{past:plain,q:{with:{id:1,s:.07}}}],
 firstplaced:[{past:old,q:{pos:3,with:{id:1,s:-1.2}}}],bigplaced:[{past:plain,q:{place:'geneva',level:5,pos:2,with:{id:1,s:-1.2}},r:{place:'geneva',level:5}}],
 sunday:[{past:plain,q:{q:7}}],win:[{past:[...plain,round({cls:'clock',at:at(2,20),faults:4,rails:[{n:3,kind:'oxer'}]})],q:{cls:'clock'},r:{cls:'clock'}},{past:plain,q:{cls:'clock',with:{id:1,f:4}},r:{cls:'clock'}},{past:plain,q:{cls:'clock',with:{id:1,f:4}},r:{cls:'clock',faults:4,rails:[{n:3,kind:'oxer'}]}},{past:plain,q:{cls:'clock',level:1},r:{cls:'clock',level:1}}],
 second:[{past:plain,q:{pos:2,with:{id:1,s:-.84}}}],third:[{past:[...plain,round({at:at(2,20),faults:4,rails:[{n:3,kind:'oxer'}]})],q:{pos:3,with:{id:1,s:-.84}}},{past:plain,q:{level:0,pos:3,with:{id:1,s:-.84}},r:{level:0}}]
}
for(const key of all){
 const list=cases[key];ok.ok(list,key+' has no day here');let once=false
 list.forEach((c,day)=>{for(const indoor of [false,true])for(let k=0;k<14;k++){
  // The same class again and again, each time under another height, so that it counts as another one.
  const heard=(cases as unknown as {heard?:Record<string,string[]>}).heard??={},mine=heard[key]??=['met.luana','met.halvard','met.valentin'],place=indoor&&key==='big'?'geneva':undefined
  const r=round({...c.r,...(place?{place}:{}),tall:145-k-(indoor?20:0),day}),q=result({...c.q,...(place?{place}:{}),tall:145-k-(indoor?20:0),day}),m=memory([...c.past,r,q],c.more),p=read(m,q,mine)
  ok.ok(p,key);if(p.en.key===key)once=true
 }})
 ok.ok(once,key+' never comes')
}
for(const p of parts)for(const k of Object.keys(en[p]))en[p][k].forEach((_,i)=>ok.ok(seen.has(`${p}/${k}/${i}`),`${p}/${k}/${i} is never said`))
ok.equal(podium(memory([...plain]),result({pos:4}),{at:1,seed:1,names},[],'en'),undefined);ok.equal(podium(memory([...plain]),result({pos:1,cls:'nations',team:5}),{at:1,seed:1,names},[],'en'),undefined)
// Nobody stands beside you and speaks before you have met.
{const c=beat('luana',2),r=round({}),q=result({...c.q}),m=memory([...c.past,r,q]);ok.notEqual(podium(m,q,{at:q.at,seed:5,names},[],'en')!.who,'luana');m.facts.unshift({k:'said',at:at(1,9),scene:'onenil',who:'luana'});ok.equal(podium(m,q,{at:q.at,seed:5,names},[],'en')!.who,'luana')}
// Words that a later version no longer has are chosen again, and not a hole.
{const r=round({}),q=result({}),m=memory([...plain,r,q]),heard:string[]=[];read(m,q,heard);const id=heard[0].split(' ')[0];for(const odd of ['win/99 sunday/1/1','gone/0 gone/0','win/0 sunday/99/','win/0','']){const h=['oxer/1',id+' '+odd];ok.ok(podium(m,q,{at:q.at,seed:5,names},h,'en')!.see,odd);ok.equal(h.length,2);ok.notEqual(h[1],id+' '+odd)}}
// What comes after a class does not change its page.
{const r=round({}),q=result({}),m=memory([...plain,r,q]),heard:string[]=[],a=read(m,q,heard)!;m.facts.push(round({at:at(3,30)}),result({at:at(3,30)}));ok.deepEqual(podium(m,q,{at:q.at,seed:5,names,nation},heard,'en'),a.en)}
// The class and the country are read out, and no country twice in one sentence.
{const calls=new Set<string>(),kinds=['speed','clock','phases','jumpoff','grandprix','derby','bars','final','championship','ride','combined'] as const
 for(const cls of kinds)for(let k=0;k<40;k++){const r=round({cls,tall:145-k}),q=result({cls,tall:145-k,pos:1+k%3,with:{id:1,s:k%3?-.84:.84}}),m=memory([...plain,r,q]),p=read(m,q,[]);ok.ok(p,cls);if(/Norway/.test(p.en.call)){ok.ok(/Norwegen/.test(p.de.call));ok.equal(p.en.call.match(/Norway/g)!.length,1)}if(/ in the | over /.test(p.en.call))calls.add(cls)}
 ok.equal(calls.size,kinds.length,'Not every class has a name: '+[...calls])
 const r=round({}),q=result({}),m=memory([...plain,r,q]);for(let k=0;k<30;k++)ok.ok(!/Norw|Belg/.test(podium(m,q,{at:q.at,seed:k,names},[],'en')!.call),'Nobody guesses a country')}

// --- Three careers of six years -------------------------------------------------------
const said:Record<string,{pages:number,soon:number,keys:Map<string,number>}>={}
for(const [level,seed] of [['weak',5],['fair',7],['strong',3]] as const){
 const heard:string[]=['met.luana','met.halvard','met.valentin'],mine=said[level]={pages:0,soon:0,keys:new Map<string,number>()},before:string[]=[]
 play({level,seed,seasons:6,on:{result(q,{memory:m,career:c}){
  if(placeOf(q)<1||placeOf(q)>3)return
  const p=read(m,q,heard);ok.ok(p,'A place without a page');mine.pages++;mine.keys.set(p.en.key,(mine.keys.get(p.en.key)??0)+1)
  if(before.slice(-6).includes(p.en.see)||before.slice(-6).includes(p.en.line!))mine.soon++
  before.push(p.en.see,p.en.line!)
  if(process.argv[2]===level)console.log(`\n${q.at>>0} ${q.place} ${q.cls} ${q.tall} pos ${q.pos} [${p.en.key}]\n  ${p.en.call}\n  ${p.de.call}\n   ~ ${p.en.see}\n   ~ ${p.de.see}\n   ${p.en.who}: ${p.en.line}\n   ${p.en.who}: ${p.de.line}${p.en.late?'\n   … '+p.en.late+'\n   … '+p.de.late:''}`)
  void c
 }}})
 ok.equal(mine.soon,0,level+' hears a sentence again within three pages')
}
const count=(o:typeof en)=>parts.reduce((n,p)=>n+Object.values(o[p]).flat(p==='page'?0:1).length,0)
console.log(`Podium: ${count(en)} parts in each language, ${Object.entries(said).map(([l,q])=>`${l} ${q.pages} pages of ${q.keys.size} kinds`).join(', ')} in six years. ${Math.round((Date.now()-start)/1000)} s`)
