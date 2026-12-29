// Hamburg, the Derby Park at Klein Flottbek in May: measured from an aerial photograph and from some three hundred
// others. A meadow of ninety-six by a hundred and forty-three metres among old oaks and maples. On the left the long
// stand of concrete with blue seats under a roof in three steps, at the far end the white tent of two storeys, on the
// right the Derby wall and a slope of grass for the public, and behind the start the white gatehouse: two wings and an
// arch between them through which every horse comes in.
import * as T from 'three'
import type {Corner} from '../../../content/small'
import {floorAt} from '../../../content/small'
import {drawn} from '../../flags'
import type {Building} from '../../estate'
import type {Plant} from '../../groves'
import type {P3} from '../body'
import {courses,dial,Face,gable} from '../joinery'
import {downpipe,lot} from '../lived'
import type {Setting} from '../places'
import {bank,fence,flight,P,speakers,words} from '../parts'
import type {Sponsor} from '../sponsors'
import {bareAt,drift,ease,lines,mound,turfed} from '../sward'
import {paint,type Open} from '../surfaces'
import {atWork} from './at-work'
import {chair,flying,glow,parasol,rooms,table} from './bits'
import {lineOf,nearest,type Line} from './bowl'
import {hoarding,laid,paling,pavement} from './edge'
import {garden} from './hedge'
import {pavilion,peaks,railing} from './pavilion'
import {shells} from './seats'
import {deep as rise,spot,track} from './spot'
import {trays,waters} from './water'
import type {Built,Stage} from './stage'
import {works,type At,type Works} from './works'
import {vehicles,type Car} from './vehicles'
import {group} from '../../mesh'
const {sin,cos,PI,min,max,round,abs,hypot,atan2,floor}=Math
const S=(name:string,paper:string,ink:string,face:0|1|2|3=0,line?:string):Sponsor=>({name,paper,ink,face,...(line?{line}:{})})
// Who has taken the boards of the week. Invented, all but the name of the place.
const plain=S('DERBY-PARK','#f1efe8','#22262a',2,'KLEIN FLOTTBEK'),own=S('DERBY-PARK','#4b4744','#ece6da',2,'KLEIN FLOTTBEK'),roast=S('Hansen Kaffee','#8fc6df','#14181c',1),tack=S('reitwerk.de','#24282b','#f1f1ec',2),bank_=S('Alster Privatbank','#1c4f8a','#ffffff',1),paving=S('elbstein','#eef1f2','#4a9fc4',0),shoes=S('Büsing & Sohn','#eef0ee','#b3232b',1),wagon=S('Kolbe Pferdetransporter','#f2f2ee','#23303c',2),light=S('Lüders Licht','#17324f','#dfe9ef',0),feed=S('Marsch Mühle','#f0eee4','#3d6b3a',1)
const blue=0x2e62ad,brown=0x2f3439,white=0xefefea,grey=0x9a9890,rust=0x7c3a2c
const red=[0xc8222c,0xc8222c,0xe8e4dc,0xd4485a].map(c=>new T.Color(c))
const teams=['GER','NED','BEL','SWE','FRA','GBR','IRL','SUI','USA','DEN'].filter(drawn)
// ---- on the left: seven rows in the open, thirteen under the roof, and behind them the rooms with the long windows ----
// The stand is not quite parallel to the rail. u runs from the gate to the far end, z towards the ring.
type Part={u0:number,u1:number,rows:number,blocks:number,front:number,back:number,h:number}
const parts:readonly Part[]=[{u0:-57,u1:-35,rows:10,blocks:2,front:-.5,back:-20.6,h:12.7},{u0:-35,u1:35,rows:13,blocks:6,front:-1.6,back:-24.8,h:14.5},{u0:35,u1:56,rows:8,blocks:2,front:-4.6,back:-17.4,h:11.7}]
const fall=.112,Hr=(p:Part,z:number)=>p.h+(z-p.front)*fall
function stand(s:Stage){
 const open:Open=(x,y,z,_a,b)=>{const p=parts.find(q=>x>=q.u0-.5&&x<=q.u1+.5);if(!p||z>p.front+1.4||y>Hr(p,z))return 1;const t=1-ease(p.front-1,p.front-13,z);return max(.10,(b<-.3?.30:.24)+.70*t)}
 const {k,end,root}=rise(s,spot(s,-60.3,-17,PI/2+.067),open,211,.66),{b,low,r,print}=k
 const concrete=paint('concrete',grey),render=paint('render',0xe9e8e1),under=[paint('sheet',0x8f8676),paint('sheet',0x998f7e)],skin=paint('sheet',0xb2b1ab),rib=paint('timber',0x7f7768),post=paint('steel',0x7d7b77),pane=paint('glass',0x3b474c)
 const y0=1.35,up0=.36,back0=.80,n0=7,seat=(x:number,j:number)=>{const t=lot([round(x*2),j,6],5);return t<.03?0x3f7ac4:t<.05?0x1f4a86:blue},walk=y0+(n0-1)*up0+.05
 for(const [i,p] of parts.entries()){
  bank(k,{x0:p.u0,x1:p.u1,y:y0,z:-.6,rows:n0,up:up0,back:back0,blocks:p.blocks+(i===1?1:0),pitch:.5,aisle:1.3,full:.86,seat,wall:render,step:paint('precast',0xa8a59b)})
  // The gangway half way up, and the parapet of white panels over it.
  b.slab(concrete,(p.u0+p.u1)/2,walk-.12,-6.5,p.u1-p.u0,.24,1.5,'b')
  const y1=4.35,z1=-7.5,up=.44,back=.80,top=y1+(p.rows-1)*up,zb=z1-(p.rows-.5)*back
  bank(k,{x0:p.u0,x1:p.u1,y:y1,z:z1,rows:p.rows,up,back,blocks:p.blocks,pitch:.5,aisle:1.3,full:i===1?.90:.68,foot:walk,seat,wall:render,step:paint('precast',0x9f9c93)})
  // Behind the last row a walk, then the white wall with a long window and doors, then the back of the house.
  const zw=zb-2.1,W=p.u1-p.u0,mid=(p.u0+p.u1)/2;b.slab(concrete,mid,top-.1,zb-1.05,W,.2,2.1,'b');b.quad(render,[p.u0,top,zw],[p.u1,top,zw],[p.u1,Hr(p,zw)-.1,zw],[p.u0,Hr(p,zw)-.1,zw])
  const f=new Face(b,0,0,zw);for(let u=p.u0+1.6;u+4<p.u1;u+=5.8){const t=lot([u,i,1],3);if(abs(u+2)<8&&i===1)continue;if(t<.62){f.sheet(pane,u,top+.95,u+3.9,top+2.05,.02);for(let q=0;q<4;q++)f.box(paint('timber',white),u+q*1.3-.04,u+q*1.3+.04,top+.95,top+2.05,0,.05,'ktb');for(const v of [top+.9,top+2.05])f.box(paint('timber',white),u-.05,u+3.95,v,v+.07,0,.06,'k')}else f.box(paint('timber',0x54606a),u+1,u+2.05,top,top+2.1,0,.05,'kb')}
  for(let q=0;q<(low?W*.2:W*.62);q++)k.person(p.u0+1+(W-2)*r(),top,zb-.3-1.3*r(),false,(r()-.5)*.9)
  b.quad(paint('concrete',0x8d8a81),[p.u1,0,p.back+1.2],[p.u0,0,p.back+1.2],[p.u0,Hr(p,p.back+1.2)-.1,p.back+1.2],[p.u1,Hr(p,p.back+1.2)-.1,p.back+1.2],[0,1,0]);for(let u=p.u0+2.4;u<p.u1-1.4;u+=4.4){const g=new Face(b,u,0,p.back+1.2,PI);g.sheet(pane,-.9,5.1,.9,6.3,.03);g.sheet(pane,-.9,1.6,.9,2.6,.03)}
  // The two ends: concrete under the slope of the seats, a tube over it, white panels from there to the roof at the back.
  for(const e of [p.u0,p.u1]){const x=e+(e===p.u0?-.03:.03),out=e===p.u0?-1:1;if(i===1||(out<0?i===0:i===2)){b.leaf(concrete,[x,0,-.2],[x,0,-6],[x,walk+.3,-6],[x,y0+.2,-.2],[0,1,0]);b.leaf(concrete,[x,0,-6],[x,0,zb],[x,top+.5,zb],[x,y1+.3,-7],[0,1,0]);b.leaf(render,[x,0,zb],[x,0,p.back+1.2],[x,Hr(p,p.back+1.2)-.1,p.back+1.2],[x,Hr(p,zb)-.1,zb],[0,1,0]);fence(b,[x,y1+.5,-7.2],[x,top+.5,zb],.75,'tube',low)}}
  // The roof: beams that come out far over the rows, thinner towards the tip, purlins on them and grey sheet.
  const bays=i===1?10:3,a=p.u0-(i===0?.8:.05),c=p.u1+(i===2?.8:.05);for(let q=0;q<=bays;q++){const u=p.u0+.15+(W-.3)*q/bays,za=p.back+.4,zc=zb+3.4,A=(z:number,d:number):P3=>[u,Hr(p,z)-d,z];b.bar(rib,A(za,.45),A(zc,.62),.34,.85,false);b.bar(rib,A(zc,.60),A(p.front-3.4,.42),.34,.74,false);b.bar(rib,A(p.front-3.4,.42),A(p.front+.12,.24),.30,.56,false);const gy=y1+max(0,(-(zc)-7.5)/back)*up;b.slab(post,u,(Hr(p,zc)-1+gy)/2,zc,.26,Hr(p,zc)-1-gy,.34,'tb');b.slab(post,u,Hr(p,zw)/2+top/2-.4,zw+.16,.22,Hr(p,zw)-top-.6,.24,'tb')}
  const strips=low?6:13,m=low?1:3;for(let j=0;j<strips;j++){const za=p.front-(p.front-p.back)*j/strips,zc=p.front-(p.front-p.back)*(j+1)/strips;for(let q=0;q<m;q++){const ua=a+(c-a)*q/m,uc=a+(c-a)*(q+1)/m;b.quad(under[(j+q)%2],[uc,Hr(p,za),za],[ua,Hr(p,za),za],[ua,Hr(p,zc),zc],[uc,Hr(p,zc),zc],[0,0,1]);b.quad(skin,[ua,Hr(p,za)+.14,za],[uc,Hr(p,za)+.14,za],[uc,Hr(p,zc)+.14,zc],[ua,Hr(p,zc)+.14,zc],[0,0,1])}if(j)b.slab(paint('timber',[0x9a8f73,0x8c836c,0x938a75][j%3]),(a+c)/2,Hr(p,za)-.21,za,c-a,.40,.12,'t')}
  const edge_=paint('sheet',0x6a655c),board=paint('timber',0xaeaba0);for(let q=0;q<bays;q++){const ua=q?p.u0+.15+(W-.3)*q/bays:a,uc=q<bays-1?p.u0+.15+(W-.3)*(q+1)/bays:c;b.slab(board,(ua+uc)/2,Hr(p,p.front)-.13,p.front+.06,uc-ua-.03,.60,.08,'')}b.slab(edge_,(a+c)/2,Hr(p,p.front)+.20,p.front+.02,c-a+.1,.07,.3,'');b.slab(edge_,(a+c)/2,Hr(p,p.back),p.back-.05,c-a,.36,.08,'');for(const e of [a,c])b.bar(edge_,[e,Hr(p,p.front)+.04,p.front],[e,Hr(p,p.back)+.04,p.back],.07,.34,false)
  for(let q=0;q<bays;q++){const u=p.u0+W*(q+.5)/bays;glow(s,k,u,Hr(p,-9)-.32,-9,1.3,.12,.2);if(q%2===(i===1?1:0))speakers(b,u,Hr(p,p.front-1.2)-.35,p.front-1.2,3)}
 }
 // The cabin of the speaker hangs from the roof in the middle, with the name of the place on it in the white of the panels.
 {const p=parts[1],z=-14.2,y=Hr(p,z)-1.05,f=new Face(b,-3,y-1.45,z);f.box(paint('sheet',0x3a3d3e),-5.2,5.2,0,1.6,-2.4,0,'');f.sheet(pane,-5,.55,5,1.35,.02);for(let i=0;i<=5;i++)f.box(post,-5.05+i*2.02-.05,-5.05+i*2.02+.05,.5,1.4,0,.05,'k');const n=print.face('derbypark',1024,150,(c,w,h)=>{c.fillStyle='#f1f1ec';c.fillRect(0,0,w,h);c.fillStyle='#1d3c63';c.textAlign='center';c.textBaseline='middle';c.font=`700 ${h*.42}px "Archivo Variable",Archivo,sans-serif`;c.fillText('DERBY-PARK',w/2,h*.32);c.font=`600 ${h*.30}px "Archivo Variable",Archivo,sans-serif`;c.fillText('KLEIN FLOTTBEK',w/2,h*.72)});f.box(P.white(),-4,4,-.95,.38,.10,.18,'k');print.quad(f.at(-3.95,-.92,.20),f.at(3.95,-.92,.20),f.at(3.95,.35,.20),f.at(-3.95,.35,.20),n)}
 // Boards on the front wall and on the parapet, a stair of steel at the end by the gate.
 const L=lineOf([[-57,.06],[56,.06]],true),M=lineOf([[-57,-6.84],[56,-6.84]],true);hoarding(k,L,{from:4,to:109,d:-.05,y:.42,h:.78,each:4.7,list:[plain,feed,plain,wagon,shoes],scale:.8,key:'w',gap:.5});hoarding(k,M,{from:1,to:112,d:-.06,y:walk+.18,h:.72,each:5.3,list:[plain,shoes,plain,wagon,light],scale:.8,key:'p',gap:1.3})
 flight(b,[-59.4,0,-3],[-59.4,walk,-9.6],1.7,low);flight(b,[58.4,0,-3],[58.4,walk,-9.6],1.7,low)
 shells(root,k.seats,low);end()
}
// ---- behind the start: two wings of boards, white above and dark grey below, and the arch between them ----
function gatehouse(s:Stage){
 const {k,end}=works(s,223,[1024,512]),{b,low,print,r}=k,g=floorAt(s.site).gate,W=paint('timber',white),B=paint('timber',brown),trim=paint('timber',0xf6f5f0),sheet_=[0x5a6066,0x62686e,0x545a60].map(c=>paint('sheet',c)),bed=garden(s.site,low,31)
 for(const [xc,D] of [[-13.2,16],[1.6,16]] as const){
  const hw=4.05,f=new Face(b,xc,0,61.4,PI),v1=2.75,v2=5.5,sides=[[f,hw,D],[f.turned(hw,0,-D/2,PI/2),D/2,2*hw],[f.turned(-hw,0,-D/2,-PI/2),D/2,2*hw],[f.turned(0,0,-D,PI),hw,D]] as const
  for(const [i,[q,l]] of sides.entries()){
   q.boards(B,-l,l,0,v1,0,low?.55:.2);q.boards(W,-l,l,v1+.08,v2,.02,low?.5:.17);q.box(trim,-l-.04,l+.04,v1-.02,v1+.12,0,.09,'k');for(const e of [-1,1])q.box(trim,e*l-.08,e*l+.08,v1,v2,.01,.07,'ktb')
   // Above, windows of three lights side by side; boxes of geraniums under them. Below, small ones of two.
   const n=i===0||i===3?1:3;for(let j=0;j<n;j++){const u=n===1?0:-l+(j+.5)*2*l/n,w=n===1?5.4:3.6;q.window(k,u,3.75,w,1.12,{frame:trim,bars:[3,1],out:.05,wide:.08});q.box(paint('timber',0x6a4a35),u-w/2,u+w/2,3.2,3.44,.06,.36,'k');for(let z=0,m=low?5:round(w/.42);z<m;z++){const p=q.at(u-w/2+.2+(w-.4)*z/(m-1),0,.22),t=lot([z,j,i+xc],4);bed.l.tuft('geranium',p[0],3.42,p[2],.42,.30,2,{ao:.9});bed.l.dome('geraniums',[p[0],3.62+.06*t,p[2]],[.2,.13,.2],low?3:5,.13,{from:.05,bloom:true,tints:[red[floor(t*4)]],shade:.6})}}
   for(let j=0;j<n;j++){const u=n===1?0:-l+(j+.5)*2*l/n;for(const e of n===1?[-1.9,1.9]:[0])q.window(k,u+e,1.0,1.3,1.1,{frame:trim,bars:[2,2],out:.05})}
   if(i===1||i===2)downpipe(q,-l+.5,.1,v2-.1,.05,P.zinc())
  }
  // A low roof of grey sheet with its ridge towards the ring.
  const R=1.15,e=.45,tip=f.at(0,v2+R,.5),far=f.at(0,v2+R,-D-.5);for(const q of [-1,1]){const A=f.at(q*(hw+e),v2-.06,q<0?-D-.5:.5),C=f.at(q*(hw+e),v2-.06,q<0?.5:-D-.5);courses(b,sheet_,A,C,q<0?tip:far,q<0?far:tip,low?3:1.1,trim);b.bar(trim,f.at(q*(hw+e),v2-.1,.5),f.at(0,v2+R-.04,.5),.07,.24,false);for(const o of [0,-D]){const P_=[f.at(-hw,v2,o),f.at(hw,v2,o),f.at(0,v2+R-.1,o)] as [P3,P3,P3];b.tri(W,...P_);b.tri(W,P_[1],P_[0],P_[2])}}
  // White rails and box before the wing, where the paddock boys sit.
  const x0=xc-hw+.2,x1=xc+hw-.2;bed.hedge([x0,60.95],[x1,60.95],.55,.8,{piece:low?4:2});for(let i=0;i<(low?2:6);i++)k.person(x0+(x1-x0)*r(),0,60.2-.3*r(),false,PI+(r()-.5))
 }
 // The house over the way in. It stands at the far side of the yard, on two white piers, with a flat arch between them.
 {const f=new Face(b,-5.7,0,72.6,PI),hw=3.7,D=7,v2=6.5,rise_=1.15,open=2.75,arc=(u:number)=>3.15+.72*cos(min(1,abs(u)/open)*PI/2)**.8,n=low?6:14
  for(const [q,o] of [[f,0],[f.turned(0,0,-D,PI),1]] as const){
   for(const e of [-1,1])q.boards(W,e<0?-hw:open,e<0?-open:hw,0,4.15,0,low?.5:.17);for(let i=0;i<n;i++){const u=-open+2*open*i/n,w=-open+2*open*(i+1)/n;b.quad(W,q.at(u,arc(u),.02),q.at(w,arc(w),.02),q.at(w,4.15,.02),q.at(u,4.15,.02),q.way(1,0))}
   q.boards(W,-hw,hw,4.15,v2+rise_,0,low?.5:.17,u=>v2+rise_*(1-abs(u)/hw));q.box(trim,-hw-.03,hw+.03,4.08,4.2,0,.08,'k');for(const u of [-2.2,0,2.2])q.window(k,u,4.7,1.05,1.3,{frame:trim,bars:[1,1],out:.05})
   // The badge of the park in the gable, and a clock on the pier.
   if(!o){const d=print.face('badge',160,160,(c,w)=>{c.fillStyle='#e9e6da';c.fillRect(0,0,w,w);c.fillStyle='#2f6b3f';c.beginPath();c.arc(w/2,w/2,w*.49,0,7);c.fill();c.fillStyle='#e8c84a';c.beginPath();c.arc(w/2,w/2,w*.38,0,7);c.fill();c.strokeStyle='#2f6b3f';c.lineWidth=w*.07;c.beginPath();c.arc(w/2,w*.47,w*.17,Math.PI*.80,Math.PI*2.20);c.stroke();c.fillStyle='#2f6b3f';c.font=`700 ${w*.12}px "Archivo Variable",Archivo,sans-serif`;c.textAlign='center';c.fillText('FLOTTBEK',w/2,w*.80)});print.quad(q.at(-.55,6.35,.06),q.at(.55,6.35,.06),q.at(.55,7.45,.06),q.at(-.55,7.45,.06),d);const m=new Face(b,...q.at(-3.2,2.7,.12),q.yaw);dial(k,m,0,0,.42,low,paint('steel',0xd9dcdc),'#1a2438','#f4f3ee')}
  }
  // Under the arch: the ceiling, white walls, boards in navy where the horses wait.
  for(let i=0;i<n;i++){const u=-open+2*open*i/n,w=-open+2*open*(i+1)/n;b.quad(paint('render',0xd6d5cd),f.at(w,arc(w),.02),f.at(u,arc(u),.02),f.at(u,arc(u),-D-.02),f.at(w,arc(w),-D-.02))}for(const e of [-1,1]){const q=f.turned(e*open,0,-D/2,-e*PI/2);q.sheet(paint('render',0xdcdbd3),-D/2,0,D/2,3.2);q.box(paint('timber',0x20355c),-D/2+.4,D/2-.4,.1,1.5,.02,.10,'k');f.turned(e*hw,0,-D/2,e*PI/2).boards(W,-D/2,D/2,0,v2,0,low?.5:.17)}
  gable(f,{u0:-hw,u1:hw,v:v2,rise:rise_,deep:D+.4,over:.4,tiles:sheet_,trim,wall:W,step:low?2:.9})}
 // The yard between the wings: dark sand, a white gate folded back, rails, box in tubs.
 pavement(k,[[-9.1,58.6],[-2.5,58.6],[-2.5,79],[3,80.5],[8,92],[-22,92],[-15,80.5],[-9.1,79]],'render',0x9d8467,.014);for(const e of [-1,1]){const x=g+e*3.15;paling(k,lineOf([[x,61.6],[x,71.6]],true),{h:1.15,rails:3,every:low?5:2.4,colour:0xe9e8e1,finish:'timber',wear:.8});const f=new Face(b,x,0,60.6,e*1.35+PI/2),m=paint('timber',white);for(let i=0;i<4;i++)f.box(m,0,2.9,.22+i*.29,.33+i*.29,-.03,.03,'');for(const u of [.05,1.45,2.85])f.box(m,u-.05,u+.05,.15,1.3,-.045,.045,'');bed.cone(g+e*4.0,59.9,.42,1.7)}
 for(let i=0;i<(low?5:15);i++){const e=r()<.5?-1:1;k.person(g+e*(1.2+1.4*r()),0,79.5+7*r(),false,PI+(r()-.5)*1.4)}for(let i=0;i<(low?2:6);i++)k.person(g+(i%2?1:-1)*(2.4+.4*r()),0,63+7*r(),false,(i%2?-1:1)*PI/2+(r()-.5))
 // On the right the veranda of the club.
 {const f=new Face(b,15.8,0,63.2,PI),hw=8.6;f.box(paint('timber',0x9a8d79),-hw,hw,.3,.42,-4.6,.3,'b');f.box(W,-hw,hw,0,.3,.24,.3,'k');for(let i=0,n=low?4:7;i<=n;i++){const u=-hw+.1+(2*hw-.2)*i/n;f.box(trim,u-.07,u+.07,.4,3.1,.08,.22,'tb')}f.box(trim,-hw-.2,hw+.2,2.95,3.25,.05,.3,'k');b.quad(sheet_[0],f.at(-hw-.4,3.2,.6),f.at(hw+.4,3.2,.6),f.at(hw+.4,3.9,-4.8),f.at(-hw-.4,3.9,-4.8));b.quad(paint('timber',0xd8d6cc),f.at(hw+.4,3.14,.6),f.at(-hw-.4,3.14,.6),f.at(-hw-.4,3.84,-4.8),f.at(hw+.4,3.84,-4.8));f.sheet(paint('timber',0xdedcd3),-hw,.42,hw,3.7,-4.6);railing(k,f,-hw+.1,hw-.1,.42,.16,0xf0efe9,1.0,.14);const n=print.face('verandah',900,70,words('NORDDEUTSCHER REITERTAG  1920','#24472f','#efeee6','600',.6));void n
  const t:At[]=[],c:At[]=[];for(let i=0;i<(low?5:9);i++){const u=-7.4+i*(low?3.6:1.85),o=-1.5-(i%2)*1.5,p=f.at(u,.42,o);t.push([p[0],p[1],p[2]]);for(let q=0;q<4;q++){const w=q*PI/2+i,X=p[0]+.85*cos(w),Z=p[2]+.85*sin(w);c.push([X,.42,Z,atan2(p[0]-X,p[2]-Z)]);if(r()<.85)k.person(X,.42,Z,true,PI+(r()-.5)*2)}}table(s,t);chair(s,c,0xd8d2c2);for(let i=0;i<(low?6:20);i++)k.person(...f.at(-hw+.6+(2*hw-1.2)*r(),.42,-.5*r()),false,PI+(r()-.5)*.7)}
 bed.end(s.root);end('Gatehouse')
}
// ---- the far end: a white tent of two storeys, tables before both of them ----
function tent(s:Stage){
 const {k,end}=works(s,227,[1024,256]),{b,low,print,r}=k,xc=-11.5,long=75,L=long/2,f=new Face(b,xc,0,-84.6),navy=paint('canvas',0x1c2238),post=paint('steel',0xd9dcdc),deck_=paint('timber',0x8d877a),y1=1.05,y2=4.55,o1=-7.4
 pavilion(k,{x:xc,z:-84.6+o1-7.5,yaw:0,long,wide:15,ground:y1,eave:3.2,rise:.05,bay:5,sides:['window','white','white','white'],over:0})
 pavilion(k,{x:xc,z:-84.6+o1-7.5,yaw:0,long,wide:15,ground:y2,eave:2.55,rise:3.15,bay:5,sides:['glass','white','white','white'],over:.25,gable:['white','white'],tones:[0xc4c4be,0xb4b6b2,0xcac9c2,0xa9aca9,0xbdbdb6],folds:1.2})
 // The lower deck on its piers, with a rail of tubes; the slab of the upper one with the dark band and its bars of white.
 f.box(deck_,-L,L,y1-.1,y1,o1,0,'b');f.box(paint('sheet',0xa9adaa),-L,L,.12,y1-.12,-.12,-.04,'k');fence(b,f.at(-L+.05,y1,-.1),f.at(L-.05,y1,-.1),1.0,'tube',low)
 f.box(deck_,-L,L,y2-.12,y2,o1,-2.7,'b');f.box(paint('timber',0xd5d3ca),-L,L,y2-.3,y2-.14,o1,-2.75,'');f.box(navy,-L,L,y2-.62,y2+.02,-2.75,-2.62,'k');const band=print.face('band',1024,64,(c,w,h)=>{c.fillStyle='#1c2238';c.fillRect(0,0,w,h);c.fillStyle='#d8dbe2';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${h*.42}px Besley,Georgia,serif`;c.letterSpacing='3px';for(let i=0;i<2;i++)c.fillText(i%2?'HANSEN KAFFEE':'DERBY-PARK',w*(i+.47)/2,h*.54)});for(let i=0,n=5;i<n;i++)print.quad(f.at(-L+2*L*i/n+.02,y2-.6,-2.6),f.at(-L+2*L*(i+1)/n-.02,y2-.6,-2.6),f.at(-L+2*L*(i+1)/n-.02,y2,-2.6),f.at(-L+2*L*i/n+.02,y2,-2.6),band)
 railing(k,f,-L+.05,L-.05,y2,-2.72,0xeeeeea,1.08,.125);for(const e of [-1,1])railing(k,f.turned(e*L,0,(o1-2.7)/2,e*PI/2),-(-o1-2.7)/2,(-o1-2.7)/2,y2,-.05,0xeeeeea,1.08,.125)
 for(let i=0,n=15;i<=n;i++){const u=-L+.1+(2*L-.2)*i/n;f.box(post,u-.06,u+.06,.0,y2-.3,-2.85,-2.73,'tb');if(!low&&i<n){b.pipe(post,[f.at(u,y2-.35,-2.8),f.at(u+1.2,y2-.35-.0,-2.8)],.02,4);b.pipe(post,[f.at(u,3.1,-2.8),f.at(u+1.0,y2-.35,-2.8)],.018,4)}}
 // Square parasols in white over tables for four, a row on each deck.
 const A:At[]=[],C:At[]=[],U:At[]=[];for(const [v,o,n,sh] of [[y1,-1.5,low?10:23,.0],[y1,-4.6,low?6:17,1.3],[y2,-4.6,low?10:23,.6]] as const)for(let i=0;i<n;i++){const u=-L+1.8+(2*L-3.6)*(i+.5)/n+sh*.3,p=f.at(u,v,o);A.push([...p]);if(o!==-4.6||v===y2)U.push([p[0],v,p[2]-.1,0,1.12,0xf1f1ec]);for(let q=0;q<4;q++){const w=q*PI/2+.4*sin(i*3+v),X=p[0]+.86*cos(w),Z=p[2]+.86*sin(w);C.push([X,v,Z,atan2(p[0]-X,p[2]-Z)]);if(r()<.84)k.person(X,v,Z,true,(r()-.5)*2)}}
 table(s,A);chair(s,C,0xc9b48c);parasol(s,U,1.62,4);for(let i=0;i<(low?26:120);i++){const v=i%5<2?y2:y1;k.person(...f.at(-L+1+(2*L-2)*r(),v,v===y2?-3.0-.5*r():-.45-.5*r()),false,(r()-.5)*.8)}
 // Grass before it, and between the tent and the stand the small tents with a peak.
 for(const [x,z,w,c] of [[-57.4,-86,5,0xf2f2ee],[-63,-88.4,5,0xf2f2ee],[-68.6,-91,5,0xf0f0ea],[-60.5,-95,6,0xf2f2ee],[32,-91,5,0xf2f2ee]] as const)peaks(k,{x,z,yaw:.1,long:w,wide:w,eave:2.6,rise:2.7,n:1,ground:0,guys:!low,steep:1.5,colour:c})
 for(let i=0;i<(low?8:26);i++)k.person(-70+16*r(),0,-83-3*r(),r()<.0,(r()-.5)*2)
 vehicles(group(s.root),([[42,-95,.3],[47.6,-93.4,.26],[53,-91.6,.35],[38,-103,1.4]] as const).map(([x,z,t],i):Car=>({kind:(['minivan','minivan','SUV','Wagon'] as const)[i],x,z,yaw:t+PI/2,paint:[0xe9eae8,0xf0f0ec,0x3a4650,0xdfe1df][i]!,dust:.15,far:true})),{low})
 end('Two storeys')
}
// ---- what stands on the meadow all year: the Derby wall, the ditch beside it, hedges, the water, the planks ----
// Down towards the start it is as steep as a flight of stairs, fifty degrees, with the edge trodden round.
const descent=(z:number)=>{const t=min(1,max(0,(z+39.3)/2.9));return 1-.72*t-.28*t*t*(3-2*t)}
const slope=(z:number)=>3.05*ease(-57.4,-49.6,z)*descent(z)
// Where they come down the turf is torn in runs that follow the slope, with grass left between them, not in one bare strip.
const torn=[27.0,-38.2,3.6,3.7] as const
// Nobody can mow at that angle. Away from the runs the turf is fine and its leaves are drawn by the ground; between them stand tufts of
// real leaves a hand long that start upright and fall over downhill, dry and the colour of straw where they hang over the earth.
let blades:T.MeshLambertMaterial|undefined
function hang(root:T.Object3D,h:(x:number,z:number)=>number,r:()=>number,hill:T.Mesh){
 if(!blades){blades=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,name:'Long grass on the wall'})
  // A leaf takes its light from the slope it lies on, whichever face it shows.
  blades.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};blades.customProgramCacheKey=()=>'wall-grass'}
 const spots:{x:number;z:number;s:number;c:T.Color}[][]=[[],[],[]]
 for(let i=0;i<17500;i++){
  const x=21.7+12.7*r(),z=-40.7+5.1*r(),t=bareAt(torn,x,z),out=t>.03;if(r()>(out?.62*(1-ease(.08,.55,t)):t>-.24?1:.80))continue
  // It grows in cushions: pale and lush where nobody has trodden for a week, thin and dark between them.
  const worn=ease(-.40,.15,t),lush=drift(x*1.5+9,z*1.2+4),dry=r()<.07+.62*worn,k=(.66+.52*r())*(dry?1:.92)*(.62+.80*lush),e=1-min(1,abs(t)/.3)
  spots[i%3]!.push({x,z,s:(out?.70:.80+.75*lush)+.50*r()+.38*e*(out?1:.4),c:dry?new T.Color().setRGB(.98*k,.74*k,.80*k):new T.Color().setRGB((.63+.20*r())*k,.77*k,.60*k)})}
 const all=new T.Group();all.name='Long grass on the wall';root.add(all)
 for(const list of spots){
  const p:number[]=[],n:number[]=[],c:number[]=[],index:number[]=[],segments=3
  for(let q=0;q<11;q++){
   const a=(r()+r()+r()-1.5)*1.25,d=.055*Math.sqrt(r()),b=r()*6.283,l=.11+.15*r(),w=.0019+.0018*r(),k=.75+.5*r(),start=1.0+.55*r(),stop=-.92*cos(a)-.05+.35*r()*r();let x=d*cos(b),y=-.012,z=d*sin(b)
   for(let i=0;i<=segments;i++){const u=i/segments,o=p.length/3,wide=w*(i===segments?.12:1-.55*u*u),f=(.42+.58*min(1,u*2.2))*k
    p.push(x-wide*cos(a),y,z+wide*sin(a),x+wide*cos(a),y,z-wide*sin(a));for(let e=0;e<2;e++){n.push(.18*sin(a),.80,.56);c.push(.215*f,.300*f,.066*f)}
    if(i<segments)index.push(o,o+1,o+2,o+2,o+1,o+3)
    const turn=start+(stop-start)*min(1,(u+.5/segments)*1.25),step=l/segments;x+=step*cos(turn)*sin(a);z+=step*cos(turn)*cos(a);y+=step*sin(turn)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(index)
  const e=new T.InstancedMesh(g,blades,list.length),m=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0)
  list.forEach((q,i)=>{e.setMatrixAt(i,m.compose(new T.Vector3(q.x,h(q.x,q.z),q.z),turn.setFromAxisAngle(up,(r()+r()-1)*1.3),new T.Vector3(q.s*(r()<.5?-1:1),q.s,q.s)));e.setColorAt(i,q.c)})
  e.receiveShadow=true;e.computeBoundingSphere();all.add(e)}
 // From across the meadow nobody can tell them from the ground.
 const eye=new T.Vector3(),at=new T.Vector3(28,1.6,-38);hill.onBeforeRender=(_r,_s,lens)=>{if((lens as T.PerspectiveCamera).isPerspectiveCamera)all.visible=eye.setFromMatrixPosition(lens.matrixWorld).distanceTo(at)<55}
}
// What the hooves break out of the slope: clods as large as a fist, a few as a head, thickest at the foot of the strip.
function clods(root:T.Object3D,m:T.Material,h:(x:number,z:number)=>number,r:()=>number){
 const p:number[]=[],index:number[]=[],ball=new T.IcosahedronGeometry(1,1),v=ball.getAttribute('position'),n=v.count,turn=new T.Matrix4(),at=new T.Vector3()
 for(let i=0,q=0;i<2600&&q<640;i++){
  const x=torn[0]+(r()-.5)*4.6,z=-40+4.7*r()**.7;if(bareAt(torn,x,z)<.12)continue
  const s=.009+.052*r()**4,seed=q++*7.3,y=h(x,z)+s*.05,o=p.length/3;turn.makeRotationFromEuler(new T.Euler(r()*6,r()*6,r()*6))
  for(let k=0;k<n;k++){at.fromBufferAttribute(v,k);const d=.72+.62*drift(at.x*1.7+seed,at.y*1.7+at.z*1.3+seed);at.multiplyScalar(s*d).applyMatrix4(turn);at.y*=.72;p.push(x+at.x*1.15,y+at.y,z+at.z);index.push(o+k)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals()
 const e=new T.Mesh(g,m);e.name='Clods on the wall';e.castShadow=e.receiveShadow=true;root.add(e)
}
function meadow(s:Stage,wet:ReturnType<typeof waters>):NonNullable<Built['things']>{
 const things:NonNullable<Built['things']>=[],{k,end}=works(s,229,[512,256]),{b,low,r}=k,g=garden(s.site,low,37),near=track(s.c),W=P.white(),lawn=turfed('elbe',{as:'hamburg',wild:.26,mown:0,bare:0x7d6c58,long:.62,fresh:.42,scar:torn}),box=(x:number,z:number,w:number,d:number,h:number)=>g.hedge([x,z-d/2],[x,z+d/2],w,h,{piece:low?6:2.2,tint:0x7f9a70})
 // The wall: a back of grass one climbs, a flat top, and three metres of bare earth to slide down towards the start.
 {const h=(x:number,z:number)=>{const u=abs(x-28),side=1-ease(5.6,8.2,u),face=z>-40.4&&z<-35.6?min(1,(z+40.4)/.8,(-35.6-z)/.5):0,open_=face>0?ease(-.02,.30,bareAt(torn,x,z)):0;
   // Without its turf the slope lies a hand lower, trodden into steps and hollows.
   return slope(z)*side-.05+(slope(z)>.2&&u<5?.025*sin(x*2.3+z*1.7):0)-face*open_*(.09+.20*(drift(x*1.9+3,z*2.9)-.35)+.13*(drift(x*4.6,z*5.6+8)-.5)+(low?0:.11*(drift(x*4.4+1,z*.9)-.5)+.085*(drift(x*10.5,z*9.4+3)-.5)+.045*(drift(x*21,z*19+5)-.5)))},net=low?undefined:{xs:lines(18.6,37.4,24.6,31.6,.34,.058),zs:lines(-58,-32.6,-40.4,-35.4,.30,.062)},hill=mound(s.root,lawn,{x0:18.6,x1:37.4,z0:-58,z1:-32.6,nx:20,nz:32,...net,h,name:'Derby wall'})
  if(!low)clods(s.root,lawn,h,r)
  if(!low)hang(s.root,h,r,hill)
  // Bushes down both sides, cut to follow the slope. A white rail on the top and crossed flags at the edge.
  for(const e of [-1,1])g.bank(Array.from({length:low?13:33},(_,i)=>{const q=i/(low?12:32),z=-56.8+(e<0?21.6:20.9)*q,h=slope(z);return [28+e*(6.75+.12*sin(q*9+e)),z,-.08,2.3+.3*sin(q*5+e),1.15+.90*h+.07*sin(q*14)+.05*sin(q*31+e)] as const}),{loose:2.6,tint:0xd9dc9c,lit:1.25,heart:0x51672c})
  const f=new Face(b,28,3.0,-48.6,0);for(const u of [-4.2,-1.4,1.4,4.2])f.box(W,u-.07,u+.07,-.2,1.05,-.07,.07,'b');for(const v of [.42,.9])f.box(W,-4.3,4.3,v,v+.12,.05,.11,'');for(const [e,c] of [[-1,0xc4262e],[1,0xf2f1ec]] as const){const x=28+e*3.6;b.pipe(W,[[x,2.6,-39.4],[x+e*.04,4.86,-39.36]],.022,6);const m=paint('timber',c),y=4.60;b.leaf(m,[x+e*.05,y,-39.36],[x+e*.27,y-.02,-39.30],[x+e*.20,y+.10,-39.32],[x+e*.05,y+.12,-39.36]);b.leaf(m,[x+e*.05,y+.12,-39.36],[x+e*.20,y+.10,-39.32],[x+e*.28,y+.23,-39.30],[x+e*.05,y+.25,-39.36])}
  // At its foot on the side of the stand young privet of the yellow sort, never two of a height.
  for(const [x,z,q,h,t] of [[18.6,-35.2,.62,1.05,0xf3e58a],[17.3,-34.5,.5,.8,0xe9dc86],[19.9,-34.7,.42,.62,0xf6eb9c],[37.6,-34.9,.6,.95,0xeee08a],[38.9,-34.3,.45,.7,0xf3e58a]] as const)g.shrub(x,0,z,q,h,'olive',{tint:t})
  things.push({x:28,z:-50,r:8.6,h:3.6},{x:28,z:-41,r:8.6,h:3.6})
  // Two strides beyond its foot the white planks everybody has to jump out of the slide.
  if(near(31.2,-28.7)>4.6){const f=new Face(b,31.2,0,-28.7,-.10);for(const u of [-2.45,0,2.45])f.box(W,u-.075,u+.075,-.2,1.46,-.09,.09,'b');for(const v of [.38,.80,1.20])f.box(W,-2.62,2.62,v,v+.17,.09,.135,'');things.push({x:31.2,z:-28.7,r:2.9,h:1.5})}}
 // The hollow beside it: a long rail on each side, a ditch between two low ones in the middle, box at the corners.
 {for(const x of [11,19.2])paling(k,lineOf([[x,-34.6],[x,-53.8]],true),{h:1.15,rails:3,every:low?6:3.2,colour:0xf0efe9,finish:'timber',wear:.6});pavement(k,[[11.4,-44.8],[18.8,-44.8],[18.8,-42.9],[11.4,-42.9]],'render',0x4d3f2e,.024);wet.lay([[11.8,-44.5],[18.4,-44.5],[18.4,-43.2],[11.8,-43.2]],{bed:'earth',depth:.3,slope:.35,wind:.5});for(const z of [-45.1,-42.6]){const f=new Face(b,15.1,0,z);for(const u of [-3.6,0,3.6])f.box(W,u-.06,u+.06,0,.62,-.05,.05,'b');f.box(W,-3.7,3.7,.46,.58,.05,.1,'')}for(const z of [-55,-33.6])for(const x of [11,19])if(hypot(s.c.spawn[0]-x,s.c.spawn[1]+z)>3.2)g.dome(x,z,.8,1.35);things.push({x:15,z:-49.5,r:5.4,h:1.3},{x:15,z:-44,r:5.2,h:1},{x:15,z:-38.5,r:5.4,h:1.3})}
 // Three fences on the stand side, each between two blocks of clipped yew: field stones, a brush, a double rail of white.
 for(const [i,[x,z]] of ([[-39,-44],[-40.2,7.6],[-40,20]] as Corner[]).entries()){for(const e of [-1,1])box(x+e*4.6,z-.6,1.65,3.0,1.72);const f=new Face(b,x,0,z);if(i===0){const st=paint('stone',0x8d8b84);for(let q=0,m=low?4:9;q<m;q++)for(let j=0;j<3;j++){const t=j<2?.40+.26*lot([q,j,3],2):1.02+.3*lot([q,j,3],2);b.hue=[t,t*(j<2?.96:1),t*(j<2?.88:1.02)];const w=7.2/m;f.box(st,-3.6+q*w+(j%2)*.12+.02,-3.6+(q+1)*w+(j%2)*.12-.02,j*.36,j*.36+.34,-.28+.03*lot([q,j,5],2),.28+.05*lot([q,j,7],2),'b')}b.hue=undefined;f.box(paint('timber',0xdfe7ea),-3.7,3.7,1.1,1.34,-.22,.22,'')}
  else if(i===1){g.hedge([x-3.6,z],[x+3.6,z],.9,1.12,{piece:2.4});g.hedge([x-3.6,z-1.5],[x+3.6,z-1.5],.8,.8,{piece:2.4,tint:0xc9d08a})}else for(const o of [-.9,.9]){for(const u of [-3.5,0,3.5])f.box(W,u-.08,u+.08,0,1.42,o-.07,o+.07,'b');for(const v of [.5,.92,1.28])f.box(W,-3.6,3.6,v,v+.12,o+.05,o+.11,'')}
  things.push({x:x-3.2,z:z-.5,r:3.4,h:1.9},{x:x+3.2,z:z-.5,r:3.4,h:1.9})}
 // The water, ten metres by three, with a hedge before it; the planks in the red of the park. When the course goes over the water,
 // the fence is built with the course.
 if(!s.c.g.some(g=>g.k===2&&hypot(g.p[0]+29.5,g.p[1]-1.2)<8)){pavement(k,[[-34.8,-3.3],[-24.2,-3.3],[-24.2,.5],[-34.8,.5]],'render',0xe4e6e2,.02);wet.lay([[-34.4,-2.9],[-24.6,-2.9],[-24.6,.1],[-34.4,.1]],{bed:'blue',tone:trays.hamburg,depth:.17,slope:.15,near:8});g.hedge([-34.4,.85],[-24.6,.85],.6,.55,{piece:2.4});for(const x of [-35.8,-23.2])g.dome(x,-1.2,.9,1.5);things.push({x:-32.4,z:-1.2,r:3.6,h:1.5},{x:-26.6,z:-1.2,r:3.6,h:1.5})}
 {const f=new Face(b,25.6,0,10.6),m=paint('timber',rust);for(const u of [-5.5,-1.85,1.85,5.5])f.box(m,u-.11,u+.11,0,1.5,-.11,.11,'b');for(const v of [.42,.88,1.3])f.box(m,-5.6,5.6,v,v+.15,.1,.18,'');for(const u of [-6.5,6.5]){g.dome(25.6+u,10.5,.62,1.35,{y:.5});b.turn(paint('timber',0xa8895e),25.6+u,10.5,[[.42,0],[.5,.62],[.44,.62]],low?7:12)}things.push({x:22.6,z:10.6,r:3.6,h:1.6},{x:28.6,z:10.6,r:3.6,h:1.6})}
 for(const q of [[-6,34],[6,-20],[-18,-62],[2,-66],[-12,8]] as Corner[])if(near(q[0],q[1])>2.6){k.person(q[0],0,q[1],false,r()*6);k.person(q[0]+.8,0,q[1]+.5,false,r()*6)}
 for(let i=0;i<9;i++)g.dome(-53+2.4*((i*.618)%1),-83.4+1.5*((i*.7549)%1),.34+.2*sin(i*2.1)**2,.32+.2*sin(i*1.3)**2,{y:-.06,tint:[0xd9a0a8,0xc9d08a,0xe0b48c][i%3]})
 g.end(s.root);end('Meadow',true);return things
}
// ---- the rail with its boards, the walk before the stand, the slopes of grass where most of Hamburg stands ----
function edge(s:Stage,line:Line,screens:NonNullable<Built['screens']>){
 const {k,end}=works(s,233,[2048,2048]),{b,low,r,print}=k,N=(x:number,z:number)=>nearest(line,x,z),lawn=turfed('elbe',{as:'hamburg',wild:.45,mown:0,bare:0x8a7552})
 const on=(p:Corner,q:Corner,list:readonly Sponsor[],each=4.4,o:Record<string,unknown>={})=>{const a=N(...p),c=N(...q);hoarding(k,line,{from:min(a,c),to:max(a,c),d:-.11,y:.10,h:.92,each,list,scale:.9,key:'e',...o})}
 on([-18.4,61],[-47,56],[roast,own,tack,roast],4.2);on([-48,55],[-53,38],[own,bank_],4.6);on([-53,37],[-53,8],[tack,tack,roast,tack],4.8);on([-53,7],[-53,-34],[roast,own,roast,bank_],4.6);on([-53,-35],[-53,-72],[tack,own,shoes],4.8);on([-52.8,-72.8],[-45.8,-81],[bank_,own],4.6);on([-45,-81],[12,-82.4],[bank_,bank_,own,own,light],4.7);on([14,-82.4],[34,-77],[own,feed],4.6);on([36,-75],[43,-60],[wagon,own],4.2);on([43,-59],[42.6,-8],[own,wagon,wagon,paving,own],4.7);on([42.6,-7],[42.5,39],[paving,shoes,paving,feed],4.7);on([42.4,40.4],[28.6,60.9],[wagon,own,feed],3.1)
 // A round bar of dark wood lies on top of the boards on the side of the public. The line begins and ends at the way in.
 paling(k,line,{h:1.14,rails:1,every:low?6:2.4,colour:0x5a4636,finish:'timber',wear:.8})
 // Before the stand a walk of grey stones. Whoever has no seat sits on a bench at the rail or stands behind it.
 pavement(k,[[-53.3,41],[-53.3,-79],[-64.6,-79],[-62.8,-50],[-59.4,0],[-56.5,41]],'stone',0xdccfb2,.02);{const m=paint('timber',0x7c6a52);b.slab(m,-54.45,.42,-17,.3,.05,112,'');for(let z=-72;z<39;z+=low?7:2.8)b.slab(m,-54.45,.2,z,.22,.4,.06,'tb');for(let i=0;i<(low?60:205);i++){const z=-72.5+i*(low?1.86:.545);if(r()<.90)k.person(-54.42,0,z,true,PI/2+(r()-.5)*.4)}for(let i=0;i<(low?46:235);i++)k.person(-55.35-1.9*r()**1.6,0,-73+111*r(),false,PI/2+(r()-.5)*.9)}
 // How far a point lies outside the rail.
 const out=(()=>{const p=floorAt(s.site).outline!;return (x:number,z:number)=>{let best=1e9;for(let i=0;i+1<p.length;i++){const [a,c]=p[i],[d,e]=p[i+1],l=(d-a)**2+(e-c)**2||1,t=max(0,min(1,((x-a)*(d-a)+(z-c)*(e-c))/l));best=min(best,hypot(x-a-t*(d-a),z-c-t*(e-c)))}return best}})(),within=(x:number,z:number)=>x>-53&&x<43&&z<60.6&&z>-82&&!(x<-38&&z>38&&(x+38)*-1>(60.6-z)*.72+.0&&hypot(x+38,z-46)>14.6)
 // Behind the start on the left: steps of earth and turf that go round the corner, held by old planks.
 const steps_=(d:number)=>{const j=floor((d-3)/1.45);return d<3?0:min(9,j+1)*.42},cornerH=(x:number,z:number)=>{const d=out(x,z);return within(x,z)?-.06:min(4.1,max(0,(d-2.6)/1.45*.42))*ease(38.5,43,z)*ease(-18.4,-21.5,x)*(1-ease(19,26,d))-.06}
 mound(s.root,lawn,{x0:-74,x1:-18,z0:38,z1:88,nx:low?30:62,nz:low?26:56,h:cornerH,name:'Steps of turf'});void steps_
 {const plank=paint('timber',0x75654f),run=lineOf([[-19.5,61],[-25,61.4],[-38,60.8],[-47,56.3],[-51.4,47],[-53,40]]);for(let j=0;j<9;j++){const d=3+j*1.45,n=low?7:17;for(let i=0;i<n;i++){const a=run.length*i/n,c=run.length*(i+1)/n,A=run.at(a,d),C=run.at(c,d);if(A[2]<42||C[2]<42||A[0]>-20.5)continue;const y=max(.05,cornerH(A[0],A[2])),Y=max(.05,cornerH(C[0],C[2]));b.bar(plank,[A[0],y+.12,A[2]],[C[0],Y+.12,C[2]],.07,.34,false)}
   for(const deep of low?[.55]:[.40,1.10]){const m=round((run.length+d*1.2)/(low?1.7:.50));for(let i=0;i<m;i++){const t=run.length*(i+.2+.6*r())/m,p=run.at(t,d+deep+.3*r()),o=run.out(t);if(p[2]<43||p[0]>-20.6||r()<.10||hypot(p[0]+44,p[2]-68)<4.6||hypot(p[0]+58,p[2]-55)<4||hypot(p[0]+26.5,p[2]-73)<2)continue;k.person(p[0],max(0,cornerH(p[0],p[2])),p[2],r()<.35,atan2(-o[0],-o[1])+(r()-.5)*.5)}}}
  for(let i=0,m=round(run.length/(low?1.5:.52));i<m;i++){const t=run.length*(i+.5)/m,o=run.out(t),p=run.at(t,.7+.35*r());if(p[2]>42&&p[0]<-20)k.person(p[0],0,p[2],false,atan2(-o[0],-o[1])+(r()-.5)*.4)}}
 // On the right a lawn that climbs slowly to the trees, and people on it in rows that nobody drew.
 const rightH=(x:number,z:number)=>(2.05*ease(42.2,53.4,x)+.65*ease(53,66,x))*ease(-64,-55,z)*(1-ease(44,62,z))*(1-.5*ease(70,82,x))-.06+.05*sin(x*.9)*sin(z*.6)*ease(50,56,x);mound(s.root,lawn,{x0:43.6,x1:84,z0:-66,z1:64,nx:low?18:38,nz:low?36:84,h:rightH,name:'Slope of the public'})
 {const n=low?300:3300;for(let i=0;i<n;i++){
   // At the rail they stand shoulder to shoulder, six or seven deep; up the slope towards the trees there is room to sit.
   const q=((i*.618034)%1),z=-61+103*((i*.7548777)%1),d=q<.86?.35+8.6*(q/.86)**1.08:8.6+10.5*((q-.86)/.14)**1.4,x=43.3+d+.3*r();if(hypot(x-66,z+12)<6)continue;k.person(x,max(0,rightH(x,z)),z,d>8.3&&r()<.6,-PI/2+(r()-.5)*(d>5?1.2:.5))}
  for(let i=0;i<(low?12:60);i++){const t=i/60*24;void t;const a=N(41.8,44),c=N(28,61),q=a+(c-a)*((i*.618)%1),p=line.at(q,.8+2.4*r()),o=line.out(q);k.person(p[0],0,p[2],false,atan2(-o[0],-o[1])+(r()-.5)*.5)}}
  // In the corner between the stand and the tent stand eight square parasols of the coffee roaster, five metres each, so close that
 // their edges touch. Each side has the round mark of the house in brown and its name along the hem.
 {const cloth=print.face('parasol',384,384,(c,w,h)=>{c.fillStyle='#efede6';c.fillRect(0,0,w,h);c.fillStyle='rgba(120,110,92,.10)';c.fillRect(0,h*.62,w,h*.02);c.fillStyle='#4a2f25';c.beginPath();c.ellipse(w/2,h*.60,w*.135,h*.155,0,0,7);c.fill();c.strokeStyle='#efede6';c.lineWidth=w*.008;c.beginPath();c.ellipse(w/2,h*.60,w*.118,h*.136,0,0,7);c.stroke();c.fillStyle='#efede6';c.textAlign='center';c.textBaseline='middle';c.font=`700 ${h*.066}px "Archivo Narrow",Arial,sans-serif`;c.fillText('HANSEN',w/2,h*.565);c.fillText('KAFFEE',w/2,h*.645)}),
   hem=print.face('hem',512,40,(c,w,h)=>{c.fillStyle='#ebe8e0';c.fillRect(0,0,w,h);c.fillStyle='#4a2f25';c.textBaseline='middle';c.textAlign='center';c.font=`600 ${h*.62}px Besley,Georgia,serif`;c.letterSpacing='4px';c.fillText('Hansen & Sohn',w*.27,h*.54);c.fillText('Hamburg',w*.76,h*.54)}),
   wood=paint('timber',0xb9a27a),under=paint('canvas',0xd9d5ca),A:At[]=[],C:At[]=[]
  for(const [i,[x,z]] of ([[-58.0,-75.3],[-63.2,-75.0],[-68.3,-75.6],[-56.3,-80.6],[-61.5,-80.3],[-66.7,-80.8],[-60.7,-69.9],[-71.9,-80.4]] as Corner[]).entries()){
   const yaw=.05+.09*sin(i*2.3),e=2.98+.16*sin(i*3.1),R=3.52,at=(q:number,y:number,m=1):P3=>[x+R*m*sin(yaw+PI/4+q*PI/2),y,z+R*m*cos(yaw+PI/4+q*PI/2)],top:P3=[x,e+1.18,z]
   for(let q=0;q<4;q++){const a=at(q,e),c=at(q+1,e);print.poly([a,c,top],[[cloth[0],cloth[1]],[cloth[2],cloth[1]],[(cloth[0]+cloth[2])/2,cloth[3]]]);print.quad(at(q,e-.30),at(q+1,e-.30),c,a,hem);b.quad(under,at(q+1,e-.02,.99),at(q,e-.02,.99),[x,e+1.13,z],[x,e+1.13,z]);if(!low)b.pipe(wood,[at(q,e-.06,.96),[x,e+1.02,z]],.024,4)}
   b.pipe(wood,[[x,0,z],[x,e+1.24,z]],.05,low?5:8);b.slab(P.dark(),x,.06,z,.9,.12,.9,'')
   for(const [dx,dz] of [[-1.3,-1.2],[1.25,-1.1],[-1.15,1.3],[1.3,1.2]] as const){const X=x+dx+.2*sin(i*5+dx),Z=z+dz;if(i===6&&dx>0)continue;A.push([X,0,Z]);for(let q=0;q<4;q++){const w=q*PI/2+i+dx,px=X+.84*cos(w),pz=Z+.84*sin(w);C.push([px,0,pz,atan2(X-px,Z-pz)]);if(r()<.8)k.person(px,0,pz,true,atan2(X-px,Z-pz)+(r()-.5)*.5)}}}
  table(s,A);chair(s,C,0xc9b48c)
  // A bed of gravel with cushions of flowers lies between them and the tent; what grows in it stands in meadow().
  pavement(k,[[-53.6,-79.4],[-50.2,-81.9],[-50.2,-83.9],[-53.6,-83.9]],'render',0xc9b48f,.02)}
 // Stalls among the trees, two screens, the cabins of the broadcasters on their scaffold.
 for(const [i,[x,z,c]] of ([[70.5,-46,0xf1f1ec],[71.4,-34,0xb5252c],[71,8,0xf1f1ec],[70.4,20,0x24527e],[69.6,32,0xf1f1ec],[-23.6,80.8,0xf1f1ec],[-29.8,82.2,0xefefe9],[-35.7,82.0,0xf1f1ec],[-41.4,85.4,0xf1f1ec],[-46.6,89.2,0xeeeee7],[-61,83,0xefefe9]] as const).entries())peaks(k,{x,z,yaw:i<5?-PI/2:PI*.9+.07*sin(i*2.9),long:i<5?5.4:6.2,wide:i<5?5.4:6.2,eave:i<5?2.6:3.0,rise:i<5?2.5:4.1+.5*sin(i*2.3),n:1,ground:i<5?max(0,rightH(x,z)):.8,guys:!low,steep:1.5,colour:c})
 for(const [i,[x,z,y,yaw,w,h]] of ([[-44.6,68.6,2.0,PI-.62,7.6,4.6],[66.6,-12,2.0,-PI/2,7.0,4.0]] as const).entries()){const f=new Face(b,x,y,z,yaw);screens.push({x:f.at(0,0,.2)[0],y:y+2.0+h/2,z:f.at(0,0,.2)[2],yaw,w,h});f.box(P.dark(),-w/2-.2,w/2+.2,1.8,2.2+h,-.45,.12,'');for(const u of [-w/2+.3,w/2-.3])f.box(P.zinc(),u-.12,u+.12,-y,2+h,-.75,-.45,'tb');const n=print.face('board'+i,512,120,words(i?'HANSEN KAFFEE':'DERBY-PARK','#17324f','#eef1f2','700',.5));f.box(paint('canvas',0x17324f),-w/2-.2,w/2+.2,-1.6,1.75,-.1,.1,'k');print.quad(f.at(-w/2,-.1,.12),f.at(w/2,-.1,.12),f.at(w/2,1.6,.12),f.at(-w/2,1.6,.12),n)}
 {const f=new Face(b,-58.6,1.0,54.4,PI-.98),Z=P.zinc();f.box(paint('canvas',0x17324f),-4.4,4.4,0,2.3,-2.6,0,'b');for(let i=0;i<3;i++){const u=-2.9+i*2.9;f.box(paint('steel',0xf0f1ed),u-1.35,u+1.35,2.4,4.9,-2.5,-.1,'b');f.sheet(paint('glass',0x37454b),u-1.1,3.1,u+1.1,4.5,-.07);f.box(P.dark(),u-1.4,u+1.4,4.9,5.02,-2.55,.25,'')}fence(b,f.at(-4.4,2.35,.4),f.at(4.4,2.35,.4),1.0,'tube',low);flight(b,f.at(5.4,0,-3.6),f.at(5.4,2.35,.2),1.1,low);void Z}
 // Tall flags that bend at the top, in the colours of those who pay: white, navy, a light blue.
 const name=(c:number)=>print.face('sail'+c.toString(16),64,496,(g,w,h)=>{const light=c>0xe00000;g.fillStyle='#'+c.toString(16).padStart(6,'0');g.fillRect(0,0,w,h);g.fillStyle=light?'#1d3c63':'#f2f2ee';g.save();g.translate(w*.52,h*.97);g.rotate(-PI/2);g.textBaseline='middle';g.font=`700 ${w*.50}px "Archivo Variable",Archivo,sans-serif`;g.fillText(light?'DERBY-PARK':c===0x1d3c63?'Hansen & Sohn':'Lüders Licht',0,0,h*.80);g.restore();if(light){g.fillStyle='#6fb2d2';g.fillRect(0,0,w,h*.06)}})
 const tall=(x:number,z:number,c:number,h=9.4,y=0)=>{
  // The wind has them all on one side, no two at the same angle: from the ring one sees most of the cloth.
  const a=.80+.42*sin(z*2.7+x),X=(d:number)=>x+d*cos(a),Z=(d:number,o=0)=>z+d*sin(a)+o,out=(t:number)=>.08+.92*min(1,.35+(t-y)/h*1.1),g_=(t:number)=>.05*sin(t*.7+z),m=paint('canvas',c),n=low?4:9,[u0,v0,u1,v1]=name(c)
  b.pipe(P.white(),Array.from({length:7},(_,i)=>{const t=i/6,d=.05*t+.55*max(0,t-.78)*4;return [X(d),y+h*t-max(0,t-.8)*.8,Z(d)]}),.035,5,.015)
  for(let i=0;i<n;i++){
   const v=y+h*.22+h*.74*i/n,w=y+h*.22+h*.74*(i+1)/n,at=(d:number,t:number,s=0):P3=>[X(d)-s*sin(a),t,Z(d,g_(t)*min(1,d*4))+s*cos(a)]
   b.leaf(m,at(.04,v),at(out(v),v-.12),at(out(w),w-.12),at(.04,w))
   // The name runs up the cloth and is printed through: it reads right from both sides.
   for(const s of [-1,1]){const o=.012*s,y0=v0+(v1-v0)*i/n,y1=v0+(v1-v0)*(i+1)/n,l=s>0?u0:u1,r=s>0?u1:u0,q:P3[]=[at(.05,v,o),at(out(v)-.02,v-.12,o),at(out(w)-.02,w-.12,o),at(.05,w,o)],t:[number,number][]=[[l,y0],[r,y0],[r,y1],[l,y1]];print.poly(s>0?q:[...q].reverse(),s>0?t:[...t].reverse())}
  }
 }
 for(const [i,z] of [-55,-43,-30,-18,4,16,29].entries())tall(46.2+.5*sin(i*3),z,[0xf2f2ee,0x1d3c63,0xf2f2ee,0x6fb2d2,0xf2f2ee,0x1d3c63,0xf2f2ee][i],[9.6,8.2,10.4,8.6,9.8,8.2,9.4][i]);for(const [x,z,c] of [[-26,64.6,0xf2f2ee],[-36,64.4,0x1d3c63],[37.6,-83,0xf2f2ee],[43.6,-74,0x6fb2d2]] as const)tall(x,z,c,8.8)
 // The flags of the countries over the small tents behind the far rail, and one white mast in the middle of the stand.
 // Behind the bank on the right the countries have their flags in one bunch, every pole a little out of line with the next.
 for(let i=0;i<13;i++){const e=(i-6)/6;flying(k,teams[(i*3+1)%teams.length]!,62.5+1.1*sin(i*2.6),2.1,-44.4+.86*i+.3*sin(i*4.1),8.4+.7*sin(i*1.9),[.34,.94],1.7,[.012*sin(i*3.3),.115*e],.26+.30*abs(sin(i*1.7+1)))}
 // A lift of the kind roofers use, hired for the week: from its basket a man films down onto the wall.
 if(!low){const m=paint('steel',0xe6e8e8),q=paint('steel',0xb9bdbf),A:P3=[95,1.6,-60],B:P3=[88.1,29.3,-63.4],C:P3=[88.9,33.8,-51.5];b.slab(paint('steel',0xdfe2e2),95,1.1,-60,2.3,2.2,6.4,'b');b.bar(m,A,B,.62,.70,false);b.bar(q,[A[0]+(B[0]-A[0])*.55,A[1]+(B[1]-A[1])*.55,A[2]+(B[2]-A[2])*.55],[B[0]+.3,B[1]+.9,B[2]-.3],.46,.52,false);b.slab(q,B[0],B[1]+.3,B[2],.9,1.3,.9,'');b.bar(m,B,C,.46,.52,false);const x=C[0]-.9,y=C[1]-.4,z=C[2]+1.0;b.slab(q,x,y,z,1.2,.12,2.3,'');for(const e of [-.55,.55])for(const o of [-1.1,0,1.1])b.slab(m,x+e,y+.6,z+o,.05,1.15,.05,'');for(const v of [.62,1.15])for(const e of [-.57,.57])b.slab(m,x+e,y+v,z,.05,.05,2.3,'');k.person(x,y+.06,z+.3,false,-2.3);b.slab(P.dark(),x-.3,y+1.5,z-.6,.3,.34,.5,'')}
 // The mast of the broadcasters, red and white, stands over the trees behind it.
 {const x=118,z=19,m=[paint('steel',0xb4382f),paint('steel',0xe9e8e2)];for(let i=0;i<(low?7:12);i++){const h=low?5.14:3,y=i*h,w=.46-.012*i,c=m[floor(i*h/6)%2]!,p=(e:number,f:number,v:number):P3=>[x+e*w,v,z+f*w];for(const [e,f] of [[-1,-1],[1,-1],[1,1],[-1,1]] as const){b.bar(c,p(e,f,y),p(e,f,y+h),.09,.09,false);const E=f,F=-e;b.bar(c,p(e,f,y),p(E,F,y+h),.05,.05,false);b.bar(c,p(e,f,y+h),p(E,F,y+h),.05,.05,false)}}b.pipe(m[1]!,[[x,36,z],[x,40,z]],.05,5)}
 for(const [i,x] of [-49,-52.4,-56].entries())flying(k,teams[(i*2)%teams.length],x,0,-83.6-i*.3,8.6,[.86,-.5],1.9);b.pipe(P.white(),[[-31,0,61.6],[-31,9.2,61.6]],.06,7,.045);b.pipe(P.white(),[[-31,9.12,61.6],[-33.1,9.12,61.8]],.022,5)
 // The gravel behind the far rail, the paths through the park.
 laid(s,{kind:'gravel',tone:0xb0a48c},[[[-57,-82.4],[24,-84],[38,-80],[46,-68],[49.4,-60],[60,-54],[70,-52.4],[62,-62],[56,-78],[62,-92],[40,-99],[14,-108.6],[-68,-104.8],[-66,-88]],[[70,-54],[80,-34],[82,20],[80.4,48],[72,66],[38,79],[10,82],[8,86],[40,83.4],[76,70],[84.4,50],[86,18],[84,-36],[76,-60]],[[-22,82],[8,82],[4,92],[12,124],[8,124],[-2,94],[-26,96],[-58,104],[-60,100],[-30,88]]],0.012)
 end('Ring edge')
}
function* build(s:Stage):Generator<undefined,Built,undefined>{
 const screens:NonNullable<Built['screens']>=[],line=lineOf(floorAt(s.site).outline!,true)
 edge(s,line,screens);yield
 stand(s);yield
 gatehouse(s);yield
 tent(s);yield
 const wet=waters(s),things=meadow(s,wet);yield
 things.push(...atWork(s,things));yield
 return {screens,things,step:wet.step}
}
type Land=NonNullable<Setting['land']>
const tree=(x:number,z:number,h:number,i:number,w=.72,name?:string):Plant=>({kind:'olive',x,y:0,z,w:h*(w+.08*sin(i*2.7)),h,yaw:i*2.4,tint:.86+.62*abs(sin(i*4.1)),name:name??['oak1+','maple1+','oak2+','maple2+','oak0+','maple1+'][(i*7)%6]})
const row=(n:number,f:(i:number)=>[number,number,number])=>Array.from({length:n},(_,i)=>f(i))
const trees:Plant[]=[
 // The old oak at the corner by the gate, whose branches hang over the rail; a maple beside the club.
 tree(46.4,55.6,19,1,1.02,'oak1+'),tree(22.4,71.6,12,2,.86,'maple1+'),tree(30.4,74,15,3,.8),
 // Behind the stand, close to its back wall: a wood in new leaf with a few dark firs in it.
 ...row(17,i=>[-94-5*abs(sin(i*1.7))-(i%2)*6,44-i*8.6+2*sin(i*2.6),19+6*abs(sin(i*2.3))]).map(([x,z,h],i)=>tree(x,z,h,i+10)),...row(15,i=>[-112-8*abs(sin(i*2.1)),50-i*10.4+3*sin(i*1.6),21+6*abs(sin(i*1.3))]).map(([x,z,h],i)=>tree(x,z,h,i+30)),
 ...([[-90.4,33,17],[-92,-60,18],[-88,-69,15],[-84,-84,16]] as const).map(([x,z,h],i)=>({...tree(x,z,h,i+50,.36,'fir1'),kind:'cypress' as const})),
 // The corner on the left behind the start. They stand well back from the steps of turf, with a row of small tents before them: on the
 // photographs of the afternoon the public there sits in the sun to the last row.
 ...([[-78,52,22],[-83,63,25],[-75,77,24],[-66,89,25],[-56,98,24],[-85,82,26],[-76,97,26],[-93,51,23],[-96,72,24],[-43,105,22],[-31,106,23],[-59,111,25],[-15,103,22],[-22,113,24],[-3,106,20],[4,114,22],[-37,117,24],[-71,113,26]] as const).map(([x,z,h],i)=>({...tree(x,z,h*1.36,i+60,.78,['maple1+','maple2+','oak1+','maple2+','maple1+'][i%5]),y:-.09*h})),
 // Behind the tent the limes along the road, then the gardens on its other side.
 ...row(13,i=>[-74+i*9.2+2*sin(i*2.2),-110-3.4*abs(sin(i*1.9)),18+6*abs(sin(i*2.7))]).map(([x,z,h],i)=>tree(x,z,h,i+80,.66)),...row(12,i=>[-80+i*12.6+3*sin(i*1.4),-135-6*abs(sin(i*2.3)),19+6*abs(sin(i*1.5))]).map(([x,z,h],i)=>tree(x,z,h,i+100,.7)),
 // Beyond the wall and along the top of the slope on the right, far enough back that no crown grows through a tent.
 ...([[42.4,-80,26],[52,-79,24],[55.4,-70,25],[62,-76,22],[60,-90,20],[70,-66,24],[36.4,-88,24],[36,-97,25],[40.6,-96,22],[24.6,-99,27],[16.8,-104,24],[9,-108,25],[46,-101,22],[66,-55,14],[76,-48,15]] as const).map(([x,z,h],i)=>tree(x,z,h,i+120)),
 // Past the start one oak as old as the park, broader than it is high, then sky, then lower ones farther off (photographs 2387, 0320, 0338).
 ...([[86,-29.5,24.5,.80],[84.4,-24.6,20.2,.86],[85.2,-35.2,19.6,.88],[88.4,-31.8,23.2,.80],[83.2,-29.8,16.4,1.12],[95,-16.5,17.4,.92],[93.6,-12.6,14.8,1.0],[97.4,-20.4,14.2,.98],[96,-9,16.2,.96],[97,-1,17.2,.90],[84,9.5,21,.84],[82,18,20,.80],[81,27,22,.78],[83,37,21,.80],[82,46,20,.84],[84,55,22,.76],[82,63,19,.82],[96,-43,14.8,.94],[98,-52,16,.88]] as const).map(([x,z,h,w],i)=>({...tree(x,z,h,i+140,w,i%3===1?'maple2+':'maple1+'),y:-.10*h,tint:.78+.2*abs(sin(i*2.1))})),...row(14,i=>[107+6*sin(i*1.8)+(i%2)*7,-58+i*9.6+3*sin(i*2.9),(i<7?12.5:19)+5*abs(sin(i*2.6))]).map(([x,z,h],i)=>tree(x,z,h,i+160)),
 // Hazel and young beech close the gap under their crowns: from the ring one sees no trunk over the heads of the public.
 ...row(19,i=>[77.5+2.4*sin(i*2.1)+(i%3)*1.6,-60+i*6.1+1.4*sin(i*1.7),7.6+3.4*abs(sin(i*2.3))]).map(([x,z,h],i)=>tree(x,z,h,i+300,1.02,i%2?'maple1+':'maple2+')),
 ...([[54,66,18],[64,58,20],[72,72,19],[58,82,21],[44,90,18],[26,92,17],[36,104,20],[78,86,22],[60,100,20]] as const).map(([x,z,h],i)=>tree(x,z,h,i+180))]
// Terraces of dark brick with red roofs beyond the far right corner, villas in the gardens over the road.
const land:Partial<Land>={plants:trees,mark:()=>undefined,keep:(x:number,z:number)=>!(x>-94&&x<88&&z>-112&&z<98),town:(b:Building)=>{const t=abs(round(b.p[0]*7+b.p[1]*3))%10;return b.k===0||b.k===1||b.k===8?{...b,c:t<5?'#7d4a3a':t<8?'#e6e1d4':'#94604a',rc:t<6?'#8a4632':'#5a5653'}:b}}
export const hamburg={fair:null,whole:build,land}
