// What the player has done with his own hands before. An instruction is shown
// until then and not again. It is kept with the settings of this computer and not
// in the career, because it is about the player and not about a horse.
const key='last-stride-yard-known'
let done:Set<string>|undefined
const all=()=>{if(!done){let kept='';try{kept=localStorage.getItem(key)??''}catch{}done=new Set(kept.split(' ').filter(Boolean))}return done}
export const isNew=(what:string)=>!all().has(what)
export function didOnce(what:string){if(!isNew(what))return;all().add(what);try{localStorage.setItem(key,[...all()].join(' '))}catch{}}
