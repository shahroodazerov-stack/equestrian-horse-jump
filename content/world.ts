// Championship courses for the surveyed venues. The tracks come from
// tools/courses/search.ts, which rides every one before accepting it.
import plans from './world-plans.json'
import {masters,type Plan} from './masters'
import {build,type TourPlan} from './tour'
import {lazyList,len,type Course} from './courses'

// Masters, Challenge, Classic and jump-off at each show, in atlas order.
const names:[string,string,string,string][]=[
 ['Downland Derby','Hickstead Marathon','Weald Classic','Sussex sprint'],
 ['Sun King Trophy','Grand Canal Run','Orangery Classic','Fountain sprint'],
 ['Condé Medal','Great Stables Chase','Nonette Classic','Lace sprint'],
 ['Atlantic Grand Prix','Casino Marathon','Esplanade Classic','Nine Waves sprint'],
 ['Hanseatic Derby','Elbe Marathon','Flottbek Classic','Linden sprint'],
 ['Royal Stadium Cup','Archipelago Run','Brick Tower Classic','Northern Light sprint'],
 ['Gründenmoos Trophy','Säntis Marathon','Embroidery Classic','Steinach sprint'],
 ['Kralingen Masters','Harbour Marathon','Forest Classic','Windmill sprint'],
 ['Öresund Derby','Lighthouse Marathon','Heath Classic','Dune sprint'],
 ['Palm Beach Masters','Wellington Marathon','Hibiscus Classic','Sunshine sprint'],
 ['Ocean Drive Masters','Atlantic Shore Run','Deco Classic','Boardwalk sprint'],
 ['Hudson Masters','Manhattan Marathon','Liberty Classic','Upper Bay sprint'],
 ['Campo Marte Trophy','Chapultepec Marathon','Jacaranda Classic','Reforma sprint'],
 ['Lagoa Masters','Corcovado Marathon','Orchid Classic','Two Brothers sprint'],
 ['Huangpu Masters','Red Pavilion Run','Magnolia Classic','River Bend sprint'],
 ['Baji Koen Trophy','Setagaya Marathon','Zelkova Classic','Maple sprint'],
 ['Southern Cross Cup','Horsley Marathon','Blue Gum Classic','Wattle sprint'],
 ['Oasis Trophy','Sandstone Marathon','Incense Road Classic','Date Palm sprint'],
 ['Pampelonne Masters','Gulf Marathon','Umbrella Pine Classic','Mistral sprint'],
 ['Estoril Coast Masters','Citadel Marathon','Azulejo Classic','Trade Wind sprint'],
 ['Sunshine Trophy','Montenmedio Marathon','White Village Classic','Levante sprint'],
 ['Polo Club Masters','Diagonal Marathon','Modernista Classic','Tramontana sprint']
]
// Seen with the full help in the saddle: with fences that stand to the stride it
// clears these courses only if one of them starts from half a metre further on.
// Line, fence on the line, metres.
const nudges:Record<string,readonly (readonly [number,number,number])[]>={gp24m:[[3,0,-.5]],gp25m:[[3,0,-.5]],gp27m:[[2,0,.5]],challenge16:[[8,1,.5]],challenge27:[[0,0,1],[0,1,-.5]]}
const nudged=(id:string,rows:number[][])=>rows.map((row,i)=>row.map((x,k)=>x+(nudges[id]?.find(n=>n[0]===i&&n[1]===k)?.[2]??0)))
export function worldCourses(i:number,asDrawn=false):Course[]{
 const [grand,long,classic,short]=names[i],p=plans[i],{site}=p,rows=(id:string,r:number[][])=>asDrawn?r:nudged(id,r)
 const [south,north,ends,lines]=p.round as [number[],number[],number[],number[][]],[turns,stations]=p.challenge as unknown as Plan
 const all=[masters(p.masters as unknown as Plan,site,grand,false,asDrawn),build([short,...p.sprint,0] as unknown as TourPlan,site,true,asDrawn),build([classic,south,north,ends,rows(`gp${site}m`,lines),0] as unknown as TourPlan,site,false,asDrawn),masters([turns,rows('challenge'+site,stations as number[][])],site,long,true,asDrawn)]
 return all
}
export const world=lazyList(plans.length,i=>{
 const p=plans[i]
 let built:Course[]|undefined
 const entry={site:p.site,gold:p.gold,get courses():Course[]{
  if(!built){built=worldCourses(i);Object.defineProperty(entry,'courses',{value:built,writable:true,enumerable:true,configurable:true})}
  return built
 }}
 return entry
})
