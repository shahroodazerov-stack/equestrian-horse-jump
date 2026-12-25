// The six horses in the canter, each on a ride of his own with his own traits, as the game draws them:
// what a person can read off the outline and off the time, and how far any two of them are apart in it.
//   npx tsx tools/gait/six.ts            straight ahead, on the riding of today
import {horses} from '../../content/horses'
import {newest} from '../../web/riding-core'
import {ridden} from './flat'
import {middle,seen,strides,travel,type Line} from './body'
const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length
// How much of each a person sees from the rail, or out of the camera behind him: centimetres, degrees and strides a minute.
export const sees={beats:6,neck:5,nods:4,nose:7,uphill:1.5,rocks:3,jumps:4,croup:4,tips:4,sits:4,rolls:3,sways:3,crook:3,tail:12,knee:4,hock:4} as const
export type Sight=Record<keyof typeof sees,number>
export async function canter(horse:number,{version=newest(0),from=8,to=12.5,low=true}={}):Promise<Sight&{speed:number}>{
 const run=ridden({version,horse,to:to+1,plan:'straight'}),at=await seen(run,{style:horse,low}),l:Line[]=[];for(let t=Math.round(120*(from-.6));t<120*to;t+=2){const q=at(t);if(t>=120*from)l.push(q)}
 const cut=strides(l).filter(q=>q[0].gait>=3);if(!cut.length)throw new Error(horses[horse].name+' has no whole stride there')
 const goes=(f:(q:Line)=>number)=>mean(cut.map(q=>travel(q,f)))
 return {speed:middle(l,'v'),beats:60/mean(cut.map(q=>(q.at(-1)!.tick-q[0].tick+2)/120)),neck:middle(l,'neck'),nods:goes(q=>q.neck),nose:middle(l,'nose'),uphill:mean(l.map(q=>q.trunk)),rocks:goes(q=>q.trunk),jumps:goes(q=>q.withers),croup:goes(q=>q.croup),tips:goes(q=>q.tips),
  sits:mean(l.map(q=>q.tips)),rolls:goes(q=>q.hips),sways:goes(q=>100*q.points.croup.z),crook:mean(l.map(q=>100*(q.points.croup.z-q.points.withers.z))),tail:mean(l.map(q=>q.tail)),knee:Math.max(...l.map(q=>q.toes[1]),...l.map(q=>q.toes[3])),hock:Math.max(...l.map(q=>q.toes[0]),...l.map(q=>q.toes[2]))}
}
// What of it shows from behind, where the camera of the game is: there neck, nose and knee are behind the rider.
export const behind=['beats','rocks','jumps','croup','tips','sits','rolls','sways','crook','tail','hock'] as const satisfies readonly (keyof typeof sees)[]
export const apart=(a:Sight,b:Sight,by:readonly (keyof Sight)[]=Object.keys(sees) as (keyof Sight)[])=>by.map(k=>[k,Math.abs(a[k]-b[k])/sees[k]] as const)
if(process.argv[1]?.endsWith('six.ts')){
 const o=JSON.parse(process.argv[2]??'{}'),rows=await Promise.all([0,1,2,3,4,5].map(i=>canter(i,o)))
 console.log(''.padEnd(9)+Object.keys(rows[0]).map(k=>k.padStart(7)).join(''));rows.forEach((r,i)=>console.log(horses[i].name.padEnd(9)+Object.values(r).map(x=>x.toFixed(1).padStart(7)).join('')))
 for(const [from,by] of [['from the side',undefined],['from behind',behind]] as const){
  console.log(`\nHow many times what a person sees, ${from}: all together, in how many things, and the three that tell most`)
  for(let i=0;i<6;i++)for(let j=0;j<i;j++){const d=apart(rows[i],rows[j],by);console.log(`${horses[j].name} and ${horses[i].name}`.padEnd(20),Math.hypot(...d.map(x=>x[1])).toFixed(1).padStart(5),String(d.filter(x=>x[1]>=1).length).padStart(3),' ',d.sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,x])=>`${k} ${x.toFixed(1)}`).join(', '))}
 }
}
