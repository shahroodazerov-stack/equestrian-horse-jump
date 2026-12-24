// The two plates of an arrival, in the letters of the broadcast: the place with its days
// and what is at stake, then the horse with one fact.
import type {Arrival} from './what'
export function plates(a:Arrival){
 const [horse,fact]=a.says.split(/: (.*)/s)
 return `<div class="lower place" role="status"><h2>${a.city}</h2><p><b>${a.name}</b><span>${a.days}</span></p>${a.goal?`<p class="goal">${a.goal}</p>`:''}</div><div class="lower horse"><b>${horse}</b><span>${fact}</span></div>`
}
