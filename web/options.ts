// The settings pages. Each line names one choice and says in a sentence what
// it changes. The sentence for the line in focus stands beside the list.
import {layouts,type Settings} from './controls'
type Key=Exclude<keyof Settings,'bindings'>
type Line={key:Key,name:string,note:string,items?:string[],range?:[number,number,number],show?:(v:number)=>string}
const percent=(v:number)=>Math.round(v*100)+' %'
export const sections=['Riding','Controls','Controller','Graphics','Sound','Display','Save data','Credits']
export const lines:Record<string,Line[]>={
 Riding:[
  {key:'help',name:'Riding aids',note:'Guided: the horse follows the line and jumps, you set the pace. Club: you steer and ask for each jump. Expert: no marks, no plan, no second chance for an early aid.',items:['Guided','Club','Expert']},
  {key:'cues',name:'Marks and prompts',note:'The number over the next fence, the take-off spot on the ground and the short prompts.'},
  {key:'map',name:'Course plan',note:'The plan in the corner while you ride.'},
  {key:'beeps',name:'Take-off tone',note:'A soft note when it is time to ask for the jump.'},
  {key:'dist',name:'Camera distance',note:'How far the Follow camera stays behind the horse.',range:[4.8,8,.1],show:v=>v.toFixed(1)+' m'},
  {key:'fov',name:'Field of view',note:'Vertical angle of the Follow camera. A wider view shows more of the next turn.',range:[39,61,1],show:v=>v+'°'}],
 Controls:[
  {key:'sensitivity',name:'Steering',note:'How strongly the rein acts for the same key or stick.',range:[.55,1.5,.05],show:percent},
  {key:'hold',name:'Tap instead of hold',note:'One tap turns a held aid on and the next turns it off.'}],
 Controller:[
  {key:'layout',name:'Layout',note:'Standard jumps with the lower face button. Jump on the trigger puts it under the right index finger. Left-handed swaps the sticks and triggers.',items:layouts.map(l=>l.name)},
  {key:'curve',name:'Stick response',note:'A higher value gives finer turns near the centre of the stick.',range:[0,1,.1],show:v=>v?percent(v):'Linear'},
  {key:'deadzone',name:'Dead zone',note:'Raise it if the horse drifts with the stick at rest.',range:[.04,.4,.02],show:percent},
  {key:'rumble',name:'Vibration',note:'Footfalls, take-off, landing and a knocked rail.',range:[0,1,.1],show:v=>v?percent(v):'Off'},
  {key:'invert',name:'Invert camera tilt',note:'Push the stick up to look down.'}],
 Graphics:[
  {key:'quality',name:'Preset',note:'Auto draws the full picture and lowers the resolution when frames run late. Performance: short coats, fewer blades of grass, no reflections. Balanced: full detail at normal resolution. Cinematic: supersampled, with the longest coat, water and glass reflections.',items:['Auto','Performance','Balanced','Cinematic']},
  {key:'render',name:'Resolution scale',note:'Pixels drawn against pixels shown. 70 % halves the work of the graphics card.',range:[.5,1.5,.05],show:percent},
  {key:'fps',name:'Frame limit',note:'A steady lower rate looks smoother than an uneven high one and saves battery. 40 suits a display of 120 Hz.',items:['Display rate','60','40','30']},
  {key:'blur',name:'Motion blur',note:'The length of the camera exposure. The horse stays sharp while the ground sweeps by.',range:[0,1.5,.25],show:v=>v?percent(v):'Off'},
  {key:'depth',name:'Depth of field',note:'Near and far fall out of focus in the long lenses.'},
  {key:'shake',name:'Camera movement',note:'Sway with the canter, give on landing and a knock when a rail falls.',range:[0,1,.1],show:v=>v?percent(v):'Off'}],
 Sound:[
  {key:'master',name:'Master volume',note:'Everything together.',range:[0,1,.05],show:percent},
  {key:'music',name:'Music',note:'The menus and the Freestyle test.',range:[0,1,.02],show:percent},
  {key:'groundMix',name:'Hooves and fences',note:'Footfalls, rails and water.',range:[0,1,.05],show:percent},
  {key:'horseMix',name:'Horse and tack',note:'Breathing, leather and buckles.',range:[0,1,.05],show:percent},
  {key:'spaceMix',name:'Crowd and surroundings',note:'The stands, wind and birds.',range:[0,1,.05],show:percent},
  {key:'bellMix',name:'Bell',note:'The bell at the start and the finish.',range:[0,1,.05],show:percent},
  {key:'cueMix',name:'Take-off tone',note:'The note that says it is time to ask.',range:[0,1,.05],show:percent},
  {key:'quiet',name:'Reduce loud sounds',note:'Brings loud and soft closer together, for late hours and small speakers.'},
  {key:'mute',name:'Mute',note:'Silences the game.'}],
 Display:[
  {key:'hud',name:'Graphics while riding',note:'Full shows the rider, the plan and the next fence. Minimal keeps faults and time. Off leaves the picture clear.',items:['Full','Minimal','Off']},
  {key:'hudSize',name:'Size while riding',note:'Scales the strap, the plan and the prompts.',range:[.8,1.5,.05],show:percent},
  {key:'text',name:'Text size in menus',note:'Scales every page.',range:[.95,1.35,.05],show:percent},
  {key:'contrast',name:'High contrast',note:'Solid plates and white text throughout.'},
  {key:'captions',name:'Captions for sounds',note:'Names the bell, a rail, a refusal and the applause as they are heard, and marks each stride of the canter.'},
  {key:'reduced',name:'Reduced motion',note:'A steady camera, sharp background and no opening shots.'}]
}
export function row(cfg:Settings,l:Line,at:number){
 const v=cfg[l.key]
 let value='',bar=''
 if(l.items)value=l.items[v as number]
 else if(l.range){
  const [min,max,step]=l.range
  value=(l.show??String)(v as number)
  bar=`<input type="range" aria-label="${l.name}" data-pref="${l.key}" min="${min}" max="${max}" step="${step}" value="${v}" style="--v:${(100*((v as number)-min)/(max-min)).toFixed(1)}%">`
 }else value=v?'On':'Off'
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
