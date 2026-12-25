// The weeks between two shows: which show is next, what the way there costs, what it is
// good for, and in one line what happened while you were at home. Nothing here is drawn,
// the page is made in web/career-pages.ts.
import {language,tr,counted,say} from '../../content/text'
import {dates,levels,places,showOf,type Show} from '../../content/season-plan'
import {because,type Lang,type Names,type Why} from '../../content/season-shape'
import {classes,type Class} from '../contest'
import * as K from '../career'
import {inTime} from './onward'
import {due,type Passed,type Plan,type Stop} from './plan'
import type {Fact,Memory} from './facts'
import {planLine} from './last/page'
import {people} from '../../content/story/people'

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

// Where the lorry goes next, for the page of the week: the show, how long until then, who
// goes, what the way costs, the highest class that is open there, and in one line why.
export type Ahead={show?:Show,
 // The lorry can leave this week. Else the show is so many weeks away.
 here:boolean,away:number,horses:number[],cost:number,big?:Class,
 // Why the show of the plan has to do without you, or you without it.
 off:string,why:string}
// `about` is what the page says elsewhere already.
export function ahead(c:K.Career,m:Memory,p:Plan,about?:string):Ahead{
 const y=c.state!,d=due(c,p),here=d?.show,stop=here?p.stops.find(s=>s.week===y.week):p.stops.find(s=>s.week>y.week&&inTime(c,s))
 const show=here??(stop&&showOf(c.season,stop.show)),horses=here?d.h:(stop?.h??[]).filter(id=>y.horses.some(h=>h.id===id))
 const tired=[...y.horses].sort((a,b)=>a.fresh-b.fresh)[0]
 const off=d&&d.why?{tired:tr`${tired.name} is at ${Math.round(tired.fresh)}% freshness and needs this week off.`,money:tr`There is not enough money to go this week.`,shut:tr`You cannot enter the planned show yet. This one is open to you.`,horse:tr`None of your horses is ready for the planned show.`}[d.why]:''
 const big=show&&[...classes(show)].filter(k=>!K.classOpen(c,show,k)&&y.horses.some(h=>K.fits(h,k))).sort((a,b)=>b.tall-a.tall||b.purse-a.purse)[0]
 return {show,here:!!here,away:show?show.week-y.week:0,horses,cost:show?K.trip(c,show,Math.max(1,horses.length)).cost:0,big,off,why:show?reasons(c,p,show.id,m,about)[0]??'':''}
}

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
