// A horse that is for sale: what was said about it, and what one can offer. The rules
// are in ../market.ts.
import {tongue} from '../../../content/season-weekend'
import {lookText,offerText,seen as seenSay} from '../../../content/season-market'
import {mountOf} from '../../../content/horse'
import * as K from '../../career'
import * as M from '../market'

// What was said is kept while the page is open. After a reload the career still
// knows what was found, and the sentence is made from that.
export type Told={ask?:string,papers?:string,vet?:string,ride?:string[],bid?:string,agreed?:boolean}
const saw={papers:['old','limit','shy'],small:['legs','wind','old'],large:['legs','wind','old','hot']}
export function told(c:K.Career,i:number,t:Told={}):Told{
 const h=c.state!.market[i],k=h&&c.state!.talks?.[h.id],l=tongue();if(!k)return t
 const found=(w:'papers'|'small'|'large')=>lookText(w,k.found&&saw[w].includes(k.found)?k.found:undefined,l)
 const body=mountOf(K.recordFor(c.state!,h))
 return {...(k.asked?{ask:M.ask(c,i,l)?.say}:{}),...(k.papers?{papers:found('papers')}:{}),...(k.vet?{vet:found(k.vet)}:{}),...(k.seen?{ride:k.seen.map(q=>seenSay[q as 'power'][body[q as 'power']>50?0:1][l])}:{}),...(k.out?{bid:offerText('gone',0,l)}:{}),...t}
}
// The lowest price you would dare to say, and the steps between.
export const least=(h:K.Horse,ask:number)=>Math.round(ask*.6/100)*100
