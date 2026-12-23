// The settings pages. Each line names one choice and says in a sentence what
// it changes. The sentence for the line in focus stands beside the list.
import {tr} from '../content/text'
import {layouts,type Settings} from './controls'
type Key=Exclude<keyof Settings,'bindings'>
type Line={key:Key,name:string,note:string,items?:string[],range?:[number,number,number],show?:(v:number)=>string}
const percent=(v:number)=>Math.round(v*100)+'%'
export const sections=[tr`Riding`,'Controls','Controller',tr`Graphics`,'Sound',tr`Display`,'Save data','Credits']
export const lines:Record<string,Line[]>={
 Riding:[
  {key:'help',name:tr`Riding aids`,note:tr`Guided: the horse follows the line and jumps, you set the pace. Club: you steer and ask for each jump. Expert: no marks, no plan, no second chance for an early aid.`,items:[tr`Guided`,tr`Club`,tr`Expert`]},
  {key:'cues',name:tr`Marks and prompts`,note:tr`The number over the next fence, the take-off spot on the ground and the short prompts.`},
  {key:'map',name:tr`Course plan`,note:tr`The plan in the corner while you ride.`},
  {key:'beeps',name:tr`Take-off tone`,note:tr`A soft note when it is time to ask for the jump.`},
  {key:'dist',name:tr`Camera distance`,note:tr`How far the Follow camera stays behind the horse.`,range:[4.8,8,.1],show:v=>v.toFixed(1)+' m'},
  {key:'fov',name:tr`Field of view`,note:tr`Vertical angle of the Follow camera. A wider view shows more of the next turn.`,range:[39,61,1],show:v=>v+'°'}],
 Controls:[
  {key:'sensitivity',name:tr`Steering`,note:tr`How strongly the rein acts for the same key or stick.`,range:[.55,1.5,.05],show:percent},
  {key:'hold',name:tr`Tap instead of hold`,note:tr`One tap turns a held aid on and the next turns it off.`}],
 Controller:[
  {key:'layout',name:tr`Layout`,note:tr`Standard jumps with the lower face button. Jump on the trigger puts it under the right index finger. Left-handed swaps the sticks and triggers.`,items:layouts.map(l=>l.name)},
  {key:'curve',name:tr`Stick response`,note:tr`A higher value gives finer turns near the centre of the stick.`,range:[0,1,.1],show:v=>v?percent(v):tr`Linear`},
  {key:'deadzone',name:tr`Dead zone`,note:tr`Raise it if the horse drifts with the stick at rest.`,range:[.04,.4,.02],show:percent},
  {key:'rumble',name:tr`Vibration`,note:tr`Footfalls, take-off, landing and a knocked rail.`,range:[0,1,.1],show:v=>v?percent(v):tr`Off`},
  {key:'invert',name:tr`Invert camera tilt`,note:tr`Push the stick up to look down.`}],
 Graphics:[
  {key:'quality',name:tr`Preset`,note:tr`Auto draws the full picture and lowers the resolution when frames run late. Performance: short coats, fewer blades of grass, no reflections. Balanced: full detail at normal resolution. Cinematic: supersampled, with the longest coat, water and glass reflections.`,items:[tr`Auto`,tr`Performance`,tr`Balanced`,tr`Cinematic`]},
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
  {key:'bellMix',name:tr`Bell`,note:tr`The bell at the start and the finish.`,range:[0,1,.05],show:percent},
  {key:'cueMix',name:tr`Take-off tone`,note:tr`The note that says it is time to ask.`,range:[0,1,.05],show:percent},
  {key:'quiet',name:tr`Reduce loud sounds`,note:tr`Brings loud and soft closer together, for late hours and small speakers.`},
  {key:'mute',name:tr`Mute`,note:tr`Silences the game.`}],
 Display:[
  {key:'hud',name:tr`Graphics while riding`,note:tr`Full shows the rider, the plan and the next fence. Minimal keeps faults and time. Off leaves the picture clear.`,items:[tr`Full`,tr`Minimal`,tr`Off`]},
  {key:'hudSize',name:tr`Size while riding`,note:tr`Scales the strap, the plan and the prompts.`,range:[.8,1.5,.05],show:percent},
  {key:'text',name:tr`Text size in menus`,note:tr`Scales every page.`,range:[.95,1.35,.05],show:percent},
  {key:'contrast',name:tr`High contrast`,note:tr`Solid plates and white text throughout.`},
  {key:'commentary',name:tr`Commentary`,note:tr`Two voices call your round, as captions beside the ring.`},
  {key:'captions',name:tr`Captions for sounds`,note:tr`Names the bell, a rail, a refusal and the applause as they are heard, and marks each stride of the canter.`},
  {key:'reduced',name:tr`Reduced motion`,note:tr`A steady camera, sharp background and no opening shots.`}]
}
export function row(cfg:Settings,l:Line,at:number){
 const v=cfg[l.key]
 let value='',bar=''
 if(l.items)value=l.items[v as number]
 else if(l.range){
  const [min,max,step]=l.range
  value=(l.show??String)(v as number)
  bar=`<input type="range" aria-label="${l.name}" data-pref="${l.key}" min="${min}" max="${max}" step="${step}" value="${v}" style="--v:${(100*((v as number)-min)/(max-min)).toFixed(1)}%">`
 }else value=v?tr`On`:tr`Off`
 if(l.range)return `<label class="opt" data-line="${at}"><span>${l.name}</span>${bar}<output>${value}</output></label>`
 return `<button class="opt" data-line="${at}" data-step="${l.key}" aria-label="${l.name}: ${value}"><span>${l.name}</span><i class="less"></i><output>${value}</output><i class="more"></i></button>`
}
// The next value of a list or a switch.
export function turn(cfg:Settings,key:Key,step:number){
 const l=Object.values(lines).flat().find(q=>q.key===key)!
 const v=cfg[key]
 const next=l.items?((v as number)+step+l.items.length)%l.items.length:!v
 Object.assign(cfg,{[key]:next})
 return {line:l,value:l.items?l.items[next as number]:next?'On':'Off'}
}
export const shown=(key:string,v:number)=>Object.values(lines).flat().find(q=>q.key===key)?.show?.(v)??String(v)
