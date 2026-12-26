import {say,tr} from '../../../content/text'

import {Course,label,len} from '../../../content/courses'
import {Pace,challenge,paceSections} from '../../../content/pace'
import {canFilm} from '../../clip'
import {coach,lessonTitle} from '../../coach'
import {St,unpackAssists} from '../../../content/ride-events'
import {rumble} from '../../haptics'
import {hideMark,mark} from '../../marker'
import {watch} from '../../interface/ahead'
import {card,cardHtml,freshCard} from '../../interface/card'
import {gapLine,homeLine,hearGap,leader,openGap} from '../../interface/gap'
import {courseMap,mapHtml} from '../../interface/course-map'
import {mapOn,shows} from '../../interface/shown'
import {Notches,drawSign} from '../../interface/notch'
import {restart,strap,strapHtml,type Line} from '../../interface/strap'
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
import {lineOf,quiet as silent,trains} from '../../interface/one-line'
import {nearFence} from '../../interface/near-fence'
import {beatMark,beating,running,teaching} from '../../interface/beat-mark'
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
// In a dressage test each leg counts, and nobody asks for a gait.
const touch=()=>input.saddle()?.test?[['left','◀'],['right','▶'],['latL',tr`Left leg`],['latR',tr`Right leg`],['collect',tr`Reins`],['lead','X'],['jump',tr`Leg`]]:app.run.version<realAids||app.run.judge?[['left','◀'],['right','▶'],['down','−'],['up','+'],['collect',tr`Collect`],['jump',app.run.judge?tr`Prepare`:tr`Jump`]]:[['left','◀'],['right','▶'],['down','−'],['up','+'],['collect',tr`Reins`],['jump',tr`Leg`]]
export function hudView(replay=false){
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
 replaySize.disconnect();app.bottomInset=0;app.shown='';hideMark();restart();forgetNext();wearTeam(mountOf(app.course,app.horse))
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
 if(!app.cfg.captions||!el('caption'))return
 el('caption').textContent=txt;captionUntil=performance.now()+1900
}
let near:ReturnType<typeof approach>
// Reins and seat a notch at a time: only where the riding knows them, and only with all graphics on.
let watched=new Notches(),watchedOf:unknown
function notches(){
 const run=app.run,s=run.s
 if(watchedOf!==run){watchedOf=run;watched=new Notches()}
 const on=!run.replaying&&run.version>=ownBody&&!run.judge?watched.look({rein:Math.round(s[St.Rein]),seat:Math.round(s[St.Perch])},k=>input.held.get(k),performance.now()):undefined
 drawSign(app.cfg.hud===0?on:undefined,app.cfg,hint,settings)
}
// Who the aids are for: the lesson is always ridden with the marks on.
export const aids=()=>app.run.replaying?stepOf(app.run.rec):app.lessonAt>=0?1:app.cfg.help
export function updateHud(){
 if(!el('hud'))return
 const s=app.run.s,j=app.run.judge,courseTime=s[26],live=!app.run.replaying,marks=live&&aids()<2&&app.cfg.cues
 const split=s[25]>=0&&app.course.g[s[24]+1]?.alt
 const next=s[25]<0?0:s[24]+(split&&(app.run.rec.wide||s[20]===s[24]+1)?1:0),g=app.course.g[next]
 const screenHud=el('hud')
 screenHud.hidden=!app.hud||live&&app.cfg.hud===2
 screenHud.dataset.pace=s[4].toFixed(1)
 let fault=j?j.marks.length?app.run.score.toFixed(1)+'%':'–':String(+s[27].toFixed(1)),extra=0
 // Against the clock a rail is four seconds, on the watch and beside it.
 if(clocked()){extra=owed(app.run.rec.events.filter(e=>e.tick<=s[0]));fault=extra?'+'+extra:'0'}
 const clock=timeOf(app.course,courseTime+extra)
 app.view.land.board(clock,fault,boardLine(),j?tr`MOVEMENT  ${Math.min(j.index+1,j.moves.length)}`:s[29]===1?tr`FINISH`:tr`NEXT   ${(g?label(g):tr`FINISH`)}`)
 if(app.screen==='replay')replayMoment()
 near=j?undefined:approach(app.course,s)
 if(screenHud.hidden)return
 screenHud.classList.toggle('no-strap',!shows('strap',app.cfg));screenHud.classList.toggle('no-next',!shows('next',app.cfg));screenHud.classList.toggle('no-word',!shows('word',app.cfg))
 // Whoever reads what is said, because he does not hear it, reads all of it.
 screenHud.classList.toggle('read',app.cfg.captions||app.cfg.mute||!app.cfg.voiceMix)
 const limit=!j&&s[31]>0&&!clocked()?s[31]:0,late=limit?courseTime-limit:0,going=s[25]>=0
 strap({seconds:courseTime+extra,running:!s[29]&&going,minutes:app.course.mode===2,fault,points:j?0:clocked()?extra:s[27],score:!!j,brief:live&&going&&!j&&!s[29],
  late:late>0,...(j?{letter:letterAhead()}:{}),line:above(limit)})
 nextPlate(next)
 notches()
 card()
 const call=live&&app.lessonAt>=0?coach(app.lessonAt,app.course,s).replace(/[.。]$/,''):''
 if(live&&app.lessonAt>=0)trainer.hear(call)
 // Where the trainer speaks in the lessons stands which way to go when he has left the line.
 const lost=marks&&g&&!j&&app.lessonAt<0?steerCue(app.course,g):''
 const cue:[string,string,boolean?]|undefined=!live?undefined:j?aids()<2?testCue():undefined:marks&&g?rideCue(g):undefined
 // In a lesson the trainer speaks, and the page does not say it a second time.
 const ready=!!cue?.[2],now=cue&&!(cue[0]?call.includes('{'+cue[0]+'}'):call)?cue[0]?hint(cue[0])+cue[1]:`<span class="said">${cue[1]}</span>`:''
 const words=!live||j||app.lessonAt>=0?now:line.look(now,s[0]/120,s[19]>=0)
 if(words!==app.shown){el('cue').innerHTML=ofHorse(words);el('cue').className=ready?'ready':'';app.shown=words}
 const reached=marks&&!!near?.ready&&near.last&&aids()===1
 if(reached&&!app.lastReady){if(app.cfg.beeps)app.audio.note(793,.036,.131);rumble(input.motor,'spot',app.cfg.rumble)}
 app.lastReady=Number(reached)
 const note=performance.now()<app.noticeUntil?app.modeHint:lost||ofHorse(spoken(call))
 if(note!==shownNote){el('note').innerHTML=shownNote=note;el('note').classList.toggle('call',!!(call||lost)&&performance.now()>=app.noticeUntil)}
 if(captionUntil&&performance.now()>captionUntil){el('caption').textContent='';captionUntil=0}
 // Never two lines on top of each other, and none in the last strides before a fence: one-line.ts.
 const still=live&&!j?silent(s,app.run.sinceTouchdown()):'',one=live&&!j?lineOf({note:!!note,word:!!el('word')?.classList.contains('show'),cue:!!words,teaches:trains(app.lessonAt,s[24],still),jump:ready,wrong:!!lost&&goBack()},still):undefined
 if(one===undefined)delete screenHud.dataset.line;else if(screenHud.dataset.line!==one)screenHud.dataset.line=one
 screenHud.classList.toggle('quiet',!!still)
 const radar=el('radar'),plan=mapOn(app.course.mode,app.cfg)&&aids()<2&&app.lessonAt<0
 radar.hidden=!plan
 if(plan&&j)testPlan(j,s,letterAhead())
 else if(plan)courseMap(app.course,app.run.path,s,app.run.rec.events,next,!!app.run.rec.wide,live?app.ghostPose:undefined,app.run.j)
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
let shownNote=''
// The plate for the next fence. In a replay, behind the finish and in the first lesson there is none.
function nextPlate(next:number){
 const s=app.run.s,j=app.run.judge,e=el('nextup');if(!e)return
 if(app.run.replaying||s[29]||app.course.g.length<5&&!j||app.lessonAt===0||!shows('next',app.cfg)){e.hidden=true;return}
 if(j)nextMove(j,letterAhead());else nextUp(app.course,app.run.path,app.run.j,s,next,!!app.run.rec.wide,near)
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
function above(limit:number):Line|undefined{
 const s=app.run.s,j=app.run.judge,live=!app.run.replaying,xc=app.course.mode===2
 if(j){
  if(live&&marked&&performance.now()<marked.until)return marked
  if(app.course.id==='music'&&s[25]>=0)return {text:parts[partOf(j.index)].title,value:'96 BPM'}
  return {text:tr`Movement`,value:Math.min(j.index+1,j.moves.length)+'/'+j.moves.length}
 }
 // While he pulls up the strap says what the time is worth.
 if(live&&s[29]===1)return shows('gap',app.cfg)&&homeLine(app.run)||(limit&&xc?{text:tr`Time allowed`,value:allowed(app.course).replace(/ s$/,'')}:undefined)
 const gap=live&&shows('gap',app.cfg)?gapLine():undefined
 if(gap)return gap
 const turn=live&&shows('gap',app.cfg)?ownTurn():undefined
 if(turn)return turn
 if(limit&&limit-s[26]<10&&s[26]<limit+3&&!s[29])return {text:tr`Time allowed`,value:allowed(app.course).replace(/ s$/,'')}
 if(!live||s[29])return
 // It stays there for the whole round. Whose it is stands there until the start line.
 const first=leader()
 if(first)return {text:first.own?tr`Your best round`:s[25]>=0&&s[26]>4?tr`To beat`:tr`To beat: ${rider(first.name)}`,value:(first.faults||!xc&&!clocked()&&!first.own?(first.faults??0)+' / ':'')+watch(first.time,xc)}
}
onRide({begin:openGap,event:(e,run,live)=>{if(live)hearGap(e,run)}})
// The keys of the aids that the coach of a dressage test names, web/interface/court-cue.ts.
const presses:Record<Aid,string>={legs:'jump',reins:'collect',back:'down',forward:'up',lead:'lead',left:'left',right:'right',legL:'latL',legR:'latR',reinL:'short',reinR:'long'}
let coachOf=new Coach(),halting=new Halting(),coached:unknown
const figureFree=(special:number)=>special!==1
function testCue():[string,string,boolean?]|undefined{
 const s=app.run.s,j=app.run.judge!
 if(j.done)return
 if(coached!==app.run){coached=app.run;coachOf=new Coach();halting=new Halting()}
 let cue:[string,string]=['',spoken(j.m.aid)]
 // Too far from the letter nobody counts, so he is told to go back to it.
 const past=j.still&&figureFree(j.m.special)?(s[1]-j.m.path[0][0])*Math.sin(s[3])+(s[2]-j.m.path[0][1])*Math.cos(s[3]):0
 if(j.still)cue=j.hold>=j.holdGoal?['jump',tr`Salute`]:past>9?['',tr`Past X. Ride round and halt there`]:past>(j.revision<4?1.7:4.8)?[input.device==='pad'?'back':'down',tr`Hold to step back to X`]:s[4]>.01?['halt',tr`Halt at X`]:['',tr`Hold still, ${Math.ceil(3-j.hold/120)} s`]
 const own=input.saddle()?.test,figure=j.m.special
 if(figure===1){const n=Math.max(0,Math.ceil((j.holdGoal-j.hold)/120));cue=own?['',tr`Piaffe ${n} s`]:['jump',tr`Hold, Piaffe ${n} s`]}
 const away=own&&j.still&&figure!==1?coachOf.ask(s,j):undefined
 if(away)cue=['',away.aids.map(k=>hint(presses[k])).join('')+away.text]
 if(own&&(!j.still||figure===1&&s[45]!==1)){
  const told=coachOf.ask(s,j)
  cue=['',told?told.aids.map(k=>hint(presses[k])).join('')+told.text:figure?'':cue[1]]
 }else if(s[6]!==j.m.gait&&!j.still)cue=[s[6]<j.m.gait?'up':'down',gait[j.m.gait]]
 if(halting.shows(s,j))cue=['halt',tr`Halt at X`]
 return [cue[0],cue[1],j.still&&figure!==1&&j.hold>=j.holdGoal]
}
let eyes=new Eye(),eyeOf:unknown // sees the distance, one for each round
// What an aid is called when the rider has not found it yet.
let quiet=new Quiet({leg:0,hand:0,turn:0}),quietOf:unknown,word=new Word(),nudge=new Nudge
const line=new Linger
const better={soon:tr`Later`,late:tr`Sooner`,held:tr`Shorter`}
function aidCue(g:Course['g'][number]):[string,string,boolean?]|undefined{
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
 const help=unpackAssists(helpNow(run)),own=run.version>=ownBody&&!help.takeOff,ask=quiet.ask(app.course,run.s,app.course.g.indexOf(g),help,run.version>=30&&app.course.mode!==2),beside=own?word.look(run.s,run.rec.steps):undefined
 const told=nudge.look(run.s,own&&ask==='leg'&&!teaching()&&!running())
 if(told==='well')return ['',tr`That’s it`]
 if(beside&&!beating()&&(!ask||ask==='hands'))return ['jump',better[beside]]
 switch(ask){
  case 'back':return [input.device==='pad'?'back':'down',tr`Hold to step back`]
  case 'canter':return [canterKey(run,input.device==='pad'),tr`Canter`]
  // Where he is a body: up in the stirrups with longer reins, and the leg. The help with the leg does it for who leans forward.
  case 'gallop':return own?run.s[St.Perch]<2?['seatUp',tr`Stand in the stirrups`]:run.s[St.Rein]>-1?['reinOut',tr`Longer reins`]:['jump',tr`Squeeze, and he gallops`]:run.version>=ownBody?['up',tr`Gallop`]:['',hint('up')+hint('jump')+tr`Gallop`]
  case 'check':return help.takeOff?['down',tr`Slow down`]:run.s[St.Perch]>1?['seatIn',tr`Sit down`]:run.s[St.Rein]<0?['reinIn',tr`Shorter reins`]:['collect',tr`Pull, then let go`]
  case 'leg':return own?told&&['jump',tr`One squeeze a stride`]:beating()?undefined:['jump',help.takeOff?tr`Squeeze`:tr`Squeeze as the shoulders lift`]
  case 'hands':return ['collect',tr`Pull, then let go`]
  case 'turn':{const right=run.s[14]>0;return ['',hint(right?'latR':'latL')+hint(right?'short':'long')+(right?tr`Right leg, left rein`:tr`Left leg, right rein`)]}
 }
}
function rideCue(g:Course['g'][number]):[string,string,boolean?]|undefined{
 const s=app.run.s,xc=app.course.mode===2,timed=challenge(app.course)
 if(app.run.version>=realAids)return aidCue(g)
 if(!(s[2]>-61||xc))return
 const long=input.held.has('long')||input.triggers>.5,held=long?1:input.held.has('short')?-1:0
 if(eyeOf!==app.run){eyeOf=app.run;eyes=new Eye()}
 const hands=(input.held.has('up')||input.triggers>0)&&(input.held.has('collect')||input.pressure>0)
 const {ask,way,side,fill}=cueOf(app.course,s,near,app.course.g.indexOf(g),eyes.look(s,held,unpackAssists(app.run.rec.help).eye),hands)
 const zone=timed&&s[25]>=0?paceSections(app.course,app.run.path)[app.run.j]:Pace.Cruise
 if(ask==='back')return ['down',tr`Hold to step back`]
 if(ask==='canter')return ['up',tr`Canter`]
 if(ask==='gallop')return ['up',tr`Gallop`]
 if(timed&&(s[20]>0&&s[20]!==s[24]&&s[21]<7||g.part>1))return
 if(ask==='jump'||ask==='soon')return aids()===0||s[23]>0||app.streak>2?undefined:['jump',tr`Jump`,ask==='jump']
 // At most two things at once: the line first, then the distance, then the power.
 const parts:string[]=[],steer=side<0?'left':side>0?'right':''
 if(steer&&!(aids()===0&&app.run.follow))parts.push(hint(steer)+tr`Straighten`)
 // A screen without keys has nothing to change the stride with.
 if(way&&!timed&&input.device!=='touch')parts.push(hint(way>0?'long':'short')+(way>0?tr`Lengthen`:tr`Shorten`))
 if(ask==='power')parts.push(hint('up')+(app.run.gives&&app.run.version>=30?'':hint('collect'))+(fill<.99?tr`Build power`:tr`Hold it`))
 if(ask==='forward')parts.push(hint('up')+tr`Forward`)
 if(parts.length)return ['',parts.slice(0,2).join('&emsp;')]
 if(zone===Pace.Extend)return long?undefined:['long',tr`Lengthen`]
 if(zone===Pace.Settle)return long?['long',tr`Release`]:undefined
 if(ask==='collect')return ['collect',tr`Collect`]
}
function replayMoment(){
 const s=app.run.s,j=app.run.judge
 let at:RideEvent|undefined
 for(let i=app.run.rec.events.length-1;i>=0;i--){const e=app.run.rec.events[i];if(e.tick<=s[0]&&[3,4,5,6,7,8,9,12,14,15,16].includes(e.type)){at=e;break}}
 el('moment').textContent=at&&s[0]-at.tick<165?eventLabel(at):gait[s[6]]+', '+s[4].toFixed(1)+' m/s'
 if((app.run.rec.id==='push'||app.run.rec.id==='stance'||app.run.rec.id==='extension')&&el('insight')){
  const t=s[0],mask=s[15]&5
  const support=mask===5?tr`Both hind feet`:mask===1?tr`Left hind`:mask===4?tr`Right hind`:tr`Hind feet clear`
  el('insight').textContent=mask?tr`${support} grounded`:support
  if(app.run.rec.id==='extension'){
   const step=t<355?gait[s[6]]:t<368?tr`Extend`:t<420?tr`Gallop`:t<425?tr`Last stride`:t===425?tr`Takeoff`:t<429?tr`Push off`:t<476?tr`Rise`:t<527?tr`Over fence 1`:tr`Landing`
   el('moment').textContent=t+', '+step
  }else if(app.run.rec.id==='stance'){
   const step=t<721?tr`Canter`:t<781?tr`Approach`:t===781?tr`Takeoff`:t<790?tr`Push off`:t<828?tr`Rise`:t<875?tr`Over the vertical`:tr`Landing`
   el('moment').textContent=t+', '+step
  }else if(t>=990&&t<1160){
   const step=t<1018?tr`Approach`:t===1018?tr`Jump aid`:t<1050?tr`Final stride`:t===1050?tr`Takeoff`:t<1056?tr`Push off`:t<1096?tr`Rising`:t<1138?tr`Over fence 5`:tr`Landing`
   el('moment').textContent=t+', '+step
  }
 }
 if(app.run.rec.id==='orion'){
  const t=s[0]
  const step=t<1014?tr`Approach`:t<1023?tr`Right fore down`:t<1029?tr`Heel rising`:t===1029?tr`Toe support`:t<1044?tr`Release`:t<1073?tr`Gather`:tr`Takeoff`
  if(t>=985&&t<1083)el('moment').textContent=t+', '+step
 }
 if(j&&j.saluteTick>=0){
  const age=s[0]-j.saluteTick
  if(age<192)el('moment').textContent=j.done?tr`Final salute`:age<39?tr`Gather reins`:age<67?tr`Release right hand`:age<129?tr`Salute`:tr`Retake contact`
 }
 ;(el('seek') as HTMLInputElement).value=String(s[0]);el('replayclock').textContent=minutes(s[0]/120)+' / '+minutes(app.run.rec.ticks/120)
}
// What the buttons do.
on('hud',()=>{app.hud=!app.hud;updateHud();if(el('lesson'))el('lesson').classList.toggle('below',app.hud)})
