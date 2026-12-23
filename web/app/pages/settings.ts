import {version as buildVersion} from '../../../package.json'
import {buttonFor,defaultKeys,defaults,keyname,keys} from '../../controls'
import {button} from '../../glyph'
import {rumble} from '../../haptics'
import {lines,row as optionRow,sections,turn as turnOption} from '../../options'
import {btn,el,filesLink,panel,tabs,ui} from '../../ui'
import {on} from '../actions'
import {persist,prepareRide,quality,settings} from '../apply'
import {page,unlock} from '../flow'
import {toast} from '../format'
import {input} from '../input'
import {onScreen} from '../screens'
import {app} from '../state'
export function preferences(){
 page('settings',app.settingFrom)
 const name=sections[app.settingTab],list=lines[name]
 const rows=list?.map((l,i)=>optionRow(app.cfg,l,i)).join('')??''
 const extra=name==='Controls'?Object.entries(keys).map(([id,k])=>`<div class="opt"><span>${k[1]}</span>${btn('bind-'+id,'<kbd>'+keyLabel(id)+'</kbd>','keycap')}</div>`).join(''):
 name==='Controller'?`<p id="pad" class="under">${padName()}</p><div class="padmap">${padTable()}</div>`:
 name==='Sound'?`<label class="opt" data-delay><span>Freestyle music advance</span><input type="range" data-pref="offsetMs" aria-label="Freestyle music advance" min="-100" max="100" step="5" value="${app.cfg.offsetMs}"><output>${app.cfg.offsetMs} ms</output></label><div class="opt"><span>Four beats to compare</span>${btn('calibrate','Play','keycap')}<output id="pulse" role="status">Ready</output></div>`:
 name==='Save data'?savePage():name==='Credits'?creditsPage():''
 panel('Settings','',tabs(sections,app.settingTab,'tab',true)+(list?`<div class="options"><div>${rows}${extra}</div><aside id="about"></aside></div>`:extra),list?btn('reset','Reset '+name.toLowerCase()):'',true)
 if(list)explain(ui.querySelector<HTMLElement>('[data-line]')!)
 if(name==='Save data'&&import.meta.env.PROD&&!window.desktop){
  const pack=el('pack')
  if(app.offlineText)pack.textContent=app.offlineText
  else fetch('./manifest.json').then(r=>r.json()).then((items:{bytes:number}[])=>{
   if(!app.offlineText)pack.textContent='The whole game takes '+Math.round(items.reduce((n,f)=>n+f.bytes,0)/1e6)+' MB.'
  }).catch(()=>{if(!app.offlineText)pack.textContent='Go online to install the game.'})
 }
}
const keyLabel=(id:string)=>keyname(app.cfg.bindings[id])
export const padName=()=>input.pad?input.pad.replace(/\s*\(.*$/,''):'No controller connected'
export function padTable(){
 const id=input.pad,use:[string,string][]=[['up','Canter, more pace'],['down','Slower gait'],['jump','Jump, salute'],['collect','Collect'],['short','Shorten'],['long','Lengthen'],['lead','Change lead'],['stop','Halt, step back'],['cam','Camera'],['retry','Restart'],['pause','Pause'],['latL','Leg-yield left'],['latR','Leg-yield right']]
 return use.map(([k,name])=>`<span>${button(id,buttonFor(app.cfg.layout,k))}${name}</span>`).join('')
}
export function explain(row:HTMLElement|null){
 const about=document.getElementById('about')
 if(!about||!row)return
 const l=lines[sections[app.settingTab]]?.[Number(row.dataset.line)]
 about.innerHTML=l?`<h3>${l.name}</h3><p>${l.note}</p>`:row.dataset.delay!==undefined?'<h3>Freestyle music advance</h3><p>Raise it if the beat reaches you late, as it does with wireless headphones. Judging and the clock stay as they are.</p>':''
}
// A choice takes effect at once, also behind the pause menu.
export function applied(key:string){
 settings()
 if(key==='quality'||key==='render'){
  quality();app.menuDirty=true
  if(key==='quality'&&app.settingFrom==='pause'){prepareRide(app.course,app.horse);if(app.view.land.footing)app.run.restoreFooting(app.view.land.footing.stepAt)}
 }
 if(key==='layout'&&document.querySelector('.padmap'))document.querySelector('.padmap')!.innerHTML=padTable()
 if(key==='rumble')rumble(input.index,'land',app.cfg.rumble)
}
const savePage=()=>`<div class="grid"><section><h3>${app.storeOK?window.desktop?'Saved on this computer':'Saved in this browser':'Not saved'}</h3><p>${app.storeOK?'Settings, results, the current championship and your last eight rides.':'This browser does not allow storage. Export the save before you close the page.'}</p><div class="pairrow">${btn('export','Export save')}${btn('import','Import save')}<input id="file" hidden type="file" accept=".json"></div></section><section>
 ${import.meta.env.PROD&&!window.desktop?'<h3>Play offline</h3>'+btn('offline','Install or check','secondary')+'<p id="pack" role="status">Checking the size of the game…</p>':''}${filesLink()}<p>Version ${buildVersion} · ${app.view.backend}</p></section></div>`
const creditsPage=()=>`<div class="credits"><p>Original courses and fictional competitors. Grand Prix arenas are artistic interpretations of real venues. This independent game has no official affiliation.</p>
 <h4>Horse</h4><p>Adapted from “1801005 - Ping Pong” by <a href="https://sketchfab.com/3d-models/f753ec2a20c24063ac0b9bccd04329b2" target="_blank" rel="noopener">artylobster</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, with a new coat, rig, mane, tail and tack.</p>
 <h4>Riders and spectators</h4><p>MakeHuman figures with clothes and hair by toigo, Elvaerwyn, Joel Palmius, Namuhekam, cortu, jujube and AEthelraed Unraed (CC0).</p>
 <h4>Skies, plants and surfaces</h4><p>Greg Zaal, Jarod Guest, Andreas Mischok, Sergej Majboroda, Dimitrios Savva, Rob Tuytel, Rico Cilliers, James Ray Cock, Jenelle van Heerden, Kless Gyzen, Charlotte Baglioni and Amal Kumar via Poly Haven (CC0). Cloth, leather, turf and sand scans by ambientCG (CC0).</p>
 <h4>Maps</h4><p>Mountains from Terrain Tiles by Mapzen and its public sources, with <a href="https://cloudless.eox.at" target="_blank" rel="noopener">EOxCloudless</a> by EOX IT Services GmbH, contains modified Copernicus Sentinel data 2016 (CC BY 4.0). Buildings, water and trees around the surveyed venues © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL).</p>
 <h4>Sound</h4><p>Menu music and location sounds made with Suno. Hooves and breaths combine simulation with CC0 recordings by craigsmith, gbnelso, Garuda1982 and mrrap4food on Freesound.</p>
 <h4>Type</h4><p>Archivo and Barlow Condensed (OFL).</p></div>`
export async function calibrate(){
 await unlock()
 if(app.screen!=='settings'||!el('pulse'))return
 const a=app.audio.a,pulse=el('pulse')
 if(!a||a.state!=='running'||app.cfg.mute||app.cfg.music===0){pulse.textContent='Turn on music first';return}
 app.audio.clear()
 const id=app.calibrating=performance.now()
 const base=a.currentTime+.42,latency=app.audio.advance()
 for(let j=0;j<4;j++)app.audio.note(j?840:1110,.21,.105,base+.625*j-latency-a.currentTime,false,0,true)
 function meter(){
  if(app.calibrating!==id||!pulse.isConnected||!a)return
  const phase=(a.currentTime-base)/.625
  if(phase>=4){app.calibrating=0;pulse.textContent='Done';pulse.style.color='';return}
  pulse.textContent=phase<0?'Ready':('Beat '+(1+Math.floor(phase)))
  pulse.style.color=phase>=0&&phase%1<.33?'#ffcf70':''
  requestAnimationFrame(meter)
 }
 meter()
}
export function stepOption(line:HTMLElement,by:number){
 const key=line.dataset.step as Parameters<typeof turnOption>[1],{value}=turnOption(app.cfg,key,by)
 line.querySelector('output')!.textContent=value
 line.setAttribute('aria-label',line.querySelector('span')!.textContent+': '+value)
 applied(key);explain(line)
}
// What the buttons do.
on('settings controls',(_,a)=>{app.settingFrom=app.screen;app.settingTab=a==='controls'?input.pad?2:1:app.settingTab;preferences()})
on('tab*',id=>{app.settingTab=id;preferences()})
on('bind-*',(_,a)=>{input.capture=a.slice(5);const target=ui.querySelector('[data-act="'+a+'"]')!;target.textContent='Press a key…'})
on('reset',()=>{
 const name=sections[app.settingTab]
 for(const l of lines[name]??[])Object.assign(app.cfg,{[l.key]:defaults[l.key]})
 if(name==='Controls')app.cfg.bindings=defaultKeys()
 if(name==='Sound')app.cfg.offsetMs=0
 settings();quality();preferences();toast(name+' reset')
})
on('export',()=>{
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(app.disk)],{type:'application/json'}));link.download='Last-Stride-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),500)
})
on('import',()=>el('file').click())
on('commit',()=>{
if(!app.pending)return
app.disk=app.pending;app.pending=undefined;persist();preferences();toast('Progress imported.')})
onScreen('settings',{open:preferences})
