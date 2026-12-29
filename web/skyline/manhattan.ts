// What one sees from the lawn of Governors Island: Lower Manhattan from the Battery to the Seaport on the left, One
// Manhattan Square alone in the gap, both bridges, and Brooklyn over the trees on the right. All of it where it is
// and as high as it is; see real.ts. Two miles of harbour lie between.
import type {Plan} from './city'
import {Kit,luck,part,Site,type Skin} from './kit'
import {freedom,raised,shrunk,type Row} from './real'
import {shoreAt,type XZ} from './shore'
import plan_ from './newyork.json'

const {hypot,PI,round,atan2}=Math
// The shores, read from the map in the axes of the ring, in metres.
export const shores:Record<'city'|'brooklyn'|'jersey',XZ[]>={
 city:[[-2224,-2371],[-1302,-1476],[-736,-1295],[-605,-1514],[-524,-2097],[-505,-2567],[-565,-2939],[-292,-3638],[300,-3860],[-739,-3800],[-1600,-3530],[-2450,-2990]],
 brooklyn:[[361,-3388],[28,-2791],[201,-2384],[625,-1668],[1006,-718],[1089,427],[1559,908],[3400,-524],[2450,-3000],[900,-3780]],
 jersey:[[-2291,-590],[-2804,-1106],[-3273,-1587],[-3430,-1750],[-3780,-700],[-3600,300]]
}
// Stone towers and a web of stays, or steel and four cables: a tower at each end, half a span beyond it to the land.
function bridge(k:Kit,a:XZ,b:XZ,o:{tower:number,deck:number,wide:number,stone:boolean,low:boolean}){
 const L=hypot(b[0]-a[0],b[1]-a[1]),s=new Site(k,(a[0]+b[0])/2,(a[1]+b[1])/2,-atan2(b[1]-a[1],b[0]-a[0]),'bridge'),W=k.skin({form:4,wall:o.stone?0xa08d76:0x7f93a0,storey:9,bay:9,wide:6,tall:6,aged:.6}),c=o.stone?0xa08d76:0x7f93a0,h=o.wide/2,n=o.low?8:18
 for(const e of [-1,1]){const u=e*L/2
  if(o.stone){for(const w of [-1,0,1])s.box(u-7,u+7,w*(h+2)-2.6,w*(h+2)+2.6,-3,o.tower-9,W,part.plain,c);s.box(u-7.4,u+7.4,-h-5,h+5,o.tower-15,o.tower,W,part.plain,c);s.box(u-8.6,u+8.6,-h-6,h+6,-3,14,W,part.plain,c);s.lump(u-8.4,u+8.4,-h-6,h+6,o.tower,o.tower+2,W,c)}
  else{for(const w of [-1,1])s.box(u-3.4,u+3.4,w*h-3,w*h+3,-3,o.tower,W,part.plain,c);for(const y of [o.deck+12,o.tower-22,o.tower-7])s.lump(u-2.6,u+2.6,-h,h,y,y+5,W,c)}}
 s.lump(-L/2-L*.55,L/2+L*.55,-h,h,o.deck-3,o.deck+(o.stone?2:6),W,o.stone?0x6e6458:0x6f8492)
 for(const w of [-h,h])for(let i=0;i<n;i++){const y=(t:number)=>o.deck+5+(o.tower-o.deck-7)*(2*t-1)**2,t0=i/n,t1=(i+1)/n;s.strut([(t0-.5)*L,y(t0),w],[(t1-.5)*L,y(t1),w],.6,W,0x8d8878);if(!o.low&&i)s.strut([(t0-.5)*L,o.deck,w],[(t0-.5)*L,y(t0),w],.14,W,0x8d8878)}
 for(const e of [-1,1])for(const w of [-h,h])s.strut([e*L/2,o.tower-2,w],[e*L*1.03,o.deck,w],.6,W,0x8d8878)
}
// Two towers of which the map has the parts lying in each other, so that core and glass showed through one another in patches:
// the round front at the water, one wide bow of light blue glass before a slab of pale stone with a drum on its roof, and the slim
// one behind it, all pale, with its lifts in a white shaft that stands out from the front.
const round_:[number,number][]=[[-869.5,-1586.5],[-893,-1559.5],[-886.5,-1553.6],[-879,-1549.4],[-871.5,-1547.1],[-864.5,-1546.4],[-857.5,-1547.4],[-850.8,-1550.4],[-844.6,-1555.4],[-839.4,-1561.6]]
const slim=(a0:number,a1:number,b:number)=>[[a0,b],[a1,b],[a1,-b],[a0,-b]].map(([a,q]):[number,number]=>[-1338.5+.38*a-.93*q,-2071+.93*a+.38*q])
const row=(kind:number,paint:number,foot:number,roof:number,d:number,own:number,p:readonly [number,number][]):Row=>[kind,paint,0,2*foot,2*roof,d,own,...p.flatMap(([x,z])=>[2*x,2*z])]
const ours:Row[]=[row(3,0xa3c0ce,0,153,1809,901,round_),row(0,0xdedcd6,0,156,1822,901,[[-842.5,-1557.8],[-835.5,-1566],[-866.5,-1592],[-874.5,-1582.5]]),row(4,0xb9bdbd,153,163,1818,901,Array.from({length:14},(_,i):[number,number]=>[-866-12.5*Math.cos(i*PI/7),-1567+12.5*Math.sin(i*PI/7)])),
 row(2,0xc4cbcd,0,268,2499,902,slim(-11,10,13)),row(4,0xe6e5e0,0,278,2499,902,slim(-10,11.6,4.2))]
// Read off the photograph from the gate: the broad house at the water with piers as white as chalk between black strips six metres apart,
// and the white one that stands before it with its side in the sun.
const told=new Map<number,Partial<Skin>>([[431,{bay:6.3,wide:3.6,tall:3.3,sill:.2,blinds:.05,wall:0xd9d6ce,trim:0x26282b,glass:0x15181c,shine:.05}],[442,{wall:0xcfcfca,trim:0xa5a5a0,glass:0x545b62,wide:4.4,tall:1.5,aged:.1}],[439,{wall:0xcfcfca,trim:0xa5a5a0}],[450,{wall:0xb3ada2,bay:2.95,wide:1.95,tall:2.35,sill:.8,reveal:.9,glass:0x23272b,aged:.15,blinds:.12}]])
const mine=(r:Row)=>[[-866,-1565],[-1339,-2070]].some(([x,z])=>hypot(r[7]/2-x,r[8]/2-z)<32&&r[4]>200)
export const plan:Plan=low=>{
 const k=new Kit(low);k.plain=true;k.clear=.30;k.tone=.86;k.shade=1.2;k.hue=[.96,1.02,1.24];k.afar=1;k.smog=.12;const rows=[...(plan_ as Row[]).filter(r=>!mine(r)),...ours],stone=k.skin({form:4,wall:0x7f7a70,storey:3,bay:6,wide:3,tall:2,aged:1})
 // The land under it all, a wall of stone at the water and the trees of the promenades before the first houses.
 for(const p of Object.values(shores)){const n=p.length;let cx=0,cz=0;for(const [x,z] of p){cx+=x/n;cz+=z/n}for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];for(const [q,r] of [[a,b],[b,a]]){k.wall([[q[0],-3,q[1]],[r[0],-3,r[1]],[r[0],2.6,r[1]],[q[0],2.6,q[1]]],stone);k.wall([[q[0],2.6,q[1]],[r[0],2.6,r[1]],[cx,2.6,cz]],stone,part.plain,0x6b6a60)}}}
 const wood=new Site(k,0,0,0),green=[0x3d4a2b,0x4b5630,0x57603a,0x465234]
 for(const [p,from,to,n] of [[shores.city,1,5,low?26:110],[shores.brooklyn,1,5,low?20:80]] as const)for(let i=0;i<n;i++){const [x,z]=shoreAt(p,from,to,(i+luck(i,n))/n),l=hypot(x,z),q=1+(16+40*luck(i,3))/l,h=9+9*luck(i,4),r=6+6*luck(i,5);wood.round(x*q,z*q,[[r*.4,2],[r,h*.45],[r*.86,h*.8],[r*.2,h]],low?5:7,stone,green[i%4],part.leaf)}
 bridge(k,[-477,-2869],[51,-2945],{tower:84,deck:41,wide:26,stone:true,low});bridge(k,[-246,-3483],[225,-3324],{tower:102,deck:44,wide:37,stone:false,low})
 raised(k,rows,low,false,told);freedom(k,-1697,-2313,21.1*PI/180,low)
 // The cranes of the container pier at Red Hook, a mile off over the trees: portals on rails, two with the arm up and one that is at work.
 for(const [x,z,yaw,up,paint_] of [[952,-1150,.62,true,0x53687e],[1006,-1112,.70,true,0x7d4a42],[1064,-1066,.66,false,0x53687e]] as const){const s=new Site(k,x,z,yaw,'crane');for(const w of [-8,8]){for(const u of [-9,9])s.strut([u,3,w],[u*.94,43,w],1.05,stone,paint_);s.strut([-9,17,w],[9,17,w],.9,stone,paint_);s.strut([-9,17,w],[9,42,w],.5,stone,paint_)}
  s.strut([-34,43,0],[12,43,0],1.5,stone,paint_);s.strut([-3,43,0],[1,67,0],.8,stone,paint_);s.strut([8,43,0],[1,67,0],.8,stone,paint_);s.strut([1,67,0],[-31,44,0],.4,stone,paint_);if(up){s.strut([11,43,0],[27,91,0],1.3,stone,paint_);s.strut([1,67,0],[22,78,0],.4,stone,paint_)}else{s.strut([11,43,0],[62,44,0],1.3,stone,paint_);s.strut([1,67,0],[56,45,0],.4,stone,paint_)}s.lump(-14,-6,-3,3,44.5,50,stone,0xb9bcb8)}
 shrunk(k,share,1.7,3.6);k.back=[60,60];return k
}
export const share=.36
export const buildings=new Set((plan_ as Row[]).map(r=>round(r[6]))).size
