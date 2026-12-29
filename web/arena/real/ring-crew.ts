// Who works round the ring in Rome, Versailles, Chantilly, La Baule and Rotterdam, and what they brought: each where a
// photograph of that show has them. The groups are those of ringside.ts. Metres along the rail and how much room every
// course leaves there come from `npx tsx tools/arena/room.mts SITE`; negative is inside the boards.
import {clearance,type Things} from '../labaule-ring'
import type {Body} from '../body'
import type {Work} from '../parts'
import {cable,crane,crewCorner,edge,gear,mike,press,remote,steward,tv,type Put} from './ringside'
import type {Role} from '../../crowd'
import type {Stage} from './stage'

const {PI,floor}=Math
export function atWork(s:Stage,b:Body,r:()=>number):Things{
 const G:Put[]=[],things:Things=[],e=edge(s.floor),near=clearance(s.c)
 const person=(x:number,y:number,z:number,sit:boolean,yaw=0,role?:Role)=>{s.guests.push({x,y,z,yaw:yaw+(r()-.5)*(role==='tv'?.06:sit?.3:.8),size:.93+.13*r(),width:.86+.2*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.283,lean:0,shade:1.12-.28*r(),row:0,seated:sit,...(role?{role}:{})})}
 const k={b,low:s.low,r,person,open:()=>1,seats:[]} as unknown as Work
 // A group inside the boards stands only where this course leaves it room, and the horse is told of it.
 const inside=(d:number,by:number,size:number,put:(x:number,z:number,yaw:number)=>void,h=1.7)=>{const [x,z,yaw]=e.at(d,by);if(near(x,z)<size+1.6)return;put(x,z,yaw);things.push({x,z,r:size,h})}
 // What is clamped to the boards or lies at their foot takes no room.
 const lens=(d:number,h:number)=>remote(k,...e.at(d,.03),h,d),fur=(d:number)=>{const [x,z,yaw]=e.at(d,-.42);mike(k,x,z,yaw)}
 const along=(from:number,to:number,by:number)=>{const n=Math.max(2,Math.round((to-from)/7));cable(k,Array.from({length:n+1},(_,i)=>{const [x,z]=e.at(from+(to-from)*i/n,by-.10*r());return [x,z] as const}),{seed:from})}
 // A black box of loudspeakers on the grass, turned to the seats.
 const box=(d:number,by:number)=>{const [x,z,yaw]=e.at(d,by);G.push({kind:'speaker',x,z,yaw:yaw+PI+.2*(r()-.5)})}
 if(s.site===4){
  // Rome: two cameras on the lawn below the pavilions, one at each end of them, the crew in the shade of the far
  // cypresses, a crane in the corner where the horses leave, photographers in the grass before the public.
  inside(106,-2.3,1.9,(x,z,yaw)=>tv(k,G,x,z,yaw,3,{kind:'tripod',shade:true}));inside(5,-2.6,1.8,(x,z,yaw)=>tv(k,G,x,z,yaw,8,{kind:'camera'}))
  inside(99,-2.2,2.6,(x,z,yaw)=>crewCorner(k,G,x,z,yaw,5,{poles:[0x1d5b3a,0xf2f0e6],people:3}))
  inside(378,-3.4,2.4,(x,z,yaw)=>crane(k,G,x,z,yaw-.5,2,{long:6.6}));inside(371,-2.0,1.5,(x,z,yaw)=>press(k,G,x,z,yaw,3,4));inside(363,-1.2,1.0,(x,z,yaw)=>steward(k,G,x,z,yaw,6))
  inside(113,-1.6,1.3,(x,z,yaw)=>press(k,G,x,z,yaw,2,9));for(const d of [58,166,232,318])lens(d,.96);for(const d of [48,84,140,192,262,300,340])fur(d);along(5,58,-.16);along(106,166,-.16);along(318,378,-.16)
 }else if(s.site===11){
  // Versailles: television everywhere, as at any Games. The crane at the far left corner, cameras at two corners, the
  // crew on its chairs below the big stand, remote heads on the boards, microphones all round.
  inside(100,-3.2,2.4,(x,z,yaw)=>crane(k,G,x,z,yaw+.5,4,{long:7.2,lift:.36}));inside(7,-2.4,1.9,(x,z,yaw)=>tv(k,G,x,z,yaw,12,{kind:'camera',shade:true}));inside(190,-2.4,1.9,(x,z,yaw)=>tv(k,G,x,z,yaw,15,{kind:'camera'}))
  inside(283,-2.3,2.7,(x,z,yaw)=>crewCorner(k,G,x,z,yaw,7,{poles:[0x7a4fc4,0xf4f2ee],people:4,barrow:true}));inside(272,-1.7,1.6,(x,z,yaw)=>press(k,G,x,z,yaw,4,2));inside(90,-1.6,1.4,(x,z,yaw)=>press(k,G,x,z,yaw,3,8));inside(293,-1.5,1.1,(x,z,yaw)=>steward(k,G,x,z,yaw,3))
  for(const d of [38,72,132,166,218,250,320,350])lens(d,1.02);for(const d of [26,52,84,118,150,178,206,232,262,306,336,364])fur(d);along(7,100,-.16);along(190,283,-.16)
 }else if(s.site===12){
  // Chantilly: a wide lawn and few people on it. One camera under a parasol towards the stables, one near the gate,
  // the crew with its cart at the edge of the race track, boxes of sound before the guests.
  inside(62,-2.6,1.9,(x,z,yaw)=>tv(k,G,x,z,yaw,21,{kind:'tripod',shade:true}));inside(390,-2.4,1.8,(x,z,yaw)=>tv(k,G,x,z,yaw,17,{kind:'camera'}));inside(262,-2.2,1.6,(x,z,yaw)=>tv(k,G,x,z,yaw,29,{kind:'tripod'}))
  inside(344,-2.3,2.7,(x,z,yaw)=>crewCorner(k,G,x,z,yaw,11,{poles:[0x5a1631,0xf2eee4],people:3,barrow:true}));inside(14,-2.0,1.4,(x,z,yaw)=>steward(k,G,x,z,yaw,5,{shade:0xf0ece0}));inside(330,-1.6,1.4,(x,z,yaw)=>press(k,G,x,z,yaw,3,13));inside(80,-1.5,1.2,(x,z,yaw)=>press(k,G,x,z,yaw,2,16))
  for(const d of [30,176,222,310])box(d,-.62);for(const d of [104,200,288,366])lens(d,1.05);for(const d of [44,128,160,238,272,320,376])fur(d);along(262,390,-.18)
 }else if(s.site===13){
  // La Baule: a man with a tripod stands in the flowers of the pond, black boxes of sound lie along the big stand, and the
  // crew waits on the canal side below the hedge.
  for(const [x,z] of [[8.6,-21.4],[9.4,-9.5],[-8.4,-18.6],[3,-24]] as const)if(near(x,z)>2.2){const yaw=Math.atan2(-1-x,-14-z);G.push({kind:'tripod',x,z,yaw});person(x-.78*Math.sin(yaw),0,z-.78*Math.cos(yaw),false,yaw,'tv');G.push({kind:'case',x:x+1.1,z:z-.9,yaw:.7},{kind:'cable',x:x-.9,z:z-1.0,yaw:2});cable(k,[[x+.2,z-.8],[x+6,z-7],[x+16,z-12]],{seed:4});things.push({x,z,r:1.1,h:1.7});break}
  inside(60,-2.6,1.9,(x,z,yaw)=>tv(k,G,x,z,yaw,33,{kind:'camera',shade:true}));inside(229,-2.3,1.8,(x,z,yaw)=>tv(k,G,x,z,yaw,36,{kind:'tripod'}))
  inside(114,-2.4,2.7,(x,z,yaw)=>crewCorner(k,G,x,z,yaw,14,{poles:[0x2b63b5,0xf4f2ea],people:3}));inside(18,-2.2,1.5,(x,z,yaw)=>press(k,G,x,z,yaw,3,18));inside(343,-1.8,1.2,(x,z,yaw)=>steward(k,G,x,z,yaw,9));inside(338,-1.6,1.4,(x,z,yaw)=>press(k,G,x,z,yaw,2,23))
  for(const d of [246,270,293,316])box(d,-.60);for(const d of [92,160,204,372])lens(d,1.05);for(const d of [48,84,134,176,214,258,306,360,396])fur(d);along(229,343,-.18)
 }else if(s.site===17){
  // Rotterdam: the corners of the sand belong to the crew and to television, the boards carry small cameras.
  inside(24,-2.4,2.7,(x,z,yaw)=>crewCorner(k,G,x,z,yaw,19,{poles:[0xe8701c,0xf4f2ec],people:4,barrow:true}));inside(208,-2.6,1.9,(x,z,yaw)=>tv(k,G,x,z,yaw,41,{kind:'camera'}));inside(285,-2.6,1.9,(x,z,yaw)=>tv(k,G,x,z,yaw,44,{kind:'tripod'}));inside(214.5,-1.8,1.4,(x,z,yaw)=>press(k,G,x,z,yaw,3,27));inside(12,-1.6,1.1,(x,z,yaw)=>steward(k,G,x,z,yaw,12))
  for(const d of [38,64,90,164,240,268])lens(d,1.02);for(const d of [30,50,78,104,150,180,226,254,276])fur(d);along(208,285,-.16)
 }
 gear(s,G);return things
}
