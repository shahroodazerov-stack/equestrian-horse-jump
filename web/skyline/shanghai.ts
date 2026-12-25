// The river in Shanghai, invented. It runs behind the pavilion. Over there, right of it, stands what has
// grown in the bend in thirty years: the balls of the television mast, the one that turns, the one with
// a gate for the moon, and the thirty that nobody photographs and that make it a city. Over here on the
// left stand the stone houses of the old waterfront, which had the view first.
// Measures are metres, bearings are degrees to the right of straight ahead.
import {budded,boom,counting,moongate,pearls,peaked,sliced,twisted} from './bay'
import type {Plan} from './city'
import {carry,ferryboat,towed} from './harbour'
import {inside,Kit,luck,part,Site} from './kit'
import {banks,ground,polar,shoreAt,type XZ} from './shore'
import {flats,folded,glazed,granite,type Look} from './towers'

const {PI,hypot,round}=Math
// Everything further ahead than this is water, up to the far bank.
export const quay=-292
const arc=(a:number,b:number,n:number,d:number,wave=0):XZ[]=>Array.from({length:n+1},(_,i)=>polar(a+(b-a)*i/n,d+wave*Math.sin(i*1.7)))
export const land:Record<string,XZ[]>={
 bay:[polar(-68,900),polar(-54,740),polar(-40,650),polar(-26,630),polar(-10,628),polar(6,612),polar(18,592),polar(30,584),polar(42,592),polar(54,660),polar(66,840),...arc(68,-68,14,1330)],
 old:[[-640,quay+3],[-116,quay+3],[-116,quay+54],[-640,quay+54]],
 right:[[128,quay+3],[560,quay+3],[560,quay+50],[128,quay+50]],
 behind:[...arc(114,246,11,640,22),...arc(246,114,11,1330)]
}
const kinds={budded,boom,moongate,pearls,peaked,sliced,twisted,flats,folded,glazed,granite}
type Row=[kind:keyof typeof kinds,deg:number,d:number,W:number,D:number,H:number,yaw:number,more?:Partial<Look>]
const towers:Row[]=[
 // The ones on the postcards. They stand apart, each with lower company at its feet.
 ['pearls',25.6,668,60,60,326,-12],['moongate',33.4,850,56,48,316,-8,{away:0}],['twisted',38.6,905,66,66,404,-20,{lit:.42}],['budded',43.6,846,50,50,288,-26],
 ['sliced',29.6,760,40,36,196,-18,{glass:0x4a6a66}],['peaked',49.4,800,36,34,226,-40,{wall:0xa39480}],['peaked',52.6,820,36,34,208,-40,{wall:0xa39480}],['folded',46.9,955,44,42,238,-30,{glass:0x5a7884}],
 ['sliced',58.0,806,46,38,172,-44,{glass:0x54707c}],['granite',36.2,700,38,34,132,-30,{wall:0xa58c82}],['glazed',41.0,700,34,30,146,-24,{glass:0x3f5a66}],['glazed',22.6,800,34,32,168,-14,{glass:0x4f6d76}],['granite',61.0,905,40,36,150,-48,{wall:0x9c958c}],
 // Left of the pavilion the same bank goes on, with the offices of the port and a pair of hotels.
 ['peaked',-27.2,760,38,34,196,20,{wall:0x8f8a82}],['sliced',-34.6,800,42,36,210,30,{glass:0x4a6a66}],['folded',-23.6,900,42,40,228,20],['glazed',-41.4,790,36,32,164,34],['budded',-48.0,860,42,42,206,40],['granite',-30.6,716,38,32,118,26,{wall:0x9c8a80}],['glazed',-54.2,866,38,32,142,46]
]
// Its company: bearing, distance, width, depth, height, metres of air. In front low, behind high, and last a shape.
const rest:[number,number,number,number,number,number?][]=[
 [20.4,650,30,26,64],[21.4,700,30,26,92],[29.8,632,34,26,58],[32.4,664,28,26,96],[35.6,642,30,24,70],[38.9,640,32,26,82],[43.4,654,34,26,74],[46.4,700,30,28,118],[49.0,668,32,26,66],[52.4,690,30,28,104],[55.4,736,32,26,78],[62.0,800,34,28,98],[62.6,860,32,28,80],
 [19.8,830,32,28,142],[24.6,850,30,28,148,30],[27.6,870,32,30,176,30],[30.8,930,34,30,204,50],[35.6,960,34,30,186,50],[40.8,960,32,30,214,50],[44.8,790,28,26,150],[46.0,880,30,28,168,30],[50.8,930,34,30,186,50],[54.6,900,32,30,166,40],[58.4,945,34,30,178,50],[64.4,930,32,28,132,40],
 [21.6,1080,38,34,206,170],[25.6,1150,42,34,232,210],[29.4,1100,40,34,190,180],[33.0,1190,44,36,262,230],[36.6,1130,38,34,216,190],[39.8,1200,42,36,286,230],[43.0,1120,38,34,236,190],[46.6,1180,44,36,212,220],[50.2,1120,40,34,246,190],[53.4,1200,42,34,190,230],[57.0,1130,40,34,222,190],[60.8,1190,42,34,172,220],[65.0,1100,38,32,140,180],
 [-18.6,700,32,26,88],[-21.4,664,34,26,62],[-24.4,690,30,26,108],[-28.0,660,32,26,70],[-33.6,676,30,26,84],[-36.8,700,34,28,112],[-40.0,676,30,26,58],[-43.6,716,34,28,96],[-46.6,740,30,26,72],[-50.6,760,32,28,104],[-55.0,800,32,26,68],[-59.8,880,34,28,88],
 [-19.6,860,34,30,166,30],[-26.6,900,32,30,150,40],[-31.6,880,32,30,172,40],[-37.4,900,34,30,182,40],[-44.4,880,32,28,150,40],[-52.0,930,34,30,166,50],[-58.6,960,32,28,120,50],
 [-17.0,1120,40,34,218,190],[-21.8,1090,38,34,196,180],[-25.6,1180,42,36,240,220],[-29.6,1100,38,34,182,180],[-33.4,1190,42,34,226,220],[-39.4,1120,40,34,204,190],[-43.0,1190,40,34,176,220],[-47.0,1110,38,34,214,190],[-51.0,1190,42,34,162,220],[-56.0,1120,40,34,184,190],[-61.4,1180,40,34,130,220]
]
// The stone houses: metres along the bank, width, height, what stands on the roof, colour of the stone.
const houses:['old'|'right',number,number,number,0|1|2|3,number][]=[
 ['old',-134,30,24,0,0xa89a84],['old',-168,33,30,2,0xb3a78f],['old',-201,27,21,0,0x9a8f7e],['old',-236,38,31,1,0xada28c],['old',-271,26,26,0,0xa5876c],['old',-306,36,33,3,0x9f9686],['old',-341,29,23,0,0xb8ad97],['old',-375,34,28,0,0xa0917a],['old',-416,40,30,2,0xa79c88],['old',-456,31,22,0,0x966f58],['old',-494,37,29,0,0xb0a48e],['old',-534,34,25,0,0xa2957f],['old',-574,36,27,0,0xaa9e8a],
 ['right',228,30,22,0,0xa5987f],['right',266,36,28,0,0xb2a68e],['right',303,27,20,0,0x966f58],['right',342,39,29,3,0xa99d87],['right',382,30,24,0,0xa0917a],['right',424,38,27,0,0xb5a993],['right',462,29,22,2,0x9d927e],['right',500,34,26,0,0xa89a84]
]
// The next district behind the gate: bearing, distance, the height of its highest roof, how many.
const groups:[number,number,number,number][]=[[125,860,172,3],[137.5,810,148,3],[149,900,214,4],[163,820,176,3],[172.5,880,262,4],[186.5,840,138,2],[197,830,196,3],[208.5,900,246,4],[221,820,168,3],[234,880,204,4]]
export const plan:Plan=low=>{
 const k=new Kit(low);k.back=[45,275];const jobs:{far:number,go:()=>void}[]=[],put=(name:string,x:number,z:number,yaw:number,W:number,D:number,go:(s:Site)=>void)=>jobs.push({far:hypot(x,z),go(){const s=new Site(k,x,z,yaw*PI/180,name);s.foot([[-W/2,D/2],[W/2,D/2],[W/2,-D/2],[-W/2,-D/2]]);go(s)}})
 towers.forEach(([kind,deg,d,W,D,H,yaw,more],i)=>{const [x,z]=polar(deg,d);put(`${kind} ${deg}`,x,z,yaw,W,D,s=>kinds[kind](s,{W,D,H,seed:i*13+7,low,...more}))})
 rest.forEach(([deg,d,W,D,H,away],i)=>{if(low&&d>1050&&i%3===1)return;const [x,z]=polar(deg,d);put(`company ${deg}`,x,z,22-deg*.9+16*(luck(i,3)-.5),W,D,s=>boom(s,{W,D,H,seed:i*7+61,low:low||d>1050,away:away??0}))})
 houses.forEach(([,x,W,H,way,wall],i)=>{const z=quay+28+3*luck(i,4);put(`house ${x}`,x,z,180+(luck(i,5)-.5)*3,W,30,s=>counting(s,{W,D:30,H,seed:i*11+3,low,way,wall}))})
 // Behind the gate flats of the nineties, wall to wall, and over them the towers of the next district.
 for(let i=0,deg=116;deg<244;i++){const W=26+16*luck(i,21),d=690+36*luck(i,22),gap=luck(i,23)<.14?2.2:.10;deg+=(W/2+1)/d*57.3;const [x,z]=polar(deg,d),H=44+58*luck(i,24)**1.4;put(`back ${i}`,x,z,-deg+7*(luck(i,25)-.5),W,24,s=>boom(s,{W,D:24,H,seed:i*5+401,low}));deg+=(W/2+1)/d*57.3+gap}
 // Three or four to a group, the tall one never in the middle, then air down to the flats.
 groups.forEach(([mid,d,peak,n],g)=>{for(let j=0;j<n;j++){const near_=j%2===0,deg=mid+(j-(n-1)*.5)*2.35+.8*(luck(g,j,1)-.5),r=d+(near_?0:92)+26*luck(g,j,2),[x,z]=polar(deg,r),W=29+9*luck(g,j,3),H=peak*[1,.72,.86,.58,.66][(j*3+g)%5]*(.94+.12*luck(g,j,4));put(`back tower ${g}.${j}`,x,z,-deg+18*(luck(g,5)-.5)+(j%3===2?9:0),W,27,s=>j===(g*2+1)%n&&g%2===0?sliced(s,{W,D:27,H,seed:g*31+j,low}):boom(s,{W,D:27,H,seed:g*31+j*7+811,low}))}})
 for(let i=0,deg=117;deg<243;i++){const W=30+14*luck(i,31),d=1120+90*luck(i,32),[x,z]=polar(deg,d),H=(86+110*luck(i,34))*(.75+.45*Math.sin(deg*.23)*Math.sin(deg*.083+1));if(luck(i,36)>.18&&!(low&&i%3===1))put(`back far ${i}`,x,z,-deg+24*(luck(i,35)-.5),W,28,s=>boom(s,{W,D:28,H,seed:i*9+911,low:true,away:150}));deg+=(W+6)/d*57.3*(.98+1.1*luck(i,33)**2)}
 const stone=k.skin({form:4,wall:0x7f7a70,storey:3,bay:6,wide:3,tall:2,aged:1});banks(k,Object.values(land),stone)
 // Trees along both banks, planes over here and willows over there.
 for(let i=0,n=low?16:64;i<n;i++){const near=i%3===0,[x,z]=near?[(i%2?-128-500*luck(i,1):212+340*luck(i,1)),quay+8+3*luck(i,2)] as XZ:shoreAt(land.bay,1,10,(i+.6*luck(i,1))/n),h=6+7*luck(i,3),q=near?1:1+11/hypot(x,z),s=new Site(k,x*q,z*q,0);for(let j=0;j<(low?1:3);j++){const a=j*2.2+i,r=(2+1.4*luck(i,j))*(h/9),u=j?1.8*Math.cos(a):0,w=j?1.6*Math.sin(a):0,y=ground+h*(.55+.25*luck(i,j,5));s.round(u,w,[[r*.4,y-r*.8],[r,y],[r*.6,y+r*.8],[.05,y+r]],low?5:7,stone,[0x3a4a2c,0x46552f,0x4c5a36][(i+j)%3],part.leaf)}}
 // Barges with sand in a string, a tug that pushes, a boat with a band on it that goes round all evening.
 carry(k,[-520,0,-392],[440,0,-352],-360,.36,s=>towed(s,low));carry(k,[300,0,-452],[-480,0,-470],-430,.62,s=>towed(s,low));carry(k,[-300,0,-424],[350,0,-416],300,.28,s=>ferryboat(s,1.15,low,0xd9c9a0));carry(k,[-330,0,-520],[90,0,-540],-280,.8,s=>towed(s,true))
 jobs.sort((a,b)=>b.far-a.far).forEach(j=>j.go());shine(k,low);return k
}
// Lamps along the banks, on the boats of the police and in the cars of the ring road.
function shine(k:Kit,low:boolean){
 const add=(a:number[],b:number[],c:number[],power:number,phase:number,speed:number,life=0,size=1)=>k.lamps.push([...a,...b,...c.map(v=>v*power),phase,speed,life,size]),warm=[1,.74,.42],white=[1,.95,.85],red=[1,.10,.04]
 for(const [p,a,b,n] of [[land.bay,0,10,low?30:84],[land.old,0,1,low?12:40],[land.right,0,1,low?10:32],[land.behind,0,11,low?18:44]] as const)for(let i=0;i<n;i++){const [x,z]=shoreAt(p,a,b,(i+.3*luck(i,1))/n),l=hypot(x,z),q=p===land.bay||p===land.behind?1+5/l:1-3/l;if(luck(i,n,4)<.07)continue;add([x*q,ground+6.4,z*q],[x*q,ground+6.4,z*q],luck(i,3)<.8?warm:white,.9+.6*luck(i,5),luck(i,6),0)}
 for(let c=0;c<(low?8:26);c++)for(const way of [0,1]){const i=1+round(8*luck(c,way)),a=land.bay[i],b=land.bay[i+1],o=1+(way?24:18)/600,A=[a[0]*o,ground+1.3,a[1]*o],B=[b[0]*o,ground+1.3,b[1]*o];add(way?A:B,way?B:A,way?red:white,way?.7:1.1,luck(c,way,3),12+4*luck(c,7),0,.7)}
}
export const dry=(x:number,z:number)=>Object.values(land).some(p=>inside(p,x,z))
