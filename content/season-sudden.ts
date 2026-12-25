// What nobody saw coming at a show: what happened, what you can say, and what comes of
// it later. The words. The rules are in web/career/sudden.ts.
import {nth,type Lang} from './season-weekend'

export const odds=['ride','storm','shoe','reserve','groom','buyer'] as const
export type Odd=typeof odds[number]
export type Bits={name?:string,horse?:string,own?:string,sum?:number,city?:string,stars?:number,weeks?:number,at?:number,of?:number,day?:string,extra?:number,foe?:string}
const euros=(n:number,l:Lang)=>l==='de'?Math.round(n).toLocaleString('de-DE')+'\u00a0€':'€'+Math.round(n).toLocaleString('en-GB').replace(/,/g,'\u00a0')
type Say={text:string,choices:{say:string,note?:string}[],after:string[]}
export function words(k:Odd,o:Bits,l:Lang):Say{
 const de=l==='de',e=(n?:number)=>euros(n??0,l)
 switch(k){
  case 'ride':return de?{text:`${o.name} ist gestürzt. ${o.horse} braucht für Sonntag einen Reiter.`,choices:[{say:'Ich reite ihn',note:'ein Drittel vom Preisgeld'},{say:'Ich habe genug Pferde',note:o.foe?`dann reitet ${o.foe}`:undefined}],after:[`${o.horse} steht bei deinen Pferden.`,o.foe?`${o.foe} reitet ${o.horse}.`:`${o.horse} bleibt im Stall.`]}
   :{text:`${o.name} had a fall. ${o.horse} needs a rider on Sunday.`,choices:[{say:'I will ride',note:'a third of the prize'},{say:'I have enough horses',note:o.foe?`${o.foe} rides then`:undefined}],after:[`${o.horse} stands with your horses.`,o.foe?`${o.foe} rides ${o.horse}.`:`${o.horse} stays in the box.`]}
  case 'storm':return de?{text:`Der Platz steht unter Wasser. ${o.day} geht auf Sand, wenn ihr wollt.`,choices:[{say:'Wir reiten auf Sand',note:'Startfolge umgedreht'},{say:`${o.day} fällt aus`,note:'plus 6 Frische'}],after:['Die Startfolge ist umgedreht, auch am Sonntag.',`${o.day} fällt aus.${o.foe?` ${o.foe} wollte reiten.`:''}`]}
   :{text:`The ring is under water. ${o.day} can move to the sand.`,choices:[{say:'We ride on the sand',note:'order of start turned round'},{say:`Cancel ${o.day}`,note:'6 freshness more'}],after:['The order of start is turned round, on Sunday as well.',`${o.day} is cancelled.${o.foe?` ${o.foe} wanted to ride.`:''}`]}
  case 'shoe':return de?{text:`${o.own} hat am Einritt vorne ein Eisen verloren.`,choices:[{say:'Aufnageln, ich gehe zuletzt',note:e(o.sum)},{say:'Ich reite ohne',note:'1 von 4 lahmt nächste Woche'},{say:'Ich ziehe zurück',note:o.extra?`${e(o.extra)} Nenngeld weg`:undefined}],after:[`Du startest als ${o.of}. von ${o.of}.`,`${o.own} geht ohne Eisen.`,`${o.own} geht zurück in die Box.`]}
   :{text:`${o.own} has lost a front shoe at the gate.`,choices:[{say:'Nail it on, I go last',note:e(o.sum)},{say:'I ride without it',note:'1 in 4 is lame next week'},{say:'I withdraw',note:o.extra?`${e(o.extra)} entry lost`:undefined}],after:[`You start ${nth(o.of??0,l)} of ${o.of}.`,`${o.own} goes without the shoe.`,`${o.own} goes back to the box.`]}
  case 'reserve':return de?{text:`${o.city}, ${o.stars}*, ${o.weeks===1?'nächste Woche':`in ${o.weeks} Wochen`}: ein Platz ist frei.`,choices:[{say:'Nenn mich nach',note:`${e(o.sum)} je Pferd`},{say:'Diesmal nicht',note:o.foe?`${o.foe} ist der Nächste`:undefined}],after:[`Du stehst in ${o.city} auf der Liste.`,o.foe?`${o.foe} fährt.`:'Der Platz geht weiter.']}
   :{text:`${o.city}, ${o.stars}*, ${o.weeks===1?'next week':`in ${o.weeks} weeks`}: one place is free.`,choices:[{say:'Put me on the list',note:`${e(o.sum)} a horse`},{say:'Not this time',note:o.foe?`${o.foe} is next`:undefined}],after:[`You are on the list in ${o.city}.`,o.foe?`${o.foe} goes.`:'The place goes to the next one.']}
  case 'groom':return de?{text:`${o.name} hat keinen Pfleger mehr und fragt nach Tomek.`,choices:[{say:'Nimm ihn bis Sonntag',note:`${o.own} minus 6 Frische`},{say:'Tomek bleibt hier'}],after:[`Tomek hilft ${o.name} bis Sonntag.`,`${o.name} macht es allein.`]}
   :{text:`${o.name} has no groom left and asks for Tomek.`,choices:[{say:'Take him until Sunday',note:`${o.own} 6 freshness less`},{say:'Tomek stays here'}],after:[`Tomek helps ${o.name} until Sunday.`,`${o.name} does it alone.`]}
  case 'buyer':return de?{text:`${o.name} bietet ${e(o.sum)} für ${o.own}, nur heute.`,choices:[{say:'Verkauft',note:`${e(o.extra)} über dem Marktpreis`},{say:'Nicht zu verkaufen'}],after:[`${o.own} fährt mit ${o.name} nach Hause.`,`${o.own} bleibt.`]}
   :{text:`${o.name} offers ${e(o.sum)} for ${o.own}, today only.`,choices:[{say:'Sold',note:`${e(o.extra)} over the market`},{say:'Not for sale'}],after:[`${o.own} goes home with ${o.name}.`,`${o.own} stays.`]}
 }
}
// What comes back weeks later.
export function later(k:'offer'|'lift'|'lame',o:Bits,l:Lang):string{
 const de=l==='de',e=(n?:number)=>euros(n??0,l)
 switch(k){
  case 'offer':return de?`${o.name} verkauft ${o.horse} und fragt dich zuerst: ${e(o.sum)}.`:`${o.name} sells ${o.horse} and asks you first: ${e(o.sum)}.`
  case 'lift':return de?`${o.name} hat deine Pferde mitgenommen, für Tomek. ${e(o.sum)} gespart.`:`${o.name} took your horses along, for Tomek. ${e(o.sum)} saved.`
  case 'lame':return de?`${o.own} lahmt vorne, da wo das Eisen fehlte.`:`${o.own} is lame in front, where the shoe was missing.`
 }
}
