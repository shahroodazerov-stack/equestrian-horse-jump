// WHAT NOBODY NEEDS BEFORE A RING: the riders, the guests and the finishes of the arenas, more
// than half of all that the first page used to wait for. The menu opens without them. They come
// behind it, and every way into a ring goes through `arrived` and `travel` (travel.ts), which
// wait for them. Whoever opens the view without a menu gets them with everything else.
const files:(()=>Promise<unknown>)[]=[]
let here=true,going:Promise<void>|undefined
export const forRing=(load:()=>Promise<unknown>)=>{files.push(load)}
// From now on nothing may be built that needs them, until they are there.
export const owed=()=>{here=false}
export const ringHere=()=>here
export function loadRing(){
 if(here)return Promise.resolve()
 // A line that broke is tried again by whoever asks next.
 return going??=Promise.all(files.map(load=>load())).then(()=>{here=true}).finally(()=>{going=undefined})
}
