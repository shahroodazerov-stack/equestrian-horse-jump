// Masonry for the great fences: round towers laid stone by stone, what grows on them, and the
// timber sledge on which they are pulled into the ring.
import {M,type Craft,type Mat,type P3} from './fences-craft'
import {cos,max,min,PI,sin,type Job} from './fences-parts'
const oak=M('wood',0x8f7d62,{rough:.9,wear:.8}),dark=M('soil',0x14120f,{rough:1,wear:0})
const lichen=[0xc3c2ae,0xaeb39a,0x968a63,0xd0cdbb].map(c=>M('plaster',c,{rough:1,wear:.2}))
export const dice=(a:number,b:number,c=0)=>{const v=sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return v-Math.floor(v)}
// A stone in a round wall: its face swells a little and its edges have gone.
export function ashlar(k:Craft,m:Mat,r:(y:number)=>number,a0:number,a1:number,y0:number,y1:number,out:number){
 const n=k.low?1:3,at=(u:number,v:number):P3=>{const e=k.low?0:max(0,Math.abs(u-.5)*2-.55)/.45,g=k.low?0:max(0,Math.abs(v-.5)*2-.5)/.5,y=y0+(y1-y0)*v,q=r(y)+out-.0105*(e*e+g*g),a=a0+(a1-a0)*u;return [q*sin(a),y,q*cos(a)]};k.skin(m,n,k.low?1:3,at,{t:0,back:false,scale:[(a1-a0)*r(y0),y1-y0]})
}
// Spots of lichen: they grow in rounds and run into each other.
export function spots(k:Craft,at:(i:number)=>{p:P3,n:P3},n:number,size:number){if(k.low)return;for(let i=0;i<n;i++){const {p,n:[a,b,c]}=at(i),l=Math.hypot(a,c)||1,s:P3=[c/l,0,-a/l],u:P3=[-a*b/l,l,-c*b/l],r=size*(.35+dice(i,3)),pos:number[]=[],nor:number[]=[],idx:number[]=[],m=9;for(let j=0;j<m;j++){const g=2*PI*j/m,q=r*(.6+.55*dice(i,j,5));for(let e=0;e<3;e++)pos.push(p[e]+[a,b,c][e]*.0025+s[e]*q*cos(g)+u[e]*q*sin(g));nor.push(a,b,c)}for(let j=1;j<m-1;j++)idx.push(0,j,j+1);k.raw(lichen[(dice(i,9)*9|0)%7>4?2:(i%2?0:i%3?1:3)],pos,nor,idx)}}
export const tuft=(j:Job,x:number,z:number,s:number,n=5)=>j.l.dome('grass' as never,[x,s*.3,z],[s*.55,s*.42,s*.5],j.k.low?3:n,s*1.1,{from:-.3})
// The pallet on which it came: nobody has carried a tower in here by hand.
export const sledge=({k}:Job,a:number,b:number,d:number)=>{for(const z of [-d*.72,d*.72])k.box(oak,(a+b)/2,.035,z,b-a,.07,.09,{b:.006});for(let i=0;i<(k.low?3:6);i++)k.box(oak,a+.05+(b-a-.10)*i/(k.low?2:5),.082,0,.085,.022,d*2,{b:.003,ry:.02*(dice(i,1)-.5)})}

// An opening in a round wall: way round, foot, head and width.
export type Hole=readonly [a:number,y0:number,y1:number,w:number]
export type Wall={r:(y:number)=>number,y0:number,top:number,tones:Mat[],lime:Mat,holes:Hole[],size?:number,seed?:number,foot?:number}
// Every course has its own height, as the stones came from the quarry. Drawn about its own middle.
export function round_(k:Craft,{r,y0,top,tones,lime,holes,size=1,seed=0,foot=.020}:Wall){
 k.turn(lime,Array.from({length:k.low?3:7},(_,i)=>{const y=y0+(top-y0)*i/(k.low?2:6);return [r(y)-.012,y] as [number,number]}),0,0,0,{n:22})
 let y=y0,c=0;while(y<top-.02){const h=min(top-y,((k.low?.20:.066)+(k.low?.05:.068)*dice(c,1,seed))*size),n=k.low?7:max(9,Math.round(2*PI*r(y)/((.135+.10*dice(c,2,seed))*size))),a0=dice(c,3,seed)*6,R=(q:number)=>r(q)+(c<1?foot:c<2?foot*.5:0);let a=a0
  for(let i=0;i<n;i++){const last=i===n-1,b=last?a0+2*PI:a+2*PI/n*(.62+.76*dice(c,i,4+seed)),mid=((a+b)/2+4*PI)%(2*PI),yy=y+h/2
   if(!holes.some(([m,u,v,w])=>yy>u&&yy<v&&Math.abs(((mid-m+3*PI)%(2*PI))-PI)<w/r(yy)*.72))ashlar(k,tones[(dice(c,i,6+seed)*tones.length)|0],R,a+.007,b-.007,y+.002,y+h-.002,.004+.014*(dice(c,i,7+seed)-.3))
   a=b;if(a>=a0+2*PI-.01)break}
  y+=h;c++}
 for(const [a,u,v,w] of holes)k.in(0,0,0,()=>{const q=r((u+v)/2);k.box(dark,0,(u+v)/2,q-.035,w,v-u,.05,{b:0});for(const e of [-1,1])k.box(tones[1],e*(w/2+.020),(u+v)/2,q-.004,.045,v-u,.055,{b:.010,rz:e*.05});k.box(tones[2],.004,v+.018,q-.002,w+.12,.050,.060,{b:.012,rz:.02});k.box(tones[0],0,u-.010,q+.004,w+.10,.036,.066,{b:.012})},{ry:a})
}
