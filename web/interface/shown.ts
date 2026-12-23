// Which parts of the display are on. The preset comes first: Off hides all,
// Minimal keeps faults and time, the number and the word. With Full every part
// has a switch of its own. Presses of U hide everything for the moment.
import {app} from '../app/state'
import type {Settings} from '../controls'
export type Part='strap'|'next'|'gap'|'number'|'word'|'horse'
const key={strap:'showStrap',next:'showNext',gap:'showGap',number:'showNumber',word:'showWord',horse:'showHorse'} as const
export const partKeys=['showStrap','showNext','showGap','showNumber','showMap','showWord','showHorse'] as const
export const least:Part[]=['strap','number','word']
export function shows(part:Part,cfg:Settings=app.cfg){
 if(cfg.hud===2)return false
 if(cfg.hud===1)return least.includes(part)
 // The horse is quiet for those who are guided: 1 means from Club on.
 if(part==='horse')return cfg.showHorse===2||cfg.showHorse===1&&cfg.help>0
 return cfg[key[part]]
}
// The map: 0 never, 1 across country, 2 in the arena too. Who had it switched
// off before there was a choice keeps it off.
export const mapOf=(cfg:Settings)=>cfg.map?cfg.showMap:0
export const mapOn=(mode:number,cfg:Settings=app.cfg)=>cfg.hud===0&&mapOf(cfg)>=(mode===2?1:2)
