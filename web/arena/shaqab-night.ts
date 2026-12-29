// The night round Al Shaqab, as it stands behind the open ends of the roof: a dark belt of trees, the lamps of the avenues through it,
// tall masts with one lamp each, and to the north-west two chimneys with red lamps on them (0512, 0584, 0249).
import type {Body,P3} from './body'
import type {Stage} from './real/stage'
import {townLamps,type Lit} from './real/town-lamps'
import type {Glow} from './shaqab-roof'
import {height,placeOf} from '../estate'
import {lamps as burning,posts,traffic,type Fleet,type Road} from './real/passing'
import {paint} from './surfaces'

const {PI,sin,cos,hypot,floor}=Math
// The road behind the far end, as the map has it, and what drives there at nine in the evening. (On this side of the world on the right.)
const fleet:Fleet=[['SUV',46,[0xe9e9e6,0xe9e9e6,0x1d2023,0xb9a98c]],['Pickup',14,[0xe9e9e6,0xc9c5ba]],['Sedan',22,[0xe9e9e6,0x9ea3a6,0x1c1f23]],['minivan',6,[0xe6e6e2]],['Bus',4,[0xe6e6e2]],['Lorry',8,[0xe9e8e2]]]
const streets:readonly Road[]=[{way:[[-487,-418],[-334,-304],[-250,-256],[-195,-241],[-141,-235],[-61,-231],[49,-228],[172,-222],[267,-219],[435,-213],[570,-210],[626,-234]],lanes:[{off:1.6,n:8,speed:13.5},{off:-1.9,n:5,speed:15.5}]},
 {way:[[630,-242],[578,-216],[472,-216],[382,-219],[122,-230],[33,-233],[-61,-237],[-143,-240],[-214,-251],[-293,-284],[-344,-319],[-487,-424]],lanes:[{off:1.6,n:8,speed:13.8},{off:-1.9,n:4,speed:16}]}]
const amber:P3=[1,.58,.24],white:P3=[1,.90,.74],cool:P3=[.80,.90,1],red:P3=[1,.06,.03]
// The avenues, corner by corner, how far from one lamp to the next, how high, and on which side the second row stands.
const roads:readonly {at:readonly (readonly [number,number])[],every:number,up:number,dye:P3,twin?:number}[]=[
 {at:[[-640,236],[-210,214],[90,228],[420,262],[690,300]],every:33,up:11,dye:amber,twin:19},
 {at:[[-238,-660],[-252,-190],[-262,210],[-330,650]],every:35,up:10,dye:amber},
 {at:[[262,-640],[286,-230],[300,250],[372,660]],every:38,up:10,dye:white},
 {at:[[-560,420],[-120,392],[330,470]],every:44,up:9,dye:amber},
 {at:[[-480,-430],[80,-404],[520,-520]],every:46,up:9,dye:white}
]
// Tall masts: where, how high, how many lamps on each, and which way they look.
export const poles:readonly {x:number,z:number,h:number,n:number}[]=[
 {x:43,z:171,h:23,n:1},{x:4,z:187,h:22.4,n:1},{x:-34,z:178,h:22,n:1},{x:-66,z:163,h:20,n:1},{x:88,z:182,h:22.6,n:1},{x:-118,z:192,h:21,n:1},{x:22,z:141,h:15,n:2},{x:-8,z:152,h:15.4,n:1},
 {x:31,z:-168,h:16,n:4},{x:64,z:-151,h:18,n:4},{x:-39,z:-190,h:17,n:3},{x:91,z:-121,h:15,n:4},{x:9,z:-214,h:14,n:3},{x:-96,z:-176,h:18,n:2}]
export function night(s:Stage,b:Body,g:Glow){
 const {low}=s,l:Lit[]=[],lot=(i:number,k:number)=>{const v=sin(i*127.1+k*311.7)*43758.5453;return v-floor(v)}
 let id=0;for(const {at,every,up,dye,twin} of roads){let left=every*lot(++id,1);for(let i=1;i<at.length;i++){const [x0,z0]=at[i-1],[x1,z1]=at[i],L=hypot(x1-x0,z1-z0);let u=left;for(;u<L;u+=every*(.92+.16*lot(id,floor(u)))){id++;if(lot(id,2)<.07)continue;const x=x0+(x1-x0)*u/L,z=z0+(z1-z0)*u/L;l.push({at:[x+2*lot(id,3),up*(.96+.08*lot(id,4)),z],dye,size:.8+.3*lot(id,5)});if(twin&&lot(id,6)>.06)l.push({at:[x-(z1-z0)/L*twin,up,z+(x1-x0)/L*twin],dye,size:.75})}left=u-L}}
 // Doors, yards and windows of the houses, whichever way they stand.
 for(let i=0;i<(low?90:260);i++){id++;const a=2*PI*lot(id,1),d=130+540*lot(id,2)**.7,n=1+floor(3.2*lot(id,3)),y=2.2+6.5*lot(id,4)**2;for(let k=0;k<n;k++)l.push({at:[d*sin(a)+k*(2.6+3*lot(id,5))*cos(a),y,d*cos(a)-k*(2.6+3*lot(id,5))*sin(a)],dye:lot(id,7)<.55?amber:lot(id,8)<.7?white:cool,size:.32+.3*lot(id,6)})}
 // The chimneys: rings of red lamps one over the other, the highest of them beating.
 const stacks=[[-104,646,44],[-166,632,41],[-52,664,30]] as const;for(const [i,[x,z,h]] of stacks.entries()){
  for(let j=0;j<6;j++){const y=h*(.40+.6*j/6),q=h*.6/6,R=2.6-.7*j/6,n=low?5:9,c:P3=j%2?[.33,.085,.055]:[.085,.058,.066];for(let k=0;k<n;k++){const A=PI+PI*k/n,C=PI+PI*(k+1)/n,p=(a:number,v:number):P3=>[x+R*cos(a),v,z+R*sin(a)],t=(a:number,v:number):P3=>{const e=.45+.55*Math.abs(sin(a+.5));return [c[0]*e*v,c[1]*e*v,c[2]*e*v]};g.quad([p(A,y),p(C,y),p(C,y+q),p(A,y+q)],[t(A,.75),t(C,.75),t(C,1.2),t(A,1.2)])}}
  for(const v of [.99,.60])for(const e of [-1,1])l.push({at:[x+e*2.3,h*v,z-2.2],dye:red,size:1.3,beat:v>.9?2.3+.4*i:0})}
 // Two cranes over a building site, only their lamps, and one on the mast of the college.
 for(const [x,z,h,t] of [[372,418,62,1.9],[404,398,55,2.6],[-420,300,48,3.1],[210,-560,58,2.1]] as const)l.push({at:[x,h,z],dye:red,size:1.1,beat:t})
 const steel=paint('zinc',0x9ba0a3),head=paint('steel',0x3a3c40);for(const {x,z,h,n} of poles){b.bar(steel,[x,-1,z],[x,h,z],.30,.30,false);b.slab(head,x,h+.12,z,.5+n*.7,.16,.5)}
 const lamps=townLamps(s.sc,l,.85),beat=lamps.userData.tick as (seconds:number)=>void,ground=(x:number,z:number)=>{const p=placeOf('doha');return (p?height(p,x,z):0)+.10},go=traffic(s.sc,streets,{low,ground,lit:'night',fleet,seed:8})
 // Its lamps stand on both outer kerbs, and each has its pool on the asphalt.
 const shine=burning(s.sc,posts(s.sc,[{way:streets[0].way,every:34,off:6.4,high:11,arm:2.2,tint:amber},{way:streets[1].way,every:34,off:6.4,high:11,arm:2.2,tint:amber,from:9}],{low,ground}),1.5)
 return (seconds:number)=>{beat(seconds);go(seconds);shine(seconds)}
}
