// The prize-giving: a page of its own for the first three of a class. The
// ground it was won on, the horse, the ribbon, what the speaker reads out, one
// thing that is seen, and one sentence from somebody who has a reason to say it.
import {tr} from '../../../content/text'
import {people} from '../../../content/story/people'
import type {Line} from '../../../content/story/text'
import type {Who} from '../facts'

export type Prize={place:number,horse:string,rider:string,team:string,cls:string,where:string,sash:string,prize:string,call:string,seen?:string,who?:Who,says:Line[],late?:string,others:{place:number,flag:string,name:string,horse:string,mark:string,you:boolean}[]}
// Gold, silver and bronze: cloth, its shadow and the edge.
const cloth=[['#e2b13c','#a8741a','#f6dd8c'],['#dcdde0','#8f949c','#ffffff'],['#c98452','#7f4522','#eab88f']]
// Two rings of pleats, a disc with the place, and two tails that say where.
export function rosette(place:number,where:string,sash:string):string{
 const [light,dark,edge]=cloth[place-1]??cloth[2],ring=(n:number,out:number,inner:number,turn:number)=>Array.from({length:n},(_,i)=>{
  const a=(i+turn)*2*Math.PI/n,b=a+Math.PI/n,c=a+2*Math.PI/n,p=(r:number,w:number)=>(150+r*Math.sin(w)).toFixed(1)+' '+(150-r*Math.cos(w)).toFixed(1)
  return `<path d="M${p(inner,a)}L${p(out,a+.012)}Q${p(out*1.035,(a+b)/2)} ${p(out,b)}L${p(inner,b)}Z" fill="${light}"/><path d="M${p(inner,b)}L${p(out,b)}Q${p(out*1.02,(b+c)/2)} ${p(out*.985,c)}L${p(inner,c)}Z" fill="${dark}"/>`}).join('')
 const tail=(x:number,turn:number,words:string)=>`<g transform="rotate(${turn} 150 170)"><path d="M${x} 170h52v262l-26-24-26 24z" fill="${light}"/><path d="M${x} 170h52v70h-52z" fill="url(#under)"/><path d="M${x+4} 170v246M${x+48} 170v246" stroke="${edge}" stroke-width="1.6" fill="none"/><text transform="translate(${x+18} 300) rotate(90)" class="sash">${words}</text></g>`
 return `<svg class="rosette" viewBox="0 0 300 440" role="img" aria-label="${tr`Ribbon for place ${place}`}"><defs><linearGradient id="under" x2="0" y2="1"><stop stop-color="#0008"/><stop offset="1" stop-color="#0000"/></linearGradient><radialGradient id="disc" cx=".38" cy=".3" r=".9"><stop stop-color="#fffdf4"/><stop offset="1" stop-color="#e6dcc3"/></radialGradient></defs>
 ${tail(98,9,where)}${tail(150,-9,sash)}<g class="pleats">${ring(30,138,60,0)}</g><circle cx="150" cy="150" r="101" fill="#0003"/>${ring(26,96,50,.5)}<circle cx="150" cy="150" r="61" fill="#0004"/><circle cx="150" cy="148" r="58" fill="url(#disc)" stroke="${edge}" stroke-width="3"/><circle cx="150" cy="148" r="51" fill="none" stroke="${dark}" stroke-width="1"/><text x="150" y="172" class="place">${place}</text></svg>`
}
// What stands on the leather. The ribbon hangs beside it, over the ground.
export function prizePage(q:Prize):string{
 return `<p class="under">${q.team}${q.rider}</p><p class="call">${q.call}</p>${q.seen?`<p class="sees">${q.seen}</p>`:''}
 ${q.says.length?`<div class="talk"><div>${q.who?`<h4>${people[q.who].name}</h4>`:''}${q.says.map(l=>typeof l==='string'?`<p class="says">${l}</p>`:`<p class="sees">${l.see}</p>`).join('')}</div></div>`:''}
 ${q.late?`<p class="sees">${q.late}</p>`:''}
 <table class="three"><tbody>${q.others.map(o=>`<tr class="${o.you?'me':''}"><td>${o.place}</td><td>${o.flag}${o.name}</td><td>${o.horse}</td><td>${o.mark}</td></tr>`).join('')}</tbody></table>`
}
export const ribbon=(q:Prize)=>`<div class="ribbon">${rosette(q.place,q.where,q.sash)}${q.prize?`<p class="purse">${q.prize}</p>`:''}</div>`
