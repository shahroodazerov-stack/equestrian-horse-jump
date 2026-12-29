// How well this jump came together, to be seen in the horse. From riding 30 on the core counts it, 0 to 1:
// distance, balance and power at the take-off, less of it when the rider is left behind or hangs on the mouth, and
// it rings out in some two seconds after the landing. A rider who only steers stays below .3, a very good one gets
// above .7 at every second fence. Whoever did it right shall see it without a word: he bascules, reaches down over the
// top, folds tight, lands without a jolt and goes on with a long neck and both ears in front. When nothing
// fitted he is flat and stiff in the neck. Between the two nothing changes.
import {clip} from '../mesh'
import {St,tells} from '../../content/ride-events'
import {readiness,steady} from '../horse/gait-change'
import type {Mood} from '../horse/reactions'

export const TOGETHER=189,WEIGHT=St.Weight // of the state
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// 1 is a jump one remembers, 0 one like any other, -1 one where nothing fitted. Rides before that know nothing of it.
export const freed=(s:ArrayLike<number>,version:number)=>!tells(version)?0:smooth((s[TOGETHER]-.42)/.40)-smooth((.32-s[TOGETHER])/.30)
// Half a second behind a fence stands the next one, and there the blow of the landing becomes the spring of the take-off: what
// is left of it runs out as he gets ready. It was cut off in one tick, and his head flew up by 11 cm. ready: 0 to 1.
export const goesInto=(ready:number,t:number)=>t<.1?1:1-smooth((ready-.05)/.80)
// The first strides after a jump that was right. t counts from the first forefoot on the ground.
export function goesOn(m:Mood,s:ArrayLike<number>,t:number,version:number){
 if(!(t>.1&&t<3))return
 // Up two banks in a row he is in the air again before it has run out, and the next landing begins anew: it is gone by then, or his head flies up in that tick.
 const left=s[19]<0?1:1-smooth(s[19]/.75);if(!left)return
 // Where nothing came together the landing throws the rider on his neck a quarter of a second after the touch: it gives way under him, and the nose flies up.
 const falls=smooth((-freed(s,version)-.55)/.40)*left*smooth((t-.12)/.13)*(1-smooth((t-.28)/.26))*goesInto(readiness(s as Float32Array,version),t)
 m.neck-=.10*falls;m.head+=.17*falls;m.jaw+=.25*falls
 const k=Math.max(0,freed(s,version))*left*smooth((t-.1)/.45)*goesInto(readiness(s as Float32Array,version),t);if(!k)return
 m.neck-=.095*k;m.head+=.055*k;m.ears[0]+=.75*k;m.ears[1]+=.75*k;m.step+=.14*k;m.under+=.03*k;m.flag+=.50*k;m.open+=.35*k;m.nostril+=.10*k
}
// Whoever is left behind falls on the cantle and hangs on the mouth, and the horse says so in the same moment: head up,
// back hollow, ears flat, jaw open. From riding 26 on the state tells how far behind he is. The farther the more: from the last
// quarter alone it was gone again within .07 s, while the rider still hung there. Who was behind him before the fence already gets it with
// the push: his head flew up by 9 cm in the tick in which he went off.
// And who gets his balance back lets go of the mouth within a twentieth of a second. The horse is slower to forget it: his head fell by
// 7 cm in four ticks. He goes by where his rider was over the last ones (steady).
export function jabbed(m:Mood,s:ArrayLike<number>,version:number){
 if(version<26||!(s[19]>=0))return
 // The pull is hardest as the push has thrown the rider all the way back, a quarter to a third of a second after the take-off (people/ride-left.ts).
 const t=s[19]*s[43],k=smooth((-steady(s as Float32Array,WEIGHT)-.60)/.40)*smooth((1-s[19])/.15)*smooth(t/.15)*(.62+.50*smooth((t-.08)/.17)*(1-smooth((t-.33)/.24)));if(!k)return
 m.neck+=.30*k;m.head+=.26*k;m.crest-=.024*k;m.arch-=.022*k;m.ears[0]-=1.1*k;m.ears[1]-=1.1*k;m.jaw+=.75*k;m.white+=.6*k;m.nostril+=.3*k
 // Who sits behind him sees none of that past the rider. He wrings himself out of the hand to the side of his lead, so head and neck come out beside
 // the rider's shoulder, the tail is clamped down and strikes across.
 const side=s[8]||1,beats=Math.sin(9*t)
 m.bend+=.30*side*k;m.face+=.20*side*k;m.tilt+=.14*side*k;m.clamp+=.55*k;m.swish-=.85*side*beats*k
}
