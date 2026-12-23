// The pages by name. `open` builds one again when the player comes back to it.
// `frame` is called for every picture of the display while it is in front.
export type Screen={open?:()=>void,frame?:(now:number,dt:number)=>void}
const all=new Map<string,Screen>()
export function onScreen(names:string,s:Screen){
 for(const name of names.split(' ')){
  const had=all.get(name)??{}
  for(const k of ['open','frame'] as const)if(s[k]&&had[k])throw Error('Two pages named '+name)
  all.set(name,{...had,...s})
 }
}
export const screenOf=(name:string)=>all.get(name)
