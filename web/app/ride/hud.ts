import {say,tr} from '../../../content/text'
import {landOf} from '../../../content/country'
import {Course,label,len,progressAt} from '../../../content/courses'
import {Pace,challenge,paceSections} from '../../../content/pace'
import {canFilm} from '../../clip'
import {coach,lessonTitle} from '../../coach'
import {unpackAssists} from '../../../content/ride-events'
import {rumble} from '../../haptics'
import {map} from '../../map'
import {hideMark,mark} from '../../marker'
import {clip} from '../../mesh'
import {aidsOf} from '../../interface/aids'
import {stand} from '../../interface/tell'
import {cameras} from '../../scene'
import {phrase} from '../../score'
import {RideEvent,gait} from '../../sim'
import {approach} from '../../stride'
import {Eye,cueOf} from '../../ride/cue'
import {stepOf} from '../../ride/help'
import {announce,btn,el,only,ui} from '../../ui'
import {on} from '../actions'
import {boardLine,colours,entrant,entryName,eventLabel,hint,spoken,time,titleOf,townOf} from '../format'
import {input} from '../input'
import {app,canvas} from '../state'
const replaySize=new ResizeObserver(([entry])=>{
 if(app.screen==='replay'&&entry.target.isConnected){
  app.bottomInset=clip(1-entry.target.getBoundingClientRect().top/innerHeight,0,.52)
  app.lastView=0
 }
})
const touch=[['left','◀'],['right','▶'],['down','−'],['up','+'],['collect',tr`Collect`],['jump',tr`Jump`]]
export function hudView(replay=false){
 const p=entrant(),rec=app.run.rec,end=Math.max(1,rec.ticks)
 const buttons=challenge(app.course)?[...touch.slice(0,4),['long',tr`Lengthen`],...touch.slice(4)]:touch,button=([id,name]:string[])=>`<button data-held="${id}">${(id==='jump'&&app.run.judge?tr`Prepare`:name)}</button>`
 const venue=app.lessonAt>=0?lessonTitle(app.lessonAt):app.course.mode===2&&!landOf(app.course)?tr`Attica`:townOf(app.course)
 const info=`<div class="hud" id="hud">${replay?'':`<div class="corner">${only('pause','pause',tr`Pause`)}</div><div id="card"><b>${venue}</b><span>${titleOf(app.course)}</span></div>`}
 <div id="note"></div><div id="mark" hidden aria-hidden="true"></div>
 <div id="prompt"><div id="cue"></div><div id="bar" hidden><i></i></div></div>
 <div class="strap${app.run.judge?' test':''}"><img src="${colours(p.team)}" alt="${p.team}" width="60" height="40"><span class="who"><b>${p.name}</b><small>${entryName(app.course,app.horse)}</small></span><span class="pens" id="pens"><span class="sr">${app.run.judge?tr`Score`:tr`Faults`}</span><b id="fault"></b></span><span class="time" id="timer"><span class="sr">${tr`Time`}</span><b id="clock"></b></span><span class="tagline" id="clocktag"></span></div>
 <div id="caption" aria-hidden="true"></div><canvas id="radar" width="258" height="323" aria-label="${tr`Course map`}"></canvas></div>`
 const ticks=rec.events.filter(e=>e.type===3||e.type===7).map(e=>`<i style="left:${(100*e.tick/end).toFixed(2)}%"${rec.events.some(q=>[6,7,8,14].includes(q.type)&&q.index===e.index&&Math.abs(q.tick-e.tick)<140)?' class="bad"':''}>${app.course.g[e.index]?.part<2?app.course.g[e.index].num||'':''}</i>`).join('')
 ui.innerHTML=(replay?`<div class="ride-ui"><div class="inline"><b id="moment"></b><span class="tiny">${titleOf(app.course)}</span><span class="push" id="replayclock"></span></div>
 <div class="track">${ticks}<input id="seek" aria-label="${tr`Replay position`}" type="range" min="0" max="${rec.ticks}" value="0"></div>
 <div class="inline">${only('prev','prev',tr`Previous tick`)}${only('play','pause',tr`Play or pause`)}${only('next','next',tr`Next tick`)}
 <select id="speedplay" aria-label="${tr`Playback speed`}">${[.05,.25,.5,1,2].map(v=>'<option '+(v===1?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')}</select>${btn('cam','<kbd>C</kbd><span id="camname">'+camName()+'</span>','plain')}${btn('hud',`<kbd>U</kbd>${tr`Graphics`}`,'plain')}${btn('photo',`<kbd>P</kbd>${tr`Photo`}`,'plain')}${canFilm()?btn('clip',tr`Save clip`,'plain'):''}
 <select class="push" aria-label="${tr`Jump to moment`}" id="bookmark"><option value="-1">${tr`Moments`}</option>${rec.id==='salute'?[tr`Gather reins`,tr`Hand over`,tr`Salute`,tr`Retake`].map((m,i)=>'<option value="'+(rec.marks[1].tick+[0,34,86,161][i])+'">'+m+'</option>').join(''):''}${rec.events.filter(e=>[2,3,5,6,7,8,9,12,15].includes(e.type)).map(e=>'<option value="'+Math.max(0,e.tick-(e.type===12?4:45))+'">'+eventLabel(e)+'</option>').join('')}${rec.marks.map(m=>'<option value="'+Math.max(0,m.tick-300)+'">'+say(m.name)+'</option>').join('')}</select>${btn('back',`<kbd>${tr`Esc`}</kbd>${tr`Back`}`,'plain')}</div></div>`:'')+info+(replay?'':`<div class="touch"><div>${buttons.slice(0,2).map(button).join('')}</div><div>${buttons.slice(2,4).map(button).join('')}</div><div>${buttons.slice(4).map(button).join('')}</div></div>`)
 replaySize.disconnect();app.bottomInset=0;app.shown='';hideMark()
 if(replay)replaySize.observe(ui.querySelector('.ride-ui')!)
 canvas.style.cursor='grab'
 updateHud()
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
 write('clock',clock);write('fault',fault)
 el('pens').classList.toggle('hit',!j&&s[27]>0)
 const timer=el('timer'),limit=!j&&s[31]>0?s[31]:0,late=limit?courseTime-limit:0
 timer.classList.toggle('late',late>0)
 timer.style.setProperty('--spent',String(limit?clip(courseTime/limit):0))
 // Beside the clock: the time to beat, the time allowed, or the pace.
 let tag:[string,string,boolean?]|undefined
 if(j)tag=app.course.id==='music'&&s[25]>=0?[phrase(Math.floor(s[26]/.625)).part.title,'96 BPM']:[tr`Movement ${Math.min(j.index+1,j.moves.length)} of ${j.moves.length}`,(j.m?.name||tr`Salute`).replace(/^.* · /,'')]
 else if(live&&app.course.mode===2&&s[25]>=0&&aids()<2){
  const delta=Math.round(s[26]-progressAt(app.course,app.run.j)*s[31])
  tag=[tr`Pace`,delta===0?tr`On time`:delta>0?tr`${delta} s behind`:tr`${-delta} s ahead`]
 }else if(limit&&late>0)tag=[tr`Over time`,'+'+(app.course.mode===2?(.4*Math.ceil(late)).toFixed(1):Math.ceil(late/(app.course.mode===3?1:4))),true]
 else if(limit&&limit-courseTime<10)tag=[tr`Allowed`,tr`${Math.ceil(limit-courseTime)} s left`,true]
 else if(live&&app.target&&!s[27])tag=[tr`To beat`,time(app.target)]
 else if(limit)tag=[tr`Allowed`,time(limit).slice(0,-3)]
 const line=tag?`<small>${tag[0]}</small> <b>${tag[1]}</b>`:''
 if(line!==shownTag){el('clocktag').innerHTML=shownTag=line;el('clocktag').classList.toggle('warn',!!tag?.[2])}
 const call=live&&app.lessonAt>=0?coach(app.lessonAt,app.course,s):''
 filling=1
 const cue:[string,string,boolean?]|undefined=!live?undefined:j?aids()<2?testCue():undefined:marks&&g?rideCue(g):undefined
 const ready=!!cue?.[2],words=cue&&!(cue[0]&&call.includes('{'+cue[0]+'}'))?(cue[0]?hint(cue[0]):'')+cue[1]:''
 if(words!==app.shown){el('cue').innerHTML=words;el('cue').className=ready?'ready':'';app.shown=words}
 // Power or balance, against the line it has to reach before the fence.
 const low=cue?.[0]==='collect'||!!cue&&filling<1
 el('bar').hidden=!low
 if(low)el('bar').style.setProperty('--v',(80*clip(filling)).toFixed(0)+'%')
 const reached=marks&&!!near?.ready&&near.last&&aids()===1
 if(reached&&!app.lastReady){if(app.cfg.beeps)app.audio.note(793,.036,.131);rumble(input.index,'spot',app.cfg.rumble)}
 app.lastReady=Number(reached)
 const note=performance.now()<app.noticeUntil?app.modeHint:spoken(call)
 if(note!==shownNote){el('note').innerHTML=shownNote=note;el('note').classList.toggle('call',!!call&&performance.now()>=app.noticeUntil)}
 if(captionUntil&&performance.now()>captionUntil){el('caption').textContent='';captionUntil=0}
 const radar=el('radar'),plan=app.cfg.map&&aids()<2&&app.cfg.hud===0&&app.lessonAt<0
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
 stand(dt)
 const s=app.run.s,on=app.screen==='riding'&&app.hud&&app.cfg.cues&&aids()<2&&!app.run.judge&&!app.photo
 const wide=app.opening&&s[5]===0
 app.view.takeOff(app.course,s,on&&aids()===1?near:undefined,dt)
 if(!on||app.cfg.hud===2||wide||s[29]||app.cam===4){hideMark();return}
 const split=s[25]>=0&&app.course.g[s[24]+1]?.alt
 const i=s[25]<0?0:s[24]+(split&&(app.run.rec.wide||s[20]===s[24]+1)?1:0)
 if(s[19]>.05&&s[19]<.75&&s[24]===s[34]){hideMark();return}
 mark(app.course,i,s,app.view.camera,near&&near.index===i?near:undefined,aidsOf(app.cfg).marks===2?9.4:5.4)
}
let shownTag=''
let shownNote=''
const write=(id:string,txt:string)=>{const e=el(id);if(e.textContent!==txt)e.textContent=txt}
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
function rideCue(g:Course['g'][number]):[string,string,boolean?]|undefined{
 const s=app.run.s,xc=app.course.mode===2,timed=challenge(app.course)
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
