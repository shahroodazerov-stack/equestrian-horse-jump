import {say,tr} from '../../../content/text'

import {Course,label,len,progressAt} from '../../../content/courses'
import {Pace,challenge,paceSections} from '../../../content/pace'
import {canFilm} from '../../clip'
import {coach,lessonTitle} from '../../coach'
import {unpackAssists} from '../../../content/ride-events'
import {rumble} from '../../haptics'
import {map} from '../../map'
import {hideMark,mark} from '../../marker'
import {condition,conditionHtml,placeCondition} from '../../interface/condition'
import {watch} from '../../interface/ahead'
import {card,cardHtml,freshCard} from '../../interface/card'
import {gapLine,hearGap,leader,openGap} from '../../interface/gap'
import {clearNext,nextHtml,nextup} from '../../interface/nextup'
import {mapOn,shows} from '../../interface/shown'
import {restart,strap,strapHtml,type Line} from '../../interface/strap'
import {clip} from '../../mesh'
import {aidsOf,helpNow} from '../../interface/aids'
import {stand} from '../../interface/tell'
import {cameras} from '../../scene'
import {phrase} from '../../score'
import {RideEvent,gait} from '../../sim'
import {approach} from '../../stride'
import {ownBody,realAids} from '../../ride/core'
import {Eye,Quiet,cueOf} from '../../ride/cue'
import {stepOf} from '../../ride/help'
import {announce,btn,el,only,ui} from '../../ui'
import {on} from '../actions'
import {onRide} from './listen'
import {boardLine,colours,entrant,entryName,eventLabel,hint,spoken,time,titleOf,townOf} from '../format'
import {input} from '../input'
import {app,canvas} from '../state'
const replaySize=new ResizeObserver(([entry])=>{
 if(app.screen==='replay'&&entry.target.isConnected){
  app.bottomInset=clip(1-entry.target.getBoundingClientRect().top/innerHeight,0,.52)
  app.lastView=0
 }
})
const touch=()=>app.run.version<realAids||app.run.judge?[['left','◀'],['right','▶'],['down','−'],['up','+'],['collect',tr`Collect`],['jump',app.run.judge?tr`Prepare`:tr`Jump`]]:[['left','◀'],['right','▶'],['down','−'],['up','+'],['collect',tr`Reins`],['jump',tr`Leg`]]
export function hudView(replay=false){
 const p=entrant(),rec=app.run.rec,end=Math.max(1,rec.ticks)
 const buttons=app.run.version<realAids&&challenge(app.course)?[...touch().slice(0,4),['long',tr`Lengthen`],...touch().slice(4)]:touch(),button=([id,name]:string[])=>`<button data-held="${id}">${name}</button>`
 const info=`<div class="hud" id="hud">${replay?'':`<div class="corner">${only('pause','pause',tr`Pause`)}</div>${cardHtml()}`}
 <div id="note"></div><div id="mark" hidden aria-hidden="true"></div>
 <div id="prompt"><div id="cue"></div><div id="bar" hidden><i></i></div></div>
 ${strapHtml(colours(p.team),p.team,p.name,entryName(app.course,app.horse),!!app.run.judge)}
 ${replay?'':nextHtml+conditionHtml}
 <div id="caption" aria-hidden="true"></div><canvas id="radar" width="300" height="360" aria-label="${tr`Course map`}"></canvas></div>`
 const ticks=rec.events.filter(e=>e.type===3||e.type===7).map(e=>`<i style="left:${(100*e.tick/end).toFixed(2)}%"${rec.events.some(q=>[6,7,8,14].includes(q.type)&&q.index===e.index&&Math.abs(q.tick-e.tick)<140)?' class="bad"':''}>${app.course.g[e.index]?.part<2?app.course.g[e.index].num||'':''}</i>`).join('')
 ui.innerHTML=(replay?`<div class="ride-ui"><div class="inline"><b id="moment"></b><span class="tiny">${titleOf(app.course)}</span><span class="push" id="replayclock"></span></div>
 <div class="track">${ticks}<input id="seek" aria-label="${tr`Replay position`}" type="range" min="0" max="${rec.ticks}" value="0"></div>
 <div class="inline">${only('prev','prev',tr`Previous tick`)}${only('play','pause',tr`Play or pause`)}${only('next','next',tr`Next tick`)}
 <select id="speedplay" aria-label="${tr`Playback speed`}">${[.05,.25,.5,1,2].map(v=>'<option '+(v===1?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')}</select>${btn('cam','<kbd>C</kbd><span id="camname">'+camName()+'</span>','plain')}${btn('hud',`<kbd>U</kbd>${tr`Graphics`}`,'plain')}${btn('photo',`<kbd>P</kbd>${tr`Photo`}`,'plain')}${canFilm()?btn('clip',tr`Save clip`,'plain'):''}
 <select class="push" aria-label="${tr`Jump to moment`}" id="bookmark"><option value="-1">${tr`Moments`}</option>${rec.id==='salute'?[tr`Gather reins`,tr`Hand over`,tr`Salute`,tr`Retake`].map((m,i)=>'<option value="'+(rec.marks[1].tick+[0,34,86,161][i])+'">'+m+'</option>').join(''):''}${rec.events.filter(e=>[2,3,5,6,7,8,9,12,15].includes(e.type)).map(e=>'<option value="'+Math.max(0,e.tick-(e.type===12?4:45))+'">'+eventLabel(e)+'</option>').join('')}${rec.marks.map(m=>'<option value="'+Math.max(0,m.tick-300)+'">'+say(m.name)+'</option>').join('')}</select>${btn('back',`<kbd>${tr`Esc`}</kbd>${tr`Back`}`,'plain')}</div></div>`:'')+info+(replay?'':`<div class="touch"><div>${buttons.slice(0,2).map(button).join('')}</div><div>${buttons.slice(2,4).map(button).join('')}</div><div>${buttons.slice(4).map(button).join('')}</div></div>`)
 replaySize.disconnect();app.bottomInset=0;app.shown='';hideMark();restart();clearNext()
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
// Names a sound for players who cannot hear it.
let captionUntil=0
export function caption(txt:string){
 if(!app.cfg.captions||!el('caption'))return
 el('caption').textContent=txt;captionUntil=performance.now()+1900
}
let near:ReturnType<typeof approach>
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
 let fault=j?j.marks.length?app.run.score.toFixed(1)+'%':'–':String(+s[27].toFixed(1)),clock=time(courseTime)
 app.view.land.board(clock,fault,boardLine(),j?tr`MOVEMENT  ${Math.min(j.index+1,j.moves.length)}`:s[29]===1?tr`FINISH`:tr`NEXT   ${(g?label(g):tr`FINISH`)}`)
 if(app.screen==='replay')replayMoment()
 near=j?undefined:approach(app.course,s)
 if(screenHud.hidden)return
 screenHud.classList.toggle('no-strap',!shows('strap',app.cfg));screenHud.classList.toggle('no-word',!shows('word',app.cfg))
 const limit=!j&&s[31]>0?s[31]:0,late=limit?courseTime-limit:0,going=s[25]>=0
 strap({seconds:courseTime,running:live&&!s[29]&&going,minutes:!!j||app.course.mode===2,fault,points:j?0:s[27],score:!!j,
  ...(limit?{left:clip(1-courseTime/limit)}:{}),hurry:!!limit&&limit-courseTime<10,late:late>0,line:above(limit,late)})
 nextup(app.course,next,app.horse,!!app.run.rec.wide,live&&shows('next',app.cfg)&&aids()<2&&app.course.g.length>4&&!s[29])
 card()
 // From 25 on a rider without help has only the horse to go by.
 condition(live&&shows('horse',app.cfg)&&(app.run.version<realAids||marks))
 const call=live&&app.lessonAt>=0?coach(app.lessonAt,app.course,s):''
 filling=1
 const cue:[string,string,boolean?]|undefined=!live?undefined:j?aids()<2?testCue():undefined:marks&&g?rideCue(g):undefined
 // In a lesson the trainer speaks, and the page does not say it a second time.
 const ready=!!cue?.[2],words=cue&&!(cue[0]?call.includes('{'+cue[0]+'}'):call)?(cue[0]?hint(cue[0]):'')+cue[1]:''
 if(words!==app.shown){el('cue').innerHTML=words;el('cue').className=ready?'ready':'';app.shown=words}
 // Power or balance, against the line it has to reach before the fence. Where
 // the horse's own display shows the power already, the words are enough.
 const low=cue?.[0]==='collect'||!!cue&&filling<1&&!(shows('horse',app.cfg)&&!el('condition').classList.contains('away'))
 el('bar').hidden=!low
 if(low)el('bar').style.setProperty('--v',(80*clip(filling)).toFixed(0)+'%')
 const reached=marks&&!!near?.ready&&near.last&&aids()===1
 if(reached&&!app.lastReady){if(app.cfg.beeps)app.audio.note(793,.036,.131);rumble(input.index,'spot',app.cfg.rumble)}
 app.lastReady=Number(reached)
 const note=performance.now()<app.noticeUntil?app.modeHint:spoken(call)
 if(note!==shownNote){el('note').innerHTML=shownNote=note;el('note').classList.toggle('call',!!call&&performance.now()>=app.noticeUntil)}
 if(captionUntil&&performance.now()>captionUntil){el('caption').textContent='';captionUntil=0}
 const radar=el('radar'),plan=mapOn(app.course.mode,app.cfg)&&aids()<2&&app.lessonAt<0
 radar.hidden=!plan
 if(plan){
  // On the straight to a fence the eyes belong on the fence.
  radar.classList.toggle('calm',live&&(s[19]>=0||!!near?.last&&near.strides<5))
  map(radar as HTMLCanvasElement,app.course,s,app.run.path,true,false,live?app.ghostPose:undefined)
 }
}
// The marks that live in the picture: the number over the next fence and the
// take-off spot. They are set after the frame is drawn, from its own camera.
export function drawMarks(dt:number){
 stand(dt);placeCondition(dt)
 const s=app.run.s,on=app.screen==='riding'&&app.hud&&app.cfg.cues&&aids()<2&&!app.run.judge&&!app.photo
 const wide=app.opening&&s[5]===0
 app.view.takeOff(app.course,s,on&&aids()===1?near:undefined,dt)
 if(!on||!shows('number',app.cfg)||wide||s[29]||app.cam===4){hideMark();return}
 const split=s[25]>=0&&app.course.g[s[24]+1]?.alt
 const i=s[25]<0?0:s[24]+(split&&(app.run.rec.wide||s[20]===s[24]+1)?1:0)
 if(s[19]>.05&&s[19]<.75&&s[24]===s[34]){hideMark();return}
 mark(app.course,i,s,app.view.camera,near&&near.index===i?near:undefined,aidsOf(app.cfg).marks===2?9.4:5.4)
}
let shownNote=''
// The line over the strap. The gap comes first, for its two seconds, then what
// the clock says, then the time to beat.
function above(limit:number,late:number):Line|undefined{
 const s=app.run.s,j=app.run.judge,live=!app.run.replaying,xc=app.course.mode===2
 if(j){
  if(app.course.id==='music'&&s[25]>=0)return {text:phrase(Math.floor(s[26]/.625)).part.title,value:'96 BPM'}
  return {text:tr`Movement ${Math.min(j.index+1,j.moves.length)} of ${j.moves.length}`,value:(j.m?.name||tr`Salute`).replace(/^.* · /,''),wide:true}
 }
 const gap=live&&shows('gap',app.cfg)?gapLine():undefined
 if(gap)return gap
 if(limit&&late>0)return {tone:'warn',text:tr`Over the time`,value:'+'+(xc?(.4*Math.ceil(late)).toFixed(1):Math.ceil(late/(app.course.mode===3?1:4)))}
 if(limit&&limit-s[26]<10&&!s[29])return {tone:'warn',text:tr`Time allowed`,value:tr`${Math.ceil(limit-s[26])} s left`}
 if(live&&xc&&s[25]>=0&&aids()<2){
  const delta=Math.round(s[26]-progressAt(app.course,app.run.j)*s[31])
  return {text:tr`Pace`,value:delta===0?tr`On time`:delta>0?tr`${delta} s behind`:tr`${-delta} s ahead`}
 }
 const first=live?leader():undefined
 if(first)return {text:first.own?tr`Your best round`:tr`To beat: ${first.name}`,value:watch(first.time,xc)}
 // Nobody to beat: at the start the time allowed is said once.
 if(live&&limit&&s[26]<5)return {text:tr`Time allowed`,value:xc?time(limit).slice(0,-3):tr`${limit} s`}
}
onRide({begin:openGap,event:(e,run,live)=>{if(live)hearGap(e,run)}})
function testCue():[string,string,boolean?]|undefined{
 const s=app.run.s,j=app.run.judge!
 if(j.done)return
 let cue:[string,string]=['',spoken(j.m.aid)]
 if(j.still)cue=j.hold>=j.holdGoal?['jump',tr`Salute`]:s[4]>.01?['halt',tr`Halt at X`]:['',tr`Hold still · ${Math.ceil(3-j.hold/120)} s`]
 if(j.m.special===1)cue=['jump',tr`Hold · Piaffe ${Math.max(0,Math.ceil((j.holdGoal-j.hold)/120))} s`]
 if(s[6]!==j.m.gait&&!j.still)cue=[s[6]<j.m.gait?'up':'down',gait[j.m.gait]]
 if(!j.still&&j.moves[j.index+1]?.gait===0&&j.progress>.72&&len([s[1],s[2]],j.m.path.at(-1)!)<Math.max(1.75,s[4]*s[4]/9.4+.92))cue=['halt',tr`Halt at X`]
 return [cue[0],cue[1],j.still&&j.hold>=j.holdGoal]
}
let eyes=new Eye(),eyeOf:unknown // sees the distance, one for each round
let filling=1 // how far the thing asked for has come
// What an aid is called when the rider has not found it yet.
let quiet=new Quiet({leg:0,hand:0,turn:0}),quietOf:unknown
function aidCue(g:Course['g'][number]):[string,string,boolean?]|undefined{
 const run=app.run
 if(quietOf!==run){
  quietOf=run
  // A horse with a body of his own is answered in another way, so what was learned before him counts for less.
  const mine=run.version>=ownBody,before=app.disk.rides.filter(r=>r.version>=(mine?ownBody:realAids)&&r.steps.length>200).length
  quiet=new Quiet(before>2?{leg:3,hand:3,turn:3}:quiet.known)
 }
 // In a lesson that is hers to say.
 if(app.lessonAt>=0)return
 const help=unpackAssists(helpNow(run)),own=run.version>=ownBody&&!help.takeOff,ask=quiet.ask(app.course,run.s,app.course.g.indexOf(g),help)
 switch(ask){
  case 'back':return [input.device==='pad'?'back':'down',tr`Hold to step back`]
  case 'canter':return [input.device==='pad'||own?'jump':'up',tr`Canter`]
  case 'gallop':return ['',hint('up')+hint('jump')+tr`Gallop`]
  case 'leg':return ['jump',own?tr`Leg, on the third beat`:tr`Leg, as he comes off the ground`]
  case 'hands':return ['collect',tr`Take, and give`]
  case 'turn':{const right=run.s[14]>0;return ['',hint(right?'latR':'latL')+hint(right?'short':'long')+tr`Inside leg, outside rein`]}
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
 filling=fill
 // At most two things at once: the line first, then the distance, then the power.
 const parts:string[]=[],steer=side<0?'left':side>0?'right':''
 if(steer&&!(aids()===0&&app.run.follow))parts.push(hint(steer)+tr`Straighten`)
 // A screen without keys has nothing to change the stride with.
 if(way&&!timed&&input.device!=='touch')parts.push(hint(way>0?'long':'short')+(way>0?tr`Lengthen`:tr`Shorten`))
 if(ask==='power')parts.push(hint('up')+hint('collect')+(fill<.99?tr`Build power`:tr`Hold it`))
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
 el('moment').textContent=at&&s[0]-at.tick<165?eventLabel(at):gait[s[6]]+' · '+s[4].toFixed(1)+' m/s'
 if((app.run.rec.id==='push'||app.run.rec.id==='stance'||app.run.rec.id==='extension')&&el('insight')){
  const t=s[0],mask=s[15]&5
  const support=mask===5?tr`Both hind feet`:mask===1?tr`Left hind`:mask===4?tr`Right hind`:tr`Hind feet clear`
  el('insight').textContent=mask?tr`${support} grounded`:support
  if(app.run.rec.id==='extension'){
   const step=t<355?gait[s[6]]:t<368?tr`Extend`:t<420?tr`Gallop`:t<425?tr`Last stride`:t===425?tr`Takeoff`:t<429?tr`Push off`:t<476?tr`Rise`:t<527?tr`Over fence 1`:tr`Landing`
   el('moment').textContent=t+' · '+step
  }else if(app.run.rec.id==='stance'){
   const step=t<721?tr`Canter`:t<781?tr`Approach`:t===781?tr`Takeoff`:t<790?tr`Push off`:t<828?tr`Rise`:t<875?tr`Over the vertical`:tr`Landing`
   el('moment').textContent=t+' · '+step
  }else if(t>=990&&t<1160){
   const step=t<1018?tr`Approach`:t===1018?tr`Jump aid`:t<1050?tr`Final stride`:t===1050?tr`Takeoff`:t<1056?tr`Push off`:t<1096?tr`Rising`:t<1138?tr`Over fence 5`:tr`Landing`
   el('moment').textContent=t+' · '+step
  }
 }
 if(app.run.rec.id==='orion'){
  const t=s[0]
  const step=t<1014?tr`Approach`:t<1023?tr`Right fore down`:t<1029?tr`Heel rising`:t===1029?tr`Toe support`:t<1044?tr`Release`:t<1073?tr`Gather`:tr`Takeoff`
  if(t>=985&&t<1083)el('moment').textContent=t+' · '+step
 }
 if(j&&j.saluteTick>=0){
  const age=s[0]-j.saluteTick
  if(age<192)el('moment').textContent=j.done?tr`Final salute`:age<39?tr`Gather reins`:age<67?tr`Release right hand`:age<129?tr`Salute`:tr`Retake contact`
 }
 ;(el('seek') as HTMLInputElement).value=String(s[0]);el('replayclock').textContent=time(s[0]/120)+' / '+time(app.run.rec.ticks/120)
}
// What the buttons do.
on('hud',()=>{app.hud=!app.hud;updateHud();if(el('lesson'))el('lesson').classList.toggle('below',app.hud)})
