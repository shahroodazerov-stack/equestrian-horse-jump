// WHAT NOBODY NEEDS BEFORE A RIDE: the riders, the guests and the finishes of the arenas, more
// than half of all that the first page used to wait for. The menu opens without them. They come
// behind it, and every way into a ring goes through `arrived` and `travel` (travel.ts), which
// wait for them. Whoever opens the view without a menu gets them with everything else.
//
// THE RING AT HOME COMES FIRST. A new player presses his first lesson after a few seconds. There
// his own rider sits, two people are about, and nobody sits in a stand. So what that ring needs is
// fetched before the rest, and a ride at home waits for nothing else.
//
// TARGETED VENUE SCOPING: travel.ts uses ringReadyFor/loadRingFor so entering a venue loads
// ONLY the active rider (never all 3 player riders = -32.5 MB), skips country/* in show jumping
// (-7.5 MB), skips outdoor forest trees in indoor halls (-10.9 MB), and skips seated stadium
// crowds/arena finishes in cross-country & home (-21.7 to -36 MB).
export type RingTag='standing'|'seated'|'country'|'forest'|'flora'|'arena'|'other'
export type RingScope={
 home?:boolean
 rider?:number
 seated?:boolean
 country?:boolean
 forest?:boolean
 flora?:boolean
 arena?:boolean
}
type File={load:()=>Promise<unknown>,home:boolean,tag:RingTag,isRider:boolean,here:boolean,going?:Promise<void>}
const files:File[]=[]
let owing=false,rest:Promise<void>|undefined,first=0
// `home`: the ring at home needs it too. `rider`: it is this one of the three riders.
export const forRing=(load:()=>Promise<unknown>,home=false,tag:RingTag=home?'other':'arena')=>{
 files.push({load,home,tag,isRider:false,here:false})
}
const riders:File[]=[]
export const forRider=(load:(who:number)=>Promise<unknown>)=>{
 for(const who of [0,1,2]){
  const f:File={load:()=>load(who),home:false,tag:'other',isRider:true,here:false}
  riders.push(f);files.push(f)
 }
}
// Which horse is going to be ridden, as the pages of the game know it.
export const saddled={horse:()=>0}
// From now on nothing may be built that needs them, until they are there. `rider` will sit on his horse.
export const owed=(rider=0)=>{owing=true;first=rider}
// Legacy selector preserved for ringHere()/loadRing() callers & tests/speed/ring-files.test.ts.
const wanted=(home:boolean,rider:number)=>home?files.filter(f=>f.home||f===riders[rider]):files
// Venue-scoped selector: loads strictly the active rider and only tags needed for this venue.
function wantedFor(scope:RingScope):File[]{
 const rider=scope.rider??first
 const activeRider=riders[rider]
 if(scope.home){
  return files.filter(f=>f===activeRider||(f.home&&(scope.forest!==false||f.tag!=='forest')&&(scope.flora!==false||f.tag!=='flora')))
 }
 return files.filter(f=>{
  if(f.isRider)return f===activeRider
  if(f.tag==='country')return !!scope.country
  if(f.tag==='seated')return scope.seated!==false
  if(f.tag==='forest')return scope.forest!==false
  if(f.tag==='flora')return scope.flora!==false
  if(f.tag==='arena')return scope.arena!==false
  return true
 })
}
export const ringHere=(home=false,rider=first)=>!owing||wanted(home,rider).every(f=>f.here)
export const ringReadyFor=(scope:RingScope)=>!owing||wantedFor(scope).every(f=>f.here)
// A line that broke is tried again by whoever asks next.
const fetched=(f:File)=>f.here?Promise.resolve():f.going??=f.load().then(()=>{f.here=true}).finally(()=>{f.going=undefined})
export async function loadRing(home=false,rider=first){
 if(ringHere(home,rider))return
 if(home){await Promise.all(wanted(true,rider).map(fetched));return}
 // The first go is one behind the other, so that the ring at home has the whole line for itself. Whoever
 // wants another ring waits for all of it in any case.
 await (rest??=loadRing(true).then(()=>Promise.all(files.map(fetched))).then(()=>{}).finally(()=>{rest=undefined}))
}
export async function loadRingFor(scope:RingScope){
 if(ringReadyFor(scope))return
 await Promise.all(wantedFor(scope).map(fetched))
}
export const prefetchRingFor=(scope:RingScope)=>loadRingFor(scope).catch(()=>{})
// A rival, a ghost and the three on the steps may be any of the riders. Whoever is missing then sits there with somebody else's
// face in his own clothes. So the others follow once the ring itself is here, and nobody waits for them.
export async function loadOthers(){for(const f of riders)await fetched(f).catch(()=>{})}
