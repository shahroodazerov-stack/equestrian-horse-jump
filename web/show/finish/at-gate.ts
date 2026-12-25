// The last picture in the ring after a jump-off is not yours. Whoever led before you has waited in the
// mouth of the lane and has seen it all. The replay has just said where the time went or which rail
// fell, and now one sees in that face what it means: second, or the class won after all.
// The other pair is brought in behind closed bars with the name on them, as for the replay of both.
import type {Course} from '../../../content/courses'
import {ordinal,tr} from '../../../content/text'
import {colours,entrant,mountOf} from '../../app/format'
import {canDraw,discardDraw} from '../../app/preview'
import {app,canvas} from '../../app/state'
import {short} from '../../career/watch/watch'
import {rider,timeOf} from '../../interface/names'
import {restart,strap,strapHtml} from '../../interface/strap'
import {announce,el} from '../../ui'
import type {Ride} from '../../vault'
import {lookOf} from '../../wardrobe'
import {chased} from '../both/lead'
import {walksOut} from '../entrance'
import type {Leader} from '../opening/leader'
import {invite,waits} from '../opening/rival'
import {close,closed,open} from '../replay/wipe'
import {meaning,passedFace,type Score} from './news'
import {Winner} from './winner'
// Seconds of the picture. The breath was held during the replay, so the face begins shortly before the news.
const lasts={passed:3.2,wins:3.6},begins=.4
// Pictures behind the bars, which make what the card does not know yet.
const unseen=3
export class AtGate{
 private shot?:Winner
 private drawn=0
 private due=0
 constructor(private readonly c:Course,private readonly who:Leader,private readonly kind:'passed'|'wins',private readonly you:Score,private readonly version:number){invite(who)}
 // The body of somebody known comes over the network. If it is not there by now the page comes at once.
 get ready(){return !invite(this.who)}
 enter(){close(canvas,short(this.who.name),this.kind==='wins'?tr`Winner`:ordinal(2))}
 // Whether the bars have met. Then what was shown before can go.
 get dark(){return closed()}
 private build(){
  const {c,who,kind,you}=this,name=who.name
  this.shot=new Winner(c,who,lookOf(mountOf(c,app.horse)).horse.coat,this.version,kind==='wins'?undefined:t=>passedFace(t+begins,name))
  // The strap goes on to the one who is seen.
  el('lower').outerHTML=strapHtml(colours(who.team),who.team,name,who.horse,false);restart()
  const by=who.time-you.time,line=kind==='wins'?{text:tr`Winner`}:you.score===who.faults?{text:tr`To ${rider(entrant().name)}|gap`,value:'+'+by.toFixed(2),tone:'behind' as const}:undefined
  strap({seconds:who.time,running:false,minutes:false,fault:String(who.faults),points:who.faults,score:false,late:false,...(line?{line}:{})})
  announce(`${name}, ${timeOf(c,who.time)}`)
 }
 // One picture. What comes back are the seconds that are left, and nothing before the bars open.
 frame(dt:number):number|undefined{
  if(!this.shot){if(!closed())return;this.build()}
  const shot=this.shot!
  if(this.drawn<unseen){discardDraw();shot.draw(0);if(++this.drawn===unseen)open();return}
  this.due+=Math.min(dt,.1)
  if(canDraw()){discardDraw();shot.draw(this.due);this.due=0}
  return lasts[this.kind]-shot.time
 }
 drop(){this.shot?.drop();this.shot=undefined}
}
// Asked at the finish. `last` when nobody rides after you.
export function atGate(r:Ride,last:boolean):AtGate|undefined{
 const who=r.result.status===1&&walksOut()&&waits(r.c)?chased(r.c):undefined,kind=who&&meaning(r.result,who,last)
 return kind&&new AtGate(r.c,who!,kind,r.result,r.version)
}
