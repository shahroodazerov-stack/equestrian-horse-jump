// The town behind the gate in Calgary, invented. It stands half an hour's ride off on the other
// side of the rise, where the rivers meet: the bow of glass, the pair with their caps, the red one, the
// ribs of concrete from the first boom, the restaurant on its shaft that was once above them all.
// Measures are metres, bearings are degrees to the right of straight ahead, so 180 is over the gate.
import type {Plan} from './city'
import {Kit,luck,part,Site} from './kit'
import {bowed,capped,decks,needle,ribbed,toothed} from './prairie'
import {polar} from './shore'
import {flats,folded,glazed,granite,loft,plain,slab,type Look} from './towers'

const {PI,hypot}=Math
const kinds={bowed,capped,decks,needle,ribbed,toothed,flats,folded,glazed,granite,loft,plain,slab}
type Row=[kind:keyof typeof kinds,deg:number,d:number,W:number,D:number,H:number,yaw:number,more?:Partial<Look>]
export const towers:Row[]=[
 // The core. The streets run true to the compass, so nearly all of them look the same way.
 ['bowed',196.2,1130,62,22,228,-24],['needle',186.4,1010,20,20,188,0],['capped',200.3,1190,42,40,204,-20],['capped',203.0,1240,40,38,172,-20,{glass:0x4a5f52,trim:0xb7a56a}],
 ['toothed',193.0,1250,46,42,212,-20],['toothed',190.9,1190,42,40,142,-20],['ribbed',198.4,1040,40,34,132,-20],['ribbed',188.7,1120,36,32,118,-20,{wall:0x9c9384}],
 ['slab',191.5,1070,40,34,128,-20,{wall:0x2b2824}],['slab',201.9,1090,38,34,146,-20,{wall:0x1f262a,glass:0x27343a}],['folded',205.4,1160,40,38,176,-20,{glass:0x52707c}],['glazed',207.2,1080,38,32,138,-20,{glass:0x466a70}],
 ['granite',194.6,1010,36,32,104,-20,{wall:0x9f8f84}],['granite',203.9,1020,34,32,112,-20,{wall:0x8d7668}],['glazed',189.2,1290,38,34,186,-20,{glass:0x50727a,crown:'temple'}],['folded',198.2,1320,42,40,190,-20,{glass:0x43606c}],
 ['ribbed',209.2,1150,34,30,102,-20,{wall:0xb3a797}],['plain',210.9,1090,30,28,84,-20],['plain',184.0,1160,32,28,92,-20],['plain',182.0,1090,28,26,64,-20],['slab',206.6,1260,38,32,150,-20,{wall:0x3a3230}],
 ['glazed',195.0,1350,36,34,206,-20,{glass:0x5b7780}],['plain',201.2,1340,34,30,152,-20],['plain',192.0,1360,34,30,158,-20],['plain',208.4,1340,34,30,128,-20],['plain',186.9,1330,32,28,120,-20],
 // Flats along the river and on the bluff, each on its own lawn.
 ['flats',212.8,1040,28,18,58,-28],['flats',214.9,1110,30,18,72,-12],['flats',217.6,1060,26,18,50,-30],['flats',220.4,1150,30,18,66,-24],['flats',180.1,1010,28,18,52,-6],['flats',177.8,1080,30,18,62,8],['flats',224.0,1100,26,18,44,-36],['flats',175.2,1120,26,18,48,2]
]
// The ones nobody could name, in among them: bearing, distance, width, height.
const rest:[number,number,number,number][]=[
 [185.2,1240,30,74],[187.7,1200,28,96],[188.0,1370,34,112],[189.9,1010,26,62],[190.4,1330,32,132],[192.0,1145,28,88],[193.9,1130,26,70],[193.6,1370,34,150],[195.0,1190,30,118],[196.0,1240,32,140],[196.8,1010,28,58],[197.4,1210,28,104],[200.0,1250,32,156],[200.8,1010,28,66],[202.4,1150,30,96],[203.8,1340,32,118],[204.8,1080,26,72],[205.8,1010,28,54],[207.4,1200,30,90],[209.0,1310,28,72],[210.2,1230,30,82],[211.6,1160,28,56],[213.2,1240,30,70],[216.2,1200,28,46],[183.4,1290,30,60],[181.4,1220,28,48]
]
// Warehouses by the railway: brick, a tank on the roof, a wall with a name on it.
const bricks=[0x7a4334,0x8b5a42,0x6d3f33,0x94664c,0x7f4c3a]
export const plan:Plan=low=>{
 const k=new Kit(low);k.back=[118,262];k.plain=true
 const jobs:{far:number,go:()=>void}[]=[],put=(name:string,deg:number,d:number,yaw:number,W:number,D:number,go:(s:Site)=>void)=>{const [x,z]=polar(deg,d);jobs.push({far:hypot(x,z),go(){const s=new Site(k,x,z,(180+yaw)*PI/180,name);s.foot([[-W/2,D/2],[W/2,D/2],[W/2,-D/2],[-W/2,-D/2]]);go(s)}})}
 towers.forEach(([kind,deg,d,W,D,H,yaw,more],i)=>put(`${kind} ${deg}`,deg,d,yaw+3*(luck(i,2)-.5),W,D,s=>kinds[kind](s,{W,D,H,seed:i*13+5,low:low||d>1300,...more})))
 rest.forEach(([deg,d,W,H],i)=>put(`rest ${deg}`,deg,d,-20+3*(luck(i,2,5)-.5),W,W*.86,s=>(i%3===1?granite:i%5===2?slab:plain)(s,{W,D:W*.86,H,seed:i*17+301,low:true,away:d>1180?60:20,...(i%4===0?{wall:0x8f857a}:i%4===2?{wall:0x5d5148}:{})})))
 for(let i=0,deg=181.4;deg<213;i++){const W=24+16*luck(i,1),d=930+26*luck(i,2),H=15+15*luck(i,3)**1.5;deg+=(W/2+2)/d*57.3;const what=luck(i,4);if(what>.13)put(`yard ${i}`,deg,d,-20+4*(luck(i,5)-.5),W,22,s=>what<.32?decks(s,{W,D:22,H:min12(H),seed:i,low}):loft(s,{W,D:22,H,seed:i*7+3,low:low||i%3>0,wall:bricks[i%5],trim:0xa89a80,crown:i%4===1?'house':undefined}));deg+=(W/2+2)/d*57.3+(luck(i,6)<.3?1.1:.25)}
 jobs.sort((a,b)=>b.far-a.far).forEach(j=>j.go())
 // Cottonwoods along the river, some of them yellow already.
 const stone=k.skin({form:4,wall:0x7f7a70,storey:3,bay:6,wide:3,tall:2,aged:1});for(let i=0,n=low?26:90;i<n;i++){const [x,z]=polar(172+54*(i+.7*luck(i,1))/n,880+34*luck(i,2)),h=11+9*luck(i,3),s=new Site(k,x,z,0);for(let j=0;j<(low?1:3);j++){const a=j*2.2+i,r=(3+2*luck(i,j))*(h/14),y=h*(.5+.25*luck(i,j,5));s.round(j?2.6*Math.cos(a):0,j?2.2*Math.sin(a):0,[[r*.4,y-r],[r,y],[r*.6,y+r*.9],[.05,y+r*1.2]],low?5:7,stone,luck(i,7)<.24?0x8d7a30:[0x3d4c2a,0x48552d,0x515a34][(i+j)%3],part.leaf)}}
 return k
}
const min12=(h:number)=>Math.max(12.4,h*.8)
