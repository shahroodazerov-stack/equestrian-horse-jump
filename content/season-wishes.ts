// What the owner, the federation and a firm want this season: the words. Each wish
// is one line that somebody could say on the telephone. The rules are in
// web/career/wishes.ts, and every number in a sentence comes from there.
import {count,tongue,up,type Lang} from './season-weekend'

type Say=Record<Lang,string>
// George named his horses after the rivers near him.
export const rivers=['Deben','Alde','Orwell','Stour','Gipping','Lark']
// Who asks. The owner is Philippa, whose horse stands in your yard.
export const askers=['federation','owner','sponsor'] as const
export type Asker=typeof askers[number]
// `clear` a clear first round at one show, `team` a start for the country, `place` one
// horse at one show, `few` one horse at few shows, `top` among the first five at one
// show, `many` one horse at many shows.
export const asks=['clear','team','place','few','top','many'] as const
export type Ask=typeof asks[number]
export const askerName:Record<'federation'|'owner',Say>={federation:{en:'The federation',de:'Der Verband'},owner:{en:'Philippa Adeyemi',de:'Philippa Adeyemi'}}
export type Words={horse?:string,city?:string,week?:number,n?:number,least?:number,firm?:string,sum?:number}
// Places whose German name is another one.
const german:Record<string,string>={Athens:'Athen',Rome:'Rom',Geneva:'Genf','Mexico City':'Mexiko-Stadt',Tokyo:'Tokio'}
export const cityName=(s:string,l:Lang)=>l==='de'?german[s]??s:s
const euros=(n:number,l:Lang)=>l==='de'?Math.round(n).toLocaleString('de-DE')+'\u00a0€':'€'+Math.round(n).toLocaleString('en-GB').replace(/,/g,'\u00a0')

export function askText(k:Ask,w:Words,l:Lang=tongue()):string{
 const de=l==='de',n=count(w.n??0,l)
 switch(k){
  case 'clear':return de?`Eine fehlerfreie Runde in ${w.city}, Woche ${w.week}. Dort sitzen die Trainer vom Kader.`:`A clear round in ${w.city}, week ${w.week}. The selectors will be sitting there.`
  case 'team':return de?`Dich in der Mannschaft in ${w.city}, Woche ${w.week}.`:`You in the team in ${w.city}, week ${w.week}.`
  case 'place':return de?`${w.horse} in ${w.city}, Woche ${w.week}. George war jedes Jahr dort und ist nie gestartet.`:`${w.horse} in ${w.city}, week ${w.week}. George went there every year and never started.`
  case 'few':return de?`${w.horse} auf höchstens ${n} Turnieren in diesem Jahr. So steht es da, mit Georges Bleistift.`:`${w.horse} at ${n} shows this year at the most. It says so in George’s pencil.`
  case 'top':return de?`Einen Platz unter den ersten fünf in ${w.city}, Woche ${w.week}. Da haben sie einen Stand.`:`A place in the first five in ${w.city}, week ${w.week}. They have a stand there.`
  case 'many':return de?`${w.horse} auf ${n} Turnieren in diesem Jahr. Die Decken sind schon bestickt.`:`${w.horse} at ${n} shows this year. The rugs are embroidered already.`
 }
}
// Where it is. Short, because it stands in a column.
export type State='open'|'done'|'missed'|'void'
export const standText={
 done:{en:'Done',de:'Erfüllt'},missed:{en:'Missed',de:'Verpasst'},void:{en:'Called off',de:'Abgesagt'},
 in:(n:number,l:Lang=tongue())=>n<1?l==='de'?'diese Woche':'this week':l==='de'?n===1?'nächste Woche':`in ${count(n,l)} Wochen`:n===1?'next week':`in ${count(n,l)} weeks`,
 of:(at:number,n:number,l:Lang=tongue())=>l==='de'?`${at} von ${n}`:`${at} of ${n}`}
// What it brings, and what it costs to leave it.
export function rewardText(who:Asker,w:Words&{next?:boolean},l:Lang=tongue()):string{
 const de=l==='de',s=euros(w.sum??0,l)
 switch(who){
  case 'federation':return de?`${s} und ein Platz im Kader: Bis Ende nächster Saison zahlt der Verband ein Viertel jeder Fahrt ins Ausland.`:`${s} and a place in the squad: until the end of next season the federation pays a quarter of every journey abroad.`
  case 'sponsor':return de?`${s} auf einmal und ein Jahr länger.`:`${s} at once and another year.`
  case 'owner':return de?`Die Hälfte der Preisgelder von ${w.horse} statt einem Drittel${w.next?', und ein zweites Pferd aus Georges Stall':''}.`:`Half of what ${w.horse} wins instead of a third${w.next?', and a second horse out of George’s stable':''}.`
 }
}
export function riskText(who:Asker,w:Words&{alone?:boolean},l:Lang=tongue()):string{
 const de=l==='de'
 switch(who){
  case 'federation':return de?'Sonst fährt jemand anders im Kader mit.':'Otherwise somebody else gets the seat in the squad.'
  case 'sponsor':return de?'Sonst endet der Vertrag in derselben Woche.':'Otherwise the contract ends in the same week.'
  case 'owner':return w.alone?de?`Sonst bleibt dir von ${w.horse} nur ein Viertel.`:`Otherwise a quarter of what ${w.horse} wins is all you keep.`:de?`Sonst fährt ${w.horse} zurück nach Suffolk.`:`Otherwise ${w.horse} goes back to Suffolk.`
 }
}
// Said once, in the week after. Nobody here explains how you should feel.
export function newsText(who:Asker,state:Exclude<State,'open'>,w:Words&{alone?:boolean,next?:string},l:Lang=tongue()):string{
 const de=l==='de',h=w.horse??'',firm=w.firm??''
 if(state==='void')return de?`${who==='federation'?'Der Verband':who==='owner'?'Philippa':firm} fragt in diesem Jahr nicht mehr. Dafür kann keiner etwas.`:`${who==='federation'?'The federation':who==='owner'?'Philippa':firm} will not ask again this year. It was nobody’s fault.`
 const ok=state==='done'
 switch(who){
  case 'federation':return ok?de?'Der Verband hat angerufen. Du bist im Kader, und ab jetzt zahlen sie ins Ausland den Diesel mit.':'The federation has called. You are in the squad, and from now on they share the diesel abroad.':de?'Im Kader steht ein anderer Name. Der Verband wünscht eine gute Saison.':'There is another name in the squad. The federation wishes you a good season.'
  case 'sponsor':return ok?de?`${firm} unterschreibt für ein weiteres Jahr und schickt einen Kuchen in den Stall.`:`${firm} have signed for another year and sent a cake to the yard.`:de?`${up(firm)} hat gekündigt. Der Brief war höflich, und die Decken hätten sie gern zurück.`:`${firm} have ended the contract. It was a polite letter, and they would like the rugs back.`
  case 'owner':return ok?(de?`Philippa hat den Vertrag für ${h} neu geschrieben. Ab jetzt teilt ihr.`:`Philippa has written the contract for ${h} again. From now on you share.`)+(w.next?de?` Mit dem Brief kam ${w.next}.`:` ${w.next} came with the letter.`:''):w.alone?de?`Philippa lässt ${h} bei dir. Den Vertrag hat sie geändert: Von den Preisgeldern bleibt dir ein Viertel.`:`Philippa leaves ${h} with you. She has changed the contract: a quarter of the prizes is yours now.`:de?`Am Donnerstag kam der Lastwagen aus Suffolk. Die Box von ${h} ist leer.`:`On Thursday the lorry came from Suffolk. The box of ${h} is empty.`
 }
}
