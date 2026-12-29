// Versailles, the Etoile Royale as it stood in the summer of 2024: a ring of 110 by 76 metres on a platform of sand
// at the head of the Grand Canal, three stands of scaffolding with navy seats for sixteen thousand, a white rail,
// the pool of the swimmers behind the far end, two screens on towers, and beyond them the lawn, the water and the
// palace a long way off. All of it was taken down that autumn. Our own signs hang where those of the Games hung.
// Measures and sources: arenas/real/versailles in the project files.
import {floorAt} from '../../content/small'
import {atWork} from './real/ring-crew'
import * as T from 'three'
import {group,rand} from '../mesh'
import {Body,type P3} from './body'
import {Face} from './joinery'
import {live} from './lived'
import {strolls} from './real/passing'
import {pool} from './masonry'
import {Leaves} from './planters-leaves'
import {Print,clear} from './parts'
import type {Setting} from './places'
import {hazed,type Mark} from '../landmarks'
import type {Built,Stage} from './real/stage'
import {flagpoles} from './real/poles'
import {pavilion,type Tent} from './real/pavilion'
import {walk} from './real/terrace'
import {Tiers,alu,black,galv,night} from './real/tiers'
import {works} from './real/works'
import {paint,settle} from './surfaces'
import {Cloths} from './versailles-cloth'
import {garden,lapping} from './versailles-garden'
import {avenue,box,canal,deck,edge,far,gone,greens,ground,half,near,park,rise,screens,seen,trees} from './versailles-plan'

const {PI,abs,floor,hypot,max,min,round,sin,cos}=Math
const NAVY=0x2b4a7c
// Every row rises a little more than the one before it: eight rows alike, then steeper.
const climb=(k:number)=>[.24,.30,.36,.42,.48,.54,.56].map(v=>v*k),tread=.8
// A stand of hired steel with shells of one piece, dark blue. The first rows are drawn whole, where one sees between the knees.
class Hall extends Tiers{
 y:number[]=[];z:number[]=[]
 constructor(stage:Stage,at:{x:number,z:number,yaw:number},seed:number,readonly cloth:Cloths,z0:number,y0:number,rows:number,k=1){
  super(stage,at,seed);let y=y0;for(let j=0;j<rows;j++){this.z.push(z0-j*tread);this.y.push(y);y+=climb(k)[min(6,j>>3)]}
 }
 // Rows j0 to j1 between the edges, in groups of the same rise.
 block(j0:number,j1:number,edges:readonly number[],exits:readonly (readonly [number,number])[]=[],full:number|((x:number,j:number)=>number)=.97){
  for(let a=j0;a<=j1;){
   let b=a;const a_=a,up=a+1<this.y.length?this.y[a+1]-this.y[a]:.5;while(b<j1&&(b+1>>3)===(a>>3))b++
   const cuts=exits.filter(([,j])=>j<=b&&j+4>=a).map(([x,j])=>({x0:x-1.35,x1:x+1.35,from:j-a,to:j+4-a}))
   this.rows({edges,aisle:1.45,gap:this.low?1.06:.53,tier:{z:this.z[a],y:this.y[a],rows:b-a+1,tread,rise:up},cuts,colour:()=>NAVY,shell:true,whole:j0+5-a,full:typeof full==='number'?full:(x,j)=>full(x,a_+j),hoops:0,deck:0x838990,steps:0xb2bfd0,back:0x6f7680});a=b+1
  }
  // On a slow machine a bank of seats is one long board for each row.
  if(this.low)for(let j=j0;j<=j1;j++)for(let i=1;i<edges.length;i++){const p=edges[i-1]+.6,q=edges[i]-.6,y=this.y[j],z=this.z[j]-.56;this.b.quad(paint('sheet',NAVY),[p,y+.42,z+.06],[q,y+.42,z+.06],[q,y+.82,z-.12],[p,y+.82,z-.12],[1,0,0])}
 }
 // The way out below the seats: a landing, plates on both sides, a black hole at its back, rails round it.
 exit(x:number,j:number,shade=.9){
  const {b,y,z,low}=this,l=x-1.35,r=x+1.35,Y=y[j]-.02,back=z[min(j+5,z.length-1)],top=y[min(j+5,y.length-1)],plate=paint('zinc',0x8d9498)
  b.quad(paint('timber',0x5e564c),[l,Y,z[j]],[r,Y,z[j]],[r,Y,back],[l,Y,back]);b.quad(night(),[l,Y,back+.02],[r,Y,back+.02],[r,top-.12,back+.02],[l,top-.12,back+.02])
  for(const [u,s] of [[l,1],[r,-1]] as const)for(let k=0;k<5;k++){const h=y[j+k],Z=z[j+k];b.leaf(plate,[u,Y,Z],[u,Y,Z-tread],[u,h,Z-tread],[u,h,Z],[0,0,1])}
  for(const u of [l,r])this.guard([u,y[j],z[j]+.05],[u,y[j+4],z[j+4]-tread],1.05,{bars:low?9:.14,every:1.4});this.guard([l,top,back],[r,top,back],1.05,{bars:low?9:.14})
  // A cloth with the number of the block hangs in the first rail.
  const c=this.cloth;if(c)for(const [p,q] of [[l-.05,l-1.25],[r+1.25,r+.05]] as const)c.quad(this.world([q,y[j]+.12,z[j]+.12]),this.world([p,y[j]+.12,z[j]+.12]),this.world([p,y[j]+1.0,z[j]+.12]),this.world([q,y[j]+1.0,z[j]+.12]),this.r()<.5?'pink':'aqua');void shade
 }
 // Cloth on this stand, in its own frame.
 hang(p:P3,q:P3,h0:number,h1:number,what:string,u0=0){const a=this.world(p),b=this.world(q);this.cloth.quad(a,b,[b[0],b[1]+h1,b[2]],[a[0],a[1]+h0,a[2]],what,u0)}
}
// Three legs would do, this one has four: a mast of round bars with a zigzag in every side, two lamps with hoods towards the ring, and beside them the white drum of a radio link.
function lattice(b:Body,x:number,y0:number,y1:number,z:number,yaw:number,low:boolean,r:()=>number){
 const f=new Face(b,x,0,z,yaw+.2*(r()-.5)),g=galv(),w=.17,c=[[-w,-w],[w,-w],[w,w],[-w,w]] as const,bay=low?1.4:.46,n=max(2,round((y1-y0)/bay)),h=(y1-y0)/n
 for(const [u,o] of c)b.pipe(g,[f.at(u,y0,o),f.at(u,y1,o)],.022,low?3:5)
 for(let j=0;j<n;j++)for(let k=0;k<4;k++){const [u,o]=c[(k+(j%2))%4],[e,q]=c[(k+1-j%2)%4],y=y0+j*h;b.pipe(g,[f.at(u,y,o),f.at(e,y+h,q)],.011,3);if(!low&&j%2)b.pipe(g,[f.at(u,y,o),f.at(e,y,q)],.011,3)}
 const k=black(),glass=paint('fibre',0xdfe4e6)
 for(const [v,u] of [[y1-.28,-.44],[y1-1.05,.44]] as const){const t=f.turned(u,v,.10,.35*(r()-.5));b.pipe(g,[f.at(0,v,.17),f.at(u,v,.17)],.025,4);t.box(k,-.23,.23,-.17,.17,-.12,.16);t.box(glass,-.20,.20,-.14,.14,.161,.168,'klrtb')
  // The hood over the glass, and the bracket that it hangs in.
  if(!low){b.quad(k,t.at(-.24,.18,.16),t.at(.24,.18,.16),t.at(.22,.13,.40),t.at(-.22,.13,.40));b.quad(k,t.at(-.22,.13,.40),t.at(.22,.13,.40),t.at(.24,.18,.16),t.at(-.24,.18,.16));for(const e of [-.26,.26])b.pipe(g,[t.at(e,0,0),t.at(e,.26,-.02),t.at(0,.26,-.02)],.012,3)}}
 b.pipe(paint('fibre',0xf0f0ec),[f.at(-.42,y1-1.9,-.02),f.at(-.42,y1-1.9,.16)],.21,low?6:10);b.pipe(g,[f.at(0,y1-1.9,.0),f.at(-.42,y1-1.9,.0)],.02,4)
 if(!low)b.pipe(k,[f.at(.12,y0+1,.19),f.at(.10,(y0+y1)/2,.2),f.at(.13,y1-.5,.19)],.018,3)
}
// kind 1 carries the telephone: panels all round in two heights, grey boxes under them and three whips. kind 0 has a square crown of lamps.
function mast(b:Body,x:number,y:number,z:number,top:number,kind:number,low:boolean,r:()=>number){
 const m=paint('steel',0x43594a),n=low?6:10,grey=paint('fibre',0x7d8a83),dark=paint('fibre',0x39463f);b.pipe(m,[[x,y-.3,z],[x,top-1,z]],.30,n,.19)
 for(let q=y+6;q<top-3&&!low;q+=5.6)b.pipe(m,[[x,q-.09,z],[x,q+.09,z]],.30-.11*(q-y)/(top-y)+.05,n)
 const f=new Face(b,x,0,z,.3+r()*2)
 if(kind){for(const [v,h,o] of [[top-2.6,2.1,.62],[top-4.4,1.3,.55]] as const)for(let k=0;k<6;k++){if(r()<.18)continue;const t=f.turned(0,v,0,k*PI/3+.12*(r()-.5));t.box(k%2?grey:dark,-.15,.15,0,h*(.86+.2*r()),o,o+.14);if(!low){for(const e of [.25,h*.7])b.pipe(m,[t.at(0,e,.1),t.at(0,e,o)],.025,3);b.pipe(dark,[t.at(.04,0,o+.05),t.at(.03,-.4,o-.05),t.at(0,-.7,.24)],.018,3)}}
  for(let k=0;k<3;k++){const t=f.turned(0,top-5.4,0,k*2.1+.5);t.box(grey,-.17,.17,0,.55,.26,.46)}
  for(let k=0;k<3;k++){const t=f.turned(0,top-1,0,k*2.09);b.pipe(m,[t.at(0,-.4,.1),t.at(0,-.2,.5),t.at(0,1.0+.5*r(),.5)],.022,3)}}
 else{const w=.86;for(const v of [top-1.0,top-.42])for(let k=0;k<4;k++){const t=f.turned(0,v,0,k*PI/2);t.box(m,-w,w,-.04,.04,w-.04,w+.04)}
  for(let k=0;k<4;k++){const t=f.turned(0,top-1,0,k*PI/2);b.pipe(m,[t.at(0,-.7,.18),t.at(0,-.02,w)],.035,4);for(const u of [-.45,.42]){t.box(dark,u-.27,u+.27,.05,.52,w-.02,w+.20);t.box(grey,u-.22,u+.22,.10,.47,w+.201,w+.21,'klrtb')}b.pipe(m,[t.at(-w,-.1,w),t.at(-w,1.0+.35*r(),w)],.02,3)}}
 // Iron steps up one side, and the grey cupboard at the foot.
 if(!low)for(let q=y+2.6;q<top-5;q+=.42)f.box(m,-.02,.02,q,q+.03,.2,.46);f.box(paint('steel',0x55695c),-.36,.36,y,y+1.35,.34,.72,'b')
}
// The way of the riders to the ring goes under the end of this stand. Between the legs hang two walls of the same cloth, over it lie planks,
// so that nothing falls on a horse, and lamps burn there all day. Rows 5 to 9 are left out over its mouth: a rider sits higher than they are.
function passage(t:Hall,low:boolean){
 const {b,y,z}=t,zf=z[10],zb=z[49]-tread,xl=-35.6,xr=-30.4,H=3.42,n=low?5:15,r=t.r,steel=galv()
 // The side of the next block, and the wall on both sides of the mouth with the name over it.
 t.hang([-29,0,zf],[-29,0,z[5]],y[10]-.1,2.75,'plain');for(const [p,q] of [[-36.4,xl],[xr,-29]] as const)t.hang([p,0,zf+.05],[q,0,zf+.05],H,H,'plain')
 t.hang([-36.4,H-.12,zf+.10],[-29,H-.12,zf+.10],1.18,1.18,'ring',7.05);t.hang([-29,H-.12,zf+.04],[-36.4,H-.12,zf+.04],1.18,1.18,'plain')
 // Both walls, seen from inside and from between the legs.
 t.hang([xl,.04,zf],[xl,.04,zb],2.9,2.9,'big',.2);t.hang([xr,.04,zb],[xr,.04,zf],2.9,2.9,'big',.5);t.hang([xl-.03,.04,zb],[xl-.03,.04,zf],2.9,2.9,'plain');t.hang([xr+.03,.04,zf],[xr+.03,.04,zb],2.9,2.9,'plain')
 t.hang([xr,H-.1,zb-.06],[xl,H-.1,zb-.06],.95,.95,'blue')
 for(let i=0;i<=n;i++){const q=zf+(zb-zf)*i/n+(i?.05:-.12);for(const x of [xl-.10,xr+.10]){b.pipe(steel,[[x,.05,q],[x,H-.05,q]],.027,low?4:7);b.slab(paint('timber',0x8a7350),x,.03,q,.34,.05,.26,'b')}b.pipe(steel,[[xl-.3,H-.10,q],[xr+.3,H-.10,q]],.027,low?4:7);if(!low){b.pipe(steel,[[xl-.3,H-.42,q],[xr+.3,H-.42,q]],.022,6);for(let k=0;k<5;k++)b.pipe(steel,[[xl+k*1.04,H-.42+(k%2)*.32,q],[xl+(k+1)*1.04,H-.10-(k%2)*.32,q]],.014,4)}
  // A long lamp under every second frame, and the cable from one to the next.
  if(i%2&&i<n){const x=-33+.5*(i%4-2);b.slab(paint('fibre',0xd9dcda),x,H-.50,q,1.26,.07,.13);b.hue=[5.2,5.1,4.6];b.slab(paint('fibre',0xffffff),x,H-.54,q,1.20,.02,.10,'t');b.hue=undefined;if(!low)b.pipe(black(),[[x,H-.47,q],[x-.2,H-.36,q-.7],[-33.1,H-.40,q-1.6],[-33+.5*((i+2)%4-2),H-.47,q+(zb-zf)*2/n]],.010,3)}}
 // Planks from the mill, laid across, no two of one tone.
 for(let i=0,m=low?8:128;i<m;i++){const a=zf-.02+(zb-zf)*i/m,c=zf-.02+(zb-zf)*(i+1)/m-.004,k=(.50+.40*r())*(i%16===0?.55:1);b.hue=[k,k*.98,k*.93];b.quad(paint('timber',0xa98d63),[xl-.4,H,c],[xr+.4,H,c],[xr+.4,H,a],[xl-.4,H,a],[1,0,0])}b.hue=undefined
 // What gets left in such a place: a tap with its hose, a broom and a fork, cones, a fire extinguisher.
 {const m=paint('fibre',0x2f6e44),q=zf-6.2,x=xr-.16;for(let i=0;i<(low?2:5);i++){const pts:P3[]=[];for(let k=0;k<=12;k++){const a=k*PI/6;pts.push([x-.02*i,.95+.23*sin(a),q+.23*cos(a)])}b.pipe(m,pts,.012,low?3:5)}b.pipe(steel,[[x+.05,.03,q+.5],[x+.05,.92,q+.5],[x-.06,.92,q+.5],[x-.07,.84,q+.5]],.016,5)
  b.pipe(paint('timber',0xb08a55),[[xl+.36,.05,zf-3.1],[xl+.08,1.42,zf-3.2]],.014,5);b.slab(paint('fibre',0x9c3b2c),xl+.38,.05,zf-3.1,.10,.09,.44);b.pipe(paint('timber',0xb08a55),[[xl+.30,.05,zf-3.75],[xl+.07,1.36,zf-3.7]],.014,5)
  for(const [u,w] of [[xl+.34,zf-.7],[xr-.34,zf-.55],[xr-.36,zb+1.0]] as const)b.turn(paint('fibre',0xd9551e),u,w,[[.17,.0],[.17,.03],[.115,.04],[.03,.46],[0,.47]],low?6:12)
  b.pipe(paint('steel',0xb4231d),[[xl+.12,.62,zf-9.4],[xl+.12,1.10,zf-9.4]],.075,low?6:12,.075,true);b.pipe(black(),[[xl+.12,1.10,zf-9.4],[xl+.12,1.19,zf-9.4],[xl+.18,1.17,zf-9.34],[xl+.21,.8,zf-9.32]],.014,4)}
}
// White rails of plastic, two of them, let into posts with a domed cap every two metres and a half (photographs 108, 191 and 477).
function rails(b:Body,p:readonly [number,number],q:readonly [number,number],low:boolean,y=0){
 const w=paint('fibre',0xf2f2ee),l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/2.45)),f=new Face(b,p[0],y,p[1],Math.atan2(-(q[1]-p[1]),q[0]-p[0]))
 for(let i=0;i<=n;i++){const u=l*i/n,h=low?1.29:1.21;f.box(w,u-.068,u+.068,0,h,-.068,.068,low?'b':'tb');if(!low){
  const ring=(s:number,v:number)=>[[-s,-s],[s,-s],[s,s],[-s,s]].map(([e,o]):P3=>f.at(u+e,v,o)),c=[ring(.068,1.21),ring(.056,1.265),ring(.028,1.297)],t=f.at(u,1.304)
  for(let k=0;k<4;k++){const m=(k+1)%4;b.quad(w,c[0][m],c[0][k],c[1][k],c[1][m]);b.quad(w,c[1][m],c[1][k],c[2][k],c[2][m]);b.tri(w,c[2][m],c[2][k],t)}}}
 for(const v of [.61,1.13])f.box(w,0,l,v-.057,v+.057,-.026,.026,low?'lrb':'lr')
}
function* whole({sc,root,site,low,guests}:Stage,stage:Stage):Generator<undefined,Built,undefined>{
 const ring=floorAt(site)
 live(site,low)
 const r=rand(2024),b=new Body(),print=new Print(1024,512),rail=walk(ring.outline!,true),cloth=new Cloths(low),built:Built={screens:[]},{flown}=stage
 const person=(x:number,y:number,z:number,sit:boolean,yaw:number)=>{guests.push({x,y,z,yaw,size:.93+.13*r(),width:.86+.2*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.283,lean:0,shade:1.12-.28*r(),row:0,seated:sit})}
 ground(sc,rail,low)
 yield
 // ---- the rail of the ring, with two white gates in the corner where the riders come in
 const g0=ring.gate-2.6,g1=ring.gate+2.6
 // Fresh paint, the whitest thing in every picture of this ring.
 b.hue=[1.4,1.4,1.4];for(const [p,q] of [[[-half,near],[-half,far]],[[-half,far],[half,far]],[[half,far],[half,near]],[[g0,near],[-half,near]],[[half,near],[g1,near]]] as [[number,number],[number,number]][])rails(b,p,q,low);b.hue=undefined
 {const w=paint('fibre',0xf2f2ee);for(const [s,u0] of [[-1,g0],[1,g1]] as const){const f=new Face(b,u0,0,near,s<0?-PI*.62:PI*1.62),L=2.5;for(const v of [.35,.68,1.0,1.25])f.box(w,0,L,v-.04,v+.04,-.02,.02);for(const u of [.05,L/2,L-.05])f.box(w,u-.05,u+.05,.2,1.32,-.03,.03);b.bar(w,f.at(.05,.35),f.at(L/2,1.25),.07,.03);b.bar(w,f.at(L/2,1.25),f.at(L-.05,.35),.07,.03)}}
 // ---- the end of the platform: concrete blocks two metres and a half long, posts and two boards of wood on top
 {const c=paint('precast',0xb9b6ae),t=paint('timber',0xc39a63),f=new Face(b,0,0,edge,PI);for(let u=-43.4;u<43.2;u+=2.48){const k=.92+.12*r();b.hue=[k,k,k];f.box(c,u,u+2.46,lawn_-.4,.02,-.42,.02+.02*r(),'b')}b.hue=undefined
  for(const [a,e] of [[-43.4,-deck.x1-1.2],[-deck.x0+1.2,43.4]] as const){for(let u=a;u<e+.1;u+=2.1)f.box(t,u-.05,u+.05,0,1.12,-.36,-.26,'b');for(const v of [.55,1.05])f.box(t,a,e,v-.07,v+.07,-.26,-.225)}
  // The heap of quarry stones that holds the corner.
  for(let i=0;i<(low?14:60);i++){const x=-41.5-3.6*r(),z=edge+1.5-6*r(),s=.3+.4*r(),y=rise(x,z)+.3+1.0*r()*(1-abs(x+43)/4),a=r()*3,k=.8+.35*r();b.hue=[k,k*.97,k*.9];b.bar(paint('stone',0xc4ab84),[x-s*cos(a),y,z-s*sin(a)],[x+s*cos(a),y+.06,z+s*sin(a)],s*.9,s*.62)}b.hue=undefined}
 yield
 // ---- the long stands. x of their frame runs along the canal on the left and back on the right.
 const long=(s:-1|1,seed:number)=>{
  const t=new Hall(stage,{x:s*42,z:0,yaw:-s*PI/2},seed,cloth,-4.1,2.28,47),X=(a:number)=>-s*a,order=(l:number[])=>l.map(X).sort((p,q)=>p-q),low_=order([34,25.5,13.5,1.5,-10.5,-23,-35,-47,-58.4]),mid=order([34,25.5,13.5,1.5,-10.5,-23,-35,-47,-59,-66.4]),high=order([-6.2,-10.5,-23,-35,-47,-59,-66.4]),peak=order([-17.2,-23,-35,-47,-59,-66.4])
  const first=[25.5,13.5,1.5,-10.5,-23,-35,-47].map(a=>[X(a),1] as const),second=[-10.5,-23,-35,-47,-59].map(a=>[X(a),30] as const),third=[[X(-59),12]] as const
  t.block(0,7,low_,first);t.block(8,19,mid,third);t.block(20,39,high,second);t.block(40,46,peak)
  for(const [x,j] of [...first,...second,...third])t.exit(x,j)
  const e=X(34),w=X(-58.4),W=X(-66.4),u=X(-6.2),v=X(-17.2),y=t.y,z=t.z,Z=(j:number)=>z[j]-tread,L=min(e,w),R=max(e,w)
  // Before the first row a gallery of plywood for wheelchairs and cameras, behind printed cloth.
  t.b.quad(paint('timber',0x4a4744),[L,1.0,-.05],[R,1.0,-.05],[R,1.0,z[0]],[L,1.0,z[0]],[1,0,0]);t.b.quad(alu(),[L,.95,0],[R,.95,0],[R,1.02,0],[L,1.02,0],[1,0,0])
  t.hang([L,0,.04],[R,0,.04],1.95,1.95,'ring',s>0?3.1:0);t.hang([L,1.0,z[0]+.05],[R,1.0,z[0]+.05],1.42,1.42,'wall',s>0?9:4);t.hang([R,1.0,.0],[L,1.0,.0],.95,.95,'plain')
  for(let q=L+1;q<R;q+=low?6:2.1)t.b.pipe(galv(),[[q,1,-.06],[q,1.98,-.06]],.02,4)
  t.guard([L,2.28,z[0]+.02],[R,2.28,z[0]+.02],1.05,{bars:low?9:.24,every:2.4})
  for(let q=L+2;q<R-2;q+=(low?6:1.9)*(.6+r()))if(r()<.72)t.person(q,1.0,-1.7-.9*r(),r()<.6)
  // The low end towards the canal is closed with cloth, and so is the step in the back.
  const steps=(x:number,j0:number,j1:number,what:string,front:boolean)=>{const a:P3=[x,-1.4,front?z[j0]:Z(j1)],c:P3=[x,-1.4,front?Z(j1):z[j0]];t.hang(a,c,(front?y[j0]:y[j1])+1.5,(front?y[j1]:y[j0])+1.5,what)}
  steps(e,0,19,'big',s<0);steps(u,20,39,'blue',s<0);steps(v,40,46,'blue',s<0)
  const under=(x0:number,x1:number,j:number)=>{const [p,q]=x0>x1?[x0,x1]:[x1,x0];t.hang([p,-1.4,Z(j)-.05],[q,-1.4,Z(j)-.05],y[j]+1.5,y[j]+1.5,'blue')}
  under(e,u,19);under(u,v,39)
  // Its other end and its back show what it stands on.
  const rake=(x:number,j0:number,j1:number)=>t.scaffold([x,z[j0]-.2],[x,Z(j1)+.2],q=>y[min(46,round(j0+(j1-j0)*q))]-.3)
  rake(w-.1*s,1,7);rake(W,8,46);for(const c of low?[]:[X(-60),X(-54),X(-20)])rake(c,24,46)
  for(const o of low?[.3]:[.3,3.6])t.scaffold([W,Z(46)+o],[v,Z(46)+o],()=>y[46]-.4-o*.6)
  // Rails round the top, a stepped one down every open end.
  const guard=(p:P3,q:P3)=>t.guard(p,q,1.1,{bars:low?9:.3,every:2.2});guard([min(W,v),y[46],Z(46)],[max(W,v),y[46],Z(46)]);guard([min(v,u),y[39],Z(39)],[max(v,u),y[39],Z(39)]);guard([min(u,e),y[19],Z(19)],[max(u,e),y[19],Z(19)])
  for(const [x,j0,j1] of [[e,0,19],[u,20,39],[v,40,46],[W,8,46],[w,0,7]] as const)for(let j=j0;j<=j1;j+=8){const k=min(j1,j+7);guard([x,y[j],z[j]],[x,y[k],Z(k)])}
  // Flags of the riders' nations on the last row, and on every joint of the last three tiers a mast of lattice with lamps (photograph 99).
  flagpoles(b,print,Array.from({length:8},(_,i)=>t.world([X(-65.6+i*2.2),y[46],Z(46)-.1])),{r,low,first:s>0?6:14,turn:.5,force:.45,flown})
  for(const a of [-23,-35,-47,-59]){const [x,Y,z_]=t.world([X(a),y[46],Z(46)-.4]);lattice(b,x,Y-3,Y+4.1,z_,s<0?-PI/2:PI/2,low,r)}
  // On the right the guests of the house have the last six rows for themselves: white boxes with sofas under small roofs.
  if(s>0)for(let i=0;i<6;i++){const c=X(-19+i*2.2),j=33,Y=y[j]+.35;for(const q of [c-1,c+1])for(const o of [Z(j),Z(j)-3])t.b.pipe(galv(),[[q,Y-.3,o],[q,Y+2.3,o]],.03,4);t.b.slab(paint('canvas',0xf4f3ee),c,Y+2.35,Z(j)-1.5,2.1,.1,3.2);t.b.slab(paint('canvas',0xf1efe9),c,Y+.35,Z(j)-1.2,1.8,.7,.8)}
  return t
 }
 const left=long(-1,1);yield
 const right=long(1,2);yield
 // ---- the stand across the end, before the yard of the riders
 const t=new Hall(stage,{x:0,z:63,yaw:PI},3,cloth,-.7,1.35,50,.93),y=t.y,z=t.z,Z=(j:number)=>z[j]-tread,front=[-27.6,-19,-5,7,21,28],wide=[-36.4,-29,-19,-5,7,21,31,38.4]
 {
  const desk=(x:number)=>x>-5?[44,46,48]:[46,48],first=[-19,-5,7,21].map(x=>[x,6] as const),sides=[[31,6]] as const,second=[-29,-19,-5,7,21,31].map(x=>[x,31] as const)
  t.block(0,4,front);t.block(5,42,wide.slice(1),[...first,...sides,...second]);t.block(10,42,wide.slice(0,2),second);t.block(43,49,[-36.4,-29,-19,-5,1.6],[],(x,j)=>x<-29||j<44?.97:desk(x).includes(j)?.62:.03)
  // The last rows of three blocks have desks for the reporters, one behind the other, and only their heads look over the cloth (photograph 766).
  for(const [p,q] of [[-28.2,-19.8],[-18.2,-5.8],[-4.2,1.5]] as const)for(const [i,j] of desk(p).entries()){const f=z[j-1]+.02,Y=y[j]+.66;t.hang([p,Y-.95,f],[q,Y-.95,f],.95,.95,i%2?'desk':'desks');t.b.slab(paint('timber',0x9a8f80),(p+q)/2,Y-.02,f-.24,q-p,.035,.46);if(!low)for(let x=p+.5;x<q-.3;x+=.55+.9*r())t.b.slab(r()<.6?black():paint('fibre',0xe4e2dc),x,Y+.10,f-.22,.30+.08*r(),.22,.03)}
  t.block(43,49,[11.2,21,31,38.4]);for(const [x,j] of [...first,...sides,...second])t.exit(x,j)
  t.hang([-27.6,0,-.1],[28,0,-.1],1.95,1.95,'ring',7.3);t.hang([28,0,-.1],[28,0,z[5]],1.95,2.7,'plain');t.hang([-27.6,0,z[5]],[-27.6,0,-.1],2.7,1.95,'plain');for(const [p,q] of [[28,38.4],[-36.4,-27.6]] as const)t.hang([max(p,-29),0,z[5]+.05],[q,0,z[5]+.05],2.75,2.75,'wall',p)
  passage(t,low)
  for(const [p,q] of [[-27.6,28]] as const)t.guard([p,1.35,z[0]+.02],[q,1.35,z[0]+.02],1.05,{bars:low?9:.24});for(const [p,q,j] of [[28,38.4,5],[-29,-27.6,5],[-36.4,-29,10]] as const)t.guard([p,y[j],z[j]+.02],[q,y[j],z[j]+.02],1.05,{bars:low?9:.24})
  for(const x of [-36.4,38.4]){t.hang(x>0?[x,0,z[5]]:[x,0,Z(20)],x>0?[x,0,Z(20)]:[x,0,z[10]],x>0?2.75:y[20],x>0?y[20]:y[10]-.1,'big',x>0?.3:0);t.scaffold([x,Z(20)],[x,Z(49)],q=>y[round(20+29*q)]-.3);for(let j=x>0?5:10;j<49;j+=8){const k=min(49,j+7);t.guard([x,y[j],z[j]],[x,y[k],Z(k)],1.1,{bars:low?9:.3})}}
  for(const o of low?[.3]:[.3,3.4]){const top=()=>y[49]-.4-o*.5;t.scaffold([-28.9,Z(49)+o],[38.4,Z(49)+o],top);t.scaffold([-36.4,Z(49)+o],[-28.9,Z(49)+o],top,{foot:3.75})}
  for(const [p,q] of [[-36.4,1.6],[11.2,38.4]] as const)t.guard([p,y[49],Z(49)],[q,y[49],Z(49)],1.1,{bars:low?9:.3})
  // In the gap at the top the places of the reporters, under a roof of the same cloth.
  const Y=y[43]+.1,o=z[43];t.b.quad(paint('timber',0x4a4744),[1.6,Y,o],[11.2,Y,o],[11.2,Y,Z(49)],[1.6,Y,Z(49)]);for(const x of [1.8,6.4,11])for(const q of [o-.2,Z(49)+.2])t.b.pipe(galv(),[[x,Y,q],[x,Y+2.5,q]],.035,4);t.b.slab(paint('canvas',0x1b7f8e),6.4,Y+2.6,(o+Z(49))/2,9.9,.16,6.2)
  t.b.slab(paint('fibre',0x20262b),6.4,Y+.75,o-.9,9,.06,.7);for(let i=0;i<9;i++){t.b.slab(black(),2.4+i*1,Y+.98,o-.85,.5,.34,.05);t.person(2.4+i,Y,o-1.7,true)}
  flagpoles(b,print,Array.from({length:34},(_,i)=>t.world([i<17?-35.8+i*2.28:12+(i-17)*1.62,y[49],Z(49)-.1])),{r,low,h:6.6,w:1.7,turn:.5,force:.40,flown})
 }
 yield
 // Under the planks of the passage it is as dark as under a roof, and lighter towards both ends.
 const dim=(x:number,y:number,q:number)=>{const d=min(t.z[10]-q,q-t.z[49]+tread);return x<-30.2&&x>-36&&y<3.5&&d>-.2?max(.30,1-.16*max(0,d)):1}
 for(const s of [left,right,t]){if(!low)s.shells();if(s===t)s.end(dim);else s.end();yield}
 // ---- the pool: a white deck, turquoise water with the lines of the lanes, a board of cloth on its far edge
 {
  const [wx0,wx1,wz0,wz1]=deck.water,{x0,x1,z0,z1}=deck,m=paint('fibre',0xeee7d8),top=.10,dark=paint('canvas',0x1f2b45),c=paint('sheet',0x7fd0dc)
  for(const [a,e,p,q] of [[x0,wx0,z0,z1],[wx1,x1,z0,z1],[wx0,wx1,z0,wz0],[wx0,wx1,wz1,z1]])b.quad(m,[a,top,q],[e,top,q],[e,top,p],[a,top,p],[1,0,0])
  b.quad(dark,[x0,top+.006,z1],[x1,top+.006,z1],[x1,top+.006,z1-1.3],[x0,top+.006,z1-1.3],[1,0,0])
  for(const [p,q] of [[[x1,z1],[x1,z0]],[[x1,z0],[x0,z0]],[[x0,z0],[x0,z1]]] as const)cloth.quad([p[0],lawn_-.25,p[1]],[q[0],lawn_-.25,q[1]],[q[0],top+.02,q[1]],[p[0],top+.02,p[1]],p[1]===z0&&q[1]===z0?'ring':'aqua')
  // The basin is a metre and a half deep, and light.
  for(const [p,q] of [[[wx0,wz0],[wx1,wz0]],[[wx1,wz0],[wx1,wz1]],[[wx1,wz1],[wx0,wz1]],[[wx0,wz1],[wx0,wz0]]] as const)b.quad(c,[p[0],-.12,p[1]],[q[0],-.12,q[1]],[q[0],top,q[1]],[p[0],top,p[1]])
  // In the week of the jumping it lay under its blue cover, with a corner of the bare tiles showing pale on the left. The lanes are seen
  // through it as thin darker lines, steps go down on the left, and on the right stand the five starting blocks under white hoods.
  const w=pool(sc,{x0:wx0,x1:wx1,z0:wz0,z1:wz1,y:-.06,colour:0x0a7193,dull:[.92,.30],name:'Water of the pool'}) as unknown as T.Mesh|undefined
  // The cover floats. Small waves of the wind lift it, so it lies in dark folds with the sky on their backs, and the folds wander.
  if(w&&!low){const m=w.material as T.MeshStandardMaterial,was=m.onBeforeCompile;m.onBeforeCompile=(s,r_)=>{was.call(m,s,r_);s.uniforms.lapping=lapping;s.fragmentShader='uniform float lapping;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec2 q=at3.xz,d=vec2(.13,-.21)*lapping;float a=wn(q*vec2(.9,1.9)+d+1.4*wn(q*.55-d*.6)),c=wn(q*vec2(2.7,5.1)-d*1.9+2.*a),f=1.-smoothstep(.25,1.1,fwidth(q.y)*2.6);
    float fold=mix(.5,a*.62+c*.38,.35+.65*f);diffuseColor.rgb*=.42+1.12*fold;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.52,.70),smoothstep(.66,.86,fold)*.55);}`)};m.customProgramCacheKey=()=>'pool under a cover'}
  {const pale=paint('sheet',0x74c3dd),y=-.035;let was:[number,number]=[wx0,wz1-6.4];for(const [x,z] of [[wx0+4,wz1-6.9],[wx0+7.4,wz1-5.0],[wx0+9.2,wz1-2.3],[wx0+13.4,wz1-1.2],[wx0+14.6,wz1]] as const){b.tri(pale,[wx0,y,wz1],[x,y,z],[was[0],y,was[1]]);was=[x,z]}
   for(let i=1;i<6;i++){const z=wz0+(wz1-wz0)*i/6;b.quad(paint('sheet',0x0d5a98),[wx0,-.045,z+.09],[wx1,-.045,z+.09],[wx1,-.045,z-.09],[wx0,-.045,z-.09],[1,0,0])}
   for(let i=0;i<(low?3:9);i++)b.slab(paint('fibre',0xf4f4f1),wx0-.35,.16+.012*i,wz0+1+(wz1-wz0-2)*i/8,.7,.10,1.5)
   for(let i=0;i<5;i++){const z=wz0+1.6+(wz1-wz0-3.2)*i/4,q=.94+.08*r();b.hue=[q,q,q];b.slab(paint('canvas',0xe6e9ec),wx1+.75,.46,z,1.0,.72,.95,'b');b.slab(paint('canvas',0xd5dade),wx1+.62,.86,z,.7,.12,.8);b.hue=undefined}}
  // A stand for a camera before it, boarded dark green, with a chair beside it.
  b.slab(paint('canvas',0x17332b),-1.2,.62,z1-.6,2.6,1.05,1.7,'b');person(-1.3,1.15,z1-.5,false,0);b.pipe(black(),[[-.9,1.15,z1-1.0],[-.9,2.5,z1-1.0]],.05,5);b.slab(black(),-.9,2.68,z1-.95,.34,.36,.75);b.slab(black(),1.0,.42,z1-.7,.45,.06,.45);b.slab(black(),1.0,.75,z1-.5,.45,.5,.05)
  // The board behind the pool, seen from the ring over the water.
  cloth.quad([x0,top,z0+.05],[x1,top,z0+.05],[x1,top+1.15,z0+.05],[x0,top+1.15,z0+.05],'ring',5);cloth.quad([x1,top,z0-.03],[x0,top,z0-.03],[x0,top+1.15,z0-.03],[x1,top+1.15,z0-.03],'blue')
  for(const [x,z,q] of [[x0+2,z0+6,.4],[x1-3,z0+4,-.3],[-3,z0+2,.1]] as const){person(x,top,z,false,q);b.pipe(black(),[[x+.4,top,z+.5],[x+.45,top+1.35,z+.5]],.03,4);b.slab(black(),x+.45,top+1.5,z+.55,.3,.3,.62)}
 }
 // ---- two screens on towers of scaffolding with ballast of water behind them
 for(const [i,p] of screens.entries()){
  const y0=rise(p.x,p.z),s=new Tiers(stage,{x:p.x,z:p.z,yaw:p.yaw},11+i),H=13.1,W=6.5,w=(x:number,y:number,z:number)=>s.world([x,y,z])
  built.screens!.push({x:w(0,0,.12)[0],y:y0+8.9,z:w(0,0,.12)[2],yaw:p.yaw,w:12.6,h:7.1});s.b.slab(black(),0,y0+8.9,-.12,13,7.5,.4)
  cloth.quad(w(-W,y0+.4,.1),w(W,y0+.4,.1),w(W,y0+5.05,.1),w(-W,y0+5.05,.1),'name')
  for(const z of low?[-.5,-5.6]:[-.5,-3.1,-5.6])s.scaffold([-W,z],[W,z],()=>y0+H,{foot:y0,bay:2.2});for(const x of low?[-W,W]:[-W,-2.2,2.2,W])s.scaffold([x,-.5],[x,-5.6],q=>y0+H-6.5*max(0,q-.55)/.45*.6,{foot:y0,bay:2.5})
  for(let k=0;k<(low?4:10);k++)s.b.slab(paint('fibre',0xe9ebea),-W+1.1+(k%5)*2.7,y0+.62+1.05*floor(k/5),-3.8-.5*(k%2),1.15,1.0,1.1);s.b.slab(paint('timber',0xcbb089),0,y0+.05,-2.8,14.2,.12,7);s.end();yield
 }
 // ---- what stands in the corners: the two storeys of glass for the guests, long tents, the kitchen with its red roof
 {
  const frame=paint('sheet',0xe9ebea),w=works(stage,71)
  // The house of the reporters on two floors (photograph 0190): twelve panes to a storey between white posts, a band of the pattern before the floor,
  // a round roof of cloth with the name on its gable. Upstairs desks with screens stand along the glass, downstairs one waits and is waited for.
  {
   const {k}=w,B=k.b,V=3.72,E=3.35,R=2.35,h=V+E,W=6.2,D=13,f=new Face(B,51.6,0,80.5,PI+.62),c=f.at(0,0,-D/2),N=low?6:12,pw=2*W/N,sheet=paint('sheet',0xdfe2e2),post=paint('steel',0xf0f1ef),dark=paint('fibre',0x1b1d20)
   pavilion(k,{x:c[0],z:c[2],yaw:f.yaw-PI/2,ground:V,long:D,wide:2*W,eave:E,rise:R,shape:'arch',bay:4.4,over:.2,sides:[['white','white','glass'],'open',['glass','white','white'],'white'],gable:['white','white'],tones:[0xf1f1ec,0xebebe5,0xf4f3ee],folds:.8,inner:0xb4b5b0,under:false})
   f.box(paint('timber',0x8d877c),-W,W,V-.04,V+.05,-D,-.02,'b');f.box(sheet,-W,W,2.96,V-.04,-D,-.03,'');f.box(paint('concrete',0x9a978f),-W,W,0,.10,-D,0,'b')
   // Walls: behind the first bay of glass white panels as one bolts them together, each with a dark line round it.
   f.box(sheet,-W,W,0,V,-D-.02,-D+.05,'b');for(const s of [-1,1]){const g=f.turned(s*W,0,-D/2,s*PI/2);for(let i=0;i<8;i++){const a=(s>0?1:-1)*(D/2-2.6)-(s>0?1:-1)*(i+1)*(D-2.6)/8,e=a+(s>0?1:-1)*((D-2.6)/8);g.box(sheet,min(a,e)+.012,max(a,e)-.012,.02,2.94,-.05,.0,'b')}g.box(paint('fibre',0x6f7475),s>0?-D/2:-D/2+2.6,s>0?D/2-2.6:D/2,.02,2.94,-.06,-.03,'b');for(const q of [0,1]){const m=(s>0?1:-1)*(D/2-.65-1.3*q);clear(k.glass,...g.at(m,1.52,-.05),1.2,2.84,g.yaw);g.box(post,m-.65,m-.57,0,2.96,-.09,.02,'b')}}
   for(const [v0,v1] of [[.10,2.96],[V+.05,h-.05]] as const){
    for(let i=0;i<=N;i++)f.box(post,-W+i*pw-.05,-W+i*pw+.05,v0,v1,-.10,.03,'b');for(let i=0;i<N;i++)clear(k.glass,...f.at(-W+(i+.5)*pw,(v0+v1)/2,-.05),pw-.1,v1-v0,f.yaw)
    f.box(post,-W,W,v0,v0+.07,-.09,.03,'b');f.box(post,-W,W,v1-.07,v1,-.09,.03,'')
   }
   // Two leaves of the front open, with long handles; a mat before them.
   for(const u of [-pw/2,pw/2])B.pipe(paint('zinc',0xa8adb0),[f.at(u*.18,.95,.03),f.at(u*.18,.95,.09),f.at(u*.18,1.4,.09),f.at(u*.18,1.4,.03)],.014,5);f.box(paint('canvas',0x3a3d3f),-1.2,1.2,.0,.02,.05,1.1,'b')
   // Within: a wall across, a door in it with the green sign over it, a cooler, lamps in the ceiling.
   for(const [v0,v1] of [[.1,2.95],[V+.05,h]] as const){f.box(paint('render',0xcfd1ce),-W+.05,W-.05,v0,v1,-5.9,-5.8,'b');f.box(dark,1.6,2.5,v0,v0+2.05,-5.8,-5.78,'k');f.box(paint('sheet',0x2f9a62),1.85,2.25,v0+2.12,v0+2.28,-5.8,-5.77,'k');f.box(paint('sheet',0xe5e6e3),-3.6,-2.9,v0,v0+1.75,-5.75,-5.3,'b');f.box(dark,-3.52,-2.98,v0+1.15,v0+1.55,-5.3,-5.285,'k');for(const u of [-4,-1.3,1.3,4])f.box(paint('fibre',0xf6f6f2),u-.6,u+.6,v1-.05,v1-.02,-3.2,-2.6,'')}
   {const top=V+.79,wood=paint('timber',0xb9b2a4);f.box(wood,-W+.3,W-.3,top-.04,top,-1.15,-.45);for(let i=0,n=low?5:9;i<n;i++){const u=-W+.9+(2*W-1.8)*i/(n-1),q=f.at(u,V+.05,-1.55-.12*(i%2));if(!low){f.box(dark,u-.26,u+.26,top+.10,top+.42,-.72,-.69);f.box(dark,u-.05,u+.05,top,top+.12,-.74,-.68);f.box(dark,u-.03,u+.03,V+.05,top-.04,-1.1,-1.04)}
     if(i%4!==2)k.person(q[0],q[1],q[2],true,f.yaw+.3*(((i*.618)%1)-.5));else if(!low){f.box(dark,u-.24,u+.24,V+.46,V+.53,-1.8,-1.35);f.box(dark,u-.22,u+.22,V+.56,V+1.05,-1.86,-1.80);f.box(dark,u-.03,u+.03,V+.1,V+.46,-1.6,-1.54)}}}
   for(let i=0,n=low?3:7;i<n;i++){const u=-W+1.2+1.62*i+.4*((i*.618)%1),q=f.at(u,.1,-.9-2.6*((i*.382)%1));k.person(q[0],q[1],q[2],i%3===1,f.yaw+2.2*(((i*.754)%1)-.5))}
   // The flight of steps inside, seen through the glass at the right.
   for(let i=0;i<(low?5:14);i++)f.box(paint('steel',0x2f7f86),W-1.5,W-.4,.1+V*(i+1)/15-.05,.1+V*(i+1)/15,-1.2-.27*i-.27,-1.2-.27*i,'');for(const u of [W-1.52,W-.4])B.bar(paint('steel',0x2f7f86),f.at(u,.1,-1.1),f.at(u,V,-5.1),.05,.22)
   B.pipe(paint('steel',0xb9bdbd),[f.at(-W-.4,0,-7),f.at(-W-.4,h+4.6,-7)],.03,5);for(const v of [2.4,3.2,4.0])B.bar(paint('steel',0xb9bdbd),f.at(-W-.75,h+v,-7),f.at(-W-.05,h+v,-7),.02,.02)
   k.shades.push((X,Y,Z)=>{const dx=X-f.x,dz=Z-f.z,C=cos(f.yaw),S=sin(f.yaw),u=C*dx-S*dz,o=S*dx+C*dz;return abs(u)<W-.02&&o<-.13&&o>-D+.04&&Y>.05&&Y<h-.02?.16+.62*Math.exp(o/2.2):undefined})
   for(const [p,q,u] of [[-W-.05,3.13,2],[3.13,W+.05,8.45]] as const)cloth.quad(f.at(p,2.92,.14),f.at(q,2.92,.14),f.at(q,V+.10,.14),f.at(p,V+.10,.14),'wall',u) // Two runs, so that the name does not end at a post.
   const n=low?8:18,G=R+.1,line:[number,number][]=[[0,0],[2*W+.3,0]];for(let i=0;i<=n;i++){const t=1-2*i/n;line.push([W+.15+(W+.15)*t,.12+G*(1-abs(t)**2.25)])}const o=f.at(-W-.15,h-.12,.26),d=f.way(1,0);cloth.plane(o,[d[0],d[2]],2*W+.3,G+.14,'gable',line)
  }
  // Hired tents: portals every five metres, cloth welded from lengths and lapped at the posts, some of it older than the rest. The one at the corner
  // stands with its foot at the sand and has two bays open, one sees the dark in it and the posts (photographs 0127 and 0191).
  const tent=(x:number,z:number,yaw:number,wide:number,long:number,eave:number,sides:Tent['sides'],near=false)=>{const at=new Face(b,x,0,z,yaw).at(0,0,-long/2);pavilion(w.k,{x:at[0],z:at[2],yaw:yaw-PI/2,ground:rise(x,z),long,wide,eave,rise:wide*.2,sides,tones:[0xf1f1ec,0xe9e9e2,0xf4f3ee],folds:near?.9:0,welds:near,inner:0x8f908b,under:false})}
  tent(-46.2,73.4,.03,9.5,25,3.4,['white','open',['white','open','white','window','white'],['white','open']],true);tent(58.6,91,.62,6,9,2.7,['white','white',['open','white'],['open']]);tent(-20,120,PI/2,20,24,4,['white','white','window','white']);tent(26,121,PI/2,18,14,3.6,['white','white','window','white'])
  w.end('Tents')
  {const k=new Face(b,-60.5,rise(-60,88),84,PI*.93);{// A steel box as ships carry them: rails and posts round sheets that are folded every hand and a half, a hatch cut into its long side.
    const red=paint('sheet',0x8a2622),edge=paint('steel',0x6d1a18);k.box(red,-3.12,3.12,.1,2.5,-5.94,-.06,'b');for(const u of [-3.2,3.06])for(const o of [-6,-.14])k.box(edge,u,u+.14,0,2.6,o,o+.14,'');for(const v of [0,2.48])for(const o of [-6,-.12])k.box(edge,-3.2,3.2,v,v+.12,o,o+.12,'');for(const v of [0,2.48])for(const u of [-3.2,3.08])k.box(edge,u,u+.12,v,v+.12,-6,0,'')
    if(!low){for(let i=0;i<22;i++)for(const [o0,o1] of [[-.06,-.022],[-5.978,-5.94]] as const)k.box(red,-3.02+.277*i,-2.90+.277*i,.12,2.48,o0,o1,'tb');for(let i=0;i<20;i++)for(const [u0,u1] of [[-3.158,-3.12],[3.12,3.158]] as const)k.box(red,u0,u1,.12,2.48,-5.8+.29*i,-5.68+.29*i,'tb')}
    k.box(paint('render',0x23201e),-1.9,1.9,1.0,2.15,-.03,.0,'k');k.box(paint('zinc',0xb4b8b9),-2.0,2.0,.93,1.0,-.03,.32,'')}k.box(paint('canvas',0xc4312b),-3.4,3.4,2.75,2.85,0,3.6);for(const u of [-3.2,3.2])k.box(frame,u-.04,u+.04,0,2.75,3.4,3.48,'b')}
 }
 // ---- along the rail: photographers on stools, loudspeakers, the crew that rakes and carries, a camera on wheels
 {
  for(let i=0;i<(low?10:34);i++){const s=rail.length*r(),[x,z]=rail.at(s,1.3+1.5*r());if(z>54&&abs(x-ring.gate)<8)continue;const {yaw}=rail.way(s),k=r();if(k<.62)person(x,0,z,r()<.35,yaw+PI+(r()-.5)*.8);else if(k<.86)b.slab(black(),x,.36,z,.55,.72,.5,'b');else b.slab(paint('fibre',[0x2b2d30,0xd9d8d2,0x1b7f8e][floor(r()*3)]),x,.2,z,.9,.4,.55,'b')}
  // The green masts of the telephone and of the lamps look over the stands to the tops of the wood. Where they stand and how high they are was measured on photograph 99.
  for(const [x,z,top,kind] of [[-63,-66,20.8,0],[61.5,-64,24.4,0],[-71.3,-3,20.1,1],[72,2,20.6,1]] as const)mast(b,x,rise(x,z),z,top,kind,low,r)
  // A fence of split chestnut keeps the people off the lawn.
  const pale=paint('timber',0xc6aa78),line:[number,number][]=[[-58,-94],[-44,-97],[44,-99],[58,-94]];for(let i=1;i<line.length;i++){const [a,c]=line[i-1],[e,g]=line[i],l=hypot(e-a,g-c),n=round(l/(low?.7:.17));for(let k=0;k<n;k++){const x=a+(e-a)*k/n,z=c+(g-c)*k/n,y=rise(x,z),h=1.05+.12*r();b.bar(pale,[x,y,z],[x+.03*(r()-.5),y+h,z],low?.09:.05,.02,false)}}
 }
 yield
 {const l=new Leaves(low,2024,low?.3:.5);garden(sc,b,l,low,rand(1668));if(l.tris){const m=l.build();m.name='Beds at the canal';m.castShadow=false;sc.add(m)}}
 yield
 behind(sc);const row=rowing(sc,low)
 // People on the way along the water and down to it, and on the banks.
 strolls(sc,[{way:[[-62,-188.5],[-30,-187],[0,-186],[30,-187],[62,-189]],n:9,wide:2},{way:[[1.6,-143],[-.8,-160],[0,-184]],n:4,wide:2},{way:[[-104,-28],[-95,-14],[-101,8],[-106,34]],n:4,wide:3}],{low,seed:1682,ground:(x,z)=>rise(x,z)+.03})
 built.things=[...(built.things??[]),...atWork(stage,b,r)]
 const frame=group(root);b.into(frame);settle(frame,{cell:70})
 cloth.into(group(sc));print.into(group(sc))
 built.step=s=>{lapping.value=s[0]/120;row(s[0]/120)};return built
}
const lawn_=-1.45
// The land along the canal as far as the palace, in one piece.
function behind(sc:T.Object3D){
 const {p,c,i}=park(),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);g.computeVertexNormals()
 // Mown grass from so far is not one green: dry patches, clover, the lanes of the mower.
 const lawns=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});lawns.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at3;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nat3=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='varying vec3 at3;float bh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1.,0.)),f.x),mix(bh(i+vec2(0.,1.)),bh(i+1.),f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float green_=smoothstep(.012,.035,diffuseColor.g-diffuseColor.r),big=bn(at3.xz*vec2(.055,.03)),mid=bn(at3.xz*vec2(.24,.10)+7.),small=bn(at3.xz*vec2(1.5,.55));
   diffuseColor.rgb*=mix(.80+.40*mid,.62+.34*big+.26*mid+.20*small,green_);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.g*vec3(.98,.98,.34),green_*.32*smoothstep(.55,.95,mid*.6+big*.5)*smoothstep(-700.,-560.,at3.z));}`)}
 const m=hazed(lawns as unknown as T.MeshStandardMaterial,1.1,1),o=new T.Mesh(g,m);m.customProgramCacheKey=()=>'banks of the canal';;o.name='Park along the canal';o.frustumCulled=false;sc.add(o)
}
// The boats one hires at the head of the canal: two sit in each, one of them pulls a while and then lets it run.
function rowing(sc:T.Object3D,low:boolean){
 const r=rand(1674),P:number[]=[],C:number[]=[],I:number[]=[],box_=(x:number,y:number,z:number,w:number,h:number,d:number,c:readonly number[],nose=1)=>{const o=P.length/3;for(const [a,b,e] of [[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]]){const k=e<0?nose:1;P.push(x+a*w/2*k*(b<0?.8:1),y+b*h/2,z+e*d/2);C.push(...c.map(v=>v*(b<0?.6:1)))}for(const q of [[4,7,6,5],[0,1,2,3],[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4]])I.push(o+q[0],o+q[1],o+q[2],o+q[0],o+q[2],o+q[3])}
 box_(0,.16,-1.3,1.25,.42,1.5,[.30,.27,.20],.15);box_(0,.16,.5,1.35,.42,2.1,[.32,.29,.22]);box_(0,.36,.4,1.1,.04,1.7,[.10,.075,.05])
 for(const [z,c] of [[-.45,[.55,.54,.50]],[.95,[.12,.16,.26]]] as const){box_(0,.72,z,.46,.62,.30,c);box_(0,1.17,z,.21,.27,.23,[.30,.19,.13]);box_(0,.44,z-.35,.40,.18,.6,[.09,.09,.10])}
 for(const s of [-1,1]){const o=P.length/3;for(const [x,y,z] of [[.5,.52,.3],[.5,.57,.3],[2.3,.06,.55],[2.3,.10,.55]]){P.push(s*x,y,z);C.push(.45,.36,.24)}I.push(o,o+2,o+1,o+1,o+2,o+3,o,o+1,o+2,o+1,o+3,o+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);const flat=g.toNonIndexed();flat.computeVertexNormals()
 const all=Array.from({length:low?3:5},(_,k)=>({x:-19+50*((k*.618+.1*r())%1),z:-780-Math.pow((k+.6*r())/5,1.25)*890,yaw:r()*6.283,long:22+30*r(),at:r()*200,pace:.55+.4*r(),bend:(r()-.5)*1.6}))
 const m=new T.InstancedMesh(flat,new T.MeshLambertMaterial({vertexColors:true}),all.length),o=new T.Object3D();m.name='Rowing boats on the canal';m.frustumCulled=false;m.castShadow=false;sc.add(m)
 const go=(t:number)=>{all.forEach((b,k)=>{const a=(t*b.pace+b.at)/b.long,x=b.x+sin(a)*b.long*.32,z=b.z+cos(a)*b.long,pull=.12*sin(t*2.4+k*2),[X,Y,Z,s]=seen(x,-6.62,z+pull);o.position.set(X,Y,Z);o.rotation.set(.012*sin(t*2.4+k*2),Math.atan2(-cos(a)*.32,sin(a)),.02*sin(t*1.1+k));o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(k,o.matrix)});m.instanceMatrix.needsUpdate=true}
 go(0);return go
}
const inner=(x:number,z:number)=>x>box[0]&&x<box[2]&&z>box[1]&&z<box[3]
// The garden front, 2,870 metres from the ring, on its terrace over the park.
const palace=(m:Mark):Mark=>{const x=16,y=23,z=-2812,[X,Y,Z,k]=seen(x,y,z);return {...m,x:X,y:Y,z:Z,s:1,k_:k,murk:1.4}}
export const versailles:Setting={fair:null,whole:s=>whole(s,s),land:{canal:canal(),greens,lawn:0x7c9444,field:0x8c9449,carve:(x,z,y)=>{const e=Math.min(x-box[0],box[2]-x,z-box[1],box[3]-z);return e<5?y:Math.min(y,rise(x,z)-.5*Math.min(1,(e-5)/9))},mark:m=>m.k==='chateau'?palace(m):m,plants:[...trees().map(p=>({...p,on:rise(p.x,p.z)+(p.up??0)-.08})),...avenue()],keep:(x,z,h)=>h>0?hypot(x,z)<440:!inner(x,z)&&!gone(x,z)}}
