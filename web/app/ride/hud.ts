import {say,tr} from '../../../content/text'

import {Course,label,len} from '../../../content/courses'
import {Pace,challenge,paceSections} from '../../../content/pace'
import {canFilm} from '../../clip'
import {coach,lessonTitle} from '../../coach'
import {St,type Assists} from '../../../content/ride-events'
import {rumble} from '../../haptics'
import {bindMark,hideMark,mark,resetMark} from '../../marker'
import {watch} from '../../interface/ahead'
import {card,cardHtml,freshCard} from '../../interface/card'
import {gapLine,homeLine,hearGap,leader,openGap} from '../../interface/gap'
import {bindCourseMap,courseMap,mapHtml,resetCourseMap} from '../../interface/course-map'
import {mapOn,shows} from '../../interface/shown'
import {Notches,drawSign} from '../../interface/notch'
import {restart,strap,strapHtml,type Line,type Reading} from '../../interface/strap'
import {forgetNext,nextHtml,nextMove,nextUp} from '../../interface/next-up'
import {fenceHtml} from '../../interface/at-fence'
import {wearTeam} from '../../interface/team'
import {clip} from '../../mesh'
import {canterKey,helpNow} from '../../interface/aids'
import {goBack,ownTurn,steerCue} from '../../interface/steer-cue'
import {ofHorse} from '../../interface/she'
import {testPlan} from '../../interface/test-plan'
import {stand} from '../../interface/tell'
import {cameras} from '../../scene'
import {letters} from '../../venue'
import {partOf,parts} from '../../score'
import {RideEvent,gait} from '../../sim'
import {approach} from '../../stride'
import {ownBody,realAids} from '../../ride/core'
import {Coach,Halting,type Aid} from '../../interface/court-cue'
import {Linger} from '../../interface/linger'
import {Nudge} from '../../interface/nudge'
import {Eye,Quiet,cueOf} from '../../ride/cue'
import {stepOf} from '../../ride/help'
import {announce,btn,el,only,ui} from '../../ui'
import {trainer} from '../../show/voice/shared'
import {on} from '../actions'
import {settings} from '../apply'
import {onRide} from './listen'
import {boardLine,clocked,colours,entrant,entryName,eventLabel,hint,mountOf,spoken,titleOf,townOf} from '../format'
import {Word} from '../../interface/legs'
import {lineOf,quiet as silent,trains,type Asked} from '../../interface/one-line'
import {bindNearFence,nearFence,resetNearFence} from '../../interface/near-fence'
import {beatMark,beating,bindBeatMark,resetBeatMark,running,teaching} from '../../interface/beat-mark'
import {allowed,minutes,rider,timeOf} from '../../interface/names'
import {owed} from '../../interface/clock'
import {input} from '../input'
import {app,canvas} from '../state'
const replaySize=new ResizeObserver(([entry])=>{
 if(app.screen==='replay'&&entry.target.isConnected){
  app.bottomInset=clip(1-entry.target.getBoundingClientRect().top/innerHeight,0,.52)
  app.lastView=0
 }
})
type HudDom={
 hud:HTMLElement|null,cue:HTMLElement|null,note:HTMLElement|null,caption:HTMLElement|null,
 radar:HTMLElement|null,nextup:HTMLElement|null,beat:HTMLElement|null,mark:HTMLElement|null,
 lower:HTMLElement|null,word:HTMLElement|null,
 moment:HTMLElement|null,insight:HTMLElement|null,seek:HTMLInputElement|null,replayclock:HTMLElement|null
}
const dom:HudDom={
 hud:null,cue:null,note:null,caption:null,radar:null,nextup:null,beat:null,mark:null,lower:null,word:null,
 moment:null,insight:null,seek:null,replayclock:null
}
const PACE_STR=Array.from({length:251},(_,i)=>(i/10).toFixed(1))
const REPLAY_MASK=(1<<3)|(1<<4)|(1<<5)|(1<<6)|(1<<7)|(1<<8)|(1<<9)|(1<<12)|(1<<14)|(1<<15)|(1<<16)
const reading:Reading={seconds:0,running:false,minutes:false,fault:'',points:0,score:false,late:false,brief:false,letter:undefined,line:undefined}
const aboveLine:Line={text:'',value:undefined,tone:undefined}
const asked:Asked={note:false,word:false,cue:false,teaches:false,jump:false,wrong:false}
const helpScratch:Assists={eye:0,takeOff:false,balance:false,seat:false,turn:false}
const cueTuple:[string,string,boolean?]=['','',false]
const clockedEvents:RideEvent[]=[]
const notchA={rein:0,seat:0},notchB={rein:0,seat:0}
let notchFlip=0
const heldGet=(k:string)=>input.held.get(k)
let lastHudHidden:boolean|null=null,lastPace='',lastNoStrap:boolean|null=null,lastNoNext:boolean|null=null,lastNoWord:boolean|null=null
let lastRead:boolean|null=null,lastQuiet:boolean|null=null,lastLine:string|undefined=undefined,lastLineSet=false
let lastRadarHidden:boolean|null=null,lastNextupHidden:boolean|null=null,lastCueReady:boolean|null=null,lastNoteCall:boolean|null=null
let lastMoment='',lastInsight='',lastSeek='',lastReplayClock=''
let lastBoardLand:unknown=null,lastBoardClock='',lastBoardFault='',lastBoardLine='',lastBoardNext=''
let shownNote=''
function resetHudCache(){
 lastHudHidden=lastNoStrap=lastNoNext=lastNoWord=lastRead=lastQuiet=lastRadarHidden=lastNextupHidden=lastCueReady=lastNoteCall=null
 lastPace=lastMoment=lastInsight=lastSeek=lastReplayClock=''
 lastLine=undefined;lastLineSet=false;shownNote=''
 lastBoardLand=null;lastBoardClock=lastBoardFault=lastBoardLine=lastBoardNext=''
}
export function clearHudDom(){
 replaySize.disconnect()
 dom.hud=dom.cue=dom.note=dom.caption=dom.radar=dom.nextup=dom.beat=dom.mark=dom.lower=dom.word=null
 dom.moment=dom.insight=dom.seek=dom.replayclock=null
 resetHudCache()
 resetNearFence();resetBeatMark();resetCourseMap();resetMark();restart()
}
function bindHudDom(){
 const hud=document.getElementById('hud')
 dom.hud=hud
 if(!hud)return null
 dom.cue=document.getElementById('cue')
 dom.note=document.getElementById('note')
 dom.caption=document.getElementById('caption')
 dom.radar=document.getElementById('radar')
 dom.nextup=document.getElementById('nextup')
 dom.beat=document.getElementById('beat')
 dom.mark=document.getElementById('mark')
 dom.lower=document.getElementById('lower')
 dom.word=document.getElementById('word')
 dom.moment=document.getElementById('moment')
 dom.insight=document.getElementById('insight')
 dom.seek=document.getElementById('seek') as HTMLInputElement|null
 dom.replayclock=document.getElementById('replayclock')
 resetHudCache()
 bindNearFence(hud,dom.beat,dom.nextup)
 bindBeatMark(hud,dom.beat,dom.note)
 bindCourseMap(dom.radar)
 bindMark(hud,dom.mark,dom.note)
 return hud
}
// In a dressage test each leg counts, and nobody asks for a gait.
const touch=()=>input.saddle()?.test?[['left','◀'],['right','▶'],['latL',tr`Left leg`],['latR',tr`Right leg`],['collect',tr`Reins`],['lead','X'],['jump',tr`Leg`]]:app.run.version<realAids||app.run.judge?[['left','◀'],['right','▶'],['down','−'],['up','+'],['collect',tr`Collect`],['jump',app.run.judge?tr`Prepare`:tr`Jump`]]:[['left','◀'],['right','▶'],['down','−'],['up','+'],['collect',tr`Reins`],['jump',tr`Leg`]]
export function hudView(replay=false){
 clearHudDom()
 const p=entrant(),rec=app.run.rec,end=Math.max(1,rec.ticks)
 const buttons=app.run.version<realAids&&challenge(app.course)?[...touch().slice(0,4),['long',tr`Lengthen`],...touch().slice(4)]:touch(),button=([id,name]:string[])=>`<button data-held="${id}">${name}</button>`
 const info=`<div class="hud" id="hud">${replay?'':`<div class="corner">${only('pause','pause',tr`Pause`)}</div>${cardHtml()}`}
 <div id="mark" hidden aria-hidden="true"></div>
 <div class="overhead">${nextHtml}<div id="beat" hidden aria-hidden="true"></div><div class="lower" id="lower"><div id="prompt"><div id="cue"></div></div></div><div id="note"></div></div>
 ${strapHtml(colours(p.team),p.team,p.name,entryName(app.course,app.horse),!!app.run.judge,p.bib)}${fenceHtml}
 <div id="caption" aria-hidden="true"></div>${mapHtml}<div class="sign" id="sign" hidden></div></div>`
 const ticks=rec.events.filter(e=>e.type===3||e.type===7).map(e=>`<i style="left:${(100*e.tick/end).toFixed(2)}%"${rec.events.some(q=>[6,7,8,14].includes(q.type)&&q.index===e.index&&Math.abs(q.tick-e.tick)<140)?' class="bad"':''}>${app.course.g[e.index]?.part<2?app.course.g[e.index].num||'':''}</i>`).join('')
 ui.innerHTML=(replay?`<div class="ride-ui"><div class="inline"><b id="moment"></b><span class="tiny">${titleOf(app.course)}</span><span class="push" id="replayclock"></span></div>
 <div class="track">${ticks}<input id="seek" aria-label="${tr`Replay position`}" type="range" min="0" max="${rec.ticks}" value="0"></div>
 <div class="inline">${only('prev','prev',tr`Previous tick`)}${only('play','pause',tr`Play or pause`)}${only('next','next',tr`Next tick`)}
 <select id="speedplay" aria-label="${tr`Playback speed`}">${[.05,.25,.5,1,2].map(v=>'<option '+(v===1?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')}</select>${btn('cam','<kbd>C</kbd><span id="camname">'+camName()+'</span>','plain')}${btn('hud',`<kbd>U</kbd>${tr`Graphics|hud`}`,'plain')}${btn('photo',`<kbd>P</kbd>${tr`Photo`}`,'plain')}${canFilm()?btn('clip',tr`Save clip`,'plain'):''}
 <select class="push" aria-label="${tr`Jump to moment`}" id="bookmark"><option value="-1">${tr`Moments`}</option>${rec.id==='salute'?[tr`Gather reins`,tr`Hand over`,tr`Salute`,tr`Retake`].map((m,i)=>'<option value="'+(rec.marks[1].tick+[0,34,86,161][i])+'">'+m+'</option>').join(''):''}${rec.events.filter(e=>[2,3,5,6,7,8,9,12,15].includes(e.type)).map(e=>'<option value="'+Math.max(0,e.tick-(e.type===12?4:45))+'">'+eventLabel(e)+'</option>').join('')}${rec.marks.map(m=>'<option value="'+Math.max(0,m.tick-300)+'">'+say(m.name)+'</option>').join('')}</select>${btn('back',`<kbd>${tr`Esc`}</kbd>${tr`Back`}`,'plain')}</div></div>`:'')+info+(replay?'':`<div class="touch"><div>${buttons.slice(0,2).map(button).join('')}</div><div>${buttons.slice(2,4).map(button).join('')}</div><div>${buttons.slice(4).map(button).join('')}</div></div>`)
 app.bottomInset=0;app.shown='';bindHudDom();hideMark();restart();forgetNext();wearTeam(mountOf(app.course,app.horse))
 if(replay)replaySize.observe(ui.querySelector('.ride-ui')!)
 canvas.style.cursor='grab'
 updateHud()
 // Its five seconds begin with the first picture of the ride.
 freshCard()
}
export const camName=()=>app.directed?tr`Director`:cameras[app.cam]
export function notify(txt:string,seconds=2.2){
 app.modeHint=txt;app.noticeUntil=performance.now()+seconds*1000;announce(txt)
}
// The mark of the movement that has just ended stands with the score. The middle belongs to what comes next.
let marked:{text:string,value:string,until:number}|undefined
export function markOf(name:string,mark:number){const text=say(name).replace(/^.* · /,'');marked={text,value:mark.toFixed(1),until:performance.now()+2600};announce(text+' '+marked.value)}
// Names a sound for players who cannot hear it.
let captionUntil=0
export function caption(txt:string){
 const c=dom.caption?.isConnected?dom.caption:el('caption')
 if(!app.cfg.captions||!c)return
 c.textContent=txt;captionUntil=performance.now()+1900
}
let near:ReturnType<typeof approach>
// Reins and seat a notch at a time: only where the riding knows them, and only with all graphics on.
let watched=new Notches(),watchedOf:unknown
function notches(nowMs:number){
 const run=app.run,s=run.s
 if(watchedOf!==run){watchedOf=run;watched=new Notches()}
 let on:ReturnType<Notches['look']>|undefined
 if(!run.replaying&&run.version>=ownBody&&!run.judge){
  notchFlip^=1
  const cur=notchFlip?notchA:notchB
  cur.rein=Math.round(s[St.Rein]);cur.seat=Math.round(s[St.Perch])
  on=watched.look(cur,heldGet,nowMs)
 }
 drawSign(app.cfg.hud===0?on:undefined,app.cfg,hint,settings)
}
// Who the aids are for: the lesson is always ridden with the marks on.
export const aids=()=>app.run.replaying?stepOf(app.run.rec):app.lessonAt>=0?1:app.cfg.help
export function updateHud(){
 if(!dom.hud||!dom.hud.isConnected){if(!bindHudDom())return}
 const screenHud=dom.hud!
 const nowMs=performance.now()
 const s=app.run.s,j=app.run.judge,courseTime=s[26],live=!app.run.replaying,marks=live&&aids()<2&&app.cfg.cues
 const split=s[25]>=0&&app.course.g[s[24]+1]?.alt
 const next=s[25]<0?0:s[24]+(split&&(app.run.rec.wide||s[20]===s[24]+1)?1:0),g=app.course.g[next]
 const isHidden=!app.hud||live&&app.cfg.hud===2
 if(isHidden!==lastHudHidden){lastHudHidden=isHidden;screenHud.hidden=isHidden}
 const spd=s[4],pk=spd>=0&&spd<=25?Math.round(spd*10):-1
 const pace=pk>=0?PACE_STR[pk]:spd.toFixed(1)
 if(pace!==lastPace){lastPace=pace;screenHud.dataset.pace=pace}
 let fault=j?j.marks.length?app.run.score.toFixed(1)+'%':'–':String(+s[27].toFixed(1)),extra=0
 // Against the clock a rail is four seconds, on the watch and beside it.
 const isClocked=clocked()
 if(isClocked){
  if(live)extra=owed(app.run.rec.events)
  else{
   clockedEvents.length=0
   const evs=app.run.rec.events
   for(let i=0;i<evs.length;i++)if(evs[i].tick<=s[0])clockedEvents.push(evs[i])
   extra=owed(clockedEvents)
  }
  fault=extra?'+'+extra:'0'
 }
 const clock=timeOf(app.course,courseTime+extra)
 const bLine=boardLine(),bNext=j?tr`MOVEMENT  ${Math.min(j.index+1,j.moves.length)}`:s[29]===1?tr`FINISH`:tr`NEXT   ${(g?label(g):tr`FINISH`)}`
 if(app.view.land!==lastBoardLand||clock!==lastBoardClock||fault!==lastBoardFault||bLine!==lastBoardLine||bNext!==lastBoardNext){
  lastBoardLand=app.view.land;lastBoardClock=clock;lastBoardFault=fault;lastBoardLine=bLine;lastBoardNext=bNext
  app.view.land.board(clock,fault,bLine,bNext)
 }
 if(app.screen==='replay')replayMoment()
 near=j?undefined:approach(app.course,s)
 if(isHidden)return
 const noStrap=!shows('strap',app.cfg),noNext=!shows('next',app.cfg),noWord=!shows('word',app.cfg)
 if(noStrap!==lastNoStrap){lastNoStrap=noStrap;screenHud.classList.toggle('no-strap',noStrap)}
 if(noNext!==lastNoNext){lastNoNext=noNext;screenHud.classList.toggle('no-next',noNext)}
 if(noWord!==lastNoWord){lastNoWord=noWord;screenHud.classList.toggle('no-word',noWord)}
 // Whoever reads what is said, because he does not hear it, reads all of it.
 const isRead=app.cfg.captions||app.cfg.mute||!app.cfg.voiceMix
 if(isRead!==lastRead){lastRead=isRead;screenHud.classList.toggle('read',isRead)}
 const limit=!j&&s[31]>0&&!isClocked?s[31]:0,late=limit?courseTime-limit:0,going=s[25]>=0
 const letter=j?letterAhead():undefined
 reading.seconds=courseTime+extra;reading.running=!s[29]&&going;reading.minutes=app.course.mode===2
 reading.fault=fault;reading.points=j?0:isClocked?extra:s[27];reading.score=!!j;reading.brief=live&&going&&!j&&!s[29]
 reading.late=late>0;reading.letter=letter;reading.line=above(limit,nowMs)
 strap(reading)
 nextPlate(next,letter)
 notches(nowMs)
 card()
 const call=live&&app.lessonAt>=0?coach(app.lessonAt,app.course,s).replace(/[.。]$/,''):''
 if(live&&app.lessonAt>=0)trainer.hear(call)
 // Where the trainer speaks in the lessons stands which way to go when he has left the line.
 const lost=marks&&g&&!j&&app.lessonAt<0?steerCue(app.course,g):''
 const cue:[string,string,boolean?]|undefined=!live?undefined:j?aids()<2?testCue():undefined:marks&&g?rideCue(g,next):undefined
 // In a lesson the trainer speaks, and the page does not say it a second time.
 const ready=!!cue?.[2],now=cue&&!(cue[0]?call.includes('{'+cue[0]+'}'):call)?cue[0]?hint(cue[0])+cue[1]:`<span class="said">${cue[1]}</span>`:''
 const words=!live||j||app.lessonAt>=0?now:line.look(now,s[0]/120,s[19]>=0)
 if(words!==app.shown){
  if(dom.cue){dom.cue.innerHTML=ofHorse(words);dom.cue.className=ready?'ready':'';lastCueReady=ready}
  app.shown=words
 }else if(ready!==lastCueReady&&dom.cue){
  lastCueReady=ready;dom.cue.className=ready?'ready':''
 }
 const reached=marks&&!!near?.ready&&near.last&&aids()===1
 if(reached&&!app.lastReady){if(app.cfg.beeps)app.audio.note(793,.036,.131);rumble(input.motor,'spot',app.cfg.rumble)}
 app.lastReady=Number(reached)
 const note=nowMs<app.noticeUntil?app.modeHint:lost||ofHorse(spoken(call))
 if(note!==shownNote&&dom.note){
  dom.note.innerHTML=shownNote=note
  const isCall=!!(call||lost)&&nowMs>=app.noticeUntil
  if(isCall!==lastNoteCall){lastNoteCall=isCall;dom.note.classList.toggle('call',isCall)}
 }
 if(captionUntil&&nowMs>captionUntil){if(dom.caption)dom.caption.textContent='';captionUntil=0}
 // Never two lines on top of each other, and none in the last strides before a fence: one-line.ts.
 const still=live&&!j?silent(s,app.run.sinceTouchdown()):''
 let one:string|undefined
 if(live&&!j){
  if(dom.lower&&dom.lower.childElementCount>1&&(!dom.word||!dom.word.isConnected))dom.word=document.getElementById('word')
  asked.note=!!note;asked.word=!!dom.word&&dom.word.classList.contains('show');asked.cue=!!words
  asked.teaches=trains(app.lessonAt,s[24],still);asked.jump=ready;asked.wrong=!!lost&&goBack()
  one=lineOf(asked,still)
 }
 if(one===undefined){if(lastLineSet){lastLineSet=false;lastLine=undefined;delete screenHud.dataset.line}}
 else if(!lastLineSet||lastLine!==one){lastLineSet=true;lastLine=one;screenHud.dataset.line=one}
 const isQuiet=!!still
 if(isQuiet!==lastQuiet){lastQuiet=isQuiet;screenHud.classList.toggle('quiet',isQuiet)}
 const radar=dom.radar,plan=mapOn(app.course.mode,app.cfg)&&aids()<2&&app.lessonAt<0
 if(radar){
  const rHidden=!plan
  if(rHidden!==lastRadarHidden){lastRadarHidden=rHidden;radar.hidden=rHidden}
  if(plan&&j)testPlan(j,s,letter??letterAhead())
  else if(plan)courseMap(app.course,app.run.path,s,app.run.rec.events,next,!!app.run.rec.wide,live?app.ghostPose:undefined,app.run.j)
 }
}
// The marks that live in the picture: the number over the next fence and the
// take-off spot. They are set after the frame is drawn, from its own camera.
export function drawMarks(dt:number){
 stand(dt);beatMark();nearFence(app.view.camera)
 const s=app.run.s,on=app.screen==='riding'&&app.hud&&app.cfg.cues&&aids()<2&&!app.run.judge&&!app.photo
 const wide=app.opening&&s[5]===0
 app.view.takeOff(app.course,s,on&&aids()===1?near:undefined,dt)
 const number=shows('number',app.cfg)
 if(!on||!number||wide||s[29]||app.cam===4){hideMark();return}
 const split=s[25]>=0&&app.course.g[s[24]+1]?.alt
 const i=s[25]<0?0:s[24]+(split&&(app.run.rec.wide||s[20]===s[24]+1)?1:0)
 if(s[19]>.05&&s[19]<.75&&s[24]===s[34]){hideMark();return}
 mark(app.course,i,s,app.view.camera,near&&near.index===i?near:undefined)
}
// The plate for the next fence. In a replay, behind the finish and in the first lesson there is none.
function nextPlate(next:number,letter?:string){
 const s=app.run.s,j=app.run.judge,e=dom.nextup;if(!e)return
 if(app.run.replaying||s[29]||app.course.g.length<5&&!j||app.lessonAt===0||!shows('next',app.cfg)){
  if(lastNextupHidden!==true){lastNextupHidden=true;e.hidden=true}
  return
 }
 lastNextupHidden=null
 if(j)nextMove(j,letter??letterAhead());else nextUp(app.course,app.run.path,app.run.j,s,next,!!app.run.rec.wide,near)
}
// Where a dressage test goes next: the letter at the end of this movement.
function letterAhead(){
 const m=app.run.judge!.m,end=m?.path.at(-1);if(!end)return 'X'
 let best=Math.hypot(end[0],end[1]-30),name='X'
 for(const [t,x,y] of letters){const d=Math.hypot(end[0]-x,end[1]-y);if(d<best){best=d;name=t}}
 return name
}
// The line over the strap: the gap for its three seconds, in the first seconds
// what there is to beat, in the last ones what the clock allows. The page before
// the ride has said the time allowed.
function above(limit:number,nowMs:number):Line|undefined{
 const s=app.run.s,j=app.run.judge,live=!app.run.replaying,xc=app.course.mode===2
 if(j){
  if(live&&marked&&nowMs<marked.until)return marked
  aboveLine.tone=undefined
  if(app.course.id==='music'&&s[25]>=0){aboveLine.text=parts[partOf(j.index)].title;aboveLine.value='96 BPM';return aboveLine}
  aboveLine.text=tr`Movement`;aboveLine.value=Math.min(j.index+1,j.moves.length)+'/'+j.moves.length;return aboveLine
 }
 // While he pulls up the strap says what the time is worth.
 if(live&&s[29]===1){
  const h=shows('gap',app.cfg)?homeLine(app.run):undefined
  if(h)return h
  if(limit&&xc){aboveLine.tone=undefined;aboveLine.text=tr`Time allowed`;aboveLine.value=allowed(app.course).replace(/ s$/,'');return aboveLine}
  return undefined
 }
 const gap=live&&shows('gap',app.cfg)?gapLine():undefined
 if(gap)return gap
 const turn=live&&shows('gap',app.cfg)?ownTurn():undefined
 if(turn)return turn
 if(limit&&limit-s[26]<10&&s[26]<limit+3&&!s[29]){aboveLine.tone=undefined;aboveLine.text=tr`Time allowed`;aboveLine.value=allowed(app.course).replace(/ s$/,'');return aboveLine}
 if(!live||s[29])return
 // It stays there for the whole round. Whose it is stands there until the start line.
 const first=leader()
 if(first){
  aboveLine.tone=undefined
  aboveLine.text=first.own?tr`Your best round`:s[25]>=0&&s[26]>4?tr`To beat`:tr`To beat: ${rider(first.name)}`
  aboveLine.value=(first.faults||!xc&&!clocked()&&!first.own?(first.faults??0)+' / ':'')+watch(first.time,xc)
  return aboveLine
 }
}
onRide({begin:openGap,event:(e,run,live)=>{if(live)hearGap(e,run)}})
// The keys of the aids that the coach of a dressage test names, web/interface/court-cue.ts.
const presses:Record<Aid,string>={legs:'jump',reins:'collect',back:'down',forward:'up',lead:'lead',left:'left',right:'right',legL:'latL',legR:'latR',reinL:'short',reinR:'long'}
let coachOf=new Coach(),halting=new Halting(),coached:unknown
const figureFree=(special:number)=>special!==1
function setCue(a:string,b:string,ready?:boolean):[string,string,boolean?]{
 cueTuple[0]=a;cueTuple[1]=b;cueTuple[2]=ready;return cueTuple
}
function testCue():[string,string,boolean?]|undefined{
 const s=app.run.s,j=app.run.judge!
 if(j.done)return
 if(coached!==app.run){coached=app.run;coachOf=new Coach();halting=new Halting()}
 let c0='',c1=spoken(j.m.aid)
 // Too far from the letter nobody counts, so he is told to go back to it.
 const past=j.still&&figureFree(j.m.special)?(s[1]-j.m.path[0][0])*Math.sin(s[3])+(s[2]-j.m.path[0][1])*Math.cos(s[3]):0
 if(j.still){
  if(j.hold>=j.holdGoal){c0='jump';c1=tr`Salute`}
  else if(past>9){c0='';c1=tr`Past X. Ride round and halt there`}
  else if(past>(j.revision<4?1.7:4.8)){c0=input.device==='pad'?'back':'down';c1=tr`Hold to step back to X`}
  else if(s[4]>.01){c0='halt';c1=tr`Halt at X`}
  else{c0='';c1=tr`Hold still, ${Math.ceil(3-j.hold/120)} s`}
 }
 const own=input.saddle()?.test,figure=j.m.special
 if(figure===1){const n=Math.max(0,Math.ceil((j.holdGoal-j.hold)/120));c0=own?'':'jump';c1=own?tr`Piaffe ${n} s`:tr`Hold, Piaffe ${n} s`}
 const away=own&&j.still&&figure!==1?coachOf.ask(s,j):undefined
 if(away){c0='';c1=away.aids.map(k=>hint(presses[k])).join('')+away.text}
 if(own&&(!j.still||figure===1&&s[45]!==1)){
  const told=coachOf.ask(s,j)
  c0='';c1=told?told.aids.map(k=>hint(presses[k])).join('')+told.text:figure?'':c1
 }else if(s[6]!==j.m.gait&&!j.still){c0=s[6]<j.m.gait?'up':'down';c1=gait[j.m.gait]}
 if(halting.shows(s,j)){c0='halt';c1=tr`Halt at X`}
 return setCue(c0,c1,j.still&&figure!==1&&j.hold>=j.holdGoal)
}
let eyes=new Eye(),eyeOf:unknown // sees the distance, one for each round
// What an aid is called when the rider has not found it yet.
let quiet=new Quiet({leg:0,hand:0,turn:0}),quietOf:unknown,word=new Word(),nudge=new Nudge
const line=new Linger
const better={soon:tr`Later`,late:tr`Sooner`,held:tr`Shorter`}
function fillHelp(n:number):Assists{
 helpScratch.eye=(n%3) as 0|1|2
 helpScratch.takeOff=(Math.floor(n/3)&1)===1
 helpScratch.balance=(Math.floor(n/6)&1)===1
 helpScratch.seat=(Math.floor(n/12)&1)===1
 helpScratch.turn=n>=24
 return helpScratch
}
function aidCue(next:number):[string,string,boolean?]|undefined{
 const run=app.run
 if(quietOf!==run){
  quietOf=run
  // A horse with a body of his own is answered in another way, so what was learned before him counts for less.
  const mine=run.version>=ownBody,before=app.disk.rides.filter(r=>r.version>=(mine?ownBody:realAids)&&r.steps.length>200).length
  const country=app.disk.rides.filter(r=>r.version===run.version&&r.c.mode===2&&r.steps.length>200).length
  quiet=new Quiet({...before>2?{leg:3,hand:3,turn:3}:quiet.known,...country>2?{gallop:3,check:3}:{gallop:quiet.known.gallop,check:quiet.known.check}});word=new Word(run.version);nudge=new Nudge
 }
 // In a lesson that is hers to say.
 if(app.lessonAt>=0)return
 const help=fillHelp(helpNow(run)),own=run.version>=ownBody&&!help.takeOff,ask=quiet.ask(app.course,run.s,next,help,run.version>=30&&app.course.mode!==2),beside=own?word.look(run.s,run.rec.steps):undefined
 const told=nudge.look(run.s,own&&ask==='leg'&&!teaching()&&!running())
 if(told==='well')return setCue('',tr`That’s it`)
 if(beside&&!beating()&&(!ask||ask==='hands'))return setCue('jump',better[beside])
 switch(ask){
  case 'back':return setCue(input.device==='pad'?'back':'down',tr`Hold to step back`)
  case 'canter':return setCue(canterKey(run,input.device==='pad'),tr`Canter`)
  // Where he is a body: up in the stirrups with longer reins, and the leg. The help with the leg does it for who leans forward.
  case 'gallop':return own?run.s[St.Perch]<2?setCue('seatUp',tr`Stand in the stirrups`):run.s[St.Rein]>-1?setCue('reinOut',tr`Longer reins`):setCue('jump',tr`Squeeze, and he gallops`):run.version>=ownBody?setCue('up',tr`Gallop`):setCue('',hint('up')+hint('jump')+tr`Gallop`)
  case 'check':return help.takeOff?setCue('down',tr`Slow down`):run.s[St.Perch]>1?setCue('seatIn',tr`Sit down`):run.s[St.Rein]<0?setCue('reinIn',tr`Shorter reins`):setCue('collect',tr`Pull, then let go`)
  case 'leg':return own?told?setCue('jump',tr`One squeeze a stride`):undefined:beating()?undefined:setCue('jump',help.takeOff?tr`Squeeze`:tr`Squeeze as the shoulders lift`)
  case 'hands':return setCue('collect',tr`Pull, then let go`)
  case 'turn':{const right=run.s[14]>0;return setCue('',hint(right?'latR':'latL')+hint(right?'short':'long')+(right?tr`Right leg, left rein`:tr`Left leg, right rein`))}
 }
}
function rideCue(g:Course['g'][number],next:number):[string,string,boolean?]|undefined{
 const s=app.run.s,xc=app.course.mode===2,timed=challenge(app.course)
 if(app.run.version>=realAids)return aidCue(next)
 if(!(s[2]>-61||xc))return
 const long=input.held.has('long')||input.triggers>.5,held=long?1:input.held.has('short')?-1:0
 if(eyeOf!==app.run){eyeOf=app.run;eyes=new Eye()}
 const hands=(input.held.has('up')||input.triggers>0)&&(input.held.has('collect')||input.pressure>0)
 const {ask,way,side,fill}=cueOf(app.course,s,near,next,eyes.look(s,held,app.run.rec.help%3),hands)
 const zone=timed&&s[25]>=0?paceSections(app.course,app.run.path)[app.run.j]:Pace.Cruise
 if(ask==='back')return setCue('down',tr`Hold to step back`)
 if(ask==='canter')return setCue('up',tr`Canter`)
 if(ask==='gallop')return setCue('up',tr`Gallop`)
 if(timed&&(s[20]>0&&s[20]!==s[24]&&s[21]<7||g.part>1))return
 if(ask==='jump'||ask==='soon')return aids()===0||s[23]>0||app.streak>2?undefined:setCue('jump',tr`Jump`,ask==='jump')
 // At most two things at once: the line first, then the distance, then the power.
 const parts:string[]=[],steer=side<0?'left':side>0?'right':''
 if(steer&&!(aids()===0&&app.run.follow))parts.push(hint(steer)+tr`Straighten`)
 // A screen without keys has nothing to change the stride with.
 if(way&&!timed&&input.device!=='touch')parts.push(hint(way>0?'long':'short')+(way>0?tr`Lengthen`:tr`Shorten`))
 if(ask==='power')parts.push(hint('up')+(app.run.gives&&app.run.version>=30?'':hint('collect'))+(fill<.99?tr`Build power`:tr`Hold it`))
 if(ask==='forward')parts.push(hint('up')+tr`Forward`)
 if(parts.length)return setCue('',parts.slice(0,2).join('&emsp;'))
 if(zone===Pace.Extend)return long?undefined:setCue('long',tr`Lengthen`)
 if(zone===Pace.Settle)return long?setCue('long',tr`Release`):undefined
 if(ask==='collect')return setCue('collect',tr`Collect`)
}
function replayMoment(){
 const s=app.run.s,j=app.run.judge,evs=app.run.rec.events
 let at:RideEvent|undefined
 for(let i=evs.length-1;i>=0;i--){const e=evs[i];if(e.tick<=s[0]&&e.type<=16&&((REPLAY_MASK>>>e.type)&1)){at=e;break}}
 let momentText=at&&s[0]-at.tick<165?eventLabel(at):gait[s[6]]+', '+s[4].toFixed(1)+' m/s'
 const recId=app.run.rec.id
 if((recId==='push'||recId==='stance'||recId==='extension')&&dom.insight){
  const t=s[0],mask=s[15]&5
  const support=mask===5?tr`Both hind feet`:mask===1?tr`Left hind`:mask===4?tr`Right hind`:tr`Hind feet clear`
  const ins=mask?tr`${support} grounded`:support
  if(ins!==lastInsight){lastInsight=ins;dom.insight.textContent=ins}
  if(recId==='extension'){
   const step=t<355?gait[s[6]]:t<368?tr`Extend`:t<420?tr`Gallop`:t<425?tr`Last stride`:t===425?tr`Takeoff`:t<429?tr`Push off`:t<476?tr`Rise`:t<527?tr`Over fence 1`:tr`Landing`
   momentText=t+', '+step
  }else if(recId==='stance'){
   const step=t<721?tr`Canter`:t<781?tr`Approach`:t===781?tr`Takeoff`:t<790?tr`Push off`:t<828?tr`Rise`:t<875?tr`Over the vertical`:tr`Landing`
   momentText=t+', '+step
  }else if(t>=990&&t<1160){
   const step=t<1018?tr`Approach`:t===1018?tr`Jump aid`:t<1050?tr`Final stride`:t===1050?tr`Takeoff`:t<1056?tr`Push off`:t<1096?tr`Rising`:t<1138?tr`Over fence 5`:tr`Landing`
   momentText=t+', '+step
  }
 }
 if(recId==='orion'){
  const t=s[0]
  const step=t<1014?tr`Approach`:t<1023?tr`Right fore down`:t<1029?tr`Heel rising`:t===1029?tr`Toe support`:t<1044?tr`Release`:t<1073?tr`Gather`:tr`Takeoff`
  if(t>=985&&t<1083)momentText=t+', '+step
 }
 if(j&&j.saluteTick>=0){
  const age=s[0]-j.saluteTick
  if(age<192)momentText=j.done?tr`Final salute`:age<39?tr`Gather reins`:age<67?tr`Release right hand`:age<129?tr`Salute`:tr`Retake contact`
 }
 if(momentText!==lastMoment&&dom.moment){lastMoment=momentText;dom.moment.textContent=momentText}
 const seekVal=String(s[0])
 if(seekVal!==lastSeek&&dom.seek){lastSeek=seekVal;dom.seek.value=seekVal}
 const clockVal=minutes(s[0]/120)+' / '+minutes(app.run.rec.ticks/120)
 if(clockVal!==lastReplayClock&&dom.replayclock){lastReplayClock=clockVal;dom.replayclock.textContent=clockVal}
}
// What the buttons do.
on('hud',()=>{app.hud=!app.hud;updateHud();if(el('lesson'))el('lesson').classList.toggle('below',app.hud)})
