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
  {key:'help',name:tr`Riding aids`,note:tr`Guided: the horse follows the line and jumps, you set the pace. Club: you steer and ask for each jump. Expert: no marks, no plan, no second chance for an early aid.`,items:[tr`Guided`,tr`Club`,tr`Expert`]},
  {key:'cues',name:tr`Marks and prompts`,note:tr`The number over the next fence, the take-off spot on the ground and the short prompts.`},
  {key:'beeps',name:tr`Take-off tone`,note:tr`A soft note at the spot where he should leave the ground.`},
  {key:'dist',name:tr`Camera distance`,note:tr`How far the Follow camera stays behind the horse.`,range:[4.8,8,.1],show:v=>v.toFixed(1)+' m'},
  {key:'fov',name:tr`Field of view`,note:tr`Vertical angle of the Follow camera. A wider view shows more of the next turn.`,range:[39,61,1],show:v=>v+'°'}],
 Controls:[
  {key:'sensitivity',name:tr`Steering`,note:tr`How strongly the rein acts for the same key or stick.`,range:[.55,1.5,.05],show:percent},
  {key:'hold',name:tr`Tap instead of hold`,note:tr`One tap turns a held aid on and the next turns it off.`}],
 Controller:[
  {key:'layout',name:tr`Layout`,note:tr`Standard has a rein on each trigger and the leg under the thumb. Legs on the triggers puts the reins on the shoulders. Left-handed swaps the sticks.`,items:layouts.map(l=>l.name)},
  {key:'curve',name:tr`Stick response`,note:tr`A higher value gives finer turns near the centre of the stick.`,range:[0,1,.1],show:v=>v?percent(v):tr`Linear`},
  {key:'deadzone',name:tr`Dead zone`,note:tr`Raise it if the horse drifts with the stick at rest.`,range:[.04,.4,.02],show:percent},
  {key:'rumble',name:tr`Vibration`,note:tr`Footfalls, take-off, landing and a knocked rail.`,range:[0,1,.1],show:v=>v?percent(v):tr`Off`},
  {key:'invert',name:tr`Invert camera tilt`,note:tr`Push the stick up to look down.`}],
 Graphics:[
  {key:'quality',name:tr`Preset`,note:tr`Auto draws the full picture and lowers the resolution when frames run late. Performance: short coats, fewer blades of grass, no reflections. Balanced: normal resolution, with half the plants and a softer shade underfoot. Cinematic: supersampled, with the longest coat, water and glass reflections.`,items:[tr`Auto`,tr`Performance`,tr`Balanced`,tr`Cinematic`]},
  {key:'render',name:tr`Resolution scale`,note:tr`Pixels drawn against pixels shown. 70% halves the work of the graphics card.`,range:[.5,1.5,.05],show:percent},
  {key:'fps',name:tr`Frame limit`,note:tr`A steady lower rate looks smoother than an uneven high one and saves battery. 40 suits a display of 120 Hz.`,items:[tr`Display rate`,'60','40','30']},
  {key:'blur',name:tr`Motion blur`,note:tr`The length of the camera exposure. The horse stays sharp while the ground sweeps by.`,range:[0,1.5,.25],show:v=>v?percent(v):tr`Off`},
  {key:'depth',name:tr`Depth of field`,note:tr`Near and far fall out of focus in the long lenses.`},
  {key:'shake',name:tr`Camera movement`,note:tr`Sway with the canter, give on landing and a knock when a rail falls.`,range:[0,1,.1],show:v=>v?percent(v):tr`Off`}],
 Sound:[
  {key:'master',name:tr`Master volume`,note:tr`Everything together.`,range:[0,1,.05],show:percent},
  {key:'music',name:tr`Music`,note:tr`The menus and the Freestyle test.`,range:[0,1,.02],show:percent},
  {key:'groundMix',name:tr`Hooves and fences`,note:tr`Footfalls, rails and water.`,range:[0,1,.05],show:percent},
  {key:'horseMix',name:tr`Horse and tack`,note:tr`Breathing, leather and buckles.`,range:[0,1,.05],show:percent},
  {key:'spaceMix',name:tr`Crowd and surroundings`,note:tr`The stands, wind and birds.`,range:[0,1,.05],show:percent},
  {key:'voiceMix',name:tr`Commentators`,note:tr`The two at the microphone. At nothing they are captions only.`,range:[0,1,.05],show:percent},
  {key:'bellMix',name:tr`Bell`,note:tr`The bell at the start and the finish.`,range:[0,1,.05],show:percent},
  {key:'cueMix',name:tr`Take-off tone`,note:tr`The note at the spot where he should leave the ground.`,range:[0,1,.05],show:percent},
  {key:'quiet',name:tr`Reduce loud sounds`,note:tr`Brings loud and soft closer together, for late hours and small speakers.`},
  {key:'mute',name:tr`Mute`,note:tr`Silences the game.`}],
 Display:[
  {key:'hud',name:tr`Graphics while riding`,note:tr`Full shows what is chosen below. Minimal keeps faults and time, the number at the fence and the word after it. Off leaves the picture clear. One key hides everything for the moment.`,items:[tr`Full`,tr`Minimal`,tr`Off`]},
  {key:'showStrap',name:tr`Rider, faults and time`,note:tr`Lower left. The line under the time is the time allowed, and it runs out. Above it stands the time to beat.`},
  {key:'showNext',name:tr`Next two fences`,note:tr`Upper right: type, height and spread, and the strides between two fences that belong together. In Expert you know the course by heart.`},
  {key:'showGap',name:tr`Gap to the leader`,note:tr`At three or four fences of a course, for two seconds: how far you are ahead of the leader or behind.`},
  {key:'showNumber',name:tr`Number at the fence`,note:tr`Planted on the right-hand wing of the next fence, with the strides that are left.`},
  {key:'showMap',name:tr`Map in the corner`,note:tr`It turns with the horse and shows the next two fences. In an arena it shows the whole course.`,items:[tr`Off`,tr`Cross-country`,tr`Everywhere`]},
  {key:'showWord',name:tr`Word after a fence`,note:tr`Beside the horse: how the jump was, and why.`},
  {key:'showHorse',name:tr`State of the horse`,note:tr`Small, beside the horse: the power in his canter on the way to a fence, and a notch for what the fence asks. Strength and temper only when they matter.`,items:[tr`Off`,tr`Club and Expert`,tr`Always`]},
  {key:'hudSize',name:tr`Size while riding`,note:tr`Scales everything that stands in the picture while you ride.`,range:[.8,1.5,.05],show:percent},
  {key:'text',name:tr`Text size in menus`,note:tr`Scales every page.`,range:[.95,1.35,.05],show:percent},
  {key:'contrast',name:tr`High contrast`,note:tr`Solid plates and white text throughout.`},
  {key:'commentary',name:tr`Commentary`,note:tr`Two people call your round. You hear them, and their words stand beside the ring.`},
  {key:'captions',name:tr`Captions for sounds`,note:tr`Names the bell, a rail, a refusal and the applause as they are heard, and marks each stride of the canter.`},
  {key:'reduced',name:tr`Reduced motion`,note:tr`A steady camera, sharp background and no opening shots.`}]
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
