// The career without a screen: calendar, lists, entry rules, money, saves.
import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {calendar,closing,dateOf,dates,distance,hosts,inWeek,opening,places,series,showOf} from '../content/season-plan'
import {bars,pace,raised,sixbars,variant} from '../content/classes'
import {coursesAt,courseAt,stops,visit} from '../content/circuit'
import {asLaid,drawnFor} from '../content/small'
import {trails} from '../content/country'
import {bell,dice,horseNames,nations} from '../content/people'
import {along,classes,courseOf,phaseEnd,pointsOf,prizeOf,settle,sheets,standings,teams,through,tourPoints,type Class,type Row} from '../web/contest'
import {lineups,newYear,people,ranking,stamp,worth} from '../web/rivals'
import * as K from '../web/career'
import {entries,figures,limit,purses,ways as help} from '../content/money'
import {checked,fresh} from '../web/vault'
import {Run} from '../web/run'

// --- Calendar ---------------------------------------------------------------
for(const p of Object.values(places))ok(/^[A-Z]{3}$/.test(p.flag),p.city+' has no nation')
for(const season of [1,2,5,9,40]){
 const list=calendar(season),seen=new Set<string>()
 ok.equal(new Set(list.map(s=>s.id)).size,list.length,'Every show has its own id')
 for(let w=opening;w<=closing;w++){
  const week=inWeek(season,w)
  ok.ok(week.length>1,'Something to choose from in week '+w)
  ok.ok(week.some(s=>s.level<2),'A small show for beginners in week '+w)
  ok.equal(new Set(week.map(s=>s.place)).size,week.length,'A place holds one show a week')
 }
 for(const s of list){
  const at=places[s.place];ok.ok(at,'Known place '+s.place);seen.add(s.place)
  ok.equal(!!at.land,s.legs.includes('ride')||s.legs.includes('combined'),'Landscapes hold the cross-country weekends')
  for(const k of classes(s)){
   ok.ok(k.need<=165&&k.tall>=100&&k.day<5&&k.purse>0)
   for(let i=0;i<k.stages;i++){const c=courseOf(s,season,k,i);ok.ok(c.mode===1||c.g.length>2,k.name)}
  }
 }
 ok.equal(seen.size,Object.keys(places).length,'All venues and all landscapes are used')
 ok.equal(list.filter(s=>s.legs.includes('gold')).length,12,'Twelve legs of the Gold Tour')
 for(const t of ['bronzeFinal','silverFinal','worldFinal','nationsFinal','championship'] as const)ok.equal(list.filter(s=>s.legs.includes(t)).length,1,t)
}
ok.notEqual(calendar(1).find(s=>s.legs.includes('championship'))!.place,calendar(2).find(s=>s.legs.includes('championship'))!.place,'The championship moves')
ok.ok(hosts.every(h=>places[h]?.site!==undefined))
ok.deepEqual(dateOf(3),{day:12,month:0});ok.equal(dates(5),'29 Jan – 1 Feb')
ok.ok(Math.abs(distance(places.paris,places.geneva)-480)<40,'Paris to Geneva by road')

// --- Courses of the classes ---------------------------------------------------
for(const site of stops.keys()){
 const [gp,sprint]=coursesAt(site)
 for(const tall of [110,130,160]){
  const c=raised(gp,tall),top=Math.max(...c.g.filter(g=>g.k===1&&!g.l).map(g=>g.h),...c.g.filter(g=>g.k===1&&g.l).map(g=>g.h))
  ok.ok(top<=tall/100+1e-9&&top>=Math.min(tall,145)/100-.011,'Height of '+c.id)
  ok.equal(c.limit,Math.ceil(c.len/pace(tall)*60))
  ok.equal(courseAt(site,c.id),c,'Found again by name')
  ok.equal(raised(gp,tall),c,'Built once')
 }
 // A course of a hall that is laid as it stood in life keeps its side: mirrored, its fences would stand elsewhere.
 const turned=raised(sprint,120,true),side=asLaid(sprint.id)||drawnFor(sprint.id)?.outline?1:-1
 ok.ok(Math.abs(turned.g[1].p[0]-side*sprint.g[1].p[0])<1e-9&&turned.id.endsWith('x'))
}
ok.deepEqual(bars(170),[1.3,1.38,1.46,1.54,1.62,1.7]);ok.equal(variant('bars215',[]),undefined);ok.equal(variant('masters1h999',coursesAt(1)),undefined)
ok.equal(sixbars(200).g.filter(g=>g.k).length,6)

// --- People ---------------------------------------------------------------------
// Surnames of well-known riders. The field is invented and stays clear of them.
const real='Ehning Beerbaum Ahlmann Deusser Kukuk Weishaupt Dreher Thieme Whitaker Maher Brash Charles Skelton Smith Fuchs Guerdat Schwizer Estermann Balsiger Fredricson Baryard Zetterman Kraut Ward Farrington Madden Swail Engle Coyle Kenny Sweetnam Lynch Wachman Duffy Allen Houtzager Greve Vrieling Smolders Vermeir Philippaerts Devos Wathelet Bruynseels Guery Verlooy Pessoa Veniss Miranda Zambom Staut Delestre Leprevost Epaillard Rozier Bost Lamaze Foster Deslauriers Ballard Millar Moya Gaudiano Bucci Zorzi Alvarez Garcia Astolfi Fukushima Eken Sato Tops Kutscher Meyer Michaels Vogel Klaphake Todd Fox Jung Klimke Price Townend Canter Nicholson Dujardin Werth Bredow Hester'.split(' ')
for(const [code,n] of Object.entries(nations)){
 for(const last of n.last.split(' '))ok.ok(!real.includes(last),last+' belongs to a real rider')
 ok.ok(n.first.split(' ').length*n.last.split(' ').length>n.size*2,'Enough names for '+code)
}
ok.equal(new Set(horseNames).size,horseNames.length);ok.ok(horseNames.length>1200)
{
 const r=dice('a',1),s=dice('a',1);ok.deepEqual([r(),r(),r()],[s(),s(),s()]);const b=Array.from({length:4000},()=>bell(r))
 ok.ok(Math.abs(b.reduce((n,v)=>n+v,0)/4000)<.06)
}
const world=people(5,['Robin Sample'])
ok.ok(world.riders.length>280&&world.riders.length<330)
{const n=world.riders.map(q=>q.n);ok.equal(new Set(n).size,n.length,"No two riders share a name")}
ok.ok(world.riders.every(q=>q.h.length&&q.s>=0&&q.s<=100&&q.b>17))
for(let i=1;i<=25;i++)newYear(world,5,i)
ok.equal(world.riders.length,people(5).riders.length);ok.ok(world.riders.every(q=>q.b<62&&q.h.length&&q.h.every(h=>h[1]<20)))
{const s=world.riders.map(q=>q.s).sort((a,b)=>b-a);ok.ok(s[0]>84&&s[20]>68&&s[150]<60,'The strength of the list holds over 25 years: '+[s[0],s[20],s[150]])}

// --- Ranking --------------------------------------------------------------------
{
 const at=stamp(3,20),p=(week:number,points:number)=>week*10000+points*10
 ok.equal(worth([p(at,100),p(at-51,50),p(at-52,70),p(at+1,90)],at),150,'Fifty-two weeks count, older and later results do not')
 ok.equal(worth(Array.from({length:30},(_,i)=>p(at-i,i+1)),at),Array.from({length:20},(_,i)=>30-i).reduce((a,b)=>a+b),'The best twenty results count')
 const w={next:3,riders:[{...world.riders[0],id:1,p:[p(at,50)]},{...world.riders[1],id:2,p:[p(at,80)]}]}
 ok.deepEqual(ranking(w,at,[p(at,60)]).map(q=>q.id),[2,0,1])
}
// --- Results of a class -----------------------------------------------------------
const cls=(kind:Class['kind'],stages=1,more:Partial<Class>={}):Class=>({kind,name:kind,day:1,tall:140,purse:100000,fee:0,points:100,need:140,stages,...more}),row=(id:number,...r:Row['r']):Row=>({id,h:'Horse',r});
{
 const gp=cls('grandprix',2),rows=[row(1,[0,70,0],[4,38,0]),row(2,[0,72,0],[0,41,0]),row(3,[4,66,0]),row(4,[0,71,0],[0,40,0]),row(5,[0,20,1]),row(6,[4,69,0])]
 ok.deepEqual(standings(gp,rows).map(q=>[q.row.id,q.place]),[[4,1],[2,2],[1,3],[3,4],[6,5],[5,0]])
 ok.equal(through(gp,rows,0,1),true);ok.equal(through(gp,rows,0,3),false);ok.equal(prizeOf(gp,standings(gp,rows),1),25000);ok.equal(pointsOf(gp,1),100);ok.equal(pointsOf(gp,0),0)
 const bar=cls('bars',4),b=[row(1,[0,30,0],[4,30,0]),row(2,[0,31,0],[4,33,0]),row(3,[4,30,0]),row(4,[0,30,0],[0,30,0],[8,30,0])],st=standings(bar,b)
 ok.deepEqual(st.map(q=>[q.row.id,q.place]),[[4,1],[1,2],[2,2],[3,4]]);ok.equal(prizeOf(bar,st,2),17500,'A shared second place shares the money of second and third')
 ok.deepEqual(standings(bar,b,0).map(q=>q.place),[1,1,1,4],'A round tells nothing of the next one')
 const fin=cls('final',2),f=settle(fin,Array.from({length:14},(_,i)=>row(i+1,[i<3?0:4,60+i,0],[i===2?0:4,58-i,0])))
 ok.equal(f.filter(q=>q.r.length>1).length,10);ok.equal(standings(fin,f)[0].row.id,3)
 const cup=cls('nations',2),nation=(id:number)=>id<5?'GER':'FRA',c=[row(1,[0,70,0],[4,70,0]),row(2,[4,70,0],[0,70,0]),row(3,[12,70,0],[4,70,0]),row(4,[0,70,0],[8,70,0]),row(5,[0,70,0],[0,70,0]),row(6,[0,70,0],[0,70,0]),row(7,[4,71,0],[0,20,1]),row(8,[8,70,0],[4,70,0])]
 ok.deepEqual(teams(cup,c,nation).map(t=>[t.team,t.rounds,t.place]),[['FRA',[4,4],1],['GER',[4,8],2]],'The worst score of each round is dropped')
 const lone=standings(cup,[row(1,[0,70,0],[0,20,2]),row(2,[8,70,0],[8,70,0]),row(3,[0,69,0])])
 ok.deepEqual(lone.map(q=>[q.row.id,q.place]),[[2,1],[3,2],[1,0]],'Two rounds come before one, and a rider who retires in either has no place')
 ok.deepEqual(standings(gp,[row(1,[0,70,0],[0,20,2]),row(2,[0,70,0],[8,44,0]),row(3,[4,60,0])]).map(q=>[q.row.id,q.place]),[[2,1],[1,2],[3,3]],'A retirement in the jump-off comes last of those who rode in it')
}
ok.equal(tourPoints(1),20);ok.equal(tourPoints(17),0)
{
 const c=courseOf(showOf(1,'12rome')!,1,classes(showOf(1,'12rome')!).find(k=>k.kind==='phases')!),i=phaseEnd(c)
 ok.ok(along(c,i)>.3&&along(c,i)<.75,'The second phase starts near the middle');ok.ok(!(c.g[i+1].part>1))
}
// A big field, many times over: clear rounds thin out with the height, and
// the time of the winner lies within what the horses can canter: 7 m/s for the best on riding 30.
const c0=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:3}),y0=c0.state!
{
 const at:Record<number,[number,number]>={}
 for(const s of calendar(1)){
  if(places[s.place].land)continue
  const line=lineups(y0.world,3,1,s.week,K.ranks(c0))[s.id];ok.ok(line.riders.length>=15,s.id)
  classes(s).forEach((k,i)=>{
   if(k.kind!=='grandprix')return
   const {rows}=sheets(y0.world,s,1,k,i,line,3),t=at[k.tall]??=[0,0];t[0]+=rows.length;t[1]+=rows.filter(q=>!q.r[0][0]&&!q.r[0][2]).length
   const course=courseOf(s,1,k,1);for(const q of rows)if(q.r[1]&&!q.r[1][2])ok.ok(q.r[1][1]>course.len/7.2&&q.r[1][1]<course.len/4.4,'Jump-off time '+q.r[1][1]+' for '+Math.round(course.len)+' m')
  })
 }
 const share=(h:number)=>at[h][1]/at[h][0]
 ok.ok(share(130)>.33&&share(130)<.6,'1.30: '+share(130));ok.ok(share(150)>.12&&share(150)<.35,'1.50: '+share(150));ok.ok(share(160)>.1&&share(160)<.3,'1.60: '+share(160))
 // Nobody rides at two shows in one week.
 const lines=Object.values(lineups(y0.world,3,1,27,K.ranks(c0))).flatMap(l=>l.riders);ok.equal(new Set(lines).size,lines.length)
}

// --- Entry rules --------------------------------------------------------------------
const show=(level:number,leg?:string)=>calendar(1).find(s=>s.level===level&&(leg?s.legs.includes(leg as 'gold'):!s.legs.some(l=>l.endsWith('Final')||l==='championship'||l==='nations'||l==='ride'||l==='combined')))!
ok.equal(y0.week,opening);ok.equal(c0.cash,K.start);ok.equal(y0.books.length,1,'The season before is on record');ok.ok(y0.books[0].world.length===10&&y0.books[0].finals.gold?.length===3)
ok.equal(K.admission(c0,show(0)).open,true);ok.equal(K.admission(c0,show(1)).open,false);ok.equal(K.admission(c0,show(0,'ride')).open,true)
y0.licence=3;ok.equal(K.admission(c0,show(1)).open,true);ok.equal(K.admission(c0,show(2)).open,false)
// A tenth more than the rider on that place. Where the one above is only that tenth ahead, as much as that one: a tie goes to whoever had it first.
const lead=(rank:number)=>{const r=K.ranks(c0).filter(q=>q.id).map(q=>Math.round(q.points*10));for(const n of [r[rank-1]+1,r[rank-2]??0,r[rank-1]]){y0.p=[];for(let left=n;left>0;left-=1150)y0.p.push(K.now(c0)*10000+Math.min(1150,left));if(K.rankOf(c0)===rank)return rank}}
// Two riders with the same points leave no place between them: then it is the next better one.
const reach=(rank:number)=>lead(rank)??lead(rank-1)??lead(rank-2)
for(const [level,need] of K.gates.entries()){if(level<2)continue;const at=reach(need)!;ok.ok(at<=need&&at>need-3&&K.rankOf(c0)===at);ok.equal(K.admission(c0,show(level)).open,true,'Rank '+at+' opens level '+level);lead(need+3);ok.equal(K.admission(c0,show(level)).open,false)}
y0.invites=[{show:show(4).id,why:'Invited'}];ok.equal(K.admission(c0,show(4)).open,true,'An invitation opens one show');ok.equal(K.admission(c0,show(5)).open,false);y0.invites=[]
ok.equal(K.admission(c0,show(5,'worldFinal')).open,false);y0.tours.gold={0:[20,20,20,20,20,20,20]};ok.equal(K.admission(c0,show(5,'worldFinal')).open,true,'Qualified through the Gold Tour');y0.tours.gold={}
{
 const s=show(5,'championship');lead(1);ok.equal(K.called(c0,s),false,'The team needs a horse for 1.60 m');y0.horses[0].grade=160;y0.horses[0].scope=160;ok.equal(K.called(c0,s),true);ok.equal(K.admission(c0,s).open,true)
 ok.equal(K.trip(c0,s,1).cost,0,'The federation pays for team riders')
 y0.week=s.week;lead(1);const seen=K.lineOf(c0,s);ok.equal(K.arrive(c0,s.id,[1]),'');ok.deepEqual(y0.visit!.line,seen,'The entries shown before the journey are those who ride');const mates=y0.visit!.line.riders.filter(q=>K.teamOf(y0,q)==='BEL');ok.equal(mates.length,3,'You ride as the fourth of the team')
}

// --- The order of start -------------------------------------------------------------
{
 const y=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:4}).state!,live=(rows:Row[],at:number,me:Row['r']):K.Live=>({i:0,horse:1,at,rows,me,falls:[],carry:0} as never)
 const gp=cls('grandprix',2),l=live([row(1,[0,70,0],[0,40,0]),row(2,[4,70,0]),row(3,[0,71,0],[0,38,0]),row(4,[0,69,0],[4,37,0])],3,[[0,70,0]])
 ok.deepEqual(K.order(y,gp,l,0).map(q=>q.id),[1,2,3,0,4]);ok.deepEqual(K.order(y,gp,l,1).map(q=>q.id),[1,3,0,4],'A jump-off keeps the draw')
 ok.deepEqual(K.chase(y,gp,l,1),{id:3,time:38},'The time to beat comes from those who have gone');ok.equal(K.chase(y,gp,l,0),undefined)
 const fin=cls('final',2),f=live([row(1,[0,70,0],[0,60,0]),row(2,[8,70,0],[0,55,0]),row(3,[4,71,0],[0,58,0])],1,[[0,75,0]])
 ok.deepEqual(K.order(y,fin,f,1).map(q=>q.id),[2,3,0,1],'The leader of a final goes last')
}

// --- A whole career, played by a model of a rider ------------------------------------
// Since the table of content/money.ts is in force every bill is paid, below nothing
// as well, and a journey costs what it costs. So this rider looks at the price of a
// journey, and does what K.ways offers when the account runs dry.
type Play={rail:number,gain:number}
function play(seed:number,m:Play,seasons:number,hard=1){
 const c=K.found({name:'Robin Sample',team:'FRA',rider:0,look:0,horse:'Paperboat',hard,seed}),r=dice('play',seed),y=c.state!;let rides=0,first=0,low=0;const cash:number[]=[]
 while(c.season<=seasons){
  const y=c.state!;low=Math.min(low,c.cash);y.review=undefined
  for(const w of K.works)if(c.cash>(w.cost[K.step(y,w.id)]??1e12)*2.6)ok.equal(K.build(c,w.id),true)
  const i=y.market.findIndex(h=>h.scope>=Math.max(...y.horses.map(q=>q.scope))&&h.paid<c.cash*.6);if(i>=0&&y.horses.length<K.boxes(y))ok.equal(K.buy(c,i),true)
  if(y.offer)K.answer(c,true)
  for(const k of ['sale','half','dealer'] as const){const w=K.ways(c).filter(w=>w.k===k).sort((a,b)=>b.n-a.n)[0];if(w)ok.ok(K.take(c,w))}
  const fit=y.horses.filter(h=>h.fresh>72),open=inWeek(c.season,y.week).filter(s=>!places[s.place].land&&K.admission(c,s).open&&classes(s).some(k=>!K.classOpen(c,s,k)&&fit.some(h=>h.grade>=k.need))&&K.trip(c,s,Math.min(3,fit.length)).cost<Math.max(900,c.cash*.35+400)).sort((a,b)=>b.level-a.level)[0]
  if(open&&fit.length&&K.arrive(c,open.id,fit.slice(0,3).map(h=>h.id))===''){
   delete y.dealer;if(open.level&&!first)first=rides
   for(const k of classes(open)){
    const h=K.classOpen(c,open,k)?undefined:K.eligible(y,k).filter(h=>h.fresh>48).sort((a,b)=>b.fresh-a.fresh)[0]
    if(!h||K.enter(c,h.id)){K.skip(c);continue}
    for(;;){
     const t=K.ticket(c)!;rides++;const n=t.course.g.filter(g=>g.k&&!g.alt).length;let f=0
     for(let q=0;q<n;q++)if(r()<m.rail*(1+Math.max(0,t.cls.tall-120)*.018)*(1+t.fatigue*1.2))f+=4
     const v=[6.02,6.43,5.67][K.buildOf(h)]*(1+m.gain+bell(r)*.012),time=Math.round(t.course.len/v*100)/100
     const q=K.ridden(c,{status:r()<m.rail*.3?2:1,score:f+Math.ceil(Math.max(0,time-t.course.limit)/4),time,tired:Math.min(.85,t.fatigue+.1),...(k.kind==='phases'?{part:time*.48}:{})})!
     if(!q.again)break
    }
    if(rides%40<2)checked({...fresh(),career:JSON.parse(JSON.stringify(c))})
   }
  }else for(const h of y.horses)h.plan=h.fresh<72?0:h.fit<80?1:2
  const s=c.season;K.endWeek(c);if(c.season>s)cash.push(c.cash)
  for(const h of c.state!.horses)ok.ok(h.fresh>=0&&h.fresh<=100&&h.fit>=25&&h.fit<=100&&h.grade<=h.scope&&h.grade<=165,h.name)
 }
 return {c,rides,first,low,cash,y}
}
const weak=play(21,{rail:.09,gain:-.01},4),fair=play(22,{rail:.035,gain:.015},6),strong=play(21,{rail:.015,gain:.05},6)
const ranks=(p:ReturnType<typeof play>)=>p.c.state!.books.slice(1).map(b=>b.rank)
console.log('Weak rider  ',ranks(weak).join(' '),'cash',weak.cash.join(' '),'rides',weak.rides)
console.log('Fair rider  ',ranks(fair).join(' '),'cash',fair.cash.join(' '),'rides',fair.rides,'first star after',fair.first)
console.log('Strong rider',ranks(strong).join(' '),'cash',strong.cash.join(' '),'rides',strong.rides,'first star after',strong.first)
ok.ok(weak.low>=limit,'A weak season never ends the game: '+weak.low);ok.ok(weak.c.state!.log.length>60,'A weak rider keeps riding')
// One career has luck: over eight of them it comes after 37 to 58 rides, and after 48 in the middle, before the
// Grands Prix had first lines of their own as well as since. So the middle one of five counts.
const stars=[fair.first,...[23,24,25,26].map(seed=>play(seed,{rail:.035,gain:.015},2).first)].sort((a,b)=>a-b)
ok.ok(stars[2]>8&&stars[2]<55,'The first star comes within the first hours, not at once: '+stars)
ok.ok(Math.min(...ranks(fair).filter(n=>n))<130,'A fair rider climbs');ok.ok(ranks(fair)[0]>110,'and not in one season')
ok.ok(ranks(strong).at(-1)!<40&&ranks(strong)[0]>60,'A strong rider needs years for the top');ok.ok(strong.cash[0]<150000,'Money stays tight in the first season')
ok.ok(strong.c.state!.market.length===6&&strong.c.state!.market[5].scope>=160,'A proven rider is shown a horse for the largest classes');ok.equal(y0.market.length,5)
for(const p of [weak,fair,strong]){
 const y=p.c.state!,at=K.now(p.c);ok.equal(K.ranks(p.c).length,y.world.riders.length+1)
 ok.ok(y.books.length===p.cash.length+1&&JSON.stringify(p.c).length<420000,'Size of the save: '+JSON.stringify(p.c).length)
 for(const b of y.books.slice(1))ok.equal(y.log.filter(q=>q.s===b.s&&q.c).length,b.clear,'Clear first rounds of a season');ok.ok(!y.offer||y.offer.until>=p.c.season,'No contract for a year that is over')
 for(const b of y.books.slice(1)){ok.equal(b.acc!.tack,0,'Every euro of the season is booked');ok.ok(b.acc!.prize===b.prize&&['fees','travel','stable','wages','feed','farrier','vet','lease','cover','upkeep','tax'].every(k=>b.acc![k]<=0)&&b.acc!.wages<0&&b.acc!.lessons>0&&!b.acc!.keep)}
 ok.ok(y.p.every(v=>Math.floor(v/10000)<=at));ok.ok(y.world.riders.every(q=>q.p.length<70))
}

// --- Saves ---------------------------------------------------------------------------
{
 const old={version:2,rides:[],best:{},career:{season:2,cash:7350,places:{masters1:3,sprint4:1}}},got=checked(JSON.parse(JSON.stringify(old)))
 ok.deepEqual(got.career,old.career,'An older save keeps its money and places')
 ok.deepEqual(checked({version:1,rides:[],best:{}} as never),{version:2,rides:[],pacers:[],best:{},session:undefined})
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:9},7350,['leather:london'],{masters1:3});ok.equal(c.cash,7350+K.start);ok.deepEqual(c.owned,['leather:london']);ok.equal(K.carried(900000),40000);ok.equal(K.carried(7350),7350);ok.equal(K.carried(-50),0)
 ok.equal(K.arrive(c,inWeek(1,opening).find(s=>!s.level)!.id,[1]),'');const k=classes(K.visiting(c)!)[0];ok.equal(K.enter(c,1),'')
 const back=checked({...fresh(),career:JSON.parse(JSON.stringify(c)),parked:[JSON.parse(JSON.stringify(strong.c))]})
 ok.deepEqual(back.career,JSON.parse(JSON.stringify(c)),'A class in progress survives the save');ok.equal(back.parked!.length,1)
 const t=K.ticket(back.career!)!,course=K.rideOf(back.career!,t);ok.equal(t.cls.name,k.name);ok.deepEqual(course.entry,{mount:2,rider:1,name:'Robin Sample',team:'BEL',horse:'Paperboat'})
 // The ride itself goes through the archive like any other.
 const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm')),run=new Run(wasm,course,2,0,t.fatigue);for(let i=0;i<240;i++)run.step(new Float32Array(8) as never)
 const ride=run.finish(6),kept=checked({...fresh(),rides:[JSON.parse(JSON.stringify(ride))]}).rides[0];ok.deepEqual(kept.c.entry,course.entry);ok.equal(kept.c.id,course.id)
 const bad=JSON.parse(JSON.stringify(ride));bad.c.entry.name='<b>x</b>';ok.throws(()=>checked({...fresh(),rides:[bad]}))
 for(const spoil of [(q:K.State)=>{q.week=99},(q:K.State)=>{q.horses=[]},(q:K.State)=>{q.horses[0].grade=300},(q:K.State)=>{q.world.riders[4].p=['x'] as never},(q:K.State)=>{q.visit!.line.riders=0 as never}]){const x=JSON.parse(JSON.stringify(c)) as K.Career;spoil(x.state!);ok.throws(()=>checked({...fresh(),career:x}))}
 // A calendar that changes between two versions costs the week and nothing else.
 const moved=JSON.parse(JSON.stringify(c));moved.state.visit.show='5nowhere';moved.state.past={...moved.state.visit};moved.state.invites=[{show:'9nowhere',why:'x'},{show:'15tokyo',why:'x'}]
 const home=checked({...fresh(),career:moved}).career!;ok.equal(home.state!.visit,undefined);ok.equal(home.state!.past,undefined);ok.equal(home.state!.invites.length,1);ok.equal(home.cash,c.cash);K.endWeek(home);ok.equal(home.state!.week,opening+1)
}
// --- Money -----------------------------------------------------------------------------
{
 const make=(cash=0)=>K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:9},cash)
 // One table in the classes, the journey and the week.
 for(const s of calendar(1))for(const k of classes(s)){if(k.kind==='speed'&&!s.legs.includes('championship'))ok.equal(k.purse,purses[s.level][0]);if(s.level)ok.equal(k.kind==='ride'||k.kind==='combined'?40:0,k.fee,'Abroad one entry pays for everything')}
 {const c=make(),s=show(0),t=K.trip(c,s,2);ok.equal(t.cost,t.road+t.stable);ok.equal(t.stable,2*figures.box[0]);c.state!.licence=3;ok.equal(K.trip(c,show(2),1).stable,entries[2]);c.state!.licence=0
  const had=c.cash,week=K.lessons(c.state!)-K.upkeep(c.state!);K.endWeek(c);const y=c.state!,bill=y.paid!.reduce((n,q)=>n+q.sum,0);ok.equal(c.cash-had,bill);ok.ok(Math.abs(bill-week)<1||y.paid!.some(q=>q.h));ok.ok(y.paid!.some(q=>q.what==='wages'&&q.sum<0))}
 // A career from before it: the account stays, the bank waits, and it is said once.
 {const c=make();delete c.state!.table;c.cash=-11400;const had=JSON.parse(JSON.stringify(c.state!.horses)),back=checked({...fresh(),career:JSON.parse(JSON.stringify(c))}).career!;ok.equal(back.cash,-11400);ok.deepEqual(back.state!.horses,had)
  ok.ok(K.limitOf(back)<-11400);ok.ok(K.newPrices(back)!.length>40);ok.equal(K.newPrices(back),undefined);ok.equal(K.limitOf(back),-12400);const s=inWeek(1,opening).find(s=>!s.level)!;ok.equal(K.arrive(back,s.id,[1]),'','and there is a way to the next small show')
  back.state!.visit=undefined;delete back.state!.visit;back.cash=-5000;K.endWeek(back);ok.equal(K.limitOf(back),limit,'Out of the old debt the bank stops where it stops for everybody');ok.equal(K.newPrices(make()),undefined)}
 // Below nothing: a week of work, half of the horse, a younger one for it.
 {const c=make();c.cash=1000;ok.deepEqual(K.ways(c).map(w=>w.k),['dealer']);ok.ok(K.take(c,K.ways(c)[0]));const plan=c.state!.horses[0].fit,had=c.cash;K.endWeek(c);ok.ok(c.cash>had+80&&!c.state!.dealer&&c.state!.horses[0].fit<plan)
  c.cash=-4000;const half=K.ways(c).find(w=>w.k==='half')!,h=c.state!.horses[0];ok.equal(half.n,Math.round(K.valueOf(h)*.5/100)*100);ok.ok(K.take(c,half));ok.equal(c.cash,half.n-4000);ok.ok(!K.ways(c).some(w=>w.k==='half'),'Only once');ok.equal(K.worthTo(c.state!,h),Math.round(K.saleOf(h)*.5))
  const y=c.state!;checked({...fresh(),career:JSON.parse(JSON.stringify(c))});c.cash=half.n*1.2;ok.ok(K.take(c,K.ways(c).find(w=>w.k==='back')!)&&!y.half);ok.equal(c.cash,Math.round(half.n*1.2-Math.round(half.n*help.half.back/100)*100))
  c.season=2;c.cash=-100;y.market=[{...K.newHorse(-1,3,1,{name:'Younger',age:6,grade:110,scope:h.scope}),paid:4000}];const w=K.ways(c).find(w=>w.k==='swap')!;ok.equal(w.n,K.saleOf(h)-4000);ok.ok(K.take(c,w));ok.deepEqual(y.horses.map(q=>q.name),['Younger']);ok.equal(c.cash,w.n-100)}
 // A horse that is somebody else's: a third of the prize, no bills, not for sale.
 {const c=make(),y=c.state!,one=K.upkeep(y);y.horses.push(K.newHorse(2,1,1,{name:'Hers',owner:'philippa'}));ok.equal(K.upkeep(y),one);ok.equal(K.sell(c,2),false);const s=inWeek(1,opening).find(s=>!s.level)!;K.arrive(c,s.id,[2]);ok.equal(K.enter(c,2),'');const t=K.ticket(c)!,had=c.cash,v=K.ridden(c,{status:1,score:0,time:t.course.len/7,tired:.1})!,w=v.again?K.ridden(c,{status:1,score:0,time:30,tired:.1})!:v
  ok.equal(w.place,1);ok.equal(w.prize,Math.round(prizeOf(t.cls,w.board,1)/3));ok.equal(c.cash-had,w.prize)}
}
// --- Achievements ------------------------------------------------------------------
{
 const won=(kind:Class['kind'],place:number,me:Row['r'],more:Partial<K.Verdict>={})=>K.feats({cls:cls(kind,2),stage:me.length-1,rows:[row(0,...me),row(4,[0,70,0])],board:[],place,prize:0,points:0,again:false,notes:[],...more})
 ok.deepEqual(won('grandprix',1,[[0,70,0],[0,40,0]]),['grandprix','jumpoff']);ok.deepEqual(won('grandprix',3,[[0,70,0],[0,40,0]]),['jumpoff'])
 ok.deepEqual(won('grandprix',1,[[4,70,0]]),['grandprix']);ok.deepEqual(won('grandprix',2,[[0,70,0],[0,40,1]]),[],'A jump-off that ends early is no double clear')
 ok.deepEqual(won('speed',1,[[0,60,0]]),[]);ok.deepEqual(won('final',1,[[4,60,0],[0,60,0]]),['grandprix']);ok.deepEqual(won('championship',3,[[0,60,0]]),['podium'])
 ok.deepEqual(won('grandprix',1,[[0,70,0]],{again:true}),[],'Nothing counts before the jump-off is ridden')
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:77},0),d=JSON.parse(JSON.stringify(c)) as K.Career,rec=(p:string,n:number)=>({s:1,w:3,p,l:0,k:'speed' as const,h:120,o:'Paperboat',n,of:20,f:0,t:60,e:0,q:0})
 c.places={gp4s:3,masters4:9,challenge12:1};c.state!.log=[rec('paris',5),rec('dublin',0),rec('norfolk',2)];d.state!.log=[rec('paris',1),rec('tokyo',4)]
 ok.deepEqual([...K.arenasOf([c,d])].sort((a,b)=>a-b),[4,12,places.paris.site!,places.tokyo.site!].sort((a,b)=>a-b),'Single rides and every career count once per arena, without places and landscapes')
}
console.log('Career: calendar, lists, entry rules, money and saves hold.')
