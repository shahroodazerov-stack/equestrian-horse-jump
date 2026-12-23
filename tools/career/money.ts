// Five seasons of a weak, a fair and a strong rider with the table of
// content/money.ts, and the account of every year.
//
//   npx tsx tools/career/money.ts [old|new] [seasons] [seeds]
import {pathToFileURL} from 'node:url'
import {places} from '../../content/season-plan'
import * as M from '../../content/money'
import * as K from '../../web/career'
import {play,type Level} from './play'
import type {Account,Line} from './purse'

export const lines:Line[]=['prize','lessons','rides','sponsors','federation','half','wages','feed','farrier','vet','lease','cover','upkeep','road','stable','starts','horses','works','wishes']
export type Run={level:Level,seed:number,cash:number[],years:Account[],low:number,rank:number[],rep:number[],horses:string[],wins:number[],left:number[],next:number[],dealer:number,catch:number,halves:number,visits:number,red:number,tops:number[]}
// What is still to be had: every step of the yard, and the best horse there is.
export function wanting(c:K.Career,had:readonly string[]=[]){
 const y=c.state!,steps=K.works.flatMap(w=>w.cost.slice(K.step(y,w.id))),next=K.works.map(w=>w.cost[K.step(y,w.id)]).filter(n=>n>0),best=Math.max(...y.horses.map(h=>h.scope))
 return {left:steps.reduce((n,x)=>n+x,0)+(best<165?900000:0)+M.wishes.filter(w=>!had.includes(w.id)).reduce((n,w)=>n+w.cost,0),next:Math.min(...[...next,...best<165?[900000]:[],...M.wishes.filter(w=>!had.includes(w.id)).map(w=>w.cost)].filter(n=>n>c.cash),Infinity)}
}
export function ride(level:Level,seed:number,seasons:number,money:'old'|'new'='new'):Run{
 const out:Run={level,seed,cash:[],years:[],low:0,rank:[],rep:[],horses:[],wins:[],left:[],next:[],dealer:0,catch:0,halves:0,visits:0,red:0,tops:[]}
 const r=play({level,seed,seasons,money,on:{
  week(_,at){if(at.career.cash<0)out.red++},
  season(at){const c=at.career,y=c.state!,b=y.books.at(-1)!,w=wanting(c,at.bank?.wishes);out.rank.push(b.rank);out.wins.push(b.wins);out.rep.push(Math.round(y.rep));out.horses.push(y.horses.map(h=>h.grade+'/'+h.scope).join(' '));out.left.push(w.left);out.next.push(w.next);out.tops.push(Math.max(...y.log.filter(q=>q.s===b.s&&!places[q.p].land).map(q=>q.l),0))}}})
 out.cash=r.cash;out.years=r.bank.years.slice(0,seasons);out.low=r.bank.low;Object.assign(out,{dealer:r.bank.dealer,catch:r.bank.catch,halves:r.bank.halves,visits:r.bank.visits})
 return out
}
export const money=(n:number)=>Math.round(n).toLocaleString('en-GB')
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [kind='new',seasons='5',seeds='4,7']=process.argv.slice(2) as ['old'|'new',string,string],t=performance.now()
 for(const level of ['weak','fair','strong'] as const)for(const seed of seeds.split(',').map(Number)){
  const r=ride(level,seed,+seasons,kind)
  console.log(`\n${level}, seed ${seed}, ${kind} money. Weeks in the red ${r.red}, lowest ${money(r.low)}, dealer ${r.dealer} weeks, other people's starts ${r.catch}, half sold ${r.halves}, vet called ${r.visits}`)
  console.log('season'.padEnd(12)+r.cash.map((_,i)=>String(i+1).padStart(11)).join(''))
  for(const l of lines)if(r.years.some(y=>y[l]))console.log(l.padEnd(12)+r.years.map(y=>money(y[l]??0).padStart(11)).join(''))
  for(const [n,list] of [['account',r.cash.map(money)],['next wish',r.next.map(money)],['still to want',r.left.map(money)],['rank',r.rank],['name',r.rep],['wins',r.wins],['stars',r.tops],['horses',r.horses]] as const)console.log(n.padEnd(12)+list.map(q=>String(q).padStart(11)).join(''))
 }
 console.log(`\n${Math.round(performance.now()-t)} ms`)
}
