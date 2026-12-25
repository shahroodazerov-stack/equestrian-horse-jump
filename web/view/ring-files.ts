// WHAT NOBODY NEEDS BEFORE A RIDE: the riders, the guests and the finishes of the arenas, more
// than half of all that the first page used to wait for. The menu opens without them. They come
// behind it, and every way into a ring goes through `arrived` and `travel` (travel.ts), which
// wait for them. Whoever opens the view without a menu gets them with everything else.
//
// THE RING AT HOME COMES FIRST. A new player presses his first lesson after a few seconds. There
// his own rider sits, two people are about, and nobody sits in a stand. So what that ring needs is
// fetched before the rest, and a ride at home waits for nothing else.
type File={load:()=>Promise<unknown>,home:boolean,here:boolean,going?:Promise<void>}
const files:File[]=[]
let owing=false,rest:Promise<void>|undefined,first=0
// `home`: the ring at home needs it too. `rider`: it is this one of the three riders.
export const forRing=(load:()=>Promise<unknown>,home=false)=>{files.push({load,home,here:false})}
const riders:File[]=[]
export const forRider=(load:(who:number)=>Promise<unknown>)=>{for(const who of [0,1,2]){const f={load:()=>load(who),home:false,here:false};riders.push(f);files.push(f)}}
// Which horse is going to be ridden, as the pages of the game know it.
export const saddled={horse:()=>0}
// From now on nothing may be built that needs them, until they are there. `rider` will sit on his horse.
export const owed=(rider=0)=>{owing=true;first=rider}
const wanted=(home:boolean,rider:number)=>home?files.filter(f=>f.home||f===riders[rider]):files
export const ringHere=(home=false,rider=first)=>!owing||wanted(home,rider).every(f=>f.here)
// A line that broke is tried again by whoever asks next.
const fetched=(f:File)=>f.here?Promise.resolve():f.going??=f.load().then(()=>{f.here=true}).finally(()=>{f.going=undefined})
export async function loadRing(home=false,rider=first){
 if(ringHere(home,rider))return
 if(home){await Promise.all(wanted(true,rider).map(fetched));return}
 // The first go is one behind the other, so that the ring at home has the whole line for itself. Whoever
 // wants another ring waits for all of it in any case.
 await (rest??=loadRing(true).then(()=>Promise.all(files.map(fetched))).then(()=>{}).finally(()=>{rest=undefined}))
}
