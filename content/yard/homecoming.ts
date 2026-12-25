// The way home from a show, at night. The picture says it: a name, a clock, and once how to walk.
import {tr} from '../text'
export const homeWords={
 hint:{mouse:()=>tr`Hold to lead him in`,touch:()=>tr`Hold to lead him in`,keys:()=>tr`Hold Space to lead him in`,pad:()=>tr`Hold the trigger to lead him in`} as Record<'mouse'|'touch'|'keys'|'pad',()=>string>,
 leave:()=>tr`Skip`
}
