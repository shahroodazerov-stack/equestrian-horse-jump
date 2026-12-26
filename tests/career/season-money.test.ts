// What a weak and a strong rider live on over whole careers, and that the same seed plays the same career.
// This takes as long as all of season.test.ts, so it has a file of its own.
// Run: npx tsx tests/career/season-money.test.ts
import {strict as ok} from 'node:assert'
import {calendar,places} from '../../content/season-plan'
import {classes} from '../../web/contest'
import * as K from '../../web/career'
import {because} from '../../content/season-shape'
import {play} from '../../tools/career/play'
import {ride} from '../../tools/career/money'
import * as M from '../../content/money'

function setup(seed:number,team='BEL'):K.Setup{return {name:'Robin Sample',team,rider:0,look:0,horse:'Paperboat',hard:1,seed}}
const began=performance.now(),said=(what:string)=>console.log(what+' ('+Math.round((performance.now()-began)/100)/10+' s)')
// --- The table of money -----------------------------------------------------------------
{
 for(const [name,[value,unit,basis,from,says]] of Object.entries(M.figures))ok.ok(value>0&&unit&&(basis==='decided'?!from:from in M.sources&&says),name+' says where it comes from')
 // One quiet year with one horse: what the yard costs against what lessons bring.
 const weeks=Array.from({length:47},(_,i)=>i+3),yard=(n:number)=>weeks.reduce((t,w)=>t+M.total(M.bills(w,n)),0),taught=(rep:number,shows:number)=>weeks.reduce((t,_,i)=>t+M.lessons(rep,i<shows),0)
 ok.ok(taught(0,14)>yard(1),'Lessons keep one horse');ok.ok(taught(0,14)<yard(3),'They do not keep three');ok.equal(M.bills(3,4)[0].what,'wages','Tomek is paid first')
 ok.ok(M.lessons(0)+M.ways.dealer.sum-M.total(M.bills(3,1))>150,'Even a week with the farrier in it can be earned')
 // Prizes start small and never fall with the stars, and the first of a small Grand Prix does not pay the way there.
 for(let l=1;l<6;l++)for(let i=0;i<3;i++)ok.ok(M.purses[l][i]>=M.purses[l-1][i])
 const c=K.found(setup(4)),s=calendar(1).find(s=>!s.level&&!places[s.place].land)!,gp=classes(s).find(k=>k.kind==='grandprix')!;ok.ok(gp.purse*.25<K.trip(c,s,1).cost)
 // The weak one struggles and lives, the strong one goes on wishing. Against the
 // field these sums were made with, which was called True to life and is 99 now.
 // One of them has luck now and then, so they are taken together: nine in a row, because
 // on riding 30 the middle of three (2, 5 and 3) stands above that of eighteen by luck alone.
 // The richest of 45 winters was held under 20,000 until national classes paid a real prize.
 // One of them may win a big purse, 22,397 on the courses of today.
 {const all=[1,2,3,4,5,6,7,8,9].map(seed=>ride('weak',seed,5,false,99)),cash=all.flatMap(r=>r.cash).sort((a,b)=>a-b),sum=(k:'red'|'dealer')=>all.reduce((n,r)=>n+r[k],0);ok.ok(all.every(r=>r.low>=M.limit&&r.horses.every(h=>h)),'Never beyond the bank');ok.ok(cash[22]<8000&&cash[43]<22000&&cash[44]<40000,'And never rich: '+cash);ok.ok(all.every(r=>r.red<80)&&sum('red')>15&&sum('dealer')>15,sum('red')+' weeks in the red, '+sum('dealer')+' at the dealer')}
 {const r=ride('strong',3,7,false,99);ok.ok(r.cash[0]<30000,'The first year makes nobody rich');ok.ok(r.next.every(n=>Number.isFinite(n))&&r.left.every((n,i)=>n>r.cash[i]*2),'There is always more to want than money')}
 // From the end of the overdraft back above nothing within a year, with one horse that is never lost.
 for(const seed of [1,4]){let up=0,n=0;const r=play({seed,level:'weak',seasons:1,extra:-17900,on:{week(_,at){n++;if(!up&&at.career.cash>0)up=n}}});ok.ok(up&&r.bank.halves===1&&r.career.state!.horses.some(h=>h.id===1),'Half of the horse is sold and the horse stays')}
 // The only horse for a younger one: two true prices in the memory, and the money is right.
 // Not every weak rider gets there in three years, so the first who does is taken.
 // Since horses can be hurt some do it twice, and the money has to be right then too.
 {let sold=0,seed=4,r=play({seed,level:'weak',seasons:3,lets:true});while(!r.bank.swaps&&seed<9)r=play({seed:++seed,level:'weak',seasons:3,lets:true})
  let stay=1;for(const f of r.memory.facts)if(f.k==='trade')stay+=f.what==='bought'?1:['sold','retired','returned'].includes(f.what)?-1:0
  const t=r.memory.facts.filter(f=>f.k==='trade'&&(f.what==='sold'||f.what==='bought'))
  for(const f of t)if(f.k==='trade'){if(f.what==='sold')sold+=f.price!;else if(!f.from)sold-=f.price!}   // one on loan costs nothing
  ok.ok(r.bank.swaps>0);ok.equal(sold,r.bank.years.reduce((n,y)=>n+(y.horses??0),0),'The facts and the account say the same');// One that an owner sent on trial has a fact of its own and may be here at the end.
  ok.equal(r.career.state!.horses.filter(h=>!h.call).length,stay,'Every horse that came or went is a fact')}
 // The table is the only one now, so there is nothing left to try out beside it.
 said('A weak rider lives on the new table and a strong one goes on wishing')
}
// Everything again with the same seed.
{const run=()=>JSON.stringify(play({seed:5,level:'fair',seasons:2}).memory);ok.ok(run()===run(),'The same seed plays the same career');said('Plans hold, and the same seed gives the same years')}
