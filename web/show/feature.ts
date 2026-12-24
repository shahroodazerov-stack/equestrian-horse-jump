// The show around a ride: two people at the microphone, heard and as captions.
// Rides in class get them, lessons and practice do not.
import {empty} from '../sim'
import {coreOf} from '../riding-core'
import {onLoad} from '../view/load'
import {Run} from '../run'
import {ticket} from '../career'
import {twoRounds} from '../show'
import {el} from '../ui'
import {onRide} from '../app/ride/listen'
import {entrant,entryName} from '../app/format'
import {rivals} from '../app/pages/results'
import {app} from '../app/state'
import type {Ride} from '../vault'
import {stand} from './away'
import {Booth,speak,wordsTo} from './booth'
import {Captions} from './captions'
import type {Said} from './commentary'
import {fromCareer} from './from-career'
import {fromSingle} from './from-single'
import {en} from './lines/en'
import {read} from './moments'
import type {Situation} from './situation'
import {Shelf} from './voice/shelf'
import {Speaker} from './voice/speaker'

let booth:Booth|undefined,captions:Captions|undefined,words:readonly Said[]=[],shown:Run|undefined,over=0,ended=0,page='',turning=false
const shelf=new Shelf(),speaker=new Speaker(shelf,app.audio)
// The list of what has been recorded comes with the first picture.
onLoad(()=>shelf.open())
// Whether they are heard. Without a recording, or with the slider at nothing, all of
// it is read.
const aloud=()=>app.cfg.voiceMix>0&&!app.cfg.mute&&shelf.size>0
// The results have no HUD. The last words stand beside them, on the side of the picture.
const aside=document.createElement('div');aside.className='hud beside'

const wanted=()=>app.cfg.commentary&&app.lessonAt<0&&!app.rehearsal&&[0,3].includes(app.course.mode)&&(!!app.course.entry||!!app.course.circuit)
// Where this round stands in its class. A class that is not known gets no words.
function situation(first=app.grandPrix):Situation|undefined{
 if(app.course.entry){const c=app.disk.career;return c?.state&&ticket(c)?fromCareer(c):undefined}
 const p=entrant(),off=!!first&&!twoRounds(app.course)
 return fromSingle(app.course,app.horse,{name:p.name,team:p.team,horse:entryName(app.course,app.horse)},rivals(),off?'jumpoff':twoRounds(app.course)?'first':'only',off?{time:first!.line.time,limit:first!.course.limit}:undefined)
}
// One picture of the caption after another, for as long as there are words.
function turn(){
 if(!captions||!app.cfg.commentary){turning=false;captions?.clear();speaker.clear();return}
 const riding=['riding','replay','away'].includes(app.screen)
 if(riding&&app.run){
  const hud=el('hud');if(hud&&!hud.querySelector('#spoken'))captions.attach(hud)
  if(app.run!==shown){shown=app.run;if(app.run.replaying)words=replayed(app.run.rec)}
  captions.step(words,app.run.s[0])
  // A replay speaks at its own pace only.
  if(app.screen!=='replay'||app.play&&app.seekSpeed===1)speaker.step(words,app.run.s[0]);else speaker.stop()
  // He canters on after the finish, and what is left of the words goes with him to the page.
  if(over){ended=app.run.s[0];over=performance.now()}
 }else if(over){
  if(!page){page=app.screen;document.body.append(aside);captions.attach(aside)}
  const at=ended+(performance.now()-over)*.12;captions.step(words,at);speaker.step(words,at)
 }else speaker.stop()
 if(!riding&&!(over&&app.screen===page&&performance.now()-over<9000)&&app.screen!=='pause'){captions.clear();speaker.clear();aside.remove();turning=false;over=0;page='';shown=undefined;return}
 requestAnimationFrame(turn)
}
const start=()=>{captions??=new Captions(en.voices);if(!turning){turning=true;requestAnimationFrame(turn)}}
function replayed(r:Ride):readonly Said[]{
 if(!wanted())return []
 speak(aloud()?shelf.spoken:undefined);void shelf.warm()
 return wordsTo(r.id,r.c,()=>r.c.entry?undefined:situation(undefined),()=>{const run=new Run(coreOf(r.version),r.c,r.horse,r.help,r.fatigue,r.start,r);return read(run,empty).moments})
}
onRide({
 begin(run,course){
  booth=undefined;words=[];over=0;page='';shown=run;aside.remove();stand.home=false
  // Nobody announces a pair that is already on its way: that is practice.
  if(!wanted()||run.s[0]>0)return
  const s=situation();if(!s)return
  speak(aloud()?shelf.spoken:undefined);void shelf.warm()
  stand.home=!!s.rider.nation&&s.rider.nation===s.show.nation
  booth=new Booth(course,s,run.rec.id);words=booth.said;start()
 },
 event(e,run,live){if(live)booth?.event(e,run.s)},
 step(run,live){if(live)booth?.step(run.s);else if(!turning&&run!==shown)start()},
 end(ride,run){
  if(!booth)return
  booth.end(8);ended=run.s[0];over=performance.now();page='';booth=undefined
 },
 leave(){booth=undefined;if(!over){captions?.clear();speaker.clear()}}
})
