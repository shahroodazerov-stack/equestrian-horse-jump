// Chantilly, the ring of the July show on the racecourse as it has stood since 2023: a lawn of 150 by 100 metres
// inside the race track, wine-red boards round it, on the north the flags, both tracks and the whole front of the
// Great Stables, on the east the castle beyond the turn, on the south one open stand with the tents of the traders
// behind it, on the west the long white tent of the guests with its terrace. Everything but the stables and the
// castle is put up in a week and gone in two days. Photographs and measures: arenas/real/chantilly in the project files.
import {floorAt} from '../../content/small'
import {group,rand} from '../mesh'
import {Body,type P3} from './body'
import {castle} from './castle'
import {Cloths} from './chantilly-cloth'
import {box,far,garden,ground,half,near,rise,sandIn,sandOut,trees,turfOut} from './chantilly-plan'
import {houses,town} from './chantilly-town'
import {islandsOf} from './real/islands'
import {apron,stands,tribune} from './chantilly-tribune'
import {ecuries} from './ecuries'
import {Face} from './joinery'
import {live,motor} from './lived'
import {strolls} from './real/passing'
import {Print} from './parts'
import type {Setting} from './places'
import {Leaves} from './planters-leaves'
import {atWork} from './real/ring-crew'
import {flagpoles} from './real/poles'
import type {Built,Stage} from './real/stage'
import {frame,open,pagoda,parasol,pickets} from './real/tent'
import {walk} from './real/terrace'
import {Tiers,black,galv} from './real/tiers'
import {flowers,type Kit} from './rome-timber'
import {paint,settle} from './surfaces'
import * as T from 'three'

const {PI,abs,atan2,ceil,cos,floor,hypot,max,min,round,sin}=Math
// It comes over the racecourse from the west, and every flag of the ring says so.
const WIND=-PI/2-.5
const GATE=40,BOARD=1.04,CREAM=0xd9cdb0,WINE=0x5a1631
type Q=readonly [number,number]
// The rails of the racecourse: a white tube on posts that lean in from outside, so that no jockey hits one.
function course(b:Body,line:readonly Q[],o:{low:boolean,out:number,posts:number,double?:boolean}){
 const white=paint('fibre',0xf0f1ec),post=paint('fibre',o.posts),L=walk(line),step=o.low?9:3,n=round(L.length/step),p=(s:number,y:number,d=0):P3=>{const [x,z]=L.at(s,d);return [x,rise(x,z)+y,z]}
 for(let i=0;i<=n;i++){const s=L.length*i/n;b.pipe(post,[p(s,-.1,o.out*.55),p(s,.75,o.out*.42),p(s,1.16,0)],.035,o.low?3:4);if(i===n)continue;const e=L.length*(i+1)/n;for(const y of o.double?[1.2,.72]:[1.2])b.bar(white,p(s,y),p(e,y),.11,.07,false)}
}
function* whole(stage:Stage):Generator<undefined,Built,undefined>{
 const {sc,root,site,low,guests}=stage,ring=floorAt(site);live(site,low)
 const r=rand(2309),b=new Body(),l=new Leaves(low,61,low?.3:.6),print=new Print(1024,1024),rail=walk(ring.outline!,true),cloth=new Cloths(low),glass=new T.Group(),look={low,r},{flown}=stage
 const person=(x:number,y:number,z:number,sit:boolean,yaw:number)=>{guests.push({x,y,z,yaw,size:.93+.13*r(),width:.86+.2*r(),kind:floor(r()*8),shirt:floor(r()*3),phase:r()*6.283,lean:0,shade:1.14-.28*r(),row:0,seated:sit})}
 const kit:Kit={b,l,glass,low,r,person}
 ground(sc,rail,low)
 // The path at the foot of the stables, and the lane of the grooms.
 strolls(sc,[{way:[[-131.4,43],[-126.4,0.8],[-121.3,-42],[-116.2,-85],[-111,-128]],n:14,wide:2.2},{way:[[-118,57.6],[-69,65],[-44,86],[0,89],[27.5,87.5]],n:8,wide:2.6}],{low,seed:2309,ground:(x,z)=>rise(x,z)+.03})
 yield
 // ---- the boards: cloth over frames of three metres and a half, none of them quite in line with the next
 const board=(p:Q,q:Q,what:string,u0:number,back=true)=>{
  const L=hypot(q[0]-p[0],q[1]-p[1]),n=ceil(L/3.45),d:Q=[(q[0]-p[0])/L,(q[1]-p[1])/L],out:Q=[-d[1],d[0]];let shift=.05*(r()-.5)
  for(let i=0;i<n;i++){const s=L*i/n,e=L*(i+1)/n,k0=shift,k1=shift=.09*(r()-.5),h=BOARD+.02*(r()-.5),a:P3=[p[0]+d[0]*s-out[0]*k0,.03,p[1]+d[1]*s-out[1]*k0],c:P3=[p[0]+d[0]*e-out[0]*k1,.03,p[1]+d[1]*e-out[1]*k1]
   cloth.quad(a,c,[c[0]+out[0]*-.05,h,c[2]+out[1]*-.05],[a[0]+out[0]*-.05,h,a[2]+out[1]*-.05],what,u0+s)
   if(back)cloth.quad(c,a,[a[0],h,a[2]],[c[0],h,c[2]],what,u0+L-s);const m=black();b.pipe(m,[[a[0]-out[0]*.09,0,a[2]-out[1]*.09],[a[0]-out[0]*.09,h+.03,a[2]-out[1]*.09]],.022,low?3:4);if(!low)b.bar(m,[a[0]-out[0]*.09,.55,a[2]-out[1]*.09],[a[0]-out[0]*.55,.02,a[2]-out[1]*.55],.025,.025,false)}
 }
 const e=.45,W=-half-e,E=half+e,N=near+e,F=far-e
 board([W,N],[W,F],'far',4);board([W,F],[E,F],'ring',11);board([E,F],[E,N],'south',0);board([E,N],[GATE+2.7,N],'ring',20);board([GATE-2.7,N],[W,N],'far',17)
 // The gate: two leaves of tube with cloth, one of them open, and the lane of rails that leads to it from the warm-up.
 for(const [x,yaw] of [[GATE-2.6,-1.9],[GATE+2.6,PI+1.75]] as const){const f=new Face(b,x,0,N,yaw),m=galv();for(const v of [.15,1.1])b.pipe(m,[f.at(0,v),f.at(2.5,v)],.022,low?3:5);for(const u of [0,1.25,2.5])b.pipe(m,[f.at(u,.05),f.at(u,1.12)],.022,low?3:5);const a=f.at(.05,.2),c=f.at(2.45,.2);cloth.quad(a,c,[c[0],1.05,c[2]],[a[0],1.05,a[2]],'far',9);cloth.quad(c,a,[a[0],1.05,a[2]],[c[0],1.05,c[2]],'far',14)}
 const planks=(p:Q,q:Q)=>{const L=hypot(q[0]-p[0],q[1]-p[1]),f=new Face(b,p[0],0,p[1],atan2(-(q[1]-p[1]),q[0]-p[0])),n=max(1,round(L/2.6)),y=(u:number)=>{const [x,,z]=f.at(u,0);return rise(x,z)}
  for(let i=0;i<=n;i++){const u=L*i/n,k=.85+.3*r();b.hue=[k,k*.98,k*.94];const a=f.at(u,y(u)-.2),c=f.at(u,y(u)+1.28);b.pipe(paint('timber',0x8a6238),[a,c],.055,low?4:7)
   if(i<n)for(const v of [.45,.82,1.16]){const e=L*(i+1)/n,k=.82+.34*r();b.hue=[k,k*.97,k*.92];b.bar(paint('timber',0x93693d),f.at(u-.05,y(u)+v+.02*(r()-.5),.07),f.at(e+.05,y(e)+v+.02*(r()-.5),.07),.04,.13,false)}}b.hue=undefined}
 for(const [p,q] of [[[36.6,63],[36.6,84]],[[43.4,63],[43.4,88]],[[43.4,88],[70,92]],[[36.6,84],[30,96]],[[30,96],[64,118]],[[-57.5,57],[-57.5,-66]],[[-57.5,-66],[-55,-88]]] as [Q,Q][])planks(p,q)
 yield
 // ---- north: the flags of the nations along the boards, then both tracks and the stables
 {const at:P3[]=[];for(let z=54,i=0;z>-88;z-=4.05+.25*(r()-.5),i++)at.push([-53.6+.25*(r()-.5),rise(-53.6,z),z]);flagpoles(b,print,at,{...look,h:6.7,w:2.35,turn:WIND,force:1.62,flown,first:3})}
 course(b,sandIn,{low,out:1,posts:0xe9eae4});course(b,sandOut,{low,out:-1,posts:0x2f6a45,double:true});course(b,turfOut,{low,out:-1,posts:0xe9eae4})
 yield
 ecuries(b,print,low,.75);yield
 castle(group(sc),low);yield
 tribune(b,low);houses(b,rise,low,rand(1846));yield
 // ---- west: the tent of the guests. Its long side stands open to the ring, dark inside, a floor of planks half a metre up.
 {
  const x0=-46,x1=8,z0=63.2,z1=83.2,cx=(x0+x1)/2,h=4.1,rise_=3.7,F_=.55,f=frame(b,cx,0,(z0+z1)/2,PI,x1-x0,z1-z0,{...look,h,rise:rise_,bay:5.4,floor:F_,wall:0x3f1322}),deck=paint('timber',0x9a7450)
  b.quad(deck,[x0,F_,z1],[x1,F_,z1],[x1,F_,z0-.05],[x0,F_,z0-.05],[1,0,0]);cloth.quad([x1,.02,z0-.08],[x0,.02,z0-.08],[x0,F_+.72,z0-.08],[x1,F_+.72,z0-.08],'plain')
  b.quad(paint('render',0x2a2325),[x0,h-.05,z0+2],[x1,h-.05,z0+2],[x1,h+rise_-.5,(z0+z1)/2],[x0,h+rise_-.5,(z0+z1)/2],[1,0,0]);void f
  // Its gable looks over the terrace, with the horse in ink on it; the other one is plain cloth with a door.
  const w=z1-z0+.7,H=h+rise_;cloth.plane([x1+.06,0,z1+.35],[0,-1],w,H*.985,'gable',[[0,0],[w,0],[w,h],[w/2,H],[0,h]]);b.quad(paint('canvas',0xefefea),[x0-.02,0,z0],[x0-.02,0,z1],[x0-.02,h,z1],[x0-.02,h,z0]);b.tri(paint('canvas',0xefefea),[x0-.02,h,z0],[x0-.02,h,z1],[x0-.02,H,(z0+z1)/2]);b.slab(paint('render',0x1d191b),x0-.04,1.4,z0+5,.06,2.2,2.4)
  b.tri(paint('canvas',0xd9d8d2),[x1-.05,h,z0],[x1-.05,h,z1],[x1-.05,H,(z0+z1)/2]);b.quad(paint('canvas',0xc9c8c2),[x1-.05,F_,z0],[x1-.05,F_,z1],[x1-.05,h,z1],[x1-.05,h,z0])
  // Round tables with white cloths, chairs, and whoever has been asked to lunch. Some stand at the rail with a glass.
  const linen=paint('canvas',0xf0ede4),chair=paint('timber',0xc9a873),rows=low?2:4
  for(let i=0,n=low?9:13;i<n;i++)for(let j=0;j<rows;j++){
   if(r()<.10)continue;const x=x0+2.6+(x1-x0-5.2)*i/(n-1)+.5*(r()-.5),z=z0+2.6+j*4.1+.5*(r()-.5);b.turn(linen,x,z,[[.86,F_+.05],[.80,F_+.5],[.78,F_+.74],[0,F_+.75]],low?6:12)
   const s=5+floor(3*r()),a0=6*r();for(let k=0;k<s;k++){const a=a0+k*2*PI/s,X=x+1.18*sin(a),Z=z+1.18*cos(a);if(!low){const g=new Face(b,X,F_,Z,a+PI);g.box(chair,-.21,.21,.42,.46,-.2,.2);g.box(chair,-.21,.21,.46,.94,-.21,-.18)}if(r()<(j?.55:.82))person(X,F_,Z,true,a+PI+(r()-.5)*.5)}
   if(!low&&j<2){b.turn(paint('glass',0xc4d3d2),x+.2,z,[[.05,F_+.76],[.06,F_+.95],[.02,F_+1.08]],6);flowers(kit,x,F_+.86,z,.2,.16,.2)}
  }
  for(let x=x0+1;x<x1-1;x+=(low?3.2:1.15)*(.5+r()))if(r()<.62)person(x,F_,z0+.75+.5*r(),false,PI+(r()-.5)*.7)
  for(let i=0;i<=10;i++){const x=x0+(x1-x0)*i/10;b.slab(paint('fibre',0x1c1a1b),x,h-.55,z0+1.2,.3,.3,.3)}
  const white=paint('fibre',0xf1f0eb);for(let i=0;i<4;i++){const x=x0+7+13*i;b.turn(white,x,z0-1.0,[[.24,.02],[.33,.42],[.35,.46],[.29,.44]],low?6:12);l.dome('box',[x,.82,z0-1.0],[.34,.42,.34],low?8:26,.26,{from:-.6})}
 }
 yield
 // ---- the terrace beside it: a low white deck behind garden pales, umbrellas, tables, and a border the florists filled in a day
 {
  const x0=9.6,x1=34.6,z0=62.6,z1=83,Y=.28,deck=paint('timber',0xb08a5e),edge=paint('fibre',0xe9e8e2)
  b.quad(deck,[x0,Y,z1],[x1,Y,z1],[x1,Y,z0],[x0,Y,z0],[1,0,0]);for(const [p,q] of [[[x1,z0],[x0,z0]],[[x1,z1],[x1,z0]]] as [Q,Q][])b.quad(edge,[p[0],0,p[1]],[q[0],0,q[1]],[q[0],Y+.02,q[1]],[p[0],Y+.02,p[1]])
  pickets(b,[x1,z0+.1],[x0,z0+.1],{...look,y:Y});pickets(b,[x1-.1,z1],[x1-.1,z0],{...look,y:Y})
  const table=(x:number,z:number,n:number)=>{b.turn(paint('timber',0xa67c4e),x,z,[[.07,Y],[.07,Y+.70],[.55,Y+.71],[.55,Y+.75],[0,Y+.75]],low?6:10);const a0=6*r();for(let k=0;k<n;k++){const a=a0+k*2*PI/n,X=x+.95*sin(a),Z=z+.95*cos(a),g=new Face(b,X,Y,Z,a+PI);g.box(paint('timber',0xc2976a),-.24,.24,.40,.45,-.24,.24);if(!low)g.box(paint('timber',0xc2976a),-.24,.24,.45,.86,-.26,-.21);if(r()<.72)person(X,Y,Z,true,a+PI+(r()-.5)*.6)}}
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=x0+3.4+i*6.1+1.2*(r()-.5),z=z0+4+j*6.2+1.2*(r()-.5),shut=r()<.3;parasol(b,x,Y,z,{...look,size:1.75,shut});table(x+.8,z+.7,3+floor(2*r()))}
  for(let i=0;i<(low?14:46);i++)person(x0+1+(x1-x0-2)*r(),Y,z0+.9+(r()<.5?.8*r():18*r()),false,r()<.6?PI+(r()-.5):6.3*r())
  // Balls of box and geraniums in white tubs, more of them and hydrangeas at the foot of the pales.
  const C=(r_:number,g:number,b_:number)=>new T.Color(r_,g,b_),red=C(1.1,.13,.10),pink=C(1.15,.45,.70),white=C(1.1,1.08,1.02);
  const tub=paint('fibre',0xf0efe9);for(let i=0;i<(low?9:17);i++){const x=x0+.8+(x1-x0-1.6)*i/(low?8:16)+.3*(r()-.5),z=z0+.75,k=r();b.turn(tub,x,z,[[.19,Y],[.27,Y+.36],[.29,Y+.4],[.24,Y+.38]],low?5:10);if(k<.5)l.dome('box',[x,Y+.68,z],[.33,.36,.33],low?8:26,.24,{from:-.6});else{const q=[red,red,pink][floor(r()*3)];l.dome('geranium',[x,Y+.50,z],[.40,.30,.40],low?5:12,.30,{from:-.2,shade:.5});l.dome('geranium',[x,Y+.60,z],[.38,.28,.38],low?4:12,.24,{from:.0,bloom:true,tints:[q,q,white],shade:.7})}}
  for(let i=0,n=low?11:26;i<n;i++){const x=x0+.4+(x1-x0-.8)*(i+.5)/n,z=z0-.42,t=[red,red,pink,white][floor(r()*4)];l.dome('geranium',[x,.16,z],[.52,.34,.36],low?4:9,.32,{from:-.1,shade:.45});l.dome(r()<.7?'geranium':'hydrangeas',[x,.26,z],[.50,.32,.34],low?4:9,.26,{from:.05,bloom:true,tints:[t,t,white],shade:.66})}
 }
 yield
 // ---- south: one stand of nine low rows with seats the colour of sand, wine-red cloth along its back. A head over the cloth
 // of the last row is as high as the lorry behind it: the peaks of the tents look over it by a metre or two (photographs of 2025)
 const t=new Tiers(stage,{x:53.4,z:-19,yaw:-PI/2},5),rows=9,tread=.78,up=.245,x0=-26,x1=26,y0=.42,z0=-1.5
 {
  const edges=[x0,-13.2,0,13.2,x1],top=y0+up*(rows-1),back=z0-rows*tread
  t.rows({edges,aisle:1.2,gap:low?1.06:.52,tier:{z:z0,y:y0,rows,tread,rise:up},colour:()=>CREAM,shell:true,whole:4,full:(x,j)=>abs(x)>22&&j>6?.6:.90,hoops:0,deck:0x6f675c,ends:true})
  b.quad(paint('timber',0x857d70),t.world([x0,y0,-.25]),t.world([x1,y0,-.25]),t.world([x1,y0,z0]),t.world([x0,y0,z0]));cloth.quad(t.world([x0,0,-.24]),t.world([x1,0,-.24]),t.world([x1,y0-.02,-.24]),t.world([x0,y0-.02,-.24]),'plain')
  // The cloth behind the last row, a rail of steps down either end as one sees it from the ring.
  // The day comes through it from behind, so from the ring it is a brighter red than the boards, slack between its ties and in folds.
  {const m=paint('canvas',0x6e2140),n=low?26:104,at=(i:number,h:number):P3=>t.world([x0+(x1-x0)*i/n,top+h*(1.12-(i%4===2?.035:0)),back+.05+(i%2?.045:0)*(1-.5*h)]);for(let i=0;i<n;i++){const k=.80+.34*r()+(i%2?.08:0);b.hue=[k,k*.98,k];b.leaf(m,at(i,0),at(i+1,0),at(i+1,1),at(i,1))}b.hue=undefined}
  cloth.quad(t.world([x1,.3,back-.03]),t.world([x0,.3,back-.03]),t.world([x0,top+1.12,back-.03]),t.world([x1,top+1.12,back-.03]),'plain',9)
  for(const x of [x0,x1])for(let j=0;j<rows;j++)t.guard([x,y0+up*j,z0-tread*j+.02],[x,y0+up*j,z0-tread*(j+1)],1.08,{bars:low?9:.16,every:.8});for(const x of low?[x0,x1]:[x0,-13.2,0,13.2,x1])t.scaffold([x,z0],[x,back],q=>y0-.2+up*floor(q*(rows-1)),{bay:1.8,lift:1.6});t.scaffold([x0,back+.1],[x1,back+.1],()=>top-.2,{bay:low?7.8:2.6})
  for(const x of [-13.2,13.2]){t.stair([x,0,back-3.6],[x,top,back-.05],1.4);}
  // Nobody stands before the first row: on photograph 626 its heads come straight up behind the board. A steward and a late comer or two walk there.
  for(let i=0;i<(low?3:7);i++)t.person(x0+53*r()-1,0,.15-.0-.05*r()>9?0:-.02,false)
  t.shells();t.end()
  // White poles behind the last row, a flag on each, and the same on the ground before the big tent.
  const at:P3[]=[];for(let x=x1-1;x>x0;x-=3.15+.3*(r()-.5)){const p=t.world([x,0,back-.45]);at.push([p[0],0,p[2]])}flagpoles(b,print,at,{...look,h:7.1,w:1.62,turn:WIND,force:.82,flown,first:9,foot:.3})
 }
 yield
 // ---- both ends of the stand: a big tent with a drawn-up roof, by the gate for the riders who wait, by the castle for a bar
 for(const [x,z,s] of [[63.5,17.5,13],[64.5,-59.5,13]] as const){
  open(b,x,rise(x,z)-.02,z,PI/2,s,s-1,{...look,h:3.15,rise:5.6,bays:3,welds:true});for(let i=0;i<(low?10:34);i++){const X=x+(r()-.5)*(s-2),Z=z+(r()-.5)*(s-2);person(X,rise(X,Z),Z,false,r()<.7?-PI/2+(r()-.5):6.3*r())}
  for(let i=0;i<4;i++){const X=x+(r()-.5)*(s-3),Z=z+(r()-.5)*(s-3),y=rise(X,Z);b.turn(paint('canvas',0xf0ede4),X,Z,[[.36,y],[.33,y+1.06],[.36,y+1.1],[0,y+1.11]],low?6:12)}
 }
 for(let i=0;i<8;i++){const x=54.6+3.3*(i%2)+r(),z=-48.4-3.3*floor(i/2)+r();parasol(b,x,rise(x,z),z,{...look,size:1.7,shut:r()<.15})}
 for(let i=0;i<(low?16:58);i++){const z=-47-24*r(),x=51.6+(i%3?1.2*r():9*r());person(x,rise(x,z),z,i%5===4,-PI/2+(r()-.5)*.8)}
 for(let i=0;i<(low?22:92);i++){const z=8.5+48*r(),x=51.5+(i%3?1.2:4.6)*r();person(x,0,z,false,-PI/2+(r()-.5)*.8)}
 yield
 // ---- the street of the traders behind the stand: planks underfoot, tents of five metres with a high peak on either side
 {
  const m=paint('timber',0xbd9566);for(let i=0;i<(low?8:44);i++){const n=low?8:44,z=42-108*i/n,h=108/n,k=.85+.25*r();b.hue=[k,k*.99,k*.96];const y=(x:number)=>rise(x,z)+.09;b.quad(m,[75.2,y(75),z],[80.8,y(81),z],[80.8,y(81),z-h+.02],[75.2,y(75),z-h+.02],[1,0,0])}b.hue=undefined
  for(const [x,yaw,from] of [[70.6,PI/2,40],[84.4,-PI/2,41.5]] as const)for(let i=0;i<(x<80?20:19);i++){
   if(r()<(x<80?.03:.10))continue;const near=x<80,z=from-(near?5.12:5.35)*i-(i>(near?10:9)?2.4:0),w=near?4.95:4.9,y=rise(x,z);pagoda(b,x,y,z,yaw,w,{...look,walls:r()<.8?'krl':'k',h:near?2.9:2.45,peak:near?.72+.04*r():.70,curve:2.1,bare:near,curtains:i%3===0});if(low||x>80)continue
   const f=new Face(b,x,y,z,yaw);f.box(paint('timber',0x9c7a52),-1.9,1.9,.02,.9,1.2,1.7,'b');for(let k=0;k<4;k++)f.box(paint('canvas',[0x24324a,0x7d2338,0xd8cdb6,0x3f5a46,0xb98a4d,0x1f2022][floor(6*r())]),-1.8+k*.95,-1.1+k*.95+.1*r(),1.0,1.7+.3*r(),-1.9,-1.7)
  }
  for(let i=0;i<(low?20:120);i++){const z=42-106*r(),x=75.4+5.2*r();person(x,rise(x,z)+.09,z,false,(r()<.5?0:PI)+(r()-.5)*.9)}
 }
 yield
 // ---- east: people at the boards, the flags, the judges on their platform, the open tent, a screen at the corner
 {
  const at:P3[]=[];for(let x=-48;x<54;x+=4.95+.4*(r()-.5))at.push([x,rise(x,far-3.4),far-3.4]);flagpoles(b,print,at,{...look,h:8.8,w:1.95,turn:WIND,force:.82,flown,first:15})
  // They stand by the bar and in twos and threes, and long stretches of the board are empty (photograph 548).
  const knots=Array.from({length:low?9:26},()=>-45+99*r()**.6);for(let i=0;i<(low?26:120);i++){const x=knots[floor(r()*knots.length)]+1.5*(r()-.5)*(1+r());const z=far-1.15-2.6*r()*r()-(i%7?0:4*r());person(x,rise(x,z),z,false,(r()-.5)*.8)}
  // A terrace with a bar: a white frame tent open to the ring, a second one behind it, two broad parasols, tables and lamps.
  const X=42.4,Z=far-18,bar=paint('timber',0x5b3a24),oak=paint('timber',0x9a7a55),y0=rise(X,Z)
  frame(b,X,y0,Z,0,17,13,{...look,h:2.75,rise:3.1,bay:5.7,open:'fk'});frame(b,46.6,rise(46.6,Z-12)-.05,Z-12,0,9,10,{...look,h:3.1,rise:3.4,bay:4.5,open:'k'})
  for(const u of [-8.3,-2.8,2.8,8.3]){const x=X+u;b.pipe(paint('canvas',0xd8cdb6),[[x,y0,Z+6.4],[x,y0+2.7,Z+6.4]],.17,low?4:7)}
  {const f=new Face(b,X-1,y0,Z-3.2,0);f.box(bar,-3.2,3.2,0,1.12,-.7,0,'kb');f.box(oak,-3.4,3.4,1.12,1.18,-.85,.15,'');f.box(bar,-3,3,1.5,2.35,-1.5,-1.2,'kb');if(!low)for(let i=0;i<34;i++){const u=-2.8+5.6*r();b.turn(paint('glass',[0x3c5a34,0x7a5a24,0xc8ccc4][floor(3*r())]),...((p:P3)=>[p[0],p[2]] as const)(f.at(u,0,-1.3)),[[.04,y0+2.35],[.04,y0+2.55],[.015,y0+2.62],[.015,y0+2.68]],5)}}
  for(let i=0;i<(low?14:52);i++){const x=X+15*(r()-.5),z=Z+6.2-10*r()**1.4;person(x,rise(x,z),z,i%3<2,(r()-.5)*1.6)}
  for(const [x,z,R] of [[27.6,far-7.6,2.35],[31.2,far-8.4,2.3]] as const){parasol(b,x,rise(x,z),z,{...look,c:CREAM,size:R,h:2.75});for(let k=0;k<2;k++){const u=x-1.3+2.5*k,v=z+1.3-1.5*r(),y=rise(u,v);b.slab(oak,u,y+.72,v,1.9,.06,.8);for(const s of [-1,1])b.slab(oak,u+s*.75,y+.35,v,.08,.7,.6,'tb');for(let i=0;i<(low?1:4);i++)person(u-.7+.45*i,y,v+(i%2?-.75:.75),true,i%2?0:PI)}}
  // Wooden masts with a cord of bulbs from one to the next.
  if(!low){const at:P3[]=[[22,0,far-6.2],[30,0,far-11.5],[34.2,0,far-10.8],[52.4,0,far-10.6],[58,0,far-7]].map(([x,,z]):P3=>[x,rise(x,z),z]);at.forEach((p,i)=>{b.pipe(oak,[p,[p[0],p[1]+3.7,p[2]]],.05,5);const q=at[i+1];if(!q)return;const n=max(5,round(hypot(q[0]-p[0],q[2]-p[2])/.9)),P=(k:number):P3=>{const t=k/n;return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+3.6-3.2*t*(1-t),p[2]+(q[2]-p[2])*t]};for(let k=0;k<n;k++){b.bar(black(),P(k),P(k+1),.02,.02,false);const [x,y,z]=P(k+.5);b.slab(paint('fibre',0xf4efdf),x,y-.07,z,.08,.11,.08)}})}
 }
 {
  // The judges sit on scaffolding at the corner by the stand, under two white peaks of four metres, white boards round their feet.
  const f=new Face(b,58.2,0,far+5.6,-.86),Y=1.9,white=paint('fibre',0xf1f1ee),skirt=paint('canvas',0xe9e9e5),sit=(u:number,o:number,s:boolean)=>{const p=f.at(u,Y,o);person(p[0],p[1],p[2],s,-.86+(r()-.5)*.5)}
  f.box(paint('timber',0x8f7a5c),-4.15,4.15,Y-.14,Y,-4.5,0,'');f.box(skirt,-4.2,4.2,.02,Y-.02,-4.5,.03,'kb')
  for(const s of [-1,1]){const p=f.at(s*2.05,Y,-2.15);pagoda(b,p[0],Y,p[2],-.86,4.05,{...look,walls:'k',h:2.3,peak:.80,curtains:true})}f.box(paint('glass',0xc9d6d6),-3.95,3.95,Y+.08,Y+.9,-.25,-.22,'b');f.box(white,-4.0,4.0,Y+.9,Y+.95,-.28,-.18,'');f.box(white,-3.7,3.7,Y+.70,Y+.74,-1.5,-.75,'')
  for(let i=0;i<7;i++){sit(-3.4+i*1.12,-1.8-.5*r(),i<5);if(i<5)f.box(black(),-3.6+i*1.4,-3.2+i*1.4,Y+.74,Y+1.02,-1.2,-1.17,'b')}
  cloth.quad(f.at(-1.0,.55,.05),f.at(1.0,.55,.05),f.at(1.0,1.3,.05),f.at(-1.0,1.3,.05),'name')
  for(let k=0;k<7;k++)f.box(paint('steel',0x9a9ea0),2.4,3.4,Y-.27*(k+1),Y-.27*(k+1)+.04,-4.8-.28*(k+1),-4.5-.28*(k+1),'')
 }
 const sx=-57.5,sz=-97.5,yaw=.66,built:Built={screens:[{x:sx+.12*sin(yaw),y:6.1,z:sz+.12*cos(yaw),yaw,w:7.4,h:4.2}]}
 {const f=new Face(b,sx,rise(sx,sz),sz,yaw),k=black();f.box(k,-3.85,3.85,3.75,8.45,-.45,.02,'');f.box(k,-.45,.45,0,3.8,-.7,-.1,'');f.box(paint('steel',0x2a2d30),-2.6,2.6,.02,.75,-2.6,.6,'b');for(const s of [-1,1])b.bar(k,f.at(s*2.4,.7,-.4),f.at(s*.4,3.6,-.4),.12,.12)}
 yield
 // ---- what lies about: loudspeakers on tripods, photographers, buckets, the tractor of the course, a car on show
 {
  for(const [x,z] of [[-52.8,41.5],[-52.6,-8],[-52.8,-54],[51.6,18],[51.4,-46],[-30,far-2.3],[34,far-2.4],[-40,61.7]]){const y=rise(x,z);for(let k=0;k<3;k++)b.pipe(black(),[[x+.42*cos(k*2.09),y,z+.42*sin(k*2.09)],[x,y+1.0,z]],.018,3);b.pipe(black(),[[x,y+.7,z],[x,y+1.75,z]],.02,4);b.slab(black(),x,y+2.05,z,.36,.62,.34)}
  for(let i=0;i<(low?18:70);i++){const z=56-138*r(),x=-51.6-2.6*r();person(x,rise(x,z),z,r()<.12,PI/2+(r()-.5)*.9)}
  for(let i=0;i<(low?8:30);i++){const s=rail.length*r(),[x,z]=rail.at(s,3.1+.7*r());if(abs(x-GATE)<7&&z>50||z>58)continue;b.slab(paint('fibre',[0x2b2d30,0xd9d8d2,0x7a1f3b,0x3c4f63][floor(r()*4)]),x,rise(x,z)+.2,z,.7,.42,.5,'b')}
  for(let i=0;i<(low?10:38);i++){const x=38+30*r(),z=66+24*r(),q=6.3*r();/* Nobody stands in the lane of the riders. */if(x>GATE+4)person(x,rise(x,z),z,false,q)}
  motor(b,-11.5,0,-84.6,.30,0x4a4f4e,1);const f=new Face(b,-7.4,0,-86.8,.1);cloth.quad(f.at(-.7,.05,.02),f.at(.7,.05,.02),f.at(.7,2.1,.02),f.at(-.7,2.1,.02),'name')
  // The deer of rusty plate that watches over the terrace is cut from one sheet.
 }
 yield
 // The pool between the fences: a blue skin over a kerb of planks, full to a hand below it.
 for(const o of islandsOf(stage.c)){const w=o.bed.pool;if(!w)continue;const f=new Face(b,o.x,rise(o.x,o.z),o.z,o.ry),skin=paint('fibre',0x3f86c6),L=w.l,D=w.d
  f.box(paint('glass',0x2c6ea6),-L,L,0,.10,-D,D,'b');for(const [u0,u1,o0,o1] of [[-L-.22,L+.22,D,D+.22],[-L-.22,L+.22,-D-.22,-D],[-L-.22,-L,-D,D],[L,L+.22,-D,D]] as const)f.box(skin,u0,u1,0,.17,o0,o1,'b')}
 const things=atWork(stage,b,r)
 const frame_=group(root);b.into(frame_);settle(frame_,{cell:70})
 yield
 if(l.tris){const m=l.build();m.name='Flowers of the show';m.castShadow=false;sc.add(m)}
 cloth.into(group(sc));print.into(group(sc))
 built.things=[...things,{x:-11.5,z:-84.6,r:2.3,h:1.8},{x:-7.4,z:-86.8,r:.8,h:2}];void WINE;void min
 return built
}
const inner=(x:number,z:number)=>x>box[0]&&x<box[2]&&z>box[1]&&z<box[3]
// The front block of the stables, the whole castle and the house of Enghien are built here, from their plans. What stands behind them is the survey's.
const ours=(x:number,z:number)=>x>-160&&x<-30&&z>-568&&z<-455||x>-152&&x<-112&&z>-136&&z<48||x>-240&&x<-185&&z>-80&&z<-20||x>10&&x<122&&z>-652&&z<-594
export const chantilly:Setting={fair:null,whole,land:{plants:trees().map(p=>({up:0,...p})),keep:(x,z,h)=>h>0?!ours(x,z)&&!stands(x,z)&&!town(x,z)&&hypot(x,z)<700:!inner(x,z)&&!garden(x,z)&&!apron(x,z)}}
