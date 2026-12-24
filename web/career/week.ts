// The weeks between two shows, on one page: somebody who has something to say, one ride
// or one decision if there is one, the horses, and beside it the next show with its
// reason. What is only good to know stands one press further: every show of the week
// with the winners and the goals, what you ride for and what others want in the plan of
// the year, the bills with the horses.
import {language,tr,counted,say} from '../../content/text'
import {dates,levels,places,showOf,type Show} from '../../content/season-plan'
import {because,type Lang,type Names} from '../../content/season-shape'
import {classes} from '../contest'
import * as K from '../career'
import {inTime} from './onward'
import {due,type Passed,type Plan} from './plan'
import type {Fact,Memory} from './facts'
import {people} from '../../content/story/people'
import {money} from '../show'
import {btn} from '../ui'

const lang=():Lang=>language==='de'?'de':'en'
export const namesOf=(c:K.Career,m?:Memory):Names=>({horse:id=>c.state!.horses.find(h=>h.id===id)?.name??m?.horses[id]?.name??'',place:id=>places[id].city})
export const reasons=(c:K.Career,p:Plan|undefined,id:string,m?:Memory)=>(p?.stops.find(q=>q.show===id)?.why??[]).map(w=>because(w,namesOf(c,m),lang()))
export const level=(s:Show)=>s.level?tr`${levels[s.level]} show`:tr`National show`

// `odd` is what nobody saw coming, `session` the one ride of the week, `numbers` what
// this season is about. Each is empty as long as there is nothing.
export type Parts={talk:string,odd:string,session:string,numbers:string,stable:string,letters:string,photo:(place:string)=>string,flag:(team:string)=>string}
export function weekPage(c:K.Career,m:Memory,p:Plan,q:Parts):{body:string,actions:string,ground:string}{
 const y=c.state!,d=due(c,p),here=d?.show,stop=here?p.stops.find(s=>s.week===y.week):p.stops.find(s=>s.week>y.week&&inTime(c,s))
 const show=here??(stop&&showOf(c.season,stop.show))
 const tired=[...y.horses].sort((a,b)=>a.fresh-b.fresh)[0]
 // Why the show of the plan has to do without you, or you without it.
 const off=d&&d.why?{tired:tr`${tired.name} is at ${Math.round(tired.fresh)} per cent. This week belongs to the field.`,money:tr`The account does not reach that far this week.`,shut:tr`The planned show does not take you yet. This one does.`,horse:tr`None of the horses is ready for that show yet.`}[d.why]:''
 const big=show&&[...classes(show)].filter(k=>!K.classOpen(c,show,k)).sort((a,b)=>b.tall-a.tall||b.purse-a.purse)[0],away=show?show.week-y.week:0
 const way=show?K.trip(c,show,Math.max(1,d?.h.length??1)).cost:0,why=show?reasons(c,p,show.id,m)[0]:''
 const card=show?`<button class="nextshow" data-act="c-show${show.id}"><img alt="" src="./venues/${q.photo(show.place)}.webp"><span class="name"><b>${places[show.place].city}</b><small>${q.flag(places[show.place].flag)}${say(level(show))}</small></span><span class="when"><b>${away?tr`In ${counted(away,'week')}`:tr`This week`}</b><small>${dates(show.week)}</small></span></button>
 ${off?`<p>${off}</p>`:''}${why?`<p class="says">${why}</p>`:''}${big?`<p class="muted">${tr`Up to ${K.metres(big.tall)}, ${money(big.purse)} in prizes.`}${way?` ${tr`Journey ${money(way)}.`}`:''}</p>`:''}`:`<p>${off||tr`Nothing more is planned this season.`}</p>`
 const body=`<div class="duo athome"><section>${q.talk}${q.odd}${q.session}${q.letters}${q.stable}</section><section>${card}${q.numbers}</section></div>`
 // One press to the ring: the weeks at home go by, the horses of the plan are loaded
 // and the way is paid. The picture of the show leads to its page, for whoever wants
 // to take another horse along or see the list first.
 const go=here?btn('c-go',tr`To ${places[here.place].city}`,'primary'):stop&&show?btn('c-go',tr`To ${places[show.place].city}, week ${stop.week}`,'primary'):btn('c-week',tr`On to week ${y.week+1}`,'primary')
 return {body,actions:go+(here||away>1?btn('c-week',tr`One week at home`,'secondary'):'')+btn('c-all',tr`All shows this week`,'link'),ground:q.photo(show?.place??[...inWeekOf(c)][0]??'dublin')}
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
