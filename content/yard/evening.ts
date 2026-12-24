// The evening in the show stable. A name, a time, four legs, three rows with
// figures. What the horse does stands in the picture and not here.
import {counted,say,tr} from '../text'
import {leg} from './diary'
import type {Care,Find,Habit} from '../../web/yard/evening'
import {kinds,type Class} from '../../web/contest'

const upper=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1)
export const legName=(k:number)=>upper(leg(k))
const twice=new Set<Class['kind']>(['nations','final','championship'])
export const evening={
 way:()=>tr`Stable`,
 head:(day:string,clock:string)=>`${say(day)}, ${clock}`,
 // Tomorrow's class: the day, how high and which. Where the name does not say that
 // it goes round twice, the number does. Tonight is chosen by it.
 class:(day:string,k:Pick<Class,'kind'|'tall'|'stages'>)=>[say(day),[say(kinds[k.kind]),`${(k.tall/100).toFixed(2)} m`,...(k.stages>1&&twice.has(k.kind)?[counted(k.stages,'round')]:k.stages>1&&k.kind==='grandprix'?[tr`jump-off`]:[])].join(', ')] as const,
 legs:()=>tr`Legs`,
 hint:{mouse:()=>tr`Hold on each leg`,touch:()=>tr`Hold on each leg`,keys:()=>tr`Arrows to a leg, hold Space`,pad:()=>tr`Stick to a leg, hold the trigger`} as Record<'mouse'|'touch'|'keys'|'pad',()=>string>,
 all:()=>tr`Groom checks legs`,
 cold:()=>tr`cold`,
 warm:()=>tr`warm`,
 // One finding, as it would stand on the board of the vet.
 found:{well:()=>tr`Eats and drinks.`,leg:()=>tr`Sound at the trot.`,stiff:()=>tr`Stiff behind, short first steps.`,hot:()=>tr`Walks the box, hay not touched.`} as Record<Find,()=>string>,
 care:{ice:()=>tr`Ice`,walk:()=>tr`Walk out`,peace:()=>tr`Leave in peace`} as Record<Care,()=>string>,
 // How this one took it, as the groom would tell it in the morning.
 took:{
  likes:{ice:()=>tr`Asleep in the ice after 5 min.`,walk:()=>tr`Long, loose steps after 10 min.`,peace:()=>tr`Lay down at 21:30.`},
  minds:{ice:()=>tr`Kicked at the boots for 20 min.`,walk:()=>tr`Pulled back to the box.`,peace:()=>tr`Banged the door until 22:00.`}
 } as Record<'likes'|'minds',Record<Care,()=>string>>,
 minutes:(n:number)=>n?tr`${n} min`:'',
 energy:()=>tr`Energy`,
 supple:()=>tr`Supple`,
 failed:()=>tr`The picture could not be loaded.`
}
// On the slate, once it has been seen: what this one does in the evening.
export const habitLine:Record<Habit,()=>string>={
 chin:()=>tr`Chin on your shoulder`,pocket:()=>tr`Searches your pocket`,sleeve:()=>tr`Pulls your sleeve`,lip:()=>tr`Sleeps standing`,bang:()=>tr`Bangs the door until you come`,far:()=>tr`Stays at the back of the box`
}
