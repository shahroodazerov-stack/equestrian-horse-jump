// What can go wrong with a horse, and how it says so first. Every trouble has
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
export const troubles:readonly Trouble[]=[
 {key:'heat',spares:'legs',turns:['strain',3,9,.5],felt:{strength:-2,technique:-1.5,care:1},
  sign:(n,g)=>tr`${n}: warm in ${g}, and the hand can feel a line that was not there. It trots level.`,
  ease:()=>tr`Hand walks and cold water until it is cold again.`,on:()=>tr`It trots level. Go on.`,
  help:{who:'vet',price:160,says:()=>tr`Have it looked at. A picture of the tendon, and a week less.`}},
 {key:'short',spares:'legs',turns:['bruise',1,3,.35],felt:{supple:-3,courage:-2,technique:-1.5},
  sign:n=>tr`${n} goes short on the gravel and is fine on grass.`,
  ease:()=>tr`Soft ground and small steps for a week.`,on:()=>tr`The arena is soft. Go on.`,
  help:{who:'farrier',price:120,says:()=>tr`Call the farrier today.`}},
 {key:'feed',spares:'wind',turns:['worn',2,3,.4],felt:{stamina:-3,strength:-1.5},
  sign:n=>tr`${n} left a third of the oats again and stands with the tail to the door.`,
  ease:()=>tr`Field and hedges for a week. Appetite comes back on its own.`,on:()=>tr`It will eat when it is hungry. Go on.`,
  help:{who:'vet',price:90,says:()=>tr`Take blood, to be sure that it is only tiredness.`}},
 {key:'rub',spares:'saddle',turns:['gall',1,2,.45],felt:{rideable:-3,heat:3},
  sign:n=>tr`A bald patch behind the elbow of ${n}, where the girth goes. Not open yet.`,
  ease:()=>tr`No saddle for a few days.`,on:()=>tr`It is only hair. Go on.`,
  help:{who:'groom',price:45,says:()=>tr`Buy a sheepskin for the girth and ride on.`}},
 {key:'cough',spares:'wind',turns:['cold',2,3,.4],felt:{stamina:-6},
  sign:n=>tr`${n} coughs twice at the first trot and then no more.`,
  ease:()=>tr`Wet hay, open windows, and only walks.`,on:()=>tr`Twice is nothing. Go on.`,
  help:{who:'vet',price:140,says:()=>tr`Let the vet listen to it.`}},
 {key:'teeth',spares:'none',felt:{rideable:-3,supple:-1.5},
  sign:n=>tr`${n} tilts the head on the left rein, and there are little balls of hay in the straw.`,
  ease:()=>tr`Ride without contact for now.`,on:()=>tr`A stronger hand will do. Go on.`,
  help:{who:'dentist',price:110,says:()=>tr`Have the teeth done.`}}
]
export const troubleOf=(k:string)=>troubles.find(t=>t.key===k)
// What it has turned into, in the words of the board on the box door.
export const ills:Record<string,Line>={
 strain:(n,g)=>tr`${n} has strained ${g}. Walks in hand, then a longer rope, then we see.`,
 bruise:(n,g)=>tr`${n} has a bruised sole. It heals from the inside, and nobody can hurry it.`,
 worn:n=>tr`${n} is worn out. Not ill, not well. Grass and nothing else.`,
 gall:n=>tr`The skin under the girth of ${n} is open. No saddle until there is hair again.`,
 cold:n=>tr`${n} has a cold. Wet hay, fresh air, and nobody canters.`
}
export const illName=(k:string)=>say(({strain:'a strain',bruise:'a bruised sole',worn:'worn out',gall:'a girth gall',cold:'a cold'} as Record<string,string>)[k]??k)
