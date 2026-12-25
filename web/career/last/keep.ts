// The last show of a horse, as it stands in the save, and what the years take from a
// horse. Imports nothing of the rules, so web/career.ts can use it.
// One line for each horse that somebody has spoken about: `told` is its age on that day.
// `show` and `s` are the show and the season that were chosen, `done` once it has been
// led out of the ring there, until the week is over.
export type Last={h:number,told?:number,show?:string,s?:number,done?:1}
const int=(n:unknown,a:number,b:number)=>Number.isInteger(n)&&(n as number)>=a&&(n as number)<=b
export function checkedLast(x:unknown):Last[]|undefined{
 if(!Array.isArray(x))return
 const list=x.flatMap((q):Last[]=>{
  if(!q||typeof q!=='object'||!int(q.h,0,1e9))return []
  const chosen=typeof q.show==='string'&&/^[\w-]{1,60}$/.test(q.show)&&int(q.s,1,999)
  return [{h:q.h,...(int(q.told,0,40)?{told:q.told}:{}),...(chosen?{show:q.show,s:q.s,...(q.done===1?{done:1 as const}:{})}:{})}]
 }).slice(-20)
 return list.length?list:undefined
}

// Until fourteen a jumper gets better. After that the push goes first and then the wind:
// a rail more in a long class at sixteen, a height less at eighteen. Written in no
// record, because it is the age of the horse and nothing else.
const years=[1,3,6,10,15]
export const lost=(age:number)=>age<15?0:years[Math.min(years.length-1,age-15)]
const least=(n:number)=>Math.max(0,Math.round(n))
export const aged=<T extends {power:number,stamina:number}>(m:T,age:number):T=>{const n=lost(age);return n?{...m,power:least(m.power-n*.8),stamina:least(m.stamina-n*1.2)}:m}
