// The way home from a show, at night. The picture says it: a name, a clock, and once how to walk.
import {tr} from '../text'
export const homeWords={
 hint:{mouse:()=>tr`Hold to walk in together`,touch:()=>tr`Hold to walk in together`,keys:()=>tr`Hold Space to walk in together`,pad:()=>tr`Hold the trigger to walk in together`} as Record<'mouse'|'touch'|'keys'|'pad',()=>string>,
 leave:()=>tr`Skip`
}
