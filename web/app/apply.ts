import {tr} from '../../content/text'
import {Course} from '../../content/courses'
import {FrameBudget} from '../budget'
import {mirror} from '../disk'
import {save} from '../vault'
import {company} from './company'
import {toast} from './format'
import {input} from './input'
import {chalk} from '../pressed'
import {app} from './state'
import {presetOf,sharpness} from '../view/presets'
import {autoScale,choose,learn} from '../view/auto'
import {windows} from './windows'
export const other=windows(typeof window==='undefined'||!('BroadcastChannel' in window)?undefined:new BroadcastChannel('showjumper'))
export function persist(){
 if(other.behind()){toast(tr`Not saved. The game has gone on in another window. Reload this one to go on from there.`);return}
 mirror('progress',app.disk);save(app.disk).then(other.saved,()=>{app.storeOK=false;toast(tr`Not saved. Export the save in Settings before you close the page.`)})
}
export function settings(){
 input.cfg=app.cfg;app.audio.set(app.cfg)
 if(app.view)Object.assign(app.view.optics,{blur:app.cfg.blur,shake:app.cfg.shake,depth:Number(app.cfg.depth)})
 document.body.classList.toggle('hc',app.cfg.contrast);chalk.on=app.cfg.contrast
 document.body.style.setProperty('--hud',String(app.cfg.hudSize))
 for(const [i,name] of ['full','minimal','off'].entries())document.body.classList.toggle('hud-'+name,app.cfg.hud===i)
 document.documentElement.style.setProperty('--text',String(app.cfg.text))
 mirror('settings',app.cfg)
 try{localStorage.setItem('athens-04',JSON.stringify(app.cfg))}catch{}
}
export const budget=new FrameBudget()
export function prepareRide(c:Course,h:number,inParts=false){
 // Between two rides Auto takes the best picture that fits, going by the last ride. Six seconds and more under
 // 36 pictures a second at the lowest resolution: fewer points do not help this card, so it is simpler then.
 if(app.cfg.quality===0&&!app.view.software){const late=budget.worn>=10;learn(budget.seen,late);if(choose(late,!inParts&&app.view.stands(c,h)))quality()}
 budget.worn=budget.seen.length=0
 // What a preset is made of stands in web/view/presets.ts. The frame budget
 // of Auto lowers the resolution if a machine cannot hold the full picture.
 const preset=presetOf(app.cfg.quality,app.view.software)
 app.audio.ready(c);company();app.view[inParts?'prepareInParts':'prepare'](c,h,preset.low,preset.rich,preset.rich&&app.view.software,preset)
}
// The first page asks before the view is there.
export function low(){return presetOf(app.cfg.quality,!!app.view?.software).low}
export function quality(menu=false){
 if(!app.view)return
 const soft=app.view.software,least=low()
 const s=(app.cfg.quality===0&&!soft?autoScale():sharpness(presetOf(app.cfg.quality,app.view.software),devicePixelRatio))*(menu?1:app.cfg.render)
 // 680 pixels are for a computer without a card. A small card can draw more, and
 // Performance has always promised two thirds.
 budget.reset(!menu&&soft&&(least||app.cfg.quality===3)?Math.min(.72,680/innerWidth):Math.min(2,Math.max(.4,s)),soft)
 app.view.card.forget()
 app.view.resize(budget.scale)
 if(!app.view.steps.open)app.view.land?.load(0)
}
