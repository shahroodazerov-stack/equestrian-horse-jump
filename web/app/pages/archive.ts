import {tr} from '../../../content/text'
import {stops} from '../../../content/circuit'
import {dressage,ring,schooling} from '../../../content/courses'
import {linked} from '../../../content/field'
import {practice} from '../../competition'
import {coreOf,loadCore} from '../../riding-core'
import {Run} from '../../run'
import {cameras} from '../../scene'
import {hash} from '../../sim'
import {announce,btn,choice,el,panel,ui} from '../../ui'
import {Ride} from '../../vault'
import {on} from '../actions'
import {page} from '../flow'
import {entryName,reveal,time,titleOf,toast} from '../format'
import {actionStop,replay,seek} from '../ride/replay'
import {onScreen} from '../screens'
import {app,endings} from '../state'
// The fold is still open after one of its clips.
let slowed=false
export function archive(){
 page('archive')
 const film:[string,string,string][]=[['demo0',tr`A clear round`,tr`Eight fences`],['demo1',tr`A rail down`,tr`Quarter speed`],['compare',tr`Three approaches`,tr`Balanced, deep and late`],['recovery',tr`A refusal and a second try`,tr`Cross-country`],['riderclose',tr`The rider over a vertical`,tr`Close-up`],['salutestudy',tr`Halt and salute`,tr`Dressage`]]
 const slow:[string,string,string][]=[['extension',tr`Into gallop`,tr`Cross-country`],['stance',tr`The last stride`,tr`To the takeoff`],['push',tr`Pushing off`,tr`Oxer`],['rise',tr`Fold and release`,tr`First vertical`],['orion',tr`The wide line`,tr`Cross-country`]]
 const ride=(r:Ride,i:number)=>choice('watch'+i,(r.c.circuit?stops[r.c.circuit.site].city+' · ':'')+titleOf(r.c),entryName(r.c,r.horse)+' · '+time(r.result.time),false,r.result.status===1?r.c.mode===1?r.result.score.toFixed(2)+'%':r.result.score?tr`${+r.result.score.toFixed(1)} faults`:tr`Clear`:endings[r.result.status])
 panel(tr`Replays`,'',`<div class="grid"><div><span class="tag">${tr`Your rides`}</span>${app.disk.rides.length?app.disk.rides.map(ride).join(''):`<p>${tr`Your last eight rounds appear here.`}</p>`}</div><div><span class="tag">${tr`Study`}</span>${film.map(([id,name,note])=>choice(id,name,note)).join('')}<details${slowed?' open':''}><summary>${tr`Slow motion`}</summary>${slow.map(([id,name,note])=>choice(id,name,note)).join('')}</details></div></div>`,'',true)
 ui.querySelector('details')!.ontoggle=e=>{if(slowed!==(slowed=(e.target as HTMLDetailsElement).open))reveal(e)}
}
export async function watchArchive(r:Ride){
 try{await loadCore(r.version)}catch{toast(tr`The earlier replay module could not be loaded.`);return}
 if(app.screen==='archive')replay(r)
}
const lessons=[tr`Balanced`,tr`Deep`,tr`Late`]
const insights=[tr`Ask at 5.4 m. Takeoff at 2.345 m.`,tr`A late aid brings takeoff 15 cm closer.`,tr`The request follows the refusal. Four faults.`]
export function lessonToolbar(names=lessons){
 if(!app.lesson)return
 const bar=document.createElement('div')
 bar.id='lesson'
 bar.innerHTML=`<div role="group" aria-label="${tr`Compare the last stride`}">${names.map((name,i)=>btn('attempt'+i,name,'tab')).join('')}</div><span id="insight" aria-live="polite"></span>`
 ui.prepend(bar)
}
export function selectAttempt(i:number,tick:number){
 if(!app.lesson||!app.lesson[i]||app.screen!=='replay')return
 const clip=app.lesson[i]
 app.run=new Run(coreOf(clip.version),clip.c,clip.horse,clip.help,clip.fatigue,clip.start,clip)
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
 marks.innerHTML=`<option value="-1">${tr`Moments`}</option><option value="593">${tr`Shorten stride`}</option><option value="698">${tr`Approach`}</option><option value="777">${tr`Before lift`}</option><option value="784">${tr`Decision`}</option><option value="820">${tr`After the decision`}</option>`
 if(landing){
  marks.add(new Option('Before landing',String(landing.tick-4)))
  marks.add(new Option('Landing',String(landing.tick)))
 }
 marks.add(new Option('Recovery',String(landing?landing.tick+24:871)))
 seek(tick)
}
// What the buttons do.
on('archive',()=>archive())
on('compare',()=>{
 fetch('./rounds.json').then(q=>q.json()).then(async(d:Ride[])=>{
  if(app.screen!=='archive')return
  const clips=d.slice(2,5).map(r=>({...r,c:schooling}))
  if(clips.length!==3||clips.some(r=>r.ticks!==950||r.version!==8))throw Error('Unavailable practice lines')
  for(const clip of clips)clip.version=14
  await replay(clips[0],0,clips)
  lessonToolbar();selectAttempt(0,698)
  app.seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
  announce(tr`The last stride. Select an approach or play from the final strides.`)
 }).catch(()=>toast(tr`Comparison unavailable. Check the offline copy in Settings.`))
})
on('attempt*',id=>selectAttempt(id,app.run.s[0]))
on('salutestudy',()=>{
 fetch('./rounds.json').then(q=>q.json()).then(async d=>{
  if(app.screen!=='archive')return
  const r=d.find((r:Ride)=>r.id==='salute')
  if(!r)throw Error('Missing salute')
  r.c=dressage('test','Halt at X')
  await replay(r,r.marks[1].tick-96)
  app.cam=5;app.view.reset();el('camname').textContent=cameras[app.cam]
  app.seekSpeed=.5;(el('speedplay') as HTMLSelectElement).value='0.5'
  if(app.cfg.reduced)actionStop()
 }).catch(()=>toast(tr`This dressage recording could not be loaded.`))
})
on('extension',()=>{
 fetch('./extension.json').then(q=>q.json()).then(async d=>{
  if(app.screen!=='archive')return
  if(d.hash!==hash(ring[0])||d.version!==21||d.ticks!==585)throw Error('Missing gallop replay')
  const clips:Ride[]=[21,14].map(version=>({...d,id:'extension',version,c:ring[0],horse:1,help:0,
   fatigue:0,start:0,follow:true,time:0,marks:[],result:{time:0,score:0,status:0}}))
  await replay(clips[0],425,clips)
  lessonToolbar([tr`Current`,tr`Earlier`])
  el('insight').setAttribute('aria-live','off')
  app.seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
  const marks=el('bookmark') as HTMLSelectElement
  const moments:[number,string][]=[[355,tr`Extend`],[368,tr`Gallop`],[399,tr`Left fore`],[420,tr`Final hind contact`],[425,tr`Takeoff`],[429,tr`Release`],[476,tr`Fence 1`],[527,tr`Landing`]]
  marks.options[0].after(...moments.map(([tick,name])=>new Option(name,String(tick))))
  selectAttempt(0,425)
  announce(tr`Orion at Olive grove. Compare the last hind contact as the stride opens.`)
 }).catch(()=>toast(tr`The gallop replay could not be loaded.`))
})
on('rise stance',(id,a)=>{
 fetch('./rounds.json').then(q=>q.json()).then(async(d:Ride[])=>{
  if(app.screen!=='archive')return
  const r=d.find(row=>row.id==='balanced')
  if(!r||r.version!==8||r.ticks!==950)throw Error('Missing first vertical')
  const stance=a==='stance'
  const clips=stance?[14,13].map(version=>({...r,c:schooling,id:'stance',version})):
   ['rise','rise-old'].map(id=>({...r,c:schooling,id,version:14}))
  await replay(clips[0],stance?781:796,clips)
  lessonToolbar([tr`Current`,tr`Earlier`])
  el('insight').setAttribute('aria-live','off')
  app.cam=stance?3:5;el('camname').textContent=cameras[app.cam]
  app.seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
  const marks=el('bookmark') as HTMLSelectElement
  marks.options[0].after(...[[721,tr`Jump aid`],[747,tr`Approach`],[781,tr`Takeoff`],[796,tr`Fold`],[800,tr`Rein release`],[828,tr`Crest`],[875,tr`Landing`]].map(([tick,name])=>new Option(String(name),String(tick))))
  selectAttempt(0,stance?781:796)
  announce(stance?tr`First vertical. Watch the hind foot support the last stride.`:tr`First vertical. Watch the shoulders and hands. Switch rider timing at the same moment.`)
 }).catch(()=>toast(tr`The first vertical could not be loaded.`))
})
on('push',()=>{
 fetch('./thalia.json').then(q=>q.json()).then(async d=>{
  if(app.screen!=='archive')return
  const c=linked.find(row=>row.id==='sector4')!
  if(d.hash!==hash(c)||d.version!==13||d.ticks!==4365)throw Error('Incompatible approach')
  const clips=[13,12].map(version=>({...d,version,id:'push',c,horse:0,help:2,wide:true,start:0,fatigue:0,time:0,follow:false,marks:[]}))
  await replay(clips[0],1050,clips)
  lessonToolbar([tr`Current`,tr`Earlier`])
  app.cam=6;el('camname').textContent=cameras[app.cam]
  app.seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
  const marks=el('bookmark') as HTMLSelectElement
  marks.options[0].after(...[[990,tr`Approach`],[1018,tr`Jump aid`],[1049,tr`Hind contact`],[1050,tr`Takeoff`],[1056,tr`Release`],[1096,tr`Fence 5`],[1138,tr`Landing`]].map(([tick,name])=>new Option(String(name),String(tick))))
  selectAttempt(0,1050)
  announce(tr`Thalia. Compare hind support at takeoff with the earlier ride. Use Moments to step through the jump.`)
 }).catch(()=>toast(tr`The practice line could not be loaded.`))
})
on('orion',()=>{
 fetch('./orion.json').then(q=>q.json()).then(async d=>{
  if(app.screen!=='archive')return
  const c=linked.find(row=>row.id==='sector4')!
  if(d.hash!==hash(c)||d.version!==12||d.ticks!==4207)throw Error('Incompatible line')
  await replay({...d,id:'orion',c,horse:1,help:2,wide:true,start:0,fatigue:0,time:0,follow:false,marks:[]},1029)
  actionStop()
  app.cam=6;app.view.reset();el('camname').textContent=cameras[app.cam]
  app.seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
  const marks=el('bookmark') as HTMLSelectElement
  marks.options[0].after(...[[985,tr`Approach`],[1014,tr`Right fore down`],[1024,tr`Heel rising`],[1029,tr`Last toe support`],[1030,tr`Release`],[1073,tr`Jump at 5`]].map(([tick,name])=>new Option(String(name),String(tick))))
  announce(tr`Orion. Last toe support. Use Previous and Next to step or choose Moments.`)
 }).catch(()=>toast(tr`The field recording could not be loaded.`))
})
on('recovery',()=>{
 fetch('./recovery.json').then(q=>q.json()).then(async r=>{
  r.c=practice[4]
  if(app.screen!=='archive')return
  await replay(r,3680);app.seekSpeed=2;(el('speedplay') as HTMLSelectElement).value='2'
 }).catch(()=>toast(tr`This practice excerpt could not be loaded.`))
})
on('riderclose',()=>{
 fetch('./rounds.json').then(q=>q.json()).then(async(d:Ride[])=>{
  if(app.screen!=='archive')return
  const r=d.find(r=>r.id==='balanced')
  if(!r)throw Error('Missing practice line')
  await replay({...r,c:schooling,version:14},803)
  app.visorStudy=true;app.cam=8;app.view.reset();el('camname').textContent=cameras[app.cam]
  app.seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'
  const marks=el('bookmark') as HTMLSelectElement
  marks.innerHTML=`<option value="-1">${tr`Moments`}</option>`
  for(const [tick,name] of [[0,tr`Halt`],[441,tr`Blink`],[746,tr`Canter`],[803,tr`Lift`],[833,tr`Fold`],[875,tr`Contact`],[910,tr`Recovery`]] as const)marks.add(new Option(name,String(tick)))
  actionStop()
  announce(tr`Elena. Under the visor. Paused at the first vertical.`)
 }).catch(()=>toast(tr`The rider close-up is unavailable. Check your offline copy.`))
})
on('demo*',id=>{
 fetch('./rounds.json').then(q=>q.json()).then(async d=>{
  const r=d[id];r.c=schooling
  if(app.screen!=='archive')return
  await replay(r,id?1194:0)
  if(id){app.seekSpeed=.25;(el('speedplay') as HTMLSelectElement).value='0.25'}
 }).catch(()=>toast(tr`The demonstration file is unavailable. Your personal replays are unaffected.`))
})
on('watch*',id=>watchArchive(app.disk.rides[id]))
onScreen('archive',{open:archive})
