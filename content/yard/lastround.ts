// The last round at night. One word on the way there, one instruction at the
// start, one if the light is in its eyes, and the switch.
import {tr} from '../text'

export const roundName=()=>tr`Night`
export const roundHint:Record<'mouse'|'touch'|'keys'|'pad',()=>string>={
 mouse:()=>tr`Hold the button to walk up`,
 touch:()=>tr`Hold to walk up`,
 keys:()=>tr`Hold Space to walk up`,
 pad:()=>tr`Hold the trigger to walk up`
}
export const roundWords={
 light:()=>tr`Light down, out of the eyes`,
 fast:()=>tr`Too fast. Stand still`,
 off:()=>tr`Light off`,
 trust:(now:number,by:number)=>tr`Trust ${now}, +${by.toFixed(1)}`,
 failed:()=>tr`The picture could not be loaded.`
}
