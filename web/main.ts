// The game starts here. What a page or a ride does lives in web/app. A new
// part of the game brings its own folder with a feature.ts, which is loaded
// lazily by boot.ts (scene features in parallel with web/scene.ts, secondary
// pages and modes on demand with hover/focus/idle prefetch) so this initial
// boot shell stays tiny (< 100 KB) and cold open paints immediately.
import './style.css'
import {loadLanguage,needsLanguage,tr} from '../content/text'

// Restore cached barn portrait and display preferences immediately before the app bundle arrives.
try{
 const [key,picture]=JSON.parse(localStorage.getItem('last-stride-barn')??'[]')
 if(key&&/^data:image\/(webp|jpeg);base64,[\w+/=]+$/.test(picture))document.documentElement.style.setProperty('--barn',`url("${picture}")`)
}catch{}
try{
 const raw=localStorage.getItem('athens-04')
 if(raw){
  const cfg=JSON.parse(raw) as {contrast?:boolean,text?:number}
  if(cfg.contrast)document.body.classList.add('hc')
  if(typeof cfg.text==='number'&&Number.isFinite(cfg.text))document.documentElement.style.setProperty('--text',String(cfg.text))
 }
}catch{}
const stage=document.getElementById('stage')
if(stage&&!needsLanguage)stage.textContent=tr`Loading horses`

async function start(){
 // Wait for non-English translation table (e.g. de.ts) only when selected so module-level tr`` constants localize.
 if(needsLanguage)await loadLanguage()
 await Promise.all([import('./app/events'),import('./app/boot')])
}
void start()
