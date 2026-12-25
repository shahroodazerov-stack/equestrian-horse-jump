// The new town by the water in Doha at the blue hour, invented. Over the roof of the long stand rise
// the ones that were drawn to be looked at; between them the offices and flats that pay for it, and
// behind those a second row that is already half lost in dust and light.
// Measures are metres, bearings are degrees to the right of straight ahead as seen from the gate.
import {boom,budded,sliced,twisted} from './bay'
import type {Plan} from './city'
import {drawers,lattice,leaning,ogive,sail,waisted} from './gulf'
import {Kit,luck,Site} from './kit'
import {crane} from './roofs'
import {polar} from './shore'
import {folded,glazed,rising,type Look} from './towers'

const {PI,hypot}=Math
const kinds={boom,budded,sliced,twisted,drawers,lattice,leaning,ogive,sail,waisted,folded,glazed,rising}
type Row=[kind:keyof typeof kinds,deg:number,d:number,W:number,D:number,H:number,yaw:number,more?:Partial<Look>]
export const towers:Row[]=[
 // No two of the tall ones next to each other, and the tallest not in the middle. From the ring the roof
 // of the stand hides everything under fifteen degrees, so these are the ones that make the picture.
 ['lattice',12.8,850,40,40,258,0],['sail',17.4,905,52,30,292,-14],['waisted',4.9,910,44,44,262,0,{glass:0x3f6a70}],['ogive',21.4,880,46,34,274,-24],['twisted',8.2,925,46,46,298,8,{lit:.4}],['leaning',27.6,880,54,30,282,-30],['drawers',1.2,900,40,30,188,4],['budded',33.6,1010,38,38,214,-34],
 ['sliced',-3.8,1010,40,34,218,6,{glass:0x4a6a66}],['sail',-9.4,1060,44,28,232,12,{glass:0x46606a}],['lattice',-14.6,1100,34,34,204,0,{wall:0x9d968a}],['ogive',38.6,1050,40,30,196,-40,{wall:0x8f8a80}],['rising',25.2,1130,36,32,176,-20],
 // The ones in between.
 ['glazed',15.4,790,32,30,226,-10,{glass:0x466a70}],['boom',10.4,790,30,26,122,-8],['folded',19.9,840,34,30,186,-18,{glass:0x4d6f78}],['boom',7.0,830,28,26,164,-4],['boom',24.6,870,32,28,142,-22],['drawers',30.8,900,32,26,138,-28,{wall:0xa79b88}],['boom',3.2,820,30,26,116,0],['glazed',-1.4,860,32,28,152,4,{glass:0x3f5f6e}],['boom',-6.4,890,30,26,128,8],['folded',-11.8,940,34,30,166,14,{glass:0x5a7480}],['boom',36.0,930,30,26,124,-34],['boom',41.4,980,32,26,108,-40],['boom',-17.6,960,32,26,112,18]
]
// Behind them: bearing, distance, width, depth, height, metres of dust.
const rest:[number,number,number,number,number,number][]=[
 [-20.6,1150,34,28,142,120],[-16.4,1230,36,30,186,160],[-12.2,1190,34,28,150,140],[-7.2,1220,36,30,206,160],[-3.0,1180,34,28,164,140],[.8,1250,38,32,224,170],[4.0,1200,34,28,182,150],[7.2,1260,36,30,236,170],[10.8,1170,34,28,190,140],[14.6,1240,36,30,212,170],[19.4,1190,34,30,228,150],[23.4,1260,38,32,244,170],[27.0,1200,34,28,174,150],[31.4,1240,36,30,198,170],[35.4,1180,34,28,152,140],[40.0,1230,36,30,170,160],[44.6,1170,34,28,120,140]
]
export const plan:Plan=low=>{
 const k=new Kit(low);k.plain=true;const jobs:{far:number,go:()=>void}[]=[],put=(name:string,deg:number,d:number,yaw:number,W:number,D:number,go:(s:Site)=>void)=>{const [u,w]=polar(deg,d),x=u-30,z=w+66;jobs.push({far:hypot(x,z),go(){const s=new Site(k,x,z,yaw*PI/180,name);s.foot([[-W/2,D/2],[W/2,D/2],[W/2,-D/2],[-W/2,-D/2]]);go(s)}})}
 towers.forEach(([kind,deg,d,W,D,H,yaw,more],i)=>put(`${kind} ${deg}`,deg,d,yaw,W,D,s=>kinds[kind](s,{W,D,H,seed:i*13+9,low,away:d>1000?40:0,...more})))
 rest.forEach(([deg,d,W,D,H,away],i)=>{if(!low||i%4!==1)put(`second ${deg}`,deg,d,-deg*.8+20*(luck(i,3)-.5),W,D,s=>boom(s,{W,D,H,seed:i*7+71,low:true,away}))})
 // One of them is still going up. Its lamps burn all night.
 put('site',29.6,1100,-24,30,28,s=>{rising(s,{W:30,D:28,H:150,seed:77,low});crane(s,6,2,120,186,34,.5,k.skin({form:4,wall:0x8a8170,storey:4,bay:4,wide:2,tall:2,aged:.6}),low)})
 jobs.sort((a,b)=>b.far-a.far).forEach(j=>j.go());return k
}
