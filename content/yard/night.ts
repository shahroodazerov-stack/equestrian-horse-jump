// The night of a birth. A clock stands over the picture and nothing else, so
// there is one instruction at the start and a form for the name at the end.
import {tr} from '../text'

export const nightHint:Record<'mouse'|'touch'|'keys'|'pad',()=>string>={
 mouse:()=>tr`Hold the button to lean in`,
 touch:()=>tr`Hold to lean in`,
 keys:()=>tr`Hold Space to lean in`,
 pad:()=>tr`Hold the trigger to lean in`
}
export const nightWords={
 way:(mare:string)=>tr`Foaling: ${mare}`,
 on:()=>tr`Go on`,
 born:(filly:boolean,clock:string)=>filly?tr`Filly, born ${clock}`:tr`Colt, born ${clock}`,
 name:()=>tr`Name`,
 yes:()=>tr`OK`,
 later:()=>tr`Later`,
 trust:(by:number)=>tr`Trust +${by.toFixed(1)}`,
 done:()=>tr`Back`,
 failed:()=>tr`The picture could not be loaded.`
}
