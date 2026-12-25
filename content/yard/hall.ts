// The last evening in Paris: a name, a clock, a few words on how to walk, and the
// numbers of the fences that he has seen.
import {tr} from '../text'
export const hallWords={
 way:()=>tr`Into the hall`,
 name:()=>tr`Grand Palais`,
 hint:{mouse:()=>tr`Hold to walk where you look`,touch:()=>tr`Hold to walk where you point`,keys:()=>tr`Hold Space to walk, arrows to turn`,pad:()=>tr`Hold the trigger to walk, stick to turn`} as Record<'mouse'|'touch'|'keys'|'pad',()=>string>,
 stops:()=>tr`Stop. There is something to look at.`,
 slack:()=>tr`Let the rope hang.`,
 fence:(n:number)=>tr`Fence ${n}`,
 seen:(list:number[])=>list.length>1?tr`Has seen fences ${list.join(', ')}.`:list.length?tr`Has seen fence ${list[0]}.`:'',
 leave:()=>tr`Back to the stable`,
 failed:()=>tr`The hall could not be loaded.`
}
