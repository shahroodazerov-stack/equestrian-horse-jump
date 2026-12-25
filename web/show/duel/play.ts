// The jump-off at home as it happens: the guest rides on with every tick of yours, is heard,
// waits for you after the finish, and Hanneke at the rail has a word for the two of you.
import {dice} from '../../../content/people'
import {Happens} from '../../../content/ride-events'
import {onRide} from '../../app/ride/listen'
import {app} from '../../app/state'
import {guestIn} from '../../career/home/guest'
import {trainer as name} from '../../interface/trainer'
import type {Run} from '../../run'
import {el} from '../../ui'
import {Captions} from '../captions'
import type {Said} from '../commentary'
import {reading} from '../reading'
import {aloud,trainer} from '../voice/shared'
import {Match,fencesOf,takeOffs,verdict,type Word} from './match'
import {Visitor} from './visitor'
// She breathes between two sentences, and lets him land before she calls.
const breath=36,after=30
let own:Run|undefined,guest:Visitor|undefined,match:Match|undefined,took=-1,captions:Captions|undefined
// When the guest took off at each fence and when you did, and the gap at the one before.
let his:ReadonlyMap<number,number>=new Map(),mine=new Map<number,number>(),was:number|undefined
// Called when a pole has come down under the guest, with the number of them.
export const wood:{call?:(count:number,run:Run)=>void}={}
// How the two of you lie at this fence. Asked once for each, when you have landed.
export function lying(gate:number){
 const at=his.get(gate),t=mine.get(gate),p=guest?.at(),s=own?.s;if(at===undefined||t===undefined||!p||!s)return
 const by=t-at,swing=was===undefined?0:by-was;was=by
 return {by,swing,near:Math.abs(by)<.7&&Math.hypot(p[1]-s[1],p[2]-s[2])<7}
}
let next:{word:Word,at:number}[]=[],said:Said[]=[]
const queue=(w:Word|undefined,at:number)=>{if(w){next=next.filter(q=>q.at<at-240);next.push({word:w,at})}}
// Your clock of the round, in seconds.
const clock=(run:Run)=>run.s[26]
onRide({
 begin(run,course){
  own=run;guest=undefined;match=undefined;next=[];said=[];took=-1;captions?.clear()
  const g=guestIn(course),who=app.ghost;if(!g?.ride||!(who instanceof Visitor))return
  guest=who;his=takeOffs(g.ride);mine=new Map();was=undefined
  guest.fell=()=>wood.call?.(guest!.rails.length,run)
  // Two riders on one computer ride for nothing but the round, and nobody stands at the rail for them.
  if(!g.stake)return
  match=new Match(fencesOf(course),takeOffs(g.ride),dice('at the rail',g.ride.id,run.rec.id))
  guest.fell=()=>{wood.call?.(guest!.rails.length,run);queue(match?.wood(false,guest!.rails.length*4,clock(run)),run.s[0]+after)}
  queue(match.start(),run.s[0]+60)
 },
 event(e,run,live){
  if(!live||run!==own||!guest)return
  if(e.type===Happens.Step)guest.foot(e,run.s[0])
  else if(e.type===Happens.TakeOff)mine.set(e.index,clock(run))
  if(!match)return
  if(e.type===Happens.TakeOff)took=clock(run)
  else if(e.type===Happens.Landing&&took>=0){queue(match.over(e.index,took,clock(run)),run.s[0]+after);took=-1}
  else if(e.type===Happens.Rail)queue(match.wood(true,run.s[27],clock(run)),run.s[0]+after)
 },
 step(run,live){if(live)besides(run)},
 end(ride,run){
  const g=guestIn(run.course);if(run!==own||!guest||!g?.stake)return
  next=[];verdict({...ride.result,faults:ride.result.score},g,g.stake,dice('at the end',ride.id)).forEach((word,i)=>next.push({word,at:run.s[0]+100+i}))
 }
})
// One tick, also after the finish, for as long as the ring is on the screen.
export function besides(run:Run){
 if(run!==own||!guest)return
 guest.step(run)
 const w=next[0],t=run.s[0];if(t%4===0)words(run)
 if(!w||t<w.at||said.length&&t<said[said.length-1].until+breath)return
 next.shift();const seconds=trainer.tell(w.word.text)??reading(w.word.text)
 said.push({id:w.word.id+t,voice:'caller',text:w.word.text,at:t,until:t+seconds*120,group:'who',on:'after',gate:-1})
}
// And one picture.
export function shownBeside(s:Float32Array){
 if(guest&&app.run===own)app.view.showGhost(guest.at(),s,guest.leanAt())
}
function words(run:Run){
 captions??=new Captions({caller:name,expert:name});const hud=el('hud')
 if(hud&&!hud.querySelector('#spoken'))captions.attach(hud)
 if(app.cfg.commentary)captions.step(said,run.s[0]);else captions.clear()
}
export const gone=()=>{if(guest){app.view.showGhost(undefined);captions?.clear()}}
