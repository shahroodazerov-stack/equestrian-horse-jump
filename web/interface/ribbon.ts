// The ribbon of a place, flat, as a word of its own beside a rank. The first three
// have the colours of the country where the show is, behind the third they are the
// same everywhere.
import {tr} from '../../content/text'
import {tonesOf} from '../show/honour/rosette'
import {ribbons} from './rosette-won'
const hex=(n:number)=>'#'+n.toString(16).padStart(6,'0')
export function ribbon(place:number,nation=''){
 if(!ribbons[place-1])return ''
 const [cloth,second,button]=place<4?tonesOf(nation,place).map(hex):[ribbons[place-1].cloth,'#f3efe6','#f3efe6']
 return `<svg class="wonribbon" viewBox="0 0 64 104" role="img" aria-label="${tr`Ribbon for place ${place}`}"><path fill="${second}" d="M34 40L52 96L43 93L37 101L23 45Z"/><path fill="${cloth}" d="M30 40L12 96L21 93L27 101L41 45Z"/><circle cx="32" cy="32" r="30" fill="${cloth}"/><circle cx="32" cy="32" r="21" fill="${second}"/><circle cx="32" cy="32" r="15" fill="${button}"/></svg>`
}
