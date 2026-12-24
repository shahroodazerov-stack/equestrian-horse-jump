// The evening in the show stable. A name, a time, four legs, three rows with
// figures. What the horse does stands in the picture and not here.
import {say,tr} from '../text'
import {leg} from './diary'
import type {Care,Find,Habit} from '../../web/yard/evening'

const upper=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1)
export const legName=(k:number)=>upper(leg(k))
export const evening={
 way:()=>tr`Stable`,
 head:(day:string,clock:string)=>`${say(day)}, ${clock}`,
 legs:()=>tr`Legs`,
 hint:{mouse:()=>tr`Hold on each leg, knee to fetlock`,touch:()=>tr`Hold on each leg, knee to fetlock`,keys:()=>tr`Arrows to a leg, hold Space`,pad:()=>tr`Stick to a leg, hold the trigger`} as Record<'mouse'|'touch'|'keys'|'pad',()=>string>,
 all:()=>tr`Groom checks the legs`,
 cold:()=>tr`cold`,
 warm:()=>tr`warm`,
 // One finding, as it would stand on the board of the vet.
 found:{well:()=>tr`Eats and drinks.`,leg:()=>tr`Sound at the trot.`,stiff:()=>tr`Stiff behind. Short first steps.`,hot:()=>tr`Walks the box. Hay not touched.`} as Record<Find,()=>string>,
 care:{ice:()=>tr`Ice`,walk:()=>tr`Walk out`,peace:()=>tr`Leave in peace`} as Record<Care,()=>string>,
 minutes:(n:number)=>n?tr`${n} min`:'',
 energy:()=>tr`Energy`,
 supple:()=>tr`Supple`,
 failed:()=>tr`The picture could not be loaded.`
}
// On the slate, once it has been seen: what this one does in the evening.
export const habitLine:Record<Habit,()=>string>={
 chin:()=>tr`Chin on your shoulder`,pocket:()=>tr`Searches your pocket`,sleeve:()=>tr`Pulls your sleeve`,lip:()=>tr`Sleeps standing`,bang:()=>tr`Bangs the door until you come`,far:()=>tr`Stays at the back of the box`
}
