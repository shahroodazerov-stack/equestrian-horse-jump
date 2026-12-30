// WHICH PACKED FILES ARE OPEN. The memory goes back some seconds after a place stands (kept.ts), so whoever returns to it
// the same evening finds its pictures and models still there and the packs shut. Built then, everything in them is
// worked out again: five seconds in open country. So a place has only arrived when its packs are open too.
import {closeShelf,shelf} from './kept'
let closing:ReturnType<typeof setTimeout>|undefined,opened:readonly string[]=['start'],here=''
const together=(names:readonly string[])=>names.join('|')
export function packsAway(after=9e4){
 clearTimeout(closing);closing=setTimeout(()=>{for(const n of opened)closeShelf(n);opened=[];here=''},after)
}
export const packsOpen=(names:readonly string[])=>here===together(names)
export async function openPacks(names:readonly string[]){
 if(!packsOpen(names)){here='';for(const n of opened)if(!names.includes(n))closeShelf(n)}
 opened=names;packsAway();await Promise.all(names.map(shelf))
 // Somebody may have asked for another place meanwhile, or they were shut again.
 if(opened===names)here=together(names)
}
// Predictive warmup while browsing menus: opens shelves in background without closing current ones.
export function prefetchPacks(names:readonly string[]){
 for(const n of names)void shelf(n).catch(()=>{})
}
