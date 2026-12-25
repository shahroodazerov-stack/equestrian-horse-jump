// The bolt was open. Few words: the picture says what has happened.
import {tr} from '../text'

export const looseName=()=>tr`Loose`
export const looseHint:Record<'mouse'|'touch'|'keys'|'pad',()=>string>={
 mouse:()=>tr`Hold the button to walk, point where`,
 touch:()=>tr`Hold to walk, slide to turn`,
 keys:()=>tr`Hold Space to walk, turn with the arrows`,
 pad:()=>tr`Hold the trigger to walk, turn with the stick`
}
export const looseWords={
 off:()=>tr`Too fast`,
 side:()=>tr`Come from the side`,
 got:()=>tr`Got him`,
 inside:()=>tr`Chain on the bolt from today`,
 trust:(now:number,by:number)=>tr`Trust ${now}, +${by.toFixed(1)}`,
 back:()=>tr`Back`,
 done:()=>tr`Done`,
 failed:()=>tr`The picture could not be loaded.`
}
