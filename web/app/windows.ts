// The game open in two windows of one browser. Each keeps the whole save in its memory
// and writes all of it, so the older window would put its old career over what was played
// in the newer one. Whoever has saved tells the others, and from then on they are behind:
// they write nothing more, and begin anew from the store when somebody looks at them.
export type Wire={postMessage(said:unknown):void,onmessage:((e:MessageEvent)=>void)|null}
export function windows(wire?:Wire){
 let behind=false
 if(wire)wire.onmessage=()=>{behind=true}
 return {behind:()=>behind,saved(){wire?.postMessage('saved')}}
}
