// The speed test: open the game with ?speed. It rides the first seconds of seven
// places in the three presets, by itself, and writes down how fast the picture
// was. tools/speed/ has the launchers that start it with one click and keep the
// report as a file. Nothing that it does is saved with the player's progress.
import {version} from '../../package.json'
import {coursesAt,stops,visit} from '../../content/circuit'
import {trails,landOf} from '../../content/country'
import type {Course} from '../../content/courses'
import {begin} from '../app/ride/ride'
import {goHome} from '../app/pages/home'
import {app} from '../app/state'
import {perform} from './drive'
import {summary,type Cell} from './sums'
import {autoStep} from '../view/auto'
import {EngineTimes,engineIs} from './engine-times'
import './live'
import './speed.css'

const seconds=9,warmUp=1.5,apart=3
const presets=[[1,'Performance'],[2,'Balanced'],[3,'Cinematic']] as const
const ring=(site:number,name:string,night=false,evening=false):[string,Course]=>[stops[site].city+', '+name,visit(coursesAt(site)[0],site,0,stops[site].sand,night,evening)]
// Paris first, where the Grand Prix is. Then one of each kind: open stadium, old city park, hall, floodlights, and two
// landscapes, where the plants cost the most.
const places=():[string,Course][]=>[
 ring(stops.findIndex(s=>s.city==='Paris'),'Grand Prix'),
 ring(1,'open stadium'),ring(4,'evening in the park',false,true),ring(8,'indoor hall'),ring(0,'floodlights',true),
 ...[0,trails.length-1].map(i=>[landOf(trails[i])!.name+', landscape',trails[i]] as [string,Course])
]
const on=(name:string)=>app.screen===name
const frame=()=>new Promise<number>(r=>requestAnimationFrame(r))
const wait=(ms:number)=>new Promise(r=>setTimeout(r,ms))
const box=document.createElement('section')
const say=(html:string)=>{box.innerHTML=html}
let hidden=false

async function ride(place:string,course:Course,quality:number,preset:string):Promise<Cell>{
 const cell:Cell={place,preset,load:0,intervals:[],cpu:[],held:0,calls:0,triangles:0,textures:0,geometries:0,width:0,height:0}
 app.cfg.quality=quality
 app.lessonAt=-1;app.round=undefined;app.rehearsal=true;app.withGhost=false;app.wide=false;app.planned=undefined;app.rideStart=0
 app.course=course;app.horse=0
 goHome()
 const start=performance.now(),deadline=start+90000,old=app.run
 begin()
 // The journey to a new place comes first. The ride begins after it.
 while(app.run===old||!on('riding')||app.startWait||app.presentation){
  if(performance.now()>deadline)throw Error('No picture after 90 seconds')
  if(on('pause')){cell.held++;perform('continue')}
  await frame()
 }
 cell.load=(performance.now()-start)/1000
 const gl=app.view.r.getContext()
 cell.width=gl.drawingBufferWidth;cell.height=gl.drawingBufferHeight
 // What one picture costs, over all its passes.
 const {info}=app.view.r,own=app.view.draw
 const times=new EngineTimes();times.begin()
 info.autoReset=false
 app.view.draw=(...of)=>{
  info.reset();const at=performance.now()
  try{return own(...of)}finally{
   if(!app.view.card.apart)cell.cpu.push(performance.now()-at)
   times.picture()
   cell.calls=Math.max(cell.calls,info.render.calls);cell.triangles=Math.max(cell.triangles,info.render.triangles)
  }
 }
 // Whole pictures first. The last seconds take them apart, which costs a little itself.
 const {card}=app.view,{r}=app.view;card.forget()
 try{
  let begun=await frame(),last=begun,asked=0
  for(;;){
   const now=await frame()
   if(on('pause')){
    // More than three seconds without a picture. The game holds the ride.
    cell.held++;if(cell.held>6)break
    perform('continue');last=now;continue
   }
   if(!on('riding')||app.run.finished)break
   if(app.startWait||app.presentation||app.grace){last=now;continue}
   // Guided: the horse needs one word to set off, then it goes on its own.
   if(app.run.s[4]<2&&now-asked>700){asked=now;perform('up')}
   if(now-begun>warmUp*1000&&!card.apart)cell.intervals.push(now-last)
   last=now
   if(now-begun>(warmUp+seconds)*1000){
    if(card.apart||!card.works)break
    cell.card=card.ms;begun+=apart*1000
    card.apart={targets:r as never,name:()=>{const t=r.getRenderTarget();return t?(t.texture.name?t.texture.name+' ':'')+t.width+' × '+t.height:'screen'}}
   }
  }
 }finally{app.view.draw=own;info.autoReset=true;card.apart=undefined;cell.engine=times.end()}
 const middle=(l:number[])=>[...l].sort((a,b)=>a-b)[l.length>>1]
 cell.steps=[...card.steps].filter(([,l])=>l.length>2).map(([k,l])=>[k,middle(l)]);card.forget()
 cell.textures=info.memory.textures;cell.geometries=info.memory.geometries
 return cell
}
async function machine(){
 const nav=navigator as Navigator&{deviceMemory?:number,userAgentData?:{platform:string,brands:{brand:string,version:string}[],getHighEntropyValues(k:string[]):Promise<Record<string,string>>}}
 const more=await nav.userAgentData?.getHighEntropyValues(['platformVersion','architecture']).catch(()=>undefined)
 // How fast the display runs without any work to do.
 const empty:number[]=[];let last=await frame();for(let i=0;i<60;i++){const now=await frame();empty.push(now-last);last=now}
 return {game:version,gpu:app.view.gpu,auto:['Cinematic','Balanced','Performance'][autoStep()],software:app.view.software,threads:nav.hardwareConcurrency,memory:nav.deviceMemory??0,
  system:more?[nav.userAgentData!.platform,more.platformVersion,more.architecture].join(' '):nav.platform,browser:nav.userAgentData?.brands.map(b=>b.brand+' '+b.version).join(', ')??nav.userAgent,
  window:innerWidth+' × '+innerHeight,ratio:devicePixelRatio,display:Math.round(1000/(empty.sort((a,b)=>a-b)[30]||1)),engine:engineIs(),unlimited:new URLSearchParams(location.search).has('unlimited')}
}
async function test(){
 box.id='speed';document.body.append(box)
 const only=new URLSearchParams(location.search).get('speed'),before={...app.cfg}
 Object.assign(app.cfg,{help:0,render:1,fps:4,reduced:false,mute:true,hud:0});app.audio.set(app.cfg)
 document.addEventListener('visibilitychange',()=>{hidden||=document.hidden})
 const list=places().slice(0,only==='short'?1:7),cells:Cell[]=[],failed:string[]=[]
 const about=await machine();let n=0
 for(const [place,course] of list)for(const [quality,preset] of presets){
  n++;say(`<b>Speed test ${n} of ${list.length*presets.length}</b><span>${place}, ${preset}</span><small>Please leave the mouse and keyboard alone and keep this window in front.</small>`)
  await wait(50)
  try{cells.push(await ride(place,course,quality,preset))}catch(e){failed.push(place+', '+preset+': '+(e as Error).message)}
 }
 Object.assign(app.cfg,before);app.audio.set(app.cfg);goHome()
 const report=summary(about,cells,failed,hidden)
 const kept=await fetch('./report',{method:'POST',headers:{'content-type':'text/plain;charset=utf-8'},body:report.text}).then(r=>r.ok?r.text():'').catch(()=>'')
 box.classList.add('done')
 say(`<b>The speed test is finished</b>${report.table}<p>${kept?'The report is saved. You can close this window.':'Save the report and send it to the project.'}</p>${kept?'':'<a>Save report</a>'}`)
 if(kept)box.lastElementChild!.append(document.createElement('br'),kept)
 const link=box.querySelector('a')
 if(link){link.href=URL.createObjectURL(new Blob([report.text],{type:'text/plain'}));link.download='speed-report.txt'}
 document.documentElement.dataset.speed='done'
}
if(typeof location!=='undefined'&&new URLSearchParams(location.search).has('speed'))void (async()=>{
 while(!document.querySelector('.home'))await wait(100)
 await wait(500)
 try{await test()}catch(e){say('<b>The speed test stopped</b><p></p>');box.querySelector('p')!.textContent=(e as Error).message;document.documentElement.dataset.speed='failed'}
})()
