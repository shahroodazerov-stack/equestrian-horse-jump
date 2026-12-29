// What lies between the ring of Baji Koen and its houses: the white rail on its kerb, lanes of asphalt, the brown track for the
// vets, two low stands, the raised walks with their cloth, tents of shade for the grooms.
import {pieces} from './real/pieces'
import {group} from '../mesh'
import {flag} from '../flags'
import {craftMaterial,Craft} from './fences-craft'
import {tractor,water} from './machines'
import {lamp} from '../bulbs'
import {Body,along,type P3} from './body'
import {span,type Cloth} from './tokyo-boards'
import {navy,slats,strip} from './tokyo-stands'
import {Tiers,alu,black,every,galv,night} from './real/tiers'
import {paving} from './real/paving'
import type {Stage} from './real/stage'
import {under} from './tokyo-under'
import {paint,settle} from './surfaces'

const {PI,cos,sin,hypot,floor,round,min,max}=Math
type P2=readonly [number,number]
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// How high the deck of the guests before the riding hall lies, and the bridge that leads to it.
const DECK=5.75
const white=()=>paint('steel',0xf0f0ec),tar=(low:boolean)=>paving({kind:'asphalt',tone:0x5e5751,strewn:0xb5aa98,cover:.13,lane:3.1,sound:true,low}),slab=()=>paint('precast',0xa9a69c),kerb=()=>paint('concrete',0xa5a199),brown=()=>paint('render',0x6d5442),steel=()=>paint('steel',0x3a3d42)
export const ring={x:41.5,north:-42.2,south:60}
// Two rails of white timber on square posts, a metre and a quarter high, on a low kerb. gap: from and to along the line where a gate stands.
function rail(b:Body,p:P2,q:P2,low:boolean,out:P2,gaps:readonly P2[]=[]){
 const l=hypot(q[0]-p[0],q[1]-p[1]),d:P2=[(q[0]-p[0])/l,(q[1]-p[1])/l],at=(s:number,y:number,o=0):P3=>[p[0]+d[0]*s+out[0]*o,y,p[1]+d[1]*s+out[1]*o]
 const post=(s:number)=>{b.bar(white(),at(s,.1),at(s,1.3),.115,.115);b.bar(white(),at(s,1.3),at(s,1.33),.14,.14)}
 let from=0;for(const [g,h] of [...gaps,[l,l] as P2]){
  const m=max(1,round((g-from)/2.98));for(let i=0;i<=m;i++)post(from+(g-from)*i/m)
  for(let i=0;i<m;i++){const a=from+(g-from)*i/m,c=from+(g-from)*(i+1)/m,sag=low?0:.012*(hash(a,p[0])-.5);for(const [y,t] of [[1.17,.145],[.62,.125]])b.bar(white(),at(a,y+sag),at(c,y-sag),.045,t,false)}
  from=h}
 // The kerb in lengths of two metres, and the sand that lies against it.
 const k=round(l/(low?8:2));for(let i=0;i<k;i++){const a=l*i/k,c=l*(i+1)/k,t=.9+.16*hash(i,p[0]+q[1]);if(!low)b.hue=[t,t,t*.98];const A=at(a+.006,.085,.03),C=at(c-.006,.085,.03);b.bar(kerb(),A,C,.2,.17)}b.hue=undefined
}
// A leaf of a gate: a frame of white tube with a brace.
function leaf(b:Body,p:P2,q:P2){const A=(t:number,y:number):P3=>[p[0]+(q[0]-p[0])*t,y,p[1]+(q[1]-p[1])*t];for(const y of [.22,.68,1.2])b.pipe(white(),[A(0,y),A(1,y)],.028,6);for(const t of [0,.5,1])b.pipe(white(),[A(t,.18),A(t,1.24)],.03,6);b.pipe(white(),[A(0,.22),A(1,1.2)],.02,5)}
const sheet=(b:Body,m:ReturnType<typeof paint>,x0:number,z0:number,x1:number,z1:number,y=.03)=>b.quad(m,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[1,0,0])
// Cloth along any line at any height, printed on both faces.
export function drape(cloth:Cloth,kind:'low'|'band'|'walk',p:P2,q:P2,y0:number,y1:number,from=0){
 const l=hypot(q[0]-p[0],q[1]-p[1]),at=(s:number,y:number):P3=>[p[0]+(q[0]-p[0])*s/l,y,p[1]+(q[1]-p[1])*s/l]
 for(let s=0,i=from;s<l-.05;s+=span,i++){const e=min(l,s+span),f=cloth[kind](i),w:[number,number]=[0,(e-s)/span];cloth.print.quad(at(s,y0),at(e,y0),at(e,y1),at(s,y1),f,w);cloth.print.quad(at(e,y0),at(s,y0),at(s,y1),at(e,y1),cloth[kind](i+2),[0,w[1]])}
}
// A walk at the height of a storey: planks on beams, columns, tubes of light under it. near is the edge towards the ring.
function raised(s:Stage,b:Body,lights:ReturnType<typeof group>,cloth:Cloth,poly:readonly P2[],edges:readonly number[],i0:number,y=5.2){
 const n=poly.length,low=s.low
 // The planks run out from the corner that points inwards, or they would lie over the notch as well.
 const turn=(i:number)=>{const [a,c,d]=[poly[(i+n-1)%n],poly[i],poly[(i+1)%n]];return (c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0])},all=poly.reduce((a,c,i)=>{const d=poly[(i+1)%n];return a+c[0]*d[1]-d[0]*c[1]},0),notch=max(0,poly.findIndex((_,i)=>turn(i)*all<0))
 for(let i=1;i<n-1;i++){const v=(k:number,h=y):P3=>[poly[(k+notch)%n][0],h,poly[(k+notch)%n][1]];b.tri(paint('timber',0x857768),v(0),v(i),v(i+1),[1,0,0]);b.tri(steel(),v(0,y-.5),v(i+1,y-.5),v(i,y-.5))}
 for(let i=0;i<n;i++){const p=poly[i],q=poly[(i+1)%n],l=hypot(q[0]-p[0],q[1]-p[1]);b.bar(steel(),[p[0],y-.26,p[1]],[q[0],y-.26,q[1]],.16,.5)
  if(edges.includes(i)){drape(cloth,'walk',p,q,y+.02,y+1.24,i0+i);b.pipe(galv(),[[p[0],y+1.28,p[1]],[q[0],y+1.28,q[1]]],.025,low?3:5)
   for(let k=0;k<=l/3;k++){const o=along([p[0],0,p[1]],[q[0],0,q[1]],min(1,k*3/l));b.pipe(galv(),[[o[0],y,o[2]],[o[0],y+1.28,o[2]]],.025,low?3:5)}
   const m=max(1,round(l/5));for(let k=0;k<=m;k++){const o=along([p[0],0,p[1]],[q[0],0,q[1]],k/m),c=poly.reduce((a,v)=>[a[0]+v[0]/n,a[1]+v[1]/n],[0,0]),t=.7/max(1,hypot(c[0]-o[0],c[1]-o[2])),X=o[0]+(c[0]-o[0])*t,Z=o[2]+(c[1]-o[2])*t;b.bar(steel(),[X,0,Z],[X,y-.4,Z],.24,.24);b.bar(steel(),[X,y-1.3,Z],[o[0]+(X-o[0])*.2+(q[0]-p[0])/l*1.2,y-.5,o[2]+(q[1]-p[1])/l*1.2],.1,.1)
    if(k%2&&!low)lamp(lights,X+.16,2.7,Z,.06,1.2,.06)}}}
}
export function lanes(s:Stage,cloth:Cloth){
 const b=new Body(),{low}=s,{x,north:n,south:g}=ring,lights=group(s.root)
 rail(b,[-x,g],[-x,n],low,[-1,0]);rail(b,[-x,n],[x,n],low,[0,-1]);rail(b,[x,n],[x,g],low,[1,0],[[7.3-n,11.8-n]]);rail(b,[x,g],[-x,g],low,[0,1],[[x+27.2,x+32.8]])
 leaf(b,[x+.05,7.35],[x+.05,9.5]);leaf(b,[x+.05,11.75],[x+.05,9.6])
 // The gate of the riders stands open, its two leaves folded back into the lane.
 leaf(b,[-27.25,g+.08],[-26.2,g+2.7]);leaf(b,[-32.75,g+.08],[-35.2,g+1.35])
 // Lanes: asphalt along the sides, a walk of slabs, a drain, and the brown track along the hall.
 const way=new Body(),road=tar(low);sheet(way,road,-57,-62,-x-.12,80);sheet(way,road,x+.12,-62,62,80);sheet(way,road,-x-.12,-62,x+.12,n-.12);sheet(way,road,-x-.12,g+1.9,x+.12,66);way.into(group(s.sc))
 if(low)sheet(b,slab(),-x-.12,g+.12,x+.12,g+1.9,.04);else for(let i=0;i<46;i++){const X=-x+i*1.804,t=.9+.2*hash(i,4);b.hue=[t,t,t*.98];sheet(b,slab(),X,g+.12,X+1.79,g+1.35,.045);b.hue=undefined}
 sheet(b,paint('precast',0xd6d3c8),-25,g+1.37,x,g+1.72,.045);sheet(b,brown(),-24.5,g+2.5,37.5,g+7.1,.05)
 for(const e of [-1,1])for(let i=0;i<9;i++)b.slab(paint('steel',0x6d7174),e*(x+1.1),.035,-36+i*11.5,.4,.02,.9,'b')
 // Low white boards of the track on blocks, as round a dressage ring.
 const track:P2[]=[[-24,g+2.6],[33,g+2.6],[38,g+4.2],[38,g+7]];for(let i=1;i<track.length;i++){const [p,q]=[track[i-1],track[i]],l=hypot(q[0]-p[0],q[1]-p[1]),m=max(1,round(l/5.4));for(let k=0;k<=m;k++){const u=p[0]+(q[0]-p[0])*k/m,v=p[1]+(q[1]-p[1])*k/m;b.turn(white(),u,v,[[.27,.03],[.17,.4],[0,.4]],4);if(k<m){const U=p[0]+(q[0]-p[0])*(k+1)/m,V=p[1]+(q[1]-p[1])*(k+1)/m;b.bar(white(),[u,.27,v],[U,.27,V],.035,.2,false)}}}
 // ---- the raised walks at the corners and before the two houses
 const far=n-10.05,up=(poly:readonly P2[],edges:readonly number[],i:number,y?:number)=>raised(s,b,lights,cloth,poly,edges,i,y)
 up([[-38,far],[-38,-59.4],[44,-59.4],[44,far]],[3],0)
 up([[44,far],[44,-59.8],[62,-57],[62,-43.2],[54.6,-43.2],[54.6,-49.6]],[1,2,5],3)
 up([[-38,far],[-53.8,-49.6],[-53.8,-44.3],[-64,-44.3],[-88,-58],[-60,-73],[-38,-60]],[0,1,3],1)
 // The bridge from the east stand to the deck of the guests, where the sight lines of photographs 1063 and 1289 put it, cloth on both sides.
 up([[55,59.4],[59.6,59.4],[56,79.5],[38.4,82.9],[38.4,75.4],[43,75.05],[50.5,74.6]],[1,5,6],2,DECK)
 // Joists stick out under its planks, one beside the other.
 if(!low)for(const [p,q] of [[[50.5,74.6],[55,59.4]],[[43,75.1],[50.5,74.6]]] as const){const l=hypot(q[0]-p[0],q[1]-p[1]),n=round(l/.72),u=(q[0]-p[0])/l,v=(q[1]-p[1])/l;for(let i=0;i<=n;i++){const X=p[0]+u*l*i/n,Z=p[1]+v*l*i/n;b.bar(galv(),[X+v*.16,DECK-.14,Z-u*.16],[X-v*.5,DECK-.14,Z+u*.5],.07,.12);b.bar(galv(),[X+v*.14,DECK-.62,Z-u*.14],[X+v*.14,DECK-.1,Z-u*.14],.05,.06)}}
 // The deck of the guests between the last row and the glass of the riding hall: brown boards, a dark fence of thin bars, garden chairs.
 {const x0=-37.4,x1=38.4,z0=75.35,z1=83.5,plank=paint('timber',0x7d5b40);for(let i=0,n=low?1:27;i<n;i++){const Z=z0+(z1-z0)*i/n,E=z0+(z1-z0)*(i+1)/n,k=.86+.26*hash(i,4);b.hue=[k,k,k];b.quad(plank,[x0,DECK,E],[x1,DECK,E],[x1,DECK,Z],[x0,DECK,Z],[1,0,0])}b.hue=undefined
  under(s,DECK);b.bar(steel(),[x0,DECK-.25,z0],[x1,DECK-.25,z0],.12,.5);b.bar(steel(),[x1,DECK-.25,z0],[x1,DECK-.25,z1],.12,.5);b.bar(steel(),[x0,DECK-.25,z1],[x0,DECK-.25,z0],.12,.5)
  const ink=paint('steel',0x1d1f22),fence=(p:P2,q:P2)=>{const l=hypot(q[0]-p[0],q[1]-p[1]),at=(d:number,h:number):P3=>[p[0]+(q[0]-p[0])*d/l,DECK+h,p[1]+(q[1]-p[1])*d/l];for(const h of [.12,1.12])b.bar(ink,at(0,h),at(l,h),.045,.045);const n=round(l/(low?1.2:.16));for(let i=0;i<=n;i++)b.bar(ink,at(l*i/n,.12),at(l*i/n,1.12),i%10?.014:.05,i%10?.014:.05,false)}
  fence([38.3,75.42],[43,75.12]);fence([33.4,75.42],[38.3,75.42]);fence([x0,z1],[x0,z0])
  // White folding chairs and blue ones, as they were left.
  if(!low)for(let i=0;i<26;i++){const x=33-2.55*i+1.1*(hash(i,1)-.5),z=77.2+1.9*hash(i,2),a=2.6+1.1*hash(i,3),c=cos(a),n=sin(a),m=paint('fibre',hash(i,6)<.45?0x2458b5:0xe9eae6),at=(u:number,h:number,v:number):P3=>[x+u*c+v*n,DECK+h,z-u*n+v*c];if(hash(i,7)<.2)continue
   b.leaf(m,at(-.21,.45,-.2),at(.21,.45,-.2),at(.21,.44,.2),at(-.21,.44,.2));b.leaf(m,at(-.21,.52,.2),at(.21,.52,.2),at(.2,.84,.3),at(-.2,.84,.3));for(const u of [-.2,.2]){b.bar(galv(),at(u,0,-.22),at(u,.84,.3),.02,.02,false);b.bar(galv(),at(u,0,.26),at(u,.45,-.18),.02,.02,false)}}}
 // ---- white parasols before the west stand, tables, whoever waits there for a horse
 if(!s.evening)for(let i=0;i<8;i++){const X=-45.9-.5*hash(i,3),Z=28+i*2.75+.3*hash(i,5),c=paint('canvas',0xf3f1ea);b.pipe(alu(),[[X,0,Z],[X,2.7,Z]],.025,low?3:6);for(let k=0;k<4;k++){const a=PI/4+k*PI/2,e=a+PI/2,r=1.7;b.tri(c,[X+r*cos(a),2.32,Z-r*sin(a)],[X+r*cos(e),2.32,Z-r*sin(e)],[X,2.78,Z]);b.tri(paint('canvas',0xb9b6ae),[X+r*cos(e),2.32,Z-r*sin(e)],[X+r*cos(a),2.32,Z-r*sin(a)],[X,2.74,Z]);if(!low){const A:P3=[X+r*cos(a),2.32,Z-r*sin(a)],E:P3=[X+r*cos(e),2.32,Z-r*sin(e)];b.quad(c,[A[0],2.16,A[2]],[E[0],2.16,E[2]],E,A)}}
  b.slab(paint('fibre',0xe5e5e0),X,.74,Z,.75,.035,.75);b.pipe(alu(),[[X-.05,0,Z+.05],[X-.05,.74,Z+.05]],.03,4)
  for(const e of [-1,1])if(hash(i,e)<.7){b.slab(paint('fibre',0xdedfdc),X+.1*e,.44,Z+e*.72,.42,.04,.42);b.slab(paint('fibre',0xdedfdc),X+.1*e,.68,Z+e*.92,.42,.42,.03);if(!low)for(const [u,v] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])b.pipe(alu(),[[X+.1*e+u,0,Z+e*.72+v],[X+.1*e+u*.8,.44,Z+e*.72+v*.8]],.012,3)}}
 // The purple pen beside the gate, where the grooms stand.
 for(const [p,q] of [[[-41.3,63.4],[-34.6,63.4]],[[-34.6,63.4],[-34.6,67.2]]] as [P2,P2][])drape(cloth,'low',p,q,.02,1.15,3)
 lights.name='Lamps of the walks'
 // Photograph 1068: the blue tractor of the course and the white tank wait in the gap beside the main stand, ready for the next break.
 {const k=new Craft(low,2021,.7);k.in(48.6,0,-57.6,()=>tractor(k,'modern',0x1f4f9e,0xe4e6e6,'leveller',.6),{ry:PI-.06});k.in(55.4,0,-57.2,()=>water(k,'lorry',0xe9e9e4),{ry:PI+.03});const m=k.build(craftMaterial(s.site,low,true),false);m.name='Tractor and tank';group(s.root).add(m)}
 const hold=group(s.root);hold.name='Rail and lanes';b.into(hold);pieces(settle(hold,{cell:70}))
}
// Before the main office stood the seats of two makers: whole blocks in slate grey, others in a blue that the sun has bleached,
// one of them with the blue only in its upper rows.
const mixed=(edges:readonly number[])=>(x:number,row:number)=>{const i=edges.findIndex(e=>x<e)-1,k=floor(hash(round(x*2),row)*89)%3,blue=[2,4,9].includes(i)||i===1&&row>3||i===6&&row<2;return blue?[0x2e5789,0x335e92,0x2a4f7e][k]:[0x414750,0x484e58,0x3b414b][k]}
// The low stands before the two houses. `turn` says which: 0 at the far end, PI at the gate.
export function end(s:Stage,cloth:Cloth,far:boolean){
 const t=new Tiers(s,far?{x:0,z:ring.north,yaw:0}:{x:0,z:ring.south,yaw:PI},far?3:4),{b,low}=t,z=far?-1.65:-7.5
 const edges=far?[-34.2,-30.9,-25.4,-19.8,-14.2,-8.2,-2.3,3.7,9.7,15.5,21.3,27,32.6,36.3]:[-36.4,...every(-32.9,5.97,10)],x0=edges[0],x1=edges[edges.length-1],tier=far?{z:z-.35,y:2.5,rows:8,tread:.84,rise:.31}:{z:z-.35,y:2.4,rows:9,tread:.84,rise:.37}
 for(const [p,q] of far?[[-46.1,x1]]:[[x0,x1]])strip(t,cloth,'low',p,q,0,far?2.62:2.5,z,far?1:3,far?-46.1:x0,far?.79:1);for(const [p,q] of far?[[x0-.2,x1+.2]]:[[x0-.2,x1+.2]])b.quad(night(),[p,0,z-.3],[q,0,z-.3],[q,2.4,z-.3],[p,2.4,z-.3]);b.bar(alu(),[x0,tier.y+.14,z-.03],[x1,tier.y+.14,z-.03],.07,.05)
 const last=tier.rows-1
 t.rows({edges,aisle:1,gap:far?.5:.55,hoops:far?1:0,tier,colour:far?mixed(edges):navy(9),full:(x,j)=>(far?.42:.36)+(hash(floor(x/5.8),far?1:2)-.5)*.34-.01*j,ends:true})
 const stairs=far?[9.7,21.3,27]:[],down=far?[-19.8]:[];for(let i=1;i<edges.length;i++)t.guard([edges[i-1]+(stairs.includes(edges[i-1])||down.includes(edges[i-1])?.5:0),tier.y,tier.z+.1],[edges[i]-(stairs.includes(edges[i])||down.includes(edges[i])?.5:0),tier.y,tier.z+.1],1)
 for(const x of stairs)t.stair([x-3.9,0,z+.6],[x-.4,tier.y,z+.6],.9);for(const x of down)t.stair([x+3.9,0,z+.6],[x+.4,tier.y,z+.6],.9)
 // Open at the ends, dark a few metres in.
 for(const e of [-1,1]){const x=e<0?x0:x1,Y=tier.y+last*tier.rise,Z=tier.z-tier.rows*tier.tread;t.guard([x+e*.05,tier.y,tier.z],[x+e*.05,Y,Z+.8],1.1);b.bar(paint('steel',0x9ba1a6),[x+e*.05,tier.y-.24,tier.z],[x+e*.05,Y-.2,Z],.06,.32);t.scaffold([x-e*.2,tier.z],[x-e*.2,Z],u=>tier.y+(Y-tier.y)*u-.2,{bay:2,lift:1.6});const q:[P3,P3,P3,P3]=[[x-e*1.4,0,tier.z],[x-e*1.4,0,Z],[x-e*1.4,Y,Z],[x-e*1.4,tier.y,tier.z]];/* beside the lane of the riders hangs cloth: tokyo-under.ts */if(!far&&e>0)continue;e>0?b.quad(night(),...q):b.quad(night(),q[1],q[0],q[3],q[2])}
 if(far){
  // Between the stand and the east side somebody has set a white sheet on a frame: the cables of the screen come down behind it.
  // It hangs from the upper bar by its eyes, slack between them, and the wind has pushed it in on one side.
  {const X=x1+1,W=5.8,n=low?8:52,m=low?1:4,sheet_=paint('canvas',0xdfe0dc),at=(u:number,v:number):P3=>{const e=u*9%1;return [X+W*u,2.62-1.75*v-.045*sin(PI*e)*(1-v)-.03*u*v,z-.5+.035*sin(u*31+v*2.2)*(.3+.7*v)+.022*sin(u*77-v*3)*(1-v)+.10*sin(PI*u)*sin(PI*v)*(u>.5?1.2:.5)]}
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)b.quad(sheet_,at(i/n,(j+1)/m),at((i+1)/n,(j+1)/m),at((i+1)/n,j/m),at(i/n,j/m))
   b.pipe(alu(),[[X-.06,.05,z-.56],[X-.06,2.68,z-.56],[X+W+.06,2.68,z-.56],[X+W+.06,.05,z-.56]],.024,low?3:6);b.pipe(alu(),[[X-.06,.92,z-.56],[X+W+.06,.92,z-.56]],.020,low?3:5);for(const u of [.33,.67])b.pipe(alu(),[[X+W*u,.05,z-.58],[X+W*u,2.68,z-.58]],.020,low?3:5)
   if(!low)for(let i=0;i<10;i++)b.bar(black(),[X+W*i/9,2.60,z-.49],[X+W*i/9,2.71,z-.55],.012,.012)}
  strip(t,cloth,'low',x1+.7,x1+7,0,.86,z-.35,2)
  slats(t,[-34.2,5.2,-10],[-41,5.2,-10],1.24)
 }else{/* open where the riders come through (world x -27.2 to -32.8), a narrow cloth over it */for(const [p,q] of [[x1-.6,27.15],[32.85,x1+8]])strip(t,cloth,'low',p,q,0,4.2,z-.6,0,x1-.6-1,1.5);strip(t,cloth,'walk',27.15,32.85,3.42,4.2,z-.6,0,26.4);
  // The teams have hung their flags over the rail behind the last row, each where its people sat, tied at the corners and once or twice between.
  const Y=tier.y+last*tier.rise+1.12,Z=tier.z-tier.rows*tier.tread-.06;b.bar(black(),[x0,Y+.03,Z-.05],[x1,Y+.03,Z-.05],.05,.05);for(let x=x0;x<=x1;x+=2.9)b.bar(black(),[x,Y-1.1,Z-.05],[x,Y,Z-.05],.045,.045)
  for(const [team,x,w,h] of [['SUI',-9.6,1.5,1.4],['SUI',-7.3,1.15,1.05],['SUI',-6.1,1.15,1.05],['AUT',-.6,1.5,1],['BRA',4.6,2.8,1.35],['POR',7.1,1.5,1.1],['JPN',9.9,1.5,1],['GER',-20.4,1.5,1],['BEL',19.3,1.5,.98],['SWE',22.4,2.4,1.5]] as const){
   const f=cloth.print.face('hung '+team,180,120,(c,W,H)=>{c.save();c.scale(W/60,H/40);flag(c,team);c.restore()}),n=low?2:8,k=hash(x,w),at=(u:number,v:number):P3=>{const g=Math.abs(sin(u*PI*(w>2?3:2)));return t.world([x+(u-.5)*w*(1-.03*v),Y-.03-v*h*(1-.03*k)-.05*g*(1-v)-.05*v*sin(u*4+k*6),Z+.06+.05*g*(1-v)+.07*v*sin(u*8+k*9)])}
   for(let i=0;i<n;i++)for(let j=0;j<(low?1:3);j++){const m=low?1:3,u=i/n,e=(i+1)/n,F=[f[0],f[1]+(f[3]-f[1])*(1-(j+1)/m),f[2],f[1]+(f[3]-f[1])*(1-j/m)];cloth.print.quad(at(u,(j+1)/m),at(e,(j+1)/m),at(e,j/m),at(u,j/m),F,[u,e])}
  }
  // A white lamp in its housing on the front rail before every other block, and a white rail to hold on to up the fifth stair.
  for(let i=1;i<edges.length;i++)if(i%5!==3){const x=(edges[i-1]+edges[i])/2+.5*hash(i,8);b.slab(paint('fibre',0xdcdcd4),x,tier.y+1.02,tier.z+.24,.62,.2,.3);b.slab(black(),x,tier.y+.9,tier.z+.24,.5,.05,.24,'')}
  {const x=edges[5]+.02,q:P3[]=[];for(let j=0;j<=last;j+=2)q.push([x,tier.y+j*tier.rise+.92,tier.z-(j+.4)*tier.tread]);b.pipe(alu(),q,.024,low?3:6);for(const o of q)b.pipe(alu(),[[o[0],o[1]-.92,o[2]],o],.02,low?3:5)}
  // Loudspeakers for the riders, each on a post of its own behind the front rail.
  for(const x of [x0+2.6,-12.4,x1-3.4]){b.pipe(alu(),[[x,tier.y,tier.z+.28],[x,tier.y+1.5,tier.z+.28]],.024,low?3:6);b.slab(black(),x,tier.y+1.66,tier.z+.3,.3,.46,.26)}}
 t.end();return t.seats
}

