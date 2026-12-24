// The weeks between two shows, on one page: somebody who has something to say, one ride
// or one decision if there is one, the horses, and beside it the next show with its
// reason. What is only good to know stands one press further: every show of the week
// with the winners and the goals, what you ride for and what others want in the plan of
// the year, the bills with the horses.
import {language,tr,counted,say} from '../../content/text'
import {dates,levels,places,showOf,type Show} from '../../content/season-plan'
import {because,type Lang,type Names,type Why} from '../../content/season-shape'
import {classes} from '../contest'
import * as K from '../career'
import {inTime} from './onward'
import {due,type Passed,type Plan,type Stop} from './plan'
import type {Fact,Memory} from './facts'
import {planLine} from './last/page'
import {people} from '../../content/story/people'
import {money} from '../show'
import {btn} from '../ui'

const lang=():Lang=>language==='de'?'de':'en'
export const namesOf=(c:K.Career,m?:Memory):Names=>({horse:id=>c.state!.horses.find(h=>h.id===id)?.name??m?.horses[id]?.name??'',place:id=>places[id].city})
// Why a show stands in the plan, with what is true today. The plan was drawn up with
// good rounds in the head that nobody has ridden yet, so only the next show has numbers,
// and they are counted again here.
export function truly(c:K.Career,p:Plan,stop:Stop):Why[]{
 const y=c.state!,next=p.stops.find(q=>q.week>=y.week)===stop
 return stop.why.flatMap((w):Why[]=>{
  switch(w.k){
   case 'tour':case 'last':return [next?{...w,have:y.tours[w.tour][0]?.length??0}:{...w,later:1}]
   case 'licence':return K.licensed(y)?[]:[next?{...w,left:3-y.licence}:{...w,later:1}]
   case 'raise':{const h=y.horses.find(h=>h.id===w.h);return !h||h.grade>=w.tall?[]:[next&&w.tall===h.grade+5?{...w,left:Math.max(1,K.roundsFor(h.grade)-h.good)}:{...w,later:1}]}
   default:return [w]
  }
 })
}
// `about` is what the page says elsewhere already: each fact stands there once.
export const reasons=(c:K.Career,p:Plan|undefined,id:string,m?:Memory,about?:string)=>{const q=p?.stops.find(q=>q.show===id),last=planLine(c,id);return last?[last]:q?truly(c,p!,q).filter(w=>!about||aboutOf(w)!==about).map(w=>because(w,namesOf(c,m),lang())):[]}
const aboutOf=(w:Why)=>w.k==='raise'?'height'+w.h:w.k==='licence'?'licence':w.k==='tour'||w.k==='last'||w.k==='hope'?w.tour:''
export const level=(s:Show)=>s.level?tr`${levels[s.level]} show`:tr`National show`

// `session` is the one ride of the week, `numbers` what this season is about. Each is
// empty as long as there is nothing.
export type Parts={talk:string,session:string,strip?:string,numbers:string,about?:string,stable:string,prints?:string,letters:(shown?:string)=>string,photo:(place:string)=>string,flag:(team:string)=>string}
export function weekPage(c:K.Career,m:Memory,p:Plan,q:Parts):{body:string,actions:string,ground:string}{
 const y=c.state!,d=due(c,p),here=d?.show,stop=here?p.stops.find(s=>s.week===y.week):p.stops.find(s=>s.week>y.week&&inTime(c,s))
 const show=here??(stop&&showOf(c.season,stop.show))
 const tired=[...y.horses].sort((a,b)=>a.fresh-b.fresh)[0]
 // Why the show of the plan has to do without you, or you without it.
 const off=d&&d.why?{tired:tr`${tired.name} is at ${Math.round(tired.fresh)}% freshness and needs this week off.`,money:tr`There is not enough money to go this week.`,shut:tr`You cannot enter the planned show yet. This one is open to you.`,horse:tr`None of your horses is ready for the planned show.`}[d.why]:''
 const big=show&&[...classes(show)].filter(k=>!K.classOpen(c,show,k)).sort((a,b)=>b.tall-a.tall||b.purse-a.purse)[0],away=show?show.week-y.week:0
 const way=show?K.trip(c,show,Math.max(1,d?.h.length??1)).cost:0,why=show?reasons(c,p,show.id,m,q.about)[0]:''
 const card=show?`<button class="nextshow" data-act="c-show${show.id}"><img alt="" src="./venues/${q.photo(show.place)}.webp"><span class="name"><b>${places[show.place].city}</b><small>${q.flag(places[show.place].flag)}${y.invites.some(i=>i.show===show.id)?tr`${say(level(show))}, invited`:say(level(show))}</small></span><span class="when"><b>${away?tr`In ${counted(away,'week')}`:tr`This week`}</b>${q.strip?'':`<small>${dates(show.week)}</small>`}</span></button>
 ${off?`<p>${off}</p>`:''}${why?`<p class="says">${why}</p>`:''}${big?`<p class="muted">${tr`Up to ${K.metres(big.tall)}, ${money(big.purse)} in prizes.`}${way?` ${tr`Getting there ${money(way)}.`}`:''}</p>`:''}`:`<p>${off||tr`No further show is planned this season.`}</p>`
 const body=`${q.prints??''}${q.strip??''}<div class="duo athome"><section>${q.talk}${q.session}${q.letters(show?.id)}${q.stable}</section><section>${card}${q.numbers}</section></div>`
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
