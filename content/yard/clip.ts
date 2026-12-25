// The winter coat comes off. The three cuts have the names that riders give them.
import {tr} from '../text'

export const clipName=()=>tr`Clip`
export const cuts:(()=>string)[]=[()=>'',()=>tr`Blanket`,()=>tr`Hunter`,()=>tr`Trace`]
export const clipHint:Record<'mouse'|'touch'|'keys'|'pad',()=>string>={
 mouse:()=>tr`Hold the button and draw against the hair`,
 touch:()=>tr`Hold and draw against the hair`,
 keys:()=>tr`Hold Space and steer with the arrows, against the hair`,
 pad:()=>tr`Hold the trigger and draw against the hair`
}
export const clipWords={
 against:()=>tr`Wrong way. Towards the head`,
 tickle:()=>tr`Ticklish there. Slower`,
 afraid:()=>tr`Afraid of the clippers. Hold them to his nose`,
 knows:()=>tr`He knows them now`,
 rest:()=>tr`Tomek does the rest`,
 done:()=>tr`Done`,
 later:()=>tr`Back`,
 trust:(now:number,by:number)=>tr`Trust ${now}, +${by.toFixed(1)}`,
 failed:()=>tr`The picture could not be loaded.`
}
