// The ring at home: one track of three lines and two turns, 250 metres, and what
// stands on it is the thing that went wrong. Built like the three fences of the market,
// found again by its name, so that a stored ride can be looked at.
import {arc,gate,line,length,type Course,type Gate,type P} from './courses'

export const drills=['oxer','double','late','water','turn','calm','line'] as const
export type Drill=typeof drills[number]
const pi=Math.PI,built=new Map<string,Course>()
const names:Record<Drill,string>={oxer:'Oxers',double:'Two combinations',late:'The last three',water:'Water',turn:'Against the clock',calm:'Five small ones',line:'Distances'}
type Spot={x:number,y:number,k:'upright'|'oxer'|'water',part?:number}
// Up the right side, down the middle, up the left side. The turns have 13 metres, and
// 10 where time is what it is about.
function track(r:number):{x:number[],route:P[],end:number}{
 const x=[2*r,0,-2*r],route:P[]=[[x[0],-47]]
 line(route,[x[0],22]);arc(route,r,22,r,0,pi);line(route,[0,-20]);arc(route,-r,-20,r,0,-pi);line(route,[x[2],40]);return {x,route,end:40}
}
const layout:Record<Drill,Spot[]>={
 oxer:[{x:0,y:-26,k:'upright'},{x:0,y:-4,k:'oxer'},{x:1,y:7,k:'oxer'},{x:1,y:-15,k:'upright'},{x:2,y:-5,k:'oxer'}],
 double:[{x:0,y:-20,k:'upright'},{x:1,y:9,k:'upright',part:1},{x:1,y:-2,k:'upright',part:2},{x:2,y:-4,k:'upright',part:1},{x:2,y:7,k:'upright',part:2}],
 late:[{x:0,y:-30,k:'upright'},{x:0,y:-8,k:'oxer'},{x:0,y:14,k:'upright'},{x:1,y:9,k:'upright'},{x:1,y:-13,k:'oxer'},{x:2,y:-6,k:'upright'},{x:2,y:16,k:'oxer'}],
 water:[{x:0,y:-22,k:'upright'},{x:0,y:8,k:'water'},{x:1,y:4,k:'upright'},{x:2,y:2,k:'water'}],
 turn:[{x:0,y:-26,k:'upright'},{x:0,y:4,k:'oxer'},{x:1,y:4,k:'upright'},{x:2,y:-6,k:'upright'},{x:2,y:16,k:'oxer'}],
 calm:[{x:0,y:-26,k:'upright'},{x:0,y:0,k:'upright'},{x:1,y:7,k:'oxer'},{x:2,y:-5,k:'upright'},{x:2,y:19,k:'oxer'}],
 line:[{x:0,y:-28,k:'upright'},{x:0,y:-6,k:'upright'},{x:1,y:8,k:'upright'},{x:1,y:-14,k:'upright'},{x:2,y:-6,k:'upright'},{x:2,y:16,k:'upright'}]}
export function homeRide(k:Drill,tall:number):Course{
 const id='home'+k+tall,found=built.get(id);if(found)return found
 const {x,route,end}=track(k==='turn'?10:13),way:P[]=[[0,1],[0,-1],[0,1]],h=tall/100,g:Gate[]=[gate([x[0],-47],[0,1])];let num=0
 for(const [i,s] of layout[k].entries()){
  if(!(s.part&&s.part>1))num++
  const p:P=[x[s.x],s.y],up=s.k==='water'?.12:s.k==='oxer'?h-.05:h;g.push(s.k==='water'?gate(p,way[s.x],num,up,2.7,i%6,0,2,4.8):gate(p,way[s.x],num,up,s.k==='oxer'?Math.min(1.45,.7+(h-1)*.9):0,i%6,s.part??0))
 }
 g.push(gate([x[2],end],[0,1],num+1))
 const len=length(route),made:Course={id,name:names[k],mode:0,night:false,question:names[k]+'.',g,route,spawn:[x[0],-54],yaw:0,len,limit:Math.ceil(len/4.4)}
 built.set(id,made);return made
}
export function homeRideOf(id:string):Course|undefined{
 const m=/^home([a-z]+)(\d{3})$/.exec(id),k=drills.find(q=>q===m?.[1]),h=+(m?.[2]??0);return k&&h>=90&&h<=155&&h%5===0?homeRide(k,h):undefined
}
