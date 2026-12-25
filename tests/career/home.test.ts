// The weeks at home between two shows. The line in the ring at home is the line of the
// course at the show, fence for fence. A ride there passes through a save. A guest comes
// now and then, never the same one twice running, and what was won or lost is written
// down once.
// Run: npx tsx tests/career/home.test.ts
import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {len} from '../../content/courses'
import {homeCourse} from '../../content/exercises'
import {duelRide,duels,isDuel} from '../../content/home-duel'
import {lies,lineTries,partsOf,told} from '../../content/home-line'
import {asHome,atHome} from '../../content/home'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {showOf} from '../../content/season-plan'
import {play} from '../../tools/career/play'
import {Rider,skills} from '../../tools/riding/players'
import * as K from '../../web/career'
import {atHomeWith,asked,duelOf,dueled,knownLine,lineOf,lined,same,span,tries,weeksOf,type Duel} from '../../web/career/home/weeks'
import type {Memory} from '../../web/career/facts'
import {checkedMemory as read,warmth} from '../../web/career/memory'
import {remember} from '../../web/career/notice'
import {gapOf} from '../../web/career/home/say'
import {propose,type Plan} from '../../web/career/plan'
import {classes,courseOf} from '../../web/contest'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {things} from '../../web/home/gear'
import {standsAt} from '../../web/home/people'
import {beside} from '../../web/view/beside'
import {bestKey,checked,fresh,type Ride} from '../../web/vault'
import {stamp} from '../../web/rivals'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0))))
const close=(a:number,b:number,by:number,what:string)=>ok.ok(Math.abs(a-b)<by,`${what}: ${a} and ${b}`)

// They stand in the ring of the yard: nobody runs into what lies in its corners, and the
// trainer finds a place that is off the line.
const near=(c:ReturnType<typeof duelRide>,x:number,z:number)=>Math.min(...c.route.slice(1).map((b,i)=>{const a=c.route[i],dx=b[0]-a[0],dz=a[1]-b[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z+a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z+a[1]-t*dz)}))
let wide=0
function inTheYard(c:ReturnType<typeof duelRide>){
 ok.ok(atHome(c),c.id+' is ridden at home');const q=asHome(c);ok.ok(q.circuit?.sand&&q.g===c.g&&q.route===c.route,c.id)
 for(const t of things)ok.ok(near(c,t.x,t.z)>t.r+1.2,c.id+' runs into what stands in the corner')
 const at=standsAt(c);ok.ok(near(c,at.x,at.z)>=4.2,c.id+': the trainer stands on the line');wide=Math.max(wide,...c.route.map(p=>Math.abs(p[0])))
}

// --- The jump-offs -----------------------------------------------------------------------
for(let i=0;i<duels;i++)for(const x of [false,true])for(const tall of [90,115,135]){
 const c=duelRide(i,x,tall),jumps=c.g.filter(g=>g.k);ok.ok(isDuel(c)&&(jumps.length===5||jumps.length===6),c.id);ok.equal(homeCourse(c.id),c);inTheYard(c)
 for(const p of c.route)ok.ok(Math.abs(p[0])<=33&&Math.abs(p[1])<=50,c.id+' leaves the ring at '+p)
 for(const g of c.g)ok.ok(Math.min(...c.route.map(p=>len(p,g.p)))<.4,c.id+': the way goes through '+g.p)
 ok.ok(Math.max(...jumps.map(g=>g.h))<=tall/100+.001)
}
function ride(c:ReturnType<typeof duelRide>,seed:number):Ride{
 const k=skills.near,run=new Run(wasm,c,0,packAssists(k.help),0,0,undefined,{version:newest(0),mount:neutral}),man=new Rider(c,k,seed)
 while(!run.finished&&run.s[0]<120*150)run.step(man.ride(run.s));ok.ok(run.finished,c.id+' is not ridden to its end');return run.finish(0)
}
// Two who are as quick as each other go side by side, and over the fences between the wings.
{
 const c=duelRide(1,false,115),track=(seed:number,fast:number)=>{const k=skills.near,run=new Run(wasm,c,0,packAssists(k.help),0,0,undefined,{version:newest(0),mount:neutral}),man=new Rider(c,k,seed,fast),out:number[][]=[];while(!run.finished&&run.s[0]<9000){run.step(man.ride(run.s));if(run.s[26]>0)out.push([out.length,...run.s.slice(1,4)])}return out}
 const a=track(1,.45),b=track(9,.5),n=Math.min(a.length,b.length),put=beside();let clear=0,over=0
 for(let t=0;t<n;t++){const q=put(c,a[t],b[t]),x=a[t][1]+q.by*Math.cos(a[t][3]),y=a[t][2]-q.by*Math.sin(a[t][3]);clear+=+q.clear;ok.ok(Math.abs(q.by)<2.3)
  for(const g of c.g)if(g.k&&Math.hypot(x-g.p[0],y-g.p[1])<2.5&&Math.abs((x-g.p[0])*g.d[0]+(y-g.p[1])*g.d[1])<.1){over++;ok.ok(Math.abs((x-g.p[0])*g.d[1]-(y-g.p[1])*g.d[0])<1.6,'Between the wings')}}
 ok.ok(clear>.9*n&&over>4,`side by side ${clear} of ${n}, ${over} over a fence`)
}
const kept=(r:Ride)=>checked(JSON.parse(JSON.stringify({...fresh(),rides:[r],best:{[bestKey(r)]:31.2}}))).rides[0]
for(const c of [duelRide(0,false,110),duelRide(3,true,125)]){const r=ride(c,3);ok.ok(r.ticks/120<45);ok.equal(kept(r).c.id,c.id)}

// --- Careers: who comes, which line, in which order -------------------------------------------
let gaps=0,guests=0,lines=0,later=0,sample:{c:K.Career,m:Memory,p:Plan}|undefined,luana:typeof sample,rides=0
const copy=<T,>(x:T):T=>JSON.parse(JSON.stringify(x))
// Six careers, because in one of three a guest or two more is luck.
for(const [level,seed] of [['weak',3],['fair',8],['strong',5],['weak',4],['fair',2],['strong',7]] as const){
 let last=-1,before=0
 play({level,seed,seasons:2,on:{week(_,{career:c,memory:m}){
  const y=c.state!;if(y.review||y.past?.season!==c.season)return
  const p=y.plan?.season===c.season?y.plan:y.plan=propose(c,m),s=span(c,p);if(!s||s.from===last||s.stop.week<=y.week)return
  last=s.from;gaps++
  const a=asked(c,m,p);ok.deepEqual(asked(c,m,p),a,'The same dice, the same guest')
  if(a){
   ok.notEqual(a.who,before,'Not the same one twice running');before=a.who!;remember(m,c,[a]);ok.equal(asked(c,m,p),undefined,'One for each show');guests++
   const d=duelOf(c,m,p)!;ok.equal(d.who.id,a.who);ok.deepEqual(copy(duelOf(c,m,p)),copy(d));ok.ok(d.want.time>20&&d.want.time<50&&d.want.faults<=99);ok.equal(d.stake==='entry',d.sum>0);ok.ok(!d.sum||c.cash>12*d.sum)
   sample??={c:copy(c),m:copy(m),p:copy(p)};if(a.who===m.ids.luana&&d.sum)luana??={c:copy(c),m:copy(m),p:copy(p)}
  }
  const w=weeksOf(c,m,p,true)!,at=w.list.map(e=>e.week*7+e.day);ok.ok(w.list.length<5&&w.list.at(-1)!.k==='show');ok.equal(w.next,w.list.find(e=>!e.done));ok.deepEqual(at,[...at].sort((a,b)=>a-b),'One after the other');ok.ok(w.list.slice(0,-1).every(e=>(e.done||e.week>=y.week)&&e.week<s.stop.week))
  // A week goes by without the trainer's ride: then it is the turn of the next one.
  if(s.from===y.week&&w.list.length>2&&s.stop.week-y.week>2){const c2=copy(c);c2.state!.week++;const k=weeksOf(c2,m,p,true)?.next?.k;ok.ok(k==='guest'||k==='line',k+' is next a week later');later++}
  const l=lineOf(c,p);if(!l)return
  lines++;inTheYard(l.course)
  // The course is the one that stands there when you come: the class of that show.
  const show=showOf(c.season,s.stop.show)!,there=courseOf(show,c.season,classes(show).find(k=>k.kind===l.cls.kind&&k.tall===l.cls.tall)!,0);ok.equal(there.id,l.there.id)
  const own=lies(there).filter(q=>q.i>=l.line.from&&q.i<=l.line.to),n=partsOf(l.course);ok.ok(n>=2&&n<=4&&n===own.length,l.id)
  ok.deepEqual(homeCourse(l.id)?.route,l.course.route);ok.ok(l.course.route.every(q=>Math.abs(q[0])<=46&&Math.abs(q[1])<=50),l.id+' leaves the ring')
  for(let k=0;k<lineTries;k++){
   const mine=l.course.g.slice(1+k*n,1+(k+1)*n);ok.deepEqual(mine.map(g=>[g.num,g.part,g.style]),own.map(q=>[q.g.num,q.g.part,q.g.style]),'The same fences under the same numbers')
   ok.ok(Math.max(...mine.map(g=>g.h))<=Math.max(...own.map(q=>q.g.h))+.001,'Not higher than there')
   // Where each fence stands and looks, seen from the one before.
   for(let j=1;j<n;j++){
    const seen=(a:typeof mine[0],b:typeof mine[0])=>{const u=b.p[0]-a.p[0],v=b.p[1]-a.p[1];return [u*a.d[0]+v*a.d[1],u*a.d[1]-v*a.d[0],a.d[0]*b.d[1]-a.d[1]*b.d[0]]}
    const here=seen(mine[j-1],mine[j]),far=seen(own[j-1].g,own[j].g);here.forEach((v,q)=>close(v,far[q],.01,`${l.id} try ${k+1} fence ${j}`))
   }
  }
  const [a1,b1]=same(l);a1.forEach((q,k)=>close(q.way,b1[k].way,.2,l.id+' ground'))
  const say=told(l.there,l.line);ok.ok(say.name&&say.strides&&!/undefined/.test(say.strides))
  if(rides<3&&lines%17===1){rides++
   const r=ride(l.course,lines);ok.ok(r.ticks/120<70,'Under seventy seconds');ok.equal(kept(r).c.id,l.id);const list=tries(l.course,r.events);ok.equal(list.length,lineTries);ok.ok(list.every(t=>t.strides.length<n&&t.strides.every(q=>q>=0&&q<12)))
   const c2=copy(c),m2=copy(m),was=c2.state!.horses.find(h=>h.id===l.h.id)!,out=lined(c2,{...l,h:was},r.events);ok.ok(was.fresh<l.h.fresh&&was.fresh>l.h.fresh-6);ok.equal(c2.cash,c.cash);ok.deepEqual({...was,fresh:0},copy({...l.h,fresh:0}),'Nothing but a little freshness')
   remember(m2,c2,[out.fact]);const k=knownLine(c2,m2,l.there);ok.ok(k&&k.n===out.list.filter(t=>t.right).length&&k.from===l.line.from);ok.equal(knownLine(c2,m2,{...l.there,id:'other'}),undefined);ok.equal(weeksOf(c2,m2,p,false)?.next?.k==='line',false,'Ridden once')
  }
 }}})
}
// Over eight careers it is 70 to 77 of a hundred times at home, with the old courses of Rome as with the new.
console.log({gaps,guests,lines,later,rides,wide});ok.ok(gaps>50&&lines>gaps*.7&&rides===3&&later>5);ok.ok(guests>gaps*.3&&guests<gaps*.85,'Not every time');ok.ok(sample&&luana)

// --- Won, lost, and one more try -------------------------------------------------------------
{
 const start=()=>copy(luana!),end=(score:number,time:number)=>({status:1,score,time})
 const go=(mine:ReturnType<typeof end>,theirs={faults:0,time:32})=>{const {c,m,p}=start(),d=duelOf(c,m,p) as Duel,cash=c.cash,{out,fact}=dueled(c,d,theirs,mine);remember(m,c,[fact]);return {c,m,p,d,out,fact,got:Math.round(c.cash-cash)}}
 const won=go(end(0,31)),lost=go(end(4,29)),tie=go(end(0,32)),near=go(end(0,32.3)),out=go({status:3,score:0,time:12})
 ok.equal(won.got,won.d.sum);ok.equal(lost.got,-won.d.sum);ok.equal(tie.got,0);ok.equal(out.fact.won,0);ok.equal(won.out.by,1);ok.equal(lost.out.by,undefined)
 ok.deepEqual([won,lost,tie,near,out].map(q=>q.out.again),[true,true,true,true,false],'Whoever got home can go again')
 ok.deepEqual([won,lost,out].map(q=>gapOf(q.fact)),['1.00 s ahead','4 faults behind','Not home']);ok.equal(gapOf(tie.fact),'The same time')
 ok.deepEqual(atHomeWith(won.m,won.d.who.id),[1,0]);ok.deepEqual(atHomeWith(lost.m,won.d.who.id),[0,1]);ok.deepEqual(atHomeWith(tie.m,won.d.who.id),[0,0])
 // They remember it, and by the spring they are over it.
 const before=start(),now=K.now(before.c),mood=(m:Memory,at=now)=>warmth(m,'luana',at).n;ok.ok(mood(won.m)<mood(before.m)&&mood(lost.m)>mood(before.m));close(mood(won.m,now+30),mood(before.m,now+30),.11,'after half a year')
 // The second go is on the horse of the first, and that is a little tired by then.
 {const {c,m,p,d}=go(end(0,32.3)),h=c.state!.horses.find(h=>h.id===d.h.id)!;h.fresh=42;ok.equal(duelOf(c,m,p,true)?.h.id,h.id,'The button for one more leads to a ride')}
 // Whoever is lame today and back next week has somebody to wait for all the same.
 {const {c,m,p}=start(),y=c.state!,stop=p.stops.find(q=>q.week>=y.week)!,week=(until:number)=>{for(const h of y.horses){h.hurt={k:'rest',until:stamp(c.season,until)};h.fresh=90}return weeksOf(c,m,p,false)?.list.find(e=>e.k==='guest')?.week}
  ok.ok(stop.week-y.week>1);ok.equal(week(y.week+1),y.week+1);ok.equal(week(stop.week),undefined,'And nobody comes to a horse that is lame until the show')}
 // One more: it is for the same again, so whoever lost has it back. Both goes are kept, and
 // they stand on the page as one Thursday.
 const {c,m,p}=near,cash=c.cash,d=duelOf(c,m,p,true)!;ok.equal(d.course.id,near.d.course.id);ok.notEqual(d.seed,near.d.seed)
 const {out:o2,fact}=dueled(c,d,{faults:0,time:32.1},end(0,32));remember(m,c,[fact]);ok.equal(o2.again,false,'Only once');ok.equal(Math.round(c.cash-cash),d.sum);ok.equal(m.facts.filter(f=>f.k==='ring'&&f.what==='guest').length,2);ok.equal(fact.tries,2);ok.deepEqual(atHomeWith(m,d.who.id),[1,1]);ok.equal(weeksOf(c,m,p,false)!.list.filter(e=>e.k==='guest').length,1)
 const w=weeksOf(c,m,p,false)!;ok.ok(w.list.some(e=>e.k==='guest'&&e.done)&&w.next?.k!=='guest')
 // Through a save. One from before there were guests opens, and one that was tampered with loses only that.
 const back=(m:Memory)=>read((checked(copy({...fresh(),career:{...c,state:{...c.state!,memory:m}}})).career as K.Career).state!.memory)
 ok.deepEqual(back(m).facts.filter(f=>f.k==='ring'),copy(m.facts.filter(f=>f.k==='ring')));ok.equal(back({...m,facts:m.facts.filter(f=>f.k!=='ring')}).facts.length,m.facts.filter(f=>f.k!=='ring').length)
 ok.equal(back({...m,facts:[...m.facts,{k:'ring',what:'line',at:now,course:'x'} as never]}).facts.length,m.facts.length)
}
// An id that nobody wrote has no course.
for(const id of ['way-3-nothere-1-2-110','way-99-gp-1-2-110','duel-9-110','duel-1-20','way-','duel-','home-','way-3.gp.1.2-110'])ok.equal(homeCourse(id),undefined,id)
console.log('weeks at home ok')
