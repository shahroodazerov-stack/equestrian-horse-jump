// The pages by name. `open` builds one again when the player comes back to it.
// `frame` is called for every picture of the display while it is in front. `back`
// says true when there was a step back on the page itself. `key` takes a key for itself, going
// down or coming up, and says so. `rides` is true while the page reads the controllers itself.
// `away` is called when the window is left.
export type Screen={open?:()=>void,frame?:(now:number,dt:number)=>void,back?:()=>boolean,key?:(e:KeyboardEvent,on:boolean)=>boolean,rides?:()=>boolean,away?:()=>void}
const all=new Map<string,Screen>()
export function onScreen(names:string,s:Screen){
 for(const name of names.split(' ')){
  const had=all.get(name)??{}
  for(const k of ['open','frame','back','key','rides','away'] as const)if(s[k]&&had[k])throw Error('Two pages named '+name)
  all.set(name,{...had,...s})
 }
}
export const screenOf=(name:string)=>all.get(name)
