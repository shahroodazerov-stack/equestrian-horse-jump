// What the graphics may show while a shot before the ride is on the air. In the lane the
// picture is alone, only the captions stay. When the pair is in the ring the card says who it
// is, and the strap waits for the cut behind the horse.
import './shot.css'
import {el} from '../ui'
export type Phase='alone'|'name'|''
let phase:Phase=''
export function air(next:Phase){
 const was=phase,hud=el('hud')?.classList;phase=next
 hud?.toggle('alone',next==='alone');hud?.toggle('named',next==='name')
 // The strap comes in with the first picture of the ride.
 if(was&&!next)hud?.add('came')
}
// True from the first to the last picture that wants no graphics. The name card waits for it.
export const onAir=()=>phase==='alone'
