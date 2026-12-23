// The weather each place usually has in the month of its show, for forecast()
// in web/light/conditions.ts. Keyed by the ids of content/season-plan.ts.
// Rounded from what weather services publish about the nearest station: `rain`
// is the share of days in the month with a millimetre or more, `cloud` the
// mean cover of the sky, `mist` the share of days with fog or mist in the
// hours of riding. The clock is that of the sun in our picture of the place.
import {placeAt} from './season-plan'
import {surveyed} from './grounds'
import {stops} from './circuit'
import type {Course} from './courses'

// month, clock by day and in the evening, percent of cloud, of rain, of mist
// and of a turn in the weather during a ride, then the wind: metres a second
// and the compass bearing that it comes from. A hall has only its month and clock.
export type Climate={month:number,hours:[number,number],cloud:number,rain:number,mist:number,turn:number,wind:[number,number],hall?:true}
const row=(month:number,day:number,evening:number,cloud:number,rain:number,mist:number,turn:number,speed:number,from:number):Climate=>({month,hours:[day,evening],cloud,rain,mist,turn,wind:[speed,from]})
const hall=(month:number,hour:number,cloud:number):Climate=>({month,hours:[hour,hour],cloud,rain:0,mist:0,turn:0,wind:[0,0],hall:true})
export const climates:Record<string,Climate>={
 //              month day eve cloud rain mist turn wind from
 athens:      row( 8,15.5,18.5, 10,  5,  0, 10, 5.5, 10), // the Meltemi
 aachen:      row( 7,16,  20,   60, 35,  5, 35, 3.5,230),
 calgary:     row( 9,16.5,18,   45, 20,  5, 25, 4.5,290),
 dublin:      row( 8,16,  19,   75, 40,  5, 45, 4.5,240),
 rome:        row( 5,18,  19,   40, 20,  5, 15, 3,  240),
 paris:      hall( 3,14,        70),
 monaco:      row( 7,10,  19,   20,  5,  5, 10, 2.5,120),
 doha:        row( 3,18.5,18.5, 20,  2,  5,  5, 4,  330),
 geneva:     hall(12,15,        80),
 london:      row( 8,13.5,18.5, 60, 30,  5, 30, 3.5,230),
 hickstead:   row( 7, 9.5,19.5, 60, 35, 10, 40, 4.5,230),
 versailles:  row( 7,18,  20,   55, 25,  5, 25, 3,  250),
 chantilly:   row( 7, 9.5,19.5, 55, 25, 15, 25, 3,  250),
 labaule:     row( 5,18.5,20,   60, 30,  5, 30, 5,  270),
 hamburg:     row( 5, 9,  19,   65, 35, 10, 40, 4,  260),
 stockholm:   row( 6, 8,  19.5, 50, 30,  5, 25, 3.5,210),
 stgallen:    row( 6,18.5,19.5, 60, 45, 10, 35, 2,  260), // the edge of the Alps
 rotterdam:   row( 6, 9,  20.5, 65, 35, 10, 40, 5,  230),
 falsterbo:   row( 7, 8.5,19.5, 45, 25, 10, 25, 5.5,260),
 wellington:  row( 3, 8,  17,   45, 20, 15, 20, 4.5,100),
 miami:       row( 4, 9,  18.5, 45, 20,  0, 20, 5,   90),
 newyork:     row( 9, 9.5,17.5, 50, 25, 10, 20, 4,  210),
 mexico:      row( 4, 8.5,18,   40, 20,  5, 20, 2.5,350),
 rio:         row(10,16,  17,   65, 35, 10, 30, 3,  150),
 shanghai:    row(10, 9,  16,   55, 20, 15, 10, 3.5, 40),
 tokyo:       row(10,14.5,15.5, 60, 30,  5, 20, 2.5, 20),
 sydney:      row(10,16,  17.5, 45, 25,  5, 25, 4,   60),
 alula:       row( 2, 8.5,17,   20,  2,  0,  5, 3.5,320),
 sttropez:    row( 6, 9,  19.5, 30, 10,  5, 15, 4.5,300), // the Mistral
 cascais:     row( 7, 9,  19,   25,  5, 15, 10, 6,  340), // the Nortada
 vejer:       row( 3,17,  18.5, 45, 20,  5, 20, 6,  100), // the Levante
 barcelona:   row(10,16,  17.5, 45, 20,  5, 20, 3,  220),
 // The landscapes have no evening class.
 alps:        row( 7, 9,   9,   30, 15, 15, 20, 2.5,240),
 jungle:      row( 2, 8,   8,   65, 45, 30, 35, 2,  160),
 shore:       row( 4,18,  18,   60, 30, 15, 30, 5.5,240),
 autumn:      row(10,15.5,15.5, 65, 35, 30, 25, 4,  230), // as the trees stand, and not as the show in September
 blossom:     row( 4, 7.5, 7.5, 55, 30, 35, 20, 2.5,250),
 lavender:    row( 9,17.5,17.5, 35, 20, 15, 15, 3,  250),
 heather:     row( 8,13,  13,   70, 40, 25, 40, 3.5,230),
 bluegrass:   row( 4,18,  18,   55, 35, 20, 30, 4,  210)
}
// The lessons and the rides without a place have no climate.
export const placeOf=(c:Course)=>c.land??(c.circuit?placeAt(c.circuit.site).id:undefined)
export const climateOf=(c:Course):Climate|undefined=>climates[placeOf(c)??'']
// Compass bearing of "ahead" on a course. The landscapes are drawn with north ahead.
export const bearingOf=(c:Course)=>{const place=c.circuit&&stops[c.circuit.site].place;return place?surveyed(place).bearing:0}
