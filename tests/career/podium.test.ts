// The page of the first three. Every word of it is said once, and three careers are read for pages that come back too soon.
import {strict as ok} from 'node:assert'
import {podium as en} from '../../content/story/en/podium'
import {blank,type Fact,type Memory,type Result,type Round,type Rider} from '../../web/career/facts'
import {chosen,podium,placeOf,type Page} from '../../web/career/podium'
import {play} from '../../tools/career/play'

const start=Date.now()
const nation=(id:number)=>id?'BEL':'NOR',names=(id:number)=>id?['','Louise Dervaux','Luana Prates','Halvard Nesset','Valentin Thorau'][id]??'Bram Terpstra':'Kim Rasmussen',seen=new Set<string>()
const sound=(x:string,l:string,max=110)=>ok.ok(!/[{}!'"]|undefined|NaN|  /.test(x)&&/^[A-Z\d]/.test(x)&&/[.?]$/.test(x)&&x.length<=max,`${l} (${x.length}): ${x}`)
function read(m:Memory,q:Result,heard:string[],time?:number):Page|undefined{
 const o={at:q.at,seed:5,names,nation,...(time?{time}:{})},n=heard.length,a=podium(m,q,o,heard,'en');if(!a){ok.equal(heard.length,n);return}
 const size=heard.length;ok.deepEqual(podium(m,q,o,heard,'en'),a,'Drawn again, the same');ok.equal(heard.length,size,'Asked again, nothing is chosen again')
 sound(a.call,'call',150);ok.equal(!!a.line,!!a.who);if(a.line)sound(a.line,a.key)
 ok.ok(a.call.includes(q.cls==='nations'?'Norway':'Kim Rasmussen'),'The speaker reads the name');seen.add(chosen(heard.at(-1)!))
 ok.ok(heard.every(t=>t.length<=40),'A career drops longer entries when it is loaded: '+heard.at(-1))
 return a
}
// --- Each kind of page, brought about and asked until it has said all it can --------
const at=(s:number,w:number)=>s*52+w,cls={place:'rome',level:3,cls:'grandprix',tall:145} as const
const round=(q:Partial<Round>):Round=>({k:'round',at:at(3,20),day:4,...cls,stage:0,h:1,fresh:90,end:1,faults:0,time:62.4,limit:70,best:{n:5,kind:'oxer'},...q}),result=(q:Partial<Result>):Result=>({k:'result',at:at(3,20),day:4,...cls,h:1,pos:1,of:32,prize:0,points:0,with:{id:1,s:.84},...q})
const old=[round({at:at(1,9),place:'paris',level:0,tall:115,faults:8,rails:[{n:3,kind:'oxer'},{n:4,kind:'upright'}]})],wins=(n:number,q:Partial<Result>={}):Fact[]=>Array.from({length:n},(_,i)=>result({at:at(2,1+i%40),place:'dublin',level:1,...q}))
const plain:Fact[]=[...old,...wins(4),...wins(1,{place:'paris',at:at(2,44)})]
const memory=(facts:Fact[],more:Partial<Memory>={}):Memory=>({...blank(),ids:{luana:2,halvard:3,valentin:4},horses:{1:{name:'Paperboat',sex:0,look:0,born:-5,from:'home'},2:{name:'Corvus',sex:1,look:1,born:-6,from:'market'}},facts,...more})
const all=Object.keys(en.line)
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
 list.forEach((c,day)=>{for(const indoor of [false,true])for(let k=0;k<30;k++){
  // The same class again and again, each time under another height, so that it counts as another one.
  const heard=(cases as unknown as {heard?:Record<string,string[]>}).heard??={},mine=heard[key]??=['met.luana','met.halvard','met.valentin'],place=indoor&&key==='big'?'geneva':undefined
  const r=round({...c.r,...(place?{place}:{}),tall:145-k-(indoor?20:0),day}),q=result({...c.q,...(place?{place}:{}),tall:145-k-(indoor?20:0),day}),m=memory([...c.past,r,q],c.more),p=read(m,q,mine)
  ok.ok(p,key);if(p.key===key&&p.line)once=true
 }})
 ok.ok(once,key+' never comes')
}
for(const k of all)en.line[k].forEach((_,i)=>ok.ok(seen.has(`${k}/${i}`),`${k}/${i} is never said`))
ok.equal(podium(memory([...plain]),result({pos:4}),{at:1,seed:1,names},[],'en'),undefined);ok.equal(podium(memory([...plain]),result({pos:1,cls:'nations',team:5}),{at:1,seed:1,names},[],'en'),undefined)
// Nobody stands beside you and speaks before you have met.
{const c=beat('luana',2),r=round({}),q=result({...c.q}),m=memory([...c.past,r,q]);ok.notEqual(podium(m,q,{at:q.at,seed:5,names},[],'en')!.who,'luana');m.facts.unshift({k:'said',at:at(1,9),scene:'onenil',who:'luana'});ok.equal(podium(m,q,{at:q.at,seed:5,names},[],'en')!.who,'luana')}
// Words that a later version no longer has are chosen again, and not a hole.
{const r=round({}),q=result({}),m=memory([...plain,r,q]),heard:string[]=[];read(m,q,heard);const id=heard[0].split(' ')[0];for(const odd of ['win/99 sunday/1/1','maiden/0 maiden/0','win/0 sunday/2/','gone/0','sunday/99','']){const h=['oxer/1',id+' '+odd];ok.ok(podium(m,q,{at:q.at,seed:5,names},h,'en')!.call,odd);ok.equal(h.length,2);ok.notEqual(h[1],id+' '+odd)}}
// What comes after a class does not change its page.
{const r=round({}),q=result({}),m=memory([...plain,r,q]),heard:string[]=[],a=read(m,q,heard)!;m.facts.push(round({at:at(3,30)}),result({at:at(3,30)}));ok.deepEqual(podium(m,q,{at:q.at,seed:5,names,nation},heard,'en'),a)}
// The class, the country, the owner and the numbers are read out.
{const calls=new Set<string>(),kinds=['speed','clock','phases','jumpoff','grandprix','derby','bars','final','championship','ride','combined'] as const
 for(const cls of kinds){const r=round({cls}),q=result({cls}),p=read(memory([...plain,r,q]),q,[])!;ok.ok(p,cls);ok.equal(p.call.match(/Norway/g)!.length,1);calls.add(p.call.split(',')[0])}
 ok.equal(calls.size,kinds.length,'Not every class has a name: '+[...calls])
 const r=round({faults:4,time:62.4}),q=result({pos:2,with:{id:1,f:-4}}),own={horses:{1:{name:'Minsmere',sex:1,look:0,born:-5,owner:'philippa' as const}}}
 ok.equal(read(memory([...plain,r,q],own),q,[],38.2)!.call,'Grand Prix, Rome, 1.45. Second place, Kim Rasmussen, Norway, on Minsmere. Owner, Philippa Adeyemi. 4 faults, 38.20 seconds.')
 const w=result({}),m=memory([...plain,round({}),w]);for(let k=0;k<30;k++)ok.ok(!/Norw|Belg/.test(podium(m,w,{at:w.at,seed:k,names},[],'en')!.call),'Nobody guesses a country')}

// --- Three careers of six years -------------------------------------------------------
const said:Record<string,{pages:number,quiet:number,soon:number,keys:Map<string,number>}>={}
for(const [level,seed] of [['weak',5],['fair',7],['strong',3]] as const){
 const heard:string[]=['met.luana','met.halvard','met.valentin'],mine=said[level]={pages:0,quiet:0,soon:0,keys:new Map<string,number>()},before:string[]=[]
 play({level,seed,seasons:6,on:{result(q,{memory:m,career:c}){
  if(placeOf(q)<1||placeOf(q)>3)return
  const p=read(m,q,heard);ok.ok(p,'A place without a page');mine.pages++;mine.keys.set(p.key,(mine.keys.get(p.key)??0)+1)
  if(!p.line)mine.quiet++;else if(before.slice(-6).includes(p.line))mine.soon++
  if(p.line)before.push(p.line)
  if(process.argv[2]===level)console.log(`\n${q.at>>0} ${q.place} ${q.cls} ${q.tall} pos ${q.pos} [${p.key}]\n  ${p.call}\n   ${p.who??''}: ${p.line??''}`)
  void c
 }}})
 ok.equal(mine.soon,0,level+' hears a sentence again within six pages')
}
// The weak rider stands there ten times in six years, so all three are counted together.
{const all=Object.values(said),quiet=all.reduce((n,q)=>n+q.quiet,0),pages=all.reduce((n,q)=>n+q.pages,0);ok.ok(quiet/pages>.2&&quiet/pages<.75,`Nobody speaks on ${quiet} of ${pages}`)}
console.log(`Podium: ${Object.values(en.line).flat().length} lines, ${Object.entries(said).map(([l,q])=>`${l} ${q.pages} pages of ${q.keys.size} kinds, nobody speaks on ${q.quiet}`).join(', ')} in six years. ${Math.round((Date.now()-start)/1000)} s`)
