// The stands of Baji Koen as they stood in the summer of 2021: two of hired steel along the sides, three tiers each
// with a walk between them, a low one before the main office and the rows under the roof of the riding hall. Measured
// from photos and an aerial picture of June 2021, see arenas/real/tokyo/venue.md of the project.
import {type P3,along} from './body'
import {span as length,type Cloth} from './tokyo-boards'
import {strolls} from './real/passing'
import {Tiers,alu,black,every,galv,night,type Cut,type Tier} from './real/tiers'
import {paint} from './surfaces'

const {abs,sin,cos,min,round,floor}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// Dark navy, now and then a shell from another batch, and a paler blue in the last row of a tier.
export const navy=(seed:number)=>(x:number,row:number)=>{const a=hash(round(x*2)+seed,row);return a<.012?0x46423a:a<.05?0x36578c:[0x38476f,0x3d4e78,0x435680][floor(a*61)%3]}
const grey=()=>paint('sheet',0x8a8f95)
// A strip of cloth from x0 to x1, one length after the other.
export function strip(t:Tiers,cloth:Cloth,kind:'low'|'band'|'rose'|'walk',x0:number,x1:number,y0:number,y1:number,z:number,from=0,start=x0,scale=1){
 const span=length*scale
 for(let x=x0,i=from+floor((x0-start)/span+1e-6);x<x1-.05;i++){const o=start+(i-from)*span,e=min(x1,o+span),f=cloth[kind](i),part:[number,number]=[(x-o)/span,(e-o)/span],q=([[x,y0,z],[e,y0,z],[e,y1,z],[x,y1,z]] as P3[]).map(p=>t.world(p)) as [P3,P3,P3,P3]
  cloth.print.quad(...q,f,part);x=e}
}
const face=(t:Tiers,cloth:Cloth,x0:number,x1:number,y0:number,y1:number,z:number,f:number[],part?:[number,number])=>cloth.print.quad(...([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]] as P3[]).map(p=>t.world(p)) as [P3,P3,P3,P3],f,part)
export type Side={
 // Ends of the stand, the steps of each tier, the tiers.
 x0:number,x1:number,edges:[readonly number[],readonly number[],readonly number[]],tiers:[Tier,Tier,Tier]
 // Blocks of the middle tier with a way out in them, by their left edge.
 outs:readonly number[]
 // The middle block of the camera, and the press between two points in the upper tier.
 camera?:readonly [number,number],press?:readonly [number,number]
 // Steps up to the lowest tier, and purple boxes for cameras along the boards.
 front:readonly number[],boxes:readonly number[]
 // Where the name in white stands, and with which length of cloth it begins there.
 type:readonly [number,number]
 // Up to where the boards stand further out, with open scaffolding over them, and sheets that close the two ends.
 bare?:number,closed:[boolean,boolean]
 // Height of the slats along the walk on top.
 fence:number
}
const boards=-7,walk=5.2,pine=0xe2d6c6
// Flights in front of the cloth are old hire steel, grey against it in every photograph.
const dull={get skin(){return paint('steel',0x7f868a)},get tread(){return paint('steel',0x5f6569)}}
export function side(t:Tiers,cloth:Cloth,o:Side,seed:number){
 const {b,low}=t,[A,B,C]=o.tiers,seat=navy(seed),back=(k:Tier)=>k.z-k.rows*k.tread,last=(k:Tier)=>k.y+(k.rows-1)*k.rise,g1=B.z+.3,g2=C.z+.3,mid=last(B)+.45,rear=back(C),top=last(C)
 // ---- boards at the foot, their frame, and the shade behind them
 const foot=o.bare??o.x0;strip(t,cloth,'low',foot,o.x1,.2,A.y+.05,boards,o.type[1],o.type[0]-length/2);if(o.bare!==undefined)strip(t,cloth,'low',o.x0,foot,0,2.05,boards,o.type[1],o.type[0]-length/2)
 b.quad(night(),[o.x0,0,boards-.35],[o.x1,0,boards-.35],[o.x1,A.y-.05,boards-.35],[o.x0,A.y-.05,boards-.35]);b.bar(alu(),[foot,A.y+.07,boards-.03],[o.x1,A.y+.07,boards-.03],.07,.05)
 if(o.bare!==undefined){t.scaffold([o.x0,boards-.2],[foot,boards-.2],()=>A.y+.02,{bay:2,lift:2.2});for(const y of [2.12,2.44])b.bar(galv(),[o.x0,y,boards-.1],[foot,y,boards-.1],.05,.05)}
 // ---- lowest tier
 const full=(x:number,row:number)=>{const s=abs(x-(o.x0+o.x1)/2)/(o.x1-o.x0)*2;return .5-.22*s-.012*row+(hash(floor(x/6),seed)-.5)*.3}
 t.rows({edges:o.edges[0],aisle:1,gap:.5,tier:A,colour:seat,full:(x,j)=>full(x,j)+.12,ends:true,steps:pine,nose:0x85796d})
 const gate=(list:readonly number[],y:number,z:number,h:number,skip:(x0:number,x1:number)=>boolean=()=>false)=>{for(let i=1;i<list.length;i++){const p=list[i-1]+(i>1?.5:0),q=list[i]-(i<list.length-1?.5:0);if(q-p>.4&&!skip(p,q))t.guard([p,y,z],[q,y,z],h)}}
 // Steps in front of the boards lead up to every second stair. Where there are none the rail runs through.
 const up=(x:number)=>o.front.some(f=>abs(f-x)<.6)
 for(let i=1;i<o.edges[0].length;i++){const l=o.edges[0],p=l[i-1]+(up(l[i-1])?.5:0),q=l[i]-(up(l[i])?.5:0);t.guard([p,A.y,A.z+.1],[q,A.y,A.z+.1],1.05)}
 for(const x of o.front)t.stair([x-3.9,0,boards+.62],[x-.35,A.y,boards+.62],.95,dull)
 for(const x of o.boxes){
  // A camera on a small deck, wrapped in the same cloth, under a rain cover.
  const z=boards+.95,h=2.75;for(const [p,q] of [[[x-.65,0,z+.6],[x+.65,0,z+.6]],[[x+.65,0,z+.6],[x+.65,0,z-.6]],[[x-.65,0,z-.6],[x-.65,0,z+.6]]] as [P3,P3][])cloth.print.quad(t.world(p),t.world(q),t.world([q[0],h,q[2]]),t.world([p[0],h,p[2]]),cloth.low(round(x)+2),[.02,.13])
  b.slab(black(),x,h+.02,z,1.3,.04,1.2,'b');b.slab(black(),x,h+.42,z-.1,.42,.36,.62);b.slab(black(),x,h+.4,z+.36,.2,.2,.32);b.pipe(black(),[[x,h,z-.1],[x,h+.28,z-.1]],.05,low?4:6);b.slab(paint('canvas',0x2a2c33),x,h+.64,z-.16,.62,.08,.74);t.person(x+.05,h-.62,z-.62,false,0)
 }
 // ---- the walk behind it, with places for wheelchairs along its edge
 const w0=back(A),w1=g1+.06;b.quad(night(),[o.x0,last(A),w0],[o.x1,last(A),w0],[o.x1,walk,w0],[o.x0,walk,w0]);b.quad(paint('timber',0x625c57),[o.x0,walk,w0],[o.x1,walk,w0],[o.x1,walk,w1-3],[o.x0,walk,w1-3],[1,0,0])
 const l=o.edges[0];for(let i=1;i<l.length;i++){t.guard([l[i-1]+.5,walk,w0-.04],[l[i]-.5,walk,w0-.04],.95,{skin:black(),every:1.25,bars:.1});b.slab(black(),(l[i-1]+l[i])/2,walk+.12,w0-.02,l[i]-l[i-1]-1,.24,.04,'b')}
 for(let i=1;i<l.length;i++)for(let k=0;k<2;k++){const x=l[i-1]+1.2+3.4*hash(i,k+seed);if(hash(k,i+seed)<.62)t.person(x,walk,w0-.42-.12*hash(i,k),false,(hash(i+k)-.5)*.6)}
 // Behind those at the rail and along the walk on top people come and go with their paper cups.
 const pass=(y:number,z:number)=>({way:[o.x0+1.5,o.x1-1.5].map(x=>{const p=t.world([x,y,z]);return [p[0],p[2]] as const}),y})
 strolls(t.stage.sc,[{...pass(walk,w0-1.3),n:7,wide:.3},{...pass(top,rear-1.5),n:5,wide:1.2}],{low,seed:seed*37})
 // ---- first wall with its ways out
 const isOut=(x:number)=>o.outs.some(q=>x>q+.4&&x<q+5.6),door=2.4
 let x=o.x0;for(const q of [...o.outs,Infinity]){const e=min(o.x1,q+.5);strip(t,cloth,'band',x,e,walk,B.y+.2,g1,round(x)+seed);b.slab(alu(),(x+e)/2,B.y+.22,g1-.03,e-x,.05,.07,'b');x=q+.5+door}
 const cutB:Cut[]=o.outs.map(q=>({x0:q+.5,x1:q+5.5,from:0,to:7}));if(o.camera)cutB.push({x0:o.camera[0]+.5,x1:o.camera[1]-.5,from:B.rows-3,to:B.rows-1,deck:true})
 t.rows({edges:o.edges[1],aisle:1,gap:.5,tier:B,cuts:cutB,colour:seat,full,ends:true,steps:pine,nose:0x85796d})
 gate(o.edges[1],B.y,B.z+.1,1.05,(p,q)=>isOut((p+q)/2))
 for(const q of o.outs)out(t,cloth,q+.5,q+5.5,door,B,g1,round(q))
 steps(t,cloth,o.edges[1],walk,B.y,g1+.5,o.outs)
 // ---- upper walk, second wall, upper tier
 const v0=back(B),v1=g2;b.quad(paint('timber',0x625c57),[o.x0,mid,v0],[o.x1,mid,v0],[o.x1,mid,v1-.4],[o.x0,mid,v1-.4],[1,0,0]);b.quad(night(),[o.x0,last(B),v0],[o.x1,last(B),v0],[o.x1,mid,v0],[o.x0,mid,v0])
 strip(t,cloth,'band',o.x0,o.press?.[0]??o.x1,mid,C.y+.2,g2,seed+3);if(o.press){strip(t,cloth,'rose',o.press[0],o.press[1],mid,C.y+.2,g2,seed);strip(t,cloth,'band',o.press[1],o.x1,mid,C.y+.2,g2,seed+1)}
 b.slab(alu(),(o.x0+o.x1)/2,C.y+.22,g2-.03,o.x1-o.x0,.05,.07,'b')
 const cutC:Cut[]=o.press?[{x0:o.press[0]+.1,x1:o.press[1]-.1,from:0,to:C.rows-1,deck:true}]:[]
 t.rows({edges:o.edges[2],aisle:1,gap:.5,tier:C,cuts:cutC,colour:seat,full:(x,j)=>full(x,j)-.1,ends:true,steps:pine,nose:0x85796d})
 gate(o.edges[2],C.y,C.z+.1,1.05);steps(t,cloth,o.edges[2],mid,C.y,g2+.42,[])
 if(o.camera)balcony(t,cloth,o.camera[0]+.5,o.camera[1]-.5,B)
 if(o.press)desks(t,cloth,o.press,C)
 // ---- the walk on top with its fence of slats
 const r1=rear-3.3;b.quad(paint('timber',0x625c57),[o.x0,top,rear],[o.x1,top,rear],[o.x1,top,r1],[o.x0,top,r1],[1,0,0]);slats(t,[o.x0,top,r1],[o.x1,top,r1],o.fence)
 t.scaffold([o.x0,r1],[o.x1,r1],()=>top-.1,{bay:3,lift:2.2});t.scaffold([o.x0,rear+1],[o.x1,rear+1],()=>top-1,{bay:3,lift:2.2})
 // ---- the two ends
 for(const s of [0,1] as const)end(t,s?o.x1:o.x0,s?1:-1,o.tiers,{walk,mid,top,g1,g2,r1,fence:o.fence,closed:o.closed[s]})
 return {top,rear,r1,mid}
}
// Flights that run along the wall, one to every stair of the tier above. All of them climb the same way.
function steps(t:Tiers,cloth:Cloth,edges:readonly number[],y0:number,y1:number,z:number,outs:readonly number[]){
 const run=(y1-y0)*1.55;for(let i=1;i<edges.length-1;i++){const x=edges[i];if(outs.some(q=>x-run-.4<q+5.6&&x-.4>q+2.7))continue;t.stair([x-.4-run,y0,z],[x-.4,y1,z],.8,dull);if(!t.low)face(t,cloth,x-run-1.05,x-run-.6,y0+1.05,y0+1.5,z-.36,cloth.tag(100+i+(y0>8?200:100)));t.b.quad(alu(),[x-.42,y1,z+.42],[x+.5,y1,z+.42],[x+.5,y1,z-.6],[x-.42,y1,z-.6],[1,0,0]);t.guard([x-.4,y1,z+.42],[x+.5,y1,z+.42],1.05,{every:.9})}
}
// A way out: a hole under the seats, less than half of it a door, and a board of cloth over it.
function out(t:Tiers,cloth:Cloth,x0:number,x1:number,door:number,B:Tier,g:number,seed:number){
 const {b}=t,f=walk+.02,head=8.72,z1=B.z-8*B.tread,y1=B.y+8*B.rise,line=(z:number)=>B.y+(B.z-z)/B.tread*B.rise,d=x0+door,wall=paint('render',0x474e57),deep=paint('render',0x23262c)
 // Floor, back wall with the light of the stair behind, and the cheeks that carry the rows beside it.
 b.quad(paint('timber',0x625c57),[x0,f,g],[x1,f,g],[x1,f,z1],[x0,f,z1],[1,0,0]);b.quad(deep,[x0,f,z1+.05],[x1,f,z1+.05],[x1,y1,z1+.05],[x0,y1,z1+.05])
 for(const [x,s] of [[x0,1],[x1,-1]] as const){const q=[[x,f,g],[x,f,z1],[x,line(z1)+.1,z1],[x,B.y+.15,g]] as P3[];s>0?b.quad(wall,q[0],q[1],q[2],q[3],[0,0,1]):b.quad(wall,q[1],q[0],q[3],q[2],[0,0,1]);b.pipe(galv(),[[x,B.y+.15,g],[x,B.y+1.1,g],[x,line(z1)+1,z1]],.024,t.low?3:5);if(!t.low)for(let k=1;k<6;k++){const z=g+(z1-g)*k/6;b.pipe(galv(),[[x,line(z),z],[x,line(z)+.96,z]],.018,4)}}
 // The rest is closed by the boards that go on, with a rail on them and grey sheet behind.
 b.quad(wall,[d,f,g-.6],[x1,f,g-.6],[x1,head,g-.6],[d,head,g-.6]);b.quad(wall,[d,f,g-.6],[d,head,g-.6],[d,head,z1],[d,f,z1],[0,1,1]);t.guard([d,B.y+.1,g-.05],[x1,B.y+.1,g-.05],1.05,{every:1.2})
 const z=B.z-2.6;b.slab(paint('steel',0x3d4148),(x0+x1)/2,head-.12,(z+z1)/2,x1-x0,.24,z-z1,'');b.slab(paint('steel',0x55595f),(x0+x1)/2,(head+B.y+8*B.rise)/2,z-.14,x1-x0,B.y+8*B.rise-head,.12,'')
 face(t,cloth,x0+.35,x1-.3,head-.02,B.y+8*B.rise+.32,z,cloth.lintel(seed))
 // The green sign of the way out and a lamp.
 b.slab(paint('fibre',0xe8f4ea),x0+door/2,head-.42,z+.02,.5,.24,.05);b.slab(paint('fibre',0x1f8a4c),x0+door/2-.1,head-.42,z+.05,.22,.18,.01)
 b.quad(paint('timber',0x625c57),[x0,y1,z],[x1,y1,z],[x1,y1,z1],[x0,y1,z1],[1,0,0]);b.pipe(galv(),[[x0,y1+.95,z-.1],[x1,y1+.95,z-.1]],.024,t.low?3:5);for(const x of [x0+.3,(x0+x1)/2,x1-.3])b.pipe(galv(),[[x,y1,z-.1],[x,y1+.95,z-.1]],.022,t.low?3:5)
 if(hash(seed)<.7)t.person(x0+door*.6,f,g-1.6,false,.3)
}
// The balcony of the main camera, let into the last rows of the middle tier.
function balcony(t:Tiers,cloth:Cloth,x0:number,x1:number,B:Tier){
 const {b}=t,y=B.y+(B.rows-1)*B.rise,z=B.z-(B.rows-3)*B.tread+.1;b.slab(paint('timber',0x625c57),(x0+x1)/2,y-.06,z-1.25,x1-x0,.12,2.5);face(t,cloth,x0,x1,y-1,y+.02,z,cloth.band(5),[.1,.5]);t.guard([x0,y,z],[x1,y,z],1.1,{every:1});for(const x of [x0,x1])t.guard([x,y,z],[x,y,z-2.4],1.1,{every:1.2})
 for(const [x,s] of [[x0+1.3,1],[x1-1.5,.9]]){b.pipe(black(),[[x,y,z-1],[x,y+1.2*s,z-1]],.05,6);b.slab(black(),x,y+1.45*s,z-1.05,.36,.34,.7);b.slab(black(),x,y+1.45*s,z-.6,.2,.22,.4);t.person(x+.1,y,z-1.75,false)}
}
// The seats of the press: long desks behind a front of cloth, a lamp and a screen here and there, office chairs.
function desks(t:Tiers,cloth:Cloth,[p,q]:readonly [number,number],C:Tier){
 const {b,low}=t,top=()=>paint('fibre',0xe9eaec)
 for(let j=1;j<C.rows-1;j+=2){const y=C.y+j*C.rise,z=C.z-j*C.tread;b.quad(paint('timber',0x5a5450),[p,y,z],[q,y,z],[q,y,z-1.6],[p,y,z-1.6],[1,0,0])
  for(let x=p+.55;x<q-3;x+=6){const e=min(q-.55,x+5),n=round((e-x)/1.25)
   face(t,cloth,x,e,y,y+1.02,z-.02,cloth.rose(round(x)+j),[.4*hash(x,j),.4*hash(x,j)+.4]);b.slab(top(),(x+e)/2,y+.76,z-.36,e-x,.04,.64);b.slab(paint('render',0x8a3a78),(x+e)/2,y+1.03,z-.05,e-x,.03,.1)
   for(const k of [x,e])b.slab(paint('render',0x9c4a88),k,y+.5,z-.36,.03,1,.68)
   for(let i=0;i<n;i++){const u=x+(i+.5)*1.25,h=hash(u,j);if(!low){b.slab(black(),u,y+.46,z-.98,.44,.06,.44);b.slab(black(),u,y+.76,z-1.18,.42,.44,.05);b.pipe(black(),[[u,y,z-.98],[u,y+.44,z-.98]],.025,4)}
    if(h<.4){b.slab(black(),u,y+.96,z-.34,.52,.32,.03);b.slab(black(),u,y+.8,z-.34,.16,.06,.12)}
    if(h>.45)t.person(u,y,z-.98,true)}}}
}
// Flat uprights of steel close together: the fence on every raised walk of the park.
export function slats(t:Tiers,p:P3,q:P3,h:number){
 const {b,low}=t,l=Math.hypot(q[0]-p[0],q[2]-p[2]),n=round(l/(low?.45:.15)),d=[(q[0]-p[0])/l,(q[2]-p[2])/l],w=low?.15:.05,m=paint('steel',0x7f868c);for(const y of [.12,h-.06])b.bar(m,[p[0],p[1]+y,p[2]],[q[0],q[1]+y,q[2]],.05,.05)
 for(let i=0;i<=n;i++){const o=along(p,q,i/n),u=[o[0]-d[0]*w,o[2]-d[1]*w],v=[o[0]+d[0]*w,o[2]+d[1]*w];b.leaf(m,[u[0],o[1]+.06,u[1]],[v[0],o[1]+.06,v[1]],[v[0],o[1]+h,v[1]],[u[0],o[1]+h,u[1]],[0,1,0])}
 for(let i=0;i<=l/3;i++){const o=along(p,q,min(1,i*3/l));b.bar(m,[o[0],o[1],o[2]],[o[0],o[1]+h,o[2]],.07,.07)}
}
// The end of a stand: strings under the outer stair, a rail that climbs with it, sheets or open scaffolding below.
function end(t:Tiers,x:number,s:number,[A,B,C]:readonly Tier[],o:{walk:number,mid:number,top:number,g1:number,g2:number,r1:number,closed:boolean,fence:number}){
 const {b,low}=t,m=paint('steel',0x9ba1a6),out=x+s*.06
 for(const k of [A,B,C]){
  const e=k.rows,p:P3=[out,k.y,k.z],q:P3=[out,k.y+e*k.rise,k.z-e*k.tread];b.bar(m,[p[0],p[1]-.24,p[2]+.1],[q[0],q[1]-.24,q[2]],.06,.34)
  t.guard([out,k.y+.02,k.z],[out,k.y+(e-1)*k.rise,k.z-(e-1)*k.tread],1.12,{every:1.7,bars:low?1:.13})
  // Teeth between the string and the treads.
  if(!low)for(let j=0;j<e;j++){const Y=k.y+j*k.rise,Z=k.z-j*k.tread;b.tri(m,[out+s*.031,Y-k.rise,Z],[out+s*.031,Y,Z],[out+s*.031,Y,Z-k.tread]);b.tri(m,[out+s*.031,Y-k.rise,Z],[out+s*.031,Y,Z-k.tread],[out+s*.031,Y,Z])}
 }
 const zA=A.z-A.rows*A.tread,zB=B.z-B.rows*B.tread,zC=C.z-C.rows*C.tread
 t.guard([out,o.walk,zA],[out,o.walk,o.g1],1.1);t.guard([out,o.mid,zB],[out,o.mid,o.g2],1.1);slats(t,[out,o.top,zC],[out,o.top,o.r1],o.fence)
 const line=[[A.z,A.y-.2],[zA,A.y+(A.rows-1)*A.rise-.2],[zA,o.walk-.1],[o.g1,o.walk-.1],[B.z,B.y-.2],[zB,B.y+(B.rows-1)*B.rise-.2],[zB,o.mid-.1],[o.g2,o.mid-.1],[C.z,C.y-.2],[zC,o.top-.2],[o.r1,o.top-.1]]
 const h=(z:number)=>{for(let i=1;i<line.length;i++)if(z<=line[i-1][0]+1e-6&&z>=line[i][0]-1e-6){const [a,c]=[line[i-1],line[i]],d=a[0]-c[0];return d<.01?c[1]:a[1]+(c[1]-a[1])*(a[0]-z)/d}return 0}
 if(o.closed)for(let i=1;i<line.length;i++){const [z0,y0]=line[i-1],[z1,y1]=line[i];if(z0-z1<.02)continue;const q:[P3,P3,P3,P3]=[[x,0,z0],[x,0,z1],[x,y1,z1],[x,y0,z0]];s>0?b.quad(grey(),...q,[0,0,1]):b.quad(grey(),q[1],q[0],q[3],q[2],[0,0,1])}
 else{
  t.scaffold([x-s*.3,A.z],[x-s*.3,o.r1],u=>h(A.z+(o.r1-A.z)*u)-.1,{bay:2.1,lift:2})
  if(!low)t.scaffold([x-s*2.8,A.z],[x-s*2.8,o.r1],u=>h(A.z+(o.r1-A.z)*u)-.1,{bay:2.1,lift:2})
  // A few metres in it is dark.
  for(let i=1;i<line.length;i++){const [z0,y0]=line[i-1],[z1,y1]=line[i];if(z0-z1<.02)continue;const X=x-s*4.4,q:[P3,P3,P3,P3]=[[X,0,z0],[X,0,z1],[X,y1,z1],[X,y0,z0]];s>0?b.quad(night(),...q):b.quad(night(),q[1],q[0],q[3],q[2])}
 }

}
// The screen on two columns with its gangway, lamps and lightning rods. Gives its middle for the picture.
export function screenFrame(t:Tiers,x0:number,x1:number,z:number,y0:number,y1:number){
 const {b,low}=t,m=paint('steel',0x23262b),pale=paint('steel',0x8d9499),c=(x0+x1)/2,w=x1-x0
 b.slab(m,c,(y0+y1)/2,z-.45,w+.3,y1-y0+.3,.8,'');for(const x of [c-w*.31,c+w*.31]){b.turn(pale,x,z-1.6,[[.42,0],[.42,y0+.4],[.36,y1-.6]],low?8:16);for(const y of [y0+.6,y0+2.6])b.turn(pale,x,z-1.6,[[.42,y-.12],[.52,y-.1],[.52,y+.1],[.42,y+.12]],low?8:16);for(const y of [y0+1,(y0+y1)/2,y1-1])b.bar(pale,[x,y,z-1.6],[x,y,z-.8],.2,.24)}
 // Gangways behind the picture, one to every row of its cabinets.
 for(const y of [y0-.1,y0+2.3,y0+4.7]){b.slab(pale,c,y,z-1.35,w,.06,.9);if(!low){b.pipe(pale,[[x0,y+1,z-1.8],[x1,y+1,z-1.8]],.02,4);for(let x=x0;x<=x1;x+=1.6)b.pipe(pale,[[x,y,z-1.8],[x,y+1,z-1.8]],.016,3)}}
 for(let i=0;i<4;i++)for(const s of [-1,1]){const x=c+s*(w*.2+i*.9);b.pipe(m,[[x,y1+.15,z-.5],[x,y1+.62,z-.1]],.03,4);b.slab(m,x,y1+.68,z+.02,.3,.2,.26)}
 for(const x of [c-w*.4,c+w*.4])b.pipe(pale,[[x,y1,z-1.2],[x,y1+9.4,z-1.2]],.03,low?3:5,.012)
}
// Poles behind the last row and the flags of the teams, most of them asleep.
const teams=['JPN','SWE','USA','BEL','NED','GER','GBR','FRA','SUI','IRL','BRA','ESP','ITA','CAN','MEX','AUS','NZL','DEN','NOR','POR','AUT','POL','UAE','FIN','CHN','QAT','GRE']
export function poles(t:Tiers,list:readonly number[],z:number,y0:number,y1:number,from:number,flies:(i:number)=>boolean=()=>true){
 const {b,low}=t,white=paint('steel',0xe4e6e6)
 list.forEach((x,i)=>{
  b.pipe(white,[[x,y0,z],[x,y1,z]],.05,low?3:6,.028);b.slab(paint('zinc',0xc9b27a),x,y1+.05,z,.09,.1,.09)
  // Only those beside the screen carry one, the outer poles stay bare (0032 and 1063).
  if(!flies(i))return
  // The wind of the bay comes in the evening, and only the upper half of a flag lifts in it.
  // On the evening of 1259 it is stronger: all stand out towards the short side, each as far as the next pole.
  const team=teams[(i+from)%teams.length],p=t.world([x+.05,y1-.12,z]),k=hash(i,from);t.stage.flown.push(t.stage.evening?{at:p,w:2.08,h:1.4,team,dir:-1.70+.16*(k-.5),force:.94+.1*k}:{at:p,w:1.5,h:1,team,dir:-2.2+.3*(k-.5),force:.34+.22*k})
 })
}
export const sides={
 east:{fence:1.25,x0:-43,x1:59,edges:[every(-43,6,17),[-43,-40,-34,-28,-22,-16,-10,-4,-1,5,11,14,20,26,32,38,44,50,56,59],[-43,...every(-40,6,16),59]],tiers:[{z:-7.25,y:2.5,rows:6,tread:.8,rise:.42},{z:-14.9,y:7.2,rows:11,tread:.8,rise:.425},{z:-24.9,y:13.6,rows:10,tread:.8,rise:.41}],outs:[-34,-10,14,38],camera:[5,11],front:[-37,-25,-13,-1,11,23,35,47],boxes:[-33.6,-11.7,9.2,29.4,50.6],type:[-7.1,2],closed:[false,false]},
 west:{fence:1.9,x0:-49,x1:44,edges:[every(-49,5.8125,16),[-49,-44,-38,-32,-26,-20,-14,-11,-5,1,4,10,16,22,28,34,39,44],[-49,-44,-38,-32,-26,-20,-14,-8,-2,4,10,16,22,28,34,39,44]],tiers:[{z:-7.25,y:2.5,rows:6,tread:.8,rise:.42},{z:-14.9,y:7.2,rows:12,tread:.8,rise:.425},{z:-25.7,y:14,rows:13,tread:.8,rise:.41}],outs:[-44,-20,4,28],camera:[-5,1],press:[-26,10],front:[-14.125,-2.5,9.125,20.75,32.375],boxes:[-9,14.6,37],bare:-25.75,type:[-6.5,0],closed:[true,false]}
} satisfies Record<string,Side>

