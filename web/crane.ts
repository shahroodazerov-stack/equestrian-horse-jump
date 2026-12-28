// The first seconds of a class belong to the place. A crane rises beside the
// ring and turns towards what the venue is known for, then the ride camera
// takes over. Positions in metres, the gate at +z.
import {stops} from '../content/circuit'

type Move=readonly [from:readonly number[],to:readonly number[],look:readonly number[],fov:number]
const moves:Record<string,Move>={
 athens:[[-38,1.7,51],[-34,6.8,44],[24,9,-36],52],
 aachen:[[-34,1.7,-48],[-30,6.4,-42],[34,9,72],52],
 calgary:[[26,1.7,49],[22,6.2,43],[-8,13,-84],50],
 dublin:[[35,1.7,51],[31,6.4,45],[-32,8,-34],52],
 rome:[[-32,1.6,49],[-28,6,43],[20,10,-62],52],
 paris:[[16,1.6,52],[12,6,46],[-4,17,-32],62],
 monaco:[[33,1.7,46],[29,6.6,41],[8,19,-110],48],
 doha:[[4,1.7,50],[2,7,44],[0,14,-60],62],
 geneva:[[-21,1.7,51],[-18,6,45],[3,9.4,-50],56],
 london:[[37,1.7,42],[33,6.4,37],[-60,8,-26],52],
 versailles:[[5,1.6,51],[3,6.2,44],[0,4,-120],36],
 hickstead:[[35,1.7,50],[31,6.4,44],[-26,7,-70],50],
 chantilly:[[35,1.7,50],[31,6.4,44],[-34,14,-90],50],
 labaule:[[35,1.7,50],[31,6.4,44],[-4,7,-70],50],
 hamburg:[[-35,1.7,50],[-31,6.4,44],[34,7,-60],50],
 stockholm:[[7,1.7,52],[4,6.4,46],[0,14,-84],52],
 stgallen:[[35,1.7,50],[31,6.4,44],[-26,9,-70],50],
 miami:[[-35,1.7,50],[-31,6.4,44],[40,9,-44],52],
 newyork:[[35,1.7,50],[31,6.4,44],[-26,13,-44],50],
 mexico:[[-35,1.7,50],[-31,6.4,44],[24,15,-66],52],
 rio:[[35,1.7,50],[31,6.4,44],[-26,27,-40],56],
 shanghai:[[-22,1.7,52],[-18,6.4,46],[2,18,-80],52],
 tokyo:[[-35,1.7,50],[-31,6.4,44],[14,9,-70],52],
 alula:[[35,1.7,50],[31,6.4,44],[-34,14,-70],52],
 ramatuelle:[[-35,1.7,50],[-31,6.4,44],[40,7,-44],52],
 cascais:[[-35,1.7,50],[-31,6.4,44],[12,8,-70],52],
 // Down from the first rows beside the gate, along the sand to the screens over the far end.
 palexpo:[[-12,2.6,54],[14,5.8,48],[-15,6.2,-22],56],
 bercy:[[-13.5,1.7,52],[-10.5,5.6,45],[5,6.5,-12],54],
 barcelona:[[-35,1.7,50],[-31,6.4,44],[40,11,-44],52]
}
const usual:Move=[[-35,1.7,51],[-31,6.4,44],[14,7,-70],50],ease=(t:number)=>t*t*(3-2*t),lasts=4.4
export function crane(site:number,time:number,aspect:number){
 const [from,to,look,fov]=moves[stops[site].hall??stops[site].place??(site===5?'paris':site===8?'geneva':'')]??usual,t=ease(Math.min(1,Math.max(0,time/lasts)))
 // A tall screen keeps the height of the view and gives up its width.
 return {at:from.map((v,i)=>v+(to[i]-v)*t),to:look.map((v,i)=>i===1?v*(.55+.45*t):v),fov:aspect<1.1?Math.min(68,fov*1.25):fov}
}
