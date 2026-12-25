// What a career costs and what it brings. The rules of web/career.ts and
// web/contest.ts take every price from here. tools/career/money.ts rides five
// seasons and prints the account.
//
// The idea: at a national show nobody lives from prize money. A rider lives
// from lessons, from other people's horses and from bringing on young ones. But
// a win at a show nearby pays for the lorry and the box, so that one feels it, and
// a weekend without a place costs a few hundred. Money arrives with the stars, and
// so do the horses that are dear to keep.
//
// Every figure is `read` in a source that was opened on 23 December 2026, `near`
// a source (rounded, or carried over to another height), or `decided`. Pounds
// were counted as 1.15 euros, which was decided and not looked up.
export type Basis='read'|'near'|'decided'
export const sources={
 hagau:['Reitertage Hagau 2025, national schedule','https://grabmayer.de/images/Turnierinfos/2025/17_Hagau_RT/17_Ausschreibung.pdf'],
 tallinn:['Tallinn CSI2*-W October 2025, FEI schedule','https://www.tallinnhorseshow.ee/wp-content/uploads/2025/09/Tallinn-EST-02_10_2025-05_10_2025-CSI2_-W-Jumping-Schedule-2025_CI_1184-V6.pdf'],
 london:['London CSI5*-W December 2025, FEI schedule','https://londonhorseshow.com/wp-content/uploads/London-Excel-GBR-17_12_2025-22_12_2025-CSI5_-W-Jumping-Schedule-2025_CI_0093-V1.pdf'],
 equnews:['equnews on the highest entry fees the FEI allows, 2023','https://equnews.com/article/national/updated-fei-rules-effective-of-2023-horse-welfare-put-central-and-fei-fees-increase'],
 gehalt:['gehalt.de, pay of grooms in Germany','https://www.gehalt.de/beruf/pferdepfleger-pferdepflegerin'],
 wko:['Chamber of commerce of Upper Austria, horse care prices, 2017','https://wko.at/ooe/tourismus-freizeitwirtschaft/freizeit-sportbetriebe/pflege.pdf'],
 arag:['ARAG, what a horse costs a month, 2026','https://www.arag.de/haftpflichtversicherung/pferdehaftpflicht/pferde-kosten'],
 road:['meister-job.de, prices for moving horses by road','https://meister-job.de/was-kostet-pferdetransport/'],
 verband:['verbandsbuero.de, prices of riding lessons','https://www.verbandsbuero.de/was-kostet-reiten-kostencheck-fuer-anfaenger/'],
 justhorse:['justhorseriders.co.uk, pay in British yards 2025/26','https://www.justhorseriders.co.uk/blogs/news/19-year-old-pay-2025-26-uk-showjumping-and-yard-jobs'],
 quest:['horsequest.co.uk, asking prices of show jumpers','https://www.horsequest.co.uk/2/horses-for-sale/14/show-jumpers/198/show-jumpers-grade-a-2000-pts']} as const
export type Source=keyof typeof sources
// value, unit, how sure, where from, what the source says.
export type Figure=[value:number,unit:string,basis:Basis,from:Source|'',says:string]
export const figures={
 // --- The yard ---
 lease:[115,'€ a week','near','arag','a box is 300 to 800 € a month; this is 500 € for a small leased yard with two'],
 feed:[32,'€ a week and horse','near','arag','feed 80 to 200 € a month'],
 cover:[9,'€ a week and horse','near','arag','insurance 20 to 60 € a month'],
 dear:[.07,'of what a horse is worth above €60,000, a year','decided','',''],
 routine:[9,'€ a week and horse','near','arag','vet and prevention 30 to 100 € a month, of which this is the part that can be planned'],
 farrier:[120,'€ a horse every six weeks','read','wko','80 to 150 € a shoeing, every six to eight weeks; ARAG says 35 to 130 €'],
 groom:[14.7,'€ an hour','read','gehalt','median 2,547 € a month for a 40 hour week'],
 second:[530,'€ a week','read','gehalt','lower quartile 2,299 € a month'],
 // --- Under way ---
 road:[1.2,'€ a kilometre with one horse','read','road','1.00 to 1.60 € a loaded kilometre'],
 more:[.4,'€ a kilometre for each further horse','near','road','1.70 to 1.80 € with two'],
 van:[60,'€ a journey','near','road','a hired van is about 100 € a day'],
 // --- At the show ---
 box:[160,'€ a horse at a national show','read','hagau','160 € a box of 3 by 3 m with the first bedding'],
 // --- What comes in ---
 lesson:[45,'€ a lesson','near','verband','40 to 80 € for one rider, 20 to 45 € in a group'],
 young:[16,'€ an hour on other people\'s horses at home','near','justhorse','£12 to £17 an hour, freelance'],
 dayfee:[40,'€ a start on somebody else\'s horse','decided','',''],
} satisfies Record<string,Figure>
const v=(k:keyof typeof figures)=>figures[k][0] as number

// --- What a show pays and costs ----------------------------------------------------
// By stars, 0 for national: the speed class, the middle class, the Grand Prix.
export const purses:readonly (readonly [number,number,number])[]=[
 [900,1500,2400],        // decided: the winner of a small class takes home 230, 380 or 600. Hagau, 1.10, 1.20 and 1.30 m, reads as `bare`
 [1500,2000,6000],       // near: Tallinn, 1.30 m 1,500, 1.35 m 2,000 to 2,500; its whole one-star paid 6,000
 [4000,8000,28000],      // read: Tallinn, 1.35, 1.40 and 1.45 m
 [9000,28000,60000],     // near: between Tallinn and London, 1.45 m read at 28,200
 [28000,36000,110000],   // near: London, 1.50 m 28,200 to 36,000, the second Grand Prix 110,000
 [36000,56000,180000]]   // near: London, 1.50 m 36,000, 1.55 m 56,800, World Cup Grand Prix 1.60 m 180,000
// The national classes before that. A weekend that was begun on them ends on them.
export const bare=[200,300,500] as const
// Decided, in proportion to the rest.
export const special={gold:300000,bronze:20000,silver:100000,world:750000,nations3:60000,nations5:180000,nationsFinal:500000,speed:40000,championship:600000,derby:.6,ride:2500,combined:4000,bars:[0,0,0,8000,16000,20000]} as const // six bars at five stars: read, London; the derby as a share of the Grand Prix
// National classes are paid by the start, 1.10, 1.20 and 1.30 m. Read: Hagau.
export const starts=[15,18,24] as const
// Abroad one fee for each horse covers the box and every start, by the rules
// of the FEI. With value added tax. Read: Tallinn 400 and 500, London 495 and
// tax; three and four stars from the highest fees that equnews reports.
export const entries=[0,400,500,590,720,590] as const
export const quarter=6                    // weeks between two visits of the farrier

// --- The week at home ----------------------------------------------------------------
// Tomek has another job in the mornings while there are one or two horses. From
// four horses on he works for nobody else, and with six he needs help.
export const hours=(horses:number)=>horses<3?8:horses<4?20:40
export const wage=(horses:number)=>Math.round(v('groom')*hours(horses)+(horses>5?v('second'):0))
export type Bill={what:'wages'|'lease'|'feed'|'farrier'|'vet'|'cover'|'upkeep',sum:number}
// What was built has to be raked, watered, serviced and insured: this share of
// its price every year. Without it a rider at the top runs out of worries in
// the seventh year. Decided.
export const keep=.09
// In the order in which they are paid. Wages first, whatever happens. `built` is
// what the yard has cost so far, `own` is true once it has been bought. Of
// `all` horses in the yard only `horses` are yours. The others give Tomek work,
// but their owner pays for the rest. `second` is the second groom, who is there anyway
// from six horses on. `dear` is what the horses of the yard are worth above the sum that
// the plain insurance covers, all together: whoever has one for 1.50 m insures the horse
// itself, and that is what a stable full of good ones costs most.
export function bills(week:number,horses:number,all=horses,built=0,own=false,second=false,dear=0):Bill[]{
 return [
  {what:'wages',sum:wage(all)+(second&&all<6?v('second'):0)},{what:'feed',sum:v('feed')*horses},
  ...(week%quarter===3?[{what:'farrier' as const,sum:v('farrier')*horses}]:[]),
  {what:'vet',sum:v('routine')*horses},...(own?[]:[{what:'lease' as const,sum:v('lease')}]),{what:'cover',sum:v('cover')*horses+Math.round(dear*v('dear')/47)},...(built?[{what:'upkeep' as const,sum:Math.round(built*keep/47)}]:[])]
}
export const total=(list:readonly Bill[])=>list.reduce((n,b)=>n+b.sum,0)
export const covered=60000               // what the plain insurance pays for a horse. Decided.
// A visit that nobody planned. The chance is for one horse in one week. A horse
// that started tired is four times as likely to need it. Decided, so that a
// year of it and the planned part stay inside what ARAG reports.
export const trouble={week:.012,tired:4,below:60,from:140,to:780}

// --- What comes in -------------------------------------------------------------------
// Ten lessons in a week at home, five in a week with a show. A name brings
// better pay: from 45 to 80 € a lesson.
export const lessons=(rep:number,away=false)=>Math.round((away?5:10)*(v('lesson')+35*Math.min(1,rep/100)))
// The tax on prizes. What a weekend brings up to `free` stays whole, so nobody meets it in
// the first year: above that this share goes to the tax office on Monday. Every country of
// the calendar taxes the prizes of riders in one way or another. Decided.
export const tax={free:2000,share:.45} as const
export const taxOf=(prizes:number)=>Math.round(Math.max(0,prizes-tax.free)*tax.share/10)*10
// From here on a prize is worth telling at home: it pays for a whole show, with
// the way there. Counted: two horses to a national show at 300 km cost 900.
export const big=900
// A horse that belongs to somebody else: the owner pays what it costs, and this
// share of its prizes is yours. Decided.
export const owner={share:1/3}
// What a horse that doesn't jump any more earns with children in the saddle, its
// hay already taken off. Decided. No more than three of them.
export const school={sum:40,most:3}
// The federation pays for each aim of the year that was reached. Decided.
export const reward=(rep:number)=>500+Math.round(rep/10)*450
// What the firms of offerFor in web/career.ts pay, by the week and for a place
// among the first three: this share of today's sums. With the smaller prizes
// they would otherwise bring more than the riding. Decided.
// Two firms that stay for years, because the plan knows what they ask for, must not
// make a weak rider rich: at a half they did, in the fourth year.
export const firms=.35

// --- The way back from nothing ----------------------------------------------------------
export const limit=-6000                  // where the bank stops. Decided.
export const nearby=900                   // kilometres that a neighbour drives anyway. Decided.
// Each of these is something to ride or to decide, not a button that gives money.
export const ways={
 // A week on the young horses of a dealer: twenty hours. Your own are led out
 // by Tomek and lose a little condition.
 dealer:{sum:v('young')*20,below:1500},
 // Somebody at a national show has a horse and no rider. A real round on a
 // strange horse, at most two a show. A third of the prize is yours.
 ride:{fee:v('dayfee'),share:1/3,most:2,below:4000},
 // Half of a horse for half of its price. It stays in its box and goes on
 // starting with you, half of what it wins is gone, and the other owner is
 // told before it is ever sold. It can be bought back for a tenth more.
 half:{share:.5,back:1.1,below:-3500},
 // The second horse goes before the first one does.
 sale:{below:-2500},
 // The only horse for a younger one and the difference in money. Whoever has
 // brought a horse to 1.40 m has more standing in the box than in the bank, and
 // today's rules do not let anybody sell the last horse. From the second year.
 swap:{below:1500,season:2,most:.6}} as const

// --- The journey ----------------------------------------------------------------------
// `own` is the step of the lorry: hired, own, air-sprung. By air as before.
export function journey(km:number,horses:number,air:boolean,own=0,share=1){
 const sum=air?700+horses*(2400+km*.24):v('van')+km*(v('road')+v('more')*(horses-1))
 return Math.round(sum*share*(air?1:[1,.67,.5][own])/10)*10
}

// Half of a horse from the market, for a rider whom people know: half of the price now,
// half of what it wins, and the other half for the same money later. That is how riders
// come to horses that nobody could pay for alone. Decided.
export const partner={rank:120,from:60000} as const
// What a dealer gives for a horse that he sold and that jumps higher today, as a share
// of what it is worth: more than anybody who sees it for the first time. And for one
// with something wrong that he kept to himself, as a share of what you paid. Decided.
export const again={grown:.95,flaw:.6,weeks:20,step:10} as const
// A second groom starts with a month's pay in advance. Read: gehalt.
export const hire=2300

// --- What others want of a season -------------------------------------------------------
// The wishes of web/career/wishes.ts. The federation pays a rider of the squad a
// quarter of the way to international shows. Half of it kept the weak rider of
// tools/career/play.ts away from the dealer for good. A firm that got what it
// asked for pays three weeks at once and signs for another year, and an owner
// shares: half of the prizes, or a quarter for somebody who let her down and has no
// other horse. Decided, all of it.
export const asks={federation:(rep:number)=>200+Math.round(rep/10)*150,squad:3/4,firm:3,fair:1/2,poor:1/4} as const

// An owner rings when this share of the last fourteen classes ended in the first quarter
// of the field, and while no horse in the yard goes as high as `high`. What the breeder
// asks from the rider who shows his horse, as a share of what it is worth on the first
// day, and what is his if it is sold to somebody else. Decided. A tenth is what a sale
// usually brings whoever arranged it.
export const called={share:.5,high:160,price:.9,tenth:.1} as const

// --- Wishes ---------------------------------------------------------------------------
// What a rider who wins still wants, after everything in `works` of
// web/career.ts. Decided. Each does one thing that can be felt in a round.
export const wishes:{id:string,name:string,cost:number,week?:number,does:string}[]=[
 {id:'pupil',name:'A pupil who rides',cost:0,week:Math.round(2299*12/52),does:'Works the horses that stay at home while you are away'},
 {id:'indoor',name:'Indoor school',cost:260000,does:'Work goes on from November to March. Fitness no longer falls in winter'},
 {id:'foal',name:'A foal from your own mare',cost:9000,week:32,does:'Ready to ride after three years in the field'},
 {id:'his',name:'A horse that Valentin rides',cost:1400000,does:'The best horse he has'},
 {id:'own',name:'The yard, bought',cost:480000,does:'No more lease, and a field for retired horses'}]
