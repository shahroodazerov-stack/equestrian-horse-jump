// Buying a horse: what is written about it, what is not, who sells and why, and
// what everybody says. The rules are in web/career/market.ts. An advert is true
// and never complete. What it leaves out is what Hanneke asks about.
import {count,high,tongue,up,type Lang} from './season-weekend'

type Say=Record<Lang,string>
export type Quality='power'|'care'|'courage'|'temper'|'stamina'|'stride'
// What a horse can hide. None of it can be seen over three fences.
export const flaws=['legs','wind','hot','limit','old','shy'] as const
export type Flaw=typeof flaws[number]
export const sellers=['dealer','rider','breeder','family'] as const
export type Seller=typeof sellers[number]
// High and low of each quality, in the words of an advert. The low ones are never
// printed: they are what a trial shows.
export const ad:Record<Quality,Say>={
 power:{en:'Plenty of power off the ground',de:'Viel Abdruck'},
 care:{en:'Careful, does not like to touch anything',de:'Vorsichtig, fasst ungern etwas an'},
 courage:{en:'Goes to every fence the first time',de:'Geht an jeden Sprung, auch zum ersten Mal'},
 temper:{en:'Quiet in the stable, on the lorry and in the ring',de:'Ruhig im Stall, auf dem Lastwagen und im Parcours'},
 stamina:{en:'Always something left at the last fence',de:'Am letzten Sprung immer noch Reserven'},
 stride:{en:'Big canter, makes every distance easy',de:'Großer Galopp, jede Distanz passt'}}
export const plainAd:Say={en:'Shod, vaccinated, loads without trouble',de:'Beschlagen, geimpft, steigt problemlos ein'}
export const shortStride:Say={en:'Short, quick canter, turns on a plate',de:'Kurzer, schneller Galopp, wendet auf dem Teller'}
export const hotAd:Say={en:'Goes forward by itself, no leg needed',de:'Zieht von allein an, braucht kein Bein'}
export const ready=(tall:number,l:Lang)=>l==='de'?`Fertig für ${high(tall,l)}.`:`Ready for ${high(tall,l)}.`
// What is missing in it, asked by somebody who has read many.
export const gap:Record<Quality|'none',Say>={
 power:{en:'Ask how it jumps when they go up.',de:'Frag, wie es springt, wenn es höher wird.'},
 care:{en:'Not a word about clear rounds.',de:'Von Nullrunden steht nichts drin.'},
 courage:{en:'Ask how it goes away from home.',de:'Frag, wie es auf fremden Plätzen geht.'},
 temper:{en:'Ask if it gets hot.',de:'Frag, ob es heiß wird.'},
 stamina:{en:'Ask how it is at the end of a course.',de:'Frag, wie es am Ende vom Parcours ist.'},
 stride:{en:'It does not say how short the canter is.',de:'Wie kurz der Galopp ist, steht nicht da.'},
 none:{en:'It’s all written there, go and ride it.',de:'Steht alles da. Reite es.'}}
// The dealer rings about a horse that he sold you: it has learned something with you,
// or what he did not mention has come out.
// Or a breeder has heard of a young horse in your field.
export type Again='grown'|'flaw'|'young'
export const againText=(k:Again,horse:string,was:string,now:string,l:Lang=tongue())=>k==='young'?l==='de'?`Ein Züchter ruft an. Er hat von ${horse} auf deiner Weide gehört und bietet ${now}.`:`A breeder rings. He has heard of ${horse} in your field and offers ${now}.`:l==='de'?k==='grown'?`Der Händler ruft an. Er hat dir ${horse} für ${was} verkauft und hätte es gern zurück, für ${now}.`:`Der Händler ruft an. Er hat gehört, was mit ${horse} ist, und sagt, er habe es nicht gewusst. Für ${now} nimmt er es zurück. Bezahlt hast du ${was}.`:k==='grown'?`The dealer rings. He sold you ${horse} for ${was} and would like it back, for ${now}.`:`The dealer rings. He has heard about ${horse} and says that he did not know. For ${now} he takes it back. You paid ${was}.`
export const sellerName:Record<Seller,Say>={dealer:{en:'Dealer',de:'Händler'},rider:{en:'Rider',de:'Reiter'},breeder:{en:'Breeder',de:'Züchter'},family:{en:'Family',de:'Familie'}}
// Why it is for sale. The second list is that of somebody who has no time.
export const reasons:Record<Seller,{calm:Say[],hurry:Say[]}>={
 dealer:{calm:[{en:'He has twelve and sells one a week.',de:'Er hat zwölf und verkauft jede Woche eins.'},{en:'Bought for a customer who changed his mind.',de:'Für einen Kunden gekauft, der es sich anders überlegt hat.'}],
  hurry:[{en:'The lease on his second yard ends on Friday.',de:'Am Freitag läuft die Pacht für seinen zweiten Stall aus.'},{en:'His lorry needs a new engine.',de:'Sein Lastwagen braucht einen neuen Motor.'},{en:'A load of horses arrives on Monday and he needs the box.',de:'Am Montag kommen neue Pferde, und er braucht die Box.'}]},
 rider:{calm:[{en:'Has a younger one ready and no time for two.',de:'Hat ein jüngeres so weit und keine Zeit für zwei.'},{en:'The owner wants to see money after three years.',de:'Der Besitzer will nach drei Jahren Geld sehen.'}],
  hurry:[{en:'An operation on the shoulder, a year without riding.',de:'Eine Operation an der Schulter, ein Jahr ohne Reiten.'},{en:'Owes the tax office.',de:'Schuldet dem Finanzamt Geld.'}]},
 breeder:{calm:[{en:'Three brothers are still in the field.',de:'Drei Brüder stehen noch auf der Weide.'},{en:'They sell two a year and keep the mares.',de:'Sie verkaufen zwei im Jahr und behalten die Stuten.'}],
  hurry:[{en:'Not enough hay for the winter.',de:'Das Heu reicht nicht für den Winter.'},{en:'Needs the box for a mare that is due.',de:'Braucht die Box für eine Stute, die fohlt.'}]},
 family:{calm:[{en:'The daughter studies in another city now.',de:'Die Tochter studiert jetzt in einer anderen Stadt.'},{en:'They have time and want to see who comes.',de:'Sie haben Zeit und wollen sehen, wer kommt.'}],
  hurry:[{en:'The house is sold, and the stable with it.',de:'Das Haus ist verkauft und der Stall dazu.'},{en:'They move at the end of the month.',de:'Am Ende des Monats ziehen sie um.'}]}}

// --- The trial ------------------------------------------------------------------
// What a trainer sees from the ground over three fences: high, then low.
export const seen:Record<Quality,[Say,Say]>={
 power:[{en:'Plenty of room over all three.',de:'Viel Luft über allen dreien.'},{en:'It had to work for the oxer.',de:'Für den Oxer musste es sich anstrengen.'}],
 care:[{en:'It pulls its legs up every time.',de:'Die Beine zieht es jedes Mal hoch.'},{en:'It touches, and it doesn’t learn from it.',de:'Es schlägt an, und es stört sich nicht daran.'}],
 courage:[{en:'It pulled you to the next fence.',de:'Es hat dich zum nächsten Sprung gezogen.'},{en:'It looks before it goes.',de:'Es guckt, bevor es geht.'}],
 temper:[{en:'It gets quicker from fence to fence.',de:'Es wird mit jedem Sprung schneller.'},{en:'Quiet from the first fence to the last.',de:'Ruhig vom ersten bis zum letzten Sprung.'}],
 stamina:[{en:'It isn’t blowing at all.',de:'Es schnauft nicht einmal.'},{en:'Three fences, and it is blowing.',de:'Drei Sprünge, und es schnauft.'}],
 stride:[{en:'A big canter, you will have to shorten it often.',de:'Großer Galopp. Den musst du oft verkürzen.'},{en:'A short canter, long distances will cost you.',de:'Kurzer Galopp. Weite Distanzen werden dich etwas kosten.'}]}
export const nothingSeen:Say={en:'Normal. I can’t tell you more after three fences.',de:'Normal. Mehr kann ich nach drei Sprüngen nicht sagen.'}
export const unseen:Say={en:'How it goes at a show you don’t see here.',de:'Wie es auf einem Turnier geht, siehst du hier nicht.'}

// --- Asking, papers, the vet -------------------------------------------------------
export const flawName:Record<Flaw,Say>={
 legs:{en:'goes short on hard ground',de:'geht auf hartem Boden klamm'},wind:{en:'makes a noise when it works',de:'macht unter Belastung ein Geräusch'},hot:{en:'was given something to be quiet',de:'hat etwas bekommen, damit es ruhig ist'},
 limit:{en:'has never gone higher than this',de:'ist nie höher gegangen als das'},old:{en:'is two years older than it says',de:'ist zwei Jahre älter, als da steht'},shy:{en:'stops on grounds it does not know',de:'bleibt auf fremden Plätzen stehen'}}
export type Answer='tells'|'clean'|'dodges'|'unaware'
export function askText(a:Answer,f:Flaw|undefined,l:Lang=tongue()):string{
 const de=l==='de'
 return a==='tells'?de?`Du fragst, und die Antwort ist: Es ${flawName[f!].de}.`:`You ask, and the answer is: it ${flawName[f!].en}.`
  :a==='clean'?de?'„Nein, nichts.“':'“No, nothing.”'
  :a==='dodges'?de?'„Die Mutter war genauso, eine sehr gute Stute.“ Das war nicht die Frage.':'“The dam was the same, a very good mare.” That was not the question.'
  :de?'„Der Tierarzt war nie da.“':'“We never had the vet out.”'
}
// Where it was found, and what.
export type Look='papers'|'small'|'large'
export function lookText(w:Look,f:Flaw|undefined,l:Lang=tongue()):string{
 const de=l==='de'
 if(!f)return w==='papers'?de?'Pass, Impfungen und Ergebnisse passen zusammen.':'Passport, vaccinations and results agree with each other.':w==='small'?de?'Herz, Lunge und Beugeproben ohne Befund. Geröntgt wurde nicht.':'Heart, lungs and flexion tests show nothing, and no pictures were taken.':de?'Achtzehn Bilder und eine Blutprobe. Nichts gefunden.':'Eighteen pictures and a blood test, nothing found.'
 const by:Record<Flaw,Say>={
  legs:{en:'The left fore is positive when it is flexed, and the X-ray shows an old injury.',de:'Die Beugeprobe vorn links ist positiv, und das Bild zeigt eine alte Verletzung.'},wind:{en:'There is a noise when it breathes in at the canter.',de:'Im Galopp hört man ein Geräusch beim Einatmen.'},hot:{en:'The blood test finds a sedative.',de:'In der Blutprobe ist ein Beruhigungsmittel.'},
  limit:{en:'Forty starts in the list, and none of them higher than this year.',de:'Vierzig Starts in der Liste und keiner höher als in diesem Jahr.'},old:{en:w==='papers'?'The passport and the brand do not give the same year.':'The teeth are two years older than the passport.',de:w==='papers'?'Pass und Brandzeichen nennen nicht dasselbe Jahr.':'Die Zähne sind zwei Jahre älter als der Pass.'},shy:{en:'Eliminated four times, always on grounds where it was new.',de:'Viermal ausgeschieden, immer auf Plätzen, wo es neu war.'}}
 return by[f][l]
}
// --- The price ------------------------------------------------------------------------
const euro=(n:number,l:Lang)=>l==='de'?Math.round(n).toLocaleString('de-DE')+'\u00a0€':'€'+Math.round(n).toLocaleString('en-GB').replace(/,/g,'\u00a0')
export type Reply='yes'|'counter'|'last'|'no'|'gone'
export function offerText(r:Reply,sum:number,l:Lang=tongue()):string{
 const de=l==='de',s=euro(sum,l)
 return r==='yes'?de?`Handschlag bei ${s}.`:`You shake hands at ${s}.`:r==='counter'?de?`„${s}, und der Halfter ist dabei.“`:`“${s}, and the head collar is yours.”`:r==='last'?de?`„${s}. Darunter bleibt es hier.“`:`“${s}. Below that it stays here.”`
  :r==='no'?de?'Zu wenig. Der Preis bleibt.':'That’s too low, the price stays.':de?'Das Pferd geht zurück in die Box. Hier wird dir keins mehr verkauft.':'The horse goes back to its box. It is no longer for sale to you.'
}
// --- And in May --------------------------------------------------------------------------
export function outText(f:Flaw,horse:string,l:Lang=tongue()):string{
 const de=l==='de'
 return ({
  legs:de?`${horse} geht auf hartem Boden klamm. Der Tierarzt findet eine alte Verletzung.`:`${horse} goes short on hard ground. The vet finds an old injury.`,
  wind:de?`${horse} macht im Galopp ein Geräusch und hat nach einer halben Runde keine Luft mehr.`:`${horse} makes a noise at the canter and is out of breath after half a round.`,
  hot:de?`${horse} ist viel heißer als beim Probereiten. Da hatte es ein Beruhigungsmittel bekommen.`:`${horse} is much hotter than at the trial. It had been given a sedative.`,
  limit:de?`${horse} ist noch nie höher gegangen als jetzt. Sein alter Reiter sagt es dir am Telefon.`:`${horse} has never jumped higher than this. Its old rider tells you on the phone.`,
  old:de?`${horse} ist zwei Jahre älter als im Pass. Der Zahnarzt hat es gesehen.`:`${horse} is two years older than the passport says. The dentist found it.`,
  shy:de?`${horse} bleibt auf fremden Plätzen stehen. Das hat es schon gemacht, bevor du es gekauft hast.`:`${horse} stops at shows it doesn’t know. It did that before you bought it.`} as Record<Flaw,string>)[f]
}
export {count,up}
