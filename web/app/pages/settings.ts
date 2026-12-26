import {aidsName} from '../../interface/aids-page'
import {layoutName} from '../../interface/controls-page'
import {creditsPage} from '../../interface/credits'
import '../../interface/credits.css'
import '../../interface/setup.css'
import {game} from '../../interface/brand'
import {choose,language,languages,small,tr} from '../../../content/text'
import {version as buildVersion} from '../../../package.json'
import {defaults} from '../../controls'
import {lines,row as optionRow,sections,titles,turn as turnOption,valueOf} from '../../options'
import {btn,el,filesLink,panel,tabs,ui} from '../../ui'
import {on} from '../actions'
import {persist,prepareRide,quality,settings} from '../apply'
import {page,unlock} from '../flow'
import {toast} from '../format'
import {onScreen} from '../screens'
import {app} from '../state'
export function preferences(){
 page('settings',app.settingFrom)
 const name=sections[app.settingTab],list=lines[name]
 // The assists and the controls have pages of their own, and these lines lead to them.
 const way=(act:string,what:string,is:string,about:string)=>`<button class="opt leads" data-act="${act}" data-about="${about}"><span>${what}</span><output>${is}</output></button>`
 const rows=(name==='Riding'?way('aids',tr`Assists`,aidsName(),tr`What the rider does alone and what you ride.`)+way('controls',tr`Controls`,layoutName(),tr`Keys, buttons and sticks.`):name==='Display'&&languages.length>1&&app.settingFrom!=='pause'?way('language',tr`Language`,languages.find(l=>l.code===language)?.name??'',tr`The commentary, the letters and what people say stay in English.`):'')+(list?.map((l,i)=>optionRow(app.cfg,l,i)).join('')??'')
 const extra=name==='Sound'?`<label class="opt" data-delay><span>${tr`Freestyle music advance`}</span><input type="range" data-pref="offsetMs" aria-label="${tr`Freestyle music advance`}" min="-100" max="100" step="5" value="${app.cfg.offsetMs}"><output>${tr`${app.cfg.offsetMs} ms`}</output></label><div class="opt"><span>${tr`Four beats to compare`}</span>${btn('calibrate',tr`Play`,'keycap')}<output id="pulse" role="status">${tr`Ready`}</output></div>`:
 name==='Save data'?savePage():name==='Credits'?creditsPage():''
 panel(tr`Settings`,'',`<div class="setup">${tabs(sections.map(k=>titles[k]),app.settingTab,'tab',true)}<div class="rows">${rows}${extra}</div>${list?'<aside id="about"></aside>':''}</div>`,list?btn('reset',tr`Reset ${small(titles[name])}`):'',true,tr`Back`,'','setuppage')
 if(list)explain(ui.querySelector<HTMLElement>('[data-about],[data-line]')!)
 if(name==='Save data'&&import.meta.env.PROD&&!window.desktop){
  const pack=el('pack')
  if(app.offlineText)pack.textContent=app.offlineText
  else fetch('./manifest.json').then(r=>r.json()).then((items:{bytes:number}[])=>{
   if(!app.offlineText)pack.textContent=tr`The whole game takes ${Math.round(items.reduce((n,f)=>n+f.bytes,0)/1e6)} MB.`
  }).catch(()=>{if(!app.offlineText)pack.textContent=tr`Go online to install the game.`})
 }
}
export function explain(row:HTMLElement|null){
 const about=document.getElementById('about')
 if(!about||!row)return
 if(row.dataset.about){about.innerHTML=`<h3>${row.querySelector('span')!.textContent}</h3><p>${row.dataset.about}</p>`;return}
 const l=lines[sections[app.settingTab]]?.[Number(row.dataset.line)]
 about.innerHTML=l?`<h3>${l.name}</h3>${l.note?`<p>${l.note}</p>`:''}`:row.dataset.delay!==undefined?`<h3>${tr`Freestyle music advance`}</h3><p>${tr`Raise it for wireless headphones that play late.`}</p>`:''
}
// A choice takes effect at once, also behind the pause menu.
export function applied(key:string){
 settings()
 if(key==='quality'||key==='render'){
  quality();app.menuDirty=true
  if(key==='quality'&&app.settingFrom==='pause'){prepareRide(app.course,app.horse);if(app.view.land.footing)app.run.restoreFooting(app.view.land.footing.stepAt)}
 }
}
const savePage=()=>`<div class="grid"><section><h3>${app.storeOK?window.desktop?tr`Saved on this computer`:tr`Saved in this browser`:tr`Not saved`}</h3><p>${app.storeOK?tr`Settings, results, championship and the last eight rides.`:tr`This browser keeps nothing. Export the save before you close the page.`}</p><div class="pairrow">${btn('export',tr`Export save`)}${btn('import',tr`Import save`)}<input id="file" hidden type="file" accept=".json"></div></section><section>
 ${import.meta.env.PROD&&!window.desktop?`<h3>${tr`Play offline`}</h3>${btn('offline',tr`Install or check`,'secondary')}<p id="pack" role="status">${tr`Checking the size`}</p>`:''}${filesLink()}<p>${tr`Version ${buildVersion} · ${app.view.backend}`}</p></section></div>`
export async function calibrate(){
 await unlock()
 if(app.screen!=='settings'||!el('pulse'))return
 const a=app.audio.a,pulse=el('pulse')
 if(!a||a.state!=='running'||app.cfg.mute||app.cfg.music===0){pulse.textContent=tr`Turn on music first`;return}
 app.audio.clear()
 const id=app.calibrating=performance.now()
 const base=a.currentTime+.42,latency=app.audio.advance()
 for(let j=0;j<4;j++)app.audio.note(j?840:1110,.21,.105,base+.625*j-latency-a.currentTime,false,0,true)
 function meter(){
  if(app.calibrating!==id||!pulse.isConnected||!a)return
  const phase=(a.currentTime-base)/.625
  if(phase>=4){app.calibrating=0;pulse.textContent=tr`Done`;pulse.style.color='';return}
  pulse.textContent=phase<0?tr`Ready`:(tr`Beat ${(1+Math.floor(phase))}`)
  pulse.style.color=phase>=0&&phase%1<.33?'var(--fast)':''
  requestAnimationFrame(meter)
 }
 meter()
}
export function stepOption(line:HTMLElement,by:number){
 const key=line.dataset.step as Parameters<typeof turnOption>[1]
 turnOption(app.cfg,key,by)
 // One choice can change what the lines beside it stand at.
 for(const l of lines[sections[app.settingTab]]??[]){
  const e=ui.querySelector<HTMLElement>(`[data-step="${l.key}"]`),value=valueOf(app.cfg,l)
  if(e&&e.querySelector('output')!.textContent!==value){e.querySelector('output')!.textContent=value;e.setAttribute('aria-label',l.name+': '+value)}
 }
 applied(key);explain(line)
}
// What the buttons do.
on('settings',()=>{app.settingFrom=app.screen;preferences()})
on('tab*',id=>{app.settingTab=id;preferences()})
on('reset',()=>{
 const name=sections[app.settingTab]
 for(const l of lines[name]??[])Object.assign(app.cfg,{[l.key]:defaults[l.key]})
 if(name==='Display')app.cfg.map=true
 if(name==='Sound')app.cfg.offsetMs=0
 settings();quality();preferences();toast(tr`${titles[name]} reset`)
})
on('export',()=>{
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(app.disk)],{type:'application/json'}));link.download=game+'-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),500)
})
on('import',()=>el('file').click())
on('commit',()=>{
if(!app.pending)return
app.disk=app.pending;app.pending=undefined;persist();preferences();toast(tr`Progress imported.`)})
// The page loads once more in the other language. That would end a round, so there is no such
// line behind the pause menu.
on('language',()=>{choose(languages[(languages.findIndex(l=>l.code===language)+1)%languages.length].code);location.reload()})
onScreen('settings',{open:preferences})
