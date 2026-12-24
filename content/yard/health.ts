// What can go wrong with a horse, and how it shows first. Every trouble has
// three parts: a sign that anybody can see or feel, a choice, and what comes of
// it if nobody listens. Nothing here is final and nothing dies.
//
// Read:
// - A hurt tendon is hot, thick and sore, and how lame the horse goes says
//   little about how bad it is. So the hand on the leg comes first.
// - A shoeing should not have to last longer than six weeks. After that the toe
//   gets long and the load on the deep tendon and the navicular grows.
// - Dust from hay in the stable makes horses cough, mostly in winter. Grass, or
//   hay that has been soaked, helps.
// - Teeth once a year, twice for some. Sharp edges show as trouble with the bit
//   and as feed that falls out again.
// - Mares do not compete after the fourth month in foal or with a foal at foot.
// - Influenza: no show in the week after the needle, and none later than six
//   months and three weeks after the last one.
// Ours: every chance, every number of weeks and the girth. A tendon that has
// really gone takes the best part of a year. Ours takes three to nine weeks,
// because a season here is a few evenings.
import {say,tr} from '../text'
import type {Felt} from './work'

export const healthIn:[string,string][]=[
 ['Tendinitis in horses, Merck Veterinary Manual','https://www.merckvetmanual.com/en-pr/musculoskeletal-system/lameness-in-horses/tendinitis-in-horses'],
 ['Leśniak and others: Does a 4 to 6 week shoeing interval promote optimal foot balance, 2017','https://pmc.ncbi.nlm.nih.gov/articles/PMC5406674/'],
 ['Ten facts about recurrent airway obstruction, Tufts University','https://vet.tufts.edu/news-events/news/10-facts-about-recurrent-airway-obstruction-horses'],
 ['Teeth, extension of the University of Minnesota, search summary only','https://extension.umn.edu/horse-health/caring-your-horses-teeth'],
 ['Code of conduct for the welfare of the horse, FEI: mares in foal. The page refused us, search summary only','https://inside.fei.org/sites/default/files/FEI%20Code%20of%20Conduct%20for%20the%20Welfare%20of%20the%20Horse.pdf'],
 ['Equine vaccination requirements, FEI. The page refused us, search summary only','https://inside.fei.org/node/3289']
]
type Line=(name:string,leg:string)=>string
export type Trouble={
 key:string
 sign:Line                              // what is seen, before anything has happened
 ease:Line,on:Line                      // what each answer means, for the button
 help:{who:'vet'|'farrier'|'dentist'|'groom',price:number,says:Line}
 turns?:[what:string,from:number,to:number,chance:number]  // what it becomes, in weeks, and how likely in a week of going on
 felt:Partial<Record<Felt,number>>      // what the ride feels of it meanwhile
 spares:'legs'|'saddle'|'wind'|'none'   // what the groom leaves out until it is better
}
// Going on has a price, and the price stands on the button: how likely it is to
// get worse in one week, and for how long the horse is then out of work.
const goOn=()=>tr`Go on as planned`
export const riskOf=(t:Trouble)=>t.turns?tr`${Math.round(100*t.turns[3])}% a week: ${illName(t.turns[0])}, ${t.turns[1]} to ${t.turns[2]} weeks off`:''
export const troubles:readonly Trouble[]=[
 {key:'heat',spares:'legs',turns:['strain',3,9,.5],felt:{strength:-2,technique:-1.5,care:1},
  sign:(_,g)=>tr`Warm in ${g}, trots level.`,ease:()=>tr`Cold hose, hand walks`,on:goOn,
  help:{who:'vet',price:160,says:()=>tr`Vet: scan the tendon`}},
 {key:'short',spares:'legs',turns:['bruise',1,3,.35],felt:{supple:-3,courage:-2,technique:-1.5},
  sign:()=>tr`Short on gravel, level on grass.`,ease:()=>tr`Soft ground only`,on:goOn,
  help:{who:'farrier',price:120,says:()=>tr`Farrier today`}},
 {key:'feed',spares:'wind',turns:['worn',2,3,.4],felt:{stamina:-3,strength:-1.5},
  sign:()=>tr`Left a third of the oats.`,ease:()=>tr`Field and hacks this week`,on:goOn,
  help:{who:'vet',price:90,says:()=>tr`Vet: blood test`}},
 {key:'rub',spares:'saddle',turns:['gall',1,2,.45],felt:{rideable:-3,heat:3},
  sign:()=>tr`Hair rubbed off under the girth, skin closed.`,ease:()=>tr`No saddle this week`,on:goOn,
  help:{who:'groom',price:45,says:()=>tr`Sheepskin for the girth`}},
 {key:'cough',spares:'wind',turns:['cold',2,3,.4],felt:{stamina:-6},
  sign:()=>tr`Coughed twice at the first trot.`,ease:()=>tr`Soaked hay, walk only`,on:goOn,
  help:{who:'vet',price:140,says:()=>tr`Vet: listen to the lungs`}},
 {key:'teeth',spares:'none',felt:{rideable:-3,supple:-1.5},
  sign:()=>tr`Tilts the head on the left rein and drops chewed hay.`,ease:()=>tr`Ride on a long rein`,on:goOn,
  help:{who:'dentist',price:110,says:()=>tr`Dentist: rasp the teeth`}}
]
export const troubleOf=(k:string)=>troubles.find(t=>t.key===k)
// What it has turned into: the finding, then what is allowed.
export const ills:Record<string,Line>={
 strain:(_,g)=>tr`Hand walks only, tendon strain, ${g}.`,
 bruise:()=>tr`No work, bruised sole.`,
 worn:()=>tr`Field only, exhausted.`,
 gall:()=>tr`No saddle, open girth gall.`,
 cold:()=>tr`A cold. Soaked hay, walk only.`
}
export const illName=(k:string)=>say(({strain:'tendon strain',bruise:'bruised sole',worn:'exhaustion',gall:'girth gall',cold:'cold'} as Record<string,string>)[k]??k)
