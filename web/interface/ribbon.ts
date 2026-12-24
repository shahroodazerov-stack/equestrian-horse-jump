// The ribbon of a place, flat, as a word of its own beside a rank. The colours are
// the same at every show, web/interface/rosette-won.ts.
import {tr} from '../../content/text'
import {tonesOf} from '../show/honour/rosette'
import {ribbons} from './rosette-won'
const hex=(n:number)=>'#'+n.toString(16).padStart(6,'0')
export function ribbon(place:number){
 if(!ribbons[place-1])return ''
 const [cloth,second,button]=tonesOf(place).map(hex)
 return `<svg class="wonribbon" viewBox="0 0 64 104" role="img" aria-label="${tr`Ribbon for place ${place}`}"><path fill="${second}" d="M34 40L52 96L43 93L37 101L23 45Z"/><path fill="${cloth}" d="M30 40L12 96L21 93L27 101L41 45Z"/><circle cx="32" cy="32" r="30" fill="${cloth}"/><circle cx="32" cy="32" r="21" fill="${second}"/><circle cx="32" cy="32" r="15" fill="${button}"/></svg>`
}
