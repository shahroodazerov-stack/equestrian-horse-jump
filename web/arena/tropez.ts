// Saint-Tropez, Pampelonne: the ring that is put up each June on a field at the Route de l'Epi, three hundred
// metres from the sea. Measured on the aerial picture of IGN France and on two pictures that the show took from
// the air; docs/venues/saint-tropez.md has the sizes. -z runs to the beach, the road lies on the left (x -28),
// the reeds on the right.
import type {Corner} from '../../content/small'
import {aloft} from './real/aloft'
import {clock} from './real/craft'
import {pleats} from './real/cabins'
import {barrier} from './real/bits'
import {truck} from './real/trailer-truck'
import {garden} from './real/hedge'
import {boats,type Berth} from './real/boats'
import {clear,underway,type Course} from './real/underway'
import {cars,lane} from './real/cars'
import {palms,type Palm} from './real/palms'
import {curtain,deck,dining,front,hall,handrail,lattice,pagoda,parasol,pvc,stairs} from './real/marquee'
import {along,ribbon,type Panel} from './real/ribbon'
import {cable,crane,crewCorner,edge,gear,mike,press,remote,speaker,steward,tap,tv,type Put} from './real/ringside'
import {sails} from './real/sails'
import {hallScreen} from './real/screen'
import {scaffoldStand} from './real/truss'
import {mound,turfed} from './sward'
import {aside,atHome,flat,slabs,under,yard,type Lid} from './real/yard'
import {today,type Stage} from './real/stage'
import {lamp} from '../bulbs'
import type {P3} from './body'
import {herd,schooling} from './far-end'
import {Face} from './joinery'
import {lot,washed} from './lived'
import {cane,type Stand} from './real/cane'
import type {Work} from './parts'
import type {Setting} from './places'
import type {Plant} from '../groves'
import {houseOf,letter} from './sponsors'
import {paint} from './surfaces'
import {panes} from './real/panes'
import {passers} from './real/ways'

const {sin,cos,PI,max,min,round,floor,abs,hypot}=Math
type Green=ReturnType<typeof garden>
const navy=0x1a2747,wine=0x6f1a2c,sea=-3.4
const planks=()=>paint('timber',0xe4e0d5),/* dull sheet: in the low sun a glossy one was beige */blue=()=>paint('fibre',navy),brown=()=>paint('timber',0x7a5233),honey=()=>paint('timber',0xbd9562),white=()=>paint('steel',0xf3f3ef),steel=()=>paint('zinc',0xaeb4b6)
const grey=(t:number):P3=>[t,t,t]

// ---------------------------------------------------------------- the ground
function ground(k:Work,s:Stage){
 const {b}=k,P=planks()
 // White boards along the stand, across the end and round the tents, laid crosswise and never washed twice alike.
 const boards=(pts:Corner[],y:number,yaw=0)=>slabs(b,P,pts,y,{w:2.4,d:.6,yaw,tone:(i,j)=>{const t=.86+.14*lot([i,j,1])-(lot([i,j,2])<.08?.12:0);return [t,t*(.985-.02*lot([i,j,3])),t*(.95-.04*lot([i,j,3]))]}})
 boards([[-20.3,60],[-20.3,-14],[-17.75,-14],[-17.75,60]],.06);boards([[-19.9,-14],[-19.9,-60],[-17.0,-60],[-17.0,-15]],.05);boards([[-17.0,-26.5],[-17.0,-43.6],[24,-43.6],[24,-26.5]],.05,.02)
 // Trodden earth where the lorries and the horses go.
 /* sand seen flat along the ground: with a gloss it had the blue of the sky */const E=paint('fibre',0xb3a07e);slabs(b,E,[[-28,112],[-28,61],[-20.4,61],[-20.4,78.4],[31,78.4],[33,112]],.02,{w:5.2,d:4.1,yaw:.3,tone:(i,j,x)=>grey(.88+.16*lot([i,j,4])+.05*sin(x*.4))});slabs(b,E,[[29.4,78],[29.4,-36],[34.6,-36],[34.6,78]],.02,{w:4.6,d:5.2,yaw:.1,tone:(i,j)=>grey(.82+.2*lot([i,j,5]))})
 // The way to the beach under the blue gate, pale sand trodden hard.
 slabs(b,paint('fibre',0xcfc3a8),[[-17.9,-60],[-19.3,-84],[-19.6,-128],[-12.6,-128],[-13.0,-84],[-14.6,-60]],.03,{w:3.2,d:4.4,yaw:.1,tone:(i,j)=>grey(.88+.14*lot([i,j,14]))})
 // The gravel of the car park between strips of dry grass.
 slabs(b,paint('concrete',0xb9ad97),[[-7,-60],[-7,-138],[34,-138],[34,-36],[-7,-41]],.015,{w:6.4,d:5.2,yaw:.12,tone:(i,j,x,z)=>grey(.86+.14*lot([i,j,6])+.05*sin(x*.7+z*.05))})
 // The ring where they warm up lies behind the tent of the riders: sand that hooves have cut all week.
 mound(aside(s),turfed('gades',{as:'vejer',/* In the evening the pines lay their shade over all of it and the sky alone lights it. */bare:s.evening?0xf2cb92:0xc4b18c,dim:s.evening?1.6:1,wild:0,scar:[-6,94,900,900]}),{x0:-25.6,x1:16.6,z0:79.2,z1:108,nx:k.low?12:42,nz:k.low?8:28,h:(x,z)=>.088+.009*sin(x*1.1+z*.4)*sin(z*.9-x*.2),name:'Sand of the warm-up'})
 for(const x of [1.4,17.4])slabs(b,paint('canvas',0x8d8655),[[x-1.1,-66],[x-1.1,-134],[x+1.1,-134],[x+1.1,-66]],.03,{w:2.2,d:1.7,tone:(i,j)=>[.8+.4*lot([i,j,7]),.82+.32*lot([i,j,8]),.7+.4*lot([j,i,7])]})
 // The red court of the club beyond it, with its lines and green wind nets.
 const C=paint('render',0xa8502f),L=paint('render',0xe9e4da),court=(x0:number,x1:number)=>{const z0=-170,z1=-146,line=(a:number,c:number,d:number,e:number)=>flat(b,L,[[a,e],[a,d],[c,d],[c,e]],.045);for(const x of [x0,x0+1.4,x1-1.4,x1])line(x-.03,x+.03,z0,z1);for(const z of [z0,z0+5.5,z1-5.5,z1])line(x0,x1,z-.03,z+.03);line((x0+x1)/2-.03,(x0+x1)/2+.03,z0+5.5,z1-5.5)}
 flat(b,C,[[6,-140.5],[6,-175.5],[40.5,-175.5],[40.5,-140.5]],.03);court(9.5,20.5);court(26,37)
 const f=new Face(b,23.2,0,-140.3,0);curtain(k,f,-17.4,17.4,.1,2.9,0,paint('canvas',0x2c4a36),2.4);for(let i=0;i<=12;i++)b.pipe(steel(),[f.at(-17.4+2.9*i,0,-.05),f.at(-17.4+2.9*i,3.6,-.05)],.03,4)
}
// ---------------------------------------------------------------- the left side
// A white walk, a brown fence with shrubs in front of it, seats under three sails.
const blocks=[{z0:55.5,z1:33.6,n:4},{z0:31.6,z1:9.4,n:4},{z0:7.4,z1:-12.8,n:4}] as const
function stand(k:Work,s:Stage,part:number){
 const {b,low}=k,{z0,z1,n}=blocks[part],w=z0-z1,x=-20.4,f=new Face(b,x,0,(z0+z1)/2,PI/2),box=part===0?9.6:0,shell=(u:number,j:number)=>lot([u,j,part+5])<.04?0xb9b2a0:0xd9d3c3
 // In front of the glazed box of the first block there are only three rows.
 const mid=(a:number,c:number)=>f.at((a+c)/2,0,0)
 if(box){const p=mid(-w/2,-w/2+box);scaffoldStand(k,{x:p[0],z:p[2],yaw:PI/2,w:box,rows:3,seat:shell,full:.96,seed:81,skirt:navy,first:.95,up:.34,back:.80})
  const g=new Face(b,...f.at(-w/2+box/2,0,-2.75),PI/2),W=box/2-.1;deck(k,g,{u0:-W,u1:W,d:4.4,h:2.15,top:paint('fibre',0x8b857a),skirt:navy,sides:'frkl'});g.box(blue(),-W,W,2.0,2.95,0,.07,'');for(const o of [0,-4.4])for(let i=0;i<=4;i++)g.box(white(),-W+2*W*i/4-.05,-W+2*W*i/4+.05,2.15,4.75,o-.05,o+.05,'bt')
  front(k,g,-W,W,2.95,4.6,0,white(),low);for(const e of [-1,1])front(k,g.turned(e*W,0,-2.2,e*PI/2),-2.2,2.2,2.2,4.6,0,white(),low);
  if(!low)panes(aside(s),[{f:g,a:-W,c:W,v0:3.0,v1:4.55,o:0},...[-1,1].map(e=>({f:g.turned(e*W,0,-2.2,e*PI/2),a:-2.2,c:2.2,v0:2.25,v1:4.55,o:0}))],{dim:.30})
  curtain(k,g.turned(0,0,-4.4,PI),-W,W,2.2,4.7,.02,pvc(),1.25);g.box(paint('sheet',0xe9e9e4),-W-.1,W+.1,4.62,4.74,-4.5,.12,'')
  const face=k.print.face('name on the box',900,100,(c,W_,h)=>{c.fillStyle='#1a2747';c.fillRect(0,0,W_,h);letter(c,houseOf(s.site),W_,h,.5,.8)});k.print.quad(g.at(-W+.2,2.06,.08),g.at(W-.2,2.06,.08),g.at(W-.2,2.9,.08),g.at(-W+.2,2.9,.08),face)
  for(let i=0;i<9;i++)k.person(...g.at(-W+.6+(2*W-1.2)*lot([i,1,81]),2.15,-.6-3*lot([i,2,81])),false,PI/2+.6*(lot([i,3,81])-.5),'loge')}
 const a=-w/2+box+(box?.3:0),c=w/2,p=mid(a,c);scaffoldStand(k,{x:p[0],z:p[2],yaw:PI/2,w:c-a,rows:7,seat:shell,full:[.95,1,.9][part],seed:83+part,skirt:navy,first:.95,up:.34,back:.80,aisles:c-a>16?[-(c-a)*.24,(c-a)*.26]:[0]})
 // Hired barriers stand on the front of it, and navy cloth closes its back.
 for(const e of [[a,c]])for(let u=e[0];u<e[1]-.4;u+=2.4){const A=f.at(u+.04,1.0,.02),C=f.at(min(e[1],u+2.36),1.0,.02),m=steel();b.pipe(m,[A,[A[0],2.05,A[2]],[C[0],2.05,C[2]],C],.02,low?3:5);if(!low)for(let q=1;q<16;q++){const z=A[2]+(C[2]-A[2])*q/16;b.bar(m,[A[0],1.12,z],[A[0],2.04,z],.013,.013)}}
 const back=f.turned(0,0,-5.9,PI);curtain(k,back,-w/2+1.4,w/2-1.4,.05,2.7,.05,paint('canvas',navy),2.5);for(const e of [-1,1])stairs(k,back.at(e*(w/2-.7)-.5,0,3.0),back.at(e*(w/2-.7)-.5,2.7,-.05),1.1,paint('sheet',0x3a3d40))
 sails(k,f,{u0:-w/2-.3,u1:w/2+.3,n,front:[1.15,6.25],back:[-6.6,4.7],foot:.55,seed:9+part})
}
function walk(k:Work,green:Green){
 const {b,low}=k,W=honey(),x=-17.45
 // Post and rail in new pine, still the colour of honey (0111, the final of 2024), every post cut round at the top, and behind the boards whatever
 // the gardener brought.
 for(let z=60.4;z>-14.4;z-=2.42){const l=.04*(lot([z,1,1])-.5);b.slab(W,x+l,.66,z,.13,1.34,.13,'b');for(const y of [.62,1.0])washed(b,grey(.86+.24*lot([z,y,2])),()=>b.bar(W,[x+.02,y+.02*lot([z,y,3]),z],[x+.02,y+.02*lot([z,y,4]),z-2.42],.045,.13,false))
  washed(b,grey(.9+.2*lot([z,1,5])),()=>b.bar(W,[x,1.36,z+.03],[x,1.36,z-2.39],.19,.05,false))}
 // One pot at a time on blocks of pale concrete, a step apart, small leafy bushes the nursery had in May, and between them one sees the boards (0111).
 for(let z=59.4,i=0;z>-14;i++){const r=(j:number)=>lot([i,z,j]),q=r(1),x_=-16.93+.08*(r(2)-.5),h=r(8)<.5?.42:.30,y=h+.02,t=.90+.16*r(9);washed(b,grey(t),()=>b.slab(paint('stone',0xcfcbc1),x_,h/2,z,.42,h,.88+.10*r(10),'bt'))
  if(r(3)>.06){const w=.24+.12*r(5),e=.16*(r(11)-.5),kind=q<.34?'rhodo':q<.62?'rose':q<.80?'holly':q<.92?'olive':'oleander',H=(q>.92?.95:.48+.26*r(7));b.turn(paint('fibre',[0x26282b,0x1d2024,0x7a4a35][floor(r(4)*3)]),x_,z+e,[[.11,y],[.155,y+.24],[.17,y+.245],[.17,y+.275],[.15,y+.27],[0,y+.235]],low?6:12);green.shrub(x_,y+.19,z+e,w,H,kind,r(6)<.34?{flower:['roses',r(12)<.7?0xf1ece6:0xe8c3cf]}:{})
   // A second, smaller one that was put down beside it.
   if(r(13)<.30)green.shrub(x_+.02,y-.02,z+e+.30,.16,.34,'lavender',{flower:['lavenders',0x8a7fb4]})}z-=1.18+.42*r(6)}
 // People go along behind it all day.
 for(let i=0;i<(low?14:46);i++){const r=(j:number)=>lot([i,j,91]),z=58-70*r(1),go=r(2)<.55;k.person(-19.9+1.6*r(3),.07,z,false,go?(r(4)<.5?0:PI)+.3*(r(5)-.5):PI/2+.5*(r(5)-.5))}
}
// ---------------------------------------------------------------- the long tent and the tent of the riders
function table(k:Work,f:Face,u0:number,u1:number,v:number,d:number,rows:number,seed:number,full=.86){dining(k,f,{u0,u1,o0:-.75,o1:-d+1.8,v,rows,w:2.4,gap:.95,full,seed,stand:.06,waiters:max(2,round((u1-u0)/9)),cloth:0xf1efe9})}
function rail(k:Work,f:Face,u0:number,u1:number,v:number){const {b}=k;lattice(k,f,u0,u1,v,.02,.98);b.bar(brown(),f.at(u0,v+1.03,.03),f.at(u1,v+1.03,.03),.15,.055,false)}
function long(k:Work,s:Stage,green:Green){
 const {b,low}=k,f=new Face(b,17.35,0,14.6,-PI/2),half=45.6,d=11.6,v=.5,n=18,B=blue()
 deck(k,f,{u0:-half,u1:half,d,h:v,legs:false,skirt:navy,sides:'fkl',top:planks()})
 hall(k,f,{u0:-half,u1:half,d,v,h:2.95,rise:2.2,bay:2*half/n,roof:'along',sides:'oowo',post:B,hem:.30,gable:'w'})
 rail(k,f,-half,half,v)
 // Posts boxed in navy, a navy wall of the height of a table down the middle, dark curtains at the back.
 for(let i=0;i<=n;i++){const u=-half+2*half*i/n;f.box(B,u-.16,u+.16,v,v+2.95,-.16,.10,'bt');if(!low&&i<n){lamp(s.root,...f.at(u+half/n,v+2.7,-3),.22,.06,.22);lamp(s.root,...f.at(u+half/n,v+2.7,-8),.22,.06,.22)}}
 for(let i=0;i<n;i+=1){if(i%5===4)continue;const u=-half+2*half*i/n;f.box(B,u+.2,u+2*half/n-.2,v,v+1.1,-6.1,-5.95,'b')}
 // Navy cloth in pleats closes the back, with a way to the kitchen in every other bay: a frame, a leaf that swings, the light of the pass behind it.
 // Between the ways stand sideboards with the glasses and what is left of the flowers, and a print of the show hangs over some of them.
 {const g=f.turned(0,0,-d+.25,0),ways=Array.from({length:n>>1},(_,i)=>[-half+2*half*(2*i+1.18)/n,-half+2*half*(2*i+1.42)/n] as const);pleats(k,g,-half+.2,half-.2,v,v+2.85,0,paint('canvas',0x26345a),{seed:281,deep:.12,gaps:ways})
  const O=paint('timber',0x5a4030),L_=paint('canvas',0xe9e6dc);for(const [i,[a,c]] of ways.entries()){for(const u of [a,c])g.box(B,u-.05,u+.05,v,v+2.3,-.03,.13,'b');g.box(B,a-.05,c+.05,v+2.22,v+2.3,-.03,.13,'');g.box(B,a,c,v+2.3,v+2.85,.0,.04,'k');g.sheet(paint('canvas',0xcabf9f),a+.05,v,c-.05,v+2.22,-.6);if(i%3)g.turned(a+.05,0,.05,-1.1-.2*lot([i,1,283])).box(B,0,(c-a)-.1,v+.02,v+2.18,0,.04,'b')
   const m=c+.7,z=Math.min(half-.4,m+2.5);if(z-m<1)continue;g.box(O,m,z,v,v+.92,.18,.68,'b');g.box(L_,m-.05,z+.05,v+.92,v+.96,.14,.72,'b');if(!low){for(let j=0;j<9;j++){const u=m+.2+(z-m-.4)*lot([i,j,284]),o=.26+.32*lot([i,j,285]),p=g.at(u,v+.96,o);j%4===0?b.turn(paint('fibre',0x2b3a2a),p[0],p[2],[[.04,p[1]],[.04,p[1]+.18],[.014,p[1]+.25],[.014,p[1]+.31]],6):b.turn(paint('fibre',0xdfe5e4),p[0],p[2],[[.028,p[1]],[.006,p[1]+.02],[.006,p[1]+.09],[.036,p[1]+.13],[.030,p[1]+.19]],6)}}
   if(i%2===0&&!low){const face=k.print.face('print in the tent '+(i>>1)%2,320,200,(p,w,h)=>{p.fillStyle='#e9e2d0';p.fillRect(0,0,w,h);const sky=p.createLinearGradient(0,0,0,h*.55);sky.addColorStop(0,(i>>1)%2?'#cf8d5b':'#8fb7c9');sky.addColorStop(1,'#efdcb4');p.fillStyle=sky;p.fillRect(8,8,w-16,h*.55);p.fillStyle='#2c6378';p.fillRect(8,h*.55,w-16,h*.22);p.fillStyle='#d9c08d';p.fillRect(8,h*.77,w-16,h*.23-8);p.fillStyle='#33492c';for(let j=0;j<9;j++){p.beginPath();p.ellipse(w*(.08+.11*j),h*(.56-.05*lot([j,i,286])),w*.075,h*(.05+.05*lot([j,i,287])),0,0,7);p.fill()}});g.box(O,m+.35,z-.35,v+1.35,v+2.55,.10,.14,'k');k.print.quad(g.at(m+.41,v+1.41,.145),g.at(z-.41,v+1.41,.145),g.at(z-.41,v+2.49,.145),g.at(m+.41,v+2.49,.145),face)}}}
 for(let i=0;i<4;i++)table(k,f,-half+.4+i*half/2,-half-.4+(i+1)*half/2,v,d-.3,low?2:3,41+i,[.9,.8,.92,.7][i])
 // Bay trees at the posts, and those who stand at the rail to see better.
 for(let i=1;i<n;i+=2){const p=f.at(-half+2*half*i/n+.55,v,-.45);b.turn(paint('fibre',0xcfcac0),p[0],p[2],[[.16,p[1]],[.2,p[1]+.4],[.17,p[1]+.38],[0,p[1]+.36]],8);b.pipe(paint('timber',0x5a4632),[[p[0],p[1]+.35,p[2]],[p[0],p[1]+1.15,p[2]]],.02,4);green.shrub(p[0],p[1]+1.0,p[2],.31,.62,'holly')}
 for(let i=0;i<(low?16:58);i++){const r=(j:number)=>lot([i,j,44]);k.person(...f.at(-half+.6+(2*half-1.2)*r(1),v,-.32-.25*r(2)),false,-PI/2+.7*(r(3)-.5),'loge')}
}
const way:readonly [number,number]=[-16.1,-10.0]   // the way of the horses under the tent, from the warm-up into the ring
function riders(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,0,0,61.0,PI),u0=-29,u1=20.6,d=15.4,v=.5,n=10,B=blue(),[g0,g1]=[-way[1],-way[0]]
 deck(k,f,{u0,u1:g0,d,h:v,legs:false,skirt:navy,sides:'frkl',top:planks()});deck(k,f,{u0:g1,u1,d,h:v,legs:false,skirt:navy,sides:'frkl',top:planks()})
 hall(k,f,{u0,u1,d,v:0,h:3.6,rise:2.7,bay:(u1-u0)/n,roof:'along',sides:'owow',post:B,hem:.34,gable:'w'})
 rail(k,f,-17.2,g0-.1,v);rail(k,f,g1+.1,u1,v)
 for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;if(u>g0-.2&&u<g1+.2)continue;for(const o of [-.03,-d+.03])f.box(B,u-.18,u+.18,0,3.6,o-.14,o+.14,'bt')}
 // Glass towards the warm-up, navy cloth on both sides of the way and over it.
 const back=f.turned(0,0,-d,PI);front(k,back,way[1]+.2,29-.2,v,3.3,.0,B);front(k,back,-u1+.2,way[0]-.2,v,3.3,0,B);back.box(B,-u1,29,3.2,3.62,0,.08,'')
 for(const g of [g0,g1]){f.box(B,g-.09,g+.09,0,3.3,-d,0,'b');for(const o of [.05,-d-.05])f.box(B,g-.35,g+.35,0,3.75,o-.2,o+.2,'b')}f.box(B,g0-.35,g1+.35,3.05,3.85,.02,.22,'')
 // The cloth on both sides is hung in folds from a rod and weighed down with a chain; the name of the show once on each, a lath along the foot where hooves throw sand.
 for(const [g,e] of [[g0,1],[g1,-1]] as const){const q=f.turned(g+e*.10,0,-d/2,e*PI/2),a=d/2-.25;curtain(k,q,-a,a,.16,3.16,.03,paint('canvas',navy),2.4);q.box(paint('timber',0x8d8371),-a,a,.02,.20,.02,.06,'k');b.pipe(paint('zinc',0xa9afb2),[q.at(-a,3.20,.08),q.at(a,3.20,.08)],.022,low?4:6)
  k.print.quad(q.at(-2.1,1.62,.17),q.at(2.1,1.62,.17),q.at(2.1,2.36,.17),q.at(-2.1,2.36,.17),k.print.face('along the way in',620,110,(c,w,h)=>{c.fillStyle='#1a2747';c.fillRect(0,0,w,h);c.fillStyle='#f1eee6';c.textAlign='center';c.textBaseline='middle';c.font='600 58px "Barlow Condensed",sans-serif';c.letterSpacing='6px';const t='SAINT-TROPEZ  CSI5*',q=Math.min(1,w*.88/c.measureText(t).width);c.translate(w/2,h*.54);c.scale(q,q);c.fillText(t,0,0)}))}
 slabs(b,paint('fibre',0xb6a888),[[way[0],61.2],[way[0],77.4],[way[1],77.4],[way[1],61.2]],.03,{w:2.4,d:2.8,tone:(i,j)=>grey(.72+.12*lot([i,j,9]))})
 const face=k.print.face('over the way in',860,110,(c,w,h)=>{c.fillStyle='#1a2747';c.fillRect(0,0,w,h);c.fillStyle='#f1eee6';c.textAlign='center';c.textBaseline='middle';c.font='600 62px "Barlow Condensed",sans-serif';c.letterSpacing='12px';c.fillText('RAMATUELLE',w/2,h*.54)});k.print.quad(f.at(g0+.2,3.12,.23),f.at(g1-.2,3.12,.23),f.at(g1-.2,3.80,.23),f.at(g0+.2,3.80,.23),face)
 if(!low)for(let i=0;i<4;i++)lamp(s.root,...f.at((g0+g1)/2+(i%2?1.6:-1.6),3.25,-3-floor(i/2)*8),.5,.05,.14)
 table(k,f,-16.6,g0-.5,v,d-1.5,low?2:4,61,.82);dining(k,f,{u0:g1+.3,u1:u1-.3,o0:-1,o1:-9,v,rows:3,w:1.2,gap:1.0,full:.7,seed:67,stand:.12})
 for(let i=0;i<(low?10:30);i++){const r=(j:number)=>lot([i,j,64]);k.person(...f.at(-16.5+(g0+16)*r(1),v,-.35-.4*r(2)),false,PI+.7*(r(3)-.5),'loge')}
 // Riders and grooms wait at the side of the way.
 for(let i=0;i<5;i++)k.person(way[0]+.7+.3*i%2,.04,63.5+2.6*i,false,PI/2+lot([i,2,65]))
}
// ---------------------------------------------------------------- the end towards the sea
// The tower with the picture stands on black steps, terraces under flat white cloth on both sides of it. All of this end was measured on 0111,
// the final of 2024: the two halves of the blue double and the posts of the rail give the lens (2,400 points of a picture 770 wide) and the
// place of the photographer, eight metres up behind the tent of the riders (-13.1, 8.2, 79.4). docs/venues/saint-tropez.md has the numbers.
const tower={x:4.8,w:7.7,front:-18.2} as const
function screen(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,tower.x,0,tower.front,0),W=tower.w/2,H=9.0,N=paint('canvas',navy),D=paint('steel',0x17191c)
 f.box(D,-W+.1,W-.1,0,H-.1,-2.9,-.06,'b');for(const [F,a] of [[f,W],[f.turned(W,0,-1.5,PI/2),1.5],[f.turned(-W,0,-1.5,-PI/2),1.5],[f.turned(0,0,-3,PI),W]] as const)curtain(k,F,-a,a,.02,H,.02,N,1.2)
 f.box(blue(),-W-.13,W+.13,H-.05,H+.08,-3.13,.13,'');for(const e of [-1,1])f.box(blue(),e*W-.06,e*W+.06,.02,H-.05,.0,.13,'b')
 // Steps for the three who win, with a white line on each.
 for(let i=0;i<4;i++){const o=.02+(3-i)*.62,y=.36*(i+1);f.box(D,-W+.35,W+.55,.02,y,o,o+.62,'bk');f.box(paint('sheet',0x3b3f45),-W+.35,W+.55,y-.03,y+.006,o+.56,o+.625,'')}
 // Where the first three stand: a box for each, signal red, with its number in white.
 for(const [u,v,t] of [[-1.75,.34,'2'],[0,.52,'1'],[1.75,.24,'3']] as const){f.box(paint('steel',0xc9282b),u-.86,u+.86,1.44,1.44+v,.10,.82,'b');k.print.quad(f.at(u-.42,1.46,.826),f.at(u+.42,1.46,.826),f.at(u+.42,1.42+v,.826),f.at(u-.42,1.42+v,.826),k.print.face('step '+t,160,96,(c,w,q)=>{c.fillStyle='#d02a2c';c.fillRect(0,0,w,q);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='700 78px "Barlow Condensed",sans-serif';c.fillText(t,w/2,q*.55)}))}
 // Under the picture the wall one is photographed in front of: small marks in rows.
 const h=houseOf(s.site),face=k.print.face('wall of marks',1024,560,(c,w,q)=>{c.fillStyle=s.evening?'#cb3a2b':'#c3294f';c.fillRect(0,0,w,q);const g_=c.createLinearGradient(0,0,w,q);g_.addColorStop(0,'rgba(120,16,14,.30)');g_.addColorStop(.45,'rgba(244,84,52,.24)');g_.addColorStop(1,'rgba(110,14,12,.28)');c.fillStyle=g_;c.fillRect(0,0,w,q)
  // Seven lengths of print, laced to a frame: the seams, and a pull at every eye along the edge.
  for(let i=1;i<7;i++){c.fillStyle='rgba(60,0,20,.20)';c.fillRect(w*i/7-1,0,2,q);c.fillStyle='rgba(255,190,200,.10)';c.fillRect(w*i/7+1,0,2,q)}
  for(const e of [.085,.915]){const x=w*e-44,y=q*.045;c.fillStyle='#1b2f86';c.fillRect(x,y,30,56);c.fillStyle='#f4f2ee';c.fillRect(x+30,y,30,56);c.fillStyle='#d3202f';c.fillRect(x+60,y,30,56)}
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f3eeea';c.font='600 54px "Barlow Condensed",sans-serif';c.letterSpacing='7px';c.fillText('RAMATUELLE',w*.5,q*.095);c.letterSpacing='0px'
  const list=['PELISSERO','Figuières','MINOUCHE','Audiffret','CSI5*'];for(let j=0;j<5;j++)for(let i=0;i<7;i++){const t=list[(i*2+j*3)%5];c.globalAlpha=.86;c.font=(t===t.toUpperCase()?'600 24px "Barlow Condensed",sans-serif':'italic 400 26px "EB Garamond",serif');c.fillText(t,w*(i+.5+(j%2?.0:.0))/7,q*(.30+.14*j))}c.globalAlpha=1;void h})
 k.print.quad(f.at(-W+.58,1.45,.06),f.at(W-.58,1.45,.06),f.at(W-.58,4.70,.06),f.at(-W+.58,4.70,.06),face)
 // On its top the camera under its dome on a short mast, the one that looks down the ring, and a lamp in its fork (0111).
 {const S=paint('steel',0xc4c9cb),K=paint('fibre',0x1f2224),n=low?6:12,round_=(u:number,o:number,p:readonly (readonly [number,number])[],m=S)=>b.turn(m,f.at(u,0,o)[0],f.at(u,0,o)[2],p.map(([r,y])=>[r,H+y] as [number,number]),n)
  round_(-2.64,-.55,[[.13,.08],[.13,.10],[.028,.11],[.024,.80],[.05,.81],[.085,.84],[.085,.93],[.10,.94],[.10,1.02],[.06,1.07],[0,1.08]]);round_(-2.64,-.55,[[0,.70],[.045,.715],[.072,.76],[.078,.81]],K);if(!low)b.pipe(K,[f.at(-2.61,H+.76,-.55),f.at(-2.55,H+.45,-.58),f.at(-2.60,H+.10,-.62),f.at(-2.3,H+.09,-1.4)],.009,4)
  for(const [x,z] of [[-.20,.12],[.20,.12],[0,-.22]] as const)b.bar(K,f.at(.15+x,H+.08,-.6+z),f.at(.15,H+.40,-.6),.022,.022);round_(.15,-.6,[[.05,.38],[.055,.43],[.02,.44]],K);f.box(K,.06,.24,H+.44,H+.60,-.78,-.42,'');f.box(S,.045,.255,H+.60,H+.615,-.80,-.30,'');b.pipe(K,[f.at(.15,H+.52,-.42),f.at(.15,H+.515,-.27)],.052,low?6:10,.06,true)
  for(const e of [-1,1])b.bar(S,f.at(2.62+e*.24,H+.12,-.55),f.at(2.62+e*.24,H+.52,-.55),.035,.012);b.bar(S,f.at(2.62-.24,H+.12,-.55),f.at(2.62+.24,H+.12,-.55),.035,.012);{const q=f.turned(2.62,H+.46,-.55,0),y=(v:number,o:number)=>[v*.92-o*.39,v*.39+o*.92] as const,P=(u:number,v:number,o:number)=>{const [V,O]=y(v,o);return q.at(u,V,O)}
   b.quad(K,P(-.21,-.17,.10),P(.21,-.17,.10),P(.21,.17,.10),P(-.21,.17,.10));b.quad(paint('glass',0xbfc9cb),P(-.18,-.14,.104),P(.18,-.14,.104),P(.18,.14,.104),P(-.18,.14,.104));for(const [A,B] of [[[-.21,-.17],[.21,-.17]],[[.21,-.17],[.21,.17]],[[.21,.17],[-.21,.17]],[[-.21,.17],[-.21,-.17]]] as const)b.quad(K,P(A[0]*.7,A[1]*.7,-.10),P(B[0]*.7,B[1]*.7,-.10),P(B[0],B[1],.10),P(A[0],A[1],.10));b.quad(K,P(.147,-.119,-.10),P(-.147,-.119,-.10),P(-.147,.119,-.10),P(.147,.119,-.10))
   if(!low)for(let i=0;i<7;i++){const u=-.13+.043*i;b.quad(K,P(u,-.12,-.17),P(u,-.12,-.10),P(u,.12,-.10),P(u,.12,-.17));b.quad(K,P(u,-.12,-.10),P(u,-.12,-.17),P(u,.12,-.17),P(u,.12,-.10))}}}
 return {x:tower.x,y:6.80,z:tower.front+.10,yaw:0,w:7.3,h:4.10}
}
function pergola(k:Work,f:Face,u0:number,u1:number,d:number,v:number,seed:number,green:Green){
 const {b,low}=k,W=paint('timber',0xf2f1ec),n=max(1,round((u1-u0)/5.2)),h=2.42,m=2,C=paint('canvas',0xe9eef4),N=blue(),T_=.13
 deck(k,f,{u0,u1,d,h:v,legs:false,skirt:navy,sides:'frkl',top:planks()})
 // Posts as thick as a thigh five metres apart, and from each of them two braces an arm's length out to the beam.
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const u=u0+T_+(u1-u0-2*T_)*i/n,o=-T_-(d-2*T_)*j/m;f.box(W,u-T_,u+T_,v,v+h,o-T_,o+T_,'bt')
  for(const e of [-1,1]){if(i+e>=0&&i+e<=n)b.bar(W,f.at(u,v+h-.72,o),f.at(u+e*.95,v+h-.02,o),.15,.12,false);if(!low&&j-e>=0&&j-e<=m)b.bar(W,f.at(u,v+h-.62,o),f.at(u,v+h-.06,o+e*.65),.12,.10,false)}}
 for(let j=0;j<=m;j++){const o=-T_-(d-2*T_)*j/m;f.box(W,u0,u1,v+h-.02,v+h+.18,o-.09,o+.09,'b')}for(let i=0;i<=n;i++){const u=u0+T_+(u1-u0-2*T_)*i/n;f.box(W,u-.09,u+.09,v+h,v+h+.16,-d+.1,-.1,'b')}
 // The cloth is drawn over the front beam and down it, a hand and a half deep, and laced below.
 const q_=max(3,round((u1-u0)/.6));for(let i=0;i<q_;i++){const a=u0-.03+(u1-u0+.06)*i/q_,c=u0-.03+(u1-u0+.06)*(i+1)/q_,y=(j:number)=>v+h+.02+.035*lot([j,seed,17]);washed(b,grey(.93+.07*lot([i,seed,18])),()=>b.leaf(C,f.at(a,y(i),.03),f.at(c,y(i+1),.03),f.at(c,v+h+.36,.0),f.at(a,v+h+.36,.0)))}
 // Lengths of cloth on it, each hanging a little between its laths; where two of them meet one sees the eyes and the cord.
 const L=round((u1-u0)/2.95);for(let i=0;i<L;i++)for(let j=0;j<4;j++){const a=u0+(u1-u0)*i/L+.02,c=u0+(u1-u0)*(i+1)/L-.02,o0=-d*j/4-.03,o1=-d*(j+1)/4+.05,y=v+h+.36-.02*j,q=low?1:4,t=.94+.07*lot([i,j,seed]);for(let e=0;e<q;e++){const p=(k_:number)=>o0+(o1-o0)*k_/q,z=(k_:number)=>y-.11*sin(PI*k_/q)*(.6+.8*lot([i,j,seed+1]));for(const under_ of [0,1])washed(b,grey(under_?t*.93:t),()=>b.leaf(C,...((under_?[f.at(a,z(e)-.01,p(e)),f.at(c,z(e)-.01,p(e)),f.at(c,z(e+1)-.01,p(e+1)),f.at(a,z(e+1)-.01,p(e+1))]:[f.at(a,z(e),p(e)),f.at(c,z(e),p(e)),f.at(c,z(e+1),p(e+1)),f.at(a,z(e+1),p(e+1))]) as [P3,P3,P3,P3])))}
  if(!low&&j)for(let e=.16;e<(c-a);e+=.34)f.box(paint('canvas',0x51565c),a+e,a+e+.16,y-.015,y+.004,o0+.005,o0+.07,'b')}
 // In front the same rail as along the walk, one beam at the height of the elbow, and right behind it the best seats of the terrace.
 for(let u=u0+.1,i=0;u<u1-.05;u+=3.3,i++){const h_=v+.84+.03*lot([i,seed,51]),p=f.at(u,0,.05);b.turn(honey(),p[0],p[2],[[.075,0],[.075,h_-.05],[.05,h_],[0,h_+.012]],low?5:8);if(u<u1-.6)for(const y of [v+.30,v+.71]){const w=min(u1,u+3.3);washed(b,grey(.88+.2*lot([i,seed,y])),()=>b.bar(honey(),f.at(u,y+.02*lot([i,3,y]),.05),f.at(w,y+.02*lot([i+1,3,y]),.05),.16,.06,false))}}
 // Behind them a wall of boxes in navy, one from end to end, and over its rim whatever flowered yellow at the market that week, loose and
 // half a metre high. It ends where the waiters come through.
 const g0=u0+(u1-u0>9?1.8:.5),g1=u1-(u1-u0>9?2.9:.5);f.box(N,g0,g1,v,v+1.04,-2.75,-2.35,'b');if(!low)for(let u=g0+1.2;u<g1;u+=1.2)f.box(paint('steel',0x131d38),u-.008,u+.008,v+.02,v+1.02,-2.352,-2.345,'')
 for(let u=g0+.15,i=0;u<g1-.1;i++){const r=(j:number)=>lot([i,seed,j]),q=r(1),p=f.at(u,v+.98,-2.55+.1*(r(2)-.5)),H=.30+.26*r(3);if(q<.55)green.shrub(p[0],p[1],p[2],low?.30:.20,H,'olive',{tint:0xd9d48a,flower:['roses',r(4)<.7?0xe2c04a:0xd9cf7c]});else if(q<.80)green.shrub(p[0],p[1],p[2],low?.30:.19,H+.08,'lavender',{tint:0xc9cf92,flower:['lavenders',0xd2c25a]});else if(q<.93)green.shrub(p[0],p[1],p[2],low?.32:.22,H,'broad',{tint:0xc2cc78});u+=(low?.62:.31)+.10*r(5)}
 dining(k,f,{u0:u0+.15,u1:u1-.1,o0:-.30,o1:-1.45,v,rows:1,w:1.9,gap:.16,full:1.35,seed:seed+4,sides:'k',cloth:0xe9e6dd})
 // High tables behind the flowers, and those who only came for a glass stand at the open end.
 dining(k,f,{u0:g0+.2,u1:g1,o0:-3.3,o1:-d+2.1,v,rows:2,w:1.5,gap:1.0,full:.95,seed,stand:.05,waiters:1,cloth:0xf3f1ec});if(g1<u1-2)for(let i=0;i<7;i++)k.person(...f.at(g1+.2+2.5*lot([i,seed,31]),v,-1.7-4.6*lot([i,seed,32])),false,f.yaw+(lot([i,seed,33])-.5)*4,'loge')
 // The back of it: lengths of navy wall with gaps between them, and olive trees in tubs that were wheeled in for the week.
 for(let u=u0+.1,i=0;u<u1-.4;i++){const w=min(u1-u-.1,1.5+1.3*lot([i,seed,41]));if(lot([i,seed,42])<.86)f.box(N,u,u+w,v,v+2.30,-d+.32,-d+.40,'b');u+=w+.2+.5*lot([i,seed,43])}
 const m_=round((u1-u0)/3.4);for(let i=0;i<m_;i++){const r=(j:number)=>lot([i,seed,j+60]),u=u0+(u1-u0)*(i+.35+.3*r(1))/m_,p=f.at(u,v,-d+1.1+.5*r(2));b.turn(paint('render',0xa9705a),p[0],p[2],[[.20,p[1]],[.27,p[1]+.42],[.29,p[1]+.44],[.25,p[1]+.45],[0,p[1]+.42]],low?6:10);b.pipe(paint('timber',0x6a5c4a),[[p[0],p[1]+.4,p[2]],[p[0]+.05,p[1]+1.1,p[2]]],.035,4);green.shrub(p[0]+.05,p[1]+.85,p[2],.55+.15*r(3),1.25+.25*r(4),'olive',{tint:0xc7cbb4})}
}
const low_=(k:Work)=>k.low
// New cloth, washed before it goes up, in the light of the coast at noon.
const snow=0xe6ecf4
function terraces(k:Work,s:Stage,green:Green){
 const {b}=k,f=new Face(b,0,0,-15.75,0)
 pergola(k,f,-14.1,.65,10.4,.55,31,green);pergola(k,f,8.95,15.4,10.4,.55,33,green)
 // A block in navy closes each end: the bar behind it.
 for(const [u0,u1] of [[-17.3,-14.15],[15.5,18.6]] as const){f.box(blue(),u0,u1,0,3.35,-5.2,.02,'b');const face=k.print.face('end block '+u0,420,420,(c,w,h)=>{c.fillStyle='#1a2747';c.fillRect(0,0,w,h);letter(c,houseOf(s.site),w,h*.5,.5,.9);c.fillStyle='#eae7de';c.textAlign='center';c.font='400 30px "Barlow Condensed",sans-serif';c.letterSpacing='4px';c.fillText('PAMPELONNE',w/2,h*.66)});k.print.quad(f.at(u0+.1,.2,.03),f.at(u1-.1,.2,.03),f.at(u1-.1,3.25,.03),f.at(u0+.1,3.25,.03),face)
  // Painted boards on a frame: joints, a tin edge on top, a dark skirting, two lamps on arms over the print, a door on the side away from the ring.
  const J=paint('steel',0x2c3a60),T=paint('steel',0xc9ccc9),K=paint('fibre',0x14181f);for(const [g,w] of [[f.turned(u0,0,-2.59,-PI/2),2.61],[f.turned(u1,0,-2.59,PI/2),2.61],[f.turned((u0+u1)/2,0,-5.2,PI),(u1-u0)/2]] as const){for(let u=-w+1.22;u<w-.2;u+=1.22)g.box(J,u-.007,u+.007,.14,3.35,0,.006,'kb');g.box(J,-w,w,2.43,2.445,0,.006,'k');g.box(K,-w,w,0,.13,0,.02,'kb')}
  for(const [g,w] of [[f.turned(u0,0,-2.59,-PI/2),2.63],[f.turned(u1,0,-2.59,PI/2),2.63],[f.turned((u0+u1)/2,0,.02,0),(u1-u0)/2+.02],[f.turned((u0+u1)/2,0,-5.2,PI),(u1-u0)/2+.02]] as const)g.box(T,-w,w,3.33,3.39,-.06,.03,'');f.box(K,u0,u1,0,.13,.02,.04,'kb')
  {const g=f.turned((u0+u1)/2+(u0<0?-1:1)*(u1-u0)/2,0,-3.6,(u0<0?-1:1)*PI/2);g.box(J,-.46,.46,.06,2.12,0,.035,'k');g.box(T,.30,.42,1.04,1.07,.035,.075,'');for(let v=1.62;v<1.98;v+=.06)g.box(K,-.30,.30,v,v+.025,.035,.04,'k')}
  for(const u of [u0+.75,u1-.75]){b.bar(K,f.at(u,3.40,-.1),f.at(u,3.62,.45),.025,.025);f.turned(u,3.56,.47,0).box(K,-.16,.16,0,.07,-.05,.09,'')}}
 // Peaks behind the terraces: shops, the bar, the office of the show, five metres square, eighteen metres behind the flat roof.
 const g=new Face(b,0,0,-44.6,0);for(let i=1;i<7;i++){const u=-15.6+i*4.88,r=(j:number)=>lot([i,j,96])
  for(let j=0;j<(i<2?3:i<3?2:1);j++)pagoda(k,g.turned(0,0,-5.0*j,0),{u:u-(j?i<2?.12*j:.7:0),s:4.8,h:2.5,rise:3.25+.16*(r(1+j)-.5),v:.1,hem:.10,walls:'klr',mast:.06,cloth:snow})
  g.box(blue(),u-2.43,u+2.43,2.30,2.62,.03,.09,'');g.box(paint('timber',0xc6b79c),u-1.6,u+1.6,.1,1.12,-1.5,-.8,'b')
  // One of them put out an awning of its own, narrow stripes in grey.
  if(i===4){const n=low_(k)?10:27;for(let q=0;q<n;q++)b.leaf(paint('canvas',q%2?0xf0efe9:0x8d9099),g.at(u-2.4+4.8*q/n,2.62,.10),g.at(u-2.4+4.8*(q+1)/n,2.62,.10),g.at(u-2.4+4.8*(q+1)/n,2.0,.75),g.at(u-2.4+4.8*q/n,2.0,.75))}}
 // Nine in a row along the road, from the stand to the way out.
 const r=new Face(b,-20.0,0,-27.6,PI/2);for(let i=0;i<8;i++){const u=2.6+i*5.0;pagoda(k,r,{u,s:4.8,h:2.45,rise:3.3+.12*lot([i,2,96]),v:.1,hem:.10,walls:'klr',mast:.06,cloth:snow});r.box(blue(),u-2.43,u+2.43,2.28,2.60,.03,.09,'');r.box(paint('timber',i%2?0xd9d2c2:0x3a4a63),u-1.7,u+1.7,.1,1.05,-1.2,-.6,'b')}
 pagoda(k,new Face(b,-20.6,0,-13.6,PI/2),{u:0,s:3.6,h:2.5,rise:2.3,hem:.24,walls:'k'})
 for(let i=0;i<70;i++){const q=(j:number)=>lot([i,j,95]);if(k.low&&i%3)continue;const at=q(1)<.6;k.person(at?-15+31*q(2):-18.6+2.6*q(3),.06,at?-30.5-12.5*q(3):-18-64*q(2),false,q(4)*6.3)}
 // On the block beside the terrace the camera that has the whole ring, with its screen.
 const top=f.at(-14.75,3.35,-1.6);b.slab(paint('fibre',0x17181a),top[0],top[1]+.42,top[2],.34,.40,.70,'');b.bar(paint('fibre',0x17181a),[top[0],top[1]+.45,top[2]+.3],[top[0]+.05,top[1]+.42,top[2]+.85],.16,.16,false);for(const e of [-1,0,1])b.pipe(paint('fibre',0x17181a),[[top[0],top[1]+.25,top[2]],[top[0]+.35*e,top[1],top[2]+(e?.25:-.35)]],.02,4);b.slab(paint('fibre',0x1b2333),top[0]-1.55,top[1]+.26,top[2]+.6,.72,.50,.06,'')
}
function behind(k:Work){
 const {b,low}=k
 // The hall where the public eats, and the higher one of the kitchen.
 const f=new Face(b,0,0,-58.0,0);hall(k,f,{u0:3.4,u1:23.4,d:13.4,h:3.5,rise:2.7,bay:5.6,roof:'along',sides:'wwww',hem:.2});const g=new Face(b,-9.3,0,-60,.0);hall(k,g,{u0:-5,u1:5,d:11.5,h:3.6,rise:2.15,bay:5.6,roof:'deep',sides:'wwww',hem:.2})
 // The shed with solar panels along the road, white sheet with ribs, and behind it the blue gate of the show, six metres high.
 const S_=paint('sheet',0xeceae4);b.slab(S_,-19.6,1.85,-77.5,3.1,3.7,12.0,'b');for(let i=0;i<=24;i++)b.slab(S_,-18.03,1.85,-71.7-.48*i,.05,3.5,.09,'b');for(let i=0;i<8;i++)b.slab(S_,-21.0+.4*i,1.85,-71.47,.09,3.5,.05,'b');for(let i=0;i<7;i++)b.slab(paint('glass',0x1a2836),-19.6,3.76,-72.4-1.7*i,2.9,.05,1.56,'b')
 // Roofs of the beach club over the cars: ribbed sheet on posts, washed out by the sun, and one with a cream edge.
 for(const [x,z,w,d,h_,c,e] of [[-1.7,-116,6.4,9.5,3.4,0x8f9694,0x9a9f9c],[-5.6,-128,8.0,7,3.7,0xa2a6a2,0x8c918e],[.8,-106,4.6,6,2.7,0xb9b7ae,0xe6dcc2]] as const){const R=paint('sheet',c);b.quad(R,[x-w/2,h_-.25,z+d/2],[x+w/2,h_-.25,z+d/2],[x+w/2,h_+.35,z-d/2],[x-w/2,h_+.35,z-d/2]);if(!low)for(let i=0;i<=w/.42;i++)b.bar(R,[x-w/2+.42*i,h_-.23,z+d/2],[x-w/2+.42*i,h_+.37,z-d/2],.07,.05,false);b.slab(paint('timber',e),x,h_-.32,z+d/2+.03,w+.1,.24,.07,'');for(const q of [-1,-.33,.33,1])for(const j of [-1,1])b.slab(paint('timber',0x8a7a63),x+q*(w/2-.1),h_/2-.15,z+j*(d/2-.15),.11,h_-.3,.11,'b')}
 const a=new Face(b,-16.2,0,-85.0,0),N=blue();for(const e of [-1,1])a.box(N,e*2.52-.58,e*2.52+.58,0,4.8,-.6,.6,'b');a.box(N,-3.1,3.1,4.75,6.05,-.65,.65,'');const face=k.print.face('gate of the show',900,190,(c,w,h)=>{c.fillStyle='#1a2747';c.fillRect(0,0,w,h);c.fillStyle='#f1eee6';c.textAlign='center';c.textBaseline='middle';c.font='600 84px "Barlow Condensed",sans-serif';c.letterSpacing='10px';c.fillText('RAMATUELLE',w/2,h*.40);c.font='500 40px "Barlow Condensed",sans-serif';c.letterSpacing='12px';c.fillText('SAINT-TROPEZ',w/2,h*.76)});k.print.quad(a.at(-2.95,4.85,.67),a.at(2.95,4.85,.67),a.at(2.95,5.95,.67),a.at(-2.95,5.95,.67),face);const t=a.turned(0,0,0,PI);k.print.quad(t.at(-2.72,4.22,.61),t.at(2.72,4.22,.61),t.at(2.72,5.4,.61),t.at(-2.72,5.4,.61),face)
 // Cold stores, a generator and the lorry of the caterer behind the long tent.
 const S=paint('sheet',0xe7e8e5);for(const [x,z,w,d,h,c] of [[32.0,-27,2.5,6.1,2.6,0],[32.1,-19.6,2.5,6.1,2.6,1],[31.9,-8.5,2.5,6.1,2.6,0],[32.2,6,2.4,3.0,2.0,2],[31.9,22,2.5,6.1,2.6,0]] as const){washed(b,([[1,1,1],[.86,.9,.94],[.45,.52,.5]] as P3[])[c],()=>b.slab(S,x,h/2+.12,z,w,h,d,'b'));if(!low)for(let i=1;i<8;i++)for(const e of [-1,1])b.slab(S,x+e*(w/2+.02),h/2+.12,z-d/2+d*i/8,.04,h-.2,.08,'b')}
 truck(k,31.2,0,-46,PI,{c:0xe6e7e4,cab:0xd9dbd8});truck(k,27.8,0,-47.5,PI-.03,{c:0xdfe0dc,cab:0x2b3a55,horses:true,band:0x2b3a55})
 for(const [x,z,q] of [[20.4,93,.3],[21.2,99,.1]] as const)pagoda(k,new Face(b,x,0,z,-PI/2+q*.1),{u:0,s:4.2,h:2.4,rise:2.4,hem:.3,walls:'k'})
 truck(k,29.6,0,104,PI*.52,{c:0xeceae4,cab:0x7b1f24,horses:true})
}
// The cloth along the road, and what stands at the warm-up.
function warm(k:Work){
 const f=new Face(k.b,-27.3,0,86,PI/2);curtain(k,f,-26,25,.12,1.35,0,paint('canvas',0x2a3f78),2.5);for(let i=0;i<=20;i++)k.b.pipe(steel(),[f.at(-26+51*i/20,0,-.05),f.at(-26+51*i/20,1.4,-.05)],.022,4)
 barrier(k,[[18.6,78.6],[19.6,88]]);for(let i=0;i<(k.low?6:22);i++){const r=(j:number)=>lot([i,j,97]);k.person(r(1)<.5?17.4+1.6*r(2):-25.6+40*r(2),.03,r(1)<.5?80+24*r(3):78.0+.7*r(3),false,r(1)<.5?-PI/2+.8*(r(4)-.5):.8*(r(4)-.5))}
}
// ---------------------------------------------------------------- boards
const marks=(s:Stage):Panel[]=>{
 const h=houseOf(s.site),fill=(c:CanvasRenderingContext2D,w:number,q:number,p:string)=>{c.fillStyle=p;c.fillRect(0,0,w,q)},word=(c:CanvasRenderingContext2D,t:string,x:number,y:number,big:number,ink:string,face='600',air=.12,font='"Barlow Condensed",sans-serif')=>{c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font=`${face} ${round(big)}px ${font}`;c.letterSpacing=(big*air).toFixed(1)+'px';c.fillText(t,x,y);c.letterSpacing='0px'}
 // The mark of the boatyard: a hull seen from the side with its stem, drawn in two strokes.
 const hull=(c:CanvasRenderingContext2D,x:number,y:number,r:number,ink:string)=>{c.strokeStyle=ink;c.lineWidth=r*.16;c.lineCap='round';c.beginPath();c.moveTo(x-r*1.5,y-r*.15);c.quadraticCurveTo(x-r*.2,y+r*.95,x+r*1.35,y-r*.45);c.stroke();c.beginPath();c.moveTo(x-r*1.5,y-r*.15);c.lineTo(x+r*1.35,y-r*.45);c.stroke()}
 return [
  {w:9.4,draw:(c,w,q)=>{fill(c,w,q,h.paper);letter(c,h,w,q,.5,.95)}},
  {w:4.8,draw:(c,w,q)=>{fill(c,w,q,h.paper);hull(c,w/2,q*.52,q*.36,h.ink)}},
  {w:7.0,draw:(c,w,q)=>{fill(c,w,q,'#414b52');word(c,'RAMATUELLE',w/2,q*.42,q*.42,'#f3ece2');word(c,'SAINT-TROPEZ',w/2,q*.78,q*.20,'#cfd6d6','500',.3)}},
  {w:7.0,draw:(c,w,q)=>{fill(c,w,q,'#414b52');word(c,'Domaine des Figuières',w/2,q*.52,q*.42,'#f3ece2','italic 500',.02,'"EB Garamond",serif')}},
  {w:7.0,draw:(c,w,q)=>{fill(c,w,q,'#4b5653');word(c,'PELISSERO',w/2,q*.53,q*.50,'#e9e6de','700',.16)}},
  {w:4.8,draw:(c,w,q)=>{fill(c,w,q,'#4b5653');hull(c,w/2,q*.52,q*.36,'#e9e6de')}},
  {w:7.0,draw:(c,w,q)=>{fill(c,w,q,'#1a2747');word(c,'Glaces Minouche',w/2,q*.53,q*.44,'#f1d9d2','700',.02)}}]
}
// ---------------------------------------------------------------- the water
// Motor yachts and sails at anchor in the bay from June on, tenders between them and the beach: some thirty on the photographs that the
// show took from the air (0077, 0088, 0107), in loose groups, the large ones farther out.
export function bay():Berth[]{
 const out:Berth[]=[],r=(i:number,j:number)=>lot([i,j,28])
 for(let i=0;i<34;i++){const far=430+980*r(i,1)**1.4,x=(-720+1440*(i+.5+.9*(r(i,2)-.5))/34)*(.7+.3*far/900);if(abs(x/far)<.13&&far>520)continue;out.push({x,z:-far-(x>0?.25*x:.10*x),yaw:-1.9+.5*(r(i,3)-.5),kind:far>820?[5,7,8,5,6,8,7,3][i%8]:[7,3,4,1,3,4,7,2][i%8],size:[.8,1.1,.7,1.25,.9,1.0,.65,.85][floor(r(i,4)*8)]})}
 // The big one of the final of 2024 lies alone behind the others (0111), its bow to the cape, a mile out by the height of its water line under
 // the horizon; and nearer by a sloop, of which one sees the mast between two palms.
 out.push({x:19.2,z:-1500,yaw:1.74,kind:9,size:.86,whole:true,/* pale grey blue */hull:0xa9b9c4},{x:62,z:-847,yaw:2.3,kind:6,size:1.05})
 for(let i=0;i<10;i++)out.push({x:-260+560*r(i,5),z:-352-60*r(i,6)-.2*(-260+560*r(i,5)),yaw:6.3*r(i,7),kind:[0,1,0,2,1][i%5],size:1})
 return out
}
// Who is on the way there: the tender between the big one and the jetty of a beach club, a day boat along the shore at speed, two sloops on
// their way home, and a yacht that leaves for the cape.
export const bound=(low:boolean):Course[]=>([
 {kind:4,way:[[-520,-370,9],[-260,-412,10],[0,-452,10.5],[240,-512,10],[430,-610,9],[330,-700,8],[20,-640,9.5],[-300,-560,9.5],[-520,-470,9]],at:.12,hull:navy},
 {kind:'sail',way:[[-300,-610,2.9],[60,-655],[360,-690,2.7],[430,-745,2],[340,-790,2.7],[-20,-770],[-280,-715,2.9],[-350,-660,2]],at:.06},
 {kind:1,way:[[-6,-1452,.25],[-26,-1424,3],[-72,-1000,9],[-90,-430,6],[-76,-352,.7],[-69,-345,.12],[-63,-352,.7],[-60,-420,5],[-40,-1000,9],[-8,-1412,3]],at:.30},
 {kind:'sail',way:[[-640,-900,3.2],[-100,-960],[520,-1050],[640,-1120,2.4],[500,-1190],[-150,-1130],[-620,-1040],[-720,-960,2.4]],at:.42,size:1.15},
 {kind:5,way:[[-900,-1330,5.5],[0,-1420],[950,-1560],[1050,-1660,4],[900,-1750],[-50,-1600],[-950,-1480]],at:.2,size:.95,hull:0x6b757c}
] as Course[]).slice(0,low?3:5)
// The palms of the beach clubs, read off the photograph of the final (0111): a few fan palms on bare stems, hardly two of one height, and
// between them low date palms whose oldest leaves have dried in the salt wind. x, z, height of the stem, size.
const fans:readonly (readonly [number,number,number,number])[]=[[-20.85,-145,10.7,.74],[-18.5,-147,6.8,.72],[-3.75,-146,8.2,.80],[-.85,-143,6.7,1.12],[8.4,-145,8.6,.90],[-44.5,-143,8.6,.8],[-49,-152,6.4,.9],[30.6,-152,9.4,.78],[47,-158,6.1,.95],[-61,-146,10.2,.76],[58,-171,8.4,.85]]
const feathers:readonly (readonly [number,number,number,number])[]=[[-23.4,-143,4.7,1.12],[-21.9,-141,4.1,.86],[-12.1,-142,2.9,.84],[-9.6,-142.5,1.9,.70],[2.8,-145,5.0,1.10],[4.15,-143.4,5.2,1.18],[17.2,-145,4.6,.98],[21.8,-147,3.4,.90],[36.4,-151,4.6,.95],[-37,-141,4.2,1.0],[49.5,-146,3.8,.9]]
const beach=():Palm[]=>[...fans.map(([x,z,h,size],i):Palm=>({kind:'clipped',x,z,h,size,seed:i*7+3,lean:[.10*(lot([i,3,28])-.45),.06*(lot([i,4,28])-.5)],tint:[.60,.60,.46],fine:.85})),...feathers.map(([x,z,h,size],i):Palm=>({kind:'date',x,z,h:h*1.06,size:size*.80,seed:i*5+11,lean:[.2*(lot([i,5,28])-.5),.1],tint:i%3?[.86,.78,.58]:[1.08,.88,.62],fine:.8}))]
// Who works here: a tripod and a large camera among the public on the white walk, the crane at the corner by the sea, photographers in
// the two corners no track comes near, and the crew on their white chairs behind the last boards.
// Box that was grown up a stick in a screw, as tall as a man, in a pot of clay: one on each side of the clock (0111).
function screw(k:Work,green:Green,x:number,z:number,h:number,seed:number){
 const {b,low}=k;b.turn(paint('render',0xa8664c),x,z,[[.155,0],[.17,.03],[.215,.32],[.235,.32],[.235,.385],[.20,.385],[0,.36]],low?8:14);b.pipe(paint('timber',0x5b4a38),[[x,.34,z],[x,.40+h,z]],.018,4)
 const n=low?7:17,turns=3.1;for(let i=0;i<n;i++){const t=i/(n-1),a=t*turns*2*PI+seed*2.1,R=.15*(1-.75*t),r=.155*(1-.52*t);green.shrub(x+R*cos(a),.42+(h-.20)*t-.10,z+R*sin(a),r,r*1.75,'holly',{tint:0x9fb08a})}
}
function atWork(k:Work,s:Stage,G:Put[],green:Green){
 const e=edge(s.floor),at=(x:number,z:number,by:number,turn=0)=>e.at(along(s.floor,x,z),by,turn),W=.07
 tv(k,G,-18.75,25.4,PI/2+.12,3,{kind:'tripod',y:W});tv(k,G,-18.9,46.8,PI/2+.5,14,{kind:'tripod',y:W,alone:true});tv(k,G,-18.6,4.4,PI/2-.2,8,{kind:'camera',y:W,shade:true});crane(k,G,-17.5,-15.5,.74,5,{y:.05,long:6.0,lift:.27})
 for(const [x,z] of [[-16,52],[-16,31],[-16,12],[-16,-3],[16,-5],[16,17],[16,41],[4.6,60]] as const)mike(k,...at(x,z,-.5));for(const [x,z] of [[-16,20],[16,8],[16,33],[-8.4,-15]] as const)remote(k,...at(x,z,.12),1.02,x+z)
 press(k,G,14.0,-13.2,-.42,3,4);press(k,G,13.2,55.6,-2.3,2,9);steward(k,G,-18.6,58.4,2.3,7,{y:W})
 crewCorner(k,G,-18.75,-7.8,PI/2+.06,6,{y:W,people:4,barrow:false});speaker(k,G,-16.95,-14.4,.9,2.3,.05);speaker(k,G,17.0,-14.6,-.8,2.3,.02);tap(G,-17.3,-16.8,.4,.05)
 cable(k,[[-19.4,25.8],[-19.7,14],[-19.5,-2],[-19.2,-13.6]],{y:W,r:.012,seed:3});cable(k,[[-17.2,-16.4],[-15.6,-15.5],[-12.4,-15.45],[-3.3,-15.5]],{y:.02,r:.012,seed:8})
 // In the corner by the sea the clock on its cart, and those who rake between two rounds sit beside it on four chairs, out of the sun as far as
 // it goes.
 clock(k,-12.87,-14.95,.10,.77,.58);for(let i=0;i<2;i++){const x=-14.92+.76*i,z=-14.55+.12*lot([i,3,96]),yaw=.18*(lot([i,4,96])-.5);G.push({kind:'chair',x,z,yaw});k.person(x,.0,z,true,yaw,'crew')}for(const [i,x] of [-13.46,-12.24].entries())screw(k,green,x,-15.02+.06*i,1.72+.08*i,i);G.push({kind:'cooler',x:-15.6,z:-14.7,yaw:.4},{kind:'broom',x:-11.6,z:-15.2,yaw:.2})
 // The quad with the harrow and what the men of the ground have put down behind the tent of the riders.
 G.push({kind:'quad',x:-22.3,z:74.6,yaw:2.7},{kind:'barrow',x:-23.8,z:71.8,yaw:.7},{kind:'broom',x:-23.4,z:70.4,yaw:1.1},{kind:'golf',x:21.8,z:75.4,yaw:-1.3},{kind:'cone',x:-9.4,z:77.8,yaw:1},{kind:'cone',x:-16.9,z:77.9,yaw:2})
}
function* whole(asked:Stage){
 const s=atHome(asked,28),green=garden(28,s.low,73)
 const lids:Lid[]=[{x:23,z:14.6,w:11.4,d:91,y:3.4},{x:4,z:68.6,w:49,d:15,y:3.5},{x:-7.9,z:-21,w:8.6,d:10.2,y:3.3},{x:11,z:-21,w:8.7,d:10.2,y:3.3},...blocks.map(q=>({x:-23.4,z:(q.z0+q.z1)/2,w:6.8,d:q.z0-q.z1-.6,y:4.9,through:.12}))],open=under(lids)
 const base=yard(s,1,open);ground(base.k,s);walk(base.k,green);base.end();const wind=palms(s,beach());cane(s,reeds());yield
 for(const i of [0,1,2]){const y=yard(s,2+i,open);stand(y.k,s,i);y.end();yield}
 const tent=yard(s,6,open);long(tent.k,s,green);tent.end();yield
 const gate=yard(s,7,open);riders(gate.k,s);gate.end();yield
 const end=yard(s,8,open);const at=screen(end.k,s);terraces(end.k,s,green);end.end();green.end(s.root);yield
 const far=yard(s,9);behind(far.k);warm(far.k);const work=yard(s,12,open),G:Put[]=[];if(today(asked)){const pots=garden(28,s.low,79);atWork(work.k,s,G,pots);pots.end(s.root)}work.end();gear(s,G);const ride=schooling(far.k,{x0:-25.6,x1:16.6,z0:79.2,z1:108,y:.02,sand:0xcbbd9f,edge:'pole',paint:0x6b4a31,poles:[[0x20407a,0xf0efe8],[0x1b1d20,0xf0efe8]],gate:-13,lane:-13,seed:7});far.end();herd(s.root,ride);yield
 cars(s,[...lane([-3.6,-76],[-3.6,-133],1,.8),...lane([4.6,-76],[4.6,-133],2),...lane([9.8,-76],[9.8,-133],3,.92),...lane([21.2,-76],[21.2,-133],4),...lane([26.4,-76],[26.4,-133],5,.74),...lane([31.6,-60],[31.6,-133],6,.6)],.02,100)
 {const ways=bound(s.low);boats(s,clear(bay(),ways,5),sea,{far:80});underway(s,ways,sea)}yield
 const b=yard(s,10),f=s.floor,p=(x:number,z:number)=>along(f,x,z),x=f.half+1,n=-f.north-1
 ribbon(s,b.k.b,f,{panels:marks(s),h:1.12,cap:0x7f9a95,mud:'#a8906e',glow:s.night?.70:s.evening?.45:.30,runs:[
  {from:p(-x,60)+.6,to:p(-x,n),show:[2,3,2,2]},{from:p(-x,n),to:p(.75,n),show:[4,5,6]},{from:p(8.9,n),to:p(x,n),show:[4,6]},{from:p(x,n),to:p(x,60),show:[0,1,0,1,6]},{from:p(x,60),to:p(way[1]+.4,60),show:[0,1]}]});b.end()
 const by=passers(s,'ramatuelle'),air=aloft(s,'ramatuelle')
 return {step:(q:ArrayLike<number>)=>{wind(q[0]);by(q[0]/120);air(q[0])},screens:[at],board:hallScreen({aspect:at.w/at.h,side:0,bright:1.12,dark:'#1a2747',colour:'#cb3a2b',title:'Grand Prix de Saint-Tropez',crest:()=>{}}),things:today(asked)?[{x:14.0,z:-13.2,r:1.2,h:1.7},{x:13.2,z:55.6,r:.9,h:1.7},{x:-14.4,z:-14.1,r:1.0,h:1.5},{x:-12.87,z:-14.2,r:1.0,h:2.5}]:[]}
}
// ---------------------------------------------------------------- what grows
// The cane behind the car park, read off 0111: closed to the left of the arch and behind it, in clumps between the fan palms, and again
// beyond the screen. Its plumes reach into the lower half of the sea.
function reeds(){
 const out:Stand[]=[],put=(x0:number,x1:number,z0:number,z1:number,n:number,h0:number,h1:number,k:number)=>{for(let i=0;i<n;i++){const r=(j:number)=>lot([i,j,k+610]),x=x0+(x1-x0)*r(1),z=z0+(z1-z0)*r(2);out.push({x,z,y:-1.05-.005*x-.012*(-140-z),h:h0+(h1-h0)*r(3)**1.4,seed:k*100+i})}}
 put(-31,-13,-142,-153,54,5.4,7.4,1);put(-13,-2,-142,-150,30,5.0,6.8,2);put(6,17,-143,-152,18,5.2,6.9,3);put(19,41,-142,-154,34,5.2,7.2,4);put(-58,-33,-147,-160,28,5.0,7.0,5);return out
}
// Fan palms on slim stems at the clubs on both sides of the road, reeds on the wet field, oleander along the car park. The ring was
// put into a wood of umbrella pines: their crowns touch over the way behind the stand and close round the ring where they warm up.
function growth():Plant[]{
 const out:Plant[]=[],r=(i:number,j:number)=>lot([i,j,77]),palm=(x:number,z:number,h:number,i:number)=>out.push({kind:'palm',name:i%3?'palm1':'palm0',x,y:0,z,w:h*.23,h,yaw:i*2.1,tint:.50+.32*r(i,9)})
 // The wild olive before the right leg of the gate, and the round tamarisk behind the car park that reaches over the horizon (0111).
 out.push({kind:'scrub',name:'olive2',x:-14.3,y:-.5,z:-81.6,w:3.9,h:4.5,yaw:1.1,tint:.98});for(const [x,z,w,h] of [[13.6,-139.5,9.4,10.3],[10.9,-140.5,6.4,9.0],[16.9,-140.2,6.2,8.4]] as const)out.push({kind:'scrub',name:x>12&&x<15?'olive3':'olive2',x,y:-.9,z,w,h,yaw:x,tint:.44})
 for(let i=0;i<17;i++)palm(-64-52*r(i,1),-150-60*r(i,2),6.5+4*r(i,3),i)
 // Between the car park and the beach the dune is grown over: mastic, tamarisk, wild olive and cane, higher than a man and closed from the
 // ground up, so that one sees nothing of the clubs but their roofs.
 const /* its feathery tops stand against the sea along half of the beach (0111) */kinds=['olive2','bamboo0','macro1','macro1','olive3','bush0','olive2','bamboo0'],belt=(x:number,z:number,i:number,k=1)=>{const n=kinds[floor(r(i,57)*8)],cane=n==='bamboo0',dark=n==='macro1',h=(dark?4.4+1.7*r(i,54):cane?6.2+2.0*r(i,54):5.2+2.6*r(i,54))*k;out.push({kind:'scrub',name:n,x,y:dark?-.3:n[0]==='o'?-.9:-.2,z,w:h*(dark?1.15:cane?.72:1.0+.42*r(i,55)),h,yaw:i*1.3,/* the light tops of the cane stand before scrub that is nearly black in its shade */tint:(cane?.66:n==='bush0'?.26:.32)+.26*r(i,56)})}
 for(let i=0;i<120;i++){const x=-34+76*r(i,51);belt(x,-141.5-20*r(i,52)**1.3,i,.82+.34*Math.exp(-(((x-13)/6)**2))+.12*sin(x*.7))}for(let i=0;i<90;i++)belt(3+66*r(i,61),-160-22*r(i,62),i+130,.62);for(let i=0;i<70;i++)belt(-100+66*r(i,71),-150-26*r(i,72),i+250,.92)
 // Cane and rushes fill the wet field behind the long tent. They stand in thick clumps with worn gaps between them.
 for(let i=0;i<46;i++){const cx=42+62*r(i,41)**1.2,cz=-86+112*r(i,42),wide=4+9*r(i,43),n=floor(9+wide*2.1);for(let j=0;j<n;j++){const a=6.3*lot([i,j,51]),d=wide*lot([i,j,52])**.5,x=cx+d*cos(a)*1.3,z=cz+d*.8*sin(a),h=(2.6+1.5*lot([i,j,53]))*(1-.25*d/wide);if(x<39.4||z>29)continue;out.push({kind:'scrub',name:'bamboo0',x,y:0,z,w:h*(.8+.4*lot([i,j,54])),h,yaw:a*3,tint:.62+.4*lot([i,j,55])})}}
 for(let i=0;i<46;i++){const z=-138+100*i/46;out.push({kind:'scrub',name:i%3?'bush0':'olive2',x:35.6+.8*r(i,21),y:-.3,z,w:2.1,h:2.2+1.2*r(i,22),yaw:i,tint:.8+.3*r(i,23)})}
 for(let i=0;i<44;i++){const h=3.7+1.7*r(i,31);out.push({kind:'scrub',name:['bush0','macro1','olive3','bamboo0','bamboo0'][i%5],x:2+39*i/44,y:-.3,z:-138.4-1.2*r(i,32),w:h*(i%5===1?.9:1.05),h,yaw:i*1.7,tint:.62+.3*r(i,33)})}
 // One closed wood on the side of the stand and round the ring where they warm up (0077, 0088, 0107): a stem every seven or eight
 // metres, crowns that touch, none in line with the next, and single bays where a car stands.
 const pine=(x:number,z:number,i:number)=>{const h=6.6+6.4*r(i,61)**1.6;/* A few old ones stand well above the rest, and beside them one sees through (0089, 0032). */out.push({kind:'pine',x,y:0,z,w:h*(.88+.42*r(i,62)),h,yaw:i*2.3,tint:.62+.46*r(i,63)})}
 let n=0;for(let i=0;i<30;i++)for(let j=0;j<15;j++){const x=-33.6-7.2*j-(i%2?3.6:0)+3.4*(r(n,64)-.5),z=-66+7.3*i+3.4*(r(n,65)-.5);if(r(++n,66)<.84-.02*j)pine(x,z,n)}
 for(let i=0;i<17;i++)for(let j=0;j<10;j++){const x=40.6+7.2*j+(i%2?3.6:0)+3.4*(r(n,64)-.5),z=36+7.3*i+3.4*(r(n,65)-.5);if(r(++n,66)<.90)pine(x,z,n)}
 for(let i=0;i<6;i++)for(let j=0;j<9;j++){const x=-30+7.4*j+(i%2?3.7:0)+3.4*(r(n,64)-.5),z=117+7.3*i+3.4*(r(n,65)-.5);if(r(++n,66)<.90&&abs(x-(27+.55*(z-112)))>5)pine(x,z,n)}
 return out
}
export const ramatuelle:Setting={fair:null,whole,
 land:{keep:(x,z,h)=>!(x>-28.6&&x<36&&z>-140&&z<112),plants:growth(),parasols:undefined,chop:1.3,crests:1.7,open:1,deep:0x074a7a,shallow:0x3a93a0,offing:0x043070,lawn:0x4f6433,field:0x676f42,soil:0x7a6a54}}
void cos;void handrail;void parasol
