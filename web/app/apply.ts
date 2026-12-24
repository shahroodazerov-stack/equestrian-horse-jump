import {tr} from '../../content/text'
import {Course} from '../../content/courses'
import {FrameBudget} from '../budget'
import {mirror} from '../disk'
import {save} from '../vault'
import {company} from './company'
import {toast} from './format'
import {input} from './input'
import {app} from './state'
import {presetOf,sharpness} from '../view/presets'
export function persist(){mirror('progress',app.disk);save(app.disk).catch(()=>{app.storeOK=false;toast(tr`Not saved. Export the save in Settings before you close the page.`)})}
export function settings(){
 input.cfg=app.cfg;app.audio.set(app.cfg)
 if(app.view)Object.assign(app.view.optics,{blur:app.cfg.blur,shake:app.cfg.shake,depth:Number(app.cfg.depth)})
 document.body.classList.toggle('hc',app.cfg.contrast)
 document.body.style.setProperty('--hud',String(app.cfg.hudSize))
 for(const [i,name] of ['full','minimal','off'].entries())document.body.classList.toggle('hud-'+name,app.cfg.hud===i)
 document.documentElement.style.setProperty('--text',String(app.cfg.text))
 mirror('settings',app.cfg)
 try{localStorage.setItem('athens-04',JSON.stringify(app.cfg))}catch{}
}
export const budget=new FrameBudget()
export function prepareRide(c:Course,h:number){
 // What a preset is made of stands in web/view/presets.ts. The frame budget
 // of Auto lowers the resolution if a machine cannot hold the full picture.
 const preset=presetOf(app.cfg.quality,app.view.software)
 company();app.view.prepare(c,h,preset.low,preset.rich,preset.rich&&app.view.software,preset)
}
export function low(){return presetOf(app.cfg.quality,app.view.software).low}
export function quality(menu=false){
 if(!app.view)return
 const s=(app.cfg.quality===0?Math.min(1.25,devicePixelRatio,1740/innerWidth):sharpness(presetOf(app.cfg.quality,app.view.software),devicePixelRatio))*(menu?1:app.cfg.render)
 budget.reset(!menu&&(low()||app.cfg.quality===3&&app.view.software)?Math.min(.72,680/innerWidth):Math.min(2,Math.max(.4,s)),app.view.software)
 app.view.resize(budget.scale)
 app.view.land?.load(0)
}
