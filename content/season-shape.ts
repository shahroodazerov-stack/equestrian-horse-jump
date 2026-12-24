// The shape of a year: five chapters, what each is for, and the words for why
// a show stands in the plan. The rules are in web/career/plan.ts.
import type {Tour} from './season-plan'

export type Lang='en'|'de'
type Say=Record<Lang,string>
export const chapterIds=['winter','spring','summer','autumn','final'] as const
export type ChapterId=typeof chapterIds[number]
// Weeks of content/season-plan.ts. `shows` is how many the plan looks for.
export type Chapter={id:ChapterId,from:number,to:number,shows:[number,number],name:Say,about:Say}
export const chapters:readonly Chapter[]=[
 {id:'winter',from:3,to:12,shows:[2,3],name:{en:'Winter',de:'Winter'},about:{en:'Indoor halls, and sand in the south. Small classes.',de:'Hallen, und Sand im Süden. Kleine Prüfungen.'}},
 {id:'spring',from:13,to:21,shows:[2,3],name:{en:'Spring',de:'Frühjahr'},about:{en:'The first shows on grass.',de:'Die ersten Turniere auf Gras.'}},
 {id:'summer',from:22,to:34,shows:[3,4],name:{en:'Summer',de:'Sommer'},about:{en:'The big outdoor shows. The journeys are long, so plan weeks at home.',de:'Die großen Turniere im Freien. Die Wege sind weit, also Wochen zu Hause einplanen.'}},
 {id:'autumn',from:35,to:44,shows:[2,3],name:{en:'Autumn',de:'Herbst'},about:{en:'The last shows that count for the finals.',de:'Die letzten Turniere, die für die Finale zählen.'}},
 {id:'final',from:45,to:49,shows:[1,1],name:{en:'The final',de:'Das Finale'},about:{en:'One show, the biggest you can enter.',de:'Ein Turnier, das größte, für das du nennen kannst.'}}]
export const chapterAt=(week:number)=>chapters.find(q=>week>=q.from&&week<=q.to)??chapters[0]

// Why a show stands in the plan. Every number in it was counted, not made up.
// `later` is a show behind the next one: what will be missing by then nobody knows.
export type Why=
 {k:'final'|'last'|'tour'|'hope',tour:Tour,have:number,need:number,later?:1}|{k:'team',country:string}|{k:'vow',to:string}|{k:'wish',who:'federation'|'owner'|'sponsor',firm?:string,h?:number}|{k:'dream'}
 |{k:'again',h:number,tall:number,at:string}|{k:'water',tall:number,then:string,high:number}
 |{k:'raise',h:number,tall:number,left:number,later?:1}|{k:'licence',left:number,later?:1}|{k:'door',level:number}
 |{k:'surface',h:number,sand:boolean,clear:number,of:number,clear2:number,of2:number}
 |{k:'back',pos:number}|{k:'near',km:number}|{k:'indoor'}|{k:'purse',fee:number}|{k:'big',level:number}|{k:'country'}|{k:'points',n:number}
// One aim for each chapter. The words of the career's own goals stay what they are.
export type Aim={chapter:ChapterId}&({k:'raise',h:number,tall:number}|{k:'licence'}|{k:'door',level:number}|{k:'rank',n:number}|{k:'qualify',tour:Tour}|{k:'clear',place:string}|{k:'top',level:number}|{k:'water',h:number}|{k:'rest',h:number,before:string}|{k:'final',tour:Tour})
export type Names={horse:(id:number)=>string,place:(id:string)=>string}
const high=(cm:number,l:Lang)=>(cm/100).toFixed(2).replace('.',l==='de'?',':'.')+'\u00a0m',tours:Record<Tour,string>={bronze:'Bronze Tour',silver:'Silver Tour',gold:'Gold Tour'}
const count=(n:number,l:Lang)=>(l==='de'?['kein','ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf']:['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'])[n]??String(n)
const up=(s:string)=>s[0].toUpperCase()+s.slice(1),nth=(n:number)=>['','first','second','third'][n]??n+'th',some=(n:number)=>n===1?'eins':count(n,'de')
export function because(w:Why,q:Names,l:Lang):string{
 const de=l==='de'
 switch(w.k){
  case 'final':return de?`Das Finale der ${tours[w.tour]}. Du bist dabei.`:`The final of the ${tours[w.tour]}. You are in it.`
  case 'last':if(w.later)return de?`Der letzte Große Preis vor dem Finale der ${tours[w.tour]}, den du erreichst.`:`The last Grand Prix in reach before the final of the ${tours[w.tour]}.`
   return de?`Der letzte Große Preis vor dem Finale der ${tours[w.tour]}, den du erreichst. Bisher hast du ${some(w.have)} von ${count(w.need,l)} Ergebnissen.`:`The last Grand Prix in reach before the final of the ${tours[w.tour]}. So far you have ${count(w.have,l)} of ${count(w.need,l)} results.`
  case 'hope':return de?`Hier ist das Finale der ${tours[w.tour]}. Die ersten ${w.need} reiten es.`:`The final of the ${tours[w.tour]} is here. The first ${w.need} ride it.`
  case 'tour':if(w.later)return de?`Zählt für die ${tours[w.tour]}.`:`Counts for the ${tours[w.tour]}.`
   if(!w.have)return de?`Zählt für die ${tours[w.tour]}. Die besten ${count(w.need,l)} Ergebnisse kommen in die Wertung.`:`Counts for the ${tours[w.tour]}. The best ${count(w.need,l)} results are added up.`
   return de?`Zählt für die ${tours[w.tour]}. Bisher hast du ${some(w.have)} von ${count(w.need,l)} Ergebnissen.`:`Counts for the ${tours[w.tour]}. You have ${count(w.have,l)} of ${count(w.need,l)} results.`
  case 'team':return de?`Du reitest für die Mannschaft.`:`You ride for ${w.country}.`
  case 'vow':return de?`${up(w.to)} hast du das versprochen.`:`You promised this one to ${up(w.to)}.`
  case 'wish':return w.who==='federation'?de?'Darum hat der Verband gebeten.':'The federation has asked for this one.':w.who==='owner'?de?'Darum hat Philippa gebeten.':'Philippa has asked for this one.':de?`Darum hat ${w.firm} gebeten. Sie bringen Gäste mit.`:`${w.firm} asked for this one. They bring guests.`
  case 'dream':return de?'Eine kleine Prüfung in Aachen.':'A small class in Aachen.'
  case 'again':return de?`Wassergraben in der Prüfung über ${high(w.tall,l)}. In ${q.place(w.at)} blieb ${q.horse(w.h)} davor stehen.`:`Open water in the ${high(w.tall,l)} class. ${q.horse(w.h)} stopped at it in ${q.place(w.at)}.`
  case 'water':return de?`Wassergraben bei ${high(w.tall,l)}. In ${q.place(w.then)} kommt er bei ${high(w.high,l)}.`:`Open water in a ${high(w.tall,l)} class. In ${q.place(w.then)} it comes at ${high(w.high,l)}.`
  case 'raise':if(w.later)return de?`Gute Runden bringen ${q.horse(w.h)} hier auf ${high(w.tall,l)}.`:`Good rounds here bring ${q.horse(w.h)} to ${high(w.tall,l)}.`
   return de?`Noch ${count(w.left,l)} gute ${w.left===1?'Runde':'Runden'}, dann ist ${q.horse(w.h)} so weit für ${high(w.tall,l)}.`:`${up(count(w.left,l))} good ${w.left===1?'round':'rounds'} and ${q.horse(w.h)} is ready for ${high(w.tall,l)}.`
  case 'licence':if(w.later)return de?'1,30\u00a0m am Sonntag, zählt für die Lizenz.':'1.30\u00a0m on Sunday, counts for the licence.'
   return de?`1,30\u00a0m am Sonntag. Für die Lizenz ${w.left===1?'fehlt noch eine gute Runde':'fehlen noch '+count(w.left,l)+' gute Runden'}.`:`1.30\u00a0m on Sunday. ${up(count(w.left,l))} good ${w.left===1?'round is':'rounds are'} missing for the licence.`
  case 'door':return de?`Dein erstes Turnier mit ${count(w.level,l)==='ein'?'einem Stern':count(w.level,l)+' Sternen'}.`:`Your first ${w.level}* show.`
  case 'surface':return de?`${w.sand?'Sand':'Gras'}. Darauf war ${q.horse(w.h)} in ${w.clear} von ${w.of} Prüfungen null, auf ${w.sand?'Gras':'Sand'} in ${w.clear2} von ${w.of2}.`:`${w.sand?'Sand':'Grass'}. ${q.horse(w.h)} was clear in ${w.clear} of ${w.of} classes on it, on ${w.sand?'grass':'sand'} in ${w.clear2} of ${w.of2}.`
  case 'back':return w.pos===1?de?'Hier hast du schon einmal gewonnen.':'You have won here before.':de?`Hier warst du schon einmal auf Platz ${count(w.pos,l)}.`:`You have been ${nth(w.pos)} here before.`
  case 'near':if(w.km<30)return de?'Zu Hause, ohne Fahrt.':'At home, no journey.';return de?`Nur ${w.km} Kilometer weit.`:`Only ${w.km} km away.`
  case 'indoor':return de?'Halle. Kurze Linien und enge Wendungen.':'Indoors, with short lines and tight turns.'
  case 'purse':return de?`${w.fee}\u00a0€ Nenngeld für alles, und zwölf Plätze verdienen.`:`€${w.fee} to enter everything, and twelve places are paid.`
  case 'big':return de?`Das größte Turnier, für das du in diesen Wochen nennen kannst.`:`The biggest show you can enter in these weeks.`
  case 'country':return de?'Gelände, einmal im Jahr.':'Cross-country, once a year.'
  case 'points':return de?`${w.n} Punkte für die Rangliste am Sonntag, wenn es ganz gut geht.`:`${w.n} ranking points on Sunday for the winner.`
 }
}
export function aimText(a:Aim,q:Names,l:Lang):string{
 const de=l==='de'
 switch(a.k){
  case 'raise':return de?`${q.horse(a.h)} bereit für ${high(a.tall,l)}`:`${q.horse(a.h)} ready for ${high(a.tall,l)}`
  case 'licence':return de?'Drei gute Runden über 1,30\u00a0m für die Lizenz':'Three good rounds at 1.30\u00a0m for the licence'
  case 'door':return de?`Das erste Turnier mit ${a.level===1?'einem Stern':count(a.level,l)+' Sternen'}`:`The first ${a.level}* show`
  case 'rank':return de?`Unter die ersten ${a.n} der Weltrangliste`:`Among the first ${a.n} of the world ranking`
  case 'qualify':return de?`Unter die Startplätze für das Finale der ${tours[a.tour]}`:`A place in the final of the ${tours[a.tour]}`
  case 'clear':return de?`Null in ${q.place(a.place)}`:`Clear in ${q.place(a.place)}`
  case 'top':return de?`Unter die ersten fünf in einem Großen Preis mit ${a.level?count(a.level,l)+' Sternen':'nationalem Feld'}`.replace('ein Sternen','einem Stern'):`Among the first five of a ${a.level?a.level+'*':'national'} Grand Prix`
  case 'water':return de?`Mit ${q.horse(a.h)} ohne Halt über den Wassergraben`:`Over the open water with ${q.horse(a.h)} without a stop`
  case 'rest':return de?`${q.horse(a.h)} ausgeruht nach ${q.place(a.before)} bringen`:`Bring ${q.horse(a.h)} to ${q.place(a.before)} rested`
  case 'final':return de?`Im Finale der ${tours[a.tour]} in die zweite Runde`:`The second round in the final of the ${tours[a.tour]}`
 }
}
