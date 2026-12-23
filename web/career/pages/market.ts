// A horse that is for sale. On the left what the advert says and what it leaves
// out, on the right what you can do before you sign: ask, read, call the vet,
// ride three fences, and talk about the price. The rules are in ../market.ts.
import {tr} from '../../../content/text'
import {tongue} from '../../../content/season-weekend'
import {lookText,offerText,seen as seenSay} from '../../../content/season-market'
import {mountOf} from '../../../content/horse'
import * as K from '../../career'
import * as M from '../market'
import {money} from '../../show'
import {btn} from '../../ui'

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
export type Lot={head:string,figs:string,said:Told,bid:number,busy:boolean}
export function lotPage(c:K.Career,i:number,q:Lot):string{
 const y=c.state!,h=y.market[i],s=M.sight(c,i,tongue())!,k=s.talk,t=q.said,step=(name:string,about:string,done:string|undefined,go:string)=>`<li class="${done?'done':''}"><div><b>${name}</b><p${done?' class="says"':''}>${done??about}</p></div>${done?'':go}</li>`
 const rest=(n:number)=>c.cash>=n,ask=k?.ask??h.paid,low=least(h,ask),down=ask-h.paid
 const vet=t.vet&&k?.vet==='small'?`<li class="done"><div><b>${tr`The vet, once over`}</b><p class="says">${t.vet}</p></div>${rest(M.fees.large)?btn('c-test-large',tr`With pictures, ${money(M.fees.large)}`,'link'):''}</li>`:step(tr`The vet`,tr`Heart, lungs and legs, or everything with eighteen pictures.`,t.vet,`<span class="two">${rest(M.fees.small)?btn('c-test-small',tr`Once over, ${money(M.fees.small)}`,'secondary'):''}${rest(M.fees.large)?btn('c-test-large',tr`With pictures, ${money(M.fees.large)}`,'secondary'):''}</span>`)
 return `<div class="duo lot"><section><div class="stand">${q.head}<div class="figs">${q.figs}</div></div>
 <div class="advert">${s.says.map(l=>`<p>${l}</p>`).join('')}</div>
 <p>${tr`${s.title}. ${s.reason}`}</p><p class="says gap">${s.gap} <small>Hanneke</small></p></section>
 <section>${k?.out?`<p class="says">${t.bid}</p>`:`<div class="bid"><span class="tag">${tr`The price`}</span><p class="sum"><b>${money(h.paid)}</b>${down>0?`<s>${money(ask)}</s>`:''}</p>${t.bid?`<p class="says">${t.bid}</p>`:''}
 ${k?.last||t.agreed?'':`<div class="offer"><input id="bid" type="range" min="${low}" max="${h.paid}" step="100" value="${q.bid}" style="--v:${(100*(q.bid-low)/Math.max(1,h.paid-low)).toFixed(1)}%" aria-label="${tr`Your offer`}">${btn('c-bid',tr`Offer ${money(q.bid)}`,'secondary')}</div>`}</div>
 <span class="tag">${tr`Before you sign`}</span><ul class="steps">
 ${step(tr`Ask`,tr`What is wrong with it? It costs nothing, and not everybody answers.`,t.ask,btn('c-test-ask',tr`Ask`,'secondary'))}
 ${step(tr`Passport and results`,tr`Read what is written down.`,t.papers,btn('c-test-papers',tr`Read them`,'secondary'))}
 ${vet}
 ${step(tr`Three fences`,q.busy?tr`Two horses a week, more is not possible. The others are too far away.`:tr`In front of the stable, lower than it can go.`,t.ride?.join(' '),q.busy?'':btn('c-test-ride',tr`Ride it`,'secondary'))}
 </ul>
`}</section></div>`
}
