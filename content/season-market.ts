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
 power:{en:'It does not say what happens when they go up.',de:'Wie es wird, wenn es höher wird, steht nicht da.'},
 care:{en:'Nothing in there about clear rounds.',de:'Von Nullrunden steht nichts drin.'},
 courage:{en:'Ask how it goes away from home.',de:'Frag, wie es auf fremden Plätzen geht.'},
 temper:{en:'They write nothing about its head.',de:'Über den Kopf schreiben sie nichts.'},
 stamina:{en:'Nobody says a word about the last fences.',de:'Von den letzten Sprüngen sagt keiner etwas.'},
 stride:{en:'It does not say how short the canter is.',de:'Wie kurz der Galopp ist, steht nicht da.'},
 none:{en:'Nothing is missing. That is what I would ask about.',de:'Es fehlt nichts. Genau danach würde ich fragen.'}}
// The dealer rings about a horse that he sold you: it has learned something with you,
// or what he did not mention has come out.
// Or a breeder has heard of a young horse in your field.
export type Again='grown'|'flaw'|'young'
export const againText=(k:Again,horse:string,was:string,now:string,l:Lang=tongue())=>k==='young'?l==='de'?`Ein Züchter ruft an. Er hat von ${horse} auf deiner Weide gehört und bietet ${now}. Ansehen will er vorher nichts.`:`A breeder rings. He has heard of ${horse} in your field and offers ${now}. He does not need to see anything first.`:l==='de'?k==='grown'?`Der Händler ruft an. Er hat dir ${horse} für ${was} verkauft und hätte es gern zurück, für ${now}.`:`Der Händler ruft an. Er hat gehört, was mit ${horse} ist, und sagt, er habe es nicht gewusst. Für ${now} nimmt er es zurück. Bezahlt hast du ${was}.`:k==='grown'?`The dealer rings. He sold you ${horse} for ${was} and would like it back, for ${now}.`:`The dealer rings. He has heard about ${horse} and says that he did not know. For ${now} he takes it back. You paid ${was}.`
export const sellerName:Record<Seller,Say>={dealer:{en:'Dealer',de:'Händler'},rider:{en:'Rider',de:'Reiter'},breeder:{en:'Breeder',de:'Züchter'},family:{en:'Family',de:'Familie'}}
// Why it is for sale. The second list is that of somebody who has no time.
export const reasons:Record<Seller,{calm:Say[],hurry:Say[]}>={
 dealer:{calm:[{en:'He has twelve and sells one a week.',de:'Er hat zwölf und verkauft jede Woche eins.'},{en:'Bought for a customer who then did not come.',de:'Für einen Kunden gekauft, der dann nicht kam.'}],
  hurry:[{en:'The lease on his second yard ends on Friday.',de:'Am Freitag läuft die Pacht für seinen zweiten Stall aus.'},{en:'The lorry needs an engine, and the lorry earns the money.',de:'Der Lastwagen braucht einen Motor, und der Lastwagen verdient das Geld.'},{en:'Twenty horses arrive on Monday. He has nineteen boxes.',de:'Am Montag kommen zwanzig Pferde. Er hat neunzehn Boxen.'}]},
 rider:{calm:[{en:'The next one is ready, and there is only one saddle.',de:'Das nächste ist so weit, und Zeit ist nur für eins.'},{en:'The owner wants to see money after three years.',de:'Der Besitzer will nach drei Jahren Geld sehen.'}],
  hurry:[{en:'An operation on the shoulder, a year without riding.',de:'Eine Operation an der Schulter, ein Jahr ohne Reiten.'},{en:'The tax office has written twice.',de:'Das Finanzamt hat zweimal geschrieben.'}]},
 breeder:{calm:[{en:'Three brothers are still in the field.',de:'Drei Brüder stehen noch auf der Weide.'},{en:'They sell two a year and keep the mares.',de:'Sie verkaufen zwei im Jahr und behalten die Stuten.'}],
  hurry:[{en:'The hay was bad this year, and there is little of it.',de:'Das Heu war schlecht in diesem Jahr, und es ist wenig.'},{en:'The foals are due, and the boxes are full.',de:'Die Fohlen kommen, und die Boxen sind voll.'}]},
 family:{calm:[{en:'The daughter studies in another city now.',de:'Die Tochter studiert jetzt in einer anderen Stadt.'},{en:'They have time and want to see who comes.',de:'Sie haben Zeit und wollen sehen, wer kommt.'}],
  hurry:[{en:'The house is sold, and the stable with it.',de:'Das Haus ist verkauft und der Stall dazu.'},{en:'They move at the end of the month.',de:'Am Ende des Monats ziehen sie um.'}]}}

// --- The trial ------------------------------------------------------------------
// What a trainer sees from the ground over three fences: high, then low.
export const seen:Record<Quality,[Say,Say]>={
 power:[{en:'It jumps those as if they were nothing.',de:'Die springt es, als wäre da nichts.'},{en:'It had to work for the oxer.',de:'Für den Oxer musste es sich anstrengen.'}],
 care:[{en:'It pulls its legs up every time.',de:'Die Beine zieht es jedes Mal hoch.'},{en:'It touches and does not mind.',de:'Es schlägt an, und es stört sich nicht daran.'}],
 courage:[{en:'It looked for the next fence by itself.',de:'Den nächsten Sprung hat es selbst gesucht.'},{en:'It looks before it goes.',de:'Es guckt, bevor es geht.'}],
 temper:[{en:'It gets quicker with every fence.',de:'Es wird mit jedem Sprung schneller.'},{en:'Quiet from the first fence to the last.',de:'Ruhig vom ersten bis zum letzten Sprung.'}],
 stamina:[{en:'It is not even blowing.',de:'Es schnauft nicht einmal.'},{en:'Three fences, and it is blowing.',de:'Drei Sprünge, und es schnauft.'}],
 stride:[{en:'A big canter. You will have to shorten it often.',de:'Großer Galopp. Den musst du oft verkürzen.'},{en:'A short canter. Long distances will cost you.',de:'Kurzer Galopp. Weite Distanzen werden dich etwas kosten.'}]}
export const nothingSeen:Say={en:'Nothing good, nothing bad. An honest horse, as far as three fences tell.',de:'Nichts Besonderes. Ein ehrliches Pferd, soweit drei Sprünge das sagen.'}
export const unseen:Say={en:'What it does away from home, and in May, you do not see here.',de:'Was es auf fremden Plätzen macht und im Mai, siehst du hier nicht.'}

// --- Asking, papers, the vet -------------------------------------------------------
export const flawName:Record<Flaw,Say>={
 legs:{en:'goes short on hard ground',de:'geht auf hartem Boden klamm'},wind:{en:'makes a noise when it works',de:'macht unter Belastung ein Geräusch'},hot:{en:'was given something to be quiet',de:'hat etwas bekommen, damit es ruhig ist'},
 limit:{en:'has never gone higher than this',de:'ist nie höher gegangen als das'},old:{en:'is two years older than it says',de:'ist zwei Jahre älter, als da steht'},shy:{en:'stops on grounds it does not know',de:'bleibt auf fremden Plätzen stehen'}}
export type Answer='tells'|'clean'|'dodges'|'unaware'
export function askText(a:Answer,f:Flaw|undefined,l:Lang=tongue()):string{
 const de=l==='de'
 return a==='tells'?de?`Du fragst, und die Antwort ist: Es ${flawName[f!].de}.`:`You ask, and the answer is: it ${flawName[f!].en}.`
  :a==='clean'?de?'„Nichts, was ich wüsste.“ Der Blick dabei bleibt ruhig.':'“Nothing that I know of.” The eyes stay where they are.'
  :a==='dodges'?de?'Auf die Frage kommt eine Geschichte über die Mutter des Pferdes.':'The answer is a story about the horse’s dam.'
  :de?'„Beim Tierarzt waren wir nie. Es war ja nichts.“':'“We never had the vet. There was never anything.”'
}
// Where it was found, and what.
export type Look='papers'|'small'|'large'
export function lookText(w:Look,f:Flaw|undefined,l:Lang=tongue()):string{
 const de=l==='de'
 if(!f)return w==='papers'?de?'Pass, Impfungen und Ergebnisse passen zusammen.':'Passport, vaccinations and results agree with each other.':w==='small'?de?'Herz, Lunge und Beugeproben ohne Befund. Geröntgt wurde nicht.':'Heart, lungs and flexion tests show nothing. No pictures were taken.':de?'Achtzehn Bilder und eine Blutprobe, nichts gefunden. Ein Versprechen ist das nicht.':'Eighteen pictures and a blood test, and nothing found. That is not a promise.'
 const by:Record<Flaw,Say>={
  legs:{en:'The left fore is positive when it is flexed, and the picture says why.',de:'Die Beugeprobe vorn links ist positiv, und das Bild sagt, warum.'},wind:{en:'There is a noise when it breathes in at the canter.',de:'Im Galopp hört man ein Geräusch beim Einatmen.'},hot:{en:'There is something in the blood that does not belong there.',de:'Im Blut ist etwas, das da nicht hingehört.'},
  limit:{en:'Forty starts in the list, and none of them higher than this year.',de:'Vierzig Starts in der Liste und keiner höher als in diesem Jahr.'},old:{en:w==='papers'?'The passport and the brand do not give the same year.':'The teeth are two years older than the passport.',de:w==='papers'?'Pass und Brandzeichen nennen nicht dasselbe Jahr.':'Die Zähne sind zwei Jahre älter als der Pass.'},shy:{en:'Eliminated four times, always on grounds where it was new.',de:'Viermal ausgeschieden, immer auf Plätzen, wo es neu war.'}}
 return by[f][l]
}
// --- The price ------------------------------------------------------------------------
const euro=(n:number,l:Lang)=>l==='de'?Math.round(n).toLocaleString('de-DE')+'\u00a0€':'€'+Math.round(n).toLocaleString('en-GB').replace(/,/g,'\u00a0')
export type Reply='yes'|'counter'|'last'|'no'|'gone'
export function offerText(r:Reply,sum:number,l:Lang=tongue()):string{
 const de=l==='de',s=euro(sum,l)
 return r==='yes'?de?`Handschlag bei ${s}.`:`You shake hands at ${s}.`:r==='counter'?de?`„${s}, und der Halfter ist dabei.“`:`“${s}, and the head collar is yours.”`:r==='last'?de?`„${s}. Darunter bleibt es hier.“`:`“${s}. Below that it stays here.”`
  :r==='no'?de?'Eine Antwort bekommst du darauf nicht. Der Preis bleibt.':'There is no answer to that. The price stays.':de?'Das Pferd geht zurück in die Box. Hier wird dir keins mehr verkauft.':'The horse goes back to its box. It is no longer for sale to you.'
}
// --- And in May --------------------------------------------------------------------------
export function outText(f:Flaw,horse:string,l:Lang=tongue()):string{
 const de=l==='de'
 return ({
  legs:de?`Der Boden ist hart geworden, und ${horse} geht klamm. Der Tierarzt findet etwas, das alt ist.`:`The ground has gone hard, and ${horse} goes short. What the vet finds is old.`,
  wind:de?`${horse} macht im Galopp ein Geräusch, und nach der Hälfte ist die Luft weg.`:`${horse} makes a noise at the canter, and halfway round the air is gone.`,
  hot:de?`${horse} ist nicht mehr das Pferd vom Probereiten. Damals war etwas im Spiel.`:`${horse} is not the horse you tried. Something had been given to it then.`,
  limit:de?`${horse} springt, was es immer gesprungen ist. Höher ist es noch nie gegangen, sagt einer, der es kennt.`:`${horse} jumps what it has always jumped. It never went higher, says somebody who knows it.`,
  old:de?`Der Zahnarzt fragt, wie alt ${horse} sein soll. Zwei Jahre älter, sagt er.`:`The dentist asks how old ${horse} is meant to be. Two years older, he says.`,
  shy:de?`Zu Hause springt ${horse} alles. Auf fremden Plätzen bleibt es stehen, und das tat es auch früher schon.`:`At home ${horse} jumps everything. On new grounds it stops, and it always did.`} as Record<Flaw,string>)[f]
}
export {count,up}
