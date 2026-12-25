// What moves on the river and above it, and what stands at its edge: ferries, a tug with its
// barge, sails, a helicopter, and the cranes of a yard. Whatever moves is one part of the big
// mesh with a number, and the shader carries it along its way (carried, in facade.ts).
import {luck,part,Site,type Kit} from './kit'

const {sin,cos,atan2,abs,round,max,PI}=Math
type XZ=[number,number]
const sea=-1.1
// Builds something at the start of its way, with u along it. seconds: there and back. Below nothing: one way only.
export function carry(k:Kit,from:[number,number,number],to:[number,number,number],seconds:number,phase:number,make:(s:Site)=>void){
 const d=[to[0]-from[0],to[1]-from[1],to[2]-from[2]];k.own=k.movers.push([...from,phase,...d,seconds]);make(new Site(k,from[0],from[2],atan2(-d[2],d[0]),'boat'));k.own=0
}
const rim=(L:number,W:number,e:number,n:number,bow:number,stern:number)=>Array.from({length:2*n},(_,i):XZ=>{const t=i<n?-1+2*i/n:1-2*(i-n)/n,q=t>0?bow:stern,w=W*(1-abs(t)**q)*e;return [t*L*e,i<n?w:-w]})
// Double-ended, as they have been since the bridge was new: a hull of dark green, decks of cream one over
// the other with a gallery round each, a house for the captain at both ends and one tall funnel.
export function ferryboat(s:Site,q:number,low:boolean,hue=0xe8dfc4){
 const {k}=s,L=30*q,W=7.4*q,cream=hue,red=0x8f3d2b,hull=k.skin({form:4,wall:0x1f4038,storey:2,bay:8,wide:2,tall:1.5,aged:.9}),D=q>1.2?4:3,n=low?8:14
 const f=k.skin({form:2,wall:cream,trim:0xcfc5a8,glass:0x1b262e,shine:.12,storey:3,bay:2.1,wide:1.5,tall:1.3,sill:.95,reveal:.12,use:1,lit:.95,warm:3.1,power:1.3,blinds:.05,aged:.5})
 const c=rim(L,W,1.012,n,5,5);s.tube(rim(L,W,.94,n,5,5),rim(L,W,1,n,5,5),sea-.5,sea+3.9,hull);s.tube(c,c,sea+3.9,sea+4.3,hull,part.plain,cream);for(const v of [1.1,2.5])s.tube(rim(L,W,1.006,n,5,5),rim(L,W,1.006,n,5,5),sea+v,sea+v+.28,hull,part.plain,v<2?0x6b3a28:0x9a8a52)
 for(let j=0;j<D;j++){
  const [u,w]=[[.88,.94],[.82,.90],[.74,.84],[.52,.66]][D===3&&j===2?3:j],y=3*(j+1);s.box(-L*u,L*u,-W*w,W*w,y,y+3,f);s.lump(-L*u-1.4,L*u+1.4,-W*w-1.1,W*w+1.1,y+2.98,y+3.16,hull,j===D-1?red:0xd9cfb4)
  // The gallery: posts, a rail, and the dark under the deck above.
  if(j<D-1&&!low){for(let i=0,m=round(2*L*u/3.1);i<=m;i++)s.lump(-L*u+i*(2*L*u-.2)/m,-L*u+i*(2*L*u-.2)/m+.18,W*w+.8,W*w+.98,y+3.1,y+6,hull,cream);for(const v of [3.7,4.2])s.strut([-L*u-1.2,y+v,W*w+.95],[L*u+1.2,y+v,W*w+.95],.045,hull,cream)}
 }
 const y=3*(D+1);for(const e of [-1,1]){const u=e*L*.40;s.lump(u-2.3,u+2.3,-2.8,2.8,y,y+3,hull,cream);s.lump(u-2.36,u+2.36,-2.86,2.86,y+1.2,y+2.3,hull,0x141b20);s.lump(u-2.8,u+2.8,-3.3,3.3,y+3,y+3.25,hull,red);s.strut([u,y+3,0],[u,y+8,0],.1,hull,cream);s.lamp(u,y+8.2,0,0xfff0d0,1.5);s.lamp(e*L*.97,4.4,0,e>0?0x46ff8a:0xff3a22,1.4,0,.8);for(let i=0;i<3;i++)s.lump(e*L*.2+(i-1)*3.4-1.3,e*L*.2+(i-1)*3.4+1.3,W*.4,W*.4+1.1,y+.3,y+1.3,hull,i%2?0xc8622e:0xd8d4c8)}
 // The funnel leans back from nobody, it has two fronts. A band of black where the soot is.
 const m=low?7:12;s.round(0,0,[[1.7*q,y],[1.55*q,y+6.4]],m,hull,0xc98d2f);s.round(0,0,[[1.6*q,y+5],[1.56*q,y+7.4],[1.2*q,y+7.4]],m,hull,0x17171a);s.lump(-L*.12,-L*.12+2.2,-1.5,1.5,y,y+2.2,hull,0xb9b29c);s.lump(L*.10,L*.10+1.8,-1.2,1.2,y,y+1.7,hull,0x9aa0a0)
 // A flag on a staff, and people on the upper deck.
 s.strut([L*.80,y-3,0],[L*.80,y+2.4,0],.08,hull,cream);s.k.wall([s.at(L*.80,y+.9,0),s.at(L*.80-2.6,y+.5,.3),s.at(L*.80-2.6,y+1.9,.3),s.at(L*.80,y+2.3,0)],hull,part.plain,0x9c2f34);s.k.wall([s.at(L*.80,y+1.6,.02),s.at(L*.80-1.1,y+1.45,.16),s.at(L*.80-1.1,y+2.1,.16),s.at(L*.80,y+2.3,.02)],hull,part.plain,0x24365c)
 if(!low)for(let i=0;i<34;i++){const u=(luck(i,5)*2-1)*L*.7,w=W*.62+luck(i,6)*W*.12;s.lump(u-.22,u+.22,w,w+.3,y-2.9,y-1.3,hull,[0x2b3140,0x8a2f2a,0xd8d2c2,0x3c5a72,0x54483c][i%5])}
 for(let i=0;i<(low?4:9);i++)s.lamp(-L*.8+i*L*.2,5.6+3*(i%3),W*.98,0xffd9a0,.6,0,.7)
}
// A tug behind a barge of gravel: rust, tyres, one tall mast.
export function towed(s:Site,low:boolean){
 const {k}=s,H=k.skin({form:4,wall:0x5a2c20,storey:3,bay:9,wide:2,tall:2,aged:1}),n=low?6:10,rust=0x6e3a28,red=0x7d2a20,cream=0xd9cda9
 s.box(8,62,-7.5,7.5,sea-.6,sea+3.2,H);s.lump(7.8,62.2,-7.7,7.7,sea+2.7,sea+3.3,H,rust);for(let i=0;i<4;i++){const u=16+i*12.6,h=3.2+2.1*luck(i,2);s.round(u,0,[[7.6,sea+3.2],[4.2,sea+3.2+h*.62],[.4,sea+3.2+h]],low?6:9,H,[0x9a8c76,0x8d7f6a,0xa79a84,0x857a68][i])}
 s.tube(rim(11,4,.93,n,3,6),rim(11,4,1,n,3,6),sea-.5,sea+2.4,H,part.plain,0x1d2022);s.tube(rim(11,4,1.02,n,3,6),rim(11,4,1.02,n,3,6),sea+1.9,sea+2.6,H,part.plain,0x111213)
 s.lump(-6,5,-2.6,2.6,sea+2.4,sea+5,H,cream);s.lump(0,4.6,-2.1,2.1,sea+5,sea+7.8,H,cream);s.lump(-.1,4.7,-2.2,2.2,sea+6,sea+7.2,H,0x141a1e);s.lump(-.5,5.1,-2.6,2.6,sea+7.8,sea+8.05,H,red);s.round(-3.4,0,[[.95,sea+5],[.9,sea+9]],low?6:9,H,red);s.round(-3.4,0,[[.94,sea+8.2],[.92,sea+9.3]],low?6:9,H,0x141414);s.strut([1.5,sea+8,0],[1.5,sea+14,0],.12,H,cream);s.strut([.4,sea+12,0],[2.6,sea+12,0],.07,H,cream);s.lamp(1.5,sea+14.2,0,0xfff0d0,1.4);s.lamp(1.5,sea+12.8,0,0xfff0d0,1.2);s.lamp(60,sea+4.6,0,0x46ff8a,1,0,.7)
}
export function sloop(s:Site,h:number,c:number){
 const {k}=s,H=k.skin({form:4,wall:0xd9d4c8,storey:2,bay:5,wide:2,tall:1,aged:.4}),q=h/14,P=(u:number,y:number,w:number)=>s.at(u*q,y*q,w*q);s.tube(rim(5.4*q,1.5*q,.9,6,1.6,6),rim(5.4*q,1.5*q,1,6,1.6,6),sea-.3,sea+1.3*q,H,part.plain,c);s.strut([.8*q,sea,0],[.8*q,h,0],.09,H,0xcfc7b4)
 // Two sails, both full of the same wind: the belly is one fold.
 for(const [a,b,d,e] of [[[.7,1.6,0],[-4.6,1.8,1.5],[-1.6,6.4,1.1],[.75,13.6,0]],[[5,1.2,0],[1,1.7,1.4],[2.0,6,1.0],[.9,11.6,0]]] as [number,number,number][][]){k.wall([P(...a),P(...b),P(...d)],H,part.plain,0xf0ece0);k.wall([P(...a),P(...d),P(...e)],H,part.plain,0xe4dfd0)}
}
export function helicopter(s:Site,y:number){
 const {k}=s,H=k.skin({form:4,wall:0x1c2430,storey:2,bay:3,wide:2,tall:1,aged:0}),b=[[.3,-4.2],[1.1,-3.2],[1.25,-1.2],[1.0,1.4],[.38,3.2],[.30,8.6]];for(let i=1;i<b.length;i++){const [r0,u0]=b[i-1],[r1,u1]=b[i],ring=(r:number,u:number)=>Array.from({length:6},(_,j)=>s.at(-u,y+r*1.1*sin(j*PI/3),r*cos(j*PI/3)));const A=ring(r0,u0),B=ring(r1,u1);for(let j=0;j<6;j++){const q=(j+1)%6;k.wall([A[j],A[q],B[q],B[j]],H,part.plain,i<3?0x2a3646:0x8c2a26)}}
 for(let i=0;i<2;i++){const a=.5+i*PI/2,c=6.2*cos(a),d=6.2*sin(a);k.wall([s.at(-c,y+2,-d),s.at(c,y+2,d),s.at(c,y+2.16,d),s.at(-c,y+2.16,-d)],H,part.plain,0x15181c)}s.lump(-9,-8.2,-.1,.1,y,y+2.4,H,0x2a3646);s.lump(-2,2.6,-1.3,-1.1,y-1.8,y-1.65,H,0x15181c);s.lump(-2,2.6,1.1,1.3,y-1.8,y-1.65,H,0x15181c)
 s.lamp(0,y-1.2,0,0xffffff,3,2,1.1);s.lamp(-8.6,y+2.6,0,0xff2a14,2.4,1);s.lamp(3.6,y-.6,0,0xfff4e0,1.6,0,1)
}
// The cranes that empty a container ship: a gate on four legs, a girder at forty metres, a tower
// with stays over it. up: the arm is folded away, as it is when no ship lies there.
export function boxcrane(s:Site,u:number,c:number,up:number,low:boolean){
 const {k}=s,H=k.skin({form:4,wall:c,storey:8,bay:8,wide:2,tall:2,aged:.7}),g=1.4,q=(a:number,y:number,w:number):[number,number,number]=>[u+a,y,w],d=c,y=43
 for(const w of [0,-22]){for(const e of [-8.5,8.5]){s.lump(u+e-.9,u+e+.9,w-.9,w+.9,g+2,y,H,d);s.lump(u+e-3,u+e+3,w-1.2,w+1.2,g,g+2.2,H,0x33383a)}s.lump(u-8.5,u+8.5,w-.7,w+.7,g+11,g+13,H,d);s.lump(u-8.5,u+8.5,w-.7,w+.7,y-2,y,H,d);s.strut(q(-8.5,g+13,w),q(0,y-2,w),.5,H,d);s.strut(q(8.5,g+13,w),q(0,y-2,w),.5,H,d)}
 // The girder runs over the ship towards the water, w is out to sea.
 for(const e of [-2.6,2.6])s.lump(u+e-.55,u+e+.55,-38,6,y,y+2.8,H,d);s.lump(u-4,u+4,-36,-24,y+2.8,y+8,H,0xd4d4cc);s.lump(u-3.4,u+3.4,-14,-9,y-3,y-.2,H,0xc9622b)
 for(const e of [-3.4,3.4]){s.strut(q(e,y,0),q(e*.4,y+25,-3),.6,H,d);s.strut(q(e,y,-22),q(e*.4,y+25,-3),.4,H,d)}s.lump(u-2,u+2,-4,-2,y+24,y+26,H,d);s.strut(q(0,y+25,-3),q(0,y+2.8,-36),.18,H,d)
 const a=up*PI/180,X=(l:number,o=0):[number,number,number]=>[u+o,y+1.4+l*sin(a),6+l*cos(a)];for(const e of [-2.6,2.6]){const A=X(0,e),B=X(44,e),n:[number,number,number]=[0,2.4*cos(a),-2.4*sin(a)],t=(v:number[],f:number):[number,number,number]=>[v[0],v[1]+n[1]*f,v[2]+n[2]*f];k.wall([s.at(...A),s.at(...B),s.at(...t(B,1)),s.at(...t(A,1))],H,part.plain,d);k.wall([s.at(...B),s.at(...A),s.at(...t(A,1)),s.at(...t(B,1))],H,part.plain,d);if(!low)for(let i=0;i<7;i++){const p=X(i*6.3,-2.6),r=X(i*6.3,2.6);s.strut(p,r,.25,H,d)}}
 for(const l of [20,42])s.strut(q(0,y+25,-3),X(l),.16,H,d);s.lamp(u,y+27,-3,0xff2a14,3.4,1);const e=X(44);s.lamp(e[0],e[1]+1,e[2],0xff2a14,3,1);for(let i=0;i<4;i++)s.lamp(u-6+i*4,y-1,-20+i*7,0xffe6bf,1.5,0,1.1)
}
// Two hundred metres of steel and what is stacked on it. No two rows are equally high.
export function boxship(s:Site,L:number,low:boolean){
 const {k}=s,n=low?8:14,hull=k.skin({form:4,wall:0x20303f,storey:6,bay:14,wide:2,tall:2,aged:1}),W=15,h=k.skin({form:0,wall:0xe6e2d6,trim:0xb9b4a6,storey:3,bay:3,wide:1.2,tall:1,sill:1.1,use:1,lit:.5,warm:3.4,aged:.7});s.tube(rim(L,W,.95,n,4,9),rim(L,W,1,n,4,9),sea-1,12,hull);s.tube(rim(L,W,.951,n,4,9),rim(L,W,.955,n,4,9),sea-1,sea+1.6,hull,part.plain,0x7a2a20);s.tube(rim(L,W,1.003,n,4,9),rim(L,W,1.003,n,4,9),11.4,12.2,hull,part.plain,0xb9b4a6)
 const hues=[0x8a3626,0x2f5d74,0xb8b3a4,0x9a5a24,0x3f5a40,0x54607a,0x7a2a30,0xa88a3a,0x6a6e70];for(let i=0;i<(low?9:16);i++){const step=2*L*.80/(low?9:16),u=-L*.86+i*step+(i>(low?1:3)?9:0);if(u+step>L*.86)break;for(let j=0;j<(low?3:5);j++){const o=3+round(3.6*luck(i,j,1)+(i>2&&i<11?1:0)),w=W*(.86-.4*j)-2,g=(low?.42:.36)*W/2;for(let y=0;y<o;y++)s.lump(u,u+step-.8,w-g,w+g,12.2+2.65*y,12.2+2.65*(y+1)-.12,hull,hues[(i*5+j*3+y*7+round(luck(i,j,y)*4))%9])}}
 const a=-L*.86+(low?2:4)*(2*L*.80/(low?9:16));s.box(a+.5,a+8,-W*.86,W*.86,12,33,h);s.lump(a,a+8.6,-W-1,W+1,30,33.4,hull,0xe6e2d6);s.lump(a+8.4,a+8.7,-W*.9,W*.9,31,32.4,hull,0x141a1e);s.lump(a-6,a-1,-3.5,3.5,12,38,hull,0xb0552a);s.lump(a-6.1,a-.9,-3.6,3.6,35,38.6,hull,0x17191b);s.strut([a+4,33,0],[a+4,44,0],.3,hull,0xe6e2d6);s.lamp(a+4,44.4,0,0xfff0d8,1.8);for(let i=0;i<5;i++)s.lamp(-L*.8+i*L*.4,14,W,0xffe0b0,1.2)
}
