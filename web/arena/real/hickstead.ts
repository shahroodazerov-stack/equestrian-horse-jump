// Hickstead, the International Arena of the All England Jumping Course in the last week of July: measured from an aerial
// photograph that was taken while the turf was off, and from some twelve hundred others. A field, not a stadium. The
// riders come in under the arch between the judges' house and the bent stand; along the right the three houses with
// their balconies and the terrace, at the far end a stand under a roof, an open one and the Derby Bank, and all along
// the left a white rail, parked cars, the road and the trade stands before the wood.
import type {Corner} from '../../../content/small'
import {floorAt} from '../../../content/small'
import {drawn} from '../../flags'
import type {Building} from '../../estate'
import type {Plant} from '../../groves'
import {along,type P3} from '../body'
import {courses,dial,Face,gable,hip} from '../joinery'
import {crest,downpipe,lot,stack} from '../lived'
import type {Setting} from '../places'
import {bank,begin,fence,flight,P,speakers,words} from '../parts'
import type {Sponsor} from '../sponsors'
import {bareAt,drift,ease,lines,mound,turfed} from '../sward'
import {paint,shelter,type Open} from '../surfaces'
import {crafted} from './carved'
import {M} from '../fences-craft'
import {noise} from '../isles-a-kit'
import {limb,spruce} from '../planters-trees'
import {atWork} from './at-work'
import {chair,flying,glow,parasol,rooms,table} from './bits'
import {bleacher} from './bleacher'
import {bowl,lineOf,nearest,type Line} from './bowl'
import {hoarding,laid,paling,pavement} from './edge'
import {garden} from './hedge'
import {peaks,pavilion,railing} from './pavilion'
import {shells} from './seats'
import {deep as rise,spot,track} from './spot'
import {trays,waters} from './water'
import type {Built,Stage} from './stage'
import {ways} from './grass-roads'
import {works,type At,type Works} from './works'
import {lorries,type Parked} from '../lorries'
import {clods,hang} from './torn-face'
import {vehicles,type Body,type Car} from './vehicles'
import {blades,rock,rounded,type Tuft} from './waterside'
import {group} from '../../mesh'
const {sin,cos,PI,min,max,round,abs,hypot,atan2,floor}=Math
const S=(name:string,paper:string,ink:string,face:0|1|2|3=0,line?:string):Sponsor=>({name,paper,ink,face,...(line?{line}:{})})
// Who has taken the boards of the week. Invented, all but the name of the place.
const own=S('HICKSTEAD','#eef0ea','#27405f',1),dark=S('MARLOWE & FINCH','#15181d','#ece6d6',1),insurer=S('Halden','#1c3f86','#ffffff',2),farm=S('Weald & Downland','#f0f1ec','#2c5d3a',0),feed=S('Baileys Mill','#8c2230','#f4efe2',1),box=S('Oakham Horseboxes','#f0f1ee','#1c2f55',2),vet=S('Cuckfield Vets','#0f6e6a','#ffffff',0),wax=S('J. PELLING, SADDLERS','#3a2a20','#e9dcc0',1),bank_=S('Ouse Valley','#274a3a','#f0ead6',0)
const mixed=[dark,insurer,farm,own,feed,box,vet,own,bank_,wax]
const teal=0x4c7f8b,pale=0x8fa8bd,sea=0x2b8a80,taupe=0xb5aca2,iron=0x33383d,stock=0xb39a68,oak=0x57412f,linen=0xeeeee8
// Clay tiles with a roll, sixty years old: brown, ochre where lichen sits on them.
const tiles=(c=0x675c52)=>[paint('tile',c)]
const teams=['GBR','IRL','FRA','GER','NED','BEL','SUI','SWE','USA'].filter(drawn)
// ---- behind the start, on the right: twelve rows that turn a corner under one roof of grey sheet ----
function bent(s:Stage){
 const line=lineOf([[57.5,34],[55.4,40.4],[53.3,46.6],[51.8,51.4],[50.4,54.4],[47.8,56.4],[44,57],[36,57.6],[28.4,58.2]]),L=line.length
 // Heights of the roof at so many metres behind the front row: up to a ridge, then down to the back.
 const eave=4.4,crest=13.2,tail=21.4,H=(d:number)=>d<crest?7.5+(d-eave)*.14:8.73-(d-crest)*.15,behind=(x:number,z:number)=>{let best=1e9,at=0;for(let q=0;q<=L;q+=1.4){const p=line.at(q),e=hypot(p[0]-x,p[2]-z);if(e<best){best=e;at=q}}const p=line.at(at),o=line.out(at);return (x-p[0])*o[0]+(z-p[2])*o[1]}
 const open:Open=(x,y,z,_a,b)=>{const d=behind(x,z);if(d<eave-1||y>H(d))return 1;const t=1-ease(eave-1.5,eave+7,d);return max(.10,(b<-.3?.30:.24)+.68*t)}
 const {k,end,root}=rise(s,spot(s,0,0,0),open,131,.66),{b,low,print,r}=k,fascia=paint('steel',teal),post=paint('steel',0x23364c),sheet_=paint('sheet',0x8e9593),under=paint('sheet',0x59605f),rib=paint('sheet',0x39727f),way=(q:number):P3=>{const [x,z]=line.out(q);return [-z,0,x]},at=(q:number,d:number,y:number):P3=>{const p=line.at(max(0,min(L,q)),d);return [p[0],y,p[2]]}
 const rows=12,up=.40,back=.80,y=.62,top=y+(rows-1)*up,D=.5+rows*back
 // Seats the blue of a faded shirt, stairs once painted orange. Here and there one was replaced from another lot.
 const stairs=[6.6,13.4,20.2,27.6,34.6,41.6].filter(q=>q<L-4)
 bowl(k,{line,from:0,to:L,d:.5,y,rows,up,back,stairs,aisle:1.15,pitch:.5,seat:(q,j)=>lot([round(q*2),j,4],3)<.035?0x4f7396:lot([round(q*2),j,9],3)<.02?0xb9423a:pale,full:.9,step:paint('precast',0xa9a497),wall:paint('render',0xd8d9d4),curb:.0})
 for(const q of stairs)for(let j=0;j<rows;j++){const m=paint('precast',0xb98645),d=.5+j*back,h=y+j*up;b.quad(m,at(q-.56,d+.02,h+.012),at(q+.56,d+.02,h+.012),at(q+.56,d+back-.02,h+.012),at(q-.56,d+back-.02,h+.012),way(q))}
 // A low fence of chestnut before the first row, as if it were a paddock.
 paling(k,line,{h:.92,rails:2,every:low?5:2.2,colour:0x9a8564,finish:'timber',wear:.9})
 // Behind the last row a walk, then white boxes for commentary and guests with one long window.
 const n=low?12:26,fl=top+.02,zb=D+2.2;for(let i=0;i<n;i++){const a=L*i/n,c=L*(i+1)/n,w=way((a+c)/2);b.quad(paint('concrete',0xa6a39a),at(a,D-.1,fl),at(c,D-.1,fl),at(c,zb+4.6,fl),at(a,zb+4.6,fl),w)
  b.quad(paint('render',0xe4e5e0),at(a,zb,fl),at(c,zb,fl),at(c,zb,fl+1.0),at(a,zb,fl+1.0),w);b.quad(paint('render',0xe4e5e0),at(a,zb,fl+2.15),at(c,zb,fl+2.15),at(c,zb,H(zb)-.1),at(a,zb,H(zb)-.1),w);b.quad(paint('glass',0x33424a),at(a,zb+.06,fl+1.0),at(c,zb+.06,fl+1.0),at(c,zb+.06,fl+2.15),at(a,zb+.06,fl+2.15),w)
  b.bar(paint('steel',0xf0f1ec),at(a,zb-.02,fl+1.0),at(a,zb-.02,fl+2.15),.08,.08,false);if(i%5===2)b.quad(paint('timber',0x2f5a66),at(a+.2,zb-.03,fl),at(a+1.15,zb-.03,fl),at(a+1.15,zb-.03,fl+2.05),at(a+.2,zb-.03,fl+2.05),w)
  // The back: teal sheet with ribs, above a wall of blocks.
  b.quad(paint('concrete',0x9b978c),at(c,tail-1.2,0),at(a,tail-1.2,0),at(a,tail-1.2,2.4),at(c,tail-1.2,2.4),w);b.quad(rib,at(c,tail-1.1,2.4),at(a,tail-1.1,2.4),at(a,tail-1.1,H(tail)-.1),at(c,tail-1.1,H(tail)-.1),[0,1,0])}
 // The roof. Its two slopes are laid in sheets; from below one sees purlins and the backs of them.
 const m=low?14:34,E=[-.7,L+.7],sat=(q:number,d:number,y:number):P3=>{const p=line.at(max(0,min(L-.01,q)),d),o=way(max(0,min(L-.01,q))),e=q<0?q:q>L?q-L:0;return [p[0]+o[0]*e,y,p[2]+o[2]*e]}
 for(let i=0;i<m;i++){const a=E[0]+(E[1]-E[0])*i/m,c=E[0]+(E[1]-E[0])*(i+1)/m,o=line.out(max(0,min(L-.01,(a+c)/2))),w:P3=[o[0],0,o[1]];for(const [d0,d1] of [[eave,crest],[crest,tail]] as const){b.quad(sheet_,sat(a,d0,H(d0)+.12),sat(c,d0,H(d0)+.12),sat(c,d1,H(d1)+.12),sat(a,d1,H(d1)+.12),w);b.quad(under,sat(c,d0,H(d0)),sat(a,d0,H(d0)),sat(a,d1,H(d1)),sat(c,d1,H(d1)),w)}
  b.quad(fascia,sat(a,eave-.04,H(eave)-.30),sat(c,eave-.04,H(eave)-.30),sat(c,eave-.04,H(eave)+.22),sat(a,eave-.04,H(eave)+.22),way(max(0,min(L-.01,a))));b.quad(fascia,sat(c,eave+.04,H(eave)-.30),sat(a,eave+.04,H(eave)-.30),sat(a,eave+.04,H(eave)),sat(c,eave+.04,H(eave)));b.quad(fascia,sat(a,eave-.04,H(eave)+.22),sat(c,eave-.04,H(eave)+.22),sat(c,eave+.2,H(eave)+.22),sat(a,eave+.2,H(eave)+.22));b.quad(fascia,sat(c,tail+.05,H(tail)-.2),sat(a,tail+.05,H(tail)-.2),sat(a,tail+.05,H(tail)+.18),sat(c,tail+.05,H(tail)+.18))}
 for(let j=0,g=low?4:10;j<g;j++){const d=eave+.6+(tail-eave-1)*j/(g-1);for(let i=0;i<m;i++)b.bar(paint('steel',0x6d7472),sat(E[0]+(E[1]-E[0])*i/m,d,H(d)-.08),sat(E[0]+(E[1]-E[0])*(i+1)/m,d,H(d)-.08),.07,.15,false)}
 // Navy posts between the seats, a beam from each to the back wall, a lamp under every second one.
 const bays=6;for(let i=0;i<=bays;i++){const q=.25+(L-.5)*i/bays,d=eave+.25,p=at(q,d,0);b.slab(post,p[0],H(d)/2+.6,p[2],.22,H(d)-1.2,.22,'tb');b.bar(post,at(q,eave,H(eave)-.32),at(q,crest,H(crest)-.32),.16,.34,false);b.bar(post,at(q,crest,H(crest)-.32),at(q,tail-1,H(tail-1)-.3),.16,.3,false);const e=at(q,crest,0);b.slab(post,e[0],(H(crest)+fl)/2,e[2],.2,H(crest)-fl-.4,.2,'tb')
  if(i<bays){const g=at(q+(L-.5)/bays/2,eave+1.6,H(eave+1.6)-.34);glow(s,k,g[0],g[1],g[2],.5,.12,.3)}}
 // The ends: teal sheet up to the slope of the seats, clear sheets between that and the roof.
 for(const e of [0,L]){const q=(d:number,h:number):P3=>at(e,d,h),face=(m:Parameters<typeof b.quad>[0],A:P3,B:P3,C:P3,F:P3)=>b.leaf(m,A,B,C,F,[0,1,0]);face(rib,q(.4,0),q(D,0),q(D,top+1.1),q(.4,y+.7));face(rib,q(D,0),q(tail-1.1,0),q(tail-1.1,H(tail-1.1)-.1),q(D,top+1.1))
  for(let i=0;i<(low?3:7);i++){const N=low?3:7,d0=eave+.6+(D-eave-.6)*i/N,d1=eave+.6+(D-eave-.6)*(i+1)/N,g=(d:number)=>y+.7+(top+.4-y)*(d-.4)/(D-.4);face(paint('fibre',0xc9d6d4),q(d0,g(d0)),q(d1,g(d1)),q(d1,H(d1)-.12),q(d0,H(d0)-.12));b.bar(paint('steel',0xdde2e0),q(d0,g(d0)),q(d0,H(d0)-.12),.07,.07,false)}}
 // The name of the place on the wall over the boxes, and four white flag poles that stand up out of the front rows.
 {const f=print.face('west-stand',1024,64,words('THE ALL ENGLAND JUMPING COURSE','#4c7f8b','#eef2ef','600',.66)),c=L*.74;print.quad(at(c-5.6,eave-.07,H(eave)-.27),at(c+5.6,eave-.07,H(eave)-.27),at(c+5.6,eave-.07,H(eave)+.19),at(c-5.6,eave-.07,H(eave)+.19),f)}
 for(const [i,q] of [2.2,L*.36,L*.62,L-3].entries()){const p=at(q,1.0,0);flying(k,teams[(i*3+1)%teams.length],p[0],0,p[2],11.6,[.80,-.6],1.9)}
 for(const q of [L*.22,L*.5,L*.8]){const p=at(q,eave+1.2,H(eave+1.2)-.4);speakers(b,p[0],p[1],p[2],3)}
 for(let i=0;i<(low?10:34);i++){const p=at(1+(L-2)*r(),D+.3+1.3*r(),fl),o=line.out(5);k.person(p[0],fl,p[2],false,atan2(-o[0],-o[1])+(r()-.5))}
 // A tail of steel stairs at the back by the gate.
 {const a=at(L-1.2,tail+3.6,0),c=at(L-1.2,tail-1,fl);flight(b,a,c,1.6,low)}
 shells(root,k.seats,low);end()
}
// ---- the far right corner: fifteen rows of green seats under a roof that rises to the front ----
function corner(s:Stage){
 const X=55.2,Z=-101.4,yaw=atan2(-.642,.767),half=17.9,F=9.3,head=(z:number)=>F+.12*(z-1.6),open=shelter([F,1.6],[1.0,2.4],-18,half,(_,z)=>head(z)-.2)
 const {k,end,root}=rise(s,spot(s,X,Z,yaw),open,137,.66),{b,low,r}=k,rib=paint('sheet',0x3f6f86),frame=paint('steel',0x35637a),under=paint('sheet',0x555c5c),skin=paint('sheet',0x868c8a),rows=15,up=.42,back=.80,y=.9,z=1.5,top=y+(rows-1)*up,zb=z-(rows-.5)*back
 bank(k,{x0:-half,x1:half,y,z,rows,up,back,blocks:5,pitch:.5,aisle:1.2,full:.93,seat:(x,j)=>lot([round(x*2),j,2],5)<.03?0x57a79c:sea,step:paint('precast',0xa19d91),wall:paint('timber',0x7d6f5c)})
 for(let i=0;i<=5;i++){const x=-half+i*2*half/5;b.slab(frame,x,head(1)/2,.9,.24,head(1),.24,'tb');b.bar(frame,[x,head(1.6)-.25,1.6],[x,head(-17.8)-.25,-17.8],.18,.4,false);b.slab(frame,x,(head(-11)+top)/2-.5,-11.6,.2,head(-11)-top+.8,.2,'tb')}
 const m=low?6:16;for(let i=0;i<m;i++){const a=-half-.6+(2*half+1.2)*i/m,c=-half-.6+(2*half+1.2)*(i+1)/m;b.quad(under,[c,head(1.7)-.02,1.7],[a,head(1.7)-.02,1.7],[a,head(-18.4)-.02,-18.4],[c,head(-18.4)-.02,-18.4],[0,0,1]);b.quad(skin,[a,head(1.7)+.12,1.7],[c,head(1.7)+.12,1.7],[c,head(-18.4)+.12,-18.4],[a,head(-18.4)+.12,-18.4],[0,0,1])}
 for(let j=0,n=low?4:11;j<n;j++){const q=1.2-j*(low?6:1.9);b.slab(paint('steel',0x717876),0,head(q)-.12,q,2*half+1,.16,.08,'t')}
 b.slab(frame,0,head(1.7)-.05,1.78,2*half+1.3,.55,.10,'');b.slab(frame,0,head(-18.4)-.02,-18.46,2*half+1.3,.4,.10,'')
 // Ends of ribbed sheet below, panes in a frame above; the back is all sheet.
 for(const e of [-1,1]){const x=e*(half+.12),g=(q:number)=>y+.8+(top+.5-y)*(z-q)/(z-zb);b.leaf(rib,[x,0,z+.4],[x,0,zb-6],[x,top+1.2,zb],[x,g(z),z+.4],[0,1,0]);b.leaf(rib,[x,top+1.2,zb],[x,0,zb-6],[x,head(zb-6)-.2,zb-6],[x,head(zb)-.2,zb],[0,1,0]);for(let i=0,n=low?4:8;i<n;i++){const a=.6-(i)*(zb+0-.6)*-1/n,c=.6+(zb-.6)*(i+1)/n,A=.6+(zb-.6)*i/n;void a;b.leaf(paint('fibre',0xbfd0d2),[x,g(A),A],[x,g(c),c],[x,head(c)-.3,c],[x,head(A)-.3,A],[0,1,0]);b.bar(frame,[x,g(A),A],[x,head(A)-.3,A],.09,.09,false)}}
 b.quad(rib,[half,0,zb-6],[-half,0,zb-6],[-half,head(zb-6)-.2,zb-6],[half,head(zb-6)-.2,zb-6],[0,1,0]);b.slab(paint('concrete',0xa19d93),0,top-.1,zb-1.6,2*half,.2,3.2,'');b.quad(paint('render',0x2d3436),[-half,top,zb-3.2],[half,top,zb-3.2],[half,head(zb-3)-.2,zb-3.2],[-half,head(zb-3)-.2,zb-3.2])
 for(let i=0;i<(low?8:26);i++)k.person(-half+1+(2*half-2)*r(),top,zb-.4-1.6*r(),false,(r()-.5)*1.2);for(const x of [-12,0,12])speakers(b,x,head(0)-.4,.2,3);for(let i=0;i<5;i++)glow(s,k,-half+(i+.5)*2*half/5,head(-2)-.35,-2,1.1,.12,.2)
 shells(root,k.seats,low);end()
}
// ---- between that and the bank: an open stand of scaffold and planks, flags along its top ----
function open_(s:Stage){
 const {k,end}=works(s,139,[512,256]),{b,low,print,r}=k,x=3.4,z=-108.2,rows=21
 const made=bleacher(k,{x,z,yaw:0,long:37,rows,first:.9,up:.35,back:.72,blocks:5,aisle:1.5,seat:()=>0x11694c,pitch:.52,full:.57,front:0x2a3b36,sides:0x1c2a26,rail:0xc6cbcd,stair:0xd0d3d0,frontRail:true})
 // White railings of the stairs stand up out of the crowd: the picture everybody has of this place.
 for(const u of [-7.6,7.6]){for(const e of [-1.7,1.7])for(let i=0;i<(low?4:9);i++)b.pipe(P.white(),[[x+u+e,3.4,z-5.6-i*.32],[x+u+e,4.5,z-5.6-i*.32]],.02,4);for(const e of [-1.7,1.7])b.pipe(P.white(),[[x+u+e,4.5,z-5.6],[x+u+e,4.5,z-8.4]],.03,5);b.slab(paint('render',0x23292a),x+u,3.9,z-8.5,3.2,1.4,.1,'')}
 // Along the top tall black banners of the house of the week, tied to their poles. They fill towards the wood, no two alike.
 const tall=(c:CanvasRenderingContext2D)=>{c.fillStyle='#17191c';c.fillRect(0,0,60,40);c.fillStyle='#9c2b2f';c.fillRect(2.4,0,1.2,40);c.fillStyle='#e9e4d6';c.fillRect(1.2,0,1.2,40);c.fillStyle='#b9995a';c.fillRect(0,0,1.2,40);c.save();c.translate(32,21);c.scale(1,2.3);c.fillStyle='#e6dfcf';c.font='640 5.6px Besley,Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('MARLOWE & FINCH',0,0,50);c.restore()}
 for(const [i,u] of [-17.2,-12.9,-8.8,-4.4,2.7,7.2,11.4,15.9].entries()){const X=x+u,Z=z-made.deep-.1,h=made.top+6.1+.15*r();b.pipe(P.white(),[[X,made.top-.8,Z],[X,h+.1,Z]],.034,low?4:6,.022);k.fly?.({at:[X+.03,h,Z],w:.86,h:2.95,team:'house of the week',tall:true,dir:-.62-.5*r(),force:.80+.12*lot([i,7,3],2),art:tall})}
 end('Open stand')
}
// ---- the judges' house: stock brick, a balcony of black timber round the first floor, windows under a bell of tiles ----
function judges(s:Stage){
 const {k,end}=works(s,149,[1024,512]),{b,low,print,r}=k,f=new Face(b,-4.4,0,60.4,PI-.22),W=paint('timber',0xf0efe8),B=paint('brick',stock),K=paint('timber',oak),hw=6.6,D=-10.6,V=5.15,top=7.7
 f.box(B,-hw,hw,0,top,D,0,'b');for(const v of [2.6,V-.02])f.box(paint('brick',0x9c8658),-hw-.03,hw+.03,v,v+.16,D-.03,.03,'')
 // Below, white windows of two panes. Over them the long ones of the judges' boxes, one of them a bay of green boards. Under the roof glass from wall to wall behind the balcony.
 for(const u of [-1.9,.7,3.3])f.window(k,u,1.0,1.7,1.25,{bars:[2,2]});f.box(paint('timber',0x3d3a34),-5.4,-4.4,0,2.1,0,.05,'kb');f.window(k,-4.6,3.35,1.5,1.15,{bars:[2,2]});for(const u of [-1.3,1.7])f.window(k,u,3.2,2.7,1.45,{bars:[4,1]});const bay=paint('timber',0x23443b);f.box(bay,3.5,6.5,2.7,V,-.1,.95,'k');for(const u of [4.3,5.7])f.turned(u,0,.95,0).window(k,0,3.45,1.2,1.2,{bars:[2,1]})
 for(let i=0;i<4;i++)f.window(k,-4.9+i*3.05,V+.75,2.6,1.5,{bars:[3,1]})
 for(const e of [-1,1]){const g=f.turned(e*hw,0,D/2,e*PI/2);for(const u of [-3.2,0,3.2]){g.window(k,u,1.0,1.2,1.25,{bars:[2,2]});g.window(k,u,3.35,1.3,1.2,{bars:[2,2]});g.window(k,u,V+.75,1.3,1.4,{bars:[2,2]})}downpipe(g,4.7,.1,top-.1,.02,P.white())}
 // The balcony goes round the corner on the side of the gate, on posts and brackets.
 for(const [F,a,c] of [[f,-hw-1.7,hw+.2],[f.turned(-hw,0,D/2,-PI/2),-abs(D)/2-.2,abs(D)/2+1.7]] as const){F.box(K,a,c,V-.05,V+.12,0,1.7,'k');F.box(K,a,c,V-.32,V-.05,1.5,1.66,'');for(const v of [V+.42,V+.74,V+1.05])F.box(K,a,c,v,v+.13,1.62,1.68,'');for(let i=0,n=low?4:7;i<=n;i++){const u=a+.08+(c-a-.16)*i/n;F.box(K,u-.07,u+.07,i%3?V-.4:0,V+1.2,1.58,1.7,'b')}}
 for(let i=0;i<(low?5:15);i++)k.person(...f.at(-hw-1+2*hw*r(),V+.12,.5+.8*r()),false,f.yaw+(r()-.5)*.9)
 // Two long boards with the name, one under each row of windows, as they hang there.
 const name=print.face('house',1024,110,(c,w,h)=>{c.fillStyle='#eef0ea';c.fillRect(0,0,w,h);c.fillStyle='#27405f';c.font=`600 ${h*.52}px Besley,Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.letterSpacing='4px';for(const x of [.265,.735])c.fillText('HICKSTEAD',w*x,h*.54,w*.36);c.fillStyle='#c9a23c';for(const x of [.03,.5,.97]){c.beginPath();c.arc(w*x,h*.5,h*.24,0,7);c.fill()}}),low_=print.face('house2',1024,110,words('MARLOWE & FINCH      MARLOWE & FINCH','#15181d','#ece6d6','600',.5))
 f.box(P.white(),-3.6,6.6,V+.02,V+1.0,1.68,1.80,'k');print.quad(f.at(-3.55,V+.05,1.82),f.at(6.55,V+.05,1.82),f.at(6.55,V+.97,1.82),f.at(-3.55,V+.97,1.82),name);f.box(P.dark(),-2.9,3.3,2.22,3.08,.05,.22,'k');print.quad(f.at(-2.85,2.25,.24),f.at(3.25,2.25,.24),f.at(3.25,3.05,.24),f.at(-2.85,3.05,.24),low_)
 // The roof: four slopes that turn up at the foot, a short ridge, grey-brown tiles.
 const T=tiles(0x877d70),q=(u:number,o:number,v:number)=>f.at(u,v,o),ring=(e:number,v:number):P3[]=>[q(-hw-e,e,v),q(hw+e,e,v),q(hw+e,D-e,v),q(-hw-e,D-e,v)],A=ring(1.25,top-.05),C=ring(-.6,top+.9);for(let i=0;i<4;i++)courses(b,T,A[i],A[(i+1)%4],C[(i+1)%4],C[i],40,W)
 hip(f,{u0:-hw+.6,u1:hw-.6,o0:D+.6,o1:-.6,v:top+.9,rise:4.0,tiles:T,trim:K,step:40,flat:.1});for(let i=0;i<4;i++)b.bar(K,along(A[i],A[i],0),A[(i+1)%4],.08,.22,false)
 {const g=f.turned(-hw,0,-1.6,-PI/2);g.box(K,-1.2,1.2,V+2.3,V+2.45,0,1.3,'k');for(const u of [-1.1,1.1])g.box(K,u-.05,u+.05,V,V+3.4,1.2,1.3,'');for(const v of [V+2.9,V+3.3])g.box(K,-1.1,1.1,v,v+.09,1.22,1.28,'')}
 end('House of the judges')
}
// ---- the way in: two piers of stock brick, wrought iron between them, a ring of canvas round whoever comes through ----
function gate(s:Stage){
 const {k,end}=works(s,151,[1024,1024]),{b,low,print,r}=k,g=floorAt(s.site).gate,z=60.7,B=paint('brick',stock),cap=paint('stone',0xb5a888),I=paint('steel',0x17191b),w=3.55
 // Measured on 0110: eighty centimetres thick, four and a half metres to the course that stands out, then the bricks step in to a cone of stone.
 for(const e of [-1,1]){const x=g+e*w;b.slab(B,x,2.2,z,.80,4.4,.80,'b');b.slab(B,x,.34,z,.94,.68,.94,'b');b.slab(B,x,.72,z,.87,.09,.87,'');b.slab(B,x,4.36,z,.93,.17,.93,'');b.slab(B,x,4.48,z,.99,.08,.99,'')
  for(let q=0,n=low?3:9;q<n;q++){const a=.88-.40*q/(n-1),h=.68/n;b.slab(B,x,4.52+h*(q+.5),z,a,h+.004,a,'b')}
  b.slab(cap,x,5.23,z,.46,.07,.46,'');const cone:[number,number][]=[[.10,5.26],[.075,5.33]],rows=low?4:8;for(let q=0;q<rows;q++){const t=(q+.5)/rows,R=.185*sin(PI*min(1,.16+.80*t))**.8,y=5.36+.50*t;cone.push([R*.90,y-.022],[R*1.10,y+.012],[R*.86,y+.034])}cone.push([0,5.92]);b.turn(cap,x,z,cone,low?8:13)}
 // Iron: two rails with scrolls between them, and over the arch a small ring with a horse in it.
 for(const y of [3.22,4.28])b.pipe(I,[[g-w+.4,y,z],[g+w-.4,y,z]],.03,5);const ring=(x:number,y:number,R:number,t=.022,n=low?10:22)=>b.pipe(I,Array.from({length:n+1},(_,i)=>[x+R*cos(i*2*PI/n),y+R*sin(i*2*PI/n),z] as P3),t,4)
 for(const e of [-1,1]){const x=g+e*2.15;for(let i=0;i<4;i++){const a=PI/4+i*PI/2;ring(x+.24*cos(a),3.75+.24*sin(a),.21,.016,low?6:14)}for(const q of [-1,1]){b.pipe(I,[[x+q*.62,3.22,z],[x+q*.62,4.28,z]],.018,4);ring(x+q*.80,4.08,.15,.015,low?6:12);ring(x+q*.80,3.42,.15,.015,low?6:12);b.pipe(I,Array.from({length:7},(_,i)=>[x+q*(.80+.12*sin(i*PI/6)),3.55+i*.066,z] as P3),.015,4)}}
 ring(g,4.86,.56,.04);ring(g,4.86,.49,.016)
 {const H=(p:readonly (readonly [number,number])[],t:number)=>b.pipe(I,p.map(([u,v])=>[g+.60*u,4.86+.60*v,z] as P3),t*.62,4);H([[-.5,-.1],[-.1,.02],[.35,.05],[.55,.34],[.66,.25]],.07);H([[-.45,-.1],[-.62,-.42],[-.5,-.6]],.035);H([[.3,-.02],[.52,-.3],[.42,-.52]],.035);H([[.0,.05],[.02,.38],[.1,.52]],.06);H([[.05,.32],[.5,.1]],.02)}
 // The ring of canvas: dark blue, three bands of colour above each foot, the name along it.
 {const R0=2.05,R1=2.95,cy=1.35,n=low?18:54,a0=-.47,a1=PI+.47,blue=paint('canvas',0x1a252c),band=(s:number)=>s<.42?blue:s<.61?paint('canvas',0xc9ab6a):s<.80?paint('canvas',0xf0efe8):s<.99?paint('canvas',0xd9632c):blue,P_=(R:number,a:number,o:number):P3=>[g-R*cos(a),cy+R*sin(a),z-.62+o];for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,c=a0+(a1-a0)*(i+1)/n,t=min(i,n-1-i),m=band((t+.5)*(a1-a0)/n*(R0+R1)/2);b.quad(m,P_(R1,c,0),P_(R1,a,0),P_(R0,a,0),P_(R0,c,0));b.quad(m,P_(R1,a,.5),P_(R1,c,.5),P_(R0,c,.5),P_(R0,a,.5));b.quad(m,P_(R1,a,0),P_(R1,c,0),P_(R1,c,.5),P_(R1,a,.5));b.quad(m,P_(R0,c,0),P_(R0,a,0),P_(R0,a,.5),P_(R0,c,.5))}
  for(const side of [-1,1]){const text='HICKSTEAD',o=side<0?-.02:.52;for(const [h,from] of [[0,PI*.30],[1,PI*.70]])for(let i=0;i<9;i++){const a=from+(i-4)*.115*1,A=side<0?PI-a:a;void h;const F=print.face('g'+text[i],48,64,words(text[i],'#1a252c','#ece6d6','600',.9)),Rm=(R0+R1)/2,u=.15,v=.2,x=-Rm*cos(A),y=Rm*sin(A),tx=sin(A),ty=cos(A),c=(p:number,q:number):P3=>[g+x+(side<0?-1:1)*0+p*tx*1-q*cos(A),cy+y+p*ty+q*sin(A),z-.62+o];if(side<0)print.quad(c(u,-v),c(-u,-v),c(-u,v),c(u,v),F);else print.quad(c(-u,-v),c(u,-v),c(u,v),c(-u,v),F)}}}
 // The chute behind it: sand between two walls, post and rail on the walls, boards, a gate that stands open.
 pavement(k,[[g-2.9,57.4],[g+2.9,57.4],[g+3.0,96],[g-2.6,96]],'render',0x9c7c56,.014);for(const e of [-1,1]){const x=g+e*3.25;b.slab(B,x,.7,z+9.2,.34,1.4,16.6,'b');b.slab(cap,x,1.44,z+9.2,.44,.1,16.7,'');paling(k,lineOf([[x,z+17.6],[x+e*.4,96]],true),{h:1.3,rails:3,every:low?6:2.6,colour:0x7f6b52,finish:'timber'})}
 {const l=lineOf([[g+2.98,z+13],[g+2.98,z+1]],true);hoarding(k,l,{from:.2,to:l.length-.2,d:0,y:.2,h:.95,each:3.9,list:[dark],scale:.8,key:'c'});const m=lineOf([[g-2.98,z+1],[g-2.98,z+13]],true);hoarding(k,m,{from:.2,to:m.length-.2,d:0,y:.2,h:.95,each:3.9,list:[own],scale:.8,key:'c'})}
 {const f=new Face(b,g-2.7,0,58.9,PI*.62),m=paint('timber',0x7f6b52);for(let i=0;i<5;i++)f.box(m,.1,2.7,.25+i*.24,.35+i*.24,-.03,.03,'');for(const u of [.1,1.4,2.7])f.box(m,u-.05,u+.05,.2,1.36,-.045,.045,'')}
 // The clock of the timekeeper beside the arch.
 {const f=new Face(b,g-5.4,0,58.6,PI-.2);f.box(paint('steel',0x1a2438),-.42,.42,0,1.5,-.2,.2,'b');b.pipe(paint('steel',0x1a2438),Array.from({length:25},(_,i)=>f.at(.62*cos(i*PI/12),2.1+.62*sin(i*PI/12),0)),.09,5);dial(k,f,0,2.1,.6,low,paint('steel',0xc4c8ca),'#1a2438','#f4f3ee')}
 for(let i=0;i<(low?5:16);i++){const e=r()<.5?-1:1;k.person(g+e*(3.9+2.4*r()),0,62+9*r(),false,PI+(r()-.5))}
 end('Way in')
}
// ---- the right: three houses with a balcony to every floor, then the terrace with its white tents ----
// `wrap`: the balcony goes round the right corner and so many metres along the side, and from there a stair leads down to the terrace.
type House={x:number,z:number,yaw:number,w:number,d:number,floors:number,rise:number,front:number,roof?:'hip'|'half',stack?:number,wrap?:number}
function house(k:Works,s:Stage,h:House){
 const {b,low,r}=k,f=new Face(b,h.x,0,h.z,h.yaw),W=paint('fibre',taupe),I=paint('steel',iron),hw=h.w/2,side=1.15,far=h.wrap?hw+side:hw+.2,H=2.85,top=h.floors*H+.35,T=tiles(),white=paint('timber',0xecebe5),people=(u0:number,u1:number,v:number,o0:number,o1:number,n:number)=>{for(let i=0;i<n;i++)k.person(...f.at(u0+(u1-u0)*r(),v,o0+(o1-o0)*r()),r()<.35,h.yaw+(r()-.5)*.9)}
 f.box(W,-hw,hw,0,top,-h.d,0,'b');for(const e of [-1,1]){const g=f.turned(e*hw,0,-h.d/2,e*PI/2);for(let j=0;j<h.floors;j++)for(const u of h.wrap&&e>0?[2.2-h.d/2,7.2-h.d/2,12-h.d/2]:[-h.d*.28,h.d*.24])g.window(k,u,j*H+1.0,1.0,1.35,{frame:white,bars:[2,3]})}
 {const g=f.turned(0,0,-h.d,PI);for(let j=0;j<h.floors;j++)for(let i=0,n=round(h.w/3.6);i<n;i++)g.window(k,-hw+(i+.5)*h.w/n,j*H+1.0,1.1,1.3,{frame:white,bars:[2,2]})}
 // Below, under the balcony, the wall is plastered like the rest: doors and windows in white, and over each door a half round board with
 // the name of the house. Above, the rooms stand open to the balcony in the middle, with a window on either side.
 {const n=round(h.w/3.1),sign=k.print.face('halfround',192,96,(c,w,H_)=>{c.fillStyle='#e4e0d2';c.fillRect(0,0,w,H_);c.fillStyle='#3a4136';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${H_*.19}px Besley,Georgia,serif`;c.fillText('Marlowe',w/2,H_*.55);c.fillText('& Finch',w/2,H_*.78);c.beginPath();c.arc(w/2,H_*.27,H_*.10,0,7);c.fill()})
  for(let i=0;i<n;i++){const u=-hw+(i+.5)*h.w/n;if(i%2){f.window(k,u,1.0,1.25,1.25,{frame:white,bars:[2,2]});continue}
   f.window(k,u,.12,1.5,2.0,{frame:white,bars:[2,1],sill:false});const at=(a:number,m=1):P3=>f.at(u+.8*m*cos(a),2.24+.52*m*sin(a),.07);for(let q=0;q<(low?4:10);q++){const a=q*PI/(low?4:10),e=(q+1)*PI/(low?4:10),U=(t:number)=>sign[0]+(sign[2]-sign[0])*(.5+.5*cos(t)),V=(t:number)=>sign[1]+(sign[3]-sign[1])*sin(t);k.print.poly([at(a),at(e),f.at(u,2.24,.07)],[[U(a),V(a)],[U(e),V(e)],[(sign[0]+sign[2])/2,sign[1]]])}}}
 for(let j=1;j<h.floors;j++){const open_=hw*.66,mid=0;rooms(k,f,mid-open_,mid+open_,j*H+.06,2.2,.03,2.3,0x3a4046,.1,0x2f3b42);for(const u of [-(open_+hw)/2,(open_+hw)/2])f.window(k,u,j*H+.95,.95,1.2,{frame:white,bars:[2,2]});if(!low)for(let i=0;i<5;i++)f.box(paint('fibre',0xfff2d8),mid-open_+(i+.5)*open_*.4-.07,mid-open_+(i+.5)*open_*.4+.07,j*H+2.42,j*H+2.44,.6,.74,'')
  // A balcony on black steel: glass to the hip, a board with a name on its edge here and there, chairs behind it.
  const v=j*H,o=h.front;f.box(I,-hw-.2,far,v-.28,v-.06,0,o,'k');f.box(paint('precast',0xdedbd2),-hw-.22,far+.02,v-.06,v+.02,0,o+.03,'k');for(let i=0,n=max(2,round((far+hw)/4.6));i<=n;i++){const u=-hw-.1+(far+hw)*i/n;f.box(I,u-.08,u+.08,j===1?0:v-H,v,o-.18,o-.02,'tb')}fence(b,f.at(-hw-.15,v+.02,o-.05),f.at(far-.05,v+.02,o-.05),1.05,'glass',low,k.glass);fence(b,f.at(-hw-.15,v+.02,.1),f.at(-hw-.15,v+.02,o-.05),1.05,'glass',low,k.glass);fence(b,f.at(far-.05,v+.02,h.wrap?-h.wrap:.1),f.at(far-.05,v+.02,o-.05),1.05,'glass',low,k.glass)
  if(h.wrap){f.box(I,hw,far,v-.28,v-.06,-h.wrap,0,'');f.box(paint('precast',0xdedbd2),hw,far+.02,v-.06,v+.02,-h.wrap,0,'');for(const q of [.12,-h.wrap+.1])f.box(I,far-.18,far-.02,0,v,q-.08,q+.08,'tb')
   // The end of the canopy is closed with glass doors in a black frame.
   f.turned(hw,0,o/2-.1,PI/2).window(k,0,v+.04,o-.7,2.15,{frame:I,bars:[3,1],sill:false});people(hw+.15,far-.35,v+.02,-h.wrap+.4,o-.3,low?4:9)}
  // Lunch is served up here: two rows on chairs behind the glass, the rest on their feet with a glass in the hand.
  for(let q=0;q<2;q++)for(let u=-hw+.5;u<far-.5;u+=low?1.5:.66)if(r()<.80)k.person(...f.at(u+.2*r(),v+.02,o-.75-q*.95),true,h.yaw+(r()-.5)*.6);people(-hw+.4,far-.4,v+.02,.5,o-2.0,round((far+hw)*(low?.3:.8)))}
 // The stair from the end of the balcony, black steel with open treads.
 if(h.wrap){const n=14,run=3.9,m=hw+side/2+.02,y0=.42,L=h.wrap,at=(i:number,e:number,up=0):P3=>f.at(m+e,H-(H-y0)*i/n+up,-L-run*i/n);for(let i=1;i<n;i++)f.box(I,m-.5,m+.5,H-(H-y0)*i/n-.05,H-(H-y0)*i/n,-L-run*i/n-.15,-L-run*i/n+.15,'');for(const e of [-.52,.52]){b.bar(I,at(0,e,-.12),at(n,e,-.12),.06,.24,false);b.pipe(I,[at(0,e,1.02),at(n,e,1.02)],.024,4);for(let i=0;i<=n;i+=low?7:1)b.pipe(I,[at(i,e),at(i,e,1.02)],i%7?.008:.022,4)}}
 // A canopy over the uppermost balcony of the low house; parasols on the others.
 if(h.floors===2){const end_=h.wrap?hw+.05:hw+.3;f.box(I,-hw-.3,end_,top-.52,top-.18,h.front-.05,h.front+.25,'k');f.box(I,-hw-.3,end_,top-.3,top-.14,0,h.front+.2,'k');for(const u of [-hw-.22,end_-.08])f.box(I,u-.08,u+.08,top-.52,top-.18,0,h.front+.2,'k');for(let i=0,n=2;i<=n;i++){const u=-hw-.1+(end_+hw)*i/n;f.box(I,u-.09,u+.09,H,top-.5,h.front-.16,h.front+.02,'tb')}}else parasol(s,[-.32,.05,.36].map(u=>{const p=f.at(u*h.w,(h.floors-1)*H+.02,h.front-1.1);return [p[0],p[1],p[2],0,.86,0xe9e6dc] as At}),1.3)
 if(h.roof==='half'){
  // The largest has its ends cut off half way up: a wall below, a short slope of tiles over it (photographs 0006, 0084, 0090).
  const u0=-hw-.5,u1=hw+.5,o0=-h.d-.6,o1=.6,om=(o0+o1)/2,half=(o1-o0)/2,m=.56,v=top,vm=v+h.rise*m,t=v+h.rise,q=2.3,trim=paint('steel',0x34383a),wall=paint('fibre',taupe),A=(u:number,o:number,y:number)=>f.at(u,y,o),T1=T[0]
  for(const e of [1,-1]){const a=e>0?[u0,u1]:[u1,u0],oe=om+e*half,oi=om+e*half*(1-m);courses(b,T,A(a[0],oe,v),A(a[1],oe,v),A(a[1],oi,vm),A(a[0],oi,vm),40);courses(b,T,A(a[0],oi,vm),A(a[1],oi,vm),A(a[1]-e*q,om,t),A(a[0]+e*q,om,t),40);b.bar(trim,A(u0,oe,v-.09),A(u1,oe,v-.09),.1,.2)
   const ue=e>0?u1:u0,x=e*(hw+.02),h1=half*(1-m);courses(b,T,A(ue,om+e*h1,vm),A(ue,om-e*h1,vm),A(ue-e*q,om,t),A(ue-e*q,om,t),40);b.quad(wall,A(x,om+e*(half-.6),v),A(x,om-e*(half-.6),v),A(x,om-e*h1,vm),A(x,om+e*h1,vm),f.way(0,1));for(const d of [-1,1])b.bar(trim,A(ue,om+d*half,v-.06),A(ue,om+d*h1,vm-.06),.08,.22);b.bar(trim,A(ue,om-h1,vm-.08),A(ue,om+h1,vm-.08),.08,.16)}
  crest(b,T1,A(u0+q,om,t+.05),A(u1-q,om,t+.05),.24,.12);b.quad(paint('render',0xb9b4ac),A(u1,o1,v-.03),A(u0,o1,v-.03),A(u0,o0,v-.03),A(u1,o0,v-.03))
 }else hip(f,{u0:-hw-.6,u1:hw+.6,o0:-h.d-.6,o1:.6,v:top,rise:h.rise,tiles:T,trim:paint('steel',0x34383a),under:paint('render',0xb9b4ac),step:40})
 if(h.stack!==undefined){stack(f,h.stack*hw,top-.6,-h.d*.3,1.25,h.rise+1.7,.9,paint('brick',0x8d887e),3)}
}
function houses(s:Stage,line:Line){
 const {k,end}=works(s,157,[1024,512]),{b,low,print,r}=k,N=(x:number,z:number)=>nearest(line,x,z),brick=paint('brick',0x857d72)
 house(k,s,{x:69.2,z:16,yaw:-PI/2,w:14.6,d:15,floors:2,rise:4.1,front:3.7,stack:.72,wrap:3.6});house(k,s,{x:70.6,z:1.4,yaw:-PI/2-.02,w:11,d:10.5,floors:3,rise:3.6,front:2.9});house(k,s,{x:71.6,z:-14,yaw:-PI/2+.02,w:15.6,d:11.5,floors:3,rise:4.4,front:2.9,roof:'half'})
 // Names on the edges of the balconies: long boards of cream with the blue letters of the place, two in black.
 {const f=print.face('balcony',900,96,(c,w,h)=>{c.fillStyle='#eef0ea';c.fillRect(0,0,w,h);c.fillStyle='#27405f';c.font=`600 ${h*.62}px Besley,Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.letterSpacing='7px';c.fillText('HICKSTEAD',w/2,h*.54);c.fillStyle='#c9a23c';for(const x of [.13,.87]){c.beginPath();c.arc(w*x,h*.5,h*.26,0,7);c.fill()}}),d=print.face('balcony2',900,96,words('MARLOWE & FINCH','#15181d','#ece6d6','600',.62))
  for(const [x,z,y,o,t] of [[70.6,1.4,2.62,2.96,d],[71.6,-16.6,2.62,2.96,f],[71.6,-10.4,5.47,2.96,d]] as const){const q=new Face(b,x,0,z,-PI/2);print.quad(q.at(-3.1,y-.33,o),q.at(3.1,y-.33,o),q.at(3.1,y+.33,o),q.at(-3.1,y+.33,o),t);b.quad(P.dark(),q.at(3.1,y-.33,o-.03),q.at(-3.1,y-.33,o-.03),q.at(-3.1,y+.33,o-.03),q.at(3.1,y+.33,o-.03))}}
 // The terrace before them: flagstones, red parasols, a wall of old brick with roses growing up it, a hand rail on the wall.
 const a=N(60.4,24.5),c=N(63.6,-25),L=abs(c-a),at=(t:number,d:number)=>line.at(a+(c>a?1:-1)*t,d),n=low?12:26;pavement(k,[[61.4,24.6],[60.9,4],[62.2,-14.4],[65.2,-25.6],[71.5,-25.6],[71.5,24.6]],'stone',0xa79c88,.42)
 for(let i=0;i<n;i++){const u=L*i/n,v=L*(i+1)/n,P0=at(u,.62),P1=at(v,.62),Q0=at(u,.94),Q1=at(v,.94),h=1.12+.05*sin(i*2.1),t=.88+.2*lot([i,2,7],4);b.hue=[t,t*.98,t*.95];const w=(p:P3,y:number):P3=>[p[0],y,p[2]];b.quad(brick,w(P0,0),w(P1,0),w(P1,h),w(P0,h));b.quad(brick,w(Q1,.4),w(Q0,.4),w(Q0,h),w(Q1,h));b.hue=undefined;b.quad(paint('precast',0xb0a692),w(P0,h),w(P1,h),w(Q1,h),w(Q0,h));b.pipe(P.zinc(),[w(Q0,h),w(Q0,h+.62)],.02,4);b.pipe(P.zinc(),[w(Q0,h+.62),w(Q1,h+.62)],.022,4)}
 for(const e of [24.6,-25.6])b.slab(brick,66.4,.5,e,10,1.0,.3,'b')
 const T:At[]=[],C:At[]=[],U:At[]=[],blue=[0xc4222e,0xce2c36,0xb51f2b];for(let i=0;i<(low?8:15);i++){const z=21.6-i*(low?6:3.05),x=64.0+(i%2)*1.25+(z<-14?1.9:0)-(z>8?.3:0);T.push([x,.42,z]);if(i%7!==5)U.push([x-.1*(i%3),.42,z,i,.93+.03*(i%3),blue[i%3]]);for(let q=0;q<4;q++){const w=q*PI/2+i,X=x+.85*cos(w),Z=z+.85*sin(w);C.push([X,.42,Z,atan2(x-X,z-Z)]);if(r()<.85)k.person(X,.42,Z,true,-PI/2+(r()-.5)*2)}}
 table(s,T,0xe6e2d6);chair(s,C,0x3b4046);parasol(s,U,1.25);for(let i=0;i<(low?40:270);i++){const t=1+(L-2)*r(),p=at(t,1.3+3.4*r()**1.4);k.person(p[0],.42,p[2],r()<0,-PI/2+(r()-.5)*.8)}
 // The terrace past the houses: a deck behind a rail, three white tents, parasols in white, tables for four.
 {const x0=70.4,x1=82.6,z0=-72.6,z1=-37.4,f=new Face(b,x0,.35,(z0+z1)/2,-PI/2);b.slab(paint('timber',0x9a8d79),(x0+x1)/2,.27,(z0+z1)/2,x1-x0,.16,z1-z0,'b');b.slab(paint('timber',0x5c5145),x0,.14,(z0+z1)/2,.08,.34,z1-z0,'');fence(b,f.at(-17.5,0,.05),f.at(17.5,0,.05),1.02,'tube',low);peaks(k,{x:76.8,z:-54,yaw:-PI/2,long:19.5,wide:6.4,eave:2.8,rise:3.0,n:3,ground:.35,guys:false,steep:1.5})
  const t:At[]=[],c:At[]=[],u:At[]=[];for(let i=0;i<(low?9:22);i++){const x=72.2+(i%3)*3.4,z=-39.6-floor(i/3)*4.3+(i%2)*.5;t.push([x,.35,z]);if(i%3===0)u.push([x,.35,z,i,1.05,i%2?0xeceae2:0xd9dfe6]);for(let q=0;q<4;q++){const w=q*PI/2+i*.7,X=x+.86*cos(w),Z=z+.86*sin(w);c.push([X,.35,Z,atan2(x-X,z-Z)]);if(r()<.82)k.person(X,.35,Z,true,-PI/2+(r()-.5)*2.4)}}table(s,t);chair(s,c);parasol(s,u,1.6);for(let i=0;i<(low?16:52);i++)k.person(71+1.2*r(),.35,z0+1+(z1-z0-2)*r(),false,-PI/2+(r()-.5)*.8)}
 end('Houses')
}
// ---- the rail all round, boards on it, poles, cars that watch from the grass, the road and the trade stands ----
function edge(s:Stage,line:Line){
 const {k,end}=works(s,163,[2048,1536]),{b,low,r}=k,g=garden(s.site,low,11),N=(x:number,z:number)=>nearest(line,x,z),on=(p:readonly [number,number],q:readonly [number,number],list:readonly Sponsor[],each=3.4,o:Record<string,unknown>={})=>{const a=N(...p),c=N(...q);hoarding(k,line,{from:min(a,c),to:max(a,c),d:.06,y:.16,h:.80,each,list,scale:.92,key:'e',...o})}
 // The line begins on the left of the gate and ends on its right, so the way in needs no gap of its own.
 // Left of the gate a wall of brick with boards on it; then a white rail as far as the bank.
 const far=[N(-17,-106.5),N(19,-106.5)] as const,sw=[N(37,-108),N(66,-86)] as const,L=line.length,t0=N(-3,58.5)
 on([2,60],[-13.5,55.7],[dark,dark,own,insurer],3.6);on([-15.2,54.6],[-26.6,42],[insurer,feed,own],3.8);on([-28,40],[-41,21],[own,vet,dark,box,farm],3.7)
 paling(k,line,{h:1.12,rails:3,every:low?6:2.5,colour:0xe6e5dd,finish:'timber',wear:.8,gaps:[[min(N(56.5,33),N(64,-26)),max(N(56.5,33),N(64,-26))],[min(...far),max(...far)],[min(...sw),max(...sw)],[min(N(56.5,33),N(27,58.6)),max(N(56.5,33),N(27,58.6))]].map(([a,c])=>[a,c] as [number,number]).sort((p,q)=>p[0]-q[0])})
 // Beside the club house it is a farm fence of oak that nobody ever painted.
 {const a=N(60.4,25),c=N(56.8,32.4);paling(k,line,{h:1.16,rails:3,every:low?5:2.1,colour:0x9b8d78,finish:'timber',wear:.9,gaps:[[0,min(a,c)],[max(a,c),L]]})}
 on([-43.6,8],[-46.6,-12],[dark,feed,own,box],3.9);on([-48,-20],[-52.4,-49],[farm,insurer,own,vet,wax],4.4);on([-55.6,-70],[-57.8,-86],[bank_,dark,own],4.6);on([-46,-105.4],[-19,-106.4],[dark,own,dark],4.4)
 on([-16.4,-106.5],[18.4,-106.5],[own,dark,insurer,feed],4.3);on([37.6,-107.6],[65,-87.6],[dark,own,box],4.1);on([68.5,-83],[68.5,-76],[farm,vet],3.4);on([68.5,-73],[68.5,-38],[dark,own,insurer,own,feed],3.45);on([67.6,-35],[64.6,-28],[wax,own],3.4);void t0;void L
 // Roses, hydrangeas and lavender at the foot of the wall before the houses.
 {const a=N(60.4,23.5),c=N(63.2,-24),n=low?7:17,D=(c-a)/n;for(let i=0;i<n;i++){const u=a+D*(i+.08),v=a+D*(i+.92),p=(t:number,d:number):Corner=>{const q=line.at(t,d);return [q[0],q[2]]},m=i%4;g.bed([p(u,-.55),p(v,-.55),p(v,.5),p(u,.5)],{leaf:'geranium',flower:(['hydrangeas','petunias','lavenders','roses'] as const)[m],tints:m===0?[0xc48aa0,0xb58fae,0xd0a6b0]:m===1?[0xdfe0d0,0xe8e4dc]:m===2?[0x7f76a8,0x8a7cb0]:[0xb4607a,0xc98a94,0xd9c3b4],h:m===2?.5:.66,s:.34,gap:.36});for(let j=0;j<(i%3===1?1:3);j++){const q=line.at(u+(v-u)*(.18+.3*j+.1*lot([i,j,0],2)),.62);g.dome(q[0],q[2],.5+.42*lot([i,1,j],2),.95+.75*lot([i,2,j],2),{gap:1.3})}}}
 // White poles in the grass outside the rail. The flags of the countries on some, the flag of the show on the rest.
 for(const [i,[x,z]] of ([[-29,43.5],[-45.4,12],[-49.4,-24],[-55,-61],[-59.8,-93],[-24,-109.2],[23.5,-109],[70.6,-34],[70.8,-79]] as Corner[]).entries())flying(k,teams[(i*2)%teams.length],x,0,z,12.4,[.82,-.57],2.2)
 // Members park with the bonnet to the rail and eat out of the boot. A gap where the screen stands.
 const cars:{p:P3,t:number}[]=[];for(let i=0;i<20;i++){const z=-2-i*3.05,p=line.at(N(-44-(8-z)*.105,z),4.6);if(abs(z+14)<5.2)continue;cars.push({p,t:(lot([i,3,0],1)-.5)*.12})}
 // From the corner by the maples on they stand along the rail as well, and past the road in two more rows: whoever came early sits before his own bonnet all day.
 {const a=N(-31,37.4),c=N(-44.2,3),n=11;for(let i=0;i<n;i++){if(i===4)continue;const t=a+(c-a)*(i+.5)/n,p=line.at(t,4.9+.4*lot([i,2,6],1)),o=line.out(t);cars.push({p,t:atan2(o[1],-o[0])*-1+(lot([i,4,0],1)-.5)*.14})}}
 const kinds:Body[]=['SUV','Wagon','Offroad','Hatchback','SUV','minivan','Sedan','Offroad','Wagon','Pickup'],coats=[0x3a4148,0xf4f5f2,0x9aa3a8,0x27406b,0xd4d8da,0xf0f1ee,0x8e2226,0x24282c,0xe2e4e2,0x7d868b,0x4a6d94,0xb9bfc2]
 const away:Car[]=[],yard:Parked[]=[],roadX=(z:number)=>-62.4-(9-z)*.135-(z>20?-(z-20)*.42:0)
 // Past the gravel road the people of the trade stands and the owners have put their vans and motor homes side by side with the nose to the road,
 // between their tents; behind those a second row of whatever they came in, as far as the wood.
 {const makes=['van','continental','van','coach','van','trailer','continental','van','wooden'] as const,skin=[0xf0f1ee,0xeceeea,0x2f7fb8,0xf3f3f0,0xe6e8e6,0xf1f0ea,0x2c6ea6,0xdadedf,0xefefec];
  for(let i=0,z=74;z>-92;i++){const q=lot([i,7,2],3),gap=i%9===6?9:0;z-=3.5+.7*q+gap;const x=roadX(z)-8.4-1.2*lot([i,8,2],3);yard.push({make:makes[(i*5+1)%9]!,x,z,yaw:PI/2+(q-.5)*.12,paint:skin[(i*4+2)%9]!,band:[0x2f5c86,0x8c2230,0xb59a5b,0x3a6fa0,0x6b7276][i%5]!})}
  for(let i=0;i<(low?14:44);i++){const z=78-i*3.7+.6*sin(i*2.1),q=lot([i,7,3],3),x=roadX(z)-19.5-1.4*q;if(q<.16)continue;if(i%4===1)yard.push({make:makes[(i*2)%9]!,x:x-.6,z,yaw:PI/2+(q-.5)*.2,paint:i%8===1?0x7c2230:0xeef0ed,band:0x8c2230});else away.push({kind:kinds[(i*3+1)%10]!,x,z,yaw:PI/2+(q-.5)*.24+(q>.7?PI:0),paint:coats[(i*7+2)%12]!,dust:.25,far:true})}}
 const lead=group(s.root);vehicles(lead,[...cars.map((c,i)=>({kind:kinds[(i*3)%10]!,x:c.p[0],z:c.p[2],yaw:PI/2+c.t+(i%3===2?PI:0),paint:coats[(i*5)%12]!,dust:.10+.45*lot([i,6,0],1),far:low||i%4!==1})),...away],{low});lorries(s.root,s.site,low,low?yard.filter((_,i)=>i%2===0):yard,false)
 // Whoever sits has brought a folding chair.
 const seats:[number,number,number,number][]=[];
 for(let i=0;i<(low?18:60);i++){const c=cars[floor(r()*20)%cars.length],x=c.p[0]+2.6-4.6*r()*(r()<.3?1:0),z=c.p[2]+1.2*(r()-.5)*2,sits=r()<.2,yaw=PI/2+(r()-.5)*.9;k.person(x,0,z,sits,yaw);if(sits)seats.push([x,0,z,yaw])}
 // The public on the grass, at the corner by the trees and beside the open stand.
 for(let i=0;i<(low?30:120);i++){const q=i%3,a=q===0?N(-28,40):q===1?N(-41,-106.2):N(-58,-90),c=q===0?N(-43,12):q===1?N(-18,-106.5):N(-53,-104),t=a+(c-a)*r(),p=line.at(t,1.2+2.6*r()*r()),o=line.out(t);const sits=r()<.3,yaw=atan2(-o[0],-o[1])+(r()-.5)*.8;k.person(p[0],0,p[2],sits,yaw);if(sits)seats.push([p[0],0,p[2],yaw])}
 chair(s,seats,0x2f4a3c);
 // Tracks: the road behind the rail, gravel by the houses, hard standing behind the stands.
  laid(s,{kind:'gravel',tone:0xa89c84},[[[-13,71],[-22,60],[-37,43],[-50,26],[-57,8],[-60,-12],[-64,-34],[-68,-56],[-70,-78],[-69,-100],[-63,-116],[-52,-126],[-34,-135],[-12,-139],[20,-140],[48,-138.5],[62,-133],[88,-108],[104,-90],[107,-93],[92,-111],[65,-136],[50,-142],[20,-143.5],[-13,-142.5],[-36,-138],[-55,-129],[-66,-118],[-72.4,-101],[-73.6,-78],[-71.4,-55],[-67.4,-33],[-63.4,-11],[-60.4,9],[-53,28],[-39.6,45.6],[-24.6,62.6],[-16,73.6]],[[-24,60],[-12.6,58.6],[-2,61.6],[6.4,61.6],[6.6,97],[-26,97],[-33,78]],[[13.4,61],[27,60.4],[52,59],[59,36],[86,40],[78,86],[13.6,97]],[[62,25],[98,24],[98,-34],[66,-34]],[[-18,-108],[19,-108],[19,-141],[-18,-141]]],0.012)
 // Hedges behind the rail left and right of the terrace.
 g.hedge([70.6,-35.5],[70.6,-28],1.1,1.7);g.hedge([71,-76],[71,-84],1.2,1.6);g.end(s.root);end('Ring edge')
}
// ---- the far side of the road, and behind the gate: a village of white tents that stands for one week ----
// A lorry for horses, from behind: a body with a ramp, two small windows high up, a cab in front of it.
function box_(k:Works,x:number,z:number,yaw:number,c:number,long:number){
 const f=new Face(k.b,x,0,z,yaw+PI),m=paint('steel',c),K=paint('fibre',0x16181a);f.box(m,-1.25,1.25,.75,3.75,-long,0,'b');f.box(m,-1.2,1.2,.6,2.75,-long-1.8,-long-.06,'b');f.box(paint('timber',0x5b5247),-1.1,1.1,.9,3.0,.0,.05,'k');f.sheet(paint('glass',0x2a363c),-1.05,1.6,1.05,2.5,-long-1.84);for(const e of [-1,1])for(const o of [-1.4,-2.5,-long-.9])f.box(K,e*1.05-.16,e*1.05+.16,0,.95,o-.46,o+.46,'')
 for(const e of [-1,1]){const g=f.turned(e*1.25,0,-long/2,e*PI/2);for(const u of [-long*.3,0,long*.28])g.sheet(paint('glass',0x2a363c),u-.45,2.5,u+.45,3.05,.03)}
}
function village(s:Stage){
 const {k,end}=works(s,167,[1024,512]),{b,low,r}=k,T=(x:number,z:number,yaw:number,long:number,wide:number,o:Record<string,unknown>={})=>pavilion(k,{x,z,yaw,long,wide,eave:2.6,rise:1.7,bay:low?8:4,floor:.12,sides:['open','white','white','white'],tones:[0xc9c8bf,0xb7b8b1,0xd0cec4],folds:1,...o} as never)
 for(const [i,z] of [17,-33,-58,-84].entries()){const x=-72.6+(z+20)*.10-(i%2)*1.2;T(x,z,PI/2-.06,10+(i%3)*2.4,5.4+(i%2)*1.6,i%3===1?{tones:[0xb9bcb9,0xc6c6c0],eave:2.9}:{});for(let j=0;j<(low?3:9);j++)k.person(x+3.6+3.4*r(),0,z-5+10*r(),false,r()*6);if(i%2)peaks(k,{x:x-.6,z:z+9.4,yaw:PI/2,long:5,wide:5,eave:2.6,rise:2.6,n:1,ground:0,guys:!low,steep:1.5})}
 for(const [x,z,t,l,w] of [[-31,78,.4,16,8],[-46,66,.75,12,6],[-14,86,.05,14,7],[27,92,PI,20,10],[52,96,PI-.1,14,8]] as const)T(x,z,t,l,w,{sides:['white','white','white','white']});for(let i=0;i<4;i++)peaks(k,{x:-22+i*7.6,z:76-i*.8,yaw:.1,long:5.4,wide:5.4,eave:2.7,rise:2.7,n:1,ground:0,guys:!low,steep:1.5,colour:i===2?0x34588f:0xf1f1ec})
 // Horse boxes behind the bent stand, the barn beyond the far corner.
 for(let i=0;i<9;i++)box_(k,34+i*4.6,104+1.4*sin(i*2),(i%2)*.06-.02,[0xe9eae8,0x24344f,0xdfe1df,0x6b1f28,0xe9eae8][i%5],i%3===1?6.2:8.6)
 {const f=new Face(b,83,0,-132,PI+.02),w=22,h=5.2,m=paint('sheet',0x8b8f88),R=paint('fibre',0xb0afa6);f.box(m,-w,w,0,h,-24,0,'b');gable(f.turned(-w,0,-12,-PI/2),{u0:-12,u1:12,v:h,rise:3.6,deep:.1,over:.2,tiles:R,trim:m,wall:m,step:2.4});gable(f.turned(w,0,-12,PI/2),{u0:-12,u1:12,v:h,rise:3.6,deep:2*w,over:.4,tiles:R,trim:m,wall:m,step:low?3:1.6});for(const u of [-12,0,12])f.box(paint('timber',0x3c3a35),u-2.2,u+2.2,0,3.8,-.02,.05,'kb')}
 void b;end('Trade stands')
}
// ---- what stands in the ring all year: the pond, the hedges, the water, the trees, and the bank ----
// Where they come down: x, z, half as wide, half as long.
const slid=[-42.7,-87.35,2.5,1.75] as const
function field_(s:Stage,screens:NonNullable<Built['screens']>,wet:ReturnType<typeof waters>):NonNullable<Built['things']>{
 const things:NonNullable<Built['things']>=[],{k,end}=works(s,173,[1024,512]),{b,low,print,r}=k,g=garden(s.site,low,13),near=track(s.c),lawn=turfed('weald',{as:'hickstead',wild:.34,mown:0,bare:0x7d6348,long:.62,fresh:.36,scar:slid})
 // The Derby Bank: a slow climb from behind, ten feet six inches, a trodden edge, and a face as steep as a flight of stairs towards the gate
 // (0059, 0062, 0072 from the side, 0063 and 0106 from before it). Nobody mows it. Where they slid down last June the turf is off in runs.
 {const mid=(z:number)=>-43.5+.10*(z+92),fall=(z:number)=>{const t=min(1,max(0,(z+88.55)/3.05));return 1-.74*t-.26*t*t*(3-2*t)},h=(x:number,z:number)=>{const u=abs(x-mid(z)),t=ease(-104.8,-94.5,z)*fall(z),w=5.5+1.1*(1-t),side=1-ease(w-.7,w+3.5,u),up=t*side,lip=z>-89.6&&z<-85.2?min(1,(z+89.6)/.7,(-85.2-z)/.5):0,open_=lip>0?ease(-.02,.30,bareAt(slid,x,z)):0
   // Old turf is never level: cushions on the sides, a tread along the edge, and where it is torn off the slope lies a hand lower.
   return 3.25*up-.05+up*(1-up)*.42*(drift(x*.7+3,z*.7)-.5)+(up>.03?.10*(drift(x*1.9,z*1.7+5)-.5)*min(1,8*(1-up)+.25):0)-(low?0:lip*open_*(.08+.20*(drift(x*1.9+3,z*2.9)-.35)+.12*(drift(x*4.6,z*5.6+8)-.5)+.10*(drift(x*4.4+1,z*.9)-.5)+.075*(drift(x*10.5,z*9.4+3)-.5)+.04*(drift(x*21,z*19+5)-.5)))}
  const net=low?undefined:{xs:lines(-57,-30,-46.6,-39.2,.36,.066),zs:lines(-105.6,-83.6,-89.4,-85.0,.36,.066)},hill=mound(s.root,lawn,{x0:-57,x1:-30,z0:-105.6,z1:-83.6,nx:26,nz:22,...net,h,name:'Derby Bank'})
  if(!low){clods(s.root,lawn,h,r,{scar:slid,wide:4.4,z0:-88.6,deep:4.2,most:150})
   const way=(x:number,z:number)=>{const e=.45,a=h(x-e,z)-h(x+e,z),c=h(x,z-e)-h(x,z+e);return h(x,z)<.02||hypot(a,c)<.16?undefined:atan2(a,c)}
   // Dry and the colour of straw in patches where the hooves of the week have pressed it flat.
   hang(s.root,h,r,hill,{scar:slid,box:[-55,-32,-101,-84.6],tufts:17000,at:[-43.2,1.6,-88],far:46,fall:way,straw:(x,z)=>z>-89.4?.75*ease(.50,.70,drift(x*.9+5,z*.8+2))*ease(6.2,3.2,abs(x-mid(z))):.35*ease(.60,.78,drift(x*.6,z*.6+9))})}
  // Clipped yew stands beside the foot of the face, higher than a man. Up on the edge a young spruce at each corner, a flag before it,
  // and white rails along both sides of the top.
  g.bank([[-36.5,-88.6,-.06,1.5,2.0],[-36.0,-87.4,-.06,1.6,2.05],[-35.6,-86.0,-.06,1.6,2.0],[-35.3,-84.9,-.06,1.5,1.95]],{soft:.06,loose:1.4,tint:0xdfe6b8,heart:0x45602a});g.dome(-50.4,-86.6,1.25,1.7,{gap:1.2});g.dome(-51.6,-88.9,1.0,1.35,{gap:1.2})
  for(const [x,z,H] of [[-48.0,-90.6,1.9],[-38.3,-90.0,1.6],[-48.6,-92.4,1.3]] as const)spruce(g.g,x,h(x,z)-.05,z,H)
  const W=P.white();for(const e of [-1,1]){const at=(z:number,y:number):P3=>[mid(z)+e*4.75,h(mid(z)+e*4.75,z)+y,z],n=low?3:4;for(let i=0;i<=n;i++){const z=-99.2+i*7.6/n,p=at(z,0);b.slab(W,p[0],p[1]+.55,p[2],.13,1.3,.13,'b')}for(let i=0;i<n;i++)for(const y of [.55,1.08])b.bar(W,at(-99.2+i*7.6/n,y),at(-99.2+(i+1)*7.6/n,y),.07,.13)
   const m=paint('timber',e<0?0xc4262e:0xf2f1ec),x=mid(-88.7)+e*3.9,y=h(x,-88.7);b.pipe(W,[[x,y-.1,-88.7],[x+.03*e,y+1.95,-88.66]],.02,6);b.leaf(m,[x+.04,y+1.66,-88.66],[x+.34,y+1.72,-88.6],[x+.34,y+1.74,-88.6],[x+.04,y+1.94,-88.66])}
  // A white rail two strides beyond its foot.
  const f=new Face(b,-43,0,-79.6,0);for(const u of [-2.3,2.3])f.box(W,u-.07,u+.07,0,1.25,-.07,.07,'b');for(const v of [.62,1.05])f.box(W,-2.3,2.3,v,v+.11,-.04,.04,'')
  things.push({x:-43.5,z:-95,r:9,h:3.3},{x:-43.5,z:-87,r:8.5,h:3.3},{x:-43,z:-79.6,r:2.9,h:1.3})}
 // The island: rocks round a small pond, heather and copper leaves, a white summer house with a flag pole beside it.
 {const P_:Corner[]=[[10.9,-67.4],[7.7,-65.6],[6,-60],[7.7,-55.6],[10.9,-51.4],[12,-46.4],[15.2,-45.6],[17.6,-48.4],[17.5,-54.6],[15.6,-60.6],[13.4,-65.6]],mid:Corner=[12.1,-56.5],inn=(p:Corner,t:number):Corner=>[mid[0]+(p[0]-mid[0])*t,mid[1]+(p[1]-mid[1])*t],pool:Corner[]=[[12.7,-57.3],[13.0,-53.8],[14.3,-51.5],[16.6,-51.2],[18.0,-53.2],[18.3,-56.2],[17.4,-59.2],[15.2,-60.6]]
  // Earth under the shrubs only. On the other side the lawn runs down to the water and hangs over its edge (0068), with sedge and reeds in it
  // and a few brown rocks that nobody has laid in a row.
  pavement(k,[[10.9,-67.1],[8.0,-65.4],[6.3,-60],[8.0,-55.8],[10.9,-51.8],[11.8,-49.4],[12.3,-52.4],[11.9,-55.6],[12.0,-58.6],[13.4,-61.6],[14.6,-62.6],[13.2,-65.4]],'render',0x4e3f2c,.03)
  {const shore=rounded(pool,15) as Corner[],out=(p:Corner,d:number):Corner=>{const v=hypot(p[0]-15.4,p[1]+55.9);return [p[0]+(p[0]-15.4)/v*d,p[1]+(p[1]+55.9)/v*d]};pavement(k,shore.map((p,i)=>out(p,.22+.10*sin(i*2.7))),'render',0x2e281d,.024);wet.lay(shore,{bed:'earth',depth:.62,slope:1.1,wind:.34,near:9,y:.045})
   const L=lineOf([...shore,shore[0]!],true),edge:Tuft[]=[],sedge:Tuft[]=[],reed:Tuft[]=[];for(let i=0,n=low?90:420;i<n;i++){const p=L.at(i*L.length/n,0),q=out([p[0],p[2]],.04+.20*r()),a=atan2(p[2]+55.9,p[0]-15.4);edge.push({x:q[0],z:q[1],s:.8+.7*r(),yaw:-a+PI});const w=lot([floor(i/n*13),3,0],6);if(w<.40&&r()<.62){const e=out([p[0],p[2]],.35*r()-.10);sedge.push({x:e[0],z:e[1],s:.7+.5*r()})}if(w>.72&&r()<.85){const e=out([p[0],p[2]],.10-.75*r());reed.push({x:e[0],z:e[1],s:.75+.4*r(),y:-.05})}}
   blades(s.root,'Grass at the pond','verge',edge,r,low);blades(s.root,'Sedge at the pond','sedge',sedge,r,low);blades(s.root,'Reeds in the pond','reed',reed,r,low)}
  crafted(s,'Rocks of the island',179,q=>{for(const [i,[x,z,R,H]] of ([[12.1,-51.3,.62,.62],[12.9,-50.6,.40,.38],[11.6,-53.0,.48,.40],[17.9,-50.8,.58,.50],[18.8,-52.2,.36,.30],[19.0,-58.6,.42,.28],[18.6,-60.3,.66,.55],[16.0,-62.0,.72,.62],[14.9,-61.8,.44,.42],[13.0,-60.2,.55,.50],[11.7,-57.4,.40,.36],[7.0,-62.8,.50,.40],[8.6,-55.2,.46,.36],[10.2,-66.6,.40,.34],[6.6,-58.2,.34,.28],[12.3,-65.0,.52,.42]] as const).entries())if(!low||i%2===0)rock(q,x,z,R,H,i*3.7+2,[0x8f826b,0x7d7362,0x9a8a70,0x857b6b][i%4])})
  // White boards round the far side of it, on two feet each, none quite in line with the next.
  {const name=print.face('island',384,130,words('HICKSTEAD','#f1f2ee','#27405f','600',.60));for(const [i,[x,z]] of ([[14.9,-68.6],[12.1,-70.0],[9.1,-70.0],[6.4,-68.5],[4.6,-66.0],[3.9,-63.0],[4.0,-60.0]] as const).entries()){if(low&&i%2)continue;const f=new Face(b,x,0,z,atan2(x-12.1,z+57.6)+.05*sin(i*4));f.box(P.white(),-1.12,1.12,.10,.86,-.03,.03,'');for(const u of [-.8,.8])f.box(P.zinc(),u-.02,u+.02,0,.5,-.22,.02,'b');print.quad(f.at(-1.08,.13,.036),f.at(1.08,.13,.036),f.at(1.08,.83,.036),f.at(-1.08,.83,.036),name)}}
  for(let i=0;i<(low?14:34);i++){const a=i*2.4,q=.30+.56*((i*.618)%1),x=mid[0]+(q*7.2)*cos(a)*.62-(sin(a)*1.5),z=mid[1]+(q*10.2)*sin(a);if(x>12.8&&z>-61.4&&z<-49.6||hypot(x-14.2,z+48.6)<2.7)continue;g.dome(x,z,.62+.55*lot([i,1,0],8),.7+.9*lot([i,2,0],8),{tint:[0xffffff,0x8a4a5a,0xffffff,0xc9d08a,0x9a6a86][i%5],gap:1.4})}
  // Berberis as dark as wine towards the stand, golden conifers clipped to loaves on the side of the pond, one of them taller than a man.
  for(const [x,z,R,H,t] of [[8.6,-66.6,1.15,1.25,0xd05068],[10.4,-67.6,1.3,1.5,0xb84a60],[12.4,-66.9,1.2,1.35,0xc8566c],[7.2,-64.2,1.0,1.15,0xb84a60],[6.4,-57.6,.95,1.9,0xf6d86a],[7.2,-54.6,1.1,1.5,0xe9d872],[8.4,-52.2,.9,1.2,0xffe67a],[14.2,-65.6,1.0,1.7,0xe4dc8a]] as const){const wine=t<0xe00000;for(let i=0;i<(low?2:4);i++){const a=i*2.4+x,q=i?.46*R:0;g.shrub(x+q*cos(a),0,z+q*sin(a),R*(i?.62:.84),H*(i?.72+.12*(i%2):1),wine?'rhodo':i%2?'olive':'rhodo',{tint:wine?[0xcc4af0,0xb442dc,0xd85ae0,0xbe4cc8][i%4]:t})}}
  for(const [x,z,R,H] of [[6.0,-60.6,.62,2.3],[9.2,-50.2,.7,2.6]] as const)g.cone(x,z,R,H,{tint:0xf0d862,lit:2.2})
  for(const [x0,z0,x1,z1,t] of [[7.4,-61.6,9.2,-58.4,[0x9a6fa4,0xb48abb]],[8.8,-65.4,11.6,-63.8,[0xb0506a,0xd98aa2]],[10.2,-50.4,11.6,-47.6,[0xe6dfc6,0xcdb24a]],[13.0,-63.4,14.4,-61.8,[0x8f4a5c,0xc06a7a]]] as const)g.bed([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],{leaf:'geranium',flower:['petunias','geraniums'],tints:t,h:.55,s:.34,gap:.32})
  // The summer house: six posts, a low rail, a roof with a ball on top. Judges sit in it.
  {const x=14.2,z=-48.6,n=6,R=1.95,W=P.white(),p=(i:number,q:number,y:number):P3=>[x+q*cos(i*PI/3+.3),y,z+q*sin(i*PI/3+.3)];b.turn(paint('timber',0xb9b2a2),x,z,[[R+.2,0],[R+.2,.3],[0,.3]],n*2);for(let i=0;i<n;i++){b.bar(W,p(i,R,.3),p(i,R,2.75),.11,.11,false);if(i!==1){b.bar(W,p(i,R,1.18),p(i+1,R,1.18),.06,.10,false);b.leaf(paint('timber',0xe9e8e1),p(i,R-.02,.3),p(i+1,R-.02,.3),p(i+1,R-.02,1.12),p(i,R-.02,1.12),[0,1,0])};b.bar(W,p(i,R,2.7),p(i+1,R,2.7),.12,.2,false);b.leaf(paint('canvas',0xf1f1ec),p(i,R+.35,2.68),p(i+1,R+.35,2.68),p(i+1,.12,4.15),p(i,.12,4.15))}b.turn(W,x,z,[[.12,4.1],[.17,4.3],[0,4.5]],8);for(const a of [0,2,4])k.person(x+.9*cos(a),.3,z+.9*sin(a),true,a)}
  flying(k,'GBR',11.9,0,-48.4,7.8,[.82,-.57],1.7);things.push({x:12,z:-61,r:6.6,h:2},{x:17,z:-55,r:6.6,h:2.4},{x:18,z:-48.6,r:5.6,h:4.4})}
 const block=(x0:number,z0:number,x1:number,z1:number,w:number,h:number,tint=0xf0de88,lit=2.1)=>{const dx=x1-x0,dz=z1-z0,L=hypot(dx,dz)||1,e=w*.08/L,at=(t:number,q:number,p:number)=>[x0+dx*t,z0+dz*t,-.05,w*q,h*p] as const;g.bank([at(-e,1,.99),at(.28,1.03,1.02),at(.66,.98,.99),at(1+e,1.02,1.01)],{tint,lit,soft:.045,loose:1.3,lift:.4,heart:0x6b7a2e})}
 // Two hedges with a lawn between them, a yellow privet at each corner.
 for(const x of [-35.4,-27.6]){block(x,-39,x,-25,.95,1.05);for(const z of [-40,-24])g.dome(x,z,.95,1.45,{tint:0xf2e27a,lit:1.5,gap:1.2})}for(const x of [-35.4,-27.6])for(const e of [-1,1]){const f=new Face(b,x,0,-32,PI/2);f.box(P.white(),e*7.2-.05,e*7.2+.05,0,1.9,-.05,.05,'b')}things.push({x:-31.5,z:-37,r:6,h:1.5},{x:-31.5,z:-31.5,r:5.6,h:1.2},{x:-31.5,z:-27,r:6,h:1.5})
 // The water: fourteen feet of blue between two rocks, a white lath before it, box at both ends.
 {const x0=34.6,x1=47.6,z0=-1.7,z1=2.6;pavement(k,[[x0-.3,z0-.3],[x1+.3,z0-.3],[x1+.3,z1+.3],[x0-.3,z1+.3]],'render',0x8f9a9c,.02);wet.lay([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],{bed:'blue',tone:trays.hickstead,depth:.18,slope:.2,near:9});b.slab(P.white(),(x0+x1)/2,.06,z0-.18,x1-x0,.12,.3,'b');for(const [x,z,R,H] of [[32.6,-.4,1.2,1.25],[33,2,1.0,1.0],[49.4,-.2,1.25,1.3],[49.2,2.2,.95,1.0]] as const){g.dome(x,z,R,H,{tint:x<40?0xe9dd86:0xffffff,gap:1.2});b.hue=[.8,.8,.76];b.turn(paint('stone',0x7f786c),x+(x<40?1.2:-1.2),z-.7,[[.5,0],[.52,.3],[.3,.6],[0,.7]],7);b.hue=undefined}things.push({x:34,z:.5,r:3,h:1.3},{x:41,z:.5,r:3.2,h:.3},{x:48,z:.5,r:3,h:1.3})}
 // Before the open stand the birches with the two ditches: posts of clipped yew, white rails and blue water between.
 for(const [x,z,t] of [[13.4,-93.6,.35],[20.6,-88.4,.2]] as const){const f=new Face(b,x,0,z,t);for(const u of [-3.1,3.1]){const p=f.at(u,0,0),q=f.at(u,0,-2.6);block(p[0],p[2],q[0],q[2],1.35,1.75)}f.box(paint('render',0x74b4da),-2.3,2.3,.0,.05,-2.4,-.2,'b');for(const v of [.55,.95,1.3])f.box(P.white(),-2.5,2.5,v,v+.1,.05,.12,'');f.box(P.white(),-2.5,2.5,.02,.14,-2.6,-2.42,'b')}
 // On the other side of the open stand a clipped loaf of yellow yew, a low hedge that bends round towards the seats, and a ditch of blue water.
 if(near(-26.5,-94)>4.4){block(-25.6,-93.9,-25.6,-91.6,1.75,1.85,0xf6e484,1.9);g.bank([[-24.4,-95.4,-.04,1.1,1.05],[-23.7,-96.8,-.04,1.15,1.1],[-23.3,-98.4,-.04,1.15,1.12],[-23.2,-100.2,-.04,1.1,1.05]],{tint:0xf0e694,lit:1.6,soft:.1});pavement(k,[[-31.0,-94.2],[-26.6,-94.2],[-26.6,-90.2],[-31.0,-90.2]],'render',0x74b4da,.03);wet.lay([[-30.8,-94],[-26.8,-94],[-26.8,-90.4],[-30.8,-90.4]],{bed:'blue',tone:trays.hickstead,depth:.15,slope:.2,near:8});things.push({x:-27,z:-92.6,r:4.4,h:1.9},{x:-23.6,z:-98,r:2.6,h:1.2})}
 block(-51.6,-63.8,-44,-63.8,1.0,1.15,0xe9dd86);for(const x of [-52.4,-43.2])g.dome(x,-63.8,1.0,1.6,{tint:0xf2e27a,lit:1.5,gap:1.2});things.push({x:-47.8,z:-63.8,r:5.2,h:1.6})
 // A fallen trunk with young firs on either side, a hedge under the trees near the gate.
 {crafted(s,'Fallen trunk',173,q=>{
   // Thick where the roots were, thinner towards the crown, and not round anywhere: bark that has come off in plates over grey wood.
   const bark=M('bark',0x5f5b4f,{wear:.35,size:2.1,rough:.95}),wood=M('oak',0x8f8272,{wear:.9,size:.7}),way:[number,number,number][]=[[-16.6,.41,22.9],[-14.6,.42,21.3],[-12.4,.40,19.6],[-10.3,.32,18.1],[-8.3,.265,16.5]]
   const at=(t:number):[number,number,number]=>{const u=Math.min(3.999,t*4),i=Math.floor(u),f=u-i;const g=(k:number)=>way[i][k]*(1-f)+way[i+1][k]*f;return [g(0),g(1),g(2)]},nx=.62,nz=.784
   const face=(a:number,t:number):[number,number,number]=>{const p=at(t),c=Math.cos(a),e=Math.sin(a),flare=Math.max(0,1-t/.13)**2,R=(.42-.14*t)*(1+.13*(noise(c*1.4+5,e*1.4,t*5)-.5)+.09*(noise(c*4,e*4+3,t*17)-.5))+flare*(.05+.045*Math.sin(a*3+1)+.025*Math.sin(a*5+.4));return [p[0]+nx*R*c,Math.max(-.03,p[1]+R*e*(1-.10*(e<0?1:0))),p[2]+nz*R*c]}
   q.skin(bark,low?9:32,low?8:44,(u,v)=>face(-2*Math.PI*u,v),{t:.02,back:false,scale:[2.4,10]})
   // Both ends are the cut of a saw: all but flat, the rings of its years, two checks that have opened from the heart. The butt lay longer in the wet and is darker.
   for(const [t,d] of [[0,-1],[1,1]] as const)q.skin(wood,low?9:32,low?3:22,(u,v)=>{const a=2*Math.PI*u*(t?1:-1),p=at(t),e=face(a,t),r=.01+1.05*v,c=Math.cos(a),k=Math.sin(a),o=d*(.010*(noise(c*v*3+4,k*v*3,2+t)-.5)+.004*(1-v)-(t?0:.012));return [p[0]+(e[0]-p[0])*r+o*nz,p[1]+(e[1]-p[1])*r,p[2]+(e[2]-p[2])*r-o*nx]},{t:.01,back:false,shade:(u,v)=>{const w=v+.03*noise(2*Math.cos(2*Math.PI*u)+3,2*Math.sin(2*Math.PI*u),1),crack=Math.min(...[.13,.58].map((a,i)=>{const f=Math.abs(((u-a+1.5)%1)-.5);return f*v*2.6/(.035*(1-v*(i?1.25:1.02))+1e-3)}));return (t?1:1.9)*((t?.80:.74)+.14*Math.sin(w*(t?64:92))+.08*Math.sin(w*23+1)+(t?0:.22*(noise(u*9,v*3,5)-.5)))*(v>.94?.62:1)*(crack>0&&crack<1?.35:1)}})
   for(const [p,r0,r1] of [[[[-11.7,.66,19.1],[-11.45,.98,18.8],[-11.05,1.14,18.35]],.115,.06],[[[-13.9,.62,20.9],[-14.1,.86,21.2],[-14.05,1.0,21.45]],.09,.07],[[[-9.6,.5,17.4],[-9.9,.62,16.95],[-10.5,.60,16.5]],.08,.03]] as [[number,number,number][],number,number][])limb(q,bark,p,r0,r1,low?5:9)
  });things.push({x:-10,z:17.8,r:2.6,h:1.6},{x:-14.6,z:21.6,r:2.8,h:1.6});block(-22.2,37.6,-18.6,34.6,1.0,1.2);things.push({x:-20.4,z:36.1,r:2.8,h:1.3})}
 for(const [x,z,q] of [[-31,29,3.9],[10.6,-99.2,2.2],[17,-99,5.4],[19,-91,5.6],[23.5,-85.5,2]] as const)things.push({x,z,r:q,h:12})
 // The screen on its trailer, among the cars, and a second clock on the grass.
 {const f=new Face(b,-52.4,0,-13.6,PI/2-.12);screens.push({x:f.at(0,0,.2)[0],y:5.2,z:f.at(0,0,.2)[2],yaw:f.yaw,w:7.2,h:4.05});f.box(P.dark(),-3.75,3.75,3.05,7.35,-.45,.12,'');for(const u of [-3,3])f.box(P.zinc(),u-.12,u+.12,0,7.2,-.7,-.45,'tb');f.box(paint('steel',0xd9dbd8),-4.2,4.2,.45,1.0,-2.2,.1,'');for(const u of [-2.6,2.6])f.turned(u,.36,.0,0).box(P.dark(),-.36,.36,0,.7,-.2,.14,'');const n=print.face('screenboard',512,90,words('HICKSTEAD','#eef0ea','#27405f','600',.66));f.box(P.white(),-3.7,3.7,1.5,2.7,0,.06,'k');print.quad(f.at(-3.65,1.55,.08),f.at(3.65,1.55,.08),f.at(3.65,2.65,.08),f.at(-3.65,2.65,.08),n)}
 g.end(s.root);end('Field',true);return things
}
function* build(s:Stage):Generator<undefined,Built,undefined>{
 const screens:NonNullable<Built['screens']>=[],line=lineOf(floorAt(s.site).outline!,true)
 {const {end}=begin(spot(s,0,0,0),()=>1,1);end()}
 edge(s,line);yield
 bent(s);yield
 corner(s);yield
 open_(s);yield
 judges(s);gate(s);yield
 houses(s,line);yield
 village(s);yield
 const wet=waters(s),things=field_(s,screens,wet);yield
 things.push(...atWork(s,things));yield
 const go=ways(s,'hickstead');return {screens,things,step:q=>{wet.step?.(q);go(q)}}
}
type Land=NonNullable<Setting['land']>
const tree=(x:number,z:number,h:number,i:number,w=.68,name?:string):Plant=>({kind:'olive',x,y:0,z,w:h*(w+.08*sin(i*2.7)),h,yaw:i*2.4,tint:.84+.18*abs(sin(i*4.1)),name:name??['oak1+','maple2+','oak2+','maple1+','oak0+'][(i*7)%5]})
// No two trees of the Weald have the same green: oak, ash, field maple, willow, thorn.
const shades:readonly (readonly [number,number,number])[]=[[1.24,1.18,.90],[.84,.88,.76],[1.78,1.62,.86],[1.02,1.04,.96],[1.46,1.34,1.0],[.92,.96,.70],[1.30,1.34,1.08]]
const trees:Plant[]=[
 // In the ring: three maples at the corner by the gate, the weeping birches before the open stand, a thorn by the bank.
 ...[tree(-33.6,30.4,10.2,1,.96,'birch9+'),tree(-28.0,28.0,9.0,2,1.0,'birch8+'),tree(-30.6,34.2,8.8,3,.9,'birch9+')].map((t,i)=>({...t,y:-.13*t.h,dye:[1.34,1.22,.86-.06*i] as [number,number,number]})),
 ...[tree(16.6,-101.0,14.2,4,.52,'birch8+'),tree(21.6,-96.4,12.6,5,.48,'birch8+'),tree(10.4,-99.2,13.0,6,.58,'birch8+'),tree(23.4,-91,9.2,7,.44,'birch8+'),tree(17.2,-90.4,8.6,8,.42,'birch8+')].map(t=>({...t,tint:.62*t.tint!})),tree(-49.6,-81.6,8.6,9,.60,'birch8+'),
 // Behind the houses and the terrace.
 ...[[93,-56,16],[101,-44,15],[106,-60,17],[82,-29,11],[92,-15,14],[105,-12,12],[88,-86,13],[108,16,17],[103,-30,14],[97,-72,15],[112,-46,16],[116,0,17],[100,34,13],[112,40,16],[90,54,14],[96,66,15],[86,80,13],[104,84,16],[122,-26,18],[124,24,18]].map(([x,z,h],i)=>tree(x,z,h,i+20)),
 // Two copper beeches between the gate and the bent stand.
 ...([[17.4,72.4,8.8,.8],[21.8,77.6,9.6,.76],[85,45,10.4,.9],[88,33,12.6,.86],[93,26,13.4,.9]] as const).map(([x,z,h,w],i)=>({...tree(x,z,h,i+40,w,'maple2+'),tint:.44-.03*(i%2),dye:[.72,.29,1.6] as [number,number,number]})),
 // Tall thin poplars in threes and fours behind the bent stand and past the gate.
 ...[[30,116,24],[34.5,117,25],[39,115.6,23],[43,118,24],[58,112,22],[62,113,24],[2,128,26],[7,129,24],[-6,126,25],[74,110,21],[86,103,20.5],[93.5,101,19.2],[99.6,102,21],[107,98,20.2],[113.6,99,18.8],[124,94,20.4],[-58,121,20],[-52,123,21.4],[-46.4,120,20.6]].map(([x,z,h],i)=>({...tree(x,z,h*.90,i+50,.40,i%3?'abele1':'abele0'),y:-.07*h,tint:1.12+.12*(i%3),dye:[1.12,1.04,.98] as [number,number,number]})),
 // The wood past the road, and the oaks behind the gate.
 ...Array.from({length:62},(_,i)=>tree(-98-3.4*abs(sin(i*1.9))-(i%2)*5.6,182-i*5.2+1.6*sin(i*2.6),26+4.6*abs(sin(i*2.3)),i+70,.50,['maple1+','abele1','oak2+','maple2+','abele2'][i%5]!)).map((t,i)=>({...t,tint:t.tint!*(.62+.12*(i%3))})),
 // Its edge: young ash and thorn that close it down to the grass.
 ...Array.from({length:55},(_,i)=>tree(-93.6-1.6*abs(sin(i*2.7)),178-i*5.6+1.4*sin(i*1.7),8.5+4.5*abs(sin(i*1.3)),i+400,1.0,['maple2+','oak1+','maple1+'][i%3]!)).map((t,i)=>({...t,tint:t.tint!*(.58+.14*(i%2)),y:-.10*t.h})),
 // Behind it and over the fields towards the downs more of the same, belt after belt.
 ...Array.from({length:16},(_,i)=>tree(-122-10*abs(sin(i*2.3)),104-i*15+4*sin(i*1.7),22+6*abs(sin(i*1.9)),i+240,.7)).map(t=>({...t,tint:t.tint!*.66})),
 ...Array.from({length:22},(_,i)=>tree(-104+i*11.4+4*sin(i*1.9),150+14*abs(sin(i*2.6)),7.4+2.6*abs(sin(i*1.3)),i+260,1.0)).map((t,i)=>({...t,tint:t.tint!*.86,dye:shades[(i*3+1)%7]!})),
 ...Array.from({length:20},(_,i)=>tree(-150+i*17+6*sin(i*2.2),215+22*abs(sin(i*1.4)),8.4+2.4*abs(sin(i*2.9)),i+290,1.1)).map((t,i)=>({...t,dye:shades[(i*2)%7]!})),
 // The Weald goes on behind it, a field and a hedge with old oaks in it, a field and a hedge, to the blue line.
 ...[[300,24,9.6],[385,26,10.4],[500,28,11.2],[660,30,12.4],[880,30,13.4]].flatMap(([z,n,h],q)=>Array.from({length:n},(_,i)=>{const w=(z+124)*2.1/n;return tree(-.62*(z+124)+i*w+w*.8*sin(i*2.3+q),z+.05*z*sin(i*.37+q*2),h*(.62+.42*abs(sin(i*1.9+q))),i+500+q*40,1.25)}).filter((_,i)=>(i*7+q*3)%9>1).map((t,i)=>({...t,y:-.12*t.h,dye:shades[(i+q)%7]!}))),
 // Two old poplars over the bent stand, as they stand over it on every picture from the open one.
 {...tree(25.4,99,25.0,320,.46,'abele2'),y:-2.6,tint:.66},{...tree(17.6,103,26.5,321,.44,'abele1'),y:-2.4,tint:.60},
 // The slim tree that grows out of the rocks of the island and leans to the pond.
 {...tree(17.4,-61.6,9.6,322,.46,'birch8+'),tint:.66},...Array.from({length:14},(_,i)=>tree(-86+i*8.6+3*sin(i*2.1),104+7*abs(sin(i*1.4)),i>10?14+3*abs(sin(i*2.9)):9.6+3.6*abs(sin(i*2.9)),i+100,1.1,['oak1+','maple1+','birch9+','oak2+','maple2+','birch8+'][i%6]!)).map((t,i)=>({...t,y:-.13*t.h,dye:shades[i%7]!})),
 // Close behind the two stands of the far end.
 ...[[76,-112,15],[83,-104,13],[92,-98,16],[70,-122,14],[79,-121,17],[60,-128,15],[50,-131,13],[100,-108,15],[94,-116,18],[38,-150,15],[29,-153,13],[21,-150,16],[12,-154,14],[3,-151,15],[-7,-153,17],[-16,-150,13],[-26,-152,16],[-36,-149,14],[-47,-146,16],[-57,-141,14],[-66,-134,17],[-75,-126,15],[-82,-115,17]].map(([x,z,h],i)=>tree(x,z,h,i+140,.78)),
 // Beyond the open stand: a hedgerow with oaks in it, then fields.
 ...Array.from({length:17},(_,i)=>tree(-74+i*9.8+3*sin(i*2.7),-158-6*abs(sin(i*1.6)),12+7*abs(sin(i*2.2)),i+120,.74))]
// The houses built here leave the map; what is left round about are farm buildings of brick and boards.
const land:Partial<Land>={plants:trees,mark:()=>undefined,keep:(x:number,z:number)=>!(x>-92&&x<112&&z>-146&&z<106),town:(b:Building)=>{const t=abs(round(b.p[0]*7+b.p[1]*3))%10;return {...b,c:t<5?'#8a5f4c':t<8?'#cfc8b6':'#6b5a48',rc:t<6?'#6e4a3a':'#5a5d5c'}}}
export const hickstead={fair:null,whole:build,land}
