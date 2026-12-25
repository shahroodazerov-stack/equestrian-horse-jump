// The plates of an arrival, in the letters of the broadcast: the place with its days and
// what is at stake, who won here a year ago while one reads the board, then the horse with
// one fact.
import {spelt} from '../../../content/text'
import {rider} from '../../interface/names'
import type {Arrival} from './what'
export function plates(a:Arrival){
 const [horse,fact]=a.says.split(/: (.*)/s)
 return `<div class="lower place" role="status"><h2>${spelt(a.city)}</h2><p><b>${a.name}</b><span>${a.days}</span></p>${a.goal?`<p class="goal">${a.goal}</p>`:''}</div>${a.had?`<div class="lower horse had"><b>${rider(a.had.name)}</b><span>${a.had.says}</span></div>`:''}<div class="lower horse"><b>${horse}</b><span>${fact}</span></div>`
}
