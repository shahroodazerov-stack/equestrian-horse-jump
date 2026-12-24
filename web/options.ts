// The settings pages. Each line names one choice and says in a sentence what
// it changes. The sentence for the line in focus stands beside the list.
import {tr} from '../content/text'
import {defaults,layouts,type Settings} from './controls'
import {least,mapOf,partKeys} from './interface/shown'
type Key=Exclude<keyof Settings,'bindings'>
type Line={key:Key,name:string,note:string,items?:string[],range?:[number,number,number],show?:(v:number)=>string}
const percent=(v:number)=>Math.round(v*100)+'%'
// The names in English lead to the lines, so only the titles are translated.
export const titles:Record<string,string>={Riding:tr`Riding`,Controls:tr`Controls`,Controller:tr`Controller`,Graphics:tr`Graphics`,Sound:tr`Sound`,Display:tr`Display`,'Save data':tr`Save data`,Credits:tr`Credits`}
export const sections=Object.keys(titles)
export const lines:Record<string,Line[]>={
 Riding:[
  {key:'help',name:tr`Riding aids`,note:tr`Guided: the horse follows the line and jumps. Club: you steer and ask for the jump. Expert: no marks, no plan.`,items:[tr`Guided`,tr`Club`,tr`Expert`]},
  {key:'cues',name:tr`Marks and prompts`,note:tr`Number over the next fence, take-off spot, prompts.`},
  {key:'beeps',name:tr`Take-off tone`,note:tr`A tone when it is time to ask.`},
  {key:'dist',name:tr`Camera distance`,note:tr`Follow camera to horse.`,range:[4.8,8,.1],show:v=>v.toFixed(1)+' m'},
  {key:'fov',name:tr`Field of view`,note:tr`Vertical angle of the Follow camera.`,range:[39,61,1],show:v=>v+'°'}],
 Controls:[
  {key:'sensitivity',name:tr`Steering`,note:tr`How much rein a key or the stick gives.`,range:[.55,1.5,.05],show:percent},
  {key:'hold',name:tr`Tap instead of hold`,note:tr`One tap turns an aid on, the next turns it off.`}],
 Controller:[
  {key:'layout',name:tr`Layout`,note:tr`Standard: jump on the lower face button. Trigger: jump on the right trigger. Left-handed: sticks and triggers swapped.`,items:layouts.map(l=>l.name)},
  {key:'curve',name:tr`Stick response`,note:tr`Higher gives finer turns near the centre.`,range:[0,1,.1],show:v=>v?percent(v):tr`Linear`},
  {key:'deadzone',name:tr`Dead zone`,note:tr`Raise it if the horse drifts with the stick at rest.`,range:[.04,.4,.02],show:percent},
  {key:'rumble',name:tr`Vibration`,note:tr`Hooves, take-off, landing, rails.`,range:[0,1,.1],show:v=>v?percent(v):tr`Off`},
  {key:'invert',name:tr`Invert camera tilt`,note:tr`Stick up looks down.`}],
 Graphics:[
  {key:'quality',name:tr`Preset`,note:tr`Auto lowers the resolution when frames run late. Performance: short coats, less grass, no reflections. Balanced: half the plants. Cinematic: longest coat, water and glass reflections, supersampled.`,items:[tr`Auto`,tr`Performance`,tr`Balanced`,tr`Cinematic`]},
  {key:'render',name:tr`Resolution scale`,note:tr`70% halves the work of the graphics card.`,range:[.5,1.5,.05],show:percent},
  {key:'fps',name:tr`Frame limit`,note:tr`40 suits a 120 Hz display.`,items:[tr`Display rate`,'60','40','30']},
  {key:'blur',name:tr`Motion blur`,note:tr`Length of the exposure.`,range:[0,1.5,.25],show:v=>v?percent(v):tr`Off`},
  {key:'depth',name:tr`Depth of field`,note:tr`Blurs near and far in the long lenses.`},
  {key:'shake',name:tr`Camera movement`,note:tr`Sway in the canter, knocks on landing and at a rail.`,range:[0,1,.1],show:v=>v?percent(v):tr`Off`}],
 Sound:[
  {key:'master',name:tr`Master volume`,note:'',range:[0,1,.05],show:percent},
  {key:'music',name:tr`Music`,note:tr`Menus and the Freestyle.`,range:[0,1,.02],show:percent},
  {key:'groundMix',name:tr`Hooves and fences`,note:tr`Hooves, rails, water.`,range:[0,1,.05],show:percent},
  {key:'horseMix',name:tr`Horse and tack`,note:tr`Breathing, leather, buckles.`,range:[0,1,.05],show:percent},
  {key:'spaceMix',name:tr`Crowd and surroundings`,note:tr`Stands, wind, birds.`,range:[0,1,.05],show:percent},
  {key:'bellMix',name:tr`Bell`,note:'',range:[0,1,.05],show:percent},
  {key:'cueMix',name:tr`Take-off tone`,note:tr`The tone that says ask now.`,range:[0,1,.05],show:percent},
  {key:'quiet',name:tr`Reduce loud sounds`,note:tr`Loud and soft closer together, for small speakers and late hours.`},
  {key:'mute',name:tr`Mute`,note:''}],
 Display:[
  {key:'hud',name:tr`Graphics while riding`,note:tr`Minimal: faults, time and the number at the fence. One key hides everything.`,items:[tr`Full`,tr`Minimal`,tr`Off`]},
  {key:'showStrap',name:tr`Rider, faults and time`,note:tr`Lower left, with the time allowed running out below the time.`},
  {key:'showNext',name:tr`Next two fences`,note:tr`Upper right: type, height, width and strides. Off in Expert.`},
  {key:'showGap',name:tr`Gap to the leader`,note:tr`Ahead or behind, at three or four fences.`},
  {key:'showNumber',name:tr`Number at the fence`,note:tr`On the right wing of the next fence, with the strides left.`},
  {key:'showMap',name:tr`Map in the corner`,note:tr`Turns with the horse. In an arena it shows the whole course.`,items:[tr`Off`,tr`Cross-country`,tr`Everywhere`]},
  {key:'showWord',name:tr`Word after a fence`,note:tr`Beside the horse: deep, right, long or rail, and why.`},
  {key:'showHorse',name:tr`State of the horse`,note:tr`Power in the canter, with a notch for what the fence needs. Strength and temper when they are low or high.`,items:[tr`Off`,tr`Club and Expert`,tr`Always`]},
  {key:'hudSize',name:tr`Size while riding`,note:'',range:[.8,1.5,.05],show:percent},
  {key:'text',name:tr`Text size in menus`,note:'',range:[.95,1.35,.05],show:percent},
  {key:'contrast',name:tr`High contrast`,note:tr`Solid plates, white text.`},
  {key:'commentary',name:tr`Commentary`,note:tr`Two voices, with captions beside the ring.`},
  {key:'captions',name:tr`Captions for sounds`,note:tr`Names the bell, a rail, a refusal and applause, and marks each stride.`},
  {key:'reduced',name:tr`Reduced motion`,note:tr`Steady camera, sharp background, no opening shots.`}]
}
const part=(key:string)=>(partKeys as readonly string[]).includes(key)
const own=(cfg:Settings)=>partKeys.some(k=>k==='showMap'?mapOf(cfg)!==defaults.showMap:cfg[k]!==defaults[k])
// What a line stands at. The parts of the display follow the preset.
const now=(cfg:Settings,key:Key)=>{
 if(key==='showMap')return cfg.hud?0:mapOf(cfg)
 if(!part(key)||!cfg.hud)return cfg[key]
 const on=cfg.hud===1&&least.some(p=>'show'+p[0].toUpperCase()+p.slice(1)===key)
 return key==='showHorse'?0:on
}
export function valueOf(cfg:Settings,l:Line){
 const v=now(cfg,l.key)
 if(l.key==='hud'&&!cfg.hud&&own(cfg))return tr`My choice`
 return l.items?l.items[v as number]:l.range?(l.show??String)(v as number):v?tr`On`:tr`Off`
}
export function row(cfg:Settings,l:Line,at:number){
 const v=cfg[l.key],value=valueOf(cfg,l)
 let bar=''
 if(l.range){
  const [min,max,step]=l.range
  bar=`<input type="range" aria-label="${l.name}" data-pref="${l.key}" min="${min}" max="${max}" step="${step}" value="${v}" style="--v:${(100*((v as number)-min)/(max-min)).toFixed(1)}%">`
 }
 if(l.range)return `<label class="opt" data-line="${at}"><span>${l.name}</span>${bar}<output>${value}</output></label>`
 return `<button class="opt${part(l.key)?' part':''}" data-line="${at}" data-step="${l.key}" aria-label="${l.name}: ${value}"><span>${l.name}</span><i class="less"></i><output>${value}</output><i class="more"></i></button>`
}
// The next value of a list or a switch.
export function turn(cfg:Settings,key:Key,step:number){
 const l=Object.values(lines).flat().find(q=>q.key===key)!
 // Choosing one part under Minimal or Off starts from what that preset shows.
 if(part(key)&&cfg.hud){for(const k of partKeys)Object.assign(cfg,{[k]:now(cfg,k)});cfg.map=true;cfg.hud=0}
 const v=now(cfg,key)
 const next=l.items?((v as number)+step+l.items.length)%l.items.length:!v
 Object.assign(cfg,{[key]:next})
 if(key==='showMap')cfg.map=true
 return {line:l,value:valueOf(cfg,l)}
}
export const shown=(key:string,v:number)=>Object.values(lines).flat().find(q=>q.key===key)?.show?.(v)??String(v)
