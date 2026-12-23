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
 paris:[[-32,1.6,51],[-27,6,45],[8,19,-46],62],
 monaco:[[33,1.7,46],[29,6.6,41],[-26,11,-84],52],
 doha:[[4,1.7,50],[2,7,44],[0,14,-60],62],
 geneva:[[-31,1.7,50],[-27,6,44],[8,9,-50],56],
 london:[[37,1.7,42],[33,6.4,37],[-60,8,-26],52],
 versailles:[[5,1.6,51],[3,6.2,44],[0,4,-120],36]
}
const usual:Move=[[-35,1.7,51],[-31,6.4,44],[14,7,-70],50],ease=(t:number)=>t*t*(3-2*t),lasts=4.4
export function crane(site:number,time:number,aspect:number){
 const [from,to,look,fov]=moves[stops[site].place??(site===5?'paris':site===8?'geneva':'')]??usual,t=ease(Math.min(1,Math.max(0,time/lasts)))
 // A tall screen keeps the height of the view and gives up its width.
 return {at:from.map((v,i)=>v+(to[i]-v)*t),to:look.map((v,i)=>i===1?v*(.55+.45*t):v),fov:aspect<1.1?Math.min(68,fov*1.25):fov}
}
