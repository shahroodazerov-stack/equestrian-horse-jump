// The first snow. The picture says nearly all of it.
import {tr} from '../text'

export const snowName=()=>tr`Snow`
export const snowHint:Record<'mouse'|'touch'|'keys'|'pad',()=>string>={
 mouse:()=>tr`Hold the button to open the gate`,
 touch:()=>tr`Hold to open the gate`,
 keys:()=>tr`Hold Space to open the gate`,
 pad:()=>tr`Hold the trigger to open the gate`
}
export const snowWords={
 call:()=>tr`Call`,
 stays:()=>tr`Stays where he is`,
 trust:(now:number,by:number)=>tr`Trust ${now}, +${by.toFixed(1)}`,
 back:()=>tr`Back`,
 done:()=>tr`Done`,
 failed:()=>tr`The picture could not be loaded.`
}
