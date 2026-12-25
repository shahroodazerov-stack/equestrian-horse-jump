// Lower Manhattan from the island, composed by hand. The tall glass tower stands left of
// the middle, copper and granite right of it, and between them lie gaps in which the sky
// comes down to the roofs. Lofts in front, the old towers behind them, glass in the haze.
// All measures are metres, bearings are degrees to the right of straight ahead.
import type {Plan} from './city'
import {boxcrane,boxship,carry,ferryboat,helicopter,sloop,towed} from './harbour'
import {inside,Kit,luck,part,Site} from './kit'
import {bridge,onBridge,sag,span} from './river'
import {flats,folded,glazed,granite,loft,plain,rising,slab,stepped,tall,type Look} from './towers'

const {sin,cos,PI,hypot,round,floor,atan2}=Math
type XZ=[number,number]
export const polar=(deg:number,d:number):XZ=>[d*sin(deg*PI/180),-d*cos(deg*PI/180)]
const ground=1.4
// Where there is land. The river runs up on the right, under the bridge.
export const land:Record<string,XZ[]>={
 city:[[-470,-1300],[-420,-980],[-340,-802],[-252,-722],[-84,-668],[52,-646],[196,-640],[322,-634],[420,-650],[540,-730],[700,-850],[800,-1010],[820,-1150],[560,-1290],[200,-1360]],
 left:[[-1290,-330],[-1040,-420],[-930,-640],[-800,-820],[-690,-980],[-640,-1140],[-640,-1240],[-900,-1060],[-1130,-760],[-1290,-520]],
 right:[[690,480],[690,120],[738,-60],[790,-190],[860,-330],[930,-520],[1010,-640],[1150,-760],[1330,-520],[1340,60],[1200,480]],
 // The terminal across the channel, a pier as long as a ship.
 yard:[[700,-70],[700,150],[474,158],[462,-66]],
 behind:[...Array.from({length:12},(_,i)=>polar(134+i*10.4,676+26*sin(i*2.1))),...Array.from({length:12},(_,i)=>polar(134+(11-i)*10.4,1330))]
}
type Row=[kind:'stepped'|'flats'|'slab'|'granite'|'glazed'|'folded'|'rising'|'tall'|'plain',deg:number,d:number,W:number,D:number,H:number,yaw:number,more?:Partial<Look>]
// The second row and those behind it. Heights rise and fall, no two neighbours are alike.
const towers:Row[]=[
 // Left of the tall one: flats at the river, a black slab, a low gap.
 ['flats',-18.4,800,42,20,72,30,{wall:0xc7c2b4}],
 ['stepped',-15.4,905,40,36,100,24,{wall:0x9c8a70,trim:0x5f5142,crown:'house',flood:.1}],
 ['stepped',-12.2,876,46,42,128,27,{wall:0xa9775c,trim:0x6b4a3b,crown:'steps',flood:.25}],
 ['slab',-8.4,832,48,36,136,25,{wall:0x23201d,glass:0x2a241e}],
 ['tall',-4.0,1236,54,70,246,20,{}],
 ['plain',-6.1,1010,36,30,94,22,{wall:0x8d7a66}],
 ['stepped',-1.3,874,40,36,100,28,{wall:0xb58a68,trim:0x7a5743,crown:'steps',flood:.4}],
 // The middle: low, then up to the copper roof.
 ['stepped',2.4,846,48,42,138,26,{wall:0xc9b894,trim:0x8f8067,crown:'temple',flood:.38}],
 ['glazed',5.2,1000,36,34,146,18,{glass:0x3f5a66}],
 ['stepped',8.3,960,52,48,212,24,{wall:0xd2c3a2,trim:0x958469,crown:'pyramid',flood:1.05,lit:.17}],
 ['slab',11.9,842,62,34,124,22,{wall:0x39332c,trim:0x4a4036,glass:0x3a2f24}],
 ['stepped',15.0,1016,46,42,186,20,{wall:0xb08463,trim:0x7c5a45,crown:'lantern',flood:.7,lit:.15}],
 // A street comes down to the water here. Behind it only haze.
 ['plain',17.6,1120,30,30,102,18,{wall:0xa3957e}],
 ['folded',20.6,934,46,44,178,16,{}],
 ['granite',24.1,860,44,40,134,15,{wall:0xa58c82}],
 ['rising',27.5,832,38,36,92,12,{}],
 ['stepped',30.3,1000,38,36,162,14,{wall:0xbdae92,trim:0x85765f,crown:'spire',flood:.6}],
 ['flats',32.6,886,46,20,84,12,{wall:0xb9a58f,trim:0x7d6e60}],
 ['glazed',35.2,1040,32,30,122,10,{glass:0x47606a,crown:'temple'}],
 ['plain',37.4,1080,34,28,74,14,{wall:0x9a6a52}],['plain',36.9,1180,30,30,62,10,{wall:0x7e5546}]
]
// The third and the fourth depth: what closes the gaps low down. [deg, d, W, D, H, wall]
const back:[number,number,number,number,number,number?][]=[
 [-21.4,890,30,24,42,0x8a5a47],[-19.9,1000,30,30,82],[-17.4,1090,34,30,110,0x55636a],[-13.8,1080,34,30,107,0x7b8486],[-10.7,1060,32,30,126,0x9c8b74],[-9.6,960,28,26,63,0x86543f],[-7.4,1190,36,30,134,0x5e6c72],[-2.4,1070,30,28,79,0xa3947c],[.2,1180,38,30,126,0x6d7a80],[.8,990,30,26,80,0x8a5f4c],
 [3.8,1160,36,32,177,0x55636a],[6.6,1130,32,30,132,0xab9b80],[6.4,868,28,26,84,0x93604a],[10.6,1150,36,34,186,0x4b575c],[12.9,1120,32,30,129,0xb3a285],[14.6,880,28,26,72,0xa79a84],[17.0,930,26,24,78,0x87604e],[18.9,1190,32,30,144,0x5a676d],
 [22.6,1060,34,30,120,0xa8977c],[25.2,1000,32,30,96,0x6b7980],[26.6,1140,32,30,148,0x4d5a60],[28.6,1130,32,28,100,0xa08c74],[32.4,1090,30,28,93,0x8f7a66],[34.2,960,28,24,55,0x86543f],[36.2,985,26,22,42,0x9b6a50],
 [-13.6,800,24,24,55,0x9a7a62],[-5.2,820,30,26,59,0x8b5b48],[-2.9,806,22,24,42,0xb7a286],[.4,800,26,24,49,0x7a4c3d],[4.7,790,28,24,70,0xa58f74],[8.0,800,30,26,61,0x8f6652],[19.4,1060,28,26,79,0x9b8a72],[22.0,1010,26,24,82,0x7b5142],[30.0,860,28,24,59,0xa2826a]
]
// Lofts and stores along the water: metres along the shore, width, depth, height, wall, trim.
const lofts:[number,number,number,number,number,number,Partial<Look>?][]=[
 [-206,26,24,27,0x7b4636,0xb8a88c],[-179,22,24,34,0x94604a,0x8c7a66],[-156,19,22,24,0xb9b2a2,0x8b8476],
 [-118,28,26,41,0x8a5240,0xc4b595,{crown:'house'}],[-90,24,26,31,0xa5785c,0xd0c2a4],
 [-46,20,22,22,0x8b8578,0x5e5a52],[-24,24,24,37,0xb49a78,0x8a7a63],[2,26,24,29,0x82493a,0xbcae92],
 [48,30,26,45,0x6f3e31,0xb09f84,{crown:'house'}],[80,22,24,33,0xa5806a,0xcabb9c],[103,18,22,26,0xc4b79a,0x7f7562],
 [146,26,24,38,0x8f5643,0xb7a68a],[171,22,24,28,0xc0ab8a,0x7e705b],[195,20,24,35,0x6a5a50,0xa89a80],
 [236,24,24,24,0x86503d,0xc2b394],[265,26,24,42,0x9b644c,0x99876c,{crown:'house'}],[291,20,22,24,0xa9a294,0x6e6a60],[322,24,22,21,0xa67c5f,0x8a7b66]
]
export const bridgeLine={a:[464,-524] as XZ,to:[236,-784] as XZ,wide:15}
export function shoreAt(poly:XZ[],from:number,to:number,k:number):XZ{
 let l=0;const seg:number[]=[];for(let i=from;i<to;i++)seg.push(hypot(poly[i+1][0]-poly[i][0],poly[i+1][1]-poly[i][1]));const all=seg.reduce((a,b)=>a+b,0);k*=all;for(let i=0;i<seg.length;i++){if(l+seg[i]>=k||i===seg.length-1){const t=(k-l)/seg[i],a=poly[from+i],b=poly[from+i+1];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}l+=seg[i]}return poly[to]
}
export const plan:Plan=low=>{
 const k=new Kit(low),rect=(s:Site,W:number,D:number)=>s.foot([[-W/2,D/2],[W/2,D/2],[W/2,-D/2],[-W/2,-D/2]]),make={stepped,flats,slab,granite,glazed,folded,rising,tall,plain}
 // The nearest is drawn last: at this distance the depth of a picture has steps of a metre.
 const jobs:{far:number,go:()=>void}[]=[],put=(name:string,x:number,z:number,yaw:number,W:number,D:number,go:(s:Site)=>void)=>jobs.push({far:hypot(x,z),go(){const s=new Site(k,x,z,yaw*PI/180,name);rect(s,W,D);go(s)}})
 towers.forEach(([kind,deg,d,W,D,H,yaw,more],i)=>{const [x,z]=polar(deg,d);put(kind+' '+deg,x,z,yaw,W,kind==='tall'?W:D,s=>make[kind](s,{W,D,H,seed:i*13+5,low,...more}))})
 back.forEach(([deg,d,W,D,H,wall],i)=>{const [x,z]=polar(deg,d);put('back '+deg,x,z,24-deg*.35+8*(luck(i,3)-.5),W,D,s=>plain(s,{W,D,H,seed:i*7+90,low,...(wall===undefined?{}:{wall})}))})
 lofts.forEach(([u,W,D,H,wall,trim,more],i)=>{const [x,z]=[u,-690+(u<-60?-(-60-u)*.40:0)-3*luck(i,2)];put('loft '+u,x,z,u<-60?-9:u<130?7:u<230?11:14,W,D,s=>loft(s,{W,D,H,wall,trim,seed:i*17+3,low,...more}))})
 // The other side of the river, and the far shore on the left. Low, brick, old.
 for(let i=0;i<16;i++){const [x,z]=shoreAt(land.right,0,6,(i+1.2)/17),l=hypot(x,z),q=1+(34+46*luck(i,5))/l;put('right '+i,x*q,z*q,atan2(-x,-z)*180/PI+16*(luck(i,6)-.5),24+14*luck(i,1),22,s=>plain(s,{W:24+14*luck(i,1),D:22,H:(i%5===2?54:18)+24*luck(i,2),seed:i*5+400,wall:[0x8a5442,0x9c6b52,0xa99478,0x74483a][i%4],low}))}
 for(let i=0;i<13;i++){const [x,z]=shoreAt(land.left,1,5,(i+.5)/13),l=hypot(x,z),q=1+(40+30*luck(i,5))/l;put('left '+i,x*q,z*q,atan2(-x,-z)*180/PI+20*(luck(i,6)-.5),26+12*luck(i,1),24,s=>plain(s,{W:26+12*luck(i,1),D:24,H:(i===4||i===7||i===10?92:26)+30*luck(i,2),seed:i*5+500,low,away:240}))}
 // Behind the gate.
 const south:Row[]=[['stepped',152,900,40,38,158,-34,{wall:0xc9b894,crown:'steps'}],['stepped',168,890,44,40,204,-20,{wall:0xb58a68,crown:'pyramid',flood:.8}],['slab',175.5,850,54,32,112,-8,{}],['stepped',183,866,40,38,166,4,{wall:0xa9775c,crown:'house'}],['glazed',190,930,34,32,176,12,{}],['stepped',197.5,872,46,42,226,16,{wall:0xd2c3a2,crown:'lantern',flood:.7}],['flats',205,836,44,20,74,22,{}],['granite',212,900,40,36,150,30,{}],['stepped',222,880,38,36,140,40,{wall:0xb58a68,crown:'temple'}]]
 for(const [i,[kind,deg,d,W,D,H,yaw,more]] of south.entries()){const [x,z]=polar(deg,d);put('south '+kind+i,x,z,180+yaw,W,D,s=>make[kind](s,{W,D,H,seed:i*13+205,low:true,...more}))}
 for(let i=0;i<34;i++){const deg=139+i*3.1,[x,z]=polar(deg,730+18*luck(i,1)+(i%3===0?300:0)),H=i%3===0?90+70*luck(i,2):20+36*luck(i,2);put('south '+i,x,z,-deg+10*(luck(i,6)-.5),24+8*luck(i,3),22,s=>plain(s,{W:24+8*luck(i,3),D:22,H,seed:i*5+600,low:true}))}
 quays(k,low);bridge(k,low);afloat(k,low)
 jobs.sort((a,b)=>b.far-a.far).forEach(j=>j.go())
 streets(k,low);return k
}
// ---------------------------------------------------------------- down at the water
// A wall of granite, piles before it, trees and lamps behind, piers and the ferry house.
function quays(k:Kit,low:boolean){
 const s=new Site(k,0,0,0),stone=k.skin({form:4,wall:0x7f7a70,storey:3,bay:6,wide:3,tall:2,aged:1})
 for(const p of Object.values(land)){
  const n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];k.wall([[a[0],-2.4,a[1]],[b[0],-2.4,b[1]],[b[0],ground,b[1]],[a[0],ground,a[1]]],stone);k.wall([[b[0],-2.4,b[1]],[a[0],-2.4,a[1]],[a[0],ground,a[1]],[b[0],ground,b[1]]],stone)}
  let cx=0,cz=0;for(const [x,z] of p){cx+=x/n;cz+=z/n}for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];k.wall([[a[0],ground,a[1]],[b[0],ground,b[1]],[cx,ground,cz]],stone,part.plain,0x4e4c48);k.wall([[b[0],ground,b[1]],[a[0],ground,a[1]],[cx,ground,cz]],stone,part.plain,0x4e4c48)}
 }
 // Trees of the promenade: crowns of five lumps, no two alike.
 const trees=low?18:74;for(let i=0;i<trees;i++){const [x,z]=shoreAt(land.city,2,8,(i+.2+.6*luck(i,1))/trees);if(luck(i,8)<.12||sin(i*.7)+sin(i*.23+1)<-.9||x>300&&x<420)continue;const h=5+7*luck(i,2)**1.4;for(let j=0;j<(low?2:5);j++){const a=j*2.4+i,r=(1.9+1.5*luck(i,j,3))*(h/9),u=x+(j?1.9*cos(a):0),w=z-9+(j?1.6*sin(a):0),y=ground+h*(.55+.28*luck(i,j,5));s.round(u,w,[[r*.35,y-r*.9],[r*.95,y-r*.3],[r,y+r*.2],[r*.55,y+r*.8],[.05,y+r]],low?5:7,stone,[0x39482a,0x43522e,0x4d5a30,0x35442c][(i+j)%4],part.leaf)}s.strut([x,ground,z-9],[x,ground+h*.6,z-9],.22,stone,0x2c2620)}
 // Piers with sheds, one a park with a lawn, and the ferry house with its slips.
 for(const [x,z,W,D,h,c] of [[-128,-628,24,92,8.5,0x6d7f78],[-20,-606,20,84,0,0x4f5d3a],[150,-598,26,88,9.5,0x8b5a48],[262,-604,18,70,0,0x6b6459]] as const){const p=new Site(k,x,z,x<-60?-.12:.05);p.box(-W/2,W/2,-D/2,D/2,-2,1.2,stone,part.plain,0x5d564b);if(h){const f=k.skin({form:0,wall:c,trim:0xcfc6b0,storey:h,bay:5,wide:3.2,tall:h*.42,sill:h*.3,use:2,lit:.75,warm:3.1,power:.8});p.box(-W/2+2,W/2-2,-D/2+4,D/2-6,1.2,1.2+h,f);p.tube([[-W/2+1.5,D/2-5.5],[W/2-1.5,D/2-5.5],[W/2-1.5,-D/2+4],[-W/2+1.5,-D/2+4]],[[-1,D/2-5.5],[1,D/2-5.5],[1,-D/2+4],[-1,-D/2+4]],1.2+h,1.2+h+4,f,part.plain,0x59605e)}else for(let i=0;i<5;i++)p.lamp((i%2?1:-1)*(W/2-1),5,-D/2+8+i*(D-14)/4,0xffd9a4,1.2)}
}
// ---------------------------------------------------------------- what floats and flies
function afloat(k:Kit,low:boolean){
 // The big ferry goes to and fro behind the boards all through a round, a small one lies at its house.
 carry(k,[-262,0,-262],[318,0,-322],264,.72,s=>ferryboat(s,1.45,low))
 ferryboat(new Site(k,-168,-520,.5,'ferry'),1.05,low,0xe2d3ae)
 carry(k,[640,0,-590],[-560,0,-372],-300,.38,s=>towed(s,low))
 carry(k,[120,0,-430],[-210,0,-486],420,.2,s=>sloop(s,17,0x2a3c4c));carry(k,[206,0,-388],[400,0,-452],520,.33,s=>sloop(s,14,0x8a2f2a))
 carry(k,[-460,196,-1130],[820,150,-860],-42,.3,s=>helicopter(s,196))
 // The yard: three cranes, two with their arms over a ship and one folded away.
 const y=new Site(k,462,46,-PI/2+.05,'yard');for(const [u,c,up] of [[-74,0xb9c0c0,72],[-6,0x3d6d86,2],[58,0x3d6d86,-1]] as const)boxcrane(y,u,c,up,low);const v=new Site(k,428,38,-PI/2+.05,'ship');boxship(v,98,low)
 const stone=k.skin({form:4,wall:0x7f7a70,storey:3,bay:6,wide:3,tall:2,aged:1}),q=new Site(k,560,40,-PI/2,'stacks');for(let i=0;i<(low?10:26);i++){const u=-88+(i%9)*21,w=12+floor(i/9)*24;for(let j=0,n=1+floor(4*luck(i,3));j<n;j++)q.lump(u,u+12.2+6*luck(i,1),w,w+9,ground+2.6*j,ground+2.6*j+2.5,stone,[0x8a3626,0x2f5d74,0xb8b3a4,0x9a5a24,0x3f5a40,0x54607a][floor(6*luck(i,j,5))])}
 // Where the city lets off steam: x, height, z, size, seed, how dark.
 for(const [deg,d,h,size,dark] of [[-12.6,862,112,4.2,0],[4.1,838,96,3.4,0],[13.2,830,133,4.6,0],[25.6,850,120,3.6,.0],[-19.5,790,44,3,.0],[31.4,880,60,3,.25]] as const){const [x,z]=polar(deg,d);k.steam.push([x,h,z,size,deg*3.1,dark])}
}
// ---------------------------------------------------------------- lamps and cars
function streets(k:Kit,low:boolean){
 const add=(a:number[],b:number[],c:number[],power:number,phase:number,speed:number,life=0,size=1)=>k.lamps.push([...a,...b,...c.map(v=>v*power),phase,speed,life,size]),warm=[1,.70,.38],white=[1,.94,.82],red=[1,.10,.04]
 for(const [p,a,b,n] of [[land.city,1,11,low?34:92],[land.right,0,7,low?14:36],[land.left,1,5,low?8:20],[land.behind,0,11,low?20:50]] as const)for(let i=0;i<n;i++){const [x,z]=shoreAt(p,a,b,(i+.35*luck(i,1))/n),l=hypot(x,z),q=1+(5+3*luck(i,2))/l;if(luck(i,n,4)<.08)continue;add([x*q,ground+6.4,z*q],[x*q,ground+6.4,z*q],luck(i,3)<.8?warm:white,.9+.7*luck(i,5),luck(i,6),0)}
 // The road along the shore: white ahead, red behind.
 for(const [i,j] of [[2,3],[3,4],[4,5],[5,6],[6,7]])for(let c=0;c<(low?2:5);c++)for(const way of [0,1]){const a=land.city[i],b=land.city[j],o=way?20:26,A=[a[0],ground+1.2,a[1]-o],B=[b[0],ground+1.2,b[1]-o];add(way?A:B,way?B:A,way?red:white,way?.7:1.1,luck(i,c,way),11+4*luck(c,i,7),0,.7)}
 // Necklace and cars of the bridge.
 const {l,deck,top}=span,P=(u:number,y:number,o:number)=>onBridge(k,u,y,o)
 for(let u=-276;u<l+240;u+=low?21:10.5){const v=P(u,sag(u)+.9,13);add(v,v,[.92,.97,1],1.15,luck(round(u),1),0,0,.85)}
 for(const u of [0,l])for(const o of [-9,9]){const v=P(u,top+1.4,o);add(v,v,red,3,luck(u,o),0,1)}
 for(let c=0;c<(low?8:26);c++)for(const way of [0,1]){const a=P(-338,deck+1.4,way?9:4),b=P(l+280,deck+1.4,way?9:4);add(way?a:b,way?b:a,way?red:white,way?.8:1.2,luck(c,way,3),13+5*luck(c,way),0,.75)}
}
export const dry=(x:number,z:number)=>Object.values(land).some(p=>inside(p,x,z))
