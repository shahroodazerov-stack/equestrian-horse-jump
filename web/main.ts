import {drawn as hasFlag,flag as paintFlag} from './flags'
import {version as buildVersion} from '../package.json'
import {challenge,paceSections,Pace,goldTime} from '../content/pace'
import {builds,hours,mounts,stops,zones,coursesAt,visit} from '../content/circuit'
import {trails,landOf} from '../content/country'
import {arrived,travel} from './travel'
import {saluteAt} from './grip'
import './style.css'
import {FrameBudget} from './budget'
import {firstView} from './present'
import {cycleCamera} from './grandstand'
import {cameras,gameView} from './scene'
import {stableSet,type Set as StableSet} from './stable-set'
import {dressing,furnish,pressed,leave as leaveStable} from './tackroom'
import {hang,lookOf} from './wardrobe'
import {coat} from '../content/coats'
import {headOf,keepHead} from './portraits'
import {Course,intro,schooling,dressage,ring,label,len,P,suggested,progressAt} from '../content/courses'
import {test} from '../content/tests'
import {gait,empty,hash,angle,nearest,RideEvent,currentRevision} from './sim'
import {clip} from './mesh'
import {Run} from './run'
import {PoseBuffer} from './pose'
import {reduceSheet} from './judging'
import {Session,advance,convert,placeOf,order,programs,pairs,practice,disciplines,create} from './competition'
import {Input,keys,defaults,defaultKeys,keyname,buttonFor,Settings} from './controls'
import {ui,el,announce,home,panel,choice,only,btn,row,tabs,icon,filesLink,relabel} from './ui'
import {aid,button} from './glyph'
import {move,land,leave,take,tab as turnTab} from './focus'
import {sections,lines,row as optionRow,turn as turnOption,shown as optionText} from './options'
import {approach,carried,canter} from './stride'
import {mark,hideMark} from './marker'
import {rumble} from './haptics'
import {cuts,camAt,type Cut} from './director'
import {coach,lessonTitle} from './coach'
import {lessons as course4} from '../content/lessons'
import {photoMode,type Photo} from './photo'
import {film,canFilm} from './clip'
import {saveFile,stamp} from './save-file'
import {mirror,recall,rides} from './disk'
import {award,awards,type Award} from './awards'
import {Disk,fresh,Ride,openVault,save,checked} from './vault'
import {ArenaAudio} from './audio'
import {map} from './map'
import {planner} from './planner'
import {phrase} from './score'
import {linked,singles,sectors,segment} from '../content/field'
import {careerPages} from './career-pages'
import {arenasOf} from './career'
import {field,ranked,placed,toBeat,twoRounds,thousands,judgeJump,styleScore,type Line,type Mark} from './show'
import {Ghost,keepBest,personal,splitSheet} from './field'
let region=0,withGhost=false,ghost:Ghost|undefined,ghostPose:Float32Array|undefined
let view:Awaited<ReturnType<typeof gameView>>,wasm:WebAssembly.Module,idle:Float32Array
let screen='boot',disk:Disk=fresh(),storeOK=true,course:Course=intro,horse=0,disc=0,rehearsal=false,round:Session|undefined
let run:Run,cam=0,hud=true,briefFrom='home',settingFrom='home',replayFrom='',lastResult:Ride,backPage='home'
let lastReady=0,wide=false,planned:P[]|undefined
let cfg:Settings={...defaults},audio=new ArenaAudio(),settingTab=0,rideStart=0
let archiveIndex=0,menuDirty=true,guideFrom='brief',noticeUntil=0,seekSpeed=1,play=true,prevClock=0,carry=0,lastView=0,padTime=0,startWait=false,modeHint='',tickTime=0
const motion=new PoseBuffer()
const canvas=el('arena') as HTMLCanvasElement
const assists=['Guided','Club','Expert'],qualities=['Auto','Performance','Balanced','Cinematic']
const endings=['Riding','Complete','Disobedience limit','Wrong fence or direction','Time limit','Unsafe contact','Retired','Withdrawn']
const time=(secs:number)=>{let ticks=Math.round(secs*100);return Math.floor(ticks/6000)+':'+String(Math.floor(ticks%6000/100)).padStart(2,'0')+'.'+String(ticks%100).padStart(2,'0')}
const primary=(action:string,text:string)=>btn(action,text,'primary','right')
const hint=(k:string)=>aid(input,k)
// Aids are written into the texts by name or by their first keys. Show the
// ones that are in force on the player's own device.
const letters:Record<string,string>={V:'latR',Z:'latL',E:'long',X:'lead',Space:'jump',Shift:'collect'}
const spoken=(text:string)=>text.replace(/\{(\w+)\}/g,(_,k)=>hint(k)||keys[k as keyof typeof keys][1].split(',')[0].toLowerCase()).replace(/^[a-z]/,c=>c.toUpperCase())
 .replace(/\b(Hold|with|Use|Touch|press|by) (V|Z|E|X|Space|Shift)\b/g,(_,verb,k)=>verb+' '+hint(letters[k]))
const stat=(k:string,v:string)=>`<div class="stat"><span class="tiny">${k}</span><strong>${v}</strong></div>`
const flag=(on:boolean)=>on?'checked':''
const input=new Input(cfg,action,(x,y)=>{if(!x&&!y)return;if(screen==='stable')barn?.turn(-x,y*.6);else if(screen==='riding')view?.rotate(x,y*(cfg.invert?-1:1))})
// One tap from a halt asks for canter. In a dressage test each gait counts.
input.ups=()=>screen!=='riding'||course.mode===1?1:Math.max(1,3-run.s[5])
input.halted=()=>screen==='riding'&&run.s[4]<.3
input.reverses=()=>course.mode!==1
input.changed=()=>relabelPage()
function relabelPage(){
 const pad=input.device==='pad'
 document.body.classList.toggle('pad',pad)
 relabel(pad?button(input.pad,1):'<kbd>Esc</kbd>',pad?'<span>'+button(input.pad,0)+'Select</span>'+(ui.querySelector('.tabs[data-main],.zones')?'<span>'+button(input.pad,4)+button(input.pad,5)+'Section</span>':''):'')
 shown=''
}
// The cursor follows keys and controller. A mouse needs none.
let byHand=false
const title=(c:Course)=>c.mode===2?'Cross-country':c.mode===1?'Dressage':'Show jumping'
const detail=(c:Course)=>c.mode===1?test(c.id).length+' movements · 20 × 60 m':c.g.filter(g=>g.k&&!g.alt).length+(c.mode===2?' fences · ':c.id==='intro'?' effort · ':' efforts · ')+thousands(c.len)+' m · '+time(c.limit).slice(0,-3)
const guideCanvas='<canvas class="minimap" id="course" width="972" height="1140" aria-label="Plan of the course"></canvas>'
const ruleset:Record<string,[string,string][]>={
 'Jumping faults':[['Rail down, or a foot in the water','4'],['First refusal','4'],['Second refusal','Out'],['Time, each 4 s over','1'],['Twice the time allowed','Out']],
 'Dressage marks':[['Line','30%'],['Rhythm','25%'],['Execution','20%'],['Balance','15%'],['Transitions','10%'],['Missed movement','0']],
 'Cross-country penalties':[['First refusal','20'],['Second refusal','40'],['Third refusal','Out'],['Time, each second over','0.4']]
}
const notes:Record<string,string>={
 jump:'After three rounds the best 45 go on, at most three from each nation. Final A begins from zero and the best 20 reach Final B. Equal faults are placed by time.',
 short:'Both rounds count. Equal faults are placed by the time of the second.',
 team:'Four riders, and the best three count.',
 dress:'The mean of three tests decides, then the last test.',
 event:'Dressage counts as 1.5 times the distance from 100%. The best three of five count for the team. The best 25 jump again for the individual places.'
}
// A fold that opens below the edge of its page comes into view.
const reveal=(e:Event)=>{const d=e.target as HTMLDetailsElement;if(d.open)d.scrollIntoView({block:'nearest',behavior:cfg.reduced?'auto':'smooth'})}
// The rules that matter on this course, as the judges would list them.
const rules=()=>`<table class="rules"><tbody>${ruleset[Object.keys(ruleset)[course.mode===3?0:course.mode]].map(([a,b])=>`<tr><td>${course.mode===3?a.replace('4 s','second'):a}</td><td>${b}</td></tr>`).join('')}</tbody></table><p>${course.mode===1?'Movements are weighted by their coefficient.'+(course.id==='music'?' In the Freestyle, moving with the music is 14 % of each mark.':''):'Pass every fence with the red flag on your right. After a refusal in a combination, start it again from A. The clock keeps running.'}</p>${round?`<p>${notes[round.id]}</p>`:''}`
function toast(txt:string){
 document.querySelector('.notice')?.remove()
 let d=document.createElement('div');d.className='notice';d.textContent=txt;document.body.append(d)
 setTimeout(()=>d.remove(),4000);announce(txt)
}
function persist(){mirror('progress',disk);save(disk).catch(()=>{storeOK=false;toast('Storage unavailable. This ride remains in this tab. Export it from Settings.')})}
function settings(){
 input.cfg=cfg;audio.set(cfg)
 if(view)Object.assign(view.optics,{blur:cfg.blur,shake:cfg.shake,depth:Number(cfg.depth)})
 document.body.classList.toggle('hc',cfg.contrast)
 document.body.style.setProperty('--hud',String(cfg.hudSize))
 for(const [i,name] of ['full','minimal','off'].entries())document.body.classList.toggle('hud-'+name,cfg.hud===i)
 document.documentElement.style.setProperty('--text',String(cfg.text))
 mirror('settings',cfg)
 try{localStorage.setItem('athens-04',JSON.stringify(cfg))}catch{}
}
const budget=new FrameBudget()
function prepareRide(c:Course,h:number){
 // Auto gives every hardware GPU the full broadcast picture. The frame
 // budget lowers the resolution first if a machine cannot hold it.
 const cinematic=cfg.quality===3||cfg.quality!==1&&!view.software
 view.prepare(c,h,low(),cinematic,cinematic&&view.software)
}
function low(){return cfg.quality===1||cfg.quality===0&&view.software}
function quality(menu=false){
 if(!view)return
 const s=(cfg.quality===0?Math.min(1.25,devicePixelRatio,1740/innerWidth):[1,.67,.96,Math.min(1.6,Math.max(1.17,devicePixelRatio))][cfg.quality])*(menu?1:cfg.render)
 budget.reset(!menu&&(low()||cfg.quality===3&&view.software)?Math.min(.72,680/innerWidth):Math.min(2,Math.max(.4,s)),view.software)
 view.resize(budget.scale)
 view.land?.load(0)
}
async function init(){
 try{
  try{
   await recall()
   const old=JSON.parse(localStorage.getItem('athens-04')||'{}')
   cfg={...defaults,...old,bindings:{...defaultKeys(),...old.bindings}}
   if(old.cap)cfg.fps=3
   if(old.haptic===false&&old.rumble===undefined)cfg.rumble=defaults.rumble
   disk=await openVault();disk=await rides()??disk
  }catch{storeOK=false}
  hang(disk.yard)
  settings()
  el('stage').textContent='Bringing the horses in…'
  const res=await fetch('./ride.wasm')
  if(!res.ok)throw Error('Missing ride.wasm')
  wasm=await WebAssembly.compile(await res.arrayBuffer())
  view=await gameView(canvas)
  settings();quality();el('stage').textContent='Opening the arena…'
  idle=new Run(wasm,schooling,0,1).s.slice()
  idle[1]=-12;idle[2]=-7;idle[3]=1.9
  goHome();drawIdle(1);el('load').remove()
  requestAnimationFrame(loop)
 }catch(error){
  el('stage').textContent='Unable to load the arena. Use a browser with WebGL 2 on a static HTTP host. '+(error as Error).message
  el('load').insertAdjacentHTML('beforeend',btn('reload','Retry')+filesLink());console.error(error)
 }
}
function drawIdle(clock:number){
 idle[16]=cfg.reduced?0:Math.sin(clock*2.15)*.004
 view.draw(idle,.02,cfg.reduced?1.72:clock,-1,cfg.reduced);menuDirty=false
}
let presentation:ReturnType<typeof firstView>|undefined
let opening=false,openUntil=0
function finishPresentation(){
 presentation?.dispose()
 presentation=undefined
 document.getElementById('preparing')?.remove()
 document.getElementById('hud')?.removeAttribute('aria-busy')
}
// On the software renderer, build the stadium while the player is
// reading the briefing. Never create an active ride, touch its clock or
// inject controls. The real first frame still uses the presentation gate.
let settleBrief=0
let pendingMenu:ReturnType<typeof firstView>|undefined
let primed:{course:Course,horse:number}|undefined
function cancelPreview(){
 clearTimeout(settleBrief)
 pendingMenu?.dispose()
 pendingMenu=undefined
}
function previewArena(){
 // Start the journey while the player reads the briefing.
 if(!arrived(course)){void travel(course).then(()=>{if(screen==='brief')previewArena()},()=>{});return}
 if(!view.software||view.backend!=='WebGL 2'||!low()||course.mode!==0)return
 if(primed?.course===course&&primed.horse===horse)return
 const active=()=>!document.hidden&&screen==='brief'&&low()
 // Resizing a canvas before the menu draw retires can block the UI.
 // Poll the GPU without waiting on the main thread. A failed or cancelled
 // preview leaves the normal first-frame path in charge.
 const prepare=()=>{
  if(!pendingMenu)return
  const status=pendingMenu.poll()
  if(status==='pending'&&active()){
   settleBrief=window.setTimeout(prepare,86)
   return
  }
  cancelPreview()
  if(status!=='ready'||!active())return
  view.prepare(course,horse,true)
  // Yield between building the venue and uploading the geometry.
  settleBrief=window.setTimeout(()=>{
   if(!active())return
   const pose=new Run(wasm,course,horse,cfg.help,round?.fatigue||0)
   quality()
   view.reset()
   view.land.board('0:00.00','0',boardLine(),'NEXT   1')
   if(cfg.cues&&pose.follow)view.land.guide?.(planned||pose.path,0)
   view.draw(pose.s,1/120,0,0,cfg.reduced,cfg.dist,cfg.fov)
   primed={course,horse}
  },64)
 }
 settleBrief=window.setTimeout(()=>{
  if(!active())return
  pendingMenu=firstView(view.r)
  prepare()
 },1050)
}
let tiredFrom=0
const career=careerPages({
 disk:()=>disk,store:persist,page,home:goHome,toast,time,colours,head:headOf,coat:i=>coat(lookOf(i).horse.coat).label,aids:assists,help:()=>cfg.help,preview:previewArena,
 setHelp(n){cfg.help=n;settings()},
 prime(c,h){lessonAt=-1;round=undefined;grandPrix=undefined;rehearsal=false;wide=false;planned=undefined;withGhost=false;course=c;horse=h;briefFrom='career'},
 ride(c,fatigue,from){tiredFrom=fatigue;rideStart=from;begin()}
})
let calibrating=0
function page(name:string,back='home'){
 if(screen==='stable')closeBarn()
 leave(screen);photo?.end();photo=undefined;if(filming)void saveClip()
 discardDraw()
 stopPulse()
 cancelPreview()
 if(name!=='brief')primed=undefined
 if(screen==='riding'&&['results','bow'].includes(name))audio.endRide()
 if(calibrating||name==='riding'||name==='replay'||screen==='replay'||screen==='salute'||screen==='results'||(screen==='riding'&&!['results','bow'].includes(name)))audio.clear()
 calibrating=0
 reel=undefined;if(view)view.optics.side=0
 opening=false;openUntil=0;directed=undefined
 finishPresentation();screen=name;backPage=back;input.clear();input.capture='';noticeUntil=0;modeHint='';canvas.style.cursor='';document.querySelector('.notice')?.remove()}
function goHome(){
 page('home');round=undefined;rehearsal=false;lessonAt=-1;cam=0;hud=true;grandPrix=undefined
 quality(true);view.prepare(schooling,0,false,cfg.quality!==1&&!view.software,view.software);view.land.board('0:00.00','0','ATHENS','MARKOPOULO');menuDirty=true
 front()
}
// The next step of the riding lesson, until all four are ridden clear.
const passed=(c:Course)=>Object.entries(disk.best).some(([k,v])=>k.startsWith(c.id+'-')&&v>=0&&v<10000)
const nextLesson=()=>course4.findIndex(c=>!passed(c))
let lessonAt=-1
const quickCourse=()=>disk.rides[0]?.c??intro
function front(){
 const n=nextLesson(),last=disk.rides[0]
 home(resumable(),cfg.mute,!storeOK,{career:career.note(),first:n<0||disk.rides.some(r=>r.c.circuit)?'':n?'Riding lesson':'Learn to ride',quick:last&&last.c!==intro?(last.c.circuit?stops[last.c.circuit.site].city+', ':'')+titleOf(last.c):'',quit:!!window.desktop})
 relabelPage()
}
function startLesson(n:number){
 lessonAt=n
 round=undefined;course=course4[n];briefFrom='train';rehearsal=true
 rideStart=0;wide=false;planned=undefined;withGhost=false;begin()
}
function selectProgram(){
 page('comp');const d=disciplines[disc],q=disk.session
 panel('Championships','',tabs(disciplines.map(d=>d.title),disc,'disc',true)+
 `<div class="grid"><div><span class="tag">Full competition</span>${q&&!q.ended?choice('resume','Continue · '+programs.find(p=>p.id===q.id)!.name,resumable()):q?.ended?choice('standings','Final standings',programs.find(p=>p.id===q.id)!.name):''}${d.programs.map(i=>choice('program'+i,programs[i].name,programs[i].desc)).join('')}</div><div><span class="tag">Single round</span>${d.courses.map((c,i)=>row('quick'+i,c.name,detail(c))).join('')}</div></div>`,'',true)
}
function training(){
 page('train')
 const n=nextLesson()
 panel('Training','',`<div class="grid"><div><span class="tag">Riding lesson</span>${course4.map((c,i)=>choice('lesson'+i,c.name,c.question,false,passed(c)?'Clear':i===n?'Next':'')).join('')}</div>
 <div><span class="tag">Practice</span>${choice('field','Cross-country school','35 fences in ten sectors')}${[intro,...practice].map((c,i)=>i<2?'':choice('school'+i,c.name,detail(c))).join('')}</div></div>`,'',true)
}
function fieldSchool(){
 page('field','train')
 const section=sectors[region],part=linked[region]
 const card=singleCard(part,'chain'+region,'Fences '+section.a+'–'+section.b)
 const all=sectors.map((d,i)=>choice('region'+i,d.name,'Fences '+d.a+'–'+d.b+' · '+Math.round(linked[i].len)+' m',region===i)).join('')
 const list=singles.slice(section.a-1,section.b).map((c,k)=>singleCard(c,'single'+(section.a-1+k))).join('')
 panel('Cross-country school','',`<div class="fieldschool"><div><select id="regionpick" aria-label="Practice sector">${sectors.map((q,i)=>'<option value="'+i+'" '+(i===region?'selected':'')+'>'+q.a+'–'+q.b+' · '+q.name+'</option>').join('')}</select><div class="sectorlist">${all}</div></div><div>${card}<p>${section.cue}</p><span class="tag">One fence at a time</span>${list}</div></div>`,btn('school5','Ride all 35'),true)
 const b=ui.querySelector<HTMLElement>('[data-act="region'+region+'"]')!
 if(b.offsetHeight){b.scrollIntoView({block:'nearest',inline:'center'});b.focus({preventScroll:true})}
 else el('regionpick').focus({preventScroll:true})
 function singleCard(c:Course,id:string,name=c.name){
  const best=personal(disk,c)
  return row(id,name,Math.round(c.len)+' m'+(c.g.some(g=>g.alt)?' · two lines':'')+(best?' · Best '+time(best.result.time)+' · '+best.result.score+' pen.':''))
 }
}
function ghostControl(){
 if(!rehearsal||course.mode!==2)return ''
 const best=personal(disk,course)
 if(!best)return ''
 return '<span class="tag">Your best ride</span>'+tabs(['Hide','Ride against it'],Number(withGhost),'ghost')+'<p>'+entryName(course,best.horse)+' · '+time(best.result.time)+' · '+best.result.score+' penalties</p>'
}
function pairing(){stableFrom='brief';stable(3)}
function pick(c:Course,from:string,training=false,session?:Session){
 lessonAt=-1;round=session;course=c;briefFrom=from;rehearsal=training;if(round)horse=round.horse
 rideStart=0;wide=false;planned=undefined;withGhost=false;brief()
}
let site=0,mount=0,track=3,sand=false,hour:ReturnType<typeof hours>[number]='day'
// Day, evening or floodlights, as far as the place has them.
const light=()=>hours(site).includes(hour)?hour:hours(site)[0],enter=()=>visit(coursesAt(site)[track],site,mount,sand,!site&&light()==='night',light()==='evening')
// The vault already stores a best per assist and line setting. Keep
// each mount separate and show its quickest clear on either surface.
function challengeBest(c:Course,mount:number){
 const prefix=c.id+'m'+mount+'-'
 return Math.min(...Object.entries(disk.best).filter(([k,v])=>k.startsWith(prefix)&&v>0&&v<10000).map(([,v])=>v))
}
const prints=new Map<string,string>()
function colours(team:string){
 if(!prints.has(team)){const c=document.createElement('canvas');c.width=180;c.height=120;const x=c.getContext('2d')!;x.scale(3,3);paintFlag(x,team);prints.set(team,c.toDataURL())}
 return prints.get(team)!
}
const boardLine=()=>{const p=entrant();return p.team+'   '+p.bib+'   '+p.name+'   '+entryName(course,horse)}
const mountOf=(c:Course,h:number)=>c.entry?c.entry.mount:c.circuit?c.circuit.mount:h
const entryName=(c:Course,h:number)=>c.entry?.horse??lookOf(mountOf(c,h)).horse.name
// A ride of the career names its own rider and horse.
// Rider, nation and number as entered. A championship keeps the names it began with.
const entrant=(q:Session|undefined=round,m=mountOf(course,horse))=>{
 const {rider}=lookOf(m)
 if(course.entry)return {name:course.entry.name,team:course.entry.team,bib:rider.number}
 return q?.entrant??{name:rider.name,team:rider.team,bib:rider.number}
}
// At a venue the city is shown on its own, so leave it out of the title.
const townOf=(c:Course)=>landOf(c)?.city??stops[c.circuit?.site??0].city
const titleOf=(c:Course)=>c.name.startsWith(townOf(c)+' · ')?c.name.slice(townOf(c).length+3):c.name
const classes=['Grand Prix','Speed class','Classic','Challenge']
const kindOf=(c:Course)=>classes[coursesAt(c.circuit!.site).findIndex(q=>q.id===c.id)]??'Class'
function resumable(){
 const q=disk.session
 return q&&!q.ended?programs.find(p=>p.id===q.id)!.name+', round '+(q.stage+1):''
}
let stableFrom='home',barn:StableSet|undefined,barnTurn=0
// The pair is dressed in the stable itself. The set is built while the page
// already answers, and taken down when the player leaves.
function stable(count=6){
 page('stable',stableFrom);quality(true)
 dressing({disk:()=>disk,keep:persist,
  picked:i=>{if(count===6)mount=i;else{horse=i;if(round)round=create(round.id,horse,undefined,entrant(undefined,horse))}}},count===6?mount:horse,count)
 openBarn()
}
async function openBarn(){
 const turn=++barnTurn
 canvas.classList.add('away')
 try{
  const cinematic=cfg.quality===3||cfg.quality!==1&&!view.software
  const made=await stableSet(view.r,view.models(),idle,{low:low(),rich:cinematic,software:view.software})
  if(turn!==barnTurn){made.dispose();return}
  barn=made;furnish(made);made.hold(canvas);await made.ready()
  if(turn!==barnTurn)return
  lastView=0;drawBarn(performance.now(),0);canvas.classList.remove('away')
 }catch(error){console.error(error);if(turn===barnTurn)toast('The stable could not be shown. Your choices still count.')}
}
function drawBarn(now:number,dt:number){
 const tall=innerWidth<innerHeight*.9,box=ui.querySelector('.fitting .sheet')?.getBoundingClientRect()
 if(!barn||!box)return
 barn.margin(tall?0:clip(box.right/innerWidth,0,.6),tall?clip(1-box.top/innerHeight,0,.7):0)
 barn.draw(now*.001,dt,innerWidth,innerHeight,cfg.reduced);lastView=now
}
function closeBarn(){
 barnTurn++
 const shown=leaveStable()
 if(barn){
  if(shown!==undefined&&!canvas.classList.contains('away'))keepHead(shown,()=>barn!.portrait(canvas,innerWidth,innerHeight))
  barn.dispose()
 }
 barn=undefined;canvas.classList.remove('away');menuDirty=true
}
let zone=0
// One of the landscapes, while the single rides show no stadium.
let wild=-1
function circuit(){
 page('circuit')
 grandPrix=undefined
 if(wild>=0)zone=zones.length
 else if(!zones[zone]?.[1].includes(site))zone=zones.findIndex(z=>z[1].includes(site))
 const stop=stops[site],tracks=coursesAt(site),trail=trails[wild],land=trail&&landOf(trail)!,ridden=trail?Math.min(...Object.entries(disk.best).filter(([k])=>k.startsWith(trail.id+'-')).map(([,v])=>v)):0
 const atlas=`<div class="atlas"><div class="zones" role="group" aria-label="Part of the world">${[...zones.map(z=>z[0]),'Cross-country'].map((n,i)=>`<button data-act="zone${i}" aria-pressed="${i===zone}">${n}</button>`).join('')}</div>
 <div class="cities">${stops.map((q,i)=>`<button ${zones[zone]?.[1].includes(i)?'':'hidden'} data-act="city${i}" aria-pressed="${wild<0&&i===site}"><img alt="" loading="lazy" src="./venues/${i}-small.webp"><em></em><b>${q.city}</b><small>${q.name}</small></button>`).join('')}${trails.map((t,i)=>{const l=landOf(t)!;return `<button ${zone===zones.length?'':'hidden'} data-act="land${i}" aria-pressed="${i===wild}"><img alt="" loading="lazy" src="./venues/land-${l.id}-small.webp"><b>${l.name}</b><small>${thousands(t.len)} m · ${t.g.filter(g=>g.k&&!g.alt).length} fences</small></button>`}).join('')}</div></div>`
 if(trail&&land)panel(land.name,land.city+', '+land.region,`<div class="stop"><p>${trail.question}</p>
 <div class="stats">${stat('Length',thousands(trail.len)+' m')}${stat('Fences',String(trail.g.filter(g=>g.k&&!g.alt).length))}${stat('Time allowed',time(trail.limit).slice(0,-3))}${isFinite(ridden)?stat('Your best',ridden<10000?'Clear, '+time(ridden):+(Math.floor(ridden/10000)).toFixed(1)+' penalties'):''}</div>
 <div class="actions">${primary('enterLand','Enter')}</div></div>${atlas}`,'',true,'Back','land-'+land.id,'arrive')
 else panel(stop.city,stop.name,`<div class="stop"><p>${stop.description}</p>
 <div class="classes" role="group" aria-label="Class">${[0,2,1,3].map(i=>`<button data-act="class${i}" aria-pressed="${i===track}"><b>${tracks[i].name}</b><small>${classes[i]} · ${detail(tracks[i])}</small><em></em></button>`).join('')}</div>
 <div class="fit">${primary('enterGP','Enter')}${btn('stable',`${headOf(mount)}<b>${lookOf(mount).horse.name}</b>`,'mountchip')}${tabs(['Grass','Sand'],+sand,'footing')}${hours(site).length>1?tabs(hours(site).map(h=>({day:'Day',evening:'Evening',night:'Floodlights'})[h]),hours(site).indexOf(light()),'lights'):''}</div></div>${atlas}`,'',true,'Back',site===0&&light()==='night'?'night':String(site),'arrive')
 const best=(c:Course)=>challengeBest(c,mount)
 ui.querySelectorAll<HTMLElement>('.classes button').forEach(b=>{
  const c=tracks[+b.dataset.act!.slice(5)],t=challenge(c)?best(c):Infinity,place=disk.career?.places[c.id]
  b.querySelector('em')!.textContent=isFinite(t)?t<=goldTime(c,mount%3)?'Gold':time(t):place?ordinal(place):''
 })
 stops.forEach((_,i)=>{const c=coursesAt(i)[3];if(best(c)<=goldTime(c,mount%3))ui.querySelector('[data-act=city'+i+'] em')!.textContent='Gold'})
 const b=ui.querySelector<HTMLElement>('.cities [aria-pressed=true]')
 if(b)b.parentElement!.scrollLeft=b.offsetLeft-(b.parentElement!.clientWidth-b.offsetWidth)/2
}
const scenery=(c:Course)=>c.land?'land-'+c.land:c.mode===2?'country':c.mode===1?'dressage':c.night?c.circuit&&c.circuit.site?String(c.circuit.site):'night':String(c.circuit?.site??0)
function brief(){
 if(course.entry)return career.starting()
 page('brief',briefFrom)
 const p=entrant(),d=course.mode===1,xc=course.mode===2,open=!!course.circuit
 const stage=open?stops[course.circuit!.site].city+' · '+kindOf(course)+' · '+(course.circuit!.sand?'Sand':'Grass')+(course.circuit!.floodlights?' · Floodlights':course.circuit!.hour?' · Evening':''):round?programs.find(a=>a.id===round!.id)!.name+' · Round '+(round.stage+1):title(course)
 const timed=challenge(course),leader=open?rivals():undefined,lead=leader&&toBeat(leader),first=leader&&ranked(leader)[0]
 const route=d?test(course.id).flatMap(m=>m.path):planned||suggested(course,wide)
 const jumps=course.g.filter(g=>g.k&&!g.alt),high=Math.max(...jumps.map(g=>g.h))
 const facts=d?stat('Movements',String(test(course.id).length))+stat('Arena','20 × 60 m'):stat(xc?jumps.length===1?'Fence':'Fences':jumps.length===1?'Effort':'Efforts',String(jumps.length))+(xc?'':stat('Height',high.toFixed(2)+' m'))+stat('Length',thousands(course.len)+' m')+stat('Time allowed',time(course.limit).slice(0,-3))
 const goal=(name:string,note:string,value:string,kind='')=>`<div class="${kind}"><b>${name}</b><small>${note}</small><strong>${value}</strong></div>`
 // No time leads the first round of a Grand Prix. Every clear round rides again.
 const openingRound=open&&twoRounds(course)&&!grandPrix
 const race=(timed?goal('Gold','Clear round',time(goldTime(course,horse)).slice(0,-3),'goldgoal'):'')+(open&&first&&lead&&!openingRound?goal(first.name,first.horse,time(lead)):'')
 const target=(race?'<div class="goals">'+race+'</div>':'')+(openingRound?`<p>${leader!.filter(q=>q.off).length} clear so far. A clear round goes to the jump-off.</p>`:'')
 const fresh=disk.rides.length<3
 const pressed=(k:string,verb:string)=>hint(k)&&`<span>${hint(k)}${verb}</span>`
 const keysline=!fresh?'':d?pressed('up','Trot')+pressed('halt','Halt')+pressed('jump','Salute')+pressed('line','Line help'):pressed('up',xc?'Canter, gallop':'Canter')+'<span>'+hint('left')+hint('right')+'Turn</span>'+(cfg.help?pressed('jump','Jump'):'')+pressed('long','Lengthen')+pressed('collect','Collect')
 panel(titleOf(course),stage,`<div class="grid event"><section><div class="stats">${facts}</div><p>${course.question}</p>${target}
 <div class="pairrow">${headOf(mountOf(course,horse))}<div><h3>${p.name} &amp; ${entryName(course,horse)}</h3><small>${p.team} ${p.bib}</small></div>${open?btn('circuit','Change','link push'):round&&round.stage?'':btn('pair','Change','link push')}</div>
 <span class="tag">Riding aids</span>${tabs(assists,cfg.help,'help')}<p>${d?['The horse follows the pattern. You ask for the gaits and movements.','You ride the pattern. Prompts name each aid.','No prompts.'][cfg.help]:['The horse follows the line and jumps. You set the pace.','You steer and ask for each jump. A white mark shows the spot.','No marks, no plan.'][cfg.help]}</p>
 ${xc&&course.g.some(g=>g.alt)?'<span class="tag">At split fences</span>'+tabs(['Direct','Wide'],Number(wide),'route'):''}
 ${ghostControl()}${keysline?`<div class="keys">${keysline}</div>`:''}${round?btn('draw','Start list and standings','link'):''}${round&&round.stage?`<p>Carried score ${round.field.find(q=>q.player)!.total.toFixed(2)}${round.id==='dress'?'%':''}</p>`:''}</section><section class="card">${timed?`<div class="maptabs" role="group" aria-label="Show course section">${['Whole','Start','Middle','Finish'].map((name,i)=>`<button data-stage="${i}" aria-pressed="${!i}">${name}</button>`).join('')}</div>`:''}${guideCanvas}${timed?'<div class="keyline"><span>Lengthen</span><span>Settle</span></div>':''}</section></div>`,
 primary('start','Ride')+(!d&&!xc?btn('warm','Walk in'):'')+btn('guide','Course guide')+btn('controls','Controls'),true,'Back',scenery(course))
 const plan=el('course') as HTMLCanvasElement
 map(plan,course,undefined,route,true,true)
 const parts=ui.querySelectorAll<HTMLButtonElement>('[data-stage]')
 parts.forEach((b,i)=>b.onclick=()=>{
  parts.forEach(item=>item.setAttribute('aria-pressed',String(item===b)))
  map(plan,course,undefined,route,true,true,undefined,i)
 })
 previewArena()
}
function guide(){
 page('guide',guideFrom)
 const d=course.mode===1,moves=d?test(course.id):[],stride=canter(horse)*.6
 const entries=d?table(['','Movement','Aid','Coef.'],moves.map((m,i)=>`<tr><td>${i+1}</td><td>${m.name}</td><td>${spoken(m.aid)}</td><td>${m.coef}</td></tr>`),'Movements'):table(['','Fence','Height','Spread','From the last',...course.mode===2?[]:['Strides']],course.g.map((g,i)=>{
  let prev=i-1
  while(prev>0&&(course.g[prev].num===g.num&&g.alt||course.g[prev].alt&&!wide))prev--
  const last=course.g[prev],distance=i?len(last.p,g.p):0
  const straight=i&&last.k&&g.k&&last.d[0]*g.d[0]+last.d[1]*g.d[1]>.96&&course.mode!==2
  const count=straight?Math.max(0,(distance-last.l-3.6)/stride):0
  return `<tr><td>${g.k?label(g):''}</td><td>${g.k?['',g.l?'Oxer':'Vertical','Open water','Timber','Bank','Brush','Ditch'][g.k]:label(g)}</td><td>${g.h&&g.k!==2?g.h.toFixed(2):''}</td><td>${g.k&&g.l?g.l.toFixed(2):''}</td><td>${distance?distance.toFixed(1)+' m':''}</td>${course.mode===2?'':`<td>${count?count.toFixed(1):''}</td>`}</tr>`}),'Fences')
 panel('Course guide',titleOf(course),`<div class="grid"><div><div class="card">${guideCanvas}</div><p class="under">${d?'Enter at A and ride towards C. X, in the middle, is marked on the plan only.':course.mode===2?course.g.some(g=>g.alt)?'Where a fence has two pairs of flags, jump either one.':'':entryName(course,horse)+' covers '+stride.toFixed(2)+' m in a canter stride, with 1.80 m to land and 1.80 m to take off. Strides are counted on straight lines only.'}</p></div><div>${entries}<details><summary>Rules</summary>${rules()}</details></div></div>`,(!d?btn('walk','Walk the course'):'')+(!d&&course.mode!==2&&guideFrom==='brief'?btn('design','Plan the turns'):'')+btn('controls','Controls'),true)
 ui.querySelector('details')!.ontoggle=reveal
 map(el('course') as HTMLCanvasElement,course,guideFrom==='pause'?run.s:undefined,d?moves.flatMap(m=>m.path):planned||suggested(course,wide),true,true)
}
function design(){
 page('design','guide')
 const path=(planned||course.route).slice(),pace=canter(horse).toFixed(1)
 panel('Plan the turns',titleOf(course),`<div class="grid"><div class="card">${guideCanvas}</div><section><p>Drag the line sideways to widen or tighten a turn. The last metres in front of a fence stay straight. Guided aids and the marks follow your line.</p><label class="opt" for="designpace"><span>Speed</span><input id="designpace" type="range" min="4" max="9" step=".1" value="${pace}"></label><p id="radius" class="coach"></p><p>The dashed circle is the tightest turn at this speed. Orange parts need more room or less pace.</p></section></div>`,primary('back','Use this line')+btn('redraw','Reset')+btn('walk','Walk the course'),true,'')
 planner(course,path,horse,()=>planned=path)
}
function preferences(){
 page('settings',settingFrom)
 const name=sections[settingTab],list=lines[name]
 const rows=list?.map((l,i)=>optionRow(cfg,l,i)).join('')??''
 const extra=name==='Controls'?Object.entries(keys).map(([id,k])=>`<div class="opt"><span>${k[1]}</span>${btn('bind-'+id,'<kbd>'+keyLabel(id)+'</kbd>','keycap')}</div>`).join(''):
 name==='Controller'?`<p id="pad" class="under">${padName()}</p><div class="padmap">${padTable()}</div>`:
 name==='Sound'?`<label class="opt" data-delay><span>Freestyle music advance</span><input type="range" data-pref="offsetMs" aria-label="Freestyle music advance" min="-100" max="100" step="5" value="${cfg.offsetMs}"><output>${cfg.offsetMs} ms</output></label><div class="opt"><span>Four beats to compare</span>${btn('calibrate','Play','keycap')}<output id="pulse" role="status">Ready</output></div>`:
 name==='Save data'?savePage():name==='Credits'?creditsPage():''
 panel('Settings','',tabs(sections,settingTab,'tab',true)+(list?`<div class="options"><div>${rows}${extra}</div><aside id="about"></aside></div>`:extra),list?btn('reset','Reset '+name.toLowerCase()):'',true)
 if(list)explain(ui.querySelector<HTMLElement>('[data-line]')!)
 if(name==='Save data'&&import.meta.env.PROD&&!window.desktop){
  const pack=el('pack')
  if(offlineText)pack.textContent=offlineText
  else fetch('./manifest.json').then(r=>r.json()).then((items:{bytes:number}[])=>{
   if(!offlineText)pack.textContent='The whole game takes '+Math.round(items.reduce((n,f)=>n+f.bytes,0)/1e6)+' MB.'
  }).catch(()=>{if(!offlineText)pack.textContent='Go online to install the game.'})
 }
}
const keyLabel=(id:string)=>keyname(cfg.bindings[id])
const padName=()=>input.pad?input.pad.replace(/\s*\(.*$/,''):'No controller connected'
function padTable(){
 const id=input.pad,use:[string,string][]=[['up','Canter, more pace'],['down','Slower gait'],['jump','Jump, salute'],['collect','Collect'],['short','Shorten'],['long','Lengthen'],['lead','Change lead'],['stop','Halt, step back'],['cam','Camera'],['retry','Restart'],['pause','Pause'],['latL','Leg-yield left'],['latR','Leg-yield right']]
 return use.map(([k,name])=>`<span>${button(id,buttonFor(cfg.layout,k))}${name}</span>`).join('')
}
function explain(row:HTMLElement|null){
 const about=document.getElementById('about')
 if(!about||!row)return
 const l=lines[sections[settingTab]]?.[Number(row.dataset.line)]
 about.innerHTML=l?`<h3>${l.name}</h3><p>${l.note}</p>`:row.dataset.delay!==undefined?'<h3>Freestyle music advance</h3><p>Raise it if the beat reaches you late, as it does with wireless headphones. Judging and the clock stay as they are.</p>':''
}
// A choice takes effect at once, also behind the pause menu.
function applied(key:string){
 settings()
 if(key==='quality'||key==='render'){
  quality();menuDirty=true
  if(key==='quality'&&settingFrom==='pause'){prepareRide(course,horse);if(view.land.footing)run.restoreFooting(view.land.footing.stepAt)}
 }
 if(key==='layout'&&document.querySelector('.padmap'))document.querySelector('.padmap')!.innerHTML=padTable()
 if(key==='rumble')rumble(input.index,'land',cfg.rumble)
}
const savePage=()=>`<div class="grid"><section><h3>${storeOK?window.desktop?'Saved on this computer':'Saved in this browser':'Not saved'}</h3><p>${storeOK?'Settings, results, the current championship and your last eight rides.':'This browser does not allow storage. Export the save before you close the page.'}</p><div class="pairrow">${btn('export','Export save')}${btn('import','Import save')}<input id="file" hidden type="file" accept=".json"></div></section><section>
 ${import.meta.env.PROD&&!window.desktop?'<h3>Play offline</h3>'+btn('offline','Install or check','secondary')+'<p id="pack" role="status">Checking the size of the game…</p>':''}${filesLink()}<p>Version ${buildVersion} · ${view.backend}</p></section></div>`
const creditsPage=()=>`<div class="credits"><p>Original courses and fictional competitors. Grand Prix arenas are artistic interpretations of real venues. This independent game has no official affiliation.</p>
 <h4>Horse</h4><p>Adapted from “1801005 - Ping Pong” by <a href="https://sketchfab.com/3d-models/f753ec2a20c24063ac0b9bccd04329b2" target="_blank" rel="noopener">artylobster</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, with a new coat, rig, mane, tail and tack.</p>
 <h4>Riders and spectators</h4><p>MakeHuman figures with clothes and hair by toigo, Elvaerwyn, Joel Palmius, Namuhekam, cortu, jujube and AEthelraed Unraed (CC0).</p>
 <h4>Skies, plants and surfaces</h4><p>Greg Zaal, Jarod Guest, Andreas Mischok, Sergej Majboroda, Dimitrios Savva, Rob Tuytel, Rico Cilliers, James Ray Cock, Jenelle van Heerden, Kless Gyzen, Charlotte Baglioni and Amal Kumar via Poly Haven (CC0). Cloth, leather, turf and sand scans by ambientCG (CC0).</p>
 <h4>Maps</h4><p>Mountains from Terrain Tiles by Mapzen and its public sources, with <a href="https://cloudless.eox.at" target="_blank" rel="noopener">EOxCloudless</a> by EOX IT Services GmbH, contains modified Copernicus Sentinel data 2016 (CC BY 4.0). Buildings, water and trees around the surveyed venues © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL).</p>
 <h4>Sound</h4><p>Menu music and location sounds made with Suno. Hooves and breaths combine simulation with CC0 recordings by craigsmith, gbnelso, Garuda1982 and mrrap4food on Freesound.</p>
 <h4>Type</h4><p>Archivo and Barlow Condensed (OFL).</p></div>`
// The fold is still open after one of its clips.
let slowed=false
function archive(){
 page('archive')
 const film:[string,string,string][]=[['demo0','A clear round','Eight fences'],['demo1','A rail down','Quarter speed'],['compare','Three approaches','Balanced, deep and late'],['recovery','A refusal and a second try','Cross-country'],['riderclose','The rider over a vertical','Close-up'],['salutestudy','Halt and salute','Dressage']]
 const slow:[string,string,string][]=[['extension','Into gallop','Cross-country'],['stance','The last stride','To the takeoff'],['push','Pushing off','Oxer'],['rise','Fold and release','First vertical'],['orion','The wide line','Cross-country']]
 const ride=(r:Ride,i:number)=>choice('watch'+i,(r.c.circuit?stops[r.c.circuit.site].city+' · ':'')+titleOf(r.c),entryName(r.c,r.horse)+' · '+time(r.result.time),false,r.result.status===1?r.c.mode===1?r.result.score.toFixed(2)+'%':r.result.score?+r.result.score.toFixed(1)+' faults':'Clear':endings[r.result.status])
 panel('Replays','',`<div class="grid"><div><span class="tag">Your rides</span>${disk.rides.length?disk.rides.map(ride).join(''):'<p>Your last eight rounds appear here.</p>'}</div><div><span class="tag">Study</span>${film.map(([id,name,note])=>choice(id,name,note)).join('')}<details${slowed?' open':''}><summary>Slow motion</summary>${slow.map(([id,name,note])=>choice(id,name,note)).join('')}</details></div></div>`,'',true)
 ui.querySelector('details')!.ontoggle=e=>{if(slowed!==(slowed=(e.target as HTMLDetailsElement).open))reveal(e)}
}
let walkPos=0,inspectionPose:Float32Array
function walk(){
 if(!arrived(course)){arrive(course,walk);return}
 page('walk','guide');walkPos=0;inspectionPose=new Run(wasm,course,horse,0).s.slice();quality();prepareRide(course,horse);view.reset()
 ui.innerHTML=`<div class="ride-ui"><div class="inline"><b>${titleOf(course)}</b><strong id="metres"></strong>${btn('back','<kbd>Esc</kbd>Back','plain push')}</div><input aria-label="Position on course" id="walk" type="range" min="0" max="${course.route.length-2}" value="0" step="1"></div>`
 walkFrame()
}
function walkFrame(){
 const path=planned||suggested(course,wide),[x,y]=path[walkPos],b=path[walkPos+1],s=inspectionPose
 s[1]=x;s[2]=y;s[3]=Math.atan2(b[0]-x,b[1]-y)
 s[33]=course.mode===2?2.7*Math.sin(x*.016)*Math.cos(y*.011)+1.9*Math.sin(y*.022)+.43*Math.sin((x+y)*.045):0
 el('metres').textContent=Math.round(walkPos/(path.length-1)*course.len)+' m'
 view.actor.root.visible=false;view.draw(s,0,0,2,true);view.actor.root.visible=true
}
// Reframe only the trackside replay when controls change height. Keep
// layout measurement out of animation and scoring.
let bottomInset=0,visorStudy=false
const replaySize=new ResizeObserver(([entry])=>{
 if(screen==='replay'&&entry.target.isConnected){
  bottomInset=clip(1-entry.target.getBoundingClientRect().top/innerHeight,0,.52)
  lastView=0
 }
})
const touch=[['left','◀'],['right','▶'],['down','−'],['up','+'],['collect','Collect'],['jump','Jump']]
function hudView(replay=false){
 const p=entrant(),rec=run.rec,end=Math.max(1,rec.ticks)
 const buttons=challenge(course)?[...touch.slice(0,4),['long','Lengthen'],...touch.slice(4)]:touch,button=([id,name]:string[])=>'<button data-held="'+id+'">'+(id==='jump'&&run.judge?'Prepare':name)+'</button>'
 const venue=lessonAt>=0?lessonTitle(lessonAt):course.mode===2&&!landOf(course)?'Attica':townOf(course)
 const info=`<div class="hud" id="hud">${replay?'':`<div class="corner">${only('pause','pause','Pause')}</div><div id="card"><b>${venue}</b><span>${titleOf(course)}</span></div>`}
 <div id="note"></div><div id="mark" hidden aria-hidden="true"></div><div id="rating" aria-hidden="true"></div>
 <div id="prompt"><div id="cue"></div><div id="bar" hidden><i></i></div></div>
 <div class="strap${run.judge?' test':''}"><img src="${colours(p.team)}" alt="${p.team}" width="60" height="40"><span class="who"><b>${p.name}</b><small>${entryName(course,horse)}</small></span><span class="pens" id="pens"><span class="sr">${run.judge?'Score':'Faults'}</span><b id="fault"></b></span><span class="time" id="timer"><span class="sr">Time</span><b id="clock"></b></span><span class="tagline" id="clocktag"></span></div>
 <div id="caption" aria-hidden="true"></div><canvas id="radar" width="258" height="323" aria-label="Course map"></canvas></div>`
 const ticks=rec.events.filter(e=>e.type===3||e.type===7).map(e=>`<i style="left:${(100*e.tick/end).toFixed(2)}%"${rec.events.some(q=>[6,7,8,14].includes(q.type)&&q.index===e.index&&Math.abs(q.tick-e.tick)<140)?' class="bad"':''}>${course.g[e.index]?.part<2?course.g[e.index].num||'':''}</i>`).join('')
 ui.innerHTML=(replay?`<div class="ride-ui"><div class="inline"><b id="moment"></b><span class="tiny">${titleOf(course)}</span><span class="push" id="replayclock"></span></div>
 <div class="track">${ticks}<input id="seek" aria-label="Replay position" type="range" min="0" max="${rec.ticks}" value="0"></div>
 <div class="inline">${only('prev','prev','Previous tick')}${only('play','pause','Play or pause')}${only('next','next','Next tick')}
 <select id="speedplay" aria-label="Playback speed">${[.05,.25,.5,1,2].map(v=>'<option '+(v===1?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')}</select>${btn('cam','<kbd>C</kbd><span id="camname">'+camName()+'</span>','plain')}${btn('hud','<kbd>U</kbd>Graphics','plain')}${btn('photo','<kbd>P</kbd>Photo','plain')}${canFilm()?btn('clip','Save clip','plain'):''}
 <select class="push" aria-label="Jump to moment" id="bookmark"><option value="-1">Moments</option>${rec.id==='salute'?['Gather reins','Hand over','Salute','Retake'].map((m,i)=>'<option value="'+(rec.marks[1].tick+[0,34,86,161][i])+'">'+m+'</option>').join(''):''}${rec.events.filter(e=>[2,3,5,6,7,8,9,12,15].includes(e.type)).map(e=>'<option value="'+Math.max(0,e.tick-(e.type===12?4:45))+'">'+eventLabel(e)+'</option>').join('')}${rec.marks.map(m=>'<option value="'+Math.max(0,m.tick-300)+'">'+m.name+'</option>').join('')}</select>${btn('back','<kbd>Esc</kbd>Back','plain')}</div></div>`:'')+info+(replay?'':`<div class="touch"><div>${buttons.slice(0,2).map(button).join('')}</div><div>${buttons.slice(2,4).map(button).join('')}</div><div>${buttons.slice(4).map(button).join('')}</div></div>`)
 replaySize.disconnect();bottomInset=0;shown='';hideMark()
 if(replay)replaySize.observe(ui.querySelector('.ride-ui')!)
 canvas.style.cursor='grab'
 updateHud()
}
const camName=()=>directed?'Director':cameras[cam]
function eventLabel(e:RideEvent){
 const name=e.index>=0&&course.g[e.index]?label(course.g[e.index]):''
 return ({2:'Clock started',3:'Takeoff · '+name,4:'Cleared '+name,5:['Left hind','Left fore','Right hind','Right fore'][e.limb]+' contact · '+name+(e.plane?' back rail':''),6:'Rail down · '+name,7:'Refusal · '+name,8:'Water or ditch · '+name,9:'Finish',10:'Time penalties',11:'Elimination',12:'Landing · '+name,13:'Lead changed',14:'Fixed obstacle',15:'Wrong approach · '+name,16:'Finish crossed early'} as Record<number,string>)[e.type]||'Ride'
}
function notify(txt:string,seconds=2.2){
 modeHint=txt;noticeUntil=performance.now()+seconds*1000;announce(txt)
}
// Names a sound for players who cannot hear it.
let captionUntil=0
function caption(txt:string){
 if(!cfg.captions||!el('caption'))return
 el('caption').textContent=txt;captionUntil=performance.now()+1900
}
let near:ReturnType<typeof approach>
// Who the aids are for: the lesson is always ridden with the marks on.
const aids=()=>run.replaying?run.rec.help:lessonAt>=0?1:cfg.help
function updateHud(){
 if(!el('hud'))return
 const s=run.s,j=run.judge,courseTime=s[26],live=!run.replaying,marks=live&&aids()<2&&cfg.cues
 const split=s[25]>=0&&course.g[s[24]+1]?.alt
 const next=s[25]<0?0:s[24]+(split&&(run.rec.wide||s[20]===s[24]+1)?1:0),g=course.g[next]
 const screenHud=el('hud')
 screenHud.hidden=!hud||live&&cfg.hud===2
 screenHud.dataset.pace=s[4].toFixed(1)
 let fault=j?j.marks.length?run.score.toFixed(1)+'%':'–':String(+s[27].toFixed(1)),clock=time(courseTime)
 view.land.board(clock,fault,boardLine(),j?'MOVEMENT  '+Math.min(j.index+1,j.moves.length):s[29]===1?'FINISH':'NEXT   '+(g?label(g):'FINISH'))
 if(screen==='replay')replayMoment()
 near=j?undefined:approach(course,s)
 if(screenHud.hidden)return
 write('clock',clock);write('fault',fault)
 el('pens').classList.toggle('hit',!j&&s[27]>0)
 const timer=el('timer'),limit=!j&&s[31]>0?s[31]:0,late=limit?courseTime-limit:0
 timer.classList.toggle('late',late>0)
 timer.style.setProperty('--spent',String(limit?clip(courseTime/limit):0))
 // Beside the clock: the time to beat, the time allowed, or the pace.
 let tag:[string,string,boolean?]|undefined
 if(j)tag=course.id==='music'&&s[25]>=0?[phrase(Math.floor(s[26]/.625)).part.title,'96 BPM']:['Movement '+Math.min(j.index+1,j.moves.length)+' of '+j.moves.length,(j.m?.name||'Salute').replace(/^.* · /,'')]
 else if(live&&course.mode===2&&s[25]>=0&&aids()<2){
  const delta=Math.round(s[26]-progressAt(course,run.j)*s[31])
  tag=['Pace',delta===0?'On time':Math.abs(delta)+' s '+(delta>0?'behind':'ahead')]
 }else if(limit&&late>0)tag=['Over time','+'+(course.mode===2?(.4*Math.ceil(late)).toFixed(1):Math.ceil(late/(course.mode===3?1:4))),true]
 else if(limit&&limit-courseTime<10)tag=['Allowed',Math.ceil(limit-courseTime)+' s left',true]
 else if(live&&target&&!s[27])tag=['To beat',time(target)]
 else if(limit)tag=['Allowed',time(limit).slice(0,-3)]
 const line=tag?`<small>${tag[0]}</small> <b>${tag[1]}</b>`:''
 if(line!==shownTag){el('clocktag').innerHTML=shownTag=line;el('clocktag').classList.toggle('warn',!!tag?.[2])}
 const call=live&&lessonAt>=0?coach(lessonAt,course,s):''
 const cue:[string,string,boolean?]|undefined=!live?undefined:j?aids()<2?testCue():undefined:marks&&g?rideCue(g):undefined
 const ready=!!cue?.[2],words=cue&&!call.includes('{'+cue[0]+'}')?(cue[0]?hint(cue[0]):'')+cue[1]:''
 if(words!==shown){el('cue').innerHTML=words;el('cue').className=ready?'ready':'';shown=words}
 // Balance, against the line it has to reach before the fence.
 const low=cue?.[0]==='collect'
 el('bar').hidden=!low
 if(low)el('bar').style.setProperty('--v',(100*clip(s[11])).toFixed(0)+'%')
 const reached=marks&&!!near?.ready&&near.last&&aids()===1
 if(reached&&!lastReady){if(cfg.beeps)audio.note(793,.036,.131);rumble(input.index,'spot',cfg.rumble)}
 lastReady=Number(reached)
 const note=performance.now()<noticeUntil?modeHint:spoken(call)
 if(note!==shownNote){el('note').innerHTML=shownNote=note;el('note').classList.toggle('call',!!call&&performance.now()>=noticeUntil)}
 if(captionUntil&&performance.now()>captionUntil){el('caption').textContent='';captionUntil=0}
 const radar=el('radar'),plan=cfg.map&&aids()<2&&cfg.hud===0&&lessonAt<0
 radar.hidden=!plan
 if(plan){
  // On the straight to a fence the eyes belong on the fence.
  radar.classList.toggle('calm',live&&(s[19]>=0||!!near?.last&&near.strides<5))
  map(radar as HTMLCanvasElement,course,s,run.path,true,false,live?ghostPose:undefined)
 }
}
// The marks that live in the picture: the number over the next fence and the
// take-off spot. They are set after the frame is drawn, from its own camera.
function drawMarks(dt:number){
 const s=run.s,on=screen==='riding'&&hud&&cfg.cues&&aids()<2&&!run.judge&&!photo
 const wide=opening&&s[5]===0
 view.takeOff(course,s,on&&aids()===1?near:undefined,dt)
 if(!on||cfg.hud===2||wide||s[29]||cam===4){hideMark();return}
 const split=s[25]>=0&&course.g[s[24]+1]?.alt
 const i=s[25]<0?0:s[24]+(split&&(run.rec.wide||s[20]===s[24]+1)?1:0)
 if(s[19]>.05&&s[19]<.75&&s[24]===s[34]){hideMark();return}
 mark(course,i,s,view.camera,near&&near.index===i?near:undefined)
}
let shown='',shownTag='',shownNote='',target:number|undefined
const write=(id:string,txt:string)=>{const e=el(id);if(e.textContent!==txt)e.textContent=txt}
function testCue():[string,string,boolean?]|undefined{
 const s=run.s,j=run.judge!
 if(j.done)return
 let cue:[string,string]=['',spoken(j.m.aid)]
 if(j.still)cue=j.hold>=j.holdGoal?['jump','Salute']:s[4]>.01?['halt','Halt at X']:['','Hold still · '+Math.ceil(3-j.hold/120)+' s']
 if(j.m.special===1)cue=['jump','Hold · Piaffe '+Math.max(0,Math.ceil((j.holdGoal-j.hold)/120))+' s']
 if(s[6]!==j.m.gait&&!j.still)cue=[s[6]<j.m.gait?'up':'down',gait[j.m.gait]]
 if(!j.still&&j.moves[j.index+1]?.gait===0&&j.progress>.72&&len([s[1],s[2]],j.m.path.at(-1)!)<Math.max(1.75,s[4]*s[4]/9.4+.92))cue=['halt','Halt at X']
 return [cue[0],cue[1],j.still&&j.hold>=j.holdGoal]
}
// Good jumps in a row. After three the player has the timing, and the word
// gives way to the mark on the ground until the next mistake.
let streak=0
function rideCue(g:Course['g'][number]):[string,string,boolean?]|undefined{
 const s=run.s,xc=course.mode===2,timed=challenge(course)
 if(s[19]>=0||!(s[2]>-61||xc)||s[29])return
 if(s[28]&&s[5]===0&&s[21]<3.2)return ['down','Hold to step back']
 if(s[5]<3)return ['up','Canter']
 if(xc&&s[5]===3&&s[21]>18)return ['up','Gallop']
 const zone=timed&&s[25]>=0?paceSections(course,run.path)[run.j]:Pace.Cruise
 if(near?.last&&near.strides<3.4){
  const side=s[22],free=course.g[near.index].w*.5-.17
  if(Math.abs(side)>free*.8)return aids()===0&&run.follow?undefined:[side>0?'left':'right','Straighten']
  if(s[4]<4.2)return ['up','Forward']
 }
 if(timed&&(s[20]>0&&s[20]!==s[24]&&s[21]<7||g.part>1))return
 if(near?.last&&near.left<near.zone+.16*s[4]){
  if(aids()===0||s[23]>0||streak>2)return
  return ['jump','Jump',near.ready]
 }
 const held=input.held.has('long')||input.triggers>.5
 if(zone===Pace.Extend)return held?undefined:['long','Lengthen']
 if(zone===Pace.Settle)return held?['long','Release']:undefined
 if(g.k&&s[11]<.8&&(s[20]===s[24]&&s[21]<22||Math.abs(s[32])>.3))return ['collect','Collect']
}
function replayMoment(){
 const s=run.s,j=run.judge
 let at:RideEvent|undefined
 for(let i=run.rec.events.length-1;i>=0;i--){const e=run.rec.events[i];if(e.tick<=s[0]&&[3,4,5,6,7,8,9,12,14,15,16].includes(e.type)){at=e;break}}
 el('moment').textContent=at&&s[0]-at.tick<165?eventLabel(at):gait[s[6]]+' · '+s[4].toFixed(1)+' m/s'
 if((run.rec.id==='push'||run.rec.id==='stance'||run.rec.id==='extension')&&el('insight')){
  const t=s[0],mask=s[15]&5
  const support=mask===5?'Both hind feet':mask===1?'Left hind':mask===4?'Right hind':'Hind feet clear'
  el('insight').textContent=mask?support+' grounded':support
  if(run.rec.id==='extension'){
   const step=t<355?gait[s[6]]:t<368?'Extend':t<420?'Gallop':t<425?'Last stride':t===425?'Takeoff':t<429?'Push off':t<476?'Rise':t<527?'Over fence 1':'Landing'
   el('moment').textContent=t+' · '+step
  }else if(run.rec.id==='stance'){
   const step=t<721?'Canter':t<781?'Approach':t===781?'Takeoff':t<790?'Push off':t<828?'Rise':t<875?'Over the vertical':'Landing'
   el('moment').textContent=t+' · '+step
  }else if(t>=990&&t<1160){
   const step=t<1018?'Approach':t===1018?'Jump aid':t<1050?'Final stride':t===1050?'Takeoff':t<1056?'Push off':t<1096?'Rising':t<1138?'Over fence 5':'Landing'
   el('moment').textContent=t+' · '+step
  }
 }
 if(run.rec.id==='orion'){
  const t=s[0]
  const step=t<1014?'Approach':t<1023?'Right fore down':t<1029?'Heel rising':t===1029?'Toe support':t<1044?'Release':t<1073?'Gather':'Takeoff'
  if(t>=985&&t<1083)el('moment').textContent=t+' · '+step
 }
 if(j&&j.saluteTick>=0){
  const age=s[0]-j.saluteTick
  if(age<192)el('moment').textContent=j.done?'Final salute':age<39?'Gather reins':age<67?'Release right hand':age<129?'Salute':'Retake contact'
 }
 ;(el('seek') as HTMLInputElement).value=String(s[0]);el('replayclock').textContent=time(s[0]/120)+' / '+time(run.rec.ticks/120)
}
// A word as the horse leaves the ground, or the cost of a mistake.
function rate(txt:string,kind='',note=''){
 const e=document.getElementById('rating')
 if(!e||aids()===2&&kind!=='fault')return
 e.className='';e.innerHTML=`<b>${txt}</b>${note?`<span>${note}</span>`:''}`
 void e.offsetWidth // Restart the animation for back-to-back fences.
 e.className='show '+kind
}
// Bring in the map, horizon and sky of a distant venue, then carry on.
let journey=0
function arrive(c:Course,then:()=>void){
 if(arrived(c))return then()
 const ticket=++journey,note=document.createElement('div'),town=townOf(c)
 document.getElementById('preparing')?.remove()
 note.id='preparing';note.setAttribute('role','status');note.textContent='Travelling to '+town+'…'
 document.body.append(note)
 travel(c).then(()=>{note.remove();if(ticket===journey)then()},()=>{note.remove();if(ticket===journey)toast('Unable to load '+town+'. Check the connection and try again.')})
}
// A restart goes straight back to the start. The opening shot is for the
// first look at a course.
function begin(again=false){
 grace=0
 if(!arrived(course)){arrive(course,()=>begin(again));return}
 const from=screen
 page('riding');pausedSteps=[];run=new Run(wasm,course,horse,lessonAt>=0?1:cfg.help,course.entry?tiredFrom:round?.fatigue||0,rideStart)
 // Guided dressage follows the pattern, so the player can learn the aids.
 if(run.judge&&cfg.help===0)run.follow=true
 if(wide)run.rec.wide=true
 if(planned)run.line=planned
 modeHint='';streak=0;asked=-1;aidOn=carried();quality();prepareRide(course,horse);cam=0;hud=true;view.reset()
 target=course.entry?career.target():course.circuit&&(!twoRounds(course)||grandPrix)?toBeat(rivals()):undefined
 hudView()
 const best=rehearsal&&withGhost?personal(disk,course):undefined
 ghost=best?new Ghost(wasm,best):undefined;ghostPose=undefined
 if(ghost)view.prepareGhost()
 if(course.mode===1)notify('Enter at A in trot',3.4)
 again=again||from==='riding'||from==='pause'
 // In a landscape the seats of that shot can stand behind a dune.
 opening=!cfg.reduced&&course.mode!==1&&!course.land&&!again&&lessonAt<0
 if(again)el('card').hidden=true
 carry=0;startWait=true;lastView=0;tickTime=0
}
let asked=-1,aidOn=carried()
// The aids of this tick. Below Expert an aid that comes too soon is kept for
// the spot, where it earns a weak push instead of a refusal.
function aidsNow(){
 const c=input.read(run.judge?.m?.special||0)
 c[6]=run.rec.help
 if(c[5]&8){asked=run.s[0]}
 if(run.rec.help===1&&!run.judge)c[5]=aidOn(course,run.s,c[5])
 return c
}
let previousCore:WebAssembly.Module|undefined
async function watchArchive(r:Ride){
 if(r.version===4&&!previousCore){
  try{
   previousCore=await WebAssembly.compile(await (await fetch('./ride-v4.wasm')).arrayBuffer())
  }catch{toast('The earlier replay module could not be loaded.');return}
 }
 if(screen==='archive')replay(r)
}
const lessons=['Balanced','Deep','Late']
const insights=['Ask at 5.4 m. Takeoff at 2.345 m.','A late aid brings takeoff 15 cm closer.','The request follows the refusal. Four faults.']
let lesson:Ride[]|undefined
function lessonToolbar(names=lessons){
 if(!lesson)return
 const bar=document.createElement('div')
 bar.id='lesson'
 bar.innerHTML='<div role="group" aria-label="Compare the last stride">'+names.map((name,i)=>btn('attempt'+i,name,'tab')).join('')+'</div><span id="insight" aria-live="polite"></span>'
 ui.prepend(bar)
}
function selectAttempt(i:number,tick:number){
 if(!lesson||!lesson[i]||screen!=='replay')return
 const clip=lesson[i]
 run=new Run(wasm,clip.c,clip.horse,clip.help,clip.fatigue,clip.start,clip)
 actionStop()
 document.querySelectorAll('#lesson button').forEach((b,j)=>{
  b.classList.toggle('active',j===i)
  b.setAttribute('aria-pressed',String(i===j))
 })
 if(clip.id==='extension'||clip.id==='stance'||clip.id==='push'||clip.id==='rise'||clip.id==='rise-old'){
  seek(tick)
  return
 }
 el('insight').textContent=insights[i]
 const marks=el('bookmark') as HTMLSelectElement
 const landing=clip.events.find(e=>e.type===12)
 marks.innerHTML='<option value="-1">Moments</option><option value="593">Shorten stride</option><option value="698">Approach</option><option value="777">Before lift</option><option value="784">Decision</option><option value="820">After the decision</option>'
 if(landing){
  marks.add(new Option('Before landing',String(landing.tick-4)))
  marks.add(new Option('Landing',String(landing.tick)))
 }
 marks.add(new Option('Recovery',String(landing?landing.tick+24:871)))
 seek(tick)
}
// Done as soon as the replay stands. Its venue may have to be fetched first, so
// whoever sets up a study on top of it has to wait.
function replay(r:Ride,tick=0,comparison?:Ride[]):Promise<void>{
 if(!arrived(r.c))return new Promise(done=>arrive(r.c,()=>void replay(r,tick,comparison).then(done)))
 visorStudy=false
 lesson=comparison
 replayFrom=screen==='results'?'results':'archive'
 page('replay',replayFrom);course=r.c;horse=r.horse;cam=3;hud=false;seekSpeed=1;play=true
 // A whole round is cut like a broadcast. A moment keeps the side view.
 directed=!tick&&!comparison&&!r.id.startsWith('demo')?cuts(r):undefined
 if(directed)cam=directed[0].cam
 run=new Run(r.version===4?previousCore!:wasm,course,horse,r.help,r.fatigue,r.start,r)
 quality();prepareRide(course,horse);view.reset();hudView(true);seek(tick);startWait=true
 return Promise.resolve()
}
function groundEvent(e:RideEvent){
 const s=run.s
 if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)
 else if(e.type===8)view.land.crossed(s,e.index,e.limb,e.plane)
}
let directed:Cut[]|undefined
function seek(t:number){
 audio.clear()
 motion.reset()
 view.reset();view.land.clear()
 // Replay recent hoof contacts to restore marks and deterministic particle ages
 // after a reverse seek, without replaying sounds or committing new results.
 run.seek(Math.max(0,t-360))
 if(view.land.footing)run.restoreFooting(view.land.footing.stepAt)
 while(run.s[0]<t&&!run.finished&&run.s[0]<run.rec.ticks){
  run.step(empty(),groundEvent)
 }
 carry=0;tickTime=performance.now();updateHud();lastView=0
}
let pausedSteps:number[]=[]
function pause(reason=''){
 if(screen==='riding')pausedSteps=input.steps.slice()
 page('pause','riding')
 const d=run.judge
 panel('Paused',titleOf(course),`<div class="stats">${stat('Time',time(run.s[26]))}${stat(d?'Score':'Faults',d?run.score.toFixed(2)+'%':String(+run.s[27].toFixed(1)))}</div>
 ${reason?'<p>'+reason+'</p>':''}${d&&!d.done?'<p class="now">'+d.m.name+'. '+spoken(d.m.aid)+'.</p>':''}
 <div class="list">${course.entry?'':row('retry','Restart','')}${row('guide','Course guide','')}${row('line',run.follow?'Steer it yourself':'Follow the line for me','')}${d?row('omit','Skip this movement','Scores zero'):''}${row('photo','Photo mode','')}${row('settings','Settings','')}${lessonAt<0?row('retire','Retire',''):''}${course.entry?'':row('leave','Main menu','')}</div>`,primary('continue','Continue'),false,'')
}
// Back in the saddle at a canter: three counts to find the reins again.
let grace=0
function resume(){
 page('riding');input.steps=pausedSteps.slice();pausedSteps=[];hudView();el('card').hidden=true;startWait=true;carry=0;lastView=0
 grace=run.s[4]>1&&!run.s[29]?1500:0
}
function countIn(ms:number){
 grace=Math.max(0,grace-ms)
 let e=document.getElementById('count')
 if(!grace){e?.remove();return}
 if(!e){e=document.createElement('div');e.id='count';e.setAttribute('role','status');ui.append(e)}
 const n=String(Math.ceil(grace/500))
 if(e.textContent!==n)e.textContent=n
}
function record(e:RideEvent){
 const s=run.s
 groundEvent(e)
 if(e.type===6||e.type===5||e.type===14)view.jolt(e.type===5?.35:e.type===6?.8:1)
 if(!run.replaying){
  if(e.type===1&&s[6]>=3&&e.limb%2){rumble(input.index,(e.limb===3)===(s[8]>0)?'lead':'hoof',cfg.rumble);if((e.limb===3)===(s[8]>0))pulse()}
  if(e.type===2||e.type===9){caption(e.type===2?'Bell':'Bell and applause');rumble(input.index,'bell',cfg.rumble)}
  if(e.type===3&&course.mode!==1){
   const jump=judgeJump(e.approach,course.g[e.index].w),early=asked<0?0:(e.tick-asked)/120-.5
   streak=jump.grade>=2?streak+1:0
   rate(jump.label,['bad','late','good','best'][jump.grade],jump.label==='Early'&&early>.05&&aids()===1?early.toFixed(1)+' s':'')
   rumble(input.index,'takeoff',cfg.rumble)
  }
  if(e.type===12)rumble(input.index,course.g[e.index]?.k===2?'water':'land',cfg.rumble)
  if([6,7,8].includes(e.type)){
   streak=0;rate(e.type===6?'Rail':e.type===7?'Refusal':'Water','fault','+'+(+e.value.toFixed(1)));announce(eventLabel(e)+', '+e.value+' faults')
   caption(e.type===6?'Rail falls':e.type===7?'Horse stops':'Splash')
   rumble(input.index,e.type===6?'rail':'stop',cfg.rumble)
   if(e.type===7&&lessonAt<0&&aids()<2)notify('Hold '+hint('down')+' to step back, then ride at it again.',3.4)
  }
  if(e.type===4&&course.mode===2&&course.id==='xc'&&segment(course.g[e.index].num).b===course.g[e.index].num){
   const name=segment(course.g[e.index].num).name
   const split=splitSheet(run.rec).at(-1)
   if(split)notify(name+' · '+time(split.duration)+' · '+Math.round(split.pace)+' m/min',3)
  }
  if(e.type===4&&course.mode===2&&(course.g[e.index].alt||course.g[e.index+1]?.alt))notify('Fence '+course.g[e.index].num+' · '+(e.value?'Wide':'Direct')+' · '+time(s[26]))
  if([14,15,16].includes(e.type))notify(eventLabel(e),2)
 }
 if(!run.replaying||seekSpeed===1)audio.play(e,course,s,horse)
}
// A blink beside the strap for every stride, for riders who cannot hear them.
function pulse(){
 if(!cfg.captions)return
 const strap=ui.querySelector('.strap')
 strap?.classList.remove('beat');void (strap as HTMLElement)?.offsetWidth;strap?.classList.add('beat')
}
let bowStart=0
let earned:Award[]=[]
const earn=(id:Award)=>{if(award(id))earned.push(id)}
function endRide(retired=false){
 lastResult=run.finish(retired?6:0)
 const r=lastResult.result
 if(lastResult.steps.length){
  disk.rides.unshift(lastResult);disk.rides.length=Math.min(8,disk.rides.length)
  if(r.status===1){
   const key=course.id+(challenge(course)?'m'+course.circuit!.mount:'')+'-'+lastResult.help+'-'+Number(lastResult.follow)
   const v=course.mode===1?-r.score:r.score*10000+r.time
   disk.best[key]=Math.min(disk.best[key]??Infinity,v)
  }
 }
 if(course.mode===2&&r.status===1)keepBest(disk,lastResult)
 earned=[]
 honours(r)
 if(round){advance(round,r,run.s[12]);disk.session=round}
 if(course.entry)career.finished(lastResult,course,run.s[12]).forEach(earn)
 outcome=course.circuit&&!course.entry?classResult(r):undefined
 if(outcome&&!outcome.waiting&&twoRounds(outcome.class)){
  if(outcome.place===1)earn('grandprix')
  if(outcome.class!==course&&r.status===1&&!r.score)earn('jumpoff')
 }
 if(round?.reason==='Championship complete'&&finalRank(round)<=3)earn('podium')
 if(arenasOf([...disk.career?[disk.career]:[],...disk.parked??[]]).size>=10)earn('tour10')
 persist()
 if(!retired&&!cfg.reduced&&run.judge?.saluteTick===run.s[0]){
  // Results and championship state are committed before the presentation.
  page('bow','results')
  ui.innerHTML='<div class="bow">'+btn('sheet','View marks')+'</div>'
  bowStart=performance.now();lastView=0
 }else results()
}
function honours(r:{status:number,score:number,time:number}){
 if(r.status!==1)return
 const clear=course.mode!==1&&!r.score
 if(clear)earn('first')
 if(nextLesson()<0)earn('lesson')
 if(clear&&course.night)earn('night')
 if(clear&&challenge(course)&&r.time<=goldTime(course,horse))earn('gold')
 if(clear&&course.circuit&&run.rec.help===2)earn('expert')
 if(clear&&(course.id==='xc'||course.land)&&r.time<=course.limit)earn('field')
 if(course.mode===1&&r.score>=70)earn('dressage')
 const lifts=run.rec.events.filter(e=>e.type===3)
 if(clear&&run.rec.help>0&&lifts.length>=10&&lifts.every(e=>judgeJump(e.approach,course.g[e.index].w).grade>=2))earn('perfect')
}
// Where this round leaves the class. A clear first round of a Grand Prix
// waits for the jump-off. Single rides keep the best place of each class and
// pay nothing: money is earned in the career.
type Outcome={rows:Line[],place:number,waiting:boolean,class:Course}
let outcome:Outcome|undefined,grandPrix:{course:Course,line:Line}|undefined
const season=()=>disk.career?.season??1
const jumpOffCourse=(c:Course)=>visit(coursesAt(c.circuit!.site)[1],c.circuit!.site,c.circuit!.mount,c.circuit!.sand,!!c.circuit!.floodlights,!!c.circuit!.hour)
const rivals=()=>grandPrix&&!twoRounds(course)?field(grandPrix.course,horse,season(),course):field(course,horse,season(),twoRounds(course)?jumpOffCourse(course):undefined)
function classResult(r:{status:number,score:number,time:number}):Outcome{
 const p=entrant(),done=r.status===1
 let me:Line={name:p.name,team:p.team,horse:entryName(course,horse),faults:r.score,time:r.time,you:true}
 if(!done)me.out=true
 const rows=rivals(),of=grandPrix&&!twoRounds(course)?grandPrix.course:course
 if(twoRounds(course)&&done&&!r.score){
  grandPrix={course,line:me}
  const first=rows.map(({off,...q})=>q)
  return {rows:[...first,me],place:0,waiting:true,class:course}
 }
 if(of!==course){me={...grandPrix!.line,off:{faults:done?r.score:99,time:r.time}};grandPrix=undefined}
 rows.push(me)
 const place=me.out?0:placed(rows),career=disk.career??={season:1,cash:0,places:{}},old=career.places[of.id]
 if(place&&(!old||place<old))career.places[of.id]=place
 return {rows,place,waiting:false,class:of}
}
const teamFlag=(team:string)=>!hasFlag(team)?'':`<img class="fl" alt="" src="${colours(team)}">`
function table(headers:string[],rows:string[],name='Results'){
 return `<div class="scroll" tabindex="0" role="region" aria-label="${name}"><table><thead><tr>${headers.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
}
function standings(q:Session){
 const ranked=order(q),p=ranked.find(a=>a.player)!,place=placeOf(q,ranked,p)
 return `<div><span class="tag">Individual · ${p.out?'Not advancing':place+' of '+ranked.filter(a=>!a.out).length}</span><p>${q.reason}</p>${p.results.length?'<div class="stages">'+p.results.map((value,i)=>'<div><span class="tiny">'+programs.find(a=>a.id===q.id)!.stages[i].name+'</span><strong>'+(value.status===1?value.score.toFixed(2)+(q.id==='dress'?'%':''):endings[value.status])+'</strong></div>').join('')+'</div>':''}`+
 table(['Place','Rider','Team','Total'],ranked.map((a,i)=>`<tr class="${a.player?'me':''}"><td>${a.out?'—':placeOf(q,ranked,a)}</td><td>${teamFlag(a.team)}${a.name}</td><td>${a.team}</td><td>${a.total.toFixed(2)}${q.id==='dress'?'%':''}</td></tr>`),'Individual standings')+
 (q.teams.length?`<span class="tag">Teams · ${q.id==='event'&&q.stage>=3||q.ended?'Final':'Provisional'}</span><p>Three counting scores per nation. Your team’s omitted scores are from ${q.teams.find(t=>t.team===p.team)?.drop.join(', ')||'no riders'}.</p>`+
 table(['Place','Team','Total','Counting riders'],q.teams.map((t,i)=>`<tr class="${t.team===p.team?'me':''}"><td>${t.total>=99999?'—':1+q.teams.findIndex(a=>Math.abs(a.total-t.total)<.001)}</td><td>${teamFlag(t.team)}${t.team}</td><td>${t.total>=99999?'Incomplete':t.total.toFixed(2)}</td><td>${t.names.join(' · ')}</td></tr>`),'Team standings'):'')+'</div>'
}
function drawList(){
 const q=round!
 page('draw','brief')
 const riders=q.field.filter(row=>!row.out)
 const current=riders.findIndex(row=>row.player)+1
 panel('Start list',programs.find(p=>p.id===q.id)!.name,
  `<div class="grid"><section><h3>${course.name}</h3><p>You start ${ordinal(current)} of ${riders.length}.</p>`+
  table(['','Rider','Team','No.'],riders.map((r,i)=>`<tr class="${r.player?'me':''}"><td>${i+1}</td><td>${teamFlag(r.team)}${r.name}</td><td>${r.team}</td><td>${r.bib}</td></tr>`),'Starting order')+'</section>'+
  (q.stage?standings(q):'<section><h3>Team '+entrant(q,q.horse).team+'</h3>'+table(['No.','Rider'],riders.filter(r=>r.team===entrant(q,q.horse).team).map(r=>`<tr class="${r.player?'me':''}"><td>${r.bib}</td><td>${r.name}</td></tr>`),'Your team')+'</section>')+'</div>',
  btn('withdraw','Withdraw'),true)
}
function classification(){
 const q=disk.session!
 page('standings','comp')
 panel('Final standings',programs.find(p=>p.id===q.id)!.name,standings(q),
  (q.reason==='Championship complete'?primary('salute','Closing salute'):'')+btn('comp','Competition')+btn('home','Main menu'),true)
}
let ceremony:Float32Array,ceremonyStart=0
// The final place: of the team in the team championship, else of the rider. An
// incomplete team has none.
function finalRank(q:Session){
 if(q.id==='team'){
  const team=q.teams.find(t=>t.team===entrant(q,q.horse).team)
  return !team||team.total>=99999?Infinity:1+q.teams.findIndex(t=>Math.abs(t.total-team.total)<.001)
 }
 const rows=order(q);return placeOf(q,rows,rows.find(r=>r.player)!)
}
function salute(){
 const q=disk.session!,p=entrant(q,q.horse),program=programs.find(k=>k.id===q.id)!
 const rank=finalRank(q),name=rank===Infinity?'Incomplete':(['','Gold','Silver','Bronze'][rank]||'Place '+rank)
 page('salute','standings')
 const venue=program.stages.at(-1)!
 const still=new Run(wasm,venue,q.horse,1)
 ceremony=still.s.slice()
 ceremony[1]=venue.mode===1?0:5;ceremony[2]=venue.mode===1?30:-21;ceremony[3]=-.23
 quality();prepareRide(venue,q.horse);view.reset()
 view.land.board('FINAL',rank===Infinity?'–':String(rank),p.team+'   '+p.name,'CHAMPIONSHIP')
 ui.innerHTML=`<div class="ceremony"><div><span class="tiny">${program.name} · ${p.team}</span><h3>${name} &nbsp; / &nbsp; ${p.name} &amp; ${entryName(course,horse)}</h3></div>${btn('back','Standings','primary','right')}</div>`
 announce(name+' · '+p.name+' and '+entryName(course,horse))
 ceremonyStart=performance.now();lastView=0
 audio.closing(rank)
}
function fieldReport(ride:Ride){
 const rows=splitSheet(ride)
 if(rows.length<2)return ''
 const lines=rows.map(v=>{
  const path=v.wide.map(i=>'Wide '+i).concat(v.stops.map(i=>'Refusal '+i)).join(' · ')
  return '<tr><td>'+btn('moment'+Math.max(0,v.tick-210),v.first===v.last?'Fence '+v.first:ride.c.land?'Fences '+v.first+' to '+v.last:v.name,'link')+'</td><td>'+time(v.duration)+'</td><td>'+Math.round(v.pace)+'</td><td>'+(v.load===undefined?'—':Math.round(v.load*100)+'%')+'</td><td>'+v.penalty+'</td><td>'+(path||'Direct')+'</td></tr>'
 })
 const header='<span class="tag">Sectors</span><p class="splits">A circle lowers the speed of its sector. Load is how tired the horse is at the end of it.</p>'
 return header+table(['Sector','Split','m/min','Load','Faults','Line'],lines,'Cross-country sector splits')
}
function results(){
 // After a career round Esc leads back to the show, not out of the career.
 page('results',course.entry?'career':'home')
 const r=lastResult,d=course.mode===1,res=r.result,q=round,out=outcome,lesson=lessonAt,own=course.entry?career.after():undefined
 const sheet=reduceSheet(r.events,r.marks,d)
 const miss=sheet.events.find(e=>[6,7,8,14,15].includes(e.type))
 const jumps=d?[]:jumpMarks(r)
 const analysis=d?!r.marks.length?'':table(['Movement','Coef.','Mark','Notes'],r.marks.map(m=>`<tr><td>${btn('moment'+Math.max(0,m.tick-450),m.name,'link')}</td><td>${m.coef}</td><td>${m.mark.toFixed(1)}</td><td>${m.reason}</td></tr>`),'Test marks'):
 jumps.length?'<div class="fences" role="group" aria-label="Fences. Select one to watch it.">'+jumps.map(q=>`<button class="g${q.grade}" data-act="moment${Math.max(0,q.tick-160)}">${q.fence}<small>${q.name}</small></button>`).join('')+'</div>':''
 const takeoff=miss&&r.events.find(e=>e.type===3&&e.attempt===miss.attempt)
 const approach=takeoff?.approach||miss?.approach
 const late=miss?.type===6&&approach&&approach[4]>.25&&approach[1]>=.72
 const reason=!miss?'':miss.type===7?({pace:'Too slow. Build a steady canter first.',line:'Too far from the middle. Aim for the centre earlier.',angle:'Too much of an angle. Leave room to straighten after the turn.',request:'No aid at the spot. '+(r.help<2&&course.mode!==2?'Ask when the front feet reach the white mark.':'Ask on the last stride, '+(course.mode===2?'6–10':challenge(course)?'4–5.5':'3–6')+' m out.')} as Record<string,string>)[miss.decision||'request']:
 miss.type===6?(approach&&approach[1]<.72?'The balance went in the turn. Collect before it.':late?'The aid came a stride too soon. Wait for the last stride.':'Let the canter settle and ask a little later.'):
 miss.type===8?'Keep the canter forward to the far edge.':'Jump the fences in order, with the red flag on your right.'
 const musical=d&&course.id==='music'&&r.marks.length?stat('Timing',(100*r.marks.reduce((total,m)=>total+m.metrics[5]*m.coef,0)/r.marks.reduce((total,m)=>total+m.coef,0)).toFixed(1)+'%'):''
 const coaching=miss?`<p class="why"><b>${eventLabel(miss)}</b>${reason} ${btn('inspect'+Math.max(0,(takeoff?.tick||miss.tick)-125),'Watch it','link')}</p>`:''
 const gold=challenge(course)&&res.status===1?goldTime(course,horse):0
 const reward=gold&&!res.score?res.time<=gold?'Gold':(res.time-gold).toFixed(2)+' s from gold':''
 const headline=res.status!==1?endings[res.status]:d?res.score.toFixed(2)+'%':res.score?+res.score.toFixed(2)+(res.score===1?' fault':' faults'):'Clear'
 const final=q?.reason==='Championship complete'?finalRank(q):out?.place??0
 const facts=(own?.facts??'')+(final&&final<Infinity?stat('Place',ordinal(final)):'')+stat('Time',time(res.time))+(jumps.length?stat('Style',String(styleScore(jumps.map(q=>q.grade)))):'')+musical+(course.id==='event'?stat('Eventing penalties',String(convert(res.score))):'')+(!d&&res.status===1&&res.score&&sheet.timeFaults?stat('Time faults',String(sheet.timeFaults)):'')
 const sectorsRidden=course.mode===2?fieldReport(r):''
 const clear=res.status===1&&!res.score,after=lesson>=0&&clear?lesson+1:lesson
 const go=own?own.actions:lesson>=0?after===course4.length?primary('circuit','Enter a Grand Prix')+btn('train','Training'):after>lesson?primary('lesson'+after,'Next: '+course4[after].name)+btn('start','Ride again'):primary('start','Try again')+btn('train','Training'):
 (out?.waiting?primary('jumpOff','Ride the jump-off'):q?.reason==='Championship complete'?primary('salute','Closing salute'):q&&!q.ended?primary('resume','Next round'):!q?primary('start','Ride again'):primary('comp','Championships'))+(course.circuit?btn('circuit','Choose a class'):'')+(rehearsal&&course.mode===2?btn('practicebrief','Practice options'):'')
 panel(headline,(lesson>=0?lessonTitle(lesson)+' · ':'')+titleOf(course)+' · '+entryName(course,horse),`<div class="${q?'grid':''}"><div>${reward?`<div class="goldgoal">${reward}</div>`:''}<div class="stats">${facts}</div>${earned.map(id=>`<p class="earned"><b>${awards[id][0]}</b>${awards[id][1]}</p>`).join('')}${coaching}${analysis}${own?.body??''}${sectorsRidden}${out?leaders(out):''}</div>${q?standings(q):''}</div>`,
 go+(r.steps.length?btn('last','Replay'):'')+(own?'':btn('home','Main menu')),!!q||d||!!sectorsRidden||!!own?.wide,'')
 if(!view.software&&!cfg.reduced&&!d&&r.steps.length)rollReel(jumps)
}
type JumpMark=Mark&{fence:string,tick:number,name:string,height:number}
function jumpMarks(r:Ride):JumpMark[]{
 const list:JumpMark[]=[]
 course.g.forEach((g,i)=>{
  if(!g.k)return
  const lift=r.events.filter(e=>e.type===3&&e.index===i).at(-1),bad=r.events.find(e=>[6,7,8,14].includes(e.type)&&e.index===i)
  if(!lift&&!bad)return
  const mark=lift?judgeJump(lift.approach,g.w):{label:'Refusal',grade:0}
  if(bad){mark.grade=0;mark.label=({6:'Rail',7:'Refusal',8:'Water',14:'Hit'} as Record<number,string>)[bad.type]}
  list.push({...mark,fence:label(g),tick:(bad??lift)!.tick,name:mark.label,height:g.h})
 })
 return list
}
const ordinal=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
function leaders(out:Outcome){
 const rows=ranked(out.rows),mine=rows.findIndex(q=>q.you),two=twoRounds(out.class)&&!out.waiting
 const shown=rows.map((q,i)=>({q,i})).filter(({i})=>i<(mine<8?8:7)||i===mine)
 const cell=(faults:number,t:number)=>`<td>${faults===99?'':faults}</td><td>${faults===99?'Eliminated':time(t)}</td>`
 return table(['','Rider','Horse',...two?['Round','','Jump-off','']:['Faults','Time']],shown.map(({q,i})=>`<tr class="${q.you?'me':''}"><td>${q.out?'':i+1}</td><td>${teamFlag(q.team)}${q.name}</td><td>${q.horse}</td>${q.out?'<td></td><td>Eliminated</td>'+(two?'<td></td><td></td>':''):cell(q.faults,q.time)+(two?q.off?cell(q.off.faults,q.off.time):'<td></td><td></td>':'')}</tr>`),'Standings').replace('class="scroll"','class="scroll leaders"')
}
// The best and worst jumps run in slow motion behind the result.
let reel:{run:Run,ticks:number[],i:number,at:number}|undefined
const reelCams=[3,7,5]
function rollReel(jumps:JumpMark[]){
 if(!jumps.length)return
 const order=[...jumps].sort((a,b)=>Number(b.grade===0)-Number(a.grade===0)||b.height-a.height).slice(0,3)
 reel={run:new Run(wasm,course,horse,lastResult.help,lastResult.fatigue,lastResult.start,lastResult),ticks:order.map(q=>q.tick),i:0,at:0}
 cueReel()
}
function cueReel(){
 const r=reel!
 r.at=Math.max(1,r.ticks[r.i]-85);r.run.seek(r.at);view.reset();view.land.clear()
}
function drawReel(dt:number){
 const r=reel!,s=r.run.s
 r.at+=Math.min(dt,.05)*120*.4;view.optics.side=.2
 while(s[0]<r.at&&!r.run.finished&&s[0]<r.run.rec.ticks)r.run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
 view.draw(s,dt,s[0]/120,reelCams[r.i],false,cfg.dist,cfg.fov,0,0,r.run.sinceTouchdown(),false,false,r.run.prepared,r.run.leanAt(),r.run.lookAt(),r.run.rec.version,r.run.travelAt(),r.run.shoesAt(),r.run.rails)
 if(r.at>r.ticks[r.i]+125||s[0]>=r.run.rec.ticks||r.run.finished){r.i=(r.i+1)%r.ticks.length;cueReel()}
}
// Director comes first in the round of replay cameras.
function nextCamera(){
 if(screen==='replay'&&!lesson){
  if(directed){directed=undefined;cam=0}
  else if(cam===7&&run.rec.id!=='salute')directed=cuts(run.rec)
  else cam=visorStudy?(cam===8?3:8):cycleCamera(cam,true)
 }else cam=visorStudy&&screen==='replay'?(cam===8?3:8):cycleCamera(cam,screen==='replay')
 if(directed)cam=camAt(directed,run.s[0])
 view.reset();lastView=0
 if(screen==='replay')el('camname').textContent=camName();else notify(cameras[cam])
}
let photo:Photo|undefined
function takePhoto(){
 if(!run||photo)return
 if(screen==='replay'&&play)action('play')
 const s=()=>run.s
 photo=photoMode(view,canvas,s,()=>view.draw(run.s,1/120,run.s[0]/120,3,false,cfg.dist,cfg.fov,0,0,run.sinceTouchdown(),false,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails),msg=>msg&&toast(msg))
}
let filming:ReturnType<typeof film>|undefined
async function saveClip(){
 const b=ui.querySelector<HTMLElement>('[data-act=clip]')
 if(filming){
  const f=filming;filming=undefined;b?.classList.remove('live');if(b)b.textContent='Save clip'
  const {blob,ending}=await f.stop()
  if(blob.size)toast('Saved '+await saveFile('The Last Stride '+stamp()+'.'+ending,blob))
  return
 }
 try{filming=film(canvas,audio.tap())}catch{toast('This browser cannot save video.');return}
 b?.classList.add('live');if(b)b.textContent='Stop and save'
 if(!play)action('play')
}
function confirmation(name:string,title:string,desc:string,act:string,yes:string,back='pause'){
 page(name,back);panel(title,'','<p>'+desc+'</p>',primary(act,yes)+btn('back','Cancel'),false,'')
}
function go(name:string){
 if(name==='home')goHome()
 else if(name==='riding')resume()
 else if(name==='results')results()
 else if(name==='brief')brief()
 else if(name==='circuit')circuit()
 else if(name==='career')career.open()
 else if(name.startsWith('c-'))career.act(name)
 else if(name==='stable')stable()
 else if(name==='comp')selectProgram()
 else if(name==='train')training()
 else if(name==='field')fieldSchool()
 else if(name==='archive')archive()
 else if(name==='pause')pause()
 else if(name==='guide')guide()
 else if(name==='draw')drawList()
 else if(name==='standings')classification()
 else if(name==='settings')preferences()
 else goHome()
}
async function calibrate(){
 await unlock()
 if(screen!=='settings'||!el('pulse'))return
 const a=audio.a,pulse=el('pulse')
 if(!a||a.state!=='running'||cfg.mute||cfg.music===0){pulse.textContent='Turn on music first';return}
 audio.clear()
 const id=calibrating=performance.now()
 const base=a.currentTime+.42,latency=audio.advance()
 for(let j=0;j<4;j++)audio.note(j?840:1110,.21,.105,base+.625*j-latency-a.currentTime,false,0,true)
 function meter(){
  if(calibrating!==id||!pulse.isConnected||!a)return
  const phase=(a.currentTime-base)/.625
  if(phase>=4){calibrating=0;pulse.textContent='Done';pulse.style.color='';return}
  pulse.textContent=phase<0?'Ready':('Beat '+(1+Math.floor(phase)))
  pulse.style.color=phase>=0&&phase%1<.33?'#ffcf70':''
  requestAnimationFrame(meter)
 }
 meter()
}
// After a change of page the cursor of a keyboard or controller waits on the
// line the player is most likely to want.
function action(a:string){
 const from=screen
 perform(a)
 if(screen!==from||a.startsWith('tab')&&!a.startsWith('tab-')){
  if(input.device==='pad')relabelPage()
  // In a replay the arrows step through time until Up or Down asks for the controls.
  if(screen==='replay')byHand=false
  if(byHand&&!['riding','walk','boot'].includes(screen))land(screen)
 }
}
function perform(a:string){
 if(a==='calibrate'){calibrate();return}
 if(!a)return
 if(photo){
  if(a==='shutter')void photo.shutter()
  else if(a==='back'||a==='pause'||a==='padstart'){photo.end();photo=undefined;lastView=0}
  else if(a==='enter')(document.activeElement as HTMLElement)?.click()
  else if(a.startsWith('go-')){byHand=true;move(a.slice(3) as 'up')}
  return
 }
 if(screen==='bow'){
  if(['back','sheet','enter','padstart','pause'].includes(a))results()
  return
 }
 if(career.act(a))return
 if(screen==='stable'&&/^(fit-|mount\d|horse\d|pad(prev|next))/.test(a)){pressed(a);lastView=0;return}
 let id=parseInt(a.match(/\d+$/)?.[0]||'0')
 if(a==='enter'){
  let b=document.activeElement as HTMLElement
  if(ui.contains(b)&&b.matches('button,input,select,a.kit'))b.click()
  else (ui.querySelector('.primary') as HTMLButtonElement||ui.querySelector('button:not(.crumb)') as HTMLButtonElement)?.click()
 }
 else if(a.startsWith('go-')){byHand=true;move(a.slice(3) as 'up')}
 else if(a==='tab-prev'||a==='tab-next'){byHand=true;turnTab(a==='tab-prev'?-1:1)}
 else if(a==='pad-x'||a==='pad-y'){if(screen==='replay')action(a==='pad-x'?'play':'cam')}
 else if(a==='centre')view.reset()
 else if(a==='padstart')action(screen==='pause'?'continue':'enter')
 else if(a==='back'){
  if(screen==='home')return
  if(screen==='walk'&&guideFrom==='pause'){view.draw(run.s,0,run.s[0]/120,cam,true,cfg.dist,cfg.fov,0,0,run.sinceTouchdown(),false,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails)}
  if(screen==='replay'&&backPage==='results'){seek(run.rec.ticks);view.draw(run.s,0,run.s[0]/120,3,true,cfg.dist,cfg.fov,0,0,run.sinceTouchdown(),false,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails)}
  go(backPage)
 }
 else if(a==='reload')location.reload()
 else if(a==='gl'){let url=new URL(location.href);url.searchParams.set('graphics','gl');location.replace(url.href)}
 else if(a==='full'){if(window.desktop)window.desktop.fullscreen();else if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>toast('Full screen unavailable in this view.'))}
 else if(a==='mute'){cfg.mute=!cfg.mute;settings();front();ui.querySelector<HTMLElement>('[data-act=mute]')?.focus()}
 else if(a==='circuit'){if(screen==='home')wild=-1;circuit()}
 else if(a==='trails'){wild=Math.max(0,wild);circuit()}
 else if(a.startsWith('city')){
  site=id;wild=-1;sand=stops[id].sand;circuit()
  ui.querySelector<HTMLButtonElement>('.cities [aria-pressed=true]')?.focus({preventScroll:true})
 }
 else if(a.startsWith('land')){
  wild=id;circuit()
  ui.querySelector<HTMLButtonElement>('.cities [aria-pressed=true]')?.focus({preventScroll:true})
 }
 else if(a.startsWith('zone')){
  zone=id
  ui.querySelectorAll<HTMLElement>('.zones button').forEach((q,i)=>q.setAttribute('aria-pressed',String(i===id)))
  ui.querySelectorAll<HTMLElement>('.cities button').forEach((q,i)=>q.hidden=i<stops.length?!zones[id]?.[1].includes(i):id!==zones.length)
 }
 else if(/^(class|footing|lights|mount)\d$/.test(a)){
  if(a.startsWith('class'))track=id
  else if(a.startsWith('footing'))sand=!!id
  else if(a.startsWith('lights'))hour=hours(site)[id]
  else mount=id
  circuit()
  ui.querySelector<HTMLElement>('[data-act="'+a+'"]')?.focus()
 }
 else if(a==='stable'){stableFrom=screen==='circuit'?'circuit':'home';stable()}
 else if(a==='jumpOff'&&course.circuit){
  ;({site,mount,sand}=course.circuit)
  hour=course.circuit.hour??(course.circuit.floodlights?'night':'day')
  track=1;horse=mount%3
  pick(enter(),'circuit')
 }
 else if(a==='enterLand')pick(trails[wild],'circuit')
 else if(a==='enterGP'){horse=mount%3;pick(enter(),'circuit')}
 else if(a==='ride'){
  const c=quickCourse(),at=c.circuit
  if(at){({site,mount,sand}=at);hour=at.floodlights?'night':at.hour??'day';track=Math.max(0,coursesAt(site).findIndex(q=>q.id===c.id));horse=mount%3}
  pick(c,'home',!at)
 }
 else if(a==='lesson')startLesson(Math.max(0,nextLesson()))
 else if(/^lesson\d$/.test(a))startLesson(id)
 else if(a==='photo')takePhoto()
 else if(a==='clip')void saveClip()
 else if(a==='quit')window.desktop?.quit()
 else if(a==='home')goHome()
 else if(a==='draw')drawList()
 else if(a==='standings')classification()
 else if(a==='salute')salute()
 else if(a==='withdraw')confirmation('withdraw','Withdraw?','The championship ends here. Your scores so far stay on the sheet.','withdrawn','Withdraw','draw')
 else if(a==='withdrawn'&&round){
  advance(round,{score:0,time:0,status:7},round.fatigue)
  disk.session=round;persist();classification()
 }
 else if(a==='comp')selectProgram()
 else if(a==='train')training()
 else if(a==='field')fieldSchool()
 else if(a.startsWith('region')){region=id;fieldSchool()}
 else if(a.startsWith('chain'))pick(linked[id],'field',true)
 else if(a.startsWith('single'))pick(singles[id],'field',true)
 else if(a.startsWith('ghost')){withGhost=!!id;brief()}
 else if(a==='archive')archive()
 else if(a==='settings'||a==='controls'){settingFrom=screen;settingTab=a==='controls'?input.pad?2:1:settingTab;preferences()}
 else if(a.startsWith('tab')){settingTab=id;preferences()}
 else if(a.startsWith('bind-')){input.capture=a.slice(5);const target=ui.querySelector('[data-act="'+a+'"]')!;target.textContent='Press a key…'}
 else if(a==='reset'){
  const name=sections[settingTab]
  for(const l of lines[name]??[])Object.assign(cfg,{[l.key]:defaults[l.key]})
  if(name==='Controls')cfg.bindings=defaultKeys()
  if(name==='Sound')cfg.offsetMs=0
  settings();quality();preferences();toast(name+' reset')
 }
 else if(a.startsWith('disc')){disc=id;selectProgram()}
 else if(a.startsWith('quick'))pick(disciplines[screen==='brief'?0:disc].courses[id],screen==='brief'?'home':'comp')
 else if(a.startsWith('school'))pick([intro,...practice][id],'train',true)
 else if(a.startsWith('program')){
  if(disk.session&&!disk.session.ended)confirmation('replace','Start again?','The first round you finish replaces the championship you have saved.','new'+id,'Start','comp')
  else action('new'+id)
 }
 else if(a.startsWith('new'))pick(programs[id].stages[0],'comp',false,create(programs[id].id,horse,undefined,entrant(undefined,horse)))
 else if(a==='resume'&&disk.session){
  let q=structuredClone(disk.session)
  if(!q.ended)pick(programs.find(p=>p.id===q.id)!.stages[q.stage],'home',false,q)
 }
 else if(a==='pair')pairing()
 else if(a.startsWith('route')){wide=!!id;brief()}
 else if(a.startsWith('help')){cfg.help=id;settings();brief()}
 else if(a==='guide'||a==='map'){if(screen==='riding')pause();guideFrom=screen;guide()}
 else if(a==='walk')walk()
 else if(a==='design')design()
 else if(a==='redraw'){planned=undefined;design()}
 else if(a==='practicebrief')brief()
 else if(a==='start'||a==='warm'){const again=screen==='results'||screen==='restart';rideStart=a==='warm'?1:again?rideStart:0;begin(again)}
 else if(a==='continue')resume()
 else if(a==='pause'||a==='lost')pause(a==='lost'?'Controller disconnected. Continue on the keyboard or reconnect.':'')
 else if(a==='retry'){
  if(course.entry){notify('A round of the career cannot be ridden again.');return}
  // Only a championship round is worth a question.
  if(screen==='results'){if(!round&&!outcome?.waiting)begin(true)}
  else if(rehearsal||!round)begin(true)
  else{if(screen==='riding')pause();confirmation('restart','Restart?','This attempt is discarded. Earlier scores stay.','start','Restart')}
 }
 else if(a==='leave'){
  // Only a round that has cost some time is worth a question.
  if(!round&&!course.entry&&run.s[26]<20)goHome()
  else confirmation('leave','Leave the arena?','This attempt is discarded.','home','Leave')
 }
 else if(a==='retire')confirmation('retire','Retire?',course.entry?'The round counts as retired. You keep your other results.':round?'This ends the championship.':'The round ends here.','retired','Retire')
 else if(a==='retired')endRide(true)
 else if(a==='cam'){nextCamera()}
 else if(a==='hud'){hud=!hud;updateHud();if(el('lesson'))el('lesson').classList.toggle('below',hud)}
 else if(a==='line'){run.follow=!run.follow;if(screen==='pause')resume();notify(run.follow?'Following the line':'You have the reins')}
 else if(a==='omit'){resume();input.queue|=128}
 else if(a==='compare'){
  fetch('./rounds.json').then(q=>q.json()).then(async(d:Ride[])=>{
   if(screen!=='archive')return
   const clips=d.slice(2,5).map(r=>({...r,c:schooling}))
   if(clips.length!==3||clips.some(r=>r.ticks!==950||r.version!==8))throw Error('Unavailable practice lines')
   for(const clip of clips)clip.version=14
   await replay(clips[0],0,clips)
   lessonToolbar();selectAttempt(0,698)
   seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
   announce('The last stride. Select an approach or play from the final strides.')
  }).catch(()=>toast('Comparison unavailable. Check the offline copy in Settings.'))
 }
 else if(a.startsWith('attempt'))selectAttempt(id,run.s[0])
 else if(a==='salutestudy'){
  fetch('./rounds.json').then(q=>q.json()).then(async d=>{
   if(screen!=='archive')return
   const r=d.find((r:Ride)=>r.id==='salute')
   if(!r)throw Error('Missing salute')
   r.c=dressage('test','Halt at X')
   await replay(r,r.marks[1].tick-96)
   cam=5;view.reset();el('camname').textContent=cameras[cam]
   seekSpeed=.5;(el('speedplay') as HTMLSelectElement).value='0.5'
   if(cfg.reduced)actionStop()
  }).catch(()=>toast('This dressage recording could not be loaded.'))
 }
 else if(a==='extension'){
  fetch('./extension.json').then(q=>q.json()).then(async d=>{
   if(screen!=='archive')return
   if(d.hash!==hash(ring[0])||d.version!==currentRevision||d.ticks!==585)throw Error('Missing gallop replay')
   const clips:Ride[]=[currentRevision,14].map(version=>({...d,id:'extension',version,c:ring[0],horse:1,help:0,
    fatigue:0,start:0,follow:true,time:0,marks:[],result:{time:0,score:0,status:0}}))
   await replay(clips[0],425,clips)
   lessonToolbar(['Current','Earlier'])
   el('insight').setAttribute('aria-live','off')
   seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
   const marks=el('bookmark') as HTMLSelectElement
   const moments:[number,string][]=[[355,'Extend'],[368,'Gallop'],[399,'Left fore'],[420,'Final hind contact'],[425,'Takeoff'],[429,'Release'],[476,'Fence 1'],[527,'Landing']]
   marks.options[0].after(...moments.map(([tick,name])=>new Option(name,String(tick))))
   selectAttempt(0,425)
   announce('Orion at Olive grove. Compare the last hind contact as the stride opens.')
  }).catch(()=>toast('The gallop replay could not be loaded.'))
 }
 else if(a==='rise'||a==='stance'){
  fetch('./rounds.json').then(q=>q.json()).then(async(d:Ride[])=>{
   if(screen!=='archive')return
   const r=d.find(row=>row.id==='balanced')
   if(!r||r.version!==8||r.ticks!==950)throw Error('Missing first vertical')
   const stance=a==='stance'
   const clips=stance?[14,13].map(version=>({...r,c:schooling,id:'stance',version})):
    ['rise','rise-old'].map(id=>({...r,c:schooling,id,version:14}))
   await replay(clips[0],stance?781:796,clips)
   lessonToolbar(['Current','Earlier'])
   el('insight').setAttribute('aria-live','off')
   cam=stance?3:5;el('camname').textContent=cameras[cam]
   seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
   const marks=el('bookmark') as HTMLSelectElement
   marks.options[0].after(...[[721,'Jump aid'],[747,'Approach'],[781,'Takeoff'],[796,'Fold'],[800,'Rein release'],[828,'Crest'],[875,'Landing']].map(([tick,name])=>new Option(String(name),String(tick))))
   selectAttempt(0,stance?781:796)
   announce(stance?'First vertical. Watch the hind foot support the last stride.':'First vertical. Watch the shoulders and hands. Switch rider timing at the same moment.')
  }).catch(()=>toast('The first vertical could not be loaded.'))
 }
 else if(a==='push'){
  fetch('./thalia.json').then(q=>q.json()).then(async d=>{
   if(screen!=='archive')return
   const c=linked.find(row=>row.id==='sector4')!
   if(d.hash!==hash(c)||d.version!==13||d.ticks!==4365)throw Error('Incompatible approach')
   const clips=[13,12].map(version=>({...d,version,id:'push',c,horse:0,help:2,wide:true,start:0,fatigue:0,time:0,follow:false,marks:[]}))
   await replay(clips[0],1050,clips)
   lessonToolbar(['Current','Earlier'])
   cam=6;el('camname').textContent=cameras[cam]
   seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
   const marks=el('bookmark') as HTMLSelectElement
   marks.options[0].after(...[[990,'Approach'],[1018,'Jump aid'],[1049,'Hind contact'],[1050,'Takeoff'],[1056,'Release'],[1096,'Fence 5'],[1138,'Landing']].map(([tick,name])=>new Option(String(name),String(tick))))
   selectAttempt(0,1050)
   announce('Thalia. Compare hind support at takeoff with the earlier ride. Use Moments to step through the jump.')
  }).catch(()=>toast('The practice line could not be loaded.'))
 }
 else if(a==='orion'){
  fetch('./orion.json').then(q=>q.json()).then(async d=>{
   if(screen!=='archive')return
   const c=linked.find(row=>row.id==='sector4')!
   if(d.hash!==hash(c)||d.version!==12||d.ticks!==4207)throw Error('Incompatible line')
   await replay({...d,id:'orion',c,horse:1,help:2,wide:true,start:0,fatigue:0,time:0,follow:false,marks:[]},1029)
   actionStop()
   cam=6;view.reset();el('camname').textContent=cameras[cam]
   seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
   const marks=el('bookmark') as HTMLSelectElement
   marks.options[0].after(...[[985,'Approach'],[1014,'Right fore down'],[1024,'Heel rising'],[1029,'Last toe support'],[1030,'Release'],[1073,'Jump at 5']].map(([tick,name])=>new Option(String(name),String(tick))))
   announce('Orion. Last toe support. Use Previous and Next to step or choose Moments.')
  }).catch(()=>toast('The field recording could not be loaded.'))
 }
 else if(a==='recovery'){
  fetch('./recovery.json').then(q=>q.json()).then(async r=>{
   r.c=practice[4]
   if(screen!=='archive')return
   await replay(r,3680);seekSpeed=2;(el('speedplay') as HTMLSelectElement).value='2'
  }).catch(()=>toast('This practice excerpt could not be loaded.'))
 }
 else if(a==='riderclose'){
  fetch('./rounds.json').then(q=>q.json()).then(async(d:Ride[])=>{
   if(screen!=='archive')return
   const r=d.find(r=>r.id==='balanced')
   if(!r)throw Error('Missing practice line')
   await replay({...r,c:schooling,version:14},803)
   visorStudy=true;cam=8;view.reset();el('camname').textContent=cameras[cam]
   seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
   const marks=el('bookmark') as HTMLSelectElement
   marks.innerHTML='<option value="-1">Moments</option>'
   for(const [tick,name] of [[0,'Halt'],[441,'Blink'],[746,'Canter'],[803,'Lift'],[833,'Fold'],[875,'Contact'],[910,'Recovery']] as const)marks.add(new Option(name,String(tick)))
   actionStop()
   announce('Elena. Under the visor. Paused at the first vertical.')
  }).catch(()=>toast('The rider close-up is unavailable. Check your offline copy.'))
 }
 else if(a.startsWith('demo')){
  fetch('./rounds.json').then(q=>q.json()).then(async d=>{
   const r=d[id];r.c=schooling
   if(screen!=='archive')return
   await replay(r,id?1194:0)
   if(id){seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'}
  }).catch(()=>toast('The demonstration file is unavailable. Your personal replays are unaffected.'))
 }
 else if(a.startsWith('watch'))watchArchive(disk.rides[id])
 else if(a==='last'||a.startsWith('moment')||a.startsWith('inspect')){
  void replay(lastResult,id).then(()=>{if(a.startsWith('inspect')){seekSpeed=.5;(el('speedplay') as HTMLSelectElement).value='0.5'}})
 }
 else if(a==='prev'||a==='next'){play=false;seek(run.s[0]+(a==='next'?1:-1));ui.querySelector<HTMLElement>('[data-act="play"]')!.innerHTML=icon('ride')}
 else if(a==='play'){audio.clear();motion.reset();if(run.s[0]>=run.rec.ticks)seek(0);play=!play;ui.querySelector<HTMLElement>('[data-act="play"]')!.innerHTML=icon(play?'pause':'ride');tickTime=performance.now()}
 else if(a==='export'){
  let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(disk)],{type:'application/json'}));link.download='Last-Stride-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),500)
 }
 else if(a==='import')el('file').click()
 else if(a==='offline')installOffline()
 else if(a==='commit'&&pending){disk=pending;pending=undefined;persist();preferences();toast('Progress imported.')}
}
let pending:Disk|undefined
let offlineText='',installing=false
async function installOffline(){
 if(installing)return
 installing=true
 const report=(message:string)=>{
  offlineText=message
  const item=document.getElementById('pack')
  if(item)item.textContent=message
 }
 try{
  if(!('serviceWorker' in navigator))throw Error()
  report('Checking game files for offline play…')
  const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  const worker=reg.installing||reg.waiting||reg.active
  if(!worker)throw Error()
  if(worker.state==='installing')await new Promise<void>((resolve,reject)=>{
   const timer=setTimeout(()=>reject(),90000)
   const check=()=>{
    if(worker.state==='installing')return
    clearTimeout(timer);worker.removeEventListener('statechange',check)
    if(worker.state==='redundant')reject()
    else resolve()
   }
   worker.addEventListener('statechange',check);check()
  })
  if(worker===reg.waiting&&reg.active){report('Update ready. Close all game tabs to activate it.');return}
  const active=(await navigator.serviceWorker.ready).active
  if(!active)throw Error()
  await new Promise<void>((resolve,reject)=>{
   const pipe=new MessageChannel(),timer=setTimeout(()=>{pipe.port1.close();reject()},35000)
   pipe.port1.onmessage=e=>{clearTimeout(timer);pipe.port1.close();if(e.data)resolve();else reject()}
   active.postMessage('verify',[pipe.port2])
  })
  report('Offline game files verified. Reopen this address to play.')
 }catch{report('Offline check failed. Reconnect and try again on HTTPS or localhost with free storage.')}
 finally{installing=false}
}
async function unlock(){await audio.unlock();audio.set(cfg)}
document.addEventListener('pointerdown',e=>{byHand=false;input.use(e.pointerType==='touch'?'touch':'keys')},true)
document.addEventListener('click',e=>{
 const on=e.target as HTMLElement,line=on.closest<HTMLElement>('[data-step]')
 if(line){stepOption(line,on.classList.contains('less')?-1:1);return}
 let b=on.closest<HTMLElement>('[data-act]')
 if(b){unlock();action(b.dataset.act!)}
})
function stepOption(line:HTMLElement,by:number){
 const key=line.dataset.step as Parameters<typeof turnOption>[1],{value}=turnOption(cfg,key,by)
 line.querySelector('output')!.textContent=value
 line.setAttribute('aria-label',line.querySelector('span')!.textContent+': '+value)
 applied(key);explain(line)
}
ui.addEventListener('step',e=>stepOption(e.target as HTMLElement,(e as CustomEvent).detail))
for(const kind of ['focusin','pointerover'])ui.addEventListener(kind,e=>{if(screen==='settings')explain((e.target as HTMLElement).closest('[data-line],[data-delay]'))})
ui.addEventListener('input',e=>{
 let b=e.target as HTMLInputElement
 if(b.dataset.pref){
  const key=b.dataset.pref,v=Number(b.value)
  Object.assign(cfg,{[key]:v});applied(key)
  const out=b.parentElement!.querySelector('output')
  if(out)out.textContent=key==='offsetMs'?v+' ms':optionText(key,v)
  b.style.setProperty('--v',(100*(v-Number(b.min))/(Number(b.max)-Number(b.min))).toFixed(1)+'%')
 }
 if(b.id==='seek'){play=false;seek(+b.value);ui.querySelector<HTMLElement>('[data-act="play"]')!.innerHTML=icon('ride')}
 if(b.id==='walk'){walkPos=+b.value;walkFrame()}
 if(b.id==='speedplay'){audio.clear();seekSpeed=+b.value}
 if(b.id==='bookmark'&&+b.value>=0){if(['orion','push','extension','stance','rise','rise-old'].includes(run.rec.id))actionStop();seek(+b.value);b.value='-1'}
})
ui.addEventListener('change',async e=>{
 let b=e.target as HTMLInputElement
 if(b.id==='regionpick'){region=+b.value;fieldSchool()}
 if(b.id==='file'&&b.files?.length){
  pending=undefined
  try{pending=checked(JSON.parse(await b.files[0].text()));confirmation('import','Replace the save?','The file holds '+(pending.rides.length===1?'one ride':pending.rides.length+' rides')+'. It replaces everything saved here.','commit','Replace','settings')}
  catch{toast('This archive is damaged or belongs to another game version.')}
 }
})
function keyDown(e:KeyboardEvent){
 if(e.metaKey||e.ctrlKey||e.altKey&&e.code!=='AltLeft'||screen==='boot')return
 if(!audio.a)unlock()
 input.use('keys')
 if(input.capture){
  e.preventDefault()
  if(e.code==='Escape'&&input.capture!=='pause'){input.capture='';preferences();return}
  const old=input.capture,other=Object.keys(cfg.bindings).find(k=>cfg.bindings[k]===e.code)
  if(other)cfg.bindings[other]=cfg.bindings[old]
  cfg.bindings[old]=e.code
  input.capture='';const top=ui.querySelector('.body')!.scrollTop;settings();preferences();ui.querySelector('.body')!.scrollTop=top
  take(ui.querySelector<HTMLElement>('[data-act="bind-'+old+'"]'));return
 }
 if(screen==='riding'){
  const k=input.find(e.code)
  if(k){e.preventDefault();if(!e.repeat)input.press(k,true)}
  return
 }
 const on=document.activeElement as HTMLElement|null
 if(e.key!=='Escape'&&on?.matches('input:not([type=range]):not([type=checkbox]),textarea'))return
 if(e.key==='Escape'||e.code==='Backspace'){e.preventDefault();if(!e.repeat){byHand=true;if(screen!=='pause'||photo)action('back');else action('continue')}return}
 if(on?.matches('select')&&!e.key.startsWith('Arrow'))return
 if(screen==='replay'&&!photo&&!on?.matches('select')&&(!byHand||!on||on===document.body||on.id==='seek'||!e.key.startsWith('Arrow')&&!(on.matches('button')&&e.code==='Space'))){
  const cmd=({Space:'play',ArrowLeft:'prev',ArrowRight:'next',KeyC:'cam',KeyU:'hud',KeyP:'photo'} as Record<string,string>)[e.code]
  if(cmd){e.preventDefault();if(!e.repeat||cmd==='prev'||cmd==='next')action(cmd);return}
 }
 if(!e.repeat&&e.code==='KeyR'&&screen==='results'){action('retry');return}
 if(!e.repeat&&e.code==='KeyP'&&screen==='pause'){action('photo');return}
 if(!e.repeat&&(e.code==='KeyQ'||e.code==='KeyE')){action(e.code==='KeyQ'?'tab-prev':'tab-next');return}
 if(e.key.startsWith('Arrow')){e.preventDefault();action('go-'+e.key.slice(5).toLowerCase());return}
 if(e.code==='Enter'&&!on?.matches('button,a,summary')){e.preventDefault();action('enter')}
}
window.addEventListener('keydown',keyDown)
window.addEventListener('keyup',e=>{const k=input.find(e.code);if(k)input.press(k,false)})
let pointer=-1,drowsy=0
// The pause button waits out of sight until the pointer moves.
window.addEventListener('pointermove',()=>{
 ui.classList.add('awake');clearTimeout(drowsy)
 drowsy=window.setTimeout(()=>ui.classList.remove('awake'),2400)
},{passive:true})
canvas.onpointerdown=e=>{if(photo)return;if(screen==='riding'||screen==='replay'){pointer=e.pointerId;canvas.setPointerCapture(pointer);canvas.style.cursor='grabbing'}}
canvas.onpointermove=e=>{if(!photo&&e.pointerId===pointer){view.rotate(e.movementX*-.005,e.movementY*.009*(cfg.invert?-1:1));lastView=0}}
canvas.onlostpointercapture=()=>{pointer=-1;canvas.style.cursor='grab'}
canvas.ondblclick=()=>view?.reset()
ui.onpointerdown=e=>{let b=(e.target as HTMLElement).closest<HTMLElement>('[data-held]');if(b){b.setPointerCapture(e.pointerId);input.press(b.dataset.held!,true)}}
ui.addEventListener('lostpointercapture',e=>{let a=(e.target as HTMLElement).dataset.held;if(a)input.press(a,false)})
function suspend(){
 input.clear()
 if(screen==='riding')pause('The arena lost focus. Your time is held.')
 if(screen==='replay'&&play)action('play')
 if(document.hidden)audio.a?.suspend().catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else if(audio.a)unlock()});window.addEventListener('blur',suspend)
window.addEventListener('resize',()=>{menuDirty=true;lastView=0;if(screen==='riding'||screen==='replay')quality();if(screen==='replay')bottomInset=clip(1-ui.querySelector('.ride-ui')!.getBoundingClientRect().top/innerHeight,0,.52)})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();suspend();page('lost');panel('Display interrupted','','<p>The graphics card stopped answering. What was saved is safe.</p>',primary('gl','Restart'),false,'')})
// Advance the authoritative 120 Hz simulation between slow presents.
// The display and the timer consume one elapsed-time accumulator on the
// same thread. Neither predicts hoof events or advances a paused ride.
function advanceRide(live:boolean){
  const rep=!live
  const s=run.s
  const now=performance.now(),delta=(now-tickTime)*.001;tickTime=now
  if(live&&!startWait&&(delta>3||now-lastDisplay>3000)){pause('Display interrupted. The competition clock is held.');return}
  if(live&&grace&&!startWait){countIn(delta*1000);carry=0;return}
  if(live||play)carry+=delta*120*(live?1:seekSpeed)
  const audible=live||play&&seekSpeed===1
  if(audible)audio.impacts.listen(view.listener())
  while(carry>=1&&!run.finished&&(!rep||s[0]<run.rec.ticks)){
   if(carry<2)motion.previous.set(s)
   const prev=run.judge?.index
   run.step(rep?empty():aidsNow(),record)
   if(audible)audio.impacts.step(course,s,run.rails)
   if(live&&run.judge&&run.judge.index!==prev){let a=run.judge.marks.at(-1)!;notify(a.name+' <b>'+a.mark.toFixed(1)+'</b>',1.9)}
   carry--
  }
  if(audible)audio.flush(s[0],course)
}
// Avoid submitting a second software GL frame while the first is busy.
// Leave the main thread free for the clock, audio and rider controls.
let pendingDraw:ReturnType<typeof firstView>|undefined
function discardDraw(){
 pendingDraw?.dispose()
 pendingDraw=undefined
}
function canDraw(){
 return pendingDraw?.poll()!=='pending'
}
let lastDisplay=0
let rideTimer:number|undefined
function stopPulse(){
 if(rideTimer!==undefined){clearInterval(rideTimer);rideTimer=undefined}
}
function startPulse(){
 stopPulse()
 rideTimer=window.setInterval(()=>{
  if(document.hidden||presentation||startWait||run.finished)return
  const live=screen==='riding'
  if(!live&&!(screen==='replay'&&play))return
  advanceRide(live)
 },1000/120)
}
// Shortest time between frames for each frame limit, in milliseconds.
// A limit that does not divide the rate of the display still gives its frames
// on average: the next one is counted from when this one was due.
const gaps=[0,1000/60,25,1000/30]
const dueFrame=(now:number)=>now-lastView>=gaps[cfg.fps]-1.5
const drawn=(now:number)=>{const g=gaps[cfg.fps],late=now-lastView-g;lastView=late<1.5||late>g?now:now-late}
function loop(now:number){
 let dt=Math.max(.001,(now-prevClock)/1000);prevClock=now
 input.poll(screen==='riding'&&!photo,Math.min(dt,.09));let live=screen==='riding',rep=screen==='replay'
 if(screen==='settings'&&el('pad')&&el('pad').textContent!==padName()){el('pad').textContent=padName();const map=document.querySelector('.padmap');if(map)map.innerHTML=padTable()}
 if(photo){
  const pad=input.index>=0?navigator.getGamepads()[input.index]:null
  if(pad){
   const [x,y]=input.stick(pad.axes[2]||0,pad.axes[3]||0),near=(pad.buttons[6]?.value||0)-(pad.buttons[7]?.value||0)
   if(x||y)photo.turn(x*dt*1.7,y*dt);if(near)photo.zoom(near*dt*1.2)
  }
  photo.frame();requestAnimationFrame(loop);return
 }
 if(live||rep){
  const s=run.s
  if(presentation){
   const status=presentation.poll()
   if(status==='pending'){requestAnimationFrame(loop);return}
   finishPresentation()
   if(status==='failed'){
    pause('The renderer could not finish the first frame. Check your display or lower the graphics preset and choose Continue.')
    requestAnimationFrame(loop);return
   }
   // Preserve buffered aids, ignore all wall time spent preparing the view.
   lastDisplay=tickTime=performance.now();carry=0
   if(opening&&live)openUntil=now+3600
   startPulse()
  }
  if(startWait){budget.skip();motion.reset();tickTime=performance.now();carry=0}
  const audible=live||play&&seekSpeed===1
  advanceRide(live)
  if(screen!=='riding'&&screen!=='replay'){requestAnimationFrame(loop);return}
  if(rep&&(s[0]>=run.rec.ticks||run.finished)&&play)actionStop()
  if(live&&run.finished){updateHud();view.draw(s,dt,s[0]/120,cam,cfg.reduced,cfg.dist,cfg.fov,0,0,run.sinceTouchdown(),false,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails);endRide();requestAnimationFrame(loop);return}
  if(startWait||!lastView||((!rep||play)&&dueFrame(now)&&canDraw())){
   discardDraw()
   if(live&&ghost){
    ghostPose=ghost.at(s[25]<0?-1:s[26])
    view.showGhost(ghostPose,s,ghost.run.leanAt())
   }
   if(live&&!startWait&&cfg.quality===0){
    const next=budget.frame(now,cfg.fps>1,s[19]>=0||run.landingAt()<.38)
    if(next){
     view.land.load(next.level)
     if(Math.abs(view.scale-next.scale)>.001)view.resize(next.scale)
    }
   }
   updateHud()
   const pose=rep&&!play?s:motion.sample(s,carry)
   const salute=run.judge?saluteAt(pose[0],run.judge.saluteTick,run.judge.done):0
   const guide=live&&hud&&cfg.cues&&cfg.help===0&&run.follow&&(course.mode===0||course.mode===3)
   view.land.guide?.(guide?run.path:undefined,run.j)
   const wide=opening&&live&&s[5]===0&&s[25]<0&&now<openUntil
   if(opening&&!wide&&openUntil){opening=false;view.reset()}
   if(directed){const shot=camAt(directed,s[0]);if(shot!==cam){cam=shot;view.reset()}}
   view.draw(pose,dt,pose[0]/120,wide?course.mode===0||course.mode===3?9:7:cam,cfg.reduced,cfg.dist,cfg.fov,salute,rep?bottomInset:0,run.sinceTouchdown(pose),rep&&(run.rec.id==='push'||run.rec.id==='stance'||run.rec.id==='extension'),rep&&run.rec.id==='rise-old',run.prepared,run.leanAt(pose),run.lookAt(pose),run.rec.version,run.travelAt(pose),run.shoesAt(pose),run.rails)
   if(live)drawMarks(dt)
   if(rep&&(run.rec.id==='rise'||run.rec.id==='rise-old')){
    const t=s[0],step=t<721?'Canter':t<781?'Approach':t===781?'Takeoff':t<800?'Fold':t<828?'Rein release':t<849?'Crest':t<875?'Descent':'Landing'
    el('moment').textContent=t+' · '+step
    const msg='Forward lean · '+(-view.actor.torso.rotation.z*180/Math.PI).toFixed(1)+'°'
    const badge=el('insight')
    if(badge&&badge.textContent!==msg)badge.textContent=msg
   }
   drawn(now)
   if(!startWait){
    lastDisplay=performance.now()
    if(view.software&&(live||play))pendingDraw=firstView(view.r)
   }
   if(startWait){
    startWait=false;tickTime=performance.now()
    if(rep)startPulse()
    if(live){
     presentation=firstView(view.r)
     const pending=document.createElement('div')
     pending.setAttribute('role','status')
     pending.id='preparing'
     pending.textContent='Preparing the first view…'
     el('hud').setAttribute('aria-busy','true')
     ui.appendChild(pending)
    }
   }
  }
  // The ride can have paused or ended in this very frame. Sound begun now would go on behind the page.
  if(audible&&screen===(live?'riding':'replay'))audio.loop(false,s,course.id==='music'&&s[25]>=0,course)
 }else if(screen==='bow'){
  const elapsed=(now-bowStart)*.001
  if(elapsed>=1.65)results()
  else if(!lastView||now-lastView>(view.software?110:16)){
   const t=run.s[0]
   view.draw(run.s,dt,t/120+elapsed,cam,true,cfg.dist,cfg.fov,saluteAt(t+elapsed*120,t),0,run.sinceTouchdown(),false,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails)
   lastView=now
  }
 }else if(screen==='results'&&reel){
  if(dueFrame(now)&&canDraw()){drawReel(dt);drawn(now)}
 }else if(screen==='salute'){
  const t=(now-ceremonyStart)*.001
  if(!lastView||now-lastView>(view.software?145:32)){
   const bow=clip((t-.5)*1.4)*clip((3.75-t)*1.45)
   ceremony[16]=cfg.reduced?0:Math.sin(t*2.1)*.006
   view.draw(ceremony,dt,t,5,true,6.1,47,cfg.reduced?0:bow)
   lastView=now
  }
 }else if(screen==='stable'){
  if(input.pull)barn?.zoom(Math.exp(-input.pull*Math.min(dt,.05)*1.6))
  // On the software renderer the pair moves only while something changes.
  if(barn&&!canvas.classList.contains('away')&&now-lastView>=(barn.moving?view.software?40:gaps[cfg.fps]:cfg.reduced?1e9:view.software?650:gaps[cfg.fps])&&canDraw()){
   discardDraw();drawBarn(now,lastView?(now-lastView)/1000:.016)
   if(view.software)pendingDraw=firstView(view.r)
  }
  if(!calibrating)audio.loop(true,undefined)
 }else if(screen==='home'||['settings','brief','comp','train','archive','pair'].includes(screen)&&backPage!=='pause'){
  if(screen==='home'&&(menuDirty||!cfg.reduced&&now-lastView>(view.software?650:50))){drawIdle(now*.001);lastView=now}
  if(!calibrating)audio.loop(true,undefined)
 }
 requestAnimationFrame(loop)
}
function actionStop(){audio.clear();play=false;lastView=0;ui.querySelector<HTMLElement>('[data-act="play"]')!.innerHTML=icon('ride');carry=0}
init()
