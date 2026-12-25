// The settings as they come back from the store. What is missing, of another kind or out of
// its range stands at its default, and one bad value costs that value and nothing else.
import {defaultKeys,defaults,type Settings} from '../controls'
import {lines} from '../options'
export function readSettings(text:string|null):Settings{
 let old:Record<string,unknown>={}
 try{const x=JSON.parse(text||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))old=x}catch{}
 const cfg:Record<string,unknown>={...defaults,...old},all=Object.values(lines).flat()
 for(const [key,was] of Object.entries(defaults)){
  const v=cfg[key],l=all.find(q=>q.key===key)
  if(typeof v!==typeof was||typeof v==='number'&&!Number.isFinite(v))cfg[key]=was
  else if(l?.items&&typeof v==='number'&&!(Number.isInteger(v)&&v>=0&&v<l.items.length))cfg[key]=was
  else if(l?.range)cfg[key]=Math.min(l.range[1],Math.max(l.range[0],v as number))
 }
 const keys=old.bindings&&typeof old.bindings==='object'?Object.entries(old.bindings).filter(([k,v])=>k in defaultKeys()&&typeof v==='string'&&v):[]
 cfg.bindings={...defaultKeys(),...Object.fromEntries(keys)}
 if(old.cap)cfg.fps=3
 if(old.haptic===false&&old.rumble===undefined)cfg.rumble=defaults.rumble
 return cfg as Settings
}
