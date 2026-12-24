// What somebody says who stands at the door that night. One line at a time, and
// only what can be seen.
import {tr} from '../text'
import type {NightSay} from '../../web/yard/barn/night'

export const herOr=(filly:boolean)=>filly?tr`she`:tr`he`
type Told={mare:string,filly:boolean,stood:number,drank:number}
export const nightly:Record<NightSay,(q:Told)=>string>={
 near:q=>tr`Too near. ${q.mare} puts her head between you and the foal, and it lies still.`,
 lies:()=>tr`Wet to the ears, and it can lift its head already. That is all it can do.`,
 tries:()=>tr`A leg goes out in front. Then another. Something ought to happen now.`,
 falls:()=>tr`That was the wrong end first.`,
 allows:q=>tr`${q.mare} has watched you long enough. She makes room. There is clean straw in your hand: lean in and rub the foal dry.`,
 rubs:()=>tr`It leans into the straw and shuts its eyes.`,
 dry:()=>tr`Dry as far as the ears. It wants to try again.`,
 again:()=>tr`Nobody helps it. Nobody should.`,
 nearly:()=>tr`All four, for a moment. It was as surprised as you.`,
 stands:q=>q.filly?tr`There. After ${q.stood} minutes she stands, with a leg in every corner, and has no idea what comes next.`:tr`There. After ${q.stood} minutes he stands, with a leg in every corner, and has no idea what comes next.`,
 walks:()=>tr`There must be milk somewhere here. So much is known.`,
 wrong:q=>tr`Not there. That is ${q.mare}’s elbow.`,
 finds:()=>tr`There.`,
 drinks:()=>tr`It drinks, and the tail goes like the handle of a pump.`
}
// How to begin, by what the hand holds.
export const nightHint:Record<'mouse'|'touch'|'keys'|'pad',()=>string>={
 mouse:()=>tr`Your hand is on the door. Keep still and it goes on. Hold the button to lean in.`,
 touch:()=>tr`Your hand is on the door. Keep still and it goes on. Hold your finger down to lean in.`,
 keys:()=>tr`Your hand is on the door. Keep still and it goes on. Hold Space to lean in.`,
 pad:()=>tr`Your hand is on the door. Keep still and it goes on. Hold the trigger to lean in.`
}
export const nightWords={
 way:(mare:string)=>tr`A light in the box of ${mare}`,
 first:()=>tr`There is a light in one of the boxes.`,
 on:()=>tr`Go on`,
 asks:(filly:boolean)=>filly?tr`What is she called?`:tr`What is he called?`,
 name:()=>tr`Name`,
 yes:()=>tr`That is the name`,
 other:()=>tr`Another`,
 later:()=>tr`Not tonight`,
 named:(n:string)=>tr`${n}. It has heard it once and will not forget it.`,
 trust:(n:string,by:number)=>tr`You rubbed ${n} dry. That is the first thing it knows about people: trust +${by.toFixed(1)}.`,
 done:()=>tr`Put the lamp out`,
 failed:()=>tr`The box could not be shown. The groom stayed up and tells you everything.`
}
