// How one horse behaves in the hand on one day. All of it comes out of the
// life, so that two horses are told apart by what they do and not by a label.
import {bell} from '../../content/people'
import {dreads} from '../../content/yard/things'
import {clamp,drawn,feeling,heat,temper,type Life,type Moment} from './life'
import {regions,type Manner,type Region} from './hands'

// Places a horse may love or hate to have touched. The two never fall together.
const scratches:Region[]=['withers','neck','croup','belly','back','shoulder'],shy:Region[]=['belly','poll','legs','back','face','croup']
export const itchOf=(l:Life):Region=>scratches[Math.floor(drawn(l,'itch')()*scratches.length)]
export const tickleOf=(l:Life):Region=>{const rest=shy.filter(k=>k!==itchOf(l));return rest[Math.floor(drawn(l,'tickle')()*rest.length)]}
// How glad it is to see you. Trust counts most, then its nature, and a sour
// horse is glad of nobody.
export const welcome=(l:Life)=>l.trust+(temper(l,'friendly')-50)*.5-l.sour*.35
export function mannerOf(l:Life,at:Moment):Manner{
 const day=drawn(l,'day',at),glad=welcome(l)+bell(day)*4,calm=clamp(temper(l,'calm')-heat(l)),fresh=clamp(l.sour*.5+(l.field?0:18))
 // What frightens it most comes first. A timid one also looks at what it does not know.
 const seen=dreads.filter(d=>d.shape).map(d=>({key:d.key,by:-feeling(l,d.key,at)+(50-temper(l,'bold'))*.5+day()*14})).filter(q=>q.by>22).sort((a,b)=>b.by-a.by)
 return {itch:itchOf(l),tickle:tickleOf(l),door:glad>58?'comes':glad>42?'looks':glad>28?'waits':'turns',
  lively:clamp(100-calm+fresh*.4+bell(day)*6)/100,greed:clamp(48+bell(drawn(l,'greed'))*20+(50-l.body.weight)*.8)/100,
  pull:clamp(50+(temper(l,'bold')-50)*.35+(50-l.skill[3])*.5+fresh*.35-(l.trust-50)*.25)/100,ease:clamp(calm*.5+l.trust*.5)/100,seat:2*drawn(l,'seat')()-1,startles:seen.slice(0,2).map(q=>q.key)}
}
export {regions}
