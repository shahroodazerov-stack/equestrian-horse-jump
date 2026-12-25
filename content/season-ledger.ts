// The account of a career in words: the name of each line, what somebody without
// money can do, and the one sentence for a career that began with other prices.
import {tongue,type Lang} from './season-weekend'

type Say=Record<Lang,string>
// In the order of an account: what came in, then what went out. `keep` is the one
// sum for the yard that older years were booked with.
export const lines=['prize','lessons','rides','sponsors','federation','half','wages','feed','farrier','vet','lease','cover','upkeep','keep','tax','travel','stable','fees','horses','works'] as const
export type Line=typeof lines[number]
export const lineName:Record<Line|'tack',Say>={
 prize:{en:'Prize money',de:'Preisgeld'},lessons:{en:'Lessons',de:'Reitstunden'},rides:{en:'Other people’s horses',de:'Fremde Pferde'},sponsors:{en:'Supporters',de:'Förderer'},federation:{en:'Federation',de:'Verband'},half:{en:'Half a horse',de:'Halbes Pferd'},
 wages:{en:'Wages',de:'Löhne'},feed:{en:'Feed and straw',de:'Futter und Stroh'},farrier:{en:'Farrier',de:'Schmied'},vet:{en:'Vet',de:'Tierarzt'},lease:{en:'Lease',de:'Pacht'},cover:{en:'Insurance',de:'Versicherung'},upkeep:{en:'Repairs',de:'Instandhaltung'},tax:{en:'Tax on prizes',de:'Steuer auf Preisgeld'},keep:{en:'Upkeep',de:'Unterhalt'},
 travel:{en:'Road and air',de:'Fahrten und Flüge'},stable:{en:'Boxes at shows',de:'Turnierboxen'},fees:{en:'Entry fees',de:'Nenngeld'},horses:{en:'Horses',de:'Pferde'},works:{en:'Buildings',de:'Bauten'},tack:{en:'Equipment',de:'Ausrüstung'}}
export const lineOf=(k:Line|'tack',l:Lang=tongue())=>lineName[k][l]
// Told once to a career from before there was this table.
export const turnover=(deep:boolean,l:Lang=tongue())=>l==='de'?'Preise, Boxen und Löhne sind ab jetzt so hoch wie im richtigen Sport. Dein Konto und deine Pferde bleiben, wie sie sind.'+(deep?' Die Bank wartet, bis du aus den alten Schulden heraus bist.':''):'Prizes, boxes and wages are now what they are in the real sport. Your account and your horses stay as they are.'+(deep?' The bank will wait until you are out of the old debt.':'')

// --- The way back from nothing -----------------------------------------------------
export type WayKind='dealer'|'half'|'back'|'rest'|'swap'|'sale'|'loan'
const sum=(n:number,l:Lang)=>l==='de'?Math.round(n).toLocaleString('de-DE')+'\u00a0€':'€'+Math.round(n).toLocaleString('en-GB').replace(/,/g,'\u00a0')
export const wayName:Record<WayKind,Say>={rest:{en:'The other half',de:'Die andere Hälfte'},loan:{en:'A horse on loan',de:'Ein geliehenes Pferd'},dealer:{en:'A week at the dealer’s',de:'Eine Woche beim Händler'},half:{en:'Sell half of the horse',de:'Das halbe Pferd verkaufen'},back:{en:'Buy your half back',de:'Deine Hälfte zurückkaufen'},swap:{en:'Give the horse for a younger one',de:'Das Pferd gegen ein jüngeres geben'},sale:{en:'Sell a horse',de:'Ein Pferd verkaufen'}}
export function wayText(k:WayKind,n:number,horse:string,l:Lang=tongue(),other=''):string{
 const de=l==='de',s=sum(n,l)
 switch(k){
  case 'dealer':return de?`Zwanzig Stunden auf jungen Pferden, ${s}. Deine eigenen führt Tomek.`:`Twenty hours on young horses, ${s}. Tomek leads yours out.`
  case 'half':return de?`${s} für die Hälfte von ${horse}. Box und Start bleiben bei dir, vom Preisgeld die Hälfte.`:`${s} for half of ${horse}. The box and the starts stay with you, and half of the prizes.`
  case 'back':return de?`${s}, und ${horse} gehört wieder dir allein.`:`${s}, and ${horse} is all yours again.`
  case 'rest':return de?`${s} für die andere Hälfte, und ${horse} gehört dir allein.`:`${s} for the other half, and ${horse} is yours alone.`
  case 'swap':return de?`${horse} geht, ${other} kommt, und ${s} bleiben dir.`:`${horse} goes, ${other} comes, and ${s} are yours to keep.`
  case 'loan':return de?'Valentin leiht dir eins von seinen, bis eins von deinen wieder gehen kann. Er zahlt den Stall und behält zwei Drittel vom Preisgeld.':'Valentin lends you one of his until one of yours can start again. He pays for the box and keeps two thirds of the prizes.'
  case 'sale':return de?`${s} für ${horse}.`:`${s} for ${horse}.`
 }
}
