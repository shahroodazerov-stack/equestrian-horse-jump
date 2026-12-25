// Five seasons of a weak, a fair and a strong rider, and the account of every
// year.
//
//   npx tsx tools/career/money.ts [seasons] [seeds] [level]             every line of every account
//   npx tsx tools/career/money.ts sum [seasons] [seeds] [level]         the average of several careers
//
// `level` is the strength of the other riders, 80 if you say nothing.
import {pathToFileURL} from 'node:url'
import {places} from '../../content/season-plan'
import * as M from '../../content/money'
import * as K from '../../web/career'
import {play,type Level} from './play'
import {lines} from '../../content/season-ledger'
import type {Account} from './purse'

export type Run={level:Level,seed:number,cash:number[],years:Account[],low:number,rank:number[],rep:number[],horses:string[],wins:number[],left:number[],next:number[],dealer:number,halves:number,swaps:number,visits:number,red:number,tops:number[],worth:number[]}
// What is still to be had: every step of the yard, and the best horse there is.
export function wanting(c:K.Career){
 const y=c.state!,steps=K.works.flatMap(w=>w.cost.slice(K.step(y,w.id))),next=K.works.map(w=>w.cost[K.step(y,w.id)]).filter(n=>n>0),best=Math.max(...y.horses.map(h=>h.scope)),rest=M.wishes.filter(w=>!K.works.some(q=>q.id===w.id))
 return {left:steps.reduce((n,x)=>n+x,0)+(best<165?900000:0)+rest.reduce((n,w)=>n+w.cost,0),next:Math.min(...[...next,...best<165?[900000]:[],...rest.map(w=>w.cost)].filter(n=>n>c.cash),Infinity)}
}
export function ride(level:Level,seed:number,seasons:number,lets=false,field=80):Run{
 const out:Run={level,seed,cash:[],years:[],low:0,rank:[],rep:[],horses:[],wins:[],left:[],next:[],dealer:0,halves:0,swaps:0,visits:0,red:0,tops:[],worth:[]}
 const r=play({level,seed,seasons,lets,field,on:{
  week(_,at){if(at.career.cash<0)out.red++},
  season(at){const c=at.career,y=c.state!,b=y.books.at(-1)!,w=wanting(c);out.rank.push(b.rank);out.wins.push(b.wins);out.rep.push(Math.round(y.rep));out.horses.push(y.horses.map(h=>h.grade+'/'+h.scope).join(' '));out.left.push(w.left);out.next.push(w.next);out.worth.push(Math.max(...y.horses.map(K.saleOf)));out.tops.push(Math.max(...y.log.filter(q=>q.s===b.s&&!places[q.p].land).map(q=>q.l),0))}}})
 out.cash=r.cash;out.years=r.bank.years.slice(0,seasons);out.low=r.bank.low;Object.assign(out,{dealer:r.bank.dealer,halves:r.bank.halves,swaps:r.bank.swaps,visits:r.bank.visits})
 return out
}
export const money=(n:number)=>Math.round(n).toLocaleString('en-GB')
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const sum=process.argv[2]==='sum',[seasons='5',seeds='4,7',field='80']=process.argv.slice(sum?3:2),t=performance.now()
 if(sum)for(const [level,lets] of [['weak',false],['weak',true],['fair',false],['strong',false]] as [Level,boolean][]){
  const all=seeds.split(',').map(s=>ride(level,+s,+seasons,lets,+field)),mean=(a:number[])=>a.reduce((x,y)=>x+y,0)/a.length,each=(f:(r:Run,i:number)=>number)=>Array.from({length:+seasons},(_,i)=>all.map(r=>f(r,i))),row=(n:string,f:(r:Run,i:number)=>number)=>console.log('  '+n.padEnd(14)+each(f).map(a=>money(mean(a)).padStart(10)).join(''))
  console.log(`\n${level}${lets?' and lets the horse go when it has to':''}, ${all.length} careers at ${field}. Lowest account ${money(Math.min(...all.map(r=>r.low)))}, weeks in the red ${mean(all.map(r=>r.red)).toFixed(1)} of ${47*+seasons}, dealer ${mean(all.map(r=>r.dealer)).toFixed(0)} weeks, halves sold ${all.reduce((n,r)=>n+r.halves,0)}, horses exchanged ${all.reduce((n,r)=>n+r.swaps,0)}, vet called ${mean(all.map(r=>r.visits)).toFixed(1)}`)
  console.log('  account'.padEnd(16)+each((r,i)=>r.cash[i]).map(a=>money(mean(a)).padStart(10)).join(''));console.log('  from'.padEnd(16)+each((r,i)=>r.cash[i]).map(a=>money(Math.min(...a)).padStart(10)).join(''));console.log('  to'.padEnd(16)+each((r,i)=>r.cash[i]).map(a=>money(Math.max(...a)).padStart(10)).join(''))
  row('prizes',(r,i)=>r.years[i].prize??0);row('firms',(r,i)=>r.years[i].sponsors??0);row('taught, ridden',(r,i)=>(r.years[i].lessons??0)+(r.years[i].rides??0));row('yard, tax',(r,i)=>(['wages','feed','farrier','vet','lease','cover','upkeep','tax'] as const).reduce((n,k)=>n+(r.years[i][k]??0),0));row('shows',(r,i)=>(r.years[i].travel??0)+(r.years[i].stable??0)+(r.years[i].fees??0));row('best horse',(r,i)=>r.worth[i]);row('next wish',(r,i)=>r.next[i]);row('wins',(r,i)=>r.wins[i]);row('rank',(r,i)=>r.rank[i]||400)
 }else for(const level of ['weak','fair','strong'] as const)for(const seed of seeds.split(',').map(Number)){
  const r=ride(level,seed,+seasons,false,+field)
  console.log(`\n${level}, seed ${seed}  Weeks in the red ${r.red}, lowest ${money(r.low)}, dealer ${r.dealer} weeks, half sold ${r.halves}, vet called ${r.visits}`)
  console.log('season'.padEnd(12)+r.cash.map((_,i)=>String(i+1).padStart(11)).join(''))
  for(const l of lines)if(r.years.some(y=>y[l]))console.log(l.padEnd(12)+r.years.map(y=>money(y[l]??0).padStart(11)).join(''))
  for(const [n,list] of [['account',r.cash.map(money)],['best horse',r.worth.map(money)],['next wish',r.next.map(money)],['still to want',r.left.map(money)],['rank',r.rank],['name',r.rep],['wins',r.wins],['stars',r.tops],['horses',r.horses]] as const)console.log(n.padEnd(12)+list.map(q=>String(q).padStart(11)).join(''))
 }
 console.log(`\n${Math.round(performance.now()-t)} ms`)
}
