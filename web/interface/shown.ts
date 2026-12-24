// Which parts of the display are on. The preset comes first: Off hides all,
// Minimal keeps faults and time, the number and the word. With Full every part
// has a switch of its own. Presses of U hide everything for the moment.
import type {Settings} from '../controls'
export type Part='strap'|'next'|'gap'|'number'|'word'
const key={strap:'showStrap',next:'showNext',gap:'showGap',number:'showNumber',word:'showWord'} as const
export const partKeys=['showStrap','showNext','showGap','showNumber','showMap','showWord'] as const
export const least:Part[]=['strap','number','word']
export function shows(part:Part,cfg:Settings){
 if(cfg.hud===2)return false
 if(cfg.hud===1)return least.includes(part)
 return cfg[key[part]]
}
// The course in the corner. Who had it switched off keeps it off, in an old save too.
// A dressage test has no course, only the next letter.
export const mapOf=(cfg:Settings)=>Number(!!cfg.map&&!!cfg.showMap)
export const mapOn=(mode:number,cfg:Settings)=>cfg.hud===0&&mode!==1&&!!mapOf(cfg)
