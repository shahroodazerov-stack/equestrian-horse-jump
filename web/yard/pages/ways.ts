// The ways that lead on from the box: the week, the field, and what comes
// later. A page adds its own here when it is read, so that two pages never have
// to change the same line of the yard.
export type Way={act:string,name:()=>string,order:number,when?:()=>boolean,lit?:()=>boolean}
const all:Way[]=[]
export function way(w:Way){all.push(w);all.sort((a,b)=>a.order-b.order)}
// `lit` is a way that somebody is waiting for behind: a birth, a sign of trouble.
// `first` are the ways that come before everything else at the box.
const waits=new Set(['yard-wait','yard-letters']),rank=(w:Way)=>waits.has(w.act)&&w.lit?.()?.5:w.order
export const waysOf=(saved:boolean)=>all.filter(w=>w.when?w.when():saved).map(w=>({...w,order:rank(w)})).sort((a,b)=>a.order-b.order).map(w=>({...w,first:w.order<1}))
