// The last picture in the ring after a jump-off is not yours. Whoever led before you has waited in the
// mouth of the lane and has seen it all. The replay has just said where the time went or which rail
// fell, and now one sees in that face what it means: second, or the class won after all.
// The other pair is brought in behind closed bars with the name on them, as for the replay of both.
import type {Course} from '../../../content/courses'
import {tr} from '../../../content/text'
import {entrant,mountOf} from '../../app/format'
import {canDraw,discardDraw} from '../../app/preview'
import {app,canvas} from '../../app/state'
import {short} from '../../career/watch/watch'
import {surname,timeOf} from '../../interface/names'
import {wornBy} from '../honour/company'
import {announce,el} from '../../ui'
import type {Ride} from '../../vault'
import {lookOf} from '../../wardrobe'
import {chased} from '../both/lead'
import {walksOut} from '../entrance'
import type {Leader} from '../opening/leader'
import {invite,waits} from '../opening/rival'
import {close,closed,open} from '../replay/wipe'
import {meaning,passedFace,type Score} from './news'
import {plates} from './plates'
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
 enter(){close(canvas,{no:this.kind==='wins'?'1':'2',word:short(this.who.name),colour:wornBy({place:1,...this.who})})}
 // Whether the bars have met. Then what was shown before can go.
 get dark(){return closed()}
 private build(){
  const {c,who,kind,you}=this,name=who.name
  this.shot=new Winner(c,who,lookOf(mountOf(c,app.horse)).horse.coat,this.version,kind==='wins'?undefined:t=>passedFace(t+begins,name))
  // The plates go on to the one who is seen.
  plates(c,el('hud'),{no:kind==='wins'?'1':'2',name,team:who.team,horse:who.horse,faults:who.faults,time:who.time,...(kind==='wins'?{worth:{text:tr`Winner`,tone:'ahead'}}:you.score===who.faults?{worth:{text:surname(entrant().name),value:'+'+(who.time-you.time).toFixed(2),tone:'behind'}}:{})})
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
