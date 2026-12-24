// The week at home, on one page: somebody who has something to say, what you
// ride for, and beside it the next show with its reason and the horses for it. Every show
// of the week, the winners and the goals are one press further.
import {language,tr,counted,say} from '../../content/text'
import {dates,levels,places,showOf,type Show} from '../../content/season-plan'
import {aimText,because,chapterAt,type Lang,type Names} from '../../content/season-shape'
import {classes} from '../contest'
import * as K from '../career'
import {due,type Passed,type Plan} from './plan'
import type {Fact,Memory} from './facts'
import {people} from '../../content/story/people'
import {money,thousands} from '../show'
import {btn} from '../ui'
import {threadLine,wishList,type Stakes} from './pages/stake'

const lang=():Lang=>language==='de'?'de':'en'
export const namesOf=(c:K.Career,m?:Memory):Names=>({horse:id=>c.state!.horses.find(h=>h.id===id)?.name??m?.horses[id]?.name??'',place:id=>places[id].city})
export const reasons=(c:K.Career,p:Plan|undefined,id:string,m?:Memory)=>(p?.stops.find(q=>q.show===id)?.why??[]).map(w=>because(w,namesOf(c,m),lang()))
export const level=(s:Show)=>s.level?tr`${levels[s.level]} show`:tr`National show`

export type Parts={talk:string,stakes:Stakes,aims:readonly (readonly [string,string])[],stable:string,letters:string,photo:(place:string)=>string,flag:(team:string)=>string}
export function weekPage(c:K.Career,m:Memory,p:Plan,q:Parts):{body:string,actions:string,ground:string}{
 const y=c.state!,d=due(c,p),next=p.stops.filter(s=>s.week>=y.week),here=d?.show,stop=here?p.stops.find(s=>s.week===y.week):next.find(s=>s.week>y.week)
 const show=here??(stop&&showOf(c.season,stop.show)),late=next.filter(s=>s.show!==stop?.show&&s.week>y.week).slice(0,4),chapter=chapterAt(y.week),aim=p.aims.find(a=>a.chapter===chapter.id)
 const tired=[...y.horses].sort((a,b)=>a.fresh-b.fresh)[0]
 // Why the show of the plan has to do without you, or you without it.
 const off=d&&d.why?{tired:tr`${tired.name} is at ${Math.round(tired.fresh)} per cent. This week belongs to the field.`,money:tr`The account does not reach that far this week.`,shut:tr`The planned show does not take you yet. This one does.`,horse:tr`None of the horses is ready for that show yet.`}[d.why]:''
 const big=show&&[...classes(show)].filter(k=>!K.classOpen(c,show,k)).sort((a,b)=>b.tall-a.tall||b.purse-a.purse)[0],t=show&&K.trip(c,show,1),away=show?show.week-y.week:0
 // From the third horse on the right side is full: one reason, and the wishes change over.
 const wishes=wishList(q.stakes.wishes),full=y.horses.length>2
 const why=show?reasons(c,p,show.id,m).slice(0,full?1:2):[]
 const card=show?`<button class="nextshow" data-act="c-show${show.id}"><img alt="" src="./venues/${q.photo(show.place)}.webp"><span class="name"><b>${places[show.place].city}</b><small>${q.flag(places[show.place].flag)}${say(level(show))}</small></span><span class="when"><b>${away?tr`In ${counted(away,'week')}`:tr`This week`}</b><small>${dates(show.week)}</small></span></button>
 ${off?`<p>${off}</p>`:''}${why.map((s,i)=>`<p class="${i?'':'says'}">${s}</p>`).join('')}
 <p class="muted">${big?tr`Up to ${K.metres(big.tall)}, ${money(big.purse)} in prizes.`:''} ${t?t.km<30?'':t.air?tr`${thousands(t.km)} km by air.`:tr`${thousands(t.km)} km by road.`:''}</p>`:`<p>${off||tr`Nothing more is planned this season.`}</p>`
 const list=late.length?`<table class="ledger stops"><tbody>${late.map(s=>{const w=showOf(c.season,s.show)!;return `<tr class="to" data-act="c-show${s.show}" tabindex="0" role="button"><td>${tr`Week ${s.week}`}</td><td>${q.flag(places[w.place].flag)}${places[w.place].city}</td><td>${s.why[0]?because(s.why[0],namesOf(c,m),lang()):''}</td></tr>`}).join('')}</tbody></table>`:''
 const body=`<div class="duo athome${full?' full':''}"><section>${q.talk}${threadLine(q.stakes.thread)}<dl class="ridefor">${q.aims.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${full?wishes:''}${q.letters}</section>
 <section>${card}${q.stable}${full?'':wishes}<h4 class="chapter">${chapter.name[lang()]}</h4><p>${chapter.about[lang()]}${aim?' '+tr`The aim: ${aimText(aim,namesOf(c,m),lang())}.`:''}</p>${list}</section></div>`
 const weeks=stop&&!here?stop.week-y.week:0,go=here?btn('c-show'+here.id,tr`To ${places[here.place].city}`,'primary'):weeks>1?btn('c-pass',tr`On to ${places[show!.place].city}, week ${stop!.week}`,'primary'):btn('c-week',tr`On to week ${y.week+1}`,'primary')
 return {body,actions:go+(here||weeks>1?btn('c-week',tr`Stay at home this week`,'secondary'):'')+btn('c-all',tr`All shows this week`,'secondary'),ground:q.photo(show?.place??[...inWeekOf(c)][0]??'dublin')}
}
const inWeekOf=(c:K.Career)=>c.state!.past?[showOf(c.season,c.state!.past.show)?.place??'dublin']:[]

// Weeks that went by together leave one line: the thing worth a word.
export function passedText(c:K.Career,m:Memory,p:Passed):string{
 const f=p.gist,said=f&&line(c,m,f)
 return said?(p.weeks>1?tr`${counted(p.weeks,'week')} at home.`+' ':'')+said:''
}
function line(c:K.Career,m:Memory,f:Fact):string{
 const horse='h' in f&&f.h!==undefined?namesOf(c,m).horse(f.h):''
 switch(f.k){
  case 'theirs':return f.pos===1?tr`${people[f.who].name} won in ${places[f.place].city} with ${f.horse}.`:tr`${people[f.who].name} was placed ${ordinal(f.pos)} in ${places[f.place].city} with ${f.horse}.`
  case 'raised':return tr`${horse} is ready for ${K.metres(f.tall)}.`
  case 'trade':return f.what==='gone'?f.to?tr`${horse}, the horse you had looked at, now stands with ${people[f.to].name}.`:tr`${horse}, the horse you had looked at, has been sold.`:''
  case 'home':{const names=(f.rested??[]).map(namesOf(c,m).horse).filter(Boolean);return names.length?tr`${names.join(', ')} had the week in the field and is fresh again.`:''}
  case 'money':return f.what==='owing'?tr`The account is overdrawn.`:f.what==='even'?tr`The account is in the black again.`:''
  default:return ''
 }
}
const ordinal=(n:number)=>[tr`second`,tr`third`][n-2]??String(n)
