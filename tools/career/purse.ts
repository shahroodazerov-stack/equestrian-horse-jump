// What a rider of tools/career/play.ts does about money, by the rules of
// web/career.ts: when the account runs dry, a week at the dealer's, a horse sold,
// half of the only one, or a younger one for it. And the account of each year.
import type {Line} from '../../content/season-ledger'
import * as K from '../../web/career'
import {curable,cures} from '../../web/career/harm'
import type {Desk} from '../../web/career/desk'

export type {Line}
export type Account=Partial<Record<Line,number>>
export type Bank={years:Account[],low:number,halves:number,dealer:number,visits:number,swaps:number
 poor(c:K.Career,d:Desk):void       // before a week
 book(c:K.Career):void}             // after it
// `lets` is a rider who parts with the only horse when the money runs out.
export function bank(lets=false):Bank{
 let season=1
 const b:Bank={years:[],low:0,halves:0,dealer:0,visits:0,swaps:0,
  poor(c,d){
   b.low=Math.min(b.low,c.cash)
   const pick=(k:K.Way['k'],good:(w:K.Way)=>number=w=>w.n)=>K.ways(c).filter(w=>w.k===k).sort((a,b)=>good(b)-good(a))[0],does=(w?:K.Way)=>!!w&&d.take(w).done
   does(pick('loan'));does(pick('sale'))
   for(const h of c.state!.horses){const k=curable(h);if(k&&c.cash>cures[k].sum*2.5)d.treat(h.id)}
   // The one that can go furthest for the least.
   if(lets&&!c.state!.half&&does(pick('swap',w=>c.state!.market[w.i!].scope*1e6+w.n)))b.swaps++
   if(does(pick('half')))b.halves++
   if(c.cash>(c.state!.half?.paid??1e12)*2)does(pick('back'))
   if(does(pick('dealer')))b.dealer++
  },
  book(c){
   const y=c.state!;b.low=Math.min(b.low,c.cash);b.visits+=(y.paid??[]).filter(q=>q.what==='vet'&&q.h).length
   if(c.season>season){season=c.season;b.years.push({...y.books.at(-1)!.acc})}
  }}
 return b
}
