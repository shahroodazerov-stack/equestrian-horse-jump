// What a weekend is worth, and what is left after years. The scripted riders of play.ts ride
// careers for several nations. The first table counts the shows of the first ten weeks by the
// best result of the weekend: what they cost, what they paid, and how often a win paid for all
// of it. The second is the account at the end of each year.
//
//   npx tsx tools/career/worth.ts [careers=12] [years=5] [strength of the others=50] [weak,fair,strong]
import {opening} from '../../content/season-plan'
import * as K from '../../web/career'
import {play,type Level} from './play'

const [careers=12,years=5,field=50]=process.argv.slice(2,5).map(Number),only=(process.argv[5]??'weak,fair,strong').split(',') as Level[]
const nations=['BEL','GBR','GER','FRA','ESP','ITA'],mean=(a:number[])=>a.length?a.reduce((n,x)=>n+x,0)/a.length:NaN,euro=(n:number)=>(Number.isFinite(n)?Math.round(n).toLocaleString('en-GB'):'').padStart(9)
type Trip={best:number,paid:number,prize:number,km:number}
console.log(`${careers} careers a level, the others at ${field}\n`)
for(const level of only){
 const trips:Trip[]=[],cash:number[][]=Array.from({length:years},()=>[]),spent:number[][]=Array.from({length:years},()=>[]),brought:number[][]=Array.from({length:years},()=>[]),wins:number[][]=Array.from({length:years},()=>[]);let red=0,low=0,soon=0,dealer=0
 for(let seed=1;seed<=careers;seed++){
  let first=0
  const r=play({level,seed,seasons:years,field,team:nations[seed%nations.length],on:{
   leave({career:c}){
    const v=c.state!.visit!,s=K.visiting(c)!;if(c.season>1||c.state!.week>=opening+10||s.level||v.odd||!v.done.some(d=>d))return
    const done=v.done.filter(d=>!!d),best=Math.min(...done.map(d=>d!.place||99));if(best===1)first=1
    trips.push({best,paid:v.paid??0,prize:done.reduce((n,d)=>n+d!.prize,0),km:0})
   },
   week(_,{career:c}){if(c.cash<0)red++},
   season({career:c},at){const y=c.state!,b=y.books.at(-1)!,a=b.acc!;cash[at-1].push(c.cash);brought[at-1].push(a.prize??0);spent[at-1].push(-((a.travel??0)+(a.stable??0)+(a.fees??0)));wins[at-1].push(b.wins)}}})
  low=Math.min(low,r.bank.low);dealer+=r.bank.dealer;soon+=first
 }
 console.log(level.padEnd(20)+'shows     cost   prizes      net   pays for all of it')
 for(const [name,fits] of [['a win',(n:number)=>n===1],['second or third',(n:number)=>n>1&&n<4],['fourth to twelfth',(n:number)=>n>3&&n<13],['nothing',(n:number)=>n>12]] as const){
  const q=trips.filter(t=>fits(t.best));if(q.length)console.log('  '+name.padEnd(18)+String(q.length).padStart(5)+euro(mean(q.map(t=>t.paid)))+euro(mean(q.map(t=>t.prize)))+euro(mean(q.map(t=>t.prize-t.paid)))+(100*mean(q.map(t=>+(t.prize>=t.paid)))).toFixed(0).padStart(8)+' %')
 }
 const row=(n:string,a:number[][],f=mean)=>console.log('  '+n.padEnd(18)+a.map(q=>euro(f(q))).join(''))
 row('account, mean',cash);row('account, lowest',cash,q=>Math.min(...q));row('account, highest',cash,q=>Math.max(...q));row('prizes',brought);row('shows',spent);row('wins',wins)
 console.log(`  won in ten weeks ${soon} of ${careers}, lowest account ever ${Math.round(low)}, weeks below nothing ${(red/careers).toFixed(1)}, at the dealer's ${(dealer/careers).toFixed(1)}\n`)
}
