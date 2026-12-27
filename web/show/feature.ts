// The show around a ride: two people at the microphone, heard and as captions.
// Rides in class get them, lessons and practice do not.
import {mounts} from '../../content/circuit'
import {atHome} from '../../content/home'
import {tr} from '../../content/text'
import {caption} from '../app/ride/hud'
import {isLine} from '../../content/home-line'
import {skillOf} from '../../content/exercises'
import {empty} from '../sim'
import {coreOf} from '../riding-core'
import {onLoad} from '../view/load'
import {Run} from '../run'
import {ticket} from '../career'
import {results,rounds} from '../career/memory'
import {learned} from '../career/showday'
import {winMusic} from '../music/win'
import {trainer as hanneke} from '../interface/trainer'
import {guestIn} from '../career/home/guest'
import {twoRounds} from '../show'
import {el} from '../ui'
import {onRide} from '../app/ride/listen'
import {clocked,dueling,entrant,entryName,mountOf} from '../app/format'
import {matchOf} from '../app/match'
import {rivals} from '../app/pages/results'
import {app} from '../app/state'
import type {Ride} from '../vault'
import {comes} from '../interface/finish'
import {prepare} from './again'
import {extra,leads,stand} from './away'
import {CourtTalk,hands} from './court/talk'
import {Booth,speak,wordsTo} from './booth'
import {Captions} from './captions'
import {better} from './facts'
import './duel/play'
import type {Said} from './commentary'
import {fromCareer} from './from-career'
import {fromSingle,mares} from './from-single'
import {fromTrail} from './from-trail'
import {Happens} from '../../content/ride-events'
import {Visitor} from './duel/visitor'
import {lying,wood} from './duel/play'
import {aim} from '../interface/clock-page'
import {lungsOf} from '../sound/lungs'
import {treadOf} from '../sound/tread'
import {Race} from '../sound/race'
import {across,fromProgram,inAthens} from './from-program'
import {gate,muster,walksOut} from './entrance'
import {en} from './lines/en'
import {read} from './moments'
import {entry,landOf,result} from './ring/announcer'
import {Starter} from './ring/box'
import {against} from '../interface/gap'
import {Beside} from './beside'
import {Welcome,welcome,type News} from './ring/welcome'
import type {Situation} from './situation'
import {wordInLane,type Past} from './trainer/lane'
import {hers} from './trainer/words'
import {aloud,announcer,heard,others,shelf,spotIn,trainer} from './voice/shared'
import {lookAhead} from './way-out'
import {Speaker} from './voice/speaker'

let booth:Booth|undefined,captions:Captions|undefined,words:readonly Said[]=[],shown:Run|undefined,over=0,ended=0,page='',stage='',turning=false
// What the trainer says in the lane, for the caption.
let word:readonly Said[]=[]
const speaker=new Speaker(shelf,app.audio,()=>announcer.speaking||trainer.speaking||gate.waits||app.opening&&!!gate.call),starter=new Starter(announcer,aloud),greeting=new Welcome(announcer,aloud)
// After the finish the two at the microphone have the first word, and all of it.
others.talking=()=>speaker.speaking||over>0&&ended+(performance.now()-over)*.12<(words.at(-1)?.until??0)
others.mare=()=>{const name=entryName(app.course,app.horse),own=app.disk.career?.state?.horses.find(h=>h.name===name);return app.course.entry&&own?own.sex===0:mares.includes(mounts.findIndex(m=>m[0]===name))}
// The list of what has been recorded comes with the first picture.
onLoad(()=>shelf.open())
// The results have no HUD. The last words stand beside them, on the side of the picture.
const aside=document.createElement('div');aside.className='hud beside'

const inClass=()=>app.lessonAt<0&&!app.rehearsal&&!atHome(app.course)&&(!!app.course.land||inAthens(app.course)||[0,3].includes(app.course.mode)&&(!!app.course.entry||!!app.course.circuit))
const wanted=()=>app.cfg.commentary&&inClass()
// Where this round stands in its class. A class that is not known gets no words.
function situation(first=app.grandPrix):Situation|undefined{
 if(app.course.entry){const c=app.disk.career;return c?.state&&ticket(c)?fromCareer(c):undefined}
 if(dueling()&&!matchOf(app.course)!.start)return
 const p=entrant(),off=!!first&&!twoRounds(app.course),you={name:p.name,team:p.team,horse:entryName(app.course,app.horse)}
 if(app.course.land&&!app.round)return fromTrail(app.course,app.horse,you,rivals())
 if(app.round||inAthens(app.course))return fromProgram(app.course,app.horse,you,rivals(),app.round)
 const said=fromSingle(app.course,app.horse,you,rivals(),off?'jumpoff':twoRounds(app.course)?'first':'only',off?{time:first!.line.time,limit:first!.course.limit}:undefined,
  // The first of two riders is not the last, and the short course stays open for the next try.
  app.duel&&!app.duel.turn||clocked()?1:0)
 if(said&&clocked()){said.timed=true;const to=aim();if(to)said.beside={name:to.name,time:to.time}}
 // Two riders on one computer: the class is over when both of them have ridden.
 if(said&&app.duel){said.duo=app.duel.turn?2:1;said.start={pos:said.duo,of:2}}
 return said
}
// The gap to whoever rides beside you is told once: to the two at the microphone and to the stand.
app.audio.whose=()=>lungsOf(mountOf(app.course,app.horse),entryName(app.course,app.horse))
app.audio.tread=()=>treadOf(mountOf(app.course,app.horse),entryName(app.course,app.horse))
const race=new Race(),towns=new Set<string>()
function gap(gate:number){
 const to=against(gate);if(!twoIn())return to
 if(to?.by!==undefined&&!lies)hears(gate,to.by)
 return to
}
// Where somebody has a whole round to ride beside you, the stand and the two know the gap at every fence, not only where the
// display shows it. A pole of the other horse is seen by everybody as well.
const twoIn=()=>app.ghost instanceof Visitor
let lies:ReturnType<typeof lying>
function hears(gate:number,by:number){
 const {run,course:c}=app,x=race.at(by,!c.g.some((g,i)=>i>gate&&g.k&&!g.alt));if(x)app.audio.impacts.answers.race(x,c,run.s[0])
}
function other(gate:number){lies=twoIn()?lying(gate):undefined;if(lies)hears(gate,lies.by);return lies}
wood.call=(count,run)=>{if(run!==app.run)return;app.audio.impacts.answers.race({kind:'groan',force:.35},app.course,run.s[0]);booth?.fell(run.s[0],count)}
// Has whoever sits here ridden fewer than six rounds of this kind, in the career or outside it?
// Then what things cost is said while they happen. Both lists are short, so the longer one counts.
function isNew(land:boolean){
 const own=app.disk.career?.state?.log.filter(q=>(q.k==='ride'||q.k==='combined')===land).length??0
 return Math.max(own,app.disk.rides.filter(r=>r.c.land||r.c.mode===2?land:!land&&!!(r.c.entry||r.c.circuit||inAthens(r.c))).length)<6
}
// Home across the country. Nobody rides out there, so the people at the finish are told here
// what they have seen, and whoever has won it hears the horns with the word of the winner.
let known:Situation|undefined,beside=new Beside()
// A dressage test has a judge instead of poles, and the two follow him (web/show/court).
let test:CourtTalk|undefined
const tested=(run:Run)=>!!run.judge&&app.cfg.commentary&&app.lessonAt<0&&!app.rehearsal&&!atHome(run.course)&&!skillOf(run.course)
function home(ride:Ride,s:Situation){
 const r=ride.result;if(r.status!==1)return
 const mine={faults:r.score,time:r.time},lead=s.went.length>2&&s.went.every(q=>better(mine,q)<0)
 // Where the pictures go on behind the line (web/show/away.ts) they are told there.
 setTimeout(()=>{if(app.screen!=='away')app.audio.farewell({clean:!r.score,faults:r.score,lead,home:stand.home})})
 const won=words.find(w=>w.group==='board'&&w.at>=ended&&/ wins it/.test(w.text))
 if(lead&&s.start.pos===s.start.of)winMusic(won?(won.at-ended)/120:5,()=>app.lastResult===ride&&['away','results'].includes(app.screen))
}
// What Hanneke remembers of this horse, in a career.
function past():Past|undefined{
 const y=app.disk.career?.state,m=y?.memory,t=app.course.entry&&y&&ticket(app.disk.career!);if(!t||!m)return
 const h=t.horse.id,one=t.stage?undefined:learned(app.disk.career!)?.then;return {rounds:rounds(m,{h}),results:results(m,{h}),fresh:t.horse.fresh,seen:one?.day===t.cls.day?one.fence:undefined}
}
// The pages that belong to the ring. On every other one its voices are out of earshot, also when somebody goes
// there right from the ride.
const rings=['results','bow','salute','honour','pause'],gone=()=>{if(!['riding','replay','away',...rings].includes(app.screen))announcer.stop()}
// One picture of the caption after another, for as long as there are words.
function turn(){
 if(!captions||!app.cfg.commentary){turning=false;captions?.clear();speaker.clear();return}
 const riding=['riding','replay','away'].includes(app.screen)
 if(riding&&app.run){
  const hud=el('hud');if(hud&&!hud.querySelector('#spoken'))captions.attach(hud)
  if(app.run!==shown){shown=app.run;if(app.run.replaying)words=replayed(app.run.rec)}
  // The pair waits while the deciding fence is shown again, and the words do not.
  const at=app.run.s[0]+(app.screen==='away'?extra():0)
  // While he is called in over the loudspeakers, the two at the microphone wait.
  const quiet=app.opening&&(announcer.speaking||gate.waits||!!gate.call)
  captions.step(quiet?gate.waits?word:[]:words,quiet?performance.now()*.12:at,heard)
  // A replay speaks at its own pace only.
  if(app.screen!=='replay'||app.play&&app.seekSpeed===1)speaker.step(words,at);else speaker.stop()
  // He canters on after the finish, and what is left of the words goes with him to the page.
  if(over){ended=at;over=performance.now()}
 }else if(over&&(app.screen==='honour'||app.screen==='home')){
  // At the prize-giving one man speaks, and it is the announcer. On the main menu nobody hears the
  // ring that he has left.
  over=0;speaker.clear()
 }else if(over&&!page&&!rings.includes(app.screen)){
  over=0;speaker.clear()
 }else if(over){
  if(!page){page=app.screen;document.body.append(aside);captions.attach(aside);words=unseen(words,ended)}
  // After the salute of a dressage test the marks come up by themselves, and he talks on.
  if(page==='bow'&&app.screen==='results')page='results'
  const at=ended+(performance.now()-over)*.12;captions.step(words,at,heard);speaker.step(words,at)
 }else speaker.stop()
 if(!riding&&!(over&&app.screen===page&&performance.now()-over<10500)&&!(over&&speaker.speaking&&app.screen===page)&&app.screen!=='pause'){captions.clear();speaker.clear();aside.remove();turning=false;over=0;page='';shown=undefined;gone();return}
 requestAnimationFrame(turn)
}
// Somebody went on to the page before the fence was shown again. Nobody talks over a picture
// that is not there, and what comes after it moves up.
function unseen(all:readonly Said[],now:number):readonly Said[]{
 const i=all.findIndex(s=>s.group==='again');if(i<0||all[i].at<=now)return all
 const rest=all.filter(s=>s.group!=='again'),next=rest[i];if(next){const by=next.at-Math.max(now,rest[i-1]?.until??0)-60;if(by>0)for(const s of rest.slice(i)){s.at-=by;s.until-=by}}
 return rest
}
const start=()=>{captions??=new Captions({...en.voices,trainer:hanneke} as typeof en.voices);if(!turning){turning=true;requestAnimationFrame(turn)}}
function replayed(r:Ride):readonly Said[]{
 if(!wanted())return []
 speak(aloud()?shelf.spoken:undefined);void shelf.warm()
 return wordsTo(r.id,r.c,()=>r.c.entry?undefined:situation(undefined),()=>{const run=new Run(coreOf(r.version),r.c,r.horse,r.help,r.fatigue,r.start,r);return read(run,empty).moments})
}
welcome.step=at=>{if(inClass()&&!app.audio.songs?.arriving)greeting.step(at,app.course,()=>{const s=situation();if(s)void shelf.warm('ring');return s})}
onRide({
 begin(run,course){
  race.clear();booth=undefined;words=[];over=0;page='';shown=run;aside.remove();stand.home=false
  if((course.mode===0||course.mode===3)&&!course.land&&!skillOf(course)&&!isLine(course))lookAhead(course)
  muster()
  // Nobody announces a pair that is already on its way: that is practice.
  announcer.stop();starter.stop();trainer.clear();gate.call=gate.word=gate.bell=undefined;app.audio.rung=false;gate.waits=false;word=[];if(aloud()&&(app.lessonAt>=0||skillOf(course)||guestIn(course))){void shelf.warm('trainer');if(atHome(course))spotIn(course)}
  test=undefined
  if(tested(run)&&!run.s[0]){
   void shelf.warm();test=new CourtTalk(run.judge!.moves,run.rec.id,(voice,text)=>aloud()?shelf.spoken(voice,[text]):undefined,run.judge!.id==='music')
   // Who it is, over the loudspeakers, as in every other ring.
   const p=entrant(),told={country:landOf(p.team),rider:p.name,horse:entryName(course,app.horse)},long=aloud()&&!app.again?announcer.long('ride',told):undefined
   if(long)void announcer.say('ride',told)
   test.enter(long?(long+.4)*120:0);words=test.said;start();return
  }
  if(!inClass()||run.s[0]>0)return
  if(!across(course))gate.bell=()=>{gate.bell=undefined;app.audio.ring();caption(tr`Bell`)}
  stand.last=false
  const s=situation();if(!s)return
  if(isNew(course.mode===2))s.learner=true
  known=s;stand.last=s.start.pos===s.start.of
  speak(aloud()?shelf.spoken:undefined);void shelf.warm();stage=s.class.stage
  if(across(course)&&!app.again)starter.begin()
  // The loudspeakers say who comes in, once: not when he tries again.
  // Against the clock it is the town, the first time that he comes there.
  const town=clocked()&&!towns.has(s.show.city),[call,told]:News=town?['open',{city:s.show.city}]:entry(s),called=!across(course)&&app.opening&&aloud()&&announcer.long(call,told)!==undefined
  if(called&&town)towns.add(s.show.city)
  if(called)gate.call=()=>void announcer.say(call,told)
  if(app.opening&&aloud()&&walksOut()){
   void shelf.warm('trainer')
   gate.word=()=>{
    const text=wordInLane(s,course,past()),say=others.mare()?hers(text):text,long=trainer.tell(say),now=performance.now()*.12
    if(long&&wanted()){word=[{id:'lane',voice:'trainer' as never,text:say,at:now,until:now+long*120+40,group:'who',on:'open',gate:0}];start()}
    return long
   }
  }
  if(!wanted())return
  stand.home=!!s.rider.nation&&s.rider.nation===s.show.nation
  beside=new Beside();booth=new Booth(course,s,run.rec.id,undefined,called&&!town);words=booth.said;start()
 },
 event(e,run,live){if(live)booth?.event(e,run.s);if(live&&!booth&&e.type===Happens.Landing){other(e.index);gap(e.index)}},
 step(run,live){
  if(live&&test)test.step(run.judge!.marks,run.s[0]);else if(live)booth?.step(run.s,gap,beside.look(run.s,run.path[run.j],run.course),other);else if(!turning&&run!==shown)start()
  if(live&&across(run.course))starter.step(run.s[0],run.s[25]<0&&run.s[4]<1,!app.opening&&(!booth||words[0]?.until<=run.s[0]&&!speaker.speaking),el('hud'))
 },
 end(ride,run){
  if(test){
   const marks=ride.marks??[],done=!!run.judge?.done
   // The stand waits for the salute, and in a test to music for the last chord.
   if(done&&!run.replaying)setTimeout(()=>{if(app.lastResult===ride)app.audio.farewell(hands(marks))},run.judge!.id==='music'?2600:700)
   test.end(marks,run.s[0],done);test=undefined;ended=run.s[0];over=performance.now();page='';return}
  const again=prepare(ride,stand.last),from=comes(run.course)+(again?.from??0),all=known;known=undefined
  // With nobody at the microphone the loudspeakers give the result.
  if(!booth){
   if(!app.cfg.commentary&&!run.replaying&&!run.from&&!across(run.course)&&inClass()&&aloud())setTimeout(()=>{const r=ride.result,q=result(r,run.course.limit,stage,stage!=='second'&&leads(r.score,r.time));if(q&&app.lastResult===ride)void announcer.say(...q)},1100)
   return
  }
  booth.end(8,again&&{from:from+.3,to:from+again.seconds+.5,...again.say});ended=run.s[0];over=performance.now();page='';booth=undefined
  if(all&&across(run.course)&&!run.replaying)home(ride,all)
 },
 leave(){queueMicrotask(gone);booth=test=undefined;starter.stop();if(!over){captions?.clear();speaker.clear()}}
})
