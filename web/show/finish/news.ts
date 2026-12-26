// The news of the result: for whom it is one, and what it does to a face.
import {natureOf} from '../../faces/close-up'
import {bell} from '../../horse/reactions'
import {clip} from '../../mesh'
import {blank,followed,wells,type Face} from '../../people/ride-face'
const {sin,max,PI}=Math
// Seconds until it has arrived.
export const knows=.75
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// `won` when nobody has passed you. The eyes are on the board first, and the breath is held.
export function verdictFace(t:number,won:boolean,name:string):Face{
 const f=blank(),n=natureOf(name),lead=n.left?1:.8,other=n.left?.8:1,own=t-knows,tense=1-smooth((own+.05)/.3),out=bell(own-.05,.16,.22,.6)
 f.browDownL+=.30*tense*lead;f.browDownR+=.30*tense*other;f.press+=.34*tense;f.cheekL+=.14*tense;f.cheekR+=.14*tense
 f.raise+=.12*tense;f.gaze+=.16*tense*(n.left?-1:1);f.nod+=.04*tense
 // The breath that was held goes out in both cases, and only then the two faces part.
 f.jaw+=.13*out;f.blow+=.34*out;f.browIn+=.16*out
 if(won){
  // The eyes shut for a moment. Then it is all over the face. It sinks to a smile and wells up again.
  const stays=1-.34*smooth((own-2.4)/1.2)*(1-wells(own-3,n.beat)),eyes=smooth((own-.12)/.4)*(.5+.5*stays),mouth=smooth((own-.38)/.7)*n.much*stays,up=bell(own,.14,.3,.8)
  f.close=max(f.close,bell(own-.10,.12,.24,.22));f.cheekL+=.66*eyes*lead;f.cheekR+=.66*eyes*other;f.smileL+=.64*mouth*lead;f.smileR+=.64*mouth*other;f.grin+=.92*max(0,mouth-.25)/.75
  f.browOut+=.24*up;f.nod-=.07*bell(own-.1,.18,.3,.6);f.jaw+=.03*mouth
 }else{
  // A look down at the neck of the horse, the lips together, and a nod: that is how it is.
  const down=bell(own-.30,.45,1.0,.8),lips=smooth((own-.5)/.5)
  f.raise-=.40*down;f.close+=.24*down;f.nod-=.15*down;f.press+=.34*lips;f.browIn+=.24*smooth(own/.6);f.down+=.12*lips;f.smileL+=.12*lips*(n.left?1:0);f.smileR+=.12*lips*(n.left?0:1)
 }
 // Nobody looks at a board for four seconds without a blink.
 if(t>.3&&t<.54)f.close=max(f.close,sin(PI*(t-.3)/.24)**.7)
 f.blinks=t>2.6
 return won?followed(f):f
}
// Second is no tragedy among people who meet again on Sunday: after the nod comes half a smile.
export function passedFace(t:number,name:string):Face{
 const f=verdictFace(t,false,name),n=natureOf(name),x=clip((t-2.2)/.7),fair=x*x*(3-2*x)*n.much
 f.smileL+=(n.left?.34:.20)*fair;f.smileR+=(n.left?.20:.34)*fair;f.cheekL+=.22*fair;f.cheekR+=.22*fair;f.browIn*=1-.6*fair;f.press*=1-.5*fair
 return f
}
export type Score={score:number,time:number}
// What your round means for whoever led before it. Nothing while they have to go on waiting: you are
// behind, and somebody is still to go.
export function meaning(you:Score,led:{faults:number,time:number},last:boolean):'passed'|'wins'|undefined{
 const by=you.score-led.faults||you.time-led.time
 return by<0?'passed':by>0&&last?'wins':undefined
}
