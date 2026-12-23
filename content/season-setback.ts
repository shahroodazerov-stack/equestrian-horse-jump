// What went wrong, and what is left to do: a fall, weeks without a horse, one
// that never jumps again. The rules are in web/career/harm.ts and setback.ts. No
// sentence here consoles anybody. Each says what is, and when it is over.
import {count,high,tongue,up,type Lang} from './season-weekend'
import type {Flaw} from './season-market'

type Say=Record<Lang,string>
// `rest` is not an injury: the vet has done something, and now it needs time.
export const hurts=['knock','strain','tendon','rest'] as const
export type Hurt=typeof hurts[number]
export const bones=['head','rib','wrist','collarbone'] as const
export type Bone=typeof bones[number]
export const hurtName:Record<Hurt,Say>={knock:{en:'a knock on the leg',de:'eine Prellung am Bein'},strain:{en:'a strain',de:'eine Zerrung'},tendon:{en:'an injured tendon',de:'einen Sehnenschaden'},rest:{en:'a treatment behind it',de:'eine Behandlung hinter sich'}}
export const boneName:Record<Bone,Say>={head:{en:'a concussion',de:'eine Gehirnerschütterung'},rib:{en:'two ribs',de:'zwei Rippen'},wrist:{en:'the wrist',de:'das Handgelenk'},collarbone:{en:'the collarbone',de:'das Schlüsselbein'}}
const weeks=(n:number,l:Lang)=>l==='de'?n===1?'eine Woche':count(n,l)+' Wochen':n===1?'one week':count(n,l)+' weeks'
// --- What happened -------------------------------------------------------------
export const happened={
 hurt:(horse:string,k:Hurt,n:number,l:Lang=tongue())=>l==='de'?`${horse} hat ${hurtName[k].de}. ${up(weeks(n,l))} ohne Sprung.`:`${horse} has ${hurtName[k].en}. ${up(weeks(n,l))} without a jump.`,
 off:(k:Bone,n:number,l:Lang=tongue())=>l==='de'?`Im Krankenhaus sagen sie: ${boneName[k].de}. ${up(weeks(n,l))} ohne Sattel.`:`At the hospital they say: ${boneName[k].en}. ${up(weeks(n,l))} without a saddle.`,
 fell:(horse:string,l:Lang=tongue())=>l==='de'?`Der Arzt findet nichts. ${horse} steht und weiß auch nicht, was das war. Heute startest du nicht mehr.`:`The doctor finds nothing. ${horse} stands there and doesn’t know what that was either. No more starts today.`,
 over:(horse:string,l:Lang=tongue())=>l==='de'?`Der Tierarzt sagt es im Stall und nicht am Telefon: ${horse} wird nicht mehr springen. Schmerzen hat es keine.`:`The vet says it in the stable and not on the telephone: ${horse} will not jump again. It is in no pain.`,
 shaken:(horse:string,l:Lang=tongue())=>l==='de'?`Seit dem Sturz sieht ${horse} zweimal hin.`:`Since the fall ${horse} looks twice.`}
// --- What is left to do ----------------------------------------------------------
export type StepKind='wait'|'other'|'smaller'|'loan'|'market'|'ground'|'treat'|'work'|'live'|'sell'|'school'
export const stepName:Record<StepKind,Say>={
 wait:{en:'Wait',de:'Warten'},other:{en:'Another horse',de:'Ein anderes Pferd'},smaller:{en:'One class lower',de:'Eine Klasse tiefer'},loan:{en:'A horse on loan',de:'Ein geliehenes Pferd'},market:{en:'Look for one',de:'Eins suchen'},
 ground:{en:'Teach from the ground',de:'Vom Boden aus unterrichten'},treat:{en:'Have it treated',de:'Behandeln lassen'},work:{en:'Work',de:'Arbeit'},live:{en:'Ride what it can do',de:'Reiten, was es kann'},sell:{en:'Sell',de:'Verkaufen'},school:{en:'It stays and teaches',de:'Es bleibt und unterrichtet'}}
const sum=(n:number,l:Lang)=>l==='de'?Math.round(n).toLocaleString('de-DE')+'\u00a0€':'€'+Math.round(n).toLocaleString('en-GB').replace(/,/g,'\u00a0')
export type Words={horse?:string,week?:number,city?:string,n?:number,tall?:number,flaw?:Flaw}
export function stepText(k:StepKind,w:Words,l:Lang=tongue()):string{
 const de=l==='de',h=w.horse??'',s=sum(w.n??0,l),to=w.city?de?` Das erste Turnier danach ist ${w.city}.`:` The first show after that is ${w.city}.`:''
 switch(k){
  case 'wait':return (de?`${h} ist in Woche ${w.week} wieder dabei.`:`${h} is back in week ${w.week}.`)+to
  case 'ground':return (de?`In Woche ${w.week} sitzt du wieder im Sattel. Bis dahin unterrichtest du zu Fuß, und Hanneke reitet deine Pferde.`:`You are back in the saddle in week ${w.week}. Until then you teach on foot, and Hanneke rides your horses.`)+to
  case 'other':return de?`${h} ist frisch und geht bis ${high(w.tall!,l)}.`:`${h} is fresh and goes up to ${high(w.tall!,l)}.`
  case 'smaller':return de?`Eine Runde ohne Sturz, mit höchstens einem Abwurf, und ${h} hat es vergessen. In ${high(w.tall!,l)} ist das leichter als da, wo es passiert ist.`:`One finished round with a rail at most, and ${h} has forgotten it. That is easier at ${high(w.tall!,l)} than where it happened.`
  case 'loan':return de?`Valentin sucht jemanden, der ${h||'sein Pferd'} zeigt, bis eins von deinen wieder gehen kann. Er zahlt den Stall und behält zwei Drittel vom Preisgeld.`:`Valentin needs somebody to show ${h||'a horse of his'} until one of yours can start again. He pays for the box and keeps two thirds of the prizes.`
  case 'market':return de?`Das günstigste, das heute zu haben ist, kostet ${s}.`:`The cheapest one for sale today is ${s}.`
  case 'treat':return w.flaw==='wind'?de?`Eine Operation am Kehlkopf, ${s} und sechs Wochen Pause. Bei drei von vier Pferden hilft sie.`:`An operation on the larynx, ${s} and six weeks off. It helps three horses in four.`:de?`Spritzen, andere Eisen und vier Wochen Ruhe, ${s}. Weg ist es danach nicht, aber leiser.`:`Injections, other shoes and four weeks of rest, ${s}. It will not be gone, only quieter.`
  case 'work':return w.flaw==='hot'?de?`Mit jeder beendeten Runde wird ${h} ruhiger. Nach fünfzehn ist das meiste davon weg.`:`${h} gets quieter with every round it finishes. After fifteen most of it is gone.`:de?`Mit jeder beendeten Runde auf fremdem Platz traut sich ${h} mehr. Nach fünfzehn ist das meiste davon weg.`:`${h} dares more with every round it finishes away from home. After fifteen most of it is gone.`
  case 'live':return w.flaw==='legs'?de?'Auf Sand und in der Halle hält es. Gras und harter Boden kosten Wochen.':'On sand and indoors it holds. Grass and hard ground cost weeks.':w.flaw==='old'?de?`${h} hat zwei Jahre weniger vor sich und kann genauso viel wie gestern.`:`${h} has two years less ahead and can do as much as yesterday.`:de?`${h} bleibt bei ${high(w.tall!,l)} und kennt dort jeden Sprung.`:`${h} stays at ${high(w.tall!,l)} and knows every fence there.`
  case 'sell':return de?`${s}, und der Käufer weiß Bescheid.`:`${s}, and the buyer knows.`
  case 'school':return de?`${h} trägt ab jetzt donnerstags Kinder. Das bringt ${s} in der Woche, das Heu schon abgezogen.`:`From now on ${h} carries children on Thursdays. That brings ${s} a week, with the hay already paid.`
 }
}
export const treated=(k:'wind'|'legs',helps:boolean,horse:string,l:Lang=tongue())=>l==='de'?k==='legs'?`Vier Wochen Ruhe. Danach sieht der Tierarzt sich ${horse} noch einmal an.`:helps?'Die Operation ist vorbei. Beim Einatmen ist nichts mehr zu hören.':'Die Operation ist vorbei. Das Geräusch ist noch da.':k==='legs'?`Four weeks of rest. Then the vet looks at ${horse} once more.`:helps?'The operation is over. When it breathes in there is nothing to hear.':'The operation is over. The noise is still there.'
// Why a class or a show is closed today.
export const closed={
 today:(l:Lang=tongue())=>l==='de'?'Du bist heute gestürzt. Der Arzt lässt dich morgen wieder starten.':'You had a fall today. The doctor lets you start again tomorrow.',
 rider:(week:number,l:Lang=tongue())=>l==='de'?`Du sitzt in Woche ${week} wieder im Sattel.`:`You are back in the saddle in week ${week}.`,
 horse:(horse:string,week:number,l:Lang=tongue())=>l==='de'?`${horse} fällt bis Woche ${week} aus.`:`${horse} is out until week ${week}.`}
