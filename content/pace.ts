import {plainId} from './opening'
import world from './world-plans.json'
import {len,type Course,type P} from './courses'

export const challenge=(c:Course)=>c.id.startsWith('challenge')
export const enum Pace{Cruise,Extend,Settle,Obstacle}
const cache=new WeakMap<P[],Uint8Array>()
// Leave thirteen metres to get the canter back before a bend or final
// approach. Measure along the ridden track to avoid adjacent crossings.
export function paceSections(c:Course,path=c.route){
 const prior=cache.get(path)
 if(prior)return prior
 const distances=new Float64Array(path.length)
 const zones=new Uint8Array(path.length)
 for(let i=1;i<path.length;i++)distances[i]=distances[i-1]+len(path[i],path[i-1])
 for(let j=1;j<path.length-1;j++){
  const [x,y]=path[j],a=path[j-1],b=path[j+1]
  const bend=Math.abs((x-a[0])*(b[1]-y)-(y-a[1])*(b[0]-x))
  if(bend>.0001||c.g.some(g=>g.k&&len(g.p,path[j])<4))zones[j]=Pace.Obstacle
 }
 for(let i=0;i<path.length-1;){
  if(zones[i]===Pace.Obstacle){i++;continue}
  const start=i
  while(i<path.length-1&&zones[i]===Pace.Cruise)i++
  if(distances[i]-distances[start]<=22)continue
  for(let j=start;j<i;j++){
   const left=distances[i]-distances[j]
   if(left>=13)zones[j]=Pace.Extend
   else if(left>=5)zones[j]=Pace.Settle
  }
 }
 cache.set(path,zones)
 return zones
}

// Clear-round targets in seconds, indexed by venue and build. The
// official time allowed stays the same for all six horses.
const gold=[
 [153,144,163],[155,145,164],[141,132,150],[155,145,165],[141,132,149],
 [139,130,148],[146,137,155],[144,135,153],[152,143,162],[136,128,144],
 ...world.map(v=>v.gold)
]
// Of the derbies that were drawn for their ring, by the number in their id.
const drawn:Record<number,number[]>={304:[82,76,86],311:[84,78,88],312:[88,82,92],313:[97,91,101],317:[81,75,85],319:[91,85,95],320:[68,64,71],321:[86,81,90],322:[87,82,91],323:[86,81,90],301:[97,91,101],302:[98,92,102],303:[94,88,98],310:[90,84,94],314:[91,85,95],316:[89,83,93],100:[95,89,99],101:[97,91,101],102:[97,91,101],103:[91,85,95],104:[95,89,99],105:[91,85,95],106:[91,85,95],107:[95,89,99],108:[91,85,95],109:[101,95,105],110:[90,84,94],111:[91,85,95],112:[91,85,95],113:[91,85,95],114:[91,85,95],115:[95,89,99],116:[89,83,93],117:[89,83,93],118:[93,87,97],119:[94,88,98],120:[97,91,101],121:[95,89,99],122:[94,88,98],123:[96,90,100],124:[90,84,94],125:[94,88,98],126:[94,88,98],127:[94,88,98],128:[91,85,95],129:[89,83,93],130:[90,84,94],131:[91,85,95],332:[79,75,83],308:[81,77,85],307:[86,82,90],309:[87,83,91],315:[95,91,99],306:[91,85,95],328:[91,85,95],329:[89,83,93],318:[93,87,97],330:[91,85,95],331:[91,85,95],324:[91,85,95],325:[94,88,98],326:[94,88,98],327:[93,87,97],300:[94,88,98]}
export function goldTime(c:Course,horse:number){
 const n=Number(plainId(c.id).slice('challenge'.length))
 return (drawn[n]??gold[n])[horse]
}
