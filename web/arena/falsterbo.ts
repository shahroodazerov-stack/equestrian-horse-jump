// Falsterbo: the jumping arena of the horse show on the heath at Skanor, in the week of the Nations Cup and the Grand Prix.
// The sizes come from an aerial picture that was taken during the show, the heights and the woodwork from 422 pictures of
// it; docs/venues/falsterbo.md has them. The gate with the white arch is at +z beside the clock house, with the house of the riders behind it on the right; the stand of the derby
// in the far corner on the right, the terrace of the guests on the left, the long green stand on the right.
import type {Plant} from '../groves'
import {aloft} from './real/aloft'
import {lamp} from '../bulbs'
import type {P3} from './body'
import {Face} from './joinery'
import {lot,washed} from './lived'
import type {Work} from './parts'
import type {Setting} from './places'
import {cabin,pleats,type Opening} from './real/cabins'
import {barrier,facing} from './real/bits'
import {truck} from './real/trailer-truck'
import {cars,lane} from './real/cars'
import {garden} from './real/hedge'
import {derbyLawn} from './real/derby-lawn'
import {fill,sign,slope,word} from './real/craft'
import {crowns,surveyed} from './real/heath-wood'
import {hallScreen} from './real/screen'
import {curtain,deck,dining,hall,handrail,pagoda,parasol,stairs} from './real/marquee'
import {along,ribbon,type Panel} from './real/ribbon'
import {cable,crewCorner,edge,gear,mike,press,remote,speaker,steward,tap,tv,type Put} from './real/ringside'
import {today,type Stage} from './real/stage'
import {flags,screenFrame,type Pole} from './real/truss'
import {atHome,aside,outlineOf,slabs,under,yard,type Lid} from './real/yard'
import {boardsAt} from './sponsors'
import {ease,mound,turfed} from './sward'
import {paint} from './surfaces'
import {passers} from './real/ways'

const {sin,cos,PI,max,min,round,floor,abs,hypot,sqrt}=Math
const navy='#1f2c55',violet=0x2a2c55
const green=()=>paint('timber',0x39543a),worn=()=>paint('timber',0x938e84),board=()=>paint('timber',0xdfddd6),post=()=>paint('steel',0x43604a),lapped=()=>paint('timber',0xc6cacd),alu=()=>paint('zinc',0xaeb4b6),white=()=>paint('sheet',0xf2f1ec)
const grey=(t:number):P3=>[t,t,t]
type Pen=CanvasRenderingContext2D
const serif='"EB Garamond",serif',sans='"Barlow Condensed",sans-serif'
// ---------------------------------------------------------------- rows of planks
// Built by the club itself, in timber that has turned grey: treads, a dark board under each, a plank to sit on. Green boards
// close the front and the ends. Nobody has a number, so people move up where friends came.
type Bench={w:number,rows:number,first:number,up?:number,back?:number,full:number,seed:number,aisles?:readonly number[],ends?:'l'|'r'|'lr'|'',shade?:number,rail?:boolean,/* metres that each row is longer than the one before it, left and right, for every metre it lies farther back */fan?:readonly [number,number]}
function benches(k:Work,f:Face,p:Bench){
 const {b,low}=k,{w,rows,first,up=.37,back=.80,full,seed,aisles=[],ends='lr',fan=[0,0]}=p,L=(j:number)=>-w/2-fan[0]*j*back,R=(j:number)=>w/2+fan[1]*j*back,r=(i:number,j=0)=>lot([seed,i,j]),G=green(),W=worn(),D=paint('timber',0x4c4a43),free=(u:number)=>aisles.every(a=>abs(u-a)>.52),long=low?w:5.2,n=max(1,round(w/long))
 for(let v=.03;v<first-.1;v+=low?first:.21)washed(b,grey(.86+.22*r(round(v*50),1)),()=>f.box(G,-w/2,w/2,v,min(first-.06,v+(low?first:.195)),-.03,0,'kb'))
 for(let j=0;j<rows;j++){const v=first+j*up,o=-j*back,l_=L(j),w_=R(j)-l_;for(let i=0;i<n;i++){const a=l_+w_*i/n,c=a+w_/n-.015,t=(p.shade??1)*(.84+.26*r(i,j+40));washed(b,[t,t*.99,t*.97],()=>f.box(W,a,c,v-.05,v,o-back-.02,o+.02,'kb'));f.box(D,a,c,v-up+.0,v-.05,o-.04,o-.01,'kbtlr');const q=t*(.92+.16*r(i,j+60));washed(b,[q,q*.985,q*.955],()=>f.box(W,a+.02,c,v+.39,v+.435,o-.66,o-.35,low?'kb':''))}
  /* On the day of the derby they sit shoulder to shoulder, out to the last seat of the row (0161, 0115). */const pitch=low?1.02:.505;for(let u=l_+.34;u<l_+w_-.3;u+=pitch){if(!free(u))continue;const e=1-min(1,abs(u)/(w/2))**20*.22,g=.95+.05*sin(u*.62+j*1.7+seed);if(r(round(u*20),j+3)<full*e*g)k.person(...f.at(u+.10*(r(round(u*20),j+90)-.5),v,o-.46),!(j===rows-1&&r(round(u*20),7)<.15),f.yaw)}}
 for(const a of aisles)for(let j=0;j<rows;j++)f.box(W,a-.55,a+.55,first+(j-1)*up+up/2-.04,first+(j-1)*up+up/2,-j*back,-j*back+.30,'b')
 const H=first+(rows-1)*up,O=-rows*back;for(const e of ends?[...ends].map(q=>q==='l'?-1:1):[]){if(fan[e<0?0:1])continue;const u=e*(w/2+.02),m=low?1:6;for(let i=0;i<m;i++){const t0=i/m,t1=(i+1)/m,o0=O*t0,o1=O*t1,q=(o:number,v:number)=>f.at(u,v,o),top=(t:number)=>first+.12+(H-first)*t;washed(b,grey(.85+.24*r(i,e+77)),()=>b.leaf(G,q(o0,.03),q(o1,.03),q(o1,top(t1)),q(o0,top(t0))))}
  for(const y of [.62,1.02])b.bar(W,f.at(u,first+y,.0),f.at(u,H+y,O),.045,.13);for(let i=0;i<=4;i++)b.bar(W,f.at(u,first+(H-first)*i/4,O*i/4),f.at(u,first+(H-first)*i/4+1.06,O*i/4),.08,.08,false)}
 if(p.rail!==false){for(const y of [.55,1.0])f.box(W,-w/2,w/2,H+y,H+y+.13,O-.06,O-.02,'b');for(let i=0;i<=round(w/2.4);i++){const u=-w/2+w*i/round(w/2.4);f.box(W,u-.045,u+.045,low?H:0,H+1.12,O-.13,O-.05,'b')}}
 return {H,O}
}
// ---------------------------------------------------------------- the ground
function ground(k:Work,s:Stage){
 const {b,low}=k,tar=paint('render',0x69655f),sand=paint('render',0xc4ae8c),earth=paint('fibre',0x352f24)
 // The road behind the clock house bends to the tents, and one goes past the bleachers in the south.
 slabs(b,tar,[[-46,78],[34,77],[48,71],[56,63],[60,64],[50,77],[36,82.5],[-46,84]],.022,{w:6,d:4,yaw:.03,tone:(i,j)=>grey(.90+.18*lot([i,j,2]))})
 slabs(b,tar,[[-44,-84],[-10,-93],[24,-97],[42,-104],[56,-100],[54,-88],[62,-60],[64,30],[58,63],[54,62],[59.5,28],[59.5,-55],[50,-86],[46,-94],[26,-91.5],[-8,-87.5],[-44,-79]],.024,{w:7,d:5,tone:(i,j)=>grey(.88+.2*lot([i,j,3]))})
 // Where the public walks nothing grows any more. Bark was strewn on the wet corners.
 slabs(b,sand,[[-46.2,-64],[-41.9,-64],[-41.9,45],[-39.9,59],[-46.2,20]],.016,{w:3.2,d:3.2,yaw:.4,tone:(i,j)=>grey(.72+.30*lot([i,j,4]))});const trod:readonly (readonly [number,number,number,number,number])[]=[[-36.4,61.0,4.2,2.6,120],[-36.6,64.6,2.2,3.0,70],
  // Every rider keeps to the middle, none to the same line: a path of small bare places as far as the hard ground, and one along its edge.
  ...Array.from({length:12},(_,i)=>[-35.9+1.7*(lot([i,1,306])-.5),66.4+1.12*i+.6*lot([i,2,306]),.7+1.7*lot([i,3,306])**1.6,1.0+1.9*lot([i,4,306]),34] as const),
  ...Array.from({length:9},(_,i)=>[-39.2+.78*i+.3*lot([i,5,306]),77.72+.10*lot([i,6,306]),.8+.7*lot([i,7,306]),.35+.5*lot([i,8,306]),18] as const),[-35.8,91.0,3.0,3.2,80]];
 for(const [x,z,w,d,many] of trod){
  // Trodden through in clods: whole in the middle, single ones between the grass toward the edge.
  for(let i=0,n=low?max(5,many>>2):many;i<n;i++){const q=sqrt(lot([i,round(x*10),301])),e=q*q*q,a=2*PI*lot([i,round(z*10),302]),r=(.24-.16*e)*(.6+.8*lot([i,round(z*10),303])),X=x+w*.58*q*cos(a),Z=z+d*.58*q*sin(a),y=.013+.006*lot([i,round(z*10),304]),tone=.62+.34*lot([i,round(z*10),305])+.12*(1-e),P=(k:number):P3=>{const t=k*PI/3+a,l=r*(.68+.5*lot([i,k%6,round(z*10)]));return [X+l*cos(t),y,Z+l*1.25*sin(t)]}
   washed(b,[tone*(1-.16*e),tone*(1+.02*e),tone*(1-.22*e)],()=>{b.leaf(earth,P(0),P(1),P(2),P(3),[0,1,0]);b.leaf(earth,P(3),P(4),P(5),P(0),[0,1,0])})}}
 slabs(b,sand,[[46.2,-24],[47.2,-24],[47.2,18],[42.8,38],[40,58],[33,66],[31,61],[37.8,52.4],[42,37],[45,18]],.017,{w:2.8,d:2.8,yaw:.2,tone:(i,j)=>grey(.72+.28*lot([i,j,6]))});slabs(b,sand,[[57,66],[62,64],[84,64],[84,76],[52,76]],.02,{w:4,d:3,yaw:.1,tone:(i,j)=>[.92+.2*lot([i,j,7]),.80,.68]})
 // Two rings of sand behind it, one for those who are next.
 for(const [x0,x1,z0,z1,n] of [[4,88,88,136,8],[-82,-47,87,156,9]] as const){slabs(b,paint('render',0xccb491),[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],.02,{w:7,d:6,yaw:.5,tone:(i,j)=>grey(.93+.10*lot([i,j,n]))});timberRail(k,[[x0,z1],[x0,z0],[x1,z0],[x1,z1]],3.2)}
 void s
}
// White posts, three rails of split board, some sag. They paint it every June and one sees where they were in a hurry.
function timberRail(k:Work,pts:readonly (readonly [number,number])[],every=2.45,rails:readonly number[]=[.42,.82,1.22],h=1.34){
 const {b,low}=k,W=board();let n=0;for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],l=hypot(q[0]-p[0],q[1]-p[1]),m=max(1,round(l/(low?every*2:every))),at=(t:number,y:number):P3=>[p[0]+(q[0]-p[0])*t,y,p[1]+(q[1]-p[1])*t]
  for(let j=0;j<=m;j++,n++){const t=.88+.16*lot([n,i,51]);washed(b,[t,t*.99,t*.96],()=>{if(j<m||i===pts.length-1)b.bar(W,at(j/m,0),at(j/m,h+.03*lot([n,3,51])),.115,.115);if(j<m)for(const y of rails)b.bar(W,at(j/m,y-.02*lot([n,y,52])),at((j+1)/m,y-.02*lot([n+1,y,52])),.05,.135,false)})}}
}
// ---------------------------------------------------------------- the long green stand
const longU=[-25,25] as const
function longStand(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,47.3,0,-6.5,-PI/2),[u0,u1]=longU,G=green(),P=post(),dark=paint('timber',0x2f3a30)
 benches(k,f,{w:50,rows:11,first:1.12,up:.38,full:1.25,seed:181,aisles:[-16.6,-8.3,0,8.3,16.6],rail:false,shade:.8})
 // The wall at the back is of upright green boards, with a slit of light under the roof.
 const back=-11*.80-.3;for(let u=u0;u<u1-.1;u+=low?10:2.5)washed(b,grey(.82+.3*lot([round(u*2),4,181])),()=>f.box(G,u,u+(low?10:2.48),0,6.62,back-.08,back,'b'));f.box(dark,u0,u1,6.62,6.71,back-.1,back+.02,'')
 slope(k,f,u0-.8,u1+.8,[1.9,7.80],[back-1.1,7.15],paint('sheet',0x7f978a),paint('sheet',0x93a48c),{rib:.62,edge:paint('timber',0x4a5a4c)})
 // Posts of green steel every eight metres, a beam between them, brackets that reach for the eaves.
 for(let i=0;i<=6;i++){const u=u0+.15+(u1-u0-.3)*i/6;f.box(P,u-.11,u+.11,0,7.2,-1.15,-.90,'b');f.box(P,u-.10,u+.10,0,7.1,back+.05,back+.27,'b');b.bar(P,f.at(u,7.51,1.7),f.at(u,6.98,back-.8),.14,.26);b.bar(P,f.at(u,5.5,-1.0),f.at(u,6.98,.9),.10,.12)}
 f.box(P,u0,u1,6.05,6.30,-1.12,-.94,'')
 // White boards hang between the posts and say where one is.
 const text=['FALSTERBO','LÅNGA LÄKTAREN','FALSTERBO','HORSE SHOW','LÅNGA LÄKTAREN','FALSTERBO'];for(let i=0;i<6;i++){const a=u0+.35+(u1-u0-.3)*i/6,c=a+(u1-u0-.3)/6-.42;f.box(board(),a,c,6.02,7.05,-.92,-.86,'');sign(k,f,'long stand '+text[i],a+.05,c-.05,6.06,7.01,-.85,(q,w,h)=>{fill(q,w,h,'#efeee8');q.strokeStyle='rgba(60,62,70,.35)';q.lineWidth=2;q.strokeRect(4,4,w-8,h-8);word(q,text[i],w/2,h*.54,h*(text[i].length>10?.82:.94),text[i].length>10?'#23252b':navy)},64)}
 if(!low)for(let i=0;i<12;i++)lamp(s.root,...f.at(u0+2.1+i*4.16,6.1,-5.4),1.2,.05,.12)
 // Its wings lie under the open sky and turn with the rail.
 const a=facing(b,[46.7,18.7],[42.9,38.9]),c=facing(b,[44.5,-52.2],[46.95,-31.55]);for(const [q,n] of [[a,0],[c,1]] as const){const g=new Face(b,...q.f.at(q.L/2,0,0),q.yaw);benches(k,g,{w:q.L,rows:10,first:1.12,up:.37,full:1.25,seed:182+n,aisles:n?[7.6]:[-7.4],ends:n?'l':'r'})}
}
// ---------------------------------------------------------------- the stand of the derby
function derbyStand(k:Work){
 // One roof with a bend in it, high to the ring and low behind, on posts of zinc. There is no wall: over the last row one sees into the birches (0054, 0198, 0019).
 const {b,low}=k,p0=[30.0,-69.4] as const,p1=[40.3,-69.2] as const,p2=[44.6,-60.6] as const,A=facing(b,p0,p1),B=facing(b,p1,p2),P=paint('steel',0x8f959a),roof=paint('sheet',0x4d555b),lid=paint('timber',0x4a4d47),beam=paint('timber',0x3d443d)
 const fA=new Face(b,...A.f.at(A.L/2,0,0),A.yaw),fB=new Face(b,...B.f.at(B.L/2,0,0),B.yaw),lean=.625
 benches(k,fA,{w:A.L-1.1,rows:10,first:1.2,up:.42,full:1.25,seed:186,ends:'l',rail:false,shade:.86,fan:[0,lean]});benches(k,fB,{w:B.L-.5,rows:10,first:1.2,up:.42,full:1.25,seed:187,ends:'r',rail:false,shade:.86,fan:[lean,0]})
 const front=2.1,rear=-10.4,hi=9.35,lo=7.30,v=(o:number)=>hi+(lo-hi)*(front-o)/(front-rear)
 // A point under the roof: along the line of the posts by u, o metres before it, and at the bend on the line that halves the angle.
 const spot=(q:0|1,t:number,o:number,dv=0):P3=>{const w=q?B.L:A.L,a=q?-w/2-lean*(-o):-w/2-.7,c=q?w/2+.7:w/2+lean*(-o),f=q?fB:fA;return f.at(a+(c-a)*t,v(o)+dv,o)}
 for(const q of [0,1] as const){const n=low?1:3;for(let i=0;i<n;i++){washed(b,grey(.90+.16*lot([i,q,186])),()=>b.quad(roof,spot(q,i/n,front),spot(q,(i+1)/n,front),spot(q,(i+1)/n,rear),spot(q,i/n,rear)))}b.quad(lid,spot(q,0,rear,-.15),spot(q,1,rear,-.15),spot(q,1,front,-.15),spot(q,0,front,-.15))
  for(const o of [front,rear])b.bar(beam,spot(q,0,o,-.13),spot(q,1,o,-.13),.10,.34);if(!low)for(const o of [-1.4,-3.6,-5.8,-8.0])b.bar(beam,spot(q,0,o,-.24),spot(q,1,o,-.24),.09,.16);b.bar(beam,spot(q,q,front,-.13),spot(q,q,rear,-.13),.10,.34)
  if(!low)for(let i=0;i<=11;i++)b.bar(roof,spot(q,i/11,front,.02),spot(q,i/11,rear,.02),.05,.045,false)
  // Rafters over the posts, struts under them.
  for(const t of q?[.5,.94]:[.07,.53,1]){const c=spot(q,t,-9.3),g=spot(q,t,.12);b.bar(beam,spot(q,t,front-.1,-.34),spot(q,t,rear+.1,-.34),.16,.30);b.bar(P,[g[0],0,g[2]],[g[0],g[1]-.45,g[2]],.22,.22);b.bar(P,[c[0],0,c[2]],[c[0],c[1]-.45,c[2]],.18,.18);if(!low){const e=spot(q,t,-1.9,-.5);b.bar(P,[g[0],g[1]-1.9,g[2]],e,.09,.11)}}
  const f=q?fB:fA,w=(q?B.L:A.L)/2,t=q?'LÄKTAREN':'DERBY';f.box(board(),-w+.16,w-.16,7.05,8.12,.24,.30,'');sign(k,f,'derby '+t,-w+.22,w-.22,7.10,8.07,.31,(c,W,H)=>{fill(c,W,H,'#efeee8');word(c,t,W/2,H*.55,H*.80,'#23252b')},70)}
 // At the bend the pipe for the rain comes down the post.
 b.pipe(paint('zinc',0xa9afb2),[[40.16,8.6,-69.0],[40.16,.1,-69.0]],.05,low?4:7)
 // Its side to the bleachers is a stair of sawn planks behind a rail (0019).
 {const f=fA,u=-A.L/2-.55,n=low?6:16,T=paint('timber',0x8d7d64);for(let i=0;i<n;i++)f.box(T,u-.5,u+.5,.30+.30*i-.045,.30+.30*i,-.9-.50*i,-.42-.50*i,'b');for(const e of [-.52,.52])for(const y of [.55,1.0])b.bar(P,f.at(u+e,.30+y,-.7),f.at(u+e,.30*n+y,-.7-.5*n),.05,.07)}
}
// ---------------------------------------------------------------- the far end
function farEnd(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,-1.6,0,-69.6,0);benches(k,f,{w:49,rows:10,first:1.12,up:.37,full:1.25,seed:188,aisles:[-16.4,4.9,12.2]})
 // Two boxes one on the other for whoever judges and for the clock: white sheet, a dark pane all along, the bank's name twice.
 const t=new Face(b,-25.4,0,-68.9,.03),W=white(),D=paint('steel',0x24282c),dim=paint('sheet',0x8f918f),list=boardsAt(s.site);for(const [j,v] of [2.7,5.35].entries()){
  // Open to the ring over a sill; inside a grey back wall, a table along the sill, and on it what they need.
  t.box(W,-3.6,3.6,v,v+1.05,-.12,0,'');t.box(W,-3.6,3.6,v+2.24,v+2.5,-3.2,0,'');t.box(W,-3.6,3.6,v,v+2.24,-3.2,-3.1,'f');for(const e of [-1,1])t.box(W,e*3.55-.05,e*3.55+.05,v+1.05,v+2.24,-3.2,0,'bt');t.box(dim,-3.5,3.5,v+.02,v+2.24,-3.1,-3.04,'b');t.box(dim,-3.5,3.5,v,v+.06,-3.1,-.12,'b')
  for(let i=1;i<5;i++)t.box(W,-3.5+7*i/5-.035,-3.5+7*i/5+.035,v+1.05,v+2.24,-.08,.03,'bt');t.box(paint('timber',0x9a7d58),-3.45,3.45,v+.86,v+.90,-.72,-.14,'');if(!low)for(let i=0;i<4;i++){const u=-2.7+1.75*i+.3*lot([i,j,195]);t.box(D,u-.26,u+.26,v+1.0,v+1.31,-.38,-.35,'');t.box(D,u-.02,u+.02,v+.90,v+1.0,-.37,-.35,'')}
  sign(k,t,'tower '+j,-3.5,3.5,v+.08,v+.98,.03,(c,w,h)=>{fill(c,w,h,'#f0efe9');for(let i=0;i<2;i++){const x=w*(.25+.5*i);word(c,j?'FALSTERBO':list[2].name,x,h*.54,h*.52,'#20242a',j?serif:sans,j?'500':'700',.01)}},70)
  for(let i=0;i<(low?2:5);i++)if(lot([i,j,196])<.85)k.person(...t.at(-2.75+1.4*i+.25*(lot([i,j,197])-.5),v+.06+(i%3===1?0:.42),-1.0-.5*lot([i,j,198])),i%3!==1,t.yaw+.4*(lot([i,j,199])-.5),'loge')}
 for(const u of [-3.4,0,3.4])for(const o of [-.2,-3.0])t.box(alu(),u-.05,u+.05,0,2.7,o-.05,o+.05,'b');t.box(paint('canvas',violet),-3.6,3.6,.05,2.66,-.02,.03,'b');stairs(k,t.at(-4.3,0,-3.4),t.at(-4.3,2.7,-.4),.8,alu());handrail(k,[t.at(-3.6,7.85,-.1),t.at(3.6,7.85,-.1)],.9,alu(),1.8)
 // The big picture on its frame behind the last row.
 screenFrame(k,{x:-3,z:-82.4,yaw:0,w:15.2,h:9.0,v:6.6,cloth:0x23262b})
 // On the last row at the end by the derby stand a cloth on scaffolding with one name three times over (0019).
 {const list_=boardsAt(s.site)[2].name,u0=13.2,u1=22.8,o=-8.35;f.box(paint('canvas',0xe9eae6),u0,u1,5.35,7.45,o-.05,o,'');sign(k,f,'cloth on the last row',u0+.05,u1-.05,5.4,7.4,o+.01,(c,w,h)=>{fill(c,w,h,'#eceeea');for(let i=0;i<3;i++)word(c,list_.toLowerCase(),w*(.17+.33*i),h*.42,h*.185,'#2f7d57',sans,'600')},60);for(let i=0;i<=4;i++){const u=u0+(u1-u0)*i/4;b.pipe(alu(),[f.at(u,4.4,o-.1),f.at(u,7.5,o-.1)],.024,5);b.pipe(alu(),[f.at(u,7.2,o-.1),f.at(u,4.2,o-1.5)],.024,5)}}
 // White halls of the market behind it, their ridges just over the heads of the last row.
 hall(k,new Face(b,8,0,-137,0),{u0:-26,u1:23,d:16,h:3.3,rise:3.6,bay:6,roof:'along',sides:'wwww'});hall(k,new Face(b,-7,0,-124,0),{u0:-7,u1:7,d:13,h:3.0,rise:3.0,bay:5,roof:'along',sides:'wwww'})
 // Trees of the road, parked cars, the tents of those who sell food.
 const g=new Face(b,0,0,-99,0);for(const [u,o,c] of [[-54,0,0xf2f2ee],[-14,4,0xf2f2ee],[2.4,3,0xf2f2ee]] as const)pagoda(k,g,{u,o,s:6,h:2.4,rise:2.2,cloth:c,walls:'klr'})
}
// What one sees through the gap between the bleachers and the stand of the derby: two white peaks, a wide awning of the market, a blue hoarding,
// and an elder that nobody planted (0019).
function market(k:Work){
 const {b,low}=k,f=new Face(b,27.4,0,-84,.06);for(const [u,o,s_] of [[-2.0,-1.2,4.6],[2.6,-2.6,4.6],[7.4,-9,5]] as const)pagoda(k,f,{u,o,s:s_,h:2.5,rise:3.0,cloth:0xf2f2ee,walls:'klr'})
 // The awning: a low sheet over poles, one corner pulled down.
 const W=paint('canvas',0xecebe6),q=[f.at(3.4,4.5,-6),f.at(12.6,4.0,-6.6),f.at(13.2,3.1,-.6),f.at(4.2,3.5,.2)] as [P3,P3,P3,P3];b.leaf(W,...q);for(const p of q)b.pipe(alu(),[[p[0],0,p[2]],p],.03,low?4:6)
 f.box(paint('sheet',0x1f2c4b),2.2,8.6,.02,1.75,2.4,2.46,'');f.box(paint('sheet',0x33414b),-3.6,1.4,.02,1.45,3.2,3.26,'')
 for(let i=0;i<4;i++)pagoda(k,new Face(b,22.4+i*.2,0,-92+i*.1,0),{u:0,o:-i*4.6-6,s:4.4,h:2.3,rise:2.1,walls:'kl'})
}
// A clock with a white face, figures in black, twenty past two.
function dial(k:Work,f:Face,u:number,v:number,r:number,o:number,night=false){
 k.print.quad(f.at(u-r,v-r,o),f.at(u+r,v-r,o),f.at(u+r,v+r,o),f.at(u-r,v+r,o),k.print.face('clock of the house',256,256,(c,w)=>{fill(c,w,w,'#efeee8');c.fillStyle='#23262b';c.beginPath();c.arc(w/2,w/2,w*.485,0,7);c.fill();c.fillStyle='#f3f1e8';c.beginPath();c.arc(w/2,w/2,w*.445,0,7);c.fill();c.fillStyle='#1b1d21'
  ;['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{c.save();c.translate(w/2,w/2);c.rotate(i*PI/6);word(c,t,0,-w*.355,w*.105,'#1b1d21',serif,'700',-.04);c.restore()});for(let i=0;i<60;i++){c.save();c.translate(w/2,w/2);c.rotate(i*PI/30);c.fillRect(-1,-w*.435,2,w*(i%5?.018:.03));c.restore()}
  for(const [a,l,t] of [[2.33*PI/6,.21,.030],[20*PI/30,.33,.020]] as const){c.save();c.translate(w/2,w/2);c.rotate(a);c.fillRect(-w*t/2,-w*l,w*t,w*(l+.05));c.restore()}}));void night
}
// ---------------------------------------------------------------- the clock house
const house={x:3,z:70.6} as const
function clockHouse(k:Work,s:Stage){
 const {b,low}=k,W=board(),felt=paint('sheet',0x6d6f70),G=paint('glass',0x43535a),dark=paint('timber',0x3b3a38)
 // Eight rows in front of it, from the balcony of the restaurant to the corner of the tents.
 const f=new Face(b,.5,0,62.0,PI);benches(k,f,{w:59.6,rows:9,first:1.12,up:.36,full:1.25,seed:191,aisles:[-22,-11.4,.2,11.6,22.4],rail:false})
 // Its end at the arch: a stair of sawn planks between two wide strings, up to the last row. Somebody always watches from up there.
 {const n=low?8:21,T=paint('timber',0xa08d70),S=paint('timber',0x9a8f7e);for(let i=0;i<n;i++){const t=i/n,c=(i+1)/n,p=(u:number,t_:number)=>f.at(30.75+u,4.0*c,-7.4*t_);washed(b,grey(.86+.24*lot([i,3,191])),()=>{b.quad(T,p(-.62,t),p(.62,t),p(.62,c),p(-.62,c));b.quad(T,f.at(30.13,4.0*t,-7.4*t),f.at(31.37,4.0*t,-7.4*t),p(.62,t),p(-.62,t))})}
  for(const u of [-.66,.66]){b.bar(S,f.at(30.75+u,.12,.1),f.at(30.75+u,4.05,-7.35),.05,.30);b.bar(S,f.at(30.75+u,1.05,.1),f.at(30.75+u,5.0,-7.35),.05,.24);for(let i=0;i<=3;i++)b.bar(S,f.at(30.75+u,4*i/3,-7.35*i/3),f.at(30.75+u,1.0+4*i/3,-7.35*i/3),.09,.09,false)}
  for(let i=0;i<4;i++)k.person(...f.at(30.45+.55*(i%2),1.6+.55*i,-3.1-1.02*i),false,PI+.5*(lot([i,7,191])-.5))}
 // White boards from end to end, one storey on top of the last row: panes between narrow posts, a wide board with the name over them.
 const h=new Face(b,1.4,0,house.z,PI),L=29.6,v=4.1;h.boards(W,-L,L,v-.1,v+.75,0,low?.9:.17);h.box(paint('timber',0x2c2f2e),-L+.2,L-.2,v+.75,v+2.35,-3.3,-3.2,'kb');h.box(W,-L,L,v+2.35,v+2.5,-3.3,.05,'');h.boards(W,-L,L,v+2.5,v+3.55,.0,low?1.05:.17);h.box(W,-L,L,0,v,-7.4,-7.2,'');h.box(W,-L,-L+.2,v,v+3.5,-7.2,0,'b');h.box(W,L-.2,L,v,v+3.5,-7.2,0,'b')
 for(let i=0,u=-L+.1;u<L-.6;i++){const wide=[2.2,2.2,.42,3.4,2.2,2.2,.42][i%7],c=min(L,u+wide);if(wide<1)h.boards(W,u,c,v+.75,v+2.35,0,low?1.6:.17);else{h.sheet(G,u+.06,v+.80,c-.06,v+2.32,-.05);h.box(W,u-.04,u+.05,v+.75,v+2.35,-.04,.04,'bt');if(!low&&wide>3)h.box(W,(u+c)/2-.03,(u+c)/2+.03,v+.75,v+2.35,-.04,.03,'bt')}if(i%3===1)k.person(...h.at((u+c)/2,v+.05,-1.1),true,PI,'loge');u=c}
 h.box(paint('timber',0xe9e4d6),-L+.2,L-.2,v-.02,v+.02,-7,-.1,'b');if(!low)for(let u=-L+3;u<L;u+=5.9)lamp(s.root,...h.at(u,v+2.3,-2.2),1.2,.05,.14)
 sign(k,h,'name of the show',-13.4,13.4,v+2.58,v+3.46,.03,(c,w,H)=>{fill(c,w,H,'#efeee8');word(c,'WELCOME TO FALSTERBO HORSE SHOW',w/2,H*.55,H*1.02,'#23252b',serif,'500',.10)},62)
 // Ends and back, which whoever rides in passes: the same lapped boards, windows of the offices above, doors, a hatch and barred windows below.
 {const up=(at:number,w=1.25):Opening=>({kind:'window',at,w,v:4.95,h:1.2}),low_=(at:number,w=1.0):Opening=>({kind:'window',at,w,v:1.15,h:1.05,bars:true}),way=(at:number,w=.95):Opening=>({kind:'door',at,w,h:2.1,colour:0x3f4a44})
  cabin(k,h.turned(0,0,.0,0),{w:2*L+.08,d:7.44,h:v+3.5,wall:0xdfddd6,skin:'boards',trim:0xeeece5,plinth:0x7b7a74,foot:.34,seed:1868,open:true,roof:false,
   right:[up(-1.9),up(1.75),low_(1.9,1.3),way(-1.6),{kind:'grille',at:.1,w:.55,v:2.5,h:.42}],left:[up(-1.6),up(1.9),way(1.7),low_(-1.5)],
   back:[...[-27.1,-23.9,-19.4,-16.6,-11.3,-7.2,-4.4,.6,3.5,8.9,11.7,16.2,20.8,23.6,27.2].map((u,i)=>up(u,i%4===2?.8:1.35)),...[-26.8,-20.1,-12.2,-3.1,2.2,9.4,18.8,27].map((u,i)=>low_(u,i%3?1.0:1.6)),way(-23.4),way(-8.1,1.7),way(6.2),way(22.9),{kind:'shutter',at:-15.9,w:2.6,h:2.5,colour:0xaeb4b2},{kind:'shutter',at:14.2,w:2.6,h:2.5,colour:0xaeb4b2},{kind:'grille',at:.1,w:.6,v:2.5,h:.4}]})
  // The gables over them, the gutter along the back and its pipes.
  for(const e of [-1,1])for(let i=0,n=low?1:5;i<n;i++){const q=(t:number,out:number)=>[h.at(e*(L+out),v+3.5+.93*t,-.0-4*t),h.at(e*(L+out),v+3.5+.93*t,-7.44+3.44*t)] as const,[A,B]=q(i/n,.07),[C,D]=q((i+1)/n,.045);washed(b,grey(.92+.10*lot([i,e+2,203])),()=>b.leaf(W,A,B,D,C))}
  h.box(paint('zinc',0x9aa0a2),-L-.3,L+.3,v+3.46,v+3.60,-7.82,-7.68,'');if(!low)for(const u of [-29.1,-13.9,1.6,17.6,29.1])b.pipe(paint('zinc',0xa9afb2),[h.at(u,v+3.48,-7.75),h.at(u,v+3.1,-7.52),h.at(u,.42,-7.52),h.at(u,.22,-7.72)],.05,7)}
 // A low roof of felt, and boxes along the middle; `corner` plants the geraniums.
 b.quad(felt,h.at(-L-.3,v+3.55,.35),h.at(L+.3,v+3.55,.35),h.at(L+.3,v+4.45,-4),h.at(-L-.3,v+4.45,-4));b.quad(felt,h.at(L+.3,v+3.6,-7.7),h.at(-L-.3,v+3.6,-7.7),h.at(-L-.3,v+4.45,-4),h.at(L+.3,v+4.45,-4));h.box(paint('zinc',0x9aa0a2),-L-.3,L+.3,v+3.47,v+3.60,.30,.44,'')
 for(let i=0;i<(low?5:15);i++){const u=-6.8+i*(low?2.9:.95);h.box(paint('timber',0x5b4a3a),u-.42,u+.42,v+.44,v+.62,.06,.26,'b');}
 // The tower with the clock rides on the ridge.
 const t=new Face(b,house.x,v+3.6,house.z+1.9,PI),r=1.15;for(let i=0;i<4;i++){const g=t.turned(0,0,-r,i*PI/2),q=new Face(b,...g.at(0,0,r),g.yaw);q.boards(W,-r,r,0,2.75,0,low?.9:.17);for(const e of [-1,1])q.box(W,e*r-.09,e*r+.09,0,2.8,-.02,.06,'b');q.box(W,-r-.12,r+.12,2.72,2.90,-.1,.16,'');if(i!==2)dial(k,q,0,1.55,.88,.05);const prof=[[r+.22,2.90],[r*.74,3.30],[r*.46,3.85],[r*.20,4.55],[.03,5.15]];for(let j=0;j<4;j++){const [x0,y0]=prof[j],[x1,y1]=prof[j+1];b.quad(paint('zinc',0x7c8587),q.at(-x0,y0,x0-r),q.at(x0,y0,x0-r),q.at(x1,y1,x1-r),q.at(-x1,y1,x1-r))}}
 const T=t.at(0,0,-r);b.pipe(paint('steel',0x24272a),[[T[0],T[1]+5.1,T[2]],[T[0],T[1]+6.0,T[2]]],.02,4);b.turn(paint('steel',0x24272a),T[0],T[2],[[0,T[1]+5.35],[.07,T[1]+5.42],[0,T[1]+5.5]],6)
}
// ---------------------------------------------------------------- the house at the gate
// It stands behind the arch on its right and looks at the middle of the ring: a bar and two shops under a green beam, over them a balcony
// for those who own the horses. Place and size come from nine photographs that show it together with the arch (0017, 0088, 0152, 0158, 0165,
// 0190, 0196, 0375, 0395 in sources.tsv): 8.5 m wide, eaves 8.9 m up in front, a roof of one slope that falls to the back.
const inn={x:-46.3,z:67.9,yaw:1.98,half:4.25} as const
function gateHouse(k:Work){
 const {b,low}=k,g=new Face(b,inn.x,0,inn.z,inn.yaw),w=inn.half,D=5.2,W=lapped(),G=paint('timber',0x587743),dark=paint('timber',0x2f4136),grain=worn(),glass=paint('glass',0x3a474c),felt=paint('sheet',0xb9b8b2),step=low?1:.165,v0=3.80,v1=4.12,eave=8.75,back=7.35
 // Upper floor: wide lapped boards, a strip of sliding doors from one side nearly to the other, one of them pushed open.
 g.boards(W,-w,w,6.36,eave,0,step);g.boards(W,-w,-3.12,v1,6.36,0,step);g.boards(W,3.5,w,v1,6.36,0,step);g.box(W,-3.3,3.68,6.32,6.48,-.02,.045,'k')
 const panes=[-3.12,-1.8,-.48,.84,2.16,3.5];for(let i=0;i<5;i++){const a=panes[i],c=panes[i+1];if(i!==2)g.sheet(glass,a+.05,v1+.08,c-.05,6.30,i%2?-.05:-.10);for(const u of [a,c])g.box(W,u-.05,u+.05,v1,6.32,-.12,i%2?.0:-.04,'bt')}
 g.box(paint('timber',0xb9b2a4),-3.1,3.48,v1,6.32,-3.0,-2.9,'b');g.box(paint('timber',0xe6e2d8),-3.1,3.48,6.30,6.34,-3,-.1,'');g.box(paint('timber',0x8e8272),-3.1,3.48,v1-.02,v1,-3,0,'b')
 // The badge on its white plate.
 {const x0=-.35,x1=1.40,y0=6.62,y1=8.58,o=.05;g.box(W,x0-.04,x1+.04,y0-.04,y1+.04,0,o,'k');sign(k,g,'badge of the show',x0,x1,y0,y1,o+.012,(c,w_,h)=>{fill(c,w_,h,'#efeee8');const x=w_/2,y=h*.47,R=w_*.27,gold='#a58f5c',blue='#22304e'
  c.strokeStyle='#6d6a62';c.lineWidth=w_*.018;for(const e of [-1,1]){c.beginPath();c.moveTo(x-e*w_*.42,h*.13);c.lineTo(x+e*w_*.40,h*.86);c.stroke();c.fillStyle=gold;for(let i=0;i<9;i++){const a_=PI*(.62+.085*i),q=R*1.36;for(const t of [-1,1]){c.save();c.translate(x+e*q*-cos(a_)*-1,y-q*sin(a_-PI*.5)*.95);c.rotate(e*(a_-PI*.5)+t*.55);c.beginPath();c.ellipse(0,0,w_*.014,w_*.046,0,0,7);c.fill();c.restore()}}}
  c.fillStyle=blue;c.beginPath();c.arc(x,y,R,0,7);c.fill();c.strokeStyle='#d8cfae';c.lineWidth=w_*.012;for(const t of [.93,.66]){c.beginPath();c.arc(x,y,R*t,0,7);c.stroke()}c.strokeStyle='#efece0';c.lineWidth=w_*.045;c.beginPath();c.moveTo(x-R*.24,y+R*.36);c.bezierCurveTo(x-R*.66,y-R*.58,x+R*.66,y-R*.58,x+R*.24,y+R*.36);c.stroke()
  word(c,'FALSTERBO',x,h*.105,h*.105,blue,serif,'600',.10);c.fillStyle=blue;c.beginPath();c.moveTo(w_*.14,h*.70);c.quadraticCurveTo(x,h*.82,w_*.86,h*.70);c.lineTo(w_*.86,h*.80);c.quadraticCurveTo(x,h*.92,w_*.14,h*.80);c.fill();word(c,'HORSE SHOW',x,h*.818,h*.070,'#efece0',serif,'600',.08)},120)}
 // The other three walls, and the roof with its rafters showing under the eaves.
 const slopeAt=(o:number)=>eave+(back-eave)*-o/D;for(const e of [-1,1]){const q=g.turned(e*w,0,-D/2,e*PI/2);q.boards(W,-D/2,D/2,v1,back,0,step);b.leaf(W,g.at(e*w,back,0),g.at(e*w,back,-D),g.at(e*w,back+.02,-D),g.at(e*w,eave,0));q.boards(dark,-D/2,D/2,.02,v1,0,low?1:.21)}
 {const q=g.turned(0,0,-D,PI);q.boards(W,-w,w,v1,back,0,step);q.boards(dark,-w,w,.02,v1,0,low?1:.21)}
 {const a=1.15,c=-D-.55,e=w+.95,y=(o:number)=>slopeAt(o)+.12,t=.20,p=(u:number,o:number,d=0)=>g.at(u,y(o)+t-d,o);b.quad(felt,p(-e,a),p(e,a),p(e,c),p(-e,c));b.quad(W,p(-e,c,t),p(e,c,t),p(e,a,t),p(-e,a,t));for(const [u,o,u_,o_] of [[-e,a,e,a],[e,a,e,c],[e,c,-e,c],[-e,c,-e,a]] as const)b.quad(W,p(u,o,t+.06),p(u_,o_,t+.06),p(u_,o_,-.03),p(u,o,-.03))
  if(!low)for(let i=0;i<=8;i++){const u=-w-.7+(2*w+1.4)*i/8;b.bar(W,g.at(u,y(a)-.07,a-.06),g.at(u,y(0)-.07,0),.06,.14,false)}}
 // Balcony: planks gone grey, posts sawn from the same wood, glass between them, white wire chairs, and it runs on round the corner.
 const O=1.75,U0=-w-.55,U1=w+1.9;g.box(grain,U0,U1,v1-.12,v1,0,O,'k');g.box(paint('timber',0x857b6b),w,U1,v1-.12,v1,-D+.4,0,'k');for(let i=0;i<4;i++)for(const [n,q,a,c] of [[0,g,U0,U1],[1,g.turned(U1,0,(O-D+.4)/2,PI/2),-(O+D-.4)/2,(O+D-.4)/2]] as const){const v=v0+.20*i,m=low?1:3;for(let j=0;j<m;j++){const t=.80+.34*lot([i,j,n+211]);washed(b,[t,t*.98,t*.95],()=>q.box(grain,a+(c-a)*j/m,a+(c-a)*(j+1)/m-.012,v+.006,v+.195,n?-.05:O-.05,n?0:O,''))}}
 for(let i=0,u=U0+.1;u<U1+.05;i++,u+=(U1-U0-.2)/6)g.box(grain,u-.045,u+.045,v0+.7,v0+1.52,O-.09,O-.01,'b');if(!low)for(let i=0;i<6;i++){const a=U0+.2+(U1-U0-.2)*i/6,c=a+(U1-U0-.2)/6-.2;g.box(paint('zinc',0xb9c6c2),a,c,v0+1.44,v0+1.465,O-.055,O-.04,'b');g.box(paint('zinc',0x9aa8a4),a,c,v0+.84,v0+.86,O-.055,O-.04,'t')}
 if(!low)for(let i=0;i<7;i++)k.seats.push([...g.at(-3.9+1.25*i+.2*(i%2),v1,1.05-.25*(i%3)),g.yaw+.5*(lot([i,8,211])-.5),0xe9e8e2,1])
 for(let i=0;i<(low?5:11);i++){const q=(j:number)=>lot([i,j,192]);k.person(...g.at(U0+.6+(U1-U0-1.2)*(i+.5*q(1))/11,v1+.01,1.35-1.0*q(2)*q(2)),false,g.yaw+1.1*(q(4)-.5),'loge')}for(let i=0;i<3;i++)k.person(...g.at(-2.2+2.1*i,v1+.02,-1.4),false,g.yaw+.6*(i-1),'loge')
 stairs(k,g.at(U1-.55,0,-D-3.4),g.at(U1-.55,v1,-D+.3),1.1,grain)
 // Under it a beam as green as the stands, dark boards, windows with white frames, a shelf for the glasses.
 g.box(G,U0-.05,U1+.05,3.30,v0,O-.12,O+.02,'');g.box(paint('timber',0x3b4038),U0,U1,3.72,v0,-.1,O-.1,'t');for(const u of [U0+.12,-.1,w-.1,U1-.12])g.box(W,u-.075,u+.075,0,3.32,O-.24,O-.09,'b')
 g.boards(dark,-w,w,2.86,3.72,0,low?.9:.21);g.boards(dark,-w,-3.4,.02,2.86,0,low?1.4:.21);g.boards(dark,3.6,w,.02,2.86,0,low?1.4:.21);g.boards(dark,-3.4,3.6,.02,1.05,0,low?1:.21);g.box(paint('timber',0x3a2c22),-3.4,3.6,.02,2.86,-2.4,-2.3,'b');g.box(paint('timber',0xd9d3c4),-3.6,3.8,1.05,1.12,-.35,.42,'')
 g.box(W,-3.75,3.95,2.78,2.94,.0,.09,'k');for(const u of [-3.4,-1.65,.1,1.85,3.6])g.box(W,u-.05,u+.05,1.12,2.80,-.04,.06,'bt')
 for(const [u,c] of [[-3.35,-1.7],[1.9,3.55]] as const)g.box(paint('canvas',0xd6d1c4),u,c,1.14,2.78,-.22,-.18,'b')
 sign(k,g,'bar at the gate',-3.05,-.75,2.97,3.52,.10,(c,w_,H)=>{fill(c,w_,H,'#efece2');c.fillStyle='#2c5340';c.fillRect(w_*.018,H*.075,w_*.964,H*.85);word(c,'RYTTARBAREN',w_/2,H*.55,H*.52,'#f1dea6',serif,'500',.06)},90);sign(k,g,'saddler at the gate',1.0,2.9,2.97,3.52,.10,(c,w_,H)=>{fill(c,w_,H,'#efece2');c.fillStyle='#8a2a30';c.fillRect(w_*.022,H*.075,w_*.956,H*.85);word(c,'Sadelmakare',w_/2,H*.53,H*.52,'#efe6d2',serif,'500',.02)},90)
 for(let i=0;i<4;i++)k.person(...g.at(-2.8+1.7*i,.05,-1.2),false,g.yaw+.4*(i%2?1:-1),'waiter')
 // Between the house and the rail they stand five deep whenever somebody comes in, and nobody gives up a place in front.
 for(let i=0;i<(low?44:150);i++){const q=(j:number)=>lot([i,j,198]),d=q(2)**1.6,z=46.4+13.2*q(1),x=-40.35-4.6*d-(z>59?.4:0);k.person(x,.03,z,false,PI/2+.35*(z-53)/8+(q(3)<.16?1.6*(q(4)-.5):.55*(q(4)-.5)))}
 for(let i=0;i<(low?4:14);i++){const q=(j:number)=>lot([i,j,199]);k.person(...g.at(-w+2*w*q(1),.03,.9+1.0*q(2)),false,g.yaw+3.4*(q(3)-.5))}
 // Two flags on bent poles tell from far where one can buy something.
 for(const [u,o,lean] of [[-4.9,3.1,.05],[5.4,3.6,-.04]] as const){const n=low?5:9,R=paint('canvas',0xb3262c),B=paint('canvas',0x9c2329),at=(t:number,e:number,by=0):P3=>{const y=.35+3.55*t,wide=.78*min(1,t*5+.35)*(1-max(0,t-.72)**2*8.5);return g.at(u+e*max(.04,wide)+lean*y*y*.25,y,o+.05*sin(e*3+t*5)+by)}
  b.pipe(paint('steel',0x2b2e31),[g.at(u,0,o),g.at(u+lean*.9,1.9,o),g.at(u+lean*4,3.95,o)],.02,3);for(let i=0;i<n;i++){const t=i/n,c=(i+1)/n;b.quad(R,at(t,0),at(t,1),at(c,1),at(c,0));b.quad(B,at(t,1),at(t,0),at(c,0),at(c,1))}
  k.print.quad(at(.14,.22,.03),at(.14,.80,.03),at(.70,.80,.03),at(.70,.22,.03),k.print.face('flag at the gate',72,320,(c,w_,h)=>{fill(c,w_,h,'#b3262c');c.translate(w_/2,h/2);c.rotate(-PI/2);word(c,'STRANDGÅRDEN',0,0,w_*.62,'#f3eee6',sans,'700',.04)}))}
}
// ---------------------------------------------------------------- the gate
// Two white posts of lapped board and a sawn bow over them. Everybody who has won here has been photographed under it.
// The three peaks of the shops along the way of the horses.
const peaks=[[-29.9,72.4,0],[-29.7,76.9,1],[-42.7,84.8,2]] as const
const arch={x:-36.0,z:61.7,half:2.55,yaw:PI-.56} as const
function gate(k:Work){
 const {b,low}=k,W=lapped()
 // The second one stands at the other end of the way. The real way leans over to the sand on the left; here it runs straight, because he rides it straight.
 for(const [x,z,yaw,q,n] of [[arch.x,arch.z,arch.yaw,1,0],[-35.9,93.6,PI-.10,.92,1]] as const){
  const f=new Face(b,x,0,z,yaw),r=arch.half*q,H=3.35*q,t=.82*q,R=r+.72*q,m=low?10:22,at=(a:number,e:number,o:number)=>f.at(-cos(a)*e,H+sin(a)*e*1.04,o)
  for(const e of [-1,1]){const u=e*(r+.45*q);for(let i=0;i<(low?1:15);i++){const h=low?H:H/15;washed(b,grey(.92+.12*lot([i,e,n+61])),()=>f.box(W,u-.55*q,u+.55*q,i*h+.004,(i+1)*h-(low?0:.006),-t,0,'b'))}f.box(W,u-.60*q,u+.60*q,H-.02,H+.10,-t-.05,.05,'')
   sign(k,f,'WELCOME',u-.26*q,u+.26*q,.42*q,H-.72*q,.012,(c,w,h)=>{fill(c,w,h,'#efeee8');'WELCOME'.split('').forEach((l,i)=>word(c,l,w/2,h*(.07+.143*i),h*.125,'#23252b',serif,'500',0))},110)
   sign(k,f,'shoe',u-.21*q,u+.21*q,H-.62*q,H-.14*q,.012,(c,w,h)=>{fill(c,w,h,'#efeee8');c.strokeStyle='#2b3550';c.lineWidth=w*.12;c.beginPath();c.moveTo(w*.30,h*.84);c.bezierCurveTo(w*.02,h*.10,w*.98,h*.10,w*.70,h*.84);c.stroke();c.fillStyle='#efeee8';for(let i=0;i<7;i++){const a=-2.6+i*.73;c.beginPath();c.arc(w*(.5+.31*cos(a)),h*(.52+.32*sin(a)),w*.018,0,7);c.fill()}},110)}
  for(let i=0;i<m;i++){const a=PI*i/m,c=PI*(i+1)/m;k.print.quad(at(a,r,-.12),at(c,r,-.12),at(c,R,-.12),at(a,R,-.12),k.print.face('bow',16,16,(p,w,h)=>fill(p,w,h,'#dcdedd')));b.quad(W,at(c,r,-.12-.5*q),at(a,r,-.12-.5*q),at(a,R,-.12-.5*q),at(c,R,-.12-.5*q));b.quad(W,at(a,R,-.12),at(a,R,-.12-.5*q),at(c,R,-.12-.5*q),at(c,R,-.12));b.quad(W,at(a,r,-.12-.5*q),at(a,r,-.12),at(c,r,-.12),at(c,r,-.12-.5*q))}
  // The letters are half as high as the white band and stand on its upper two thirds, each one cut to the curve.
  const text='FALSTERBO HORSE SHOW',a0=PI*.185,step_=PI*.63/(text.length-1),e=(r+R)/2,s_=.30*q;text.split('').forEach((l,i)=>{if(l===' ')return
   const a=a0+step_*i,w_=min(step_/2,s_/e);k.print.quad(at(a-w_,r+.12*q,-.105),at(a+w_,r+.12*q,-.105),at(a+w_,R-.12*q,-.105),at(a-w_,R-.12*q,-.105),k.print.face('bow '+l,round(128*w_*e/(.24*q)),128,(p,w,h)=>{fill(p,w,h,'#dcdedd');word(p,l,w/2,h*.55,h*.86,'#2a3145',serif,'500',0)}))})
 }
 // White rails lead from the ring where they warm up to the arch, and the groom stands where they end.
 const left=[[-39.3,60.9],[-39.5,67],[-39.4,74],[-39.7,81],[-39.6,87.4],[-39.3,92.6]] as const,right=[[-32.9,64.3],[-32.6,70],[-32.8,76],[-32.5,82],[-32.7,88],[-32.6,92.6]] as const
 for(const way of [left,right])timberRail(k,way,2.1,[.55,1.10],1.2)
 const on=(way:readonly (readonly [number,number])[],z:number)=>{let i=1;while(i<way.length-1&&way[i][1]<z)i++;const p=way[i-1],q=way[i],t=(z-p[1])/(q[1]-p[1]);return p[0]+(q[0]-p[0])*t}
 for(let i=0;i<34;i++){const r=(j:number)=>lot([i,j,193]),l=r(1)<.42,z=l?62.5+15*r(2):63.5+16*r(2);const x=l?on(left,z)-.45-1.1*r(3)**2:on(right,z)+.45+1.3*r(3)**2;
  // Nobody stands in the walls of the shops: tents of four metres, turned a little.
  if(peaks.some(([X,Z])=>max(abs((x-X)*cos(.2)+(z-Z)*sin(.2)),abs((z-Z)*cos(.2)-(x-X)*sin(.2)))<2.4)||x>-31.75&&z>79.1)continue;k.person(x,.03,z,false,l?PI/2+.7*(r(4)-.5):-PI/2+.7*(r(4)-.5))}
 // The leaf of the gate stands open along the rail; the steward leans on it.
 {const g=new Face(b,-39.05,0,57.9,PI/2+.10),L=1.5;for(const v of [.22,.46,.70,.94,1.20])g.box(W,-L,L,v,v+.09,-.02,.02,'lr');for(const u of [-L,L])g.box(W,u-.05,u+.05,.12,1.32,-.035,.035,'b');b.bar(W,g.at(-L,.26,.035),g.at(L,1.22,.035),.03,.10,false)}
 // Two steps of timber with a screen of blue cloth, where the trainers stand in the ring.
 const p=new Face(b,-27.2,0,57.2,PI);p.box(worn(),-2.6,2.6,.0,.42,-2.0,0,'b');for(const [a,c,o] of [[-2.6,2.6,0],[-2.6,-2.55,-2]] as const)p.box(paint('canvas',0x2b3d74),a,c,.05,1.28,o?o:-.05,0,'b');p.box(paint('canvas',0x2b3d74),2.55,2.6,.05,1.28,-2,0,'b');for(let i=0;i<8;i++)k.person(...p.at(-2.1+.6*i,.43,-.5-.8*lot([i,1,194])),false,PI+.6*(lot([i,2,194])-.5))
}
// ---------------------------------------------------------------- the terrace of the guests
const terrace={x:-45.7,z:-29.6,half:33} as const
function guests(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,terrace.x,0,terrace.z,PI/2),L=terrace.half,v=2.45,C=paint('canvas',violet)
 // A floor on scaffold, violet cloth down to the grass that the wind has worked at all week, three rows of chairs at its edge.
 deck(k,f,{u0:-L,u1:L,d:10.6,h:v,legs:false,sides:'',top:paint('fibre',0x77736c)});pleats(k,f,-L,L,.04,v+.72,.05,C,{seed:1861,deep:.13});f.box(paint('canvas',0xd9c46a),-L,L,v+.70,v+.76,.02,.09,'b');for(const e of [-1,1])curtain(k,f.turned(e*L,0,-5.3,e*PI/2),-5.3,5.3,.04,v,.05,C,2.6)
 for(let j=0;j<2;j++){const y=v+.30*j,o=-.7-.85*j;if(j)f.box(paint('timber',0x8a8276),-L+.3,L-2,v,y,o-.62,o+.35,'b');for(let u=-L+.8;u<L-2.4;u+=low?1.4:.62){if(abs(u%11)<.7)continue;const p=f.at(u,y,o);if(!low||j===0)k.seats.push([...p,f.yaw,0xe6e5de,1]);if(lot([round(u*9),j,195])<.74)k.person(p[0],p[1],p[2]+.02,true,f.yaw,'loge')}}
 dining(k,f,{u0:-L+.6,u1:L-.6,o0:-2.6,o1:-9.8,v,rows:low?1:3,w:1.9,gap:1.5,full:.74,seed:196,stand:.10,waiters:5,cloth:0xf0eee7,round:true})
 // Square parasols shoulder to shoulder. Three of them were never opened.
 for(let i=0;i<19;i++){const u=-L+2.1+i*3.42,shut=i===5||i===6||i===14;if(low&&i%2)continue;for(const [o,q] of [[-4.2,0],[-7.9,1]] as const){if(q&&(i*5)%7<2||low&&q)continue;const p=f.at(u+.5*(lot([i,q,197])-.5),v,o+.4*(lot([i,q,198])-.5));if(shut)b.turn(paint('canvas',0xdcd6c6),p[0],p[2],[[.05,v+.9],[.16,v+1.1],[.11,v+2.6],[.02,v+3.3]],low?5:8);else parasol(k,p[0],p[1],p[2],1.95,2.75,[0xf4f2ea,0xefeadb,0xf6f4ee][(i+q)%3],i+q*19)}}
 // The great tent behind it, open to the terrace.
 hall(k,f.turned(0,0,-10.6,0),{u0:-L,u1:L,d:17,v:0,h:5.4,rise:3.1,bay:6,roof:'along',sides:'owww',inner:0xe9e6dd,hem:.35});for(let i=0;i<(low?14:46);i++){const r=(j:number)=>lot([i,j,199]);k.person(...f.at(-L+1+(2*L-2)*r(1),v+.02,-9-4*r(2)),false,PI/2+(r(3)-.5)*3,'loge')}f.box(paint('fibre',0x77736c),-L+.2,L-.2,v-.1,v,-15,-10.6,'')
 hall(k,f.turned(8.6,0,-27.6,0),{u0:-8,u1:8,d:10,h:3.2,rise:2.2,bay:4,roof:'along',sides:'wwww'});for(const u of [-24,28])f.box(paint('sheet',0x3f4a50),u-4.4,u+4.4,0,2.7,-34,-27.7,'b')
 for(const u of [-L-.2,L-1.4])stairs(k,f.at(u+.8,0,3.2-1.6),f.at(u+.8,v,-1.2),1.5,alu())
 // Down on the grass they stand along the rail, three deep at the fence and one deep further back, and some sit on the ground.
 const n=low?80:250;for(let i=0;i<n;i++){const r=(j:number)=>lot([i,j,201]),u=-L-3+(2*L+4)*r(1),d=r(2)**1.7;k.person(...f.at(u,.02,3.7-3.1*d),r(5)<.10,PI/2+.5*(r(3)-.5))}
 // The camera on its box, halfway.
 const c=f.turned(12.4,0,2.6,0);deck(k,c,{u0:-1.1,u1:1.1,d:2.0,h:1.9,sides:'fkl',skirt:0x24282c});handrail(k,[c.at(-1.05,1.9,-.05),c.at(1.05,1.9,-.05),c.at(1.05,1.9,-1.9)],.95,alu(),1.1);k.person(...c.at(.1,1.9,-1.1),false,PI/2);b.slab(paint('steel',0x191b1e),...c.at(.1,3.4,-.55),.28,.26,.66,'')
 void s
}
// The covered stand beside the gate: grey planks, green posts, an iron roof that rises to the ring and stops over the rail.
function gateStand(k:Work,s:Stage){
 const {b,low}=k,q=facing(b,[-41.6,45.2],[-42.7,8.4]),f=new Face(b,...q.f.at(q.L/2,0,0),q.yaw),w=q.L/2,P=post(),G=green(),back=-12*.80-.3
 benches(k,f,{w:q.L,rows:12,first:1.12,up:.40,full:1.25,seed:204,aisles:[-12.4,-4,4.4,12.6],rail:false,shade:.82});for(let u=-w;u<w-.1;u+=low?9.2:2.3)washed(b,grey(.84+.24*lot([round(u*3),4,204])),()=>f.box(G,u,min(w,u+(low?9.2:2.28)),0,7.1,back-.08,back,'b'))
 slope(k,f,-w-.7,w+.7,[2.2,8.9],[back-2.4,7.6],paint('sheet',0x474d52),paint('sheet',0xa6aaa0),{rib:.7,edge:paint('sheet',0xe8e7e1)})
 for(let i=0;i<=5;i++){const u=-w+.2+(2*w-.4)*i/5;f.box(P,u-.11,u+.11,0,8.1,-2.0,-1.75,'b');f.box(P,u-.10,u+.10,0,7.6,back+.05,back+.25,'b');b.bar(P,f.at(u,8.58,1.9),f.at(u,7.50,back-2),.14,.24);b.bar(P,f.at(u,6.0,-1.9),f.at(u,8.4,.7),.09,.11);if(!low)b.bar(P,f.at(u,6.0,-1.9),f.at(u,7.5,-4.6),.09,.11)}
 for(const v of [7.1,7.5])f.box(P,-w,w,v,v+.09,-1.95,-1.80,'');if(!low)for(let i=0;i<9;i++)lamp(s.root,...f.at(-w+2.2+i*4.05,7.0,-4.4),1.2,.05,.12)
}
// ---------------------------------------------------------------- the street of the shops
function village(k:Work,part:number){
 const {b}=k,H=(x0:number,x1:number,z0:number,z1:number,h=3.2,rise=2.0,sides='owww',flank='wwww')=>{const w=x1-x0,d=z1-z0,f=new Face(b,(x0+x1)/2,0,z1,0);if(w>d)hall(k,f,{u0:-w/2,u1:w/2,d,h,rise,bay:5,roof:'along',sides:flank});else hall(k,new Face(b,x0,0,(z0+z1)/2,-PI/2),{u0:-d/2,u1:d/2,d:w,h,rise,bay:5,roof:'along',sides})}
 const row=(x0:number,x1:number,z:number,n:number,yaw=PI,blue=false)=>{const f=new Face(b,(x0+x1)/2,0,z,yaw),s=(x1-x0)/n;for(let i=0;i<n;i++)pagoda(k,f,{u:-(x1-x0)/2+s*(i+.5),s:s-.06,h:2.35,rise:1.9+.25*lot([i,n,205]),walls:'klr',cloth:lot([i,n,206])<.12?0xe7e2d2:undefined});if(blue)for(let i=0;i<n;i++)f.box(paint('canvas',0x2f55a4),-(x1-x0)/2+s*i+.2,-(x1-x0)/2+s*(i+1)-.2,1.5,2.32,-.04,.02,'b')}
 if(part===0){
  // Beside the clock house: tents of the house that insures the horses, a hut with a blue roof, a tree between them.
  row(42,52,42,2,-PI/2-.2,true);const f=new Face(b,41.4,0,50,-PI/2+.35);cabin(k,f,{w:6,d:5.2,h:2.9,wall:0xe9e7df,skin:'boards',trim:0xf1efe8,plinth:0x7b7a74,seed:1851,front:[{kind:'door',at:0,w:.95,colour:0x3f4a44},{kind:'window',at:-1.95,w:1.05,v:.95,h:1.05},{kind:'window',at:1.95,w:1.05,v:.95,h:1.05}],left:[{kind:'window',at:-1.2,w:1.5,v:.95,h:1.05},{kind:'window',at:1.2,w:1.1,v:.95,h:1.05}],right:[{kind:'window',at:.9,w:1.1,v:.95,h:1.05},{kind:'grille',at:-1.4,w:.5}],back:[{kind:'door',at:1.6,w:.9,colour:0x3f4a44}],roof:false});
   for(const e of [-1,1]){const T=board();for(let i=0,n=k.low?1:4;i<n;i++)washed(b,grey(.93+.05*(i%2)),()=>b.leaf(T,f.at(e*3,2.88,-5.2*i/n),f.at(e*3,2.88,-5.2*(i+1)/n),f.at(e*3,2.88+.95*(i+1)/n,-5.2*(i+1)/n),f.at(e*3,2.88+.95*i/n,-5.2*i/n)))}f.turned(0,0,-5.2,PI).box(board(),-3,3,2.88,3.83,-.05,0,'b')
   slope(k,f,-3.55,3.55,[.65,2.97],[-5.9,4.0],paint('sheet',0x7d97ad),board(),{rib:.42,edge:paint('sheet',0xe8e7e1)});b.pipe(paint('zinc',0xa9afb2),[f.at(-3.5,2.84,.70),f.at(3.5,2.84,.70)],.06,k.low?4:7);b.pipe(paint('zinc',0xa9afb2),[f.at(3.3,2.80,.70),f.at(3.12,2.5,.08),f.at(3.12,.2,.08)],.04,k.low?4:6);for(const i of [0,1])b.slab(paint('timber',0x8a7f6c),...f.at(-2.6+.62*i,.42,.5),.5,.08,.42);b.bar(paint('timber',0x8a7f6c),f.at(-2.75,.46,.5),f.at(-1.8,.46,.5),.06,.34)
   sign(k,f,'hut of the vet',-1.55,1.55,2.36,2.80,.045,(c,w,h)=>{fill(c,w,h,'#efeee8');word(c,'VETERINÄR  ·  FUNKTIONÄR',w/2,h*.55,h*.48,'#23252b',sans,'600',.04)},60);pagoda(k,new Face(b,34.4,0,63,PI*.80),{u:0,s:6.2,h:2.5,rise:2.5,walls:'kr'})
  row(5,42,80.4,9);row(49,82,79,8,0);H(86,95,72,83);H(-66,-54.6,53,60.6,3.2,2.0,'owww','wggw');H(-63.5,-55.4,64,75,3.0,1.9,'wggw');row(-76,-65,70,3,.0);pagoda(k,new Face(b,-90,0,85,.6),{u:0,s:11,h:3.0,rise:3.6,walls:'klr'});row(-66,-48,83.5,5,PI);row(-31.4,-19.4,90.4,3,0);
  // Behind the end of the clock house the shop in its green tent, and three peaks along the way of the horses.
  {const q=new Face(b,-28.6,0,79.6,PI-.06);hall(k,q,{u0:-2.7,u1:2.7,d:8.2,h:2.5,rise:1.5,bay:4,roof:'deep',sides:'wwww',cloth:0x5f7d63});q.box(paint('canvas',0x5f7d63),-2.68,2.68,.03,2.5,.0,.05,'b');b.leaf(paint('canvas',0x5f7d63),q.at(-2.7,2.45,.06),q.at(2.7,2.45,.06),q.at(.02,4.02,.06),q.at(-.02,4.02,.06));sign(k,q,'shop at the gate',-1.75,1.75,1.75,2.75,.075,(c,w,h)=>{fill(c,w,h,'#5f7d63');word(c,'SOMMARBODEN',w/2,h*.36,h*.40,'#dccb95',serif,'500',.05);word(c,'Hattar  ·  Skor  ·  Regnkläder',w/2,h*.76,h*.22,'#efece0',sans,'600',.03)},100)
   for(const [x,z,i] of peaks)pagoda(k,new Face(b,x,0,z,PI-.2),{u:0,o:2,s:4,h:2.35,rise:2.7+.25*lot([i,2,212]),walls:'kr'})}
  H(-31,-17,92.6,99.6)
  // Behind them the back of the stand at the other ring, its roof laid with cells from end to end.
  const r=new Face(b,26.5,0,84.2,PI),B=paint('steel',0x1d2838);slope(k,r,-21.5,21.5,[0,4.4],[-7.4,7.0],B,worn(),{rib:99,edge:alu()});for(let u=-21.5;u<=21.6;u+=k.low?4.3:1.075)b.bar(alu(),r.at(u,4.43,0),r.at(u,7.03,-7.4),.035,.02,false);for(let i=0;i<=4;i++)b.bar(alu(),r.at(-21.5,4.43+.65*i,-1.85*i),r.at(21.5,4.43+.65*i,-1.85*i),.035,.02,false);r.box(green(),-21.5,21.5,0,4.3,-1.3,-1.2,'b')
 }else{
  H(56,74,-79,-70);H(65,76,-56,-44);H(64,82,-39,-27);H(76,86,-33,-28,2.6,1.4);H(66,84,-21,-8,3.6,2.4);H(83,100,-13,-8,2.6,1.4);H(66,85,-3,4);H(66,89,4.5,10);H(64,90,16,22);H(63,87,22.5,28.5);H(60,71,38,49);H(77,94,38,45);H(84,92,46,58,3.2,2,'wwww');pagoda(k,new Face(b,97,0,49,.3),{u:0,s:9,h:2.8,rise:3,walls:'klr'});H(92,120,18,24);H(94,124,25,33);H(94,126,-1,5);H(97,130,-21,-14)
  for(let i=0;i<(k.low?20:70);i++){const r=(j:number)=>lot([i,j,207]);k.person(57+5.6*r(1),.03,-60+118*r(2),false,6.3*r(3))}
 }
}
// ---------------------------------------------------------------- the bank
// The bank of the derby lies in the corner behind the guests: turf over old railway sleepers, a hedge on top.
const bank=(x:number,z:number)=>2.3*ease(0,4.4,5.4-abs(z+77)*1.0+.3*sin(x*.9))*ease(-46,-41.5,x)*ease(-27.5,-32,x)-.06
function corner(k:Work,s:Stage){
 const {b,low}=k;mound(aside(s),turfed('skane',{bare:0x8b7a58,wild:.25,mown:.4}),{x0:-46,x1:-27.5,z0:-84,z1:-70,nx:low?14:34,nz:low?10:26,h:bank,name:'Bank of the derby'})
 // Nobody has cut that hedge for a year or two.
 const g=garden(18,low,18);g.bank(Array.from({length:15},(_,i)=>{const x=-43+i,r=(j:number)=>lot([i,j,208]);return [x,-78.7+.35*(r(1)-.5),bank(x,-78.7)-.06,1.0+.35*r(2),1.15+.45*r(3)] as const}),{loose:2.2,gap:1.8,tint:0xa9ba86})
 for(let i=0;i<(low?5:15);i++){const u=.0+1.4+6.8-i*(low?2.9:.95),y=4.1+.6,z=house.z-.16;g.bed([[u-.40,z-.09],[u+.40,z-.09],[u+.40,z+.09],[u-.40,z+.09]],{y,leaf:'geranium',flower:'geraniums',tints:[0xc22a22,0xb3201c,0xdad4c8],h:.24,s:.15,gap:.15})}
 g.end(s.root)
 // The sleepers end where the turf comes over them; each course is laid of several, no two joints above one another.
 for(let i=0;i<5;i++){const y=.16+.34*i,z=-72.0-.55*i,in_=(x:number)=>bank(x,z-.25)>y+.02;let x0=-46,x1=-27.5;while(x0<-40&&!in_(x0))x0+=.1;while(x1>-33&&!in_(x1))x1-=.1
  for(let x=x0-.15,j=0;x<x1;j++){const r=(q:number)=>lot([i,j+20*q,18]),e=min(x1+.15,x+2.1+.7*r(1));washed(b,grey(.72+.5*r(2)),()=>b.bar(paint('timber',0x5a4634),[x,y+.03*(r(3)-.5),z+.05*(r(4)-.5)],[e-.015,y+.03*(r(5)-.5),z+.05*(r(6)-.5)],.22,.26));x=e}}
 timberRail(k,[[-27,-69.2],[-27.4,-83],[-45,-84]],2.4,[.55,1.10],1.2);barrier(k,[[-45.6,-66],[-46,-83]])
}
const poles=():Pole[]=>[
 ...['SWE','DEN','AUT','POL','NED','NOR','ITA','IRL'].map((team,i)=>({x:-42.7+.12*lot([i,1,209]),z:-46-3.15*i+.4*lot([i,2,209]),h:8.6+.3*lot([i,3,209]),team,w:2.0})),
 ...['FRA','USA','DEN','AUT','GER','SWE','SUI'].map((team,i)=>({x:[-26.8,-20,-13.4,5.6,12.1,18.3,24.6][i],z:-78.6,h:[11.8,12.1,11.9,12.0,12.2,11.9,12.1][i],team,w:2.1})),
 ...['GER','USA','FIN','SUI','BRA','GBR'].map((team,i)=>({x:-.6-3.7*i+.4*lot([i,4,209]),y:8.3,z:74.2,h:3.7,team,w:1.5})),
 // Five tall ones in a row where the rail ends at the arch, and the flag of the country over the way.
 ...['house','house','feed','feed','show'].map((team,i)=>({x:-27.6-.98*i+.1*lot([i,6,209]),z:61.55+.05*i,h:10.6+.3*lot([i,7,209]),team,w:2.1})),{x:-51.6,z:61.6,h:11.4,team:'SWE',w:2.4},{x:-40.7,z:79.0,h:9.8,team:'SWE',w:2.4},
 ...['show','house','show','feed','show'].map((team,i)=>({x:49.8+.3*i,z:21.6+4.4*i,h:9.2+.3*lot([i,5,209]),team,w:1.9})),...['show','house','feed'].map((team,i)=>({x:53+1.6*i,z:-56-4.6*i,h:9.4,team,w:1.9}))]
const cloths=(site:number):Record<string,(c:Pen)=>void>=>{const list=boardsAt(site);return {
 show:c=>{fill(c,60,40,'#e9e9e4');word(c,'FALSTERBO',30,17,10,navy);word(c,'HORSE SHOW',30,28,7,navy)},house:c=>{fill(c,60,40,'#274b8f');word(c,'STRAND',30,15,12,'#eef0ea',sans,'700');word(c,'GÅRDEN',30,27,12,'#eef0ea',sans,'700')},feed:c=>{fill(c,60,40,'#2c5a3c');word(c,list[2].name.toUpperCase(),30,21,8.4,'#eef0ea',sans,'700')}}}
// Boards of plywood under the top rail, each firm in its own colours and none of the same length.
const marks=(s:Stage):Panel[]=>{const l=boardsAt(s.site),p=(w:number,ground:string,ink:string,text:string,big=.56,font=sans,face='700',edge?:string):Panel=>({w,draw:(c,W,H)=>{fill(c,W,H,ground);if(edge){c.fillStyle=edge;c.fillRect(0,H*.86,W,H*.14)}word(c,text,W/2,H*(edge?.47:.54),H*big,ink,font,face,.02)}});return [
 p(4.8,'#f1f0eb',navy,'FALSTERBO',.74,serif,'500'),p(2.4,'#f1f0eb','#2350a0','Strandgården',.44,sans,'700'),p(2.4,'#2350a0','#f1f0eb','Strandgården',.44,sans,'700'),p(4.8,navy,'#efeee8','FALSTERBO HORSE SHOW',.44,serif,'500'),
 p(3.1,'#15171a','#eceae2',l[1].name,.40,sans,'600'),p(2.9,'#256b46','#f3f1e8',l[2].name,.44),p(3.0,'#5b2a68','#efe6f0',l[4].name,.42,serif,'600'),p(2.6,'#a8232b','#f4efe6',l[3].name,.46),p(3.4,'#eeede6','#2b2e33',l[1].name,.38,sans,'600','#c79a2c'),p(2.6,'#3b8fc4','#f3f5f4','CSIO5*',.60)]}
// Where nobody has bought the place one sees the wall itself: planks a hand wide, painted dark green year after year.
const planks=(w:number):Panel=>({w,draw:(c,W,H)=>{for(let i=0;i<5;i++){const t=.86+.30*lot([i,round(w*10),211]);c.fillStyle=`rgb(${round(38*t)},${round(58*t)},${round(47*t)})`;c.fillRect(0,H*i/5,W,H/5+1);c.fillStyle='rgba(10,16,12,.75)';c.fillRect(0,H*i/5,W,max(1,H*.012))}
 for(let i=0;i<26;i++){const x=W*lot([i,3,212]),y=H*lot([i,4,212]);c.fillStyle=`rgba(${i%2?'150,160,140':'14,20,16'},${.05+.10*lot([i,5,212])})`;c.fillRect(x,y,W*(.02+.10*lot([i,6,212])),max(1,H*.012))}}})
// Who works here: photographers on their knees beside the arch, the crew with its poles under the flags in the far corner, two cameras
// in the grass, and a steward with a parasol where the open water is jumped.
const crew=[[-38.0,-61.4,3.0],[-38.0,55.8,1.8],[-39.6,-39.6,1.4],[40.9,-44.4,1.3],[-40.1,-11.4,.9]] as const
function atWork(k:Work,s:Stage,G:Put[]){
 const e=edge(s.floor),at=(x:number,z:number,by:number,turn=0)=>e.at(along(s.floor,x,z),by,turn)
 crewCorner(k,G,crew[0][0],crew[0][1],.62,6,{poles:[0x20407a,0xe3b21f],people:4});press(k,G,crew[1][0],crew[1][1],2.62,4,4);tv(k,G,crew[2][0],crew[2][1],PI/2-.35,3,{kind:'camera',shade:true});tv(k,G,crew[3][0],crew[3][1],-PI/2+.5,8,{kind:'tripod'});steward(k,G,crew[4][0],crew[4][1],PI/2+.2,7,{shade:0xf0efe8})
 steward(k,G,-31.7,59.0,PI-.2,12);tv(k,G,-30.6,57.2,PI-.35,15,{kind:'tripod',alone:true})
 for(const [x,z] of [[-40.6,24],[-41.5,-26],[-24,-68.5],[12,-68.5],[44.9,-20],[44.6,12],[41.6,37],[6,60]] as const)mike(k,...at(x,z,-.55));for(const [x,z] of [[-41.5,-2],[45.2,-6],[-4,-68.5]] as const)remote(k,...at(x,z,.20),1.36,x+z)
 speaker(k,G,...at(-41.5,-47,1.0),2.2);speaker(k,G,...at(43.6,24,1.1),2.2);tap(G,-43.0,4.6,1.2);cable(k,[[-39.9,-38.6],[-41.0,-36],[-41.1,-20],[-41.2,3]],{r:.012,seed:5})
 G.push({kind:'ambulance',x:37.2,z:57.4,yaw:-2.55},{kind:'golf',x:33.6,z:62.2,yaw:.9},{kind:'quad',x:-32.6,z:-73.6,yaw:.4},{kind:'barrow',x:-36.0,z:-65.4,yaw:2.2},{kind:'cone',x:35.2,z:59.4,yaw:1},{kind:'cone',x:-39.0,z:61.8,yaw:2})
}
function* whole(asked:Stage){
 const s=atHome(asked,18)
 const lids:Lid[]=[{x:52.2,z:-6.5,w:12.6,d:51.6,y:6.9},{x:36.0,z:-73.6,w:12.4,d:12.4,y:8.0},{x:47.6,z:-69.2,w:12.4,d:10.6,y:8.0,yaw:-1.10},{x:-48.4,z:26.8,w:14.4,d:38.4,y:7.6},{x:-64.8,z:-29.6,w:17,d:66,y:6},{x:-46.8,z:67.4,w:6.4,d:9.6,y:3.2}],open=under(lids),f=s.floor
 const base=yard(s,181,open);ground(base.k,s);
 // The rail goes round the grass and stops at the arch. The boards hang on its lower half.
 const o=outlineOf(f,.24);timberRail(base.k,[[-33.0,63.2],[-31.7,60.3],[-27.6,60.3]]);{const all=[...o.slice(1),[31.6,60.24],[-23.4,60.24]].map(p=>[p[0],p[1]] as [number,number]);
  // Before the bleachers at the far end and all along the long stand there is no rail but a wall of dark green planks that carries the boards (0004, 0019, 0379).
  for(let i=1;i<all.length;i++){const [p,q]=[all[i-1],all[i]],x=(p[0]+q[0])/2,z=(p[1]+q[1])/2;if(x>36||z<-60)continue;timberRail(base.k,[p,q],2.45)}timberRail(base.k,[[23.3,-68.7],[31.4,-68.7]],2.2)};timberRail(base.k,[[-39.7,59.7],o[1] as [number,number]],2.45);base.end();yield
 const long=yard(s,182,open);longStand(long.k,s);long.end();yield
 const derby=yard(s,183,open);derbyStand(derby.k);market(derby.k);derby.end();yield
 const far=yard(s,184,open);farEnd(far.k,s);corner(far.k,s);far.end();yield
 const clock=yard(s,185,open);clockHouse(clock.k,s);clock.end();yield
 const way=yard(s,194,open);gateHouse(way.k);gate(way.k);const wind=flags(s,way.k,poles(),{wind:-.9,force:.70,own:cloths(s.site)});way.end();yield
 const guest=yard(s,186,open);guests(guest.k,s);guest.end();yield
 const by=yard(s,187,open);gateStand(by.k,s);by.end();yield
 for(const i of [0,1]){const v=yard(s,188+i,open);village(v.k,i);if(!i)for(const [x,z,yaw,c,q] of [[-68,18,.2,0xe7e6e0,0x1c2b45],[-98,42,.0,0x2b2f36,0x2b2f36]] as const)truck(v.k,x,0,z,yaw,{c,cab:q,horses:c>0x800000});v.end();yield}
 cars(s,[...lane([-9,-92],[22,-95],1,.9),...lane([96,-84],[128,-96],2,.9),...lane([90,-58],[122,-60],3,.85),...lane([-112,60],[-112,130],4,.8)],.02,100)
 const lawn=yard(s,192,open);derbyLawn(lawn.k,s);lawn.end();yield
 const work=yard(s,193,open),G:Put[]=[];if(today(asked))atWork(work.k,s,G);work.end();gear(s,G);yield
 const b=yard(s,190),p=(x:number,z:number)=>along(f,x,z)
 ribbon(s,b.k.b,f,{panels:marks(s),foot:.26,h:.78,out:.12,mud:'#6e6a48',glow:0,back:0xd8d6cd,cap:0xe6e4dc,runs:[
  {from:p(-39.6,46),to:p(-41.4,8),show:[1,2,1,0,1,2]},{from:p(-41.4,7),to:p(-41.4,-44),show:[4,5,8,7,2,9,6,0]},{from:p(-41.4,-45),to:p(-41.4,-64),show:[8,5,7,2]},
  {from:p(30,60),to:p(-23.2,60),show:[1,0,2,3,1]}]})
 ribbon(s,b.k.b,f,{panels:[...marks(s),planks(3.4),planks(1.7)],foot:.30,h:.84,out:.10,mud:'#2a3a30',glow:0,back:0x2b4034,cap:0x35493c,runs:[
  {from:p(-28,-68.4),to:p(23,-68.4),show:[0,10,2,1,11,0,10,2]},{from:p(31.6,-68.4),to:p(43,-42),show:[7,4,10]},{from:p(43,-42),to:p(45.3,-25),show:[5,11,3,8]},{from:p(45.3,-25),to:p(44.3,18),show:[1,1,0,1,2,3]},{from:p(44.3,18),to:p(41.6,36.6),show:[4,10,2,6]},{from:p(39,46),to:p(33,58.4),show:[2,10]}]});b.end()
 const pass=passers(s,'falsterbo'),air=aloft(s,'falsterbo')
 return {step:(q:ArrayLike<number>)=>{pass(q[0]/120);air(q[0])},screens:[{x:-3,y:11.1,z:-82.3,yaw:0,w:15.2,h:9.0}],board:hallScreen({aspect:15.2/9.0,side:0,bright:asked.night?1.35:1.12,dark:'#1c2b59',colour:'#1f4a8c',title:'Falsterbo Grand Prix',crest:()=>{}}),seldom:(t:number)=>wind(t/60),things:[...today(asked)?crew:[],...f.keep??[],...[-29.3,-27.2,-25.1].map(x=>[x,58.2,1.2] as const)].map(([x,z,r])=>({x,z,r,h:1.7}))}
}
// ---------------------------------------------------------------- what grows
function growth():Plant[]{
 const out:Plant[]=[],r=(i:number,j:number)=>lot([i,j,18]),put=(kind:Plant['kind'],x:number,z:number,h:number,i:number,wide=.72,name?:string)=>out.push({kind,name,x,y:0,z,w:h*(wide+.12*(r(i,1)-.5)),h,yaw:r(i,2)*6.3,tint:.82+.26*r(i,3)})
 ;[[44.6,62.5,7.6],[54,61,8.2],[70,58,9.4],[94,30,8.8]].forEach(([x,z,h],i)=>put('olive',x,z,h,i,.72))
 // Every other tree stands where the aerial picture has it.
 crowns.forEach(([x,z,h,kind],i)=>{const n=i+300;if(kind===4){/* the hanging twigs are closed like a curtain: one scan alone let the sky through everywhere */put('olive',x,z,h,n,h>20?.90:.74,'birch2+');put('olive',x+.9,z-.7,h*.96,n+1000,h>20?.86:.70,'birch2+');put('olive',x-1.1,z+.6,h*.88,n+2000,h>20?.84:.68,'birch1+')}else if(kind===5)put('olive',x,z,h,n,.66,/* open crowns one sees the sky through, behind the old stand (0198) */['maple3+','poplar2+','maple2+'][i%3]);else if(kind===2)put('pine',x,z,h,n,.70,'pine'+[2,3,2,4][i%4]);else put('olive',x,z,h,n,h<8?.86:kind===0?.64:kind===3?.92:.80,kind===0?i%3?'birch1+':'birch2+':kind===3?'maple3+':['oak1+','maple3+','oak2+','maple2+'][i%4])
  // At the edge of a wood hazel and young growth fill the gap under the crowns.
  if(h>14&&i%2)put('scrub',x+5*(r(n,31)-.5),z+5*(r(n,32)-.5),2.8+2.6*r(n,33),n+400,1.20,i%3?'hazel0':'hazel1')})
 // Behind the white tents the wood goes on without a gap, as high as the flags (0019).
 ;[[33.2,-119,12.9],[37.8,-125,12.2],[41.6,-119.5,13.6],[46.2,-126,14.6],[50.8,-121,13.2]].forEach(([x,z,h],i)=>put('olive',x,z,h,i+4180,.84,['oak2+','birch1+','maple3+','oak1+','birch2+'][i]))
 // Low birch and maple past the end of the tall stand: over its top row one sees leaves and not the bare sky (0198).
 ;[[125,-100,15.4],[128.5,-93.5,13.8],[137,-91,16.2],[133,-84,14.6],[141,-78,15.8]].forEach(([x,z,h],i)=>put('olive',x,z,h,i+4100,.84,i%2?'maple3+':'birch1+'))
 // The heath ends at a wood that nobody thins: a closed wall behind the rings of sand, hazel and young birch at its foot, high birches and
 // oaks behind them, and Scots pines that look over all of it.
 const wall=(x0:number,x1:number,z:number,way:number,by:number)=>{
  const row=(gap:number,seed:number,put_:(x:number,i:number)=>void)=>{for(let i=0,x=x0;x<x1;i++,x+=gap*(.7+.6*r(i,seed)))put_(x,i)}
  row(3.0,by+1,(x,i)=>put('scrub',x,z-way*(1.5-2.8*r(i,by+2)),3.4+3.4*r(i,by+3),i+by,1.20,i%3?'hazel0':'hazel1'))
  row(4.2,by+13,(x,i)=>put('olive',x,z+way*(4+3*r(i,by+14)),5.6+3*r(i,by+15),i+by+800,.95,i%2?'oak2+':'maple2+'))
  row(4.4,by+4,(x,i)=>put('olive',x,z+way*(2+5*r(i,by+5)),9.5+5.5*r(i,by+6),i+by+200,.62,i%4?'birch1+':'birch2+'))
  row(5.2,by+7,(x,i)=>put('olive',x,z+way*(10+7*r(i,by+8)),15+5*r(i,by+9),i+by+400,i%5<2?.80:.60,['oak1+','birch2+','birch1+','oak2+','birch1+'][i%5]))
  row(13,by+10,(x,i)=>put('pine',x,z+way*(20+9*r(i,by+11)),17+3.5*r(i,by+12),i+by+600,i%3===1?.60:.72,'pine'+[2,3,2,4][i%4]))
  row(7,by+16,(x,i)=>put('olive',x,z+way*(19+8*r(i,by+17)),16.5+4.5*r(i,by+18),i+by+1000,.86,['oak1+','maple1+','oak2+'][i%3]))}
 wall(-172,122,172,1,20)
 return out
}
export const falsterbo:Setting={fair:null,whole,land:{keep:(x,z)=>!(surveyed(x,z)||x>-180&&x<130&&z>150&&z<206),plants:growth()}}
