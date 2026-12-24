// Championship courses for the surveyed venues. The tracks come from
// tools/courses/search.ts, which rides every one before accepting it.
import plans from './world-plans.json'
import {masters,type Plan} from './masters'
import {build,type TourPlan} from './tour'
import {len,type Course} from './courses'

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
const words=['no','one','two','three','four','five','six','seven','eight','nine']
const count=(n:number,one:string)=>(words[n]??n)+' '+one+(n===1?'':'s')
// Say what a rider would note while walking this particular course.
function advice(c:Course,i:number,sprint=false){
 let left=0,right=0,turn=0,hand=0
 for(let j=1;j<c.route.length-1;j++){
  const [x,y]=c.route[j],a=c.route[j-1],b=c.route[j+1],z=(x-a[0])*(b[1]-y)-(y-a[1])*(b[0]-x)
  if(Math.abs(z)<.004){if(Math.abs(turn)>.9)turn>0?left++:right++;turn=0;hand=0;continue}
  const s=Math.sign(z);if(hand&&s!==hand){if(Math.abs(turn)>.9)turn>0?left++:right++;turn=0}
  hand=s;turn+=z/(len(c.route[j],a)*len(b,c.route[j]))
 }
 if(Math.abs(turn)>.9)turn>0?left++:right++
 const jumps=c.g.slice(1,-1),treble=jumps.find(g=>g.part===3),first=jumps[0].part?(jumps[2]?.part===3?'a treble':'a double'):''
 const last=jumps.at(-1)!,finish=last.part===3?'a treble':last.part===2?'a double':last.l?'an oxer':'a vertical'
 const hands=left&&right?`Ride ${count(left,'left turn')} and ${count(right,'right turn')}.`:`Every turn is on the ${left?'left':'right'} rein.`
 const open=first?[`Settle before ${first} at fence 1.`,`${first[0].toUpperCase()+first.slice(1)} comes first, so arrive collected.`][i%2]:['Use the first fence to set the canter.','Build the rhythm over the opening singles.','Keep the first line quiet.'][i%3]
 const key=treble&&!sprint?[`The treble is fence ${treble.num}. Sit tall going in.`,`Ride straight to the treble at ${treble.num}.`,`Save impulsion for the treble at ${treble.num}.`][i%3]:sprint?['Turn early and ride forward to the flags.','Take every inside line you can hold.','Let the stride open whenever the way is clear.'][i%3]:'Meet each double straight.'
 return `${open} ${hands} ${key} The last fence is ${finish}.`
}
// Seen with the full help in the saddle: with fences that stand to the stride it
// clears these courses only if one of them starts from half a metre further on.
// Line, fence on the line, metres.
const nudges:Record<string,readonly (readonly [number,number,number])[]>={gp24m:[[3,0,-.5]],gp25m:[[3,0,-.5]],gp27m:[[2,0,.5]],challenge16:[[8,1,.5]],challenge27:[[0,0,1],[0,1,-.5]]}
const nudged=(id:string,rows:number[][])=>rows.map((row,i)=>row.map((x,k)=>x+(nudges[id]?.find(n=>n[0]===i&&n[1]===k)?.[2]??0)))
export function worldCourses(i:number,asDrawn=false):Course[]{
 const [grand,long,classic,short]=names[i],p=plans[i],{site}=p,rows=(id:string,r:number[][])=>asDrawn?r:nudged(id,r)
 const [south,north,ends,lines]=p.round as [number[],number[],number[],number[][]],[turns,stations]=p.challenge as unknown as Plan
 const all=[masters(p.masters as unknown as Plan,site,grand,'',false,asDrawn),build([short,'',...p.sprint,0] as unknown as TourPlan,site,true,asDrawn),build([classic,'',south,north,ends,rows(`gp${site}m`,lines),0] as unknown as TourPlan,site,false,asDrawn),masters([turns,rows('challenge'+site,stations as number[][])],site,long,'',true,asDrawn)]
 all.forEach((c,k)=>c.question=advice(c,i+k,k===1))
 return all
}
export const world=plans.map((p,i)=>({site:p.site,gold:p.gold,courses:worldCourses(i)}))
