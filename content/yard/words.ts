// What stands on the pages of the box: instructions while the hands are at work,
// and what the groom finds afterwards. A line is a fact, a finding or an
// instruction. What the picture shows is not written.
import {say,tr} from '../text'
import {thingOf} from './things'

type Line=(name:string,...more:(string|number)[])=>string
const part=(k:string|number)=>say(({face:'face',poll:'poll',neck:'crest',withers:'withers',shoulder:'shoulder',back:'back',belly:'belly',croup:'croup',legs:'legs'} as Record<string,string>)[k]??String(k))
const thing=(k:string|number)=>say(thingOf(String(k))?.name??String(k))
const leg=(k:string|number)=>say(String(k))
const upper=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1)

// While the hands are at work: only what to do differently. The scenes report
// more than this, and what is not listed here stays unsaid.
export const live:Record<'groom'|'feed'|'lead',Record<string,Line>>={
 // Where it tickles he says so himself.
 groom:{against:()=>tr`Brush with the hair`,leg:()=>tr`Feel for heat`,foot:()=>tr`Pick from heel to toe`},
 feed:{push:()=>tr`Wait until it steps back`,treat:()=>tr`Open hand, thumb in`},
 lead:{undo:()=>tr`Bolt first, then the rope`,fright:()=>tr`Stand still, loose rope`,tight:()=>tr`Give with the rope`}
}
// What came of it, as the rules in web/yard/care.ts name it. The page adds what
// was found out for the first time, so a liking is not said twice.
export const after:Record<string,Line>={
 // The two numbers that the next ride reads. They hold until the end of the week.
 energy:(_,n)=>tr`Energy ${n}.`,
 supple:(_,n)=>tr`Supple +${n} this week.`,
 itch:(_,k)=>tr`Likes the brush at the ${part(k)}.`,
 against:()=>tr`Brushed against the hair.`,
 gently:(_,k)=>tr`Stood for a light hand at the ticklish ${part(k)}.`,
 tickle:(_,k)=>tr`Too much brush at the ticklish ${part(k)}.`,
 heat:(_,k)=>tr`No jumping this week, ${leg(k)} warm.`,
 cold:()=>tr`Legs cold.`,
 loose:(_,w)=>tr`Farrier due, shoe loose after ${w} weeks.`,
 feet:()=>tr`Feet picked.`,
 oats:()=>tr`Too many oats for this work.`,
 hungry:()=>tr`Too little feed, will lose weight.`,
 plenty:()=>tr`Too much feed, will gain weight.`,
 right:()=>tr`Ration fits the work.`,
 treat:(_,k)=>tr`Favourite: ${thing(k)}.`,
 polite:(_,k)=>tr`No favourite: ${thing(k)}.`,
 looked:(_,k)=>tr`${upper(thing(k))}: stopped, then went past.`,
 over:(_,k)=>tr`${upper(thing(k))}: went past on a loose rope.`,
 dragged:(_,k)=>tr`${upper(thing(k))}: pulled past. Wait longer next time.`,
 tight:()=>tr`Rope too tight.`,
 'loose rope':()=>tr`Led on a loose rope.`,
 field:(_,k)=>k==='roll'?tr`Rolled in the field.`:k==='rain'?tr`Stayed out in the rain.`:tr`Went to the other horses.`
}
// For the card on the box. The number beside it says how much.
export const standingOf=()=>tr`Trust`
// Each side of a temper in one plain word, for what you have found out.
export const natures:Record<string,[string,string,string]>={calm:['hot','even','calm'],bold:['timid','sensible','bold'],careful:['careless','fair','careful'],friendly:['reserved','polite','friendly'],quick:['slow to learn','willing','quick to learn']}
export const natureOf=(k:string,n:number)=>say(natures[k][n<40?0:n<62?1:2])
export const nameThing=thing
export type Door='comes'|'looks'|'waits'|'turns'
