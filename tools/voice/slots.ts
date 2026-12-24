// What stands in the slots of a line: a name asks for a recording of its own.
const NAME=new Set(['horse','last','rider','leader','leadHorse','prev','prevHorse','country','lastCity','city','venue','cls','firstName','name'])
export const slots=(text:string)=>[...text.matchAll(/\{([^}:]+)(?::(\w+))?\}/g)].map(m=>m[1][0].toLowerCase()+m[1].slice(1))
export const named=(text:string)=>slots(text).some(s=>NAME.has(s))
