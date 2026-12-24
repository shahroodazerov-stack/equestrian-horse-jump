// The boards of winners: what stands on them and who was there before the career began.
// The year on a board is the year of the calendar: week 3 opens on Monday, 12 January, and
// that is so in 2026.
import type {Lang} from './season-weekend'
export const yearOf=(season:number)=>2025+season
// Rows on a board. The oldest go when a new one comes, but for the one that is meant to stay.
export const rows=15
// The four Grands Prix that count together, in the order of the year: the great indoor show
// of March, Aachen, Calgary and Geneva. The real ones have 's-Hertogenbosch in March, which
// is not in the calendar.
export const four=['12paris','27aachen','36calgary','49geneva'] as const
// What two, three and four in a row pay on top of the prize. Near: 500,000, one million and
// another million in the rules of the real series, and our purses are a fifth of the real ones.
export const inRow=[0,0,100000,200000,200000] as const

// Who had been there before the first season, by season: 0 is the year before it.
// Hanneke rode for the Netherlands, and Rotterdam was at home. The mare is the one she
// started once too often, years later. George bred horses for thirty years and never won
// anything that mattered: this was a national class.
export const past:Record<string,{s:number,n:string,t:string,h:string}[]>={
 '25rotterdam':[{s:-28,n:'Hanneke Boswinkel',t:'NED',h:'Tureluur'}],
 '19hickstead':[{s:-11,n:'George Adeyemi',t:'GBR',h:'Alde'}]}
// Nattergal has won with Halvard in nine countries, and he was nine at the first of them.
export const nine={who:'Halvard Nesset',t:'NOR',countries:9,from:-7,to:-1,horse:'Nattergal'} as const

const count=(n:number)=>['no','one','two','three','four'][n]??String(n)
export const words={
 won:(o:{city:string},_:Lang)=>`Winner in ${o.city}`,
 next:(o:{city:string,weeks:number,run:number},_:Lang)=>`${o.city}, ${o.weeks?o.weeks===1?'next week':`in ${o.weeks} weeks`:'this week'}: ${count(Math.min(4,o.run+1))} in a row of the four`,
 first:(o:{city:string,weeks:number},_:Lang)=>`${o.city}, ${o.weeks?o.weeks===1?'next week':`in ${o.weeks} weeks`:'this week'}: one of the four`,
 row:(o:{run:number,sum:string},_:Lang)=>`${count(o.run)[0].toUpperCase()+count(o.run).slice(1)} of the four in a row: ${o.sum}`}
