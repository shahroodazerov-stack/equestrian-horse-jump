// The first seconds of a class belong to the place. A crane rises beside the
// ring and turns towards what the venue is known for, then the ride camera
// takes over. Positions in metres, the gate at +z.
import {stops} from '../content/circuit'

type Move=readonly [from:readonly number[],to:readonly number[],look:readonly number[],fov:number]
const moves:Record<string,Move>={
 athens:[[-38,1.7,51],[-34,6.8,44],[24,9,-36],52],
 aachen:[[-34,1.7,-48],[-30,6.4,-42],[34,9,72],52],
 calgary:[[-7,1.7,-104.6],[-4,6.2,-98.6],[6,12,54.4],50],
 dublin:[[26,1.7,55],[23,6.4,49],[-22,8,-52],52],
 rome:[[-11,1.7,50],[-9,6.4,45],[10,5,-60],54],
 paris:[[16,1.6,52],[12,6,46],[-4,17,-32],62],
 monaco:[[-16,1.7,-8],[-14,6.4,-4],[14,9,60],54],
 doha:[[4,1.7,50],[2,7,44],[0,14,-60],62],
 london:[[-18.5,1.7,55],[-16,6.2,48.5],[62,9,2],54],
 versailles:[[5,1.6,51],[3,6.2,44],[0,4,-120],36],
 hickstead:[[13,1.7,55],[10,6.4,49],[-24,5,-84],50],
 // Over the lawn to what everybody comes for: the whole front of the Great Stables on the left, the castle over the end of the ring.
 chantilly:[[31,1.7,40],[27,6.4,34],[-36,9,-46],46],
 labaule:[[-27,1.8,46],[-24,6.2,40],[16,2.4,-20],50],
 // From the corner by the screen across the sand to the stand under its roof of pine, with the wood behind it and the long tent on the right.
 rotterdam:[[33,1.7,1],[29.5,6.4,7],[-22,6.5,60],54],
 hamburg:[[-2,1.7,56],[-5,6.4,50],[35,5,-66],50],
 stockholm:[[7,1.7,52],[4,6.4,46],[0,14,-84],52],
 stgallen:[[45,1.7,56],[43,6.4,50],[-20,8,-60],50],
 miami:[[-35,1.7,50],[-31,6.4,44],[40,9,-44],52],
 newyork:[[35,1.7,50],[31,6.4,44],[-26,13,-44],50],
 mexico:[[-35,1.7,50],[-31,6.4,44],[24,15,-66],52],
 rio:[[35,1.7,50],[31,6.4,44],[-26,27,-40],56],
 shanghai:[[-22,1.7,52],[-18,6.4,46],[2,18,-80],52],
 tokyo:[[-35,1.7,50],[-31,6.4,44],[14,9,-70],52],
 alula:[[17,1.7,52],[14.5,6.4,46],[-34,14,-70],52],
 ramatuelle:[[-12.5,1.7,56],[-11,6.6,50],[2,6.5,-30],52],
 cascais:[[-17,1.7,52],[-14,6.4,46],[12,7,-60],52],
 falsterbo:[[-31,1.7,55],[-27.5,6.6,48],[14,5,-50],52],
 vejer:[[31,1.7,52],[28,6.4,46],[-28,6.5,-40],54],
 // Down from the first rows beside the gate, along the sand to the screens over the far end.
 palexpo:[[-12,2.6,54],[14,5.8,48],[-15,6.2,-22],56],
 bercy:[[-13.5,1.7,52],[-10.5,5.6,45],[5,6.5,-12],54],
 barcelona:[[-32,1.7,50],[-29,6.4,44],[24,7,-44],52]
}
const usual:Move=[[-35,1.7,51],[-31,6.4,44],[14,7,-70],50],ease=(t:number)=>t*t*(3-2*t),lasts=4.4
export function crane(site:number,time:number,aspect:number){
 const [from,to,look,fov]=moves[stops[site].hall??stops[site].place??(site===5?'paris':'')]??usual,t=ease(Math.min(1,Math.max(0,time/lasts)))
 // A tall screen keeps the height of the view and gives up its width.
 return {at:from.map((v,i)=>v+(to[i]-v)*t),to:look.map((v,i)=>i===1?v*(.55+.45*t):v),fov:aspect<1.1?Math.min(68,fov*1.25):fov}
}
