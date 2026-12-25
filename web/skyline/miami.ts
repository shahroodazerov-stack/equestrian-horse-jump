// The beach north of the ring in Miami, invented: block after block of flats along the sand, each a
// little paler in the salt air, and three tall ones of last year behind the old hotels. Behind the gate
// the lower beach. Measures are metres, bearings are degrees to the right of straight ahead.
import type {Plan} from './city'
import {condo,type Condo} from './condo'
import {Kit,luck,part,Site} from './kit'
import {polar,type XZ} from './shore'
import {boom} from './bay'
import {folded,glazed,type Look} from './towers'

const {PI,hypot}=Math
type Row=[way:0|1|2|3,x:number,z:number,W:number,D:number,H:number,yaw:number,more?:Partial<Condo>]
export const row:Row[]=[
 // Along the sand to the north. The coast swings out, so each looks past the one before it.
 [1,62,-318,34,19,52,14,{wall:0xefe0cc}],[2,86,-392,26,24,88,-8],[0,98,-478,30,24,74,-10,{wall:0xf2eee4}],[1,132,-560,40,19,62,12,{wall:0xe6d3c4}],[3,146,-664,30,24,118,-12],[2,186,-752,30,26,92,-14,{wall:0xdfe6e2}],[1,206,-852,42,20,70,-6],[0,252,-950,34,28,126,-16],[2,274,-1062,34,28,98,-14,{wall:0xefe6da}],[3,330,-1170,36,28,140,-16],[1,352,-1290,46,24,84,-16],
 // Second row, on the other side of the avenue.
 [1,14,-356,30,18,46,4,{wall:0xe8d9c8}],[3,34,-468,28,24,108,-4],[2,58,-600,28,26,96,-6,{wall:0xe9e2d2}],[0,96,-720,30,26,112,-8],[2,122,-880,32,28,104,-8],[1,40,-820,40,20,72,-4],[3,168,-1010,32,28,122,-10],
 // Behind the hotels, seen over their roofs and between them.
 [0,-42,-452,32,28,158,6,{wall:0xeef0ec}],[2,-96,-428,30,26,112,12,{wall:0xefe2d4}],[2,-140,-396,30,26,122,18,{wall:0xf0e8dc}],[3,-8,-560,30,26,146,2],[2,-190,-470,30,28,124,22],[0,-238,-418,34,28,158,28,{wall:0xece2d4}],[0,-286,-520,32,28,132,28],[2,-70,-680,32,28,128,6],[1,-330,-440,40,20,60,36]
]
// Behind the gate: bearing, distance, way, width, depth, height.
const lower:[number,number,0|1|2|3,number,number,number][]=[
 // They came in three waves, and each wave wanted the same corner.
 [139,640,1,40,20,66],[142.2,730,3,30,26,108],[145.4,560,2,28,26,84],[155.8,700,0,32,26,132],[158.4,600,1,44,19,58],[161.2,680,2,30,26,96],[164.6,760,3,32,26,150],[170.6,560,1,50,18,30],
 [180.2,710,0,32,28,116],[182.8,620,1,42,20,50],[190.6,570,1,48,18,27],[196.8,650,1,40,20,78],[199.8,740,3,32,26,144],[203.4,600,2,30,24,92],[208.6,700,0,32,28,128],[211.4,590,1,46,20,42],[222.4,700,2,30,26,104],[225.6,620,1,40,20,52],[229.0,730,0,32,28,122]
]
export const plan:Plan=low=>{
 const k=new Kit(low);k.back=[96,262];const jobs:{far:number,go:()=>void}[]=[],put=(name:string,x:number,z:number,yaw:number,W:number,D:number,go:(s:Site)=>void)=>jobs.push({far:hypot(x,z),go(){const s=new Site(k,x,z,yaw*PI/180,name);s.foot([[-W/2,D/2],[W/2,D/2],[W/2,-D/2],[-W/2,-D/2]]);go(s)}})
 row.forEach(([way,x,z,W,D,H,yaw,more],i)=>put(`beach ${i}`,x,z,yaw,W,D,s=>condo(s,{way,W,D,H,seed:i*13+3,low,far:hypot(x,z)>(low?520:900),...more})))
 lower.forEach(([deg,d,way,W,D,H],i)=>{const [x,z]=polar(deg,d);put(`lower ${i}`,x,z,-deg+16*(luck(i,8)-.5),W,D,s=>condo(s,{way,W,D,H,seed:i*11+101,low,far:d>(low?0:700)}))})
 // The town over the bay: glass, far off, blue.
 const other:[number,number,number,number,number,0|1|2][]=[[-26,1180,34,30,168,0],[-29.4,1240,36,32,214,1],[-33,1200,34,30,186,2],[-22.6,1260,34,30,142,2],[-37,1260,36,32,232,1],[-41,1210,34,30,176,0],[-45,1260,36,32,196,2],[187,1180,36,32,176,1],[191.6,1230,36,30,226,2],[183,1250,34,30,148,0],[178.4,1190,34,30,198,1],[174.6,1260,34,30,162,2],[195.4,1280,36,32,184,0],[200,1240,34,30,150,1]]
 other.forEach(([deg,d,W,D,H,what],i)=>{const [x,z]=polar(deg,d),look:Look={W,D,H,seed:i*7+211,low:true,far:true,away:120};put(`over the bay ${i}`,x,z,-deg+10*(luck(i,9)-.5),W,D,s=>[glazed,folded,boom][what](s,{...look,glass:[0x4d7684,0x5b828c,0x47707f][i%3]}))})
 jobs.sort((a,b)=>b.far-a.far).forEach(j=>j.go())
 // Palms and sea grape between the houses and the sand.
 const stone=k.skin({form:4,wall:0xb9ae98,storey:3,bay:6,wide:3,tall:2,aged:1}),line:XZ[]=row.filter(([,,z])=>z>-700).map(([,x,z])=>[x,z]);for(const [i,[x,z]] of line.entries())for(let j=0;j<(low?2:6);j++){const s=new Site(k,x+(j-2.5)*7+3*luck(i,j),z+18+5*luck(i,j,2),0),h=8+6*luck(i,j,3);s.strut([0,0,0],[.6,h,0],.28,stone,0x7b6a54);for(const [e,t] of [[0,1],[.9,.7],[-.9,.75]] as const)s.round(.6+e*1.3,0,[[.3,h-1.3*t],[2.1*t,h-.2],[1.2*t,h+.9*t],[.05,h+1.3*t]],low?5:6,stone,[0x5a6f3c,0x4c6236,0x687a42][(i+j)%3],part.leaf)}
 return k
}
