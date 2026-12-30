// Barcelona: the Olympic ring of the Real Club de Polo on the days when the Nations Cups of the year are decided. Measured on the
// aerial picture of the Institut Cartografic, the stands and the boards on pictures of the show; docs/venues/barcelona.md has the
// sizes. The gate under the big screen is at +z in the corner on the left, the new grandstand with its roof of timber on the
// right, the white canopies at the end with the gate, the blue stands and the poplars on the left, the stone pines of the drive ahead.
import * as T from 'three'
import {aloft} from './real/aloft'
import {inside,type Corner} from '../../content/small'
import type {Plant} from '../groves'
import type {Pony} from '../village'
import {hedgerow,type Hedge} from '../nature/hedge-face'
import {leafHedge,type Clipped} from './real/leaf-hedge'
import {thicket,type Shrub} from './real/thicket'
import {lamp} from '../bulbs'
import type {P3} from './body'
import {herd} from './far-end'
import {Face} from './joinery'
import {lot,washed} from './lived'
import type {Work} from './parts'
import type {Building} from '../estate'
import type {Setting} from './places'
import {barrier,facing} from './real/bits'
import {cabin,castWall} from './real/cabins'
import {truck} from './real/trailer-truck'
import {cars,lane} from './real/cars'
import {bushes,clipped,inTheRing,planting} from './real/olimpica'
import {clock,fill,sans,serif,sign,slope,word,type Pen} from './real/craft'
import {hallScreen} from './real/screen'
import {townLamps,type Lit} from './real/town-lamps'
import {curtain,deck,dining,front,hall,handrail,lattice,parasol,skin,stairs,tied} from './real/marquee'
import {along,ribbon,type Panel} from './real/ribbon'
import {cable,crewCorner,edge,gear,mike,press,ramp,remote,speaker,steward,tap,tv,type Put} from './real/ringside'
import {today,type Stage} from './real/stage'
import {lampBar,lenses,scaffoldStand,type Lens} from './real/truss'
import {mound,turfed} from './sward'
import {atHome,aside,flat,outlineOf,slabs,under,yard,type Lid} from './real/yard'
import {clubHouses,polo} from './real/polo-grounds'
import {towers,type Tower} from './real/towers'
import {boardsAt} from './sponsors'
import {paint} from './surfaces'
import {passers} from './real/ways'

const {sin,cos,PI,max,min,round,floor,ceil,abs,hypot}=Math
const navy='#1d2a57',graphite='#273052'
const cream=()=>paint('render',0xece7db),mint=()=>paint('steel',0xc2d0cb),timber=()=>paint('timber',0xc09762),white=()=>paint('steel',0xefeee8),zinc=()=>paint('sheet',0x8b9399),step=()=>paint('concrete',0xc6beaf),alu=()=>paint('zinc',0xaeb4b6)
const grey=(t:number):P3=>[t,t,t]
const steps=(a:number,b:number,n:number)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)

// ---------------------------------------------------------------- the cloth of the final
// Dark blue print that hangs under every stand: the name of the cup, the town, and between them a band of thin lines, gold on one
// side and violet on the other, twisted once. On the terrace of the clubhouse it is a metre high, the names run along the top edge and
// the bands rise under them as low hills (0246).
const hill=(c:Pen,x:number,y:number,w:number,h:number,turn:boolean)=>{for(let i=0;i<34;i++){const t=i/33,g=turn?1-t:t;c.strokeStyle=`hsl(${g<.55?43-g*16:236-30*g} ${g<.55?76:46}% ${g<.55?62-g*20:34+g*22}% / .9)`;c.lineWidth=max(1,h*.011);c.beginPath();c.moveTo(x+w*.34*t,y+h);c.bezierCurveTo(x+w*(.10+.30*t),y+h*(.10+.52*t),x+w*(.66-.10*t),y+h*(.02+.30*t),x+w*(1-.10*t),y+h);c.stroke()}}
const twist=(c:Pen,x:number,y:number,w:number,h:number)=>{for(let i=0;i<30;i++){const t=i/29,a=x+w*.06+w*.30*t,e=x+w*.94-w*.30*t;c.strokeStyle=`hsl(${t<.5?44-t*20:262-20*t} ${t<.5?78:52}% ${t<.5?58-t*18:46+t*14}% / .85)`;c.lineWidth=max(1,h*.012);c.beginPath();c.moveTo(a,y+h);c.bezierCurveTo(a+w*.10,y+h*.45,e-w*.10,y+h*(.75-.2*t),e,y);c.stroke()}}
function band(k:Work,f:Face,u0:number,u1:number,v0:number,v1:number,o:number){
 if(v1-v0>.95||v0>2.5&&v1<4){const n=max(1,round((u1-u0)/5.4)),w=(u1-u0)/n;for(let i=0;i<n;i++){const j=i&1;sign(k,f,'cloth of the terrace '+j,u0+i*w,u0+(i+1)*w-.02,v0,v1,o,(c,W,H)=>{fill(c,W,H,'#24336a');hill(c,W*(j?.02:.06),H*.34,W*.36,H*.66,!!j);hill(c,W*(j?.55:.50),H*.38,W*.40,H*.62,!j);for(let i=0;i<12;i++){c.strokeStyle=`rgba(${88+3*i},${72+3*i},${170-4*i},.85)`;c.lineWidth=max(1,H*.012);const x=W*(j?.415:.435),q=1-i/14;c.beginPath();c.moveTo(x,H);c.bezierCurveTo(x-W*.004,H*(1-.80*q),x+W*.05,H*(1-.92*q),x+W*(.03+.06*q),H);c.stroke()};c.fillStyle='#24336a';c.globalAlpha=.55;c.fillRect(0,0,W,H*.36);c.globalAlpha=1;word(c,'COPA DE LES NACIONS',W*.28,H*.20,H*.155,'#eef0f2',sans,'600',.06);word(c,'BARCELONA FINAL',W*.76,H*.20,H*.155,'#dfe2ea',sans,'500',.06)},76)}
  k.b.quad(alu(),f.at(u0,v1,o-.03),f.at(u1,v1,o-.03),f.at(u1,v1,o+.01),f.at(u0,v1,o+.01));return}
 const n=max(1,round((u1-u0)/7.4)),w=(u1-u0)/n;for(let i=0;i<n;i++){const j=(i+round(f.x))&1;sign(k,f,'cloth of the final '+j,u0+i*w,u0+(i+1)*w-.02,v0,v1,o,(c,W,H)=>{fill(c,W,H,graphite);twist(c,W*(j?.02:.78),0,W*.20,H);word(c,j?'BARCELONA':'COPA DE LES NACIONS',W*(j?.42:.30),H*.53,H*(j?.50:.42),'#eef0f2',sans,'600',.08);word(c,j?'FINAL':'BARCELONA',W*(j?.78:.66),H*.53,H*.36,'#c9cbd4',sans,'500',.10)},70)}
 k.b.quad(alu(),f.at(u0,v1,o-.03),f.at(u1,v1,o-.03),f.at(u1,v1,o+.01),f.at(u0,v1,o+.01))
}
// Two rows of chairs on a floor, the people of the boxes on them.
// `tables`: they sit in twos to fives round small tables and leave stretches of the wall free between them, as at lunch (0246).
function chairs(k:Work,f:Face,u0:number,u1:number,v:number,o0:number,rows:number,full:number,seed:number,tone=0xd9cba4,suits=.42,tables=false){
 const r=(i:number,j:number)=>lot([seed,i,j]),pitch=k.low?1.22:.61;for(let j=0;j<rows;j++)for(let u=u0+.5;u<u1-.3;u+=pitch){const i=round(u*20);if((floor((u-u0)/6.1)+.5)*6.1+u0-u<.5&&(floor((u-u0)/6.1)+.5)*6.1+u0-u>0)continue;if(tables){const w=3.35,g=floor((u-u0)/w),q=(u-u0)/w-g,wide=.36+.52*r(g,j+31),off=(1-wide)*r(g,j+33);if(r(g,j+35)<.10||q<off||q>off+wide)continue
   const p=f.at(u+.10*(r(i,j)-.5),v,o0-.42-.34*r(i,j+3)),turn=(off+wide/2-q)*1.5+.35*(r(i,j+4)-.5);k.seats.push([...p,f.yaw+turn,tone,.92]);if(r(i,j+8)<full)k.person(p[0],p[1],p[2],true,f.yaw+turn,r(i,j+16)<suits?'loge':undefined);continue}
  const p=f.at(u+.08*(r(i,j)-.5),v,o0-.5-.92*j);k.seats.push([...p,f.yaw+.2*(r(i,j+4)-.5),tone,.92]);if(r(i,j+8)<full*(.7+.4*sin(u*.5+j)**2))k.person(p[0],p[1],p[2],r(i,j+12)>.06,f.yaw,r(i,j+16)<suits?'loge':undefined)}
}

// ---------------------------------------------------------------- the grandstand
// One roof of timber, 120 m long, lies over everything the club built new: it rises to the ring and stands on thin white posts.
// Under it lie three floors with chairs, a cream wall with the name of the show, a gallery over it, and glass.
const club={a:[37,-56.5] as Corner,c:[30.8,60] as Corner}
const clubFace=(k:Work)=>{const q=facing(k.b,club.a,club.c);return new Face(k.b,...q.f.at(q.L/2,0,0),q.yaw)}
// Terracotta on the parapet of the roof terrace; `planting` puts the laurels in.
const pot=(f:Face,i:number):P3=>f.at(-45+3.9*i+.5*(lot([i,3,243])-.5),7.38,-10.63)
// The parapets of the new floors: sheets of milky glass set edge to edge in a rail of white steel, and in front of the lowest a counter for the plates.
function glassy(k:Work,f:Face,u0:number,u1:number,v:number,o:number,h:number){
 const G=paint('steel',0xd9e4e0),W=white(),n=max(1,round((u1-u0)/(k.low?6:1.62))),w=(u1-u0)/n;for(let i=0;i<n;i++)washed(k.b,grey(.94+.09*lot([i,round(v*9),271])),()=>f.box(G,u0+i*w+.012,u0+(i+1)*w-.012,v+.06,v+h,o-.012,o+.012,''))
 f.box(W,u0,u1,v,v+.07,o-.05,o+.05,'b');f.box(W,u0,u1,v+h,v+h+.045,o-(h<.5?.42:.035),o+.035,'lr')
}
// A rider at the gate looks up at the lowest floor: it lies more than three metres over the sand (0246, 0270), and the slats under it stand clear of the
// hedge. The posts of the roof stand 4.3 m apart, just behind the printed cloth; one bay between them is left open for the steps.
const ground0=3.20,entry=3.94,gap=2.15,bay=4.3
const posts=()=>Array.from({length:28},(_,i)=>gap+bay*(i-14))
function terraces(k:Work){
 const {b,low}=k,f=clubFace(k),C=cream(),M=mint(),S=step(),floors=[[ground0,-3.1,-5.6],[ground0+.38,-5.6,-8.4],[entry,-8.4,-10.7]] as const
 f.box(S,-60,58,-.05,.05,-11,-1.7,'b')
 for(const [a,c] of [[-54,-gap],[gap,54.5]] as const){
  // Slats of grey-green metal close the space below the floors, the printed cloth hangs over them.
  if(low)f.sheet(paint('steel',0x99a195),a,.08,c,2.90,-3.05);else{f.sheet(paint('steel',0x3f463e),a,.08,c,2.90,-3.13);for(let u=a+.05;u<c;u+=.17)washed(b,grey(.92+.12*lot([round(u*9),3,31])),()=>f.box(paint('steel',0x959d8d),u,u+.105,.06,2.82,-3.10,-3.03,'kbt'))}f.box(paint('steel',0xd3d8d2),a,c,2.82,2.92,-3.14,-2.98,'k')
  band(k,f,a,c,2.94,3.78,-3.02)
  // The second floor has a low wall in front, painted the pale green of the whole terrace; one leans on it.
  floors.forEach(([v,o0,o1],j)=>{f.box(S,a,c,v-.16,v,o1,o0,'kb');if(j===1)f.box(M,a,c,floors[0][0],v+.64,o0-.12,o0,'b');else f.box(C,a,c,j?floors[j-1][0]:0,v-.14,o0-.06,o0,'kbt');if(!j)glassy(k,f,a,c,v,o0-.05,.46);if(j<2)chairs(k,f,a,c,v,o0-.35,1,[.97,.94][j],240+j+(a<0?0:9),undefined,undefined,true);else for(let i=0;i<(low?4:11);i++){const r=(q:number)=>lot([i,q,a<0?250:251]);k.person(...f.at(a+1+(c-a-2)*r(1),v,o0-.5-1.2*r(2)),false,-PI/2+(r(3)<.7?.6*(r(4)-.5):6*r(4)),r(5)<.5?'loge':undefined)}})
  for(const u of [a,c]){f.box(M,u-.07,u+.07,0,3.78,-4.15,-3.1,'b');f.box(M,u-.07,u+.07,0,ground0+1.02,-8.4,-4.15,'b')}f.box(paint('steel',0xf0f0ea),a<0?c-.16:a-.16,a<0?c+.16:a+.16,0,2.94,-3.2,-2.96,'b')
 }
 // The white gate in the gap of the hedge: three lengths of rail with crossed bars, somebody always leans on it.
 {const g=new Face(b,...f.at(-2.55,0,-1.22),f.yaw),W=white();for(let i=0;i<3;i++){const u=-2.55+1.7*i;g.box(W,u-.04,u+.04,0,1.36,-.04,.04,'b');for(const v of [.32,1.30])g.box(W,u,u+1.7,v-.03,v+.03,-.03,.03,'');b.pipe(W,[g.at(u,.34,0),g.at(u+1.7,1.29,0)],.02,5);b.pipe(W,[g.at(u+1.7,.34,0),g.at(u,1.29,0)],.02,5)}g.box(W,2.51,2.59,0,1.36,-.04,.04,'b')}
 // The steps in the open bay climb in one go from the gate past the printed cloth, so that whoever stands on them is seen over the hedge from the
 // knees up; behind the low wall in the left half of the bay they are only half as wide (0246).
 const go=.225,rise=.170,foot=-1.55,turn=-4.25,tread=(o:number)=>min(entry,rise*max(0,floor((foot-o)/go)+1)),w=gap-.08,G=paint('steel',0xaab0a2),Q=paint('steel',0xd9ddd6)
 for(let i=0;rise*(i+1)<entry;i++){const o=foot-go*i,left=o>turn?-w:-.35;f.box(S,left,w,i?rise*i-.02:0,rise*(i+1),o-go,o,'kb');if(!low)washed(b,grey(.80),()=>f.box(S,left,w,rise*(i+1)-.028,rise*(i+1)-.002,o,o+.012,'kb'))}
 const top=foot-go*ceil(entry/rise-1);f.box(S,-.35,w,entry-.16,entry,-10.7,top,'b');f.box(S,-w,-.35,entry-.16,entry,-10.7,-8.7,'b');f.box(S,-w,-.47,ground0+.22,ground0+.38,-8.7,turn-.12,'b')
 f.box(M,-w,-.35,0,ground0+1.02,turn-.12,turn,'b');f.box(M,-.47,-.35,1.6,ground0+1.02,-8.7,turn-.12,'')
 for(const [u,o] of [[-w+.04,-3.05],[w-.04,turn]] as const)handrail(k,[f.at(u,.06,foot-.05),f.at(u,tread(o),o)],.96,Q,low?1.2:.125,[1]);handrail(k,[f.at(w-.04,tread(turn),turn),f.at(w-.04,entry,top)],.96,Q,low?1.2:.125,[1])
 for(const [u,o,sits,to] of [[-1.35,-3.95,0,.5],[-.40,-3.72,0,.9],[-1.72,-2.95,1,.4],[1.05,-4.75,0,.2],[1.70,-4.35,0,-.5],[1.15,-2.25,1,-.2],[.35,-5.65,0,-2.6],[1.0,-7.2,0,.1]] as const)k.person(...f.at(u,tread(o)-(sits?.16:0),o),!!sits,-PI/2+to)
 for(const [u,o] of [[-3.75,-1.62],[-3.15,-1.70],[-1.5,-4.85],[-.9,-4.78]] as const)k.person(...f.at(u,o<-4?ground0+.38:0,o),false,-PI/2+.4*(lot([round(u*9),4,241])-.5))
}
function clubhouse(k:Work,s:Stage){
 const {b,low}=k,f=clubFace(k),C=cream(),W=white(),G=paint('glass',0x323f46),S=step()
 // The white wall behind the chairs. Left of the stairs it is laid with gaps, a brick and a hole by turns; right of them the club has its shield and its name.
 const wall=paint('render',0xf4f2ec),dust=(c:Pen,w:number,h:number,dots:number)=>{fill(c,w,h,'#f8f6f1');for(let i=0;i<260;i++){c.fillStyle=`rgba(${i%2?'120,112,98':'255,252,244'},.022)`;c.fillRect(w*lot([i,1,242]),h*lot([i,2,242]),w*.05,h*.10)}
  // Brick under many coats of white: a course every seven centimetres, the joints half filled with paint, a brick here and there duller.
  const q=dots*.074,m=dots*.25;for(let j=0;j*q<h;j++){c.fillStyle='rgba(96,92,84,.20)';c.fillRect(0,j*q,w,max(1,q*.13));for(let i=0;(i-.5)*m<w;i++){const x=(i-(j%2?.5:0))*m,t=lot([i,j,248]);c.fillStyle='rgba(96,92,84,.15)';c.fillRect(x,j*q,max(1,q*.12),q);if(t<.16){c.fillStyle=t<.08?'rgba(108,102,90,.06)':'rgba(255,255,255,.35)';c.fillRect(x,j*q+q*.13,m,q*.87)}}}}
 washed(b,[1.5,1.5,1.53],()=>{f.box(wall,-54,-9,3.4,6.36,-11.1,-10.75,'b');f.box(wall,9,31,3.4,6.36,-11.1,-10.75,'b')});for(const [a,c] of [[-54,-38.4],[-29.2,-27.4],[-15.5,-9],[9,20],[20,31]] as const)sign(k,f,'painted brick '+a,a,c,3.42,6.34,-10.742,(c_,w,h)=>dust(c_,w,h,64),64)
 sign(k,f,'wall with gaps',-27.4,-15.5,4.10,6.32,-10.735,(c,w,h)=>{dust(c,w,h,118);const n=round(2.22/.101),m=round(11.9/.25);for(let j=0;j<n;j++)for(let i=0;i<m;i++){const x=(i+(j%2?.5:0))*w/m,y=j*h/n,t=lot([i,j,247]);c.fillStyle=`rgba(${38+30*t|0},${36+28*t|0},${32+24*t|0},.88)`;c.fillRect(x+w/m*.21,y+h/n*.26,w/m*.58,h/n*.50);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x+w/m*.21,y+h/n*.76,w/m*.58,h/n*.09)}},118)
 sign(k,f,'name on the wall',-9,9,entry,6.3,-10.74,(c,w,h)=>{dust(c,w,h,56)
  // Our shield, in the place of theirs: four fields, a crown of five points over it.
  const x=w*.152,y=h*.36,q=h*.13;for(const [i,p] of ['#a8842c','#8d2430','#8d2430','#a8842c'].entries()){c.fillStyle=p;c.fillRect(x-q+(i%2)*q,y-q*.9+(i>>1)*q,q-1,q-1)}c.fillStyle='#a8842c';c.beginPath();c.moveTo(x-q,y-q);for(let i=0;i<5;i++)c.lineTo(x-q+q*2*(i+.5)/5,y-q*(i%2?1.35:1.75));c.lineTo(x+q,y-q);c.fill();c.beginPath();c.arc(x,y+q*1.1,q*.9,0,PI);c.fillStyle='#5b2a34';c.fill()
  c.fillStyle='#26282c';c.textAlign='left';c.textBaseline='middle';c.font=`700 ${h*.098}px ${sans}`;['Reial Club','de Polo','de Barcelona'].forEach((t,i)=>c.fillText(t,w*.178,h*(.265+.108*i)))},56)
 // On the left the gallery lies behind the wall; from the bay beside the steps on it comes forward to the posts, on a white beam, and people stand along its edge.
 const G0=-gap-bay,tin=paint('sheet',0x3c4147),blue=paint('sheet',0x55616d),rail=(m:ReturnType<typeof paint>,a:number,c:number,o:number)=>{f.box(m,a,c,6.40,7.32,o-.15,o,'b');if(!low)for(let u=a+.1;u<c;u+=.15)f.box(m,u,u+.07,6.42,7.30,o,o+.035,'kbt');f.box(W,a,c,7.32,7.38,o-.20,o+.06,'')}
 f.box(C,-54,G0,6.2,6.42,-15,-10.8,'b');rail(tin,-54,-11.6,-10.60);rail(tin,-10.2,G0,-10.60)
 f.box(C,G0,31,6.24,6.42,-15,-3.95,'b');f.box(W,G0,31,6.14,6.44,-3.97,-3.80,'b');f.box(W,G0-.02,G0+.14,6.14,6.44,-10.7,-3.8,'b');rail(blue,G0,31,-3.84)
 // The way up is a stair of dark steel along the wall, closed at the side with upright slats.
 {const D=paint('steel',0x3a4046),u0=-15.9,u1=-11.6,o=-9.95;stairs(k,f.at(u0,entry,o),f.at(u1,6.42,o),1.25,D,D);f.box(D,u1,u1+1.4,6.26,6.42,-10.7,-9.3,'b');if(!low){for(let u=u0+.05;u<u1;u+=.145){const v=entry+(6.42-entry)*(u-u0)/(u1-u0);f.box(D,u,u+.085,max(entry,v-.34),v+1.0,-9.30,-9.27,'kbt')}for(let u=u1;u<u1+1.4;u+=.145)f.box(D,u,u+.085,6.26,7.42,-9.30,-9.27,'kbt')}else f.box(D,u1,u1+1.4,6.42,7.42,-9.3,-9.27,'')}
 sign(k,f,'horse of leaves',-38.4,-29.2,4.0,6.34,-10.735,(c,W_,H)=>{dust(c,W_,H,90);const w=W_*2.8/9.2,h=H*1.82/2.34;c.translate(W_*3.2/9.2,H*.05)
  c.strokeStyle='#7a5a3a';c.lineWidth=h*.022;c.beginPath();c.ellipse(w*.60,h*.52,w*.24,h*.43,.05,0,2*PI);c.stroke();c.lineWidth=h*.012;c.beginPath();c.ellipse(w*.62,h*.52,w*.225,h*.405,.05,0,2*PI);c.stroke()
  const spots:[number,number,number][]=[[.27,.16,.05],[.25,.24,.06],[.30,.27,.05],[.27,.33,.07],[.30,.42,.09],[.34,.50,.10],[.41,.53,.10],[.48,.52,.10],[.54,.55,.10],[.30,.60,.06],[.28,.69,.045],[.31,.77,.04],[.29,.85,.035],[.55,.66,.07],[.58,.76,.05],[.55,.85,.04],[.61,.60,.05],[.66,.68,.05],[.68,.78,.045]]
  for(const [i,[x,y,r]] of spots.entries())for(let j=0;j<46;j++){const a=lot([i,j,1])*7,d=r*Math.sqrt(lot([i,j,2]))*1.15,t=lot([i,j,3]);c.fillStyle=`rgb(${28+44*t|0},${48+62*t|0},${24+26*t|0})`;c.beginPath();c.ellipse(w*x+cos(a)*d*h,h*y+sin(a)*d*h,h*.020,h*.010,a*3,0,7);c.fill()}},90)
 // Green signs over the ways out, a lamp on an arm.
 for(const u of [-9.2,-31,14.2])f.box(paint('steel',0x1f7a4a),u,u+.34,4.62,4.80,-10.74,-10.70,'b')
 f.box(paint('steel',0x3b3f43),-4.35,-3.35,entry,6.02,-10.76,-10.71,'b');f.box(G,-4.27,-3.43,entry+.06,5.95,-10.71,-10.69,'kb')
 for(let i=0;i<9;i++){const p=pot(f,i);b.turn(paint('render',0xb8683f),p[0],p[2],[[.13,p[1]-.04],[.18,p[1]+.28],[.15,p[1]+.28]],low?6:9);}
 stairs(k,f.at(39.6,entry,-10.2),f.at(31.8,6.45,-10.2),1.6,S,C)
 // A row stands or sits along the edge, more of them behind.
 chairs(k,f,G0+.3,30.6,6.44,-4.35,2,.72,246)
 for(let i=0;i<(low?14:52);i++){const r=(j:number)=>lot([i,j,244]);k.person(...f.at(G0+.6+36*r(1),6.44,-4.28-(r(2)<.45?.05*r(5):2.4+3.4*r(5))),false,-PI/2+(r(3)<.7?.5*(r(4)-.5):6*r(4)),'loge')}
 for(let i=0;i<(low?16:62);i++){const r=(j:number)=>lot([i,j,249]);k.person(...f.at(-53+46*r(1),6.44,-11.2-2.4*r(2)**1.6),false,-PI/2+(r(3)<.7?.5*(r(4)-.5):6*r(4)),'loge')}
 front(k,f,-54,31,6.45,10.6,-14.8,W);sign(k,f,'cloth in the gallery',-36,-22,6.75,8.85,-14.62,(c,w,h)=>{fill(c,w,h,'#161d33');twist(c,w*.04,0,w*.22,h);twist(c,w*.74,0,w*.94,h);word(c,'BARCELONA',w*.48,h*.52,h*.34,'#e9ebf2',sans,'500',.10)},40);f.box(C,-54.3,-54,0,10.6,-30,-10.75,'')
 // To the right two floors between white pillars.
 f.box(C,31,54,6.1,6.6,-14.8,-11,'b');front(k,f,31,50,3.5,6.1,-11.6,W);front(k,f,31,50,6.6,10.4,-12.0,W);for(let u=31;u<=50.1;u+=3.17)f.box(W,u-.17,u+.17,3.4,10.6,-11.3,-10.95,'b');f.box(C,50,57,0,10.7,-15,-10.95,'b')
 // What has climbed up the end wall in two summers.
 const ivy:Hedge[]=[],w=low?.62:.30;for(let u=50.9,i=0;u<56.7;u+=w,i++){const r=(j:number)=>lot([i,j,246]),h=7.3*Math.exp(-(((u-55.1)/2.3)**2))+.45*sin(u*2.6)+.35*r(1),deep=.16+.05*r(2),a=f.at(u,0,-10.95+deep/2),c=f.at(u+w*1.1,0,-10.95+deep/2);if(h>.5)ivy.push([a[0],a[2],c[0],c[2],0,h,deep])}hedgerow(aside(s),ivy,low)
 // Behind: plain walls and two more roofs, which one sees from the air and from the pool.
 f.box(C,-46,52,0,9.9,-32,-15.1,'b');f.box(C,12,30,0,7.2,-52,-32,'b');slope(k,f,-47,52.5,[-13.6,10.75],[-22,12.1],zinc(),timber(),{rib:.7,edge:W});slope(k,f.turned(0,0,-22,PI),-52.5,47,[11,9.9],[0,12.1],zinc(),timber(),{rib:.7,edge:W});f.box(zinc(),11.6,30.4,7.2,7.45,-52.4,-32,'b')
}
function bigRoof(k:Work,s:Stage){
 // By day the sun never comes under it: the boards are a dim brown, lightest where the sand throws light up at them (0270).
 const day=!s.night&&!s.evening,{b,low}=k,f=clubFace(k),T_=day?paint('timber',0x7a6750):timber(),W=white(),at=(o:number)=>11.5+(o+2.1)*.05
 slope(k,f,-61,59.5,[-2.1,11.5],[-13.5,at(-13.5)],zinc(),paint('timber',day?0xb39b7c:0xcba673),{rib:.55,edge:W,deep:day?[.74,.34]:undefined})
 // Awnings of corrugated metal hang from the edge over the half that has the evening sun, one to a bay and each a little askew. The bay with the mast in it has none (0270).
 const awn=paint('sheet',0xb3bfc7),P=posts();P.forEach((u,i)=>{if(u<-58||u>-7||i===10)return;const t=.03*(lot([i,1,248])-.5),y1=11.40,y0=9.90+t,o0=-2.62+t,a=u+.06,c=u+bay-.06,n=low?1:23,w=(c-a)/n;b.quad(awn,f.at(c,y0,o0-.05),f.at(a,y0,o0-.05),f.at(a,y1,-2.27),f.at(c,y1,-2.27));for(let j=0;j<n;j++){const q=low?0:j&1?.03:0,x=a+j*w;washed(b,grey(j&1?1.04:.90),()=>b.quad(awn,f.at(x,y0,o0+q),f.at(x+w,y0,o0+q),f.at(x+w,y1,-2.22+q),f.at(x,y1,-2.22+q)))}f.box(W,a,c,y0-.03,y0+.03,o0-.05,o0+.05,'')})
 // Beams of glued spruce, posts of white steel, and struts from one to the other.
 for(const u of P)for(const e of low?[0]:[0,bay/2])if(u+e<59)b.bar(T_,f.at(u+e,at(-2.5)-.42,-2.5),f.at(u+e,at(-13.2)-.40,-13.2),.14,.44)
 for(const u of P){if(u>59)continue;for(const [o,y,g] of [[-3.62,abs(u)<54.6?ground0:0,.10],[-10.35,6.42,.09]] as const){const top=at(o)-.5;f.box(W,u-g,u+g,y,top,o-.018,o+.018,'b');for(const e of [-1,1])f.box(W,u+e*g-.012,u+e*g+.012,y,top,o-g,o+g,'b')};if(!low){b.pipe(W,[f.at(u,9.6,-3.66),f.at(u,at(-6.2)-.55,-6.2)],.045,5);b.pipe(W,[f.at(u,9.4,-10.3),f.at(u,at(-7.8)-.55,-7.8)],.045,5)}}
 for(const o of [-3.62,-10.35])b.bar(T_,f.at(-60,at(o)-.75,o),f.at(59.4,at(o)-.75,o),.18,.24)
 // Three fields of solar cells.
 for(const [a,c] of [[-20,1],[3,23],[25,46]] as const){const cell=paint('glass',0x18233a);for(let u=a;u<c;u+=low?7:1.05)b.quad(cell,f.at(u+.02,at(-4.8)+.12,-4.8),f.at(min(c,u+(low?7:1.03)),at(-4.8)+.12,-4.8),f.at(min(c,u+(low?7:1.03)),at(-9.6)+.12,-9.6),f.at(u+.02,at(-9.6)+.12,-9.6))}
 for(let i=0;i<(low?10:39);i++)lamp(s.root,...f.at(-57+(low?12:6)*(low?i:floor(i/2)),at(i%2?-8.4:-5.2)-.24,i%2?-8.4:-5.2),.16,.06,.16)
 if(s.night||s.evening)s.root.add(ceiling(f,at,low,s.night?1:.4))
}
// After dark the boards under the roof are lit from the rows of lamps between the beams, and from the lit wall of the clubhouse.
function ceiling(f:Face,at:(o:number)=>number,low:boolean,share:number){
 const us=steps(-60.5,59,low?40:120),os=steps(-13.4,-2.2,low?5:12),pos:number[]=[],col:number[]=[],idx:number[]=[],n=os.length
 us.forEach((u,i)=>os.forEach((o,j)=>{
  pos.push(...f.at(u,at(o)-.17,o));let l=.15+.12*Math.exp(-(((o+3)/5)**2));for(const [q,z] of [[-57,-5.2],[-57,-8.4]] as const){const d=((u-q+3)%6+6)%6-3;l+=.62*Math.exp(-(d*d)/2.6-((o-z)**2)/3.4)}
  l*=share*(.90+.2*lot([i,j,31]));col.push(l*.86,l*.52,l*.235);if(i&&j){const a=(i-1)*n+j-1;idx.push(a,a+n,a+1,a+1,a+n,a+n+1)}
 }))
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));m.name='Lit boards of the roof';return new T.Group().add(m)
}

// ---------------------------------------------------------------- the white canopies
// Six floors under sails of white cloth, behind the hedge at the end with the gate. White rails with crossed laths in front of each.
function canopies(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,-.6,0,62.6,PI),L=21.4,C=paint('canvas',0xd8cdb8),W=white(),v=(j:number)=>1.75+.62*j,D=2.25
 curtain(k,f,-L,L,.03,.92,-.02,paint('canvas',0xcfc6b2),2.4);band(k,f,-L,L,.92,1.76,.03)
 for(let j=0;j<6;j++){f.box(paint('fibre',0x8f8676),-L,L,v(j)-.10,v(j),-D*(j+1),-D*j,'b');f.sheet(C,-L,v(j)-.60,L,v(j)-.08,-D*j-.02);lattice(k,f,-L,L,v(j),-D*j-.06,1.0);chairs(k,f,-L+.4,L-.4,v(j),-D*j-.30,2,[.78,.88,.84,.80,.66,.5][j],260+j)}
 // The cloth: a fold up at every post, a fold down between them, and the edge cut in a bow.
 const n=5,pitch=2*L/n,fold=(u:number)=>{const t=((u+L)/pitch)%1;return abs(t-.5)*2},h=(u:number,o:number)=>9.1+.085*(2.4-o)+1.55*fold(u)**1.15-.35*sin(PI*min(1,max(0,(2.4-o)/18)))*(1-fold(u))
 skin(k,f,{us:steps(-L-1.2,L+1.2,low?10:40),os:steps(2.4,-15.6,low?3:8),h:(u,o)=>h(min(L,max(-L,u)),o),cloth:paint('canvas',0xf1efe8),inner:paint('canvas',0xe5dcc9)})
 for(let i=0;i<=n;i++){const u=-L+pitch*i;for(const o of [-.35,-14.2]){const top=h(u,o);b.pipe(W,[f.at(u,0,o),f.at(u,top-1.0,o)],.13,low?6:10);for(const [a,e] of [[-1.7,1.3],[1.7,1.3],[-1.7,-1.6],[1.7,-1.6]] as const)if(abs(u+a)<=L+1)b.pipe(W,[f.at(u,top-1.1,o),f.at(u+a,h(u+a,o+e)-.06,o+e)],.05,low?4:6)}}
 // Behind the last row runs a gangway with a rail, open to the back: people lean there, and past them one sees the wall of the sports hall (0228).
 // The ends are open as well, with steps of the hirer up the side; only the scaffold under the floors hides behind net.
 const v5=v(5),A=alu(),hind=-15.0;f.box(paint('fibre',0x8f8676),-L,L,v5-.10,v5,hind,-D*6,'b');handrail(k,[f.at(-L,v5,hind),f.at(L,v5,hind)],1.1,W,1.5,[1,.72,.44,.16]);for(const e of [-1,1]){for(let j=0;j<6;j++)handrail(k,[f.at(e*L,v(j),-D*j-.05),f.at(e*L,v(j),-D*(j+1))],1.05,W,1.1,[1,.66,.33]);handrail(k,[f.at(e*L,v5,-D*6),f.at(e*L,v5,hind)],1.05,W,1.1,[1,.66,.33])
  for(let j=0;j<6;j++)f.turned(e*L,0,-D*(j+.5),e*PI/2).sheet(paint('canvas',0x8d8a80),-D/2,.03,D/2,v(j)-.10,.03);stairs(k,f.at(e*(L+.85),0,-3.4),f.at(e*(L+.85),v5,-13.8),1.3,A,A);f.box(A,e>0?L:-L-1.5,e>0?L+1.5:-L,v5-.10,v5,hind,-13.8,'')
  handrail(k,[f.at(e*(L+1.5),v5,-13.8),f.at(e*(L+1.5),v5,hind),f.at(e*L,v5,hind)],1.1,W,1.2)}
 if(!low)for(let i=0;i<=17;i++){const u=-L+2*L*i/17;b.pipe(A,[f.at(u,0,hind+.05),f.at(u,v5,hind+.05)],.024,5);if(i%3===1)b.pipe(A,[f.at(u,.2,hind+.05),f.at(min(L,u+2*L/17),v5-.2,hind+.05)],.024,5)}for(const y of [1.6,3.2])b.pipe(A,[f.at(-L,y,hind+.05),f.at(L,y,hind+.05)],.024,low?3:5)
 for(let i=0;i<(low?6:21);i++){const r=(j:number)=>lot([i,j,268]),n=1+floor(2.4*r(2)),u=(i+.8*r(1))/(low?6:21)*(2*L-2)-L+1;for(let j=0;j<n;j++)k.person(...f.at(u+.55*j,v5,-14.62+.3*r(j+5)),false,f.yaw+(r(3)<.6?0:PI)+.7*(r(j+9)-.5),r(j+12)<.4?'leans':'loge')}
 for(let i=0;i<(low?5:20);i++)lamp(s.root,...f.at(-L+pitch*.5+(i%5)*pitch,h(-L+pitch*.5,-3)-.4,-2.6-3.4*floor(i/5)),.22,.08,.22)
}

// ---------------------------------------------------------------- the house of the guests
// Two floors at the end of the drive, stone pines over the roof: tables behind curtains below, a long balcony above.
function guests(k:Work,s:Stage){
 const {b,low}=k,q=facing(b,[-21,-62.4],[35,-59.6]),f=new Face(b,...q.f.at(q.L/2,0,0),q.yaw),L=q.L/2-1.5,W=white(),v=3.75,list=boardsAt(s.site)
 deck(k,f,{u0:-L,u1:L,d:11.5,h:.32,legs:false,top:paint('timber',0x9b8a72)});deck(k,f,{u0:-L,u1:L,d:11.5,v:v-.35,h:.35,legs:false,top:paint('timber',0x8f8271)})
 f.box(paint('canvas',0x1b2028),-L,L,.3,3.3,-9.2,-9.0,'');front(k,f,-L,L,.32,3.35,-4.6,paint('steel',0x25292e))
 const n=round(2*L/5),w=2*L/n;for(let i=0;i<=n;i++){const u=-L+i*w;f.box(W,u-.07,u+.07,.3,v+(u<13?2.7:0),-.20,-.06,'b');if(i<n)tied(k,f,u+.08,.35,3.2,-.14,1);if(i)tied(k,f,u-.08,.35,3.2,-.14,-1)}
 // Every length of the edge belongs to somebody else: dark blue, violet, blue again.
 for(let i=0;i<n;i++){const j=i%3,names=['BARCELONA',list[2].name,'COPA DE LES NACIONS'];sign(k,f,'edge of the balcony '+j,-L+i*w+.03,-L+(i+1)*w-.03,3.02,3.86,.02,(c,W_,H)=>{fill(c,W_,H,['#1b2850','#4b3591','#232a3d'][j]);word(c,names[j],W_/2,H*.54,H*[.52,.40,.40][j],'#f0f0f2',j===1?serif:sans,'600',.06)},60)}
 dining(k,f,{u0:-L+.4,u1:L-.4,o0:-.7,o1:-4.3,v:.32,rows:1,w:1.8,gap:1.3,full:.8,seed:270,round:true,stand:.08,waiters:4});dining(k,f,{u0:-L+.4,u1:L-.4,o0:-.6,o1:-9.4,v,rows:low?1:3,w:1.8,gap:1.4,full:.78,seed:271,round:true,stand:.14,waiters:6})
 handrail(k,[f.at(-L,v,-.06),f.at(L,v,-.06)],1.06,W,1.25,[1,.8,.6,.4,.2]);for(const e of [-1,1])handrail(k,[f.at(e*L,v,-.06),f.at(e*L,v,-11.4)],1.06,W,1.4)
 hall(k,f,{u0:-L-.6,u1:13,d:11.5,v,h:2.75,rise:2.0,bay:5,roof:'along',sides:'owww',inner:0xe9e6de,hem:.34});for(let i=0;i<3;i++)parasol(k,...f.at(16+3.6*i,v,-3.4-1.2*(i%2)),1.9,2.55,0xf0ede4,i+272)
 for(let i=0;i<(low?4:16);i++)lamp(s.root,...f.at(-L+2.4+3.4*i,3.2,-2.4),.3,.05,.3)
 // A cream wall stands beside it in the corner towards the grandstand, with the way for the public behind.
 stairs(k,f.at(L+1.1,0,-2.2),f.at(L+1.1,v,-9.6),1.6,alu())
}

// ---------------------------------------------------------------- the blue stands
const blues=(u:number,j:number)=>lot([floor(u*2.1),j,281])<.03?0x3b4552:lot([floor(u*2.1),j,282])<.5?0x223a78:0x294586
function blueStands(k:Work){
 const q=facing(k.b,[-33,5.4],[-30,-54]),{f}=q
 ;[[2.6,27.4,13],[31.2,q.L-.4,13]].forEach(([a,c,rows],i)=>{const p=f.at((a+c)/2,0,-2.5);scaffoldStand(k,{x:p[0],z:p[2],yaw:q.yaw,w:c-a,rows,first:2.55,up:.41,back:.84,seat:blues,full:1.28,packed:true,seed:283+i,aisles:[-(c-a)/4,(c-a)/4],plank:0x7d8184});band(k,f,a,c,1.60,2.48,-2.36)
  // Dark cloth hides the tubes from those who walk behind.
  const g=f.turned((a+c)/2,0,-2.5-rows*.84-.2,PI);curtain(k,g,-(c-a)/2,(c-a)/2,.05,4.4,0,paint('canvas',0x272c36),2.5)})
 // Farther down a small one of five rows, for the grooms and for everybody's parents.
 const g=facing(k.b,[-35.6,31],[-34.8,20]),p=g.f.at(g.L/2,0,-2.4);scaffoldStand(k,{x:p[0],z:p[2],yaw:g.yaw,w:g.L,rows:5,first:.95,up:.40,back:.84,seat:blues,full:1.05,seed:286,aisles:[0],plank:0x7d8184})
}
// The tower of the cameras and the high print with the twisted band, between the stands and the poplars.
function poplarSide(k:Work,s:Stage){
 const {b,low}=k,q=facing(b,[-34.4,17.5],[-33.6,8.5]),f=q.f,A=alu()
 f.box(paint('steel',0x1d2438),0,6.6,1.5,8.2,-2.0,-1.7,'b');sign(k,f,'high print',.08,6.52,1.58,8.12,-1.69,(c,w,h)=>{fill(c,w,h,'#23293d');twist(c,w*.18,h*.02,w*.80,h*.64);word(c,'COPA DE',w*.30,h*.70,h*.085,'#f0f1f4',sans,'700',.04);word(c,'LES NACIONS',w*.365,h*.79,h*.085,'#f0f1f4',sans,'700',.04);word(c,'BARCELONA  FINAL',w*.33,h*.90,h*.05,'#c9ccd8',sans,'500',.10)},66)
 for(const u of [.6,3.3,6.0]){b.pipe(A,[f.at(u,0,-2.2),f.at(u,7.8,-2.2)],.05,5);b.pipe(A,[f.at(u,6.2,-2.2),f.at(u,.1,-5.0)],.045,5)}
 const t=new Face(b,-37.6,0,8.0,PI/2),H=6.4;for(const u of [-1.2,1.2])for(const o of [-1.2,1.2]){b.pipe(A,[t.at(u,0,o),t.at(u,H+1.1,o)],.03,low?4:6);for(let j=0;j<3;j++)if(!low)b.pipe(A,[t.at(u,.2+j*2.1,o),t.at(u,2.2+j*2.1,-o)],.022,4)}for(let j=0;j<4;j++)for(const o of [-1.2,1.2])b.pipe(A,[t.at(-1.2,j*2.1+.2,o),t.at(1.2,j*2.1+.2,o)],.024,4);t.box(paint('timber',0x8a7f6d),-1.3,1.3,H-.06,H,-1.3,1.3,'');handrail(k,[t.at(-1.2,H,1.2),t.at(1.2,H,1.2)],1.05,A,1.2);k.person(...t.at(.1,H,-.5),false,PI/2);b.slab(paint('steel',0x15171a),...t.at(.1,H+1.45,.25),.26,.28,.7,'');b.pipe(A,[t.at(.1,H,.2),t.at(.1,H+1.3,.2)],.04,4)
 // Changing rooms with a roof of red tiles, and the high nets of the tennis courts behind them.
 const h=new Face(b,-46.4,0,43,PI/2),R=paint('brick',0xb5623f);h.box(paint('render',0xd9cdb6),-21,21,0,2.5,-3.4,0,'b');b.quad(R,h.at(-21.4,2.4,.5),h.at(21.4,2.4,.5),h.at(21.4,3.3,-1.7),h.at(-21.4,3.3,-1.7));b.quad(R,h.at(21.4,2.4,-3.9),h.at(-21.4,2.4,-3.9),h.at(-21.4,3.3,-1.7),h.at(21.4,3.3,-1.7));if(!low)for(let u=-21.2;u<21.4;u+=.42)b.bar(R,h.at(u,2.44,.5),h.at(u,3.34,-1.7),.16,.07,false);for(let i=0;i<9;i++)h.box(paint('timber',0x54483a),-18+4.4*i,-17+4.4*i,.05,2.05,0,.03,'kb')
 const N=paint('steel',0x2f5c46),M=paint('canvas',0x2c5541);for(const [x,z0,z1] of [[-45.4,-29,2],[-45.4,-58,-31]] as const){const e=new Face(b,x,0,(z0+z1)/2,PI/2),w=(z1-z0)/2;for(let u=-w;u<=w+.1;u+=3)b.pipe(N,[e.at(u,0,0),e.at(u,4,0)],.04,4);for(const y of [2.05,4])b.pipe(N,[e.at(-w,y,0),e.at(w,y,0)],.025,4);curtain(k,e,-w,w,.1,2.0,0,M,3)}
}

// ---------------------------------------------------------------- the gate
// The horses come in under the big screen: a tower of blue panels with a way through, the first six of the class on its legs.
const way={x:-31.6,z:61.1} as const,wide=7.4,tall=9.5,door=4.0
function gate(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,way.x,0,way.z,PI),B=paint('sheet',0x1e46a0),K=paint('steel',0x14171d),w=wide/2
 for(const e of [-1,1]){f.box(B,e<0?-w-.25:2,e<0?-2:w+.25,0,door,-1.5,0,'b');f.box(K,e<0?-w:2.05,e<0?-2.05:w,.05,door-.02,0,.05,'kb')
  sign(k,f,'first of the class '+e,e<0?-w+.05:2.1,e<0?-2.1:w-.05,.10,door-.08,.056,(c,W,H)=>{fill(c,W,H,'#0f1a3c');for(let i=0;i<3;i++){const y=H*(.10+.27*i),n=i+(e<0?1:4),team=(e<0?['GER','GBR','IRL']:['BRA','FRA','USA'])[i];c.fillStyle='#23408f';c.fillRect(W*.06,y,W*.88,H*.22);c.textAlign='left';c.textBaseline='middle';c.fillStyle='#fff';c.font=`700 ${H*.09}px ${sans}`;c.fillText(n+'  '+team,W*.12,y+H*.075);c.font=`500 ${H*.07}px ${sans}`;c.fillStyle='#c9d3f0';c.fillText((n<4?0:4)+'   '+(61.6+n*1.37).toFixed(2),W*.12,y+H*.16)}},80)}
 f.box(B,-w-.25,w+.25,door,tall,-1.5,0,'');f.box(K,-w,w,door+.05,tall-.3,0,.05,'k');f.box(paint('fibre',0x23262c),-2,2,door-.02,door,-1.5,0,'')
 for(const u of [-w+.3,w-.3])b.bar(alu(),f.at(u,7,-1.5),f.at(u,.2,-4.6),.14,.14);for(const u of [-w+.3,w-.3])b.slab(paint('concrete',0xb4b0a6),...f.at(u,.4,-4.4),1,.8,1,'b')
 // A white field gate stands open in it, behind it those who wait: grooms, a steward, somebody with a bucket.
 const r=(i:number,j:number)=>lot([i,j,291]),g=f.turned(2.0,0,-1.6,-1.25);for(const v of [.18,.62,1.08,1.5])g.box(white(),0,1.9,v,v+.07,-.03,.03,'');g.box(white(),0,.08,0,1.6,-.04,.04,'b');b.bar(white(),g.at(.05,.2,0),g.at(1.85,1.5,0),.05,.05)
 for(let i=0;i<(low?5:13);i++)k.person(...f.at((r(i,1)<.5?-1:1)*(1.2+.6*r(i,2)),.03,-3-9*r(i,3)),false,PI+(r(i,4)-.5)*4)
 barrier(k,[[-29.4,63],[-29.2,78]]);barrier(k,[[-34.4,63],[-36,79]])
 // Beside it the board before which every team has its picture taken.
 const p=new Face(b,-25.4,0,61.9,PI);p.box(paint('fibre',0xb9b6ac),-1.2,1.2,.2,2.7,-.045,0,'b');
 // From behind one sees the frame that holds it: tubes, a cross, two struts with a sack of sand on each foot.
 {const A=alu(),R=(u:number,v:number,o=-.075)=>p.at(u,v,o),n=low?4:7;for(const [a,c] of [[R(-1.16,.02),R(-1.16,2.68)],[R(1.16,.02),R(1.16,2.68)],[R(0,.24),R(0,2.66)],[R(-1.16,.26),R(1.16,.26)],[R(-1.16,1.45),R(1.16,1.45)],[R(-1.16,2.66),R(1.16,2.66)],[R(-1.12,.3),R(-.04,1.42)],[R(1.12,.3),R(.04,1.42)]] as const)b.pipe(A,[a,c],.022,n);for(const e of [-1,1]){b.pipe(A,[R(e*1.16,1.9),R(e*1.1,.05,-1.35)],.02,n);b.pipe(A,[R(e*1.16,.04),R(e*1.1,.04,-1.4)],.02,n);b.slab(paint('canvas',0x8a7f66),...p.at(e*1.1,.10,-1.18),.34,.15,.52,'b');b.slab(paint('canvas',0x7d745f),...p.at(e*1.08,.22,-1.14),.30,.11,.46,'b')}}
sign(k,p,'board for pictures',-1.16,1.16,.24,2.66,.006,(c,W,H)=>{fill(c,W,H,'#f0efeb');for(let y=0;y<6;y++)for(let x=0;x<4;x++){const X=W*(.14+.24*x),Y=H*(.12+.15*y);if((x+y)%2)word(c,'BARCELONA',X,Y,H*.036,'#23293d',sans,'700',.04);else{c.fillStyle='#4b3591';c.fillRect(X-W*.05,Y-H*.014,W*.10,H*.028)}}},90)
}
// The small oval of sand where they warm up, and the dry bank under the black cloth on its street side.
const warm:readonly Corner[]=[[-79,83],[-71,69],[-46,76],[-6.5,84],[-7.5,101],[-16,113],[-45,112],[-70,98]]
function behind(k:Work){
 const {b,low}=k,W=white();slabs(b,paint('fibre',0xc2b08a),warm,.03,{w:6,d:5,yaw:.35,tone:(i,j)=>grey(.94+.10*lot([i,j,292]))});slabs(b,paint('fibre',0xbfa87c),[[-35.8,60.4],[-28.2,60.4],[-27.6,80],[-40,79]],.024,{w:4,d:5,tone:(i,j)=>grey(.92+.12*lot([i,j,293]))})
 for(let i=0;i<warm.length;i++){const p=warm[i],q=warm[(i+1)%warm.length],l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/3)),at=(t:number,y:number):P3=>[p[0]+(q[0]-p[0])*t,y,p[1]+(q[1]-p[1])*t];if(i===2)continue;for(let j=0;j<n;j++)b.pipe(W,[at(j/n,0),at(j/n,1.3)],.05,low?4:6);for(const y of [.6,1.0,1.28])b.pipe(W,[at(0,y),at(1,y)],.032,low?3:5)}
 // The sports hall of the club, cast concrete without a window on this side but for a strip of glass under its roof, and the lower wall that
 // holds the bank beside it, with lamps on it (0228, 0268).
 castWall(k,new Face(b,20.5,0,93.5,PI),46,11.4,{tone:0xa9a79f,seed:2941,holes:[...Array.from({length:7},(_,i)=>({kind:'window' as const,at:-18+6*i,w:3.6,v:8.9,h:1.15,panes:4})),{kind:'door',at:-7.4,w:1.8,h:2.3},{kind:'grille',at:4.2,w:2.4,v:2.6,h:.9},{kind:'grille',at:15.6,w:1.2,v:5.8,h:.8}]});castWall(k,new Face(b,-2.6,0,99.5,-PI/2),12,11.4,{tone:0xa5a39b,seed:2942});b.quad(paint('render',0xa9a69c),[-2.6,11.3,93.6],[-2.6,11.3,118],[43.5,11.3,118],[43.5,11.3,93.6])
 for(const u of [-9.5,10.5]){const g=new Face(b,20.5+u,0,93.5,PI);b.pipe(paint('steel',0xb9bcb8),[g.at(0,11.2,.12),g.at(0,.2,.12)],.06,low?5:8)}
 cabin(k,new Face(b,27,11.3,101,PI),{w:9,d:6,h:2.2,wall:0xb9bdbb,skin:'ribs',foot:.1,machines:3,seed:2943,front:[{kind:'grille',at:-2.4,w:2.2,v:.5,h:1.2},{kind:'grille',at:1.6,w:2.2,v:.5,h:1.2}]});castWall(k,new Face(b,-8.6,0,106,PI),12,3.4,{tone:0xa9a69c,seed:2944,lamps:2})
 const c=facing(b,[-6,121],[-84,104]);curtain(k,c.f,0,c.L,2.4,5.0,0,paint('canvas',0x20252c),2.6);b.quad(paint('render',0x8a7a50),c.f.at(0,0,5),c.f.at(c.L,0,5),c.f.at(c.L,2.5,.1),c.f.at(0,2.5,.1));band(k,c.f,c.L*.3,c.L*.8,3.2,4.4,.05)
}

// ---------------------------------------------------------------- light, hedges, floors
const stands=[[37.4,-36,-.98],[36.4,-11.6,-PI/2],[33.9,45,-2.1],[-32.7,-56.6,.72],[-36.6,6.0,PI/2],[-38.4,50.5,2.2]] as const
function masts(k:Work,lens:Lens[]){
 const {b,low}=k,H=22.5;stands.forEach(([x,z,yaw],i)=>{const f=new Face(b,x,0,z,yaw),Z=paint('steel',0xb2bcc4),m=paint('steel',0xb9c0c5)
  // Three tubes of steel a foot thick that stand a stride apart and lean to each other as they go up, a ladder on the middle one, and a frame of twelve lamps (0246).
  for(const [e,g] of [[-1,0],[.05,-.85],[1,.12]] as const){b.pipe(Z,[f.at(e*1.12,0,g*1.2),f.at(e*.34,H,g*.3)],.175,low?6:12);f.box(paint('concrete',0xa8a399),e*1.12-.42,e*1.12+.42,0,.32,g*1.2-.42,g*1.2+.42,'b')}
  if(!low)for(let v=4;v<H-1;v+=.42){const t=v/H,u=.056-.022*t,o=-1.02+.76*t+.24;b.pipe(m,[f.at(u-.2,v,o),f.at(u+.2,v,o)],.014,3)}
  for(const v of [H-2.9,H-1.5,H-.1])f.box(m,-1.9,1.9,v-.05,v+.05,.12,.22,'');for(const u of [-1.85,0,1.85])f.box(m,u-.05,u+.05,H-3,H+.5,.10,.20,'');f.box(m,-.9,.9,H-3.6,H-3.52,-.7,.9,'')
  for(let j=0;j<3;j++){const p=f.at(0,H-2.6+1.4*j,.28);lampBar(k,lens,p[0],p[1],p[2],{yaw,w:3.7,n:low?2:4,aim:[-x*.2,0,z*.3],size:.60,seed:296+i*4+j})}})
}
function hedges(s:Stage){
 const o=outlineOf(s.floor,1.45),n=outlineOf(s.floor,.70),L:Clipped[]=[],h=1.52,w=.95,put=(a:Corner,b:Corner,t=h,d=w,from=.88,ends?:string)=>{L.push({a:[a[0],a[1]],b:[b[0],b[1]],h:t,w:d,from,ends})}
 put([-36.9,56.8],o[1],2.15,1.05);for(let i=1;i<o.length-3;i++)put(o[i],o[i+1],i===1?2.05:i===5?1.62:h)
 // Before the clubhouse it is as high as a rider's boot in the stirrup, with one gap at the foot of the stairs that a white gate closes (0246).
 const [p,q,e]=[o[6],o[7],[o[8][0],60.2] as Corner],on=(z:number):Corner=>[p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]),z];put(p,on(-2.8),1.98,1.05,.86,'b');put(on(1.2),q,1.98,1.05,.86,'a');put(q,e,1.98,1.05,.86)
 put([31.6,61.5],[-23.6,61.5],h,w,.05,'ab');put([-27.3,61.6],[-27.9,61.6],h,w,.05,'ab')
 // Beside the gate no boards are lit. There a second, lower hedge stands in front, behind the letters.
 put([n[0][0]-.15,57.2],[-36.35,47.2],.92,.55,.05,'ab')
 // Pittosporum: small blunt leaves with a shine, yellow green where they are new. Under the lamps one looks between them into the dark (0339).
 leafHedge(aside(s),L,s.low,{twig:'boxT',s:.23,every:.165,grain:1.35,tint:s.night?[1.28,1.56,1.36]:[2.45,2.95,2.95],skin:s.night?[1.72,1.98,2.35]:[2.30,2.75,3.35],tufts:s.night?.62:.90,seed:31,shoots:.09,name:'Hedge round the ring'})
 hedgerow(aside(s),clipped(),s.low)
 // In the strip of earth between the hedge and the slats whatever the gardeners had: laurel and viburnum that nobody clips, up to the print of the
 // terrace, grey germander, thin dark ones that never got enough water, and gaps where one sees the metal (0246, 0270).
 const {f:g,L:long,yaw}=facing(undefined as never,club.a,club.c),wild:Shrub[]=[],r=(i:number,j:number)=>lot([i,j,51]);let u=1.0,i=0
 while(u<long-1.6){const t=r(++i,1),kind=t<.40?0:t<.72?1:2,R=[1.55,.95,1.25][kind]*(.72+.55*r(i,2)),h=[3.35,3.15,2.85][kind]*(.88+.20*r(i,3)),mid=u+R-long/2
  if((mid>2.5+R||mid<-5.7-R)&&r(i,5)>.08){let o=1.95+.40*r(i,4),deep=[.72,.55,.58][kind];
   // Around its middle the ring comes half a metre nearer to the slats than the line of the terrace has it. Nothing hangs over the hedge into the ring.
   const free=()=>{const q=g.at(u+R,0,-o);return -inside(s.floor,q[0],q[2])-1.05};while(o<2.45&&free()<deep)o+=.05;deep=max(.32,min(deep,free()))
   const p=g.at(u+R,0,-o);wild.push({x:p[0],z:p[2],from:1.3,h,r:R,deep,yaw,kind,seed:i*17+5})}
  u+=2*R*(.80+.12*r(i,8))+(r(i,9)<.55?0:1.1*r(i,10))}
 for(const [q,o,h_,r_] of [[-2.0,-.62,1.25,.62],[-4.9,-.55,.95,.5]] as const){let v=o,p=g.at(long/2+q,0,v);while(-inside(s.floor,p[0],p[2])<.95&&v>-2.2)p=g.at(long/2+q,0,v-=.05);wild.push({x:p[0],z:p[2],from:.15,h:h_,r:r_,deep:.6,yaw,kind:0,seed:900+round(q*10)})}
 thicket(aside(s),wild,[
  {twig:'bayT',s:.215,dense:400,tint:s.night?[1.38,1.74,.86]:[1.95,2.40,1.08],young:s.night?[2.05,2.25,.92]:[2.65,2.95,1.15],heart:s.night?0x3a5824:0x6a9640,masses:5.4,shoots:15,name:'Laurel before the terrace'},
  {twig:'boxT',s:.215,dense:370,tint:[1.16,1.42,.88],young:[1.60,1.84,.95],heart:s.night?0x34491f:0x4c6a30,masses:4.6,shoots:16,name:'Viburnum before the terrace'},
  {twig:'oliveT',s:.245,dense:390,tint:[1.42,1.62,1.40],young:[1.75,1.95,1.65],heart:s.night?0x4c5a45:0x70836a,masses:5.0,shoots:18,name:'Germander before the terrace'}],s.low)
}
function ground(k:Work,s:Stage){
 const {b}=k,A=outlineOf(s.floor,.1),E=outlineOf(s.floor,2.6),n=A.length;for(let i=0;i<n;i++){const j=(i+1)%n;if(i===n-1){slabs(b,paint('render',0x7d6c51),[A[i],[-27.6,60.1],[-27.6,62.6],E[i]],.02,{w:3,d:2,tone:(p,q)=>grey(.9+.2*lot([p,q,5]))});continue}slabs(b,paint('render',0x7d6c51),[A[i],A[j],E[j],E[i]],.02,{w:3,d:2,tone:(p,q)=>grey(.9+.2*lot([p,q,i]))})}
 const tar=paint('render',0x88837c),pave=paint('concrete',0xb5a998),t=(p:number,q:number)=>grey(.92+.13*lot([p,q,301]))
 slabs(b,tar,[[-52,-62],[-32.6,-62],[-32.6,6],[-39,20],[-44,20],[-52,6]],.01,{w:6,d:7,tone:t});slabs(b,pave,[[-23.6,-60.5],[37,-60.5],[60,-62],[60,-78],[-26,-80]],.012,{w:3.6,d:3.6,yaw:.1,tone:t});slabs(b,pave,[[-23.6,62.6],[37,62.6],[37,80],[-27,80]],.012,{w:4,d:4,tone:t})
 {// The ring where they warm up and the way from it to the gate: sand that hooves have cut, over the plain ground.
  const within=(x:number,z:number)=>{let i=false;for(let a=0,c=warm.length-1;a<warm.length;c=a++){const [x0,z0]=warm[a],[x1,z1]=warm[c];if(z0>z!==z1>z&&x<(x1-x0)*(z-z0)/(z1-z0)+x0)i=!i}return i},/* a step over its edges, so that no bare sheet shows beside it */near=(x:number,z:number)=>[[0,0],[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]].some(([u,v])=>within(x+u,z+v)),lane=(x:number,z:number)=>z<82&&x>-37.2-.24*(z-62)&&x<-26.4&&z>60.2
  mound(aside(s),turfed('gades',{as:'vejer',bare:0xc2ad82,wild:0,scar:[-40,85,900,900]}),{x0:-81,x1:-5,z0:60,z1:114,nx:k.low?19:76,nz:k.low?14:54,h:(x,z)=>near(x,z)||lane(x,z)?.038+.008*sin(x*1.3)*sin(z*1.7):-.03,name:'Sand of the way in'})}
 slabs(b,paint('brick',0xb06a4c),[[-34,-80],[34,-80],[46,-98],[-46,-104]],.008,{w:2.4,d:2.4,yaw:.3,tone:(p,q)=>grey(.84+.24*lot([p,q,302]))});flat(b,paint('render',0x9c8a63),[[-44,20],[-36.8,20],[-37.6,58],[-44,62]],.006)
}

// ---------------------------------------------------------------- boards
// In 2025 one long screen ran round the ring behind glass: dark blue everywhere, one firm at a time, its name six times over and then the next (0246, 0259).
const marks=(s:Stage):Panel[]=>{const l=boardsAt(s.site),p=(w:number,draw:(c:Pen,W:number,H:number)=>void):Panel=>({w,draw:(c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1d2c5e');g.addColorStop(1,'#182450');fill(c,W,H,g as unknown as string);draw(c,W,H)}});return [
 // The bank of the club, a bird of three strokes beside it.
 p(7.4,(c,W,H)=>{word(c,'CASTELLÓ-ROIG',W*.42,H*.54,H*.62,'#f1f1f1',serif,'600',.04);c.strokeStyle='#e9ebf3';c.lineWidth=H*.035;for(let i=0;i<3;i++){c.beginPath();c.moveTo(W*.80,H*(.34+.14*i));c.quadraticCurveTo(W*.86,H*(.26+.18*i),W*.92,H*(.40+.12*i));c.stroke()}}),
 // The cellar of the Penedes: thin letters with one long stroke through them.
 p(3.7,(c,W,H)=>{word(c,l[2].name.toUpperCase(),W/2,H*.56,H*.34,'#e8ecf8',sans,'500',.10);c.strokeStyle='#e8ecf8';c.lineWidth=H*.022;c.beginPath();c.moveTo(W*.44,H*.86);c.bezierCurveTo(W*.36,H*.74,W*.58,H*.40,W*.66,H*.14);c.stroke()}),
 p(5.2,(c,W,H)=>{c.fillStyle='#c5202c';c.beginPath();c.arc(W*.15,H*.5,H*.34,0,2*PI);c.fill();c.save();c.translate(W*.15,H*.5);c.rotate(PI/4);c.fillStyle='#f2f1ee';c.fillRect(-H*.14,-H*.14,H*.28,H*.28);c.restore();word(c,'Reial Club de Polo',W*.58,H*.36,H*.28,'#f4f4f2',sans,'600',.02);word(c,'de Barcelona',W*.58,H*.70,H*.28,'#f4f4f2',sans,'600',.02)}),
 p(5.0,(c,W,H)=>{twist(c,W*.02,0,W*.24,H);word(c,'CSIO BARCELONA',W*.62,H*.54,H*.46,'#eef0f4',sans,'700',.05)}),
 p(4.6,(c,W,H)=>{word(c,l[0].name,W/2,H*.54,H*.42,'#f0eee8',serif,'600',.05)})]}
// Who works here: the crew with its poles in the long corner before the house of the guests, black cases of the television at the hedge
// beside the clock, one camera in the sand under the tower, one before the covered stand.
const crew=[[24.4,-54.2,3.0],[-33.0,27.4,1.5],[34.2,-22.8,1.3],[29.6,51.4,1.5]] as const
function atWork(k:Work,s:Stage,G:Put[]){
 const e=edge(s.floor),at=(x:number,z:number,by:number,turn=0)=>e.at(along(s.floor,x,z),by,turn)
 crewCorner(k,G,crew[0][0],crew[0][1],-.22,6,{poles:[0x1d2a57,0xf0efe8],people:4});tv(k,G,crew[1][0],crew[1][1],PI/2+.15,3,{kind:'camera',shade:true});tv(k,G,crew[2][0],crew[2][1],-PI/2+.2,8,{kind:'camera'});press(k,G,crew[3][0],crew[3][1],PI+.62,3,4)
 steward(k,G,-27.2,58.5,PI-.3,7);press(k,G,-22.0,-56.4,.42,2,10)
 for(const [x,z] of [[-34,17],[-32.6,-3],[-31,-32],[-12,-59],[6,-58],[36.1,-38],[35.2,-10],[33.6,20],[31.9,42],[4,60],[-16,60]] as const)mike(k,...at(x,z,-.5));for(const [x,z] of [[-31.9,-17],[34.6,2],[-4,60]] as const)remote(k,...at(x,z,.12),1.0,x+z)
 // Two black cases with edges of aluminium, stood on end against the hedge, and one that is open.
 G.push({kind:'trunk',x:30.3,z:-55.5,yaw:.12},{kind:'trunk',x:28.9,z:-55.65,yaw:-.05},{kind:'case',x:28.95,z:-55.6,y:.88,yaw:1.5},{kind:'case',x:31.5,z:-55.1,yaw:.8},{kind:'cable',x:29.6,z:-54.5,yaw:2})
 speaker(k,G,...at(-32.2,-9,-.6),1.9);speaker(k,G,...at(36.4,-46,-.7),1.9);tap(G,34.9,-56.0,.3);cable(k,[[-33.4,26.2],[-34.2,21],[-34.0,14],[-33.2,8.8]],{y:.012,r:.012,seed:5});cable(k,[[34.5,-21.8],[35.1,-24],[35.4,-34],[36.0,-45.4]],{y:.012,r:.011,seed:9});ramp(k,-29.6,58.9,.02,4)
 G.push({kind:'golf',x:-25.0,z:65.4,yaw:2.5},{kind:'ambulance',x:39.4,z:-62.6,yaw:-.7},{kind:'quad',x:-23.6,z:69.8,yaw:.5},{kind:'cone',x:-29.0,z:62.4,yaw:1},{kind:'barrow',x:20.2,z:-55.8,yaw:2.0})
}
function* whole(asked:Stage){
 const s=atHome(asked,31)
 const lids:Lid[]=[{x:39.6,z:1.6,w:12.4,d:121,y:9.4,through:.94},{x:.6,z:69.8,w:45,d:18,y:9.2},{x:3,z:-67,w:52,d:11.5,y:3.6}],open=under(lids),f=s.floor,lens:Lens[]=[]
 const base=yard(s,311,open);ground(base.k,s);base.end();hedges(s);yield
 const rows=yard(s,312,open);terraces(rows.k);planting(rows.k,s,clubFace(rows.k),[[-54,-2.7],[2.7,54]],Array.from({length:9},(_,i)=>{const p=pot(clubFace(rows.k),i);return [p[0],p[1]+.26,p[2]]}));rows.end();yield
 const mid=yard(s,321);inTheRing(mid.k,s);mid.end();yield
 const work=yard(s,322,open),G:Put[]=[];if(today(asked))atWork(work.k,s,G);work.end();gear(s,G);yield
 const house=yard(s,313,open);clubhouse(house.k,s);house.end();
 // Who sits under the roof has put the hat away: on the photographs one in ten has one on.
 for(const g of s.guests)if(g.x>33&&lot([round(g.x*9),round(g.z*9),77])<.9)g.bareheaded=true
 yield
 const roof=yard(s,314,open);bigRoof(roof.k,s);roof.end();yield
 const sail=yard(s,315,open);canopies(sail.k,s);sail.end();yield
 const guest=yard(s,316,open);guests(guest.k,s);guest.end();yield
 const blue=yard(s,317,open);blueStands(blue.k);blue.end();yield
 const side=yard(s,318,open);poplarSide(side.k,s);gate(side.k,s);behind(side.k);masts(side.k,lens);clock(side.k,33.0,-54.4,-.75);clock(side.k,29.0,58.6,PI+.6);side.end();lenses(s,lens);yield
 const van=yard(s,319,open);polo(van.k);truck(van.k,-18,0,86,PI/2+.05,{c:0xe8ebef,cab:0x1f4a8c,band:0x1f4a8c});truck(van.k,6,0,88,PI/2-.04,{c:0xf1f1ee,cab:0x8c9399,horses:true});van.end()
 if(s.night)townLamps(s.root,streetLamps(),.9)
 lodging(s);cars(s,[...lane([-48.6,-60],[-48.6,-6],1,.9),...lane([-30,-82],[30,-84],2,.5),...lane([-58,-96],[-10,-101],3,.8)],.02,100);herd(s.root,riders());yield
 const b=yard(s,320),p=(x:number,z:number)=>along(f,x,z)
 ribbon(s,b.k.b,f,{panels:marks(s),h:.98,mud:'#a99a7c',glow:s.night?.62:s.evening?.5:.4,runs:[
  {from:p(-35.95,46.6),to:p(-33.2,8.6),show:[0,1,1,1,1,1,1,2]},{from:p(-33.2,8.6),to:p(-30,-52),show:[0,1,1,1,1,1,1,1,3,0,4,4]},{from:p(-30,-52),to:p(37,-56.5),show:[0,3,3,2,0,4,4,4]},{from:p(37,-56.5)+.2,to:p(34.78,-4.0),show:[0,3,0,0,1,1,1,3]},/* the boards leave the foot of the steps open (0246) */{from:p(34.56,.95),to:p(33.6,24),show:[2,1,1,3]},{from:p(33.6,24),to:p(30.8,60),show:[4,4,3,0]},{from:p(30.4,60),to:p(-23.4,60),show:[0,2,1,1,1,1,1,3]}]});b.end()
 const by=passers(s,'barcelona'),air=aloft(s,'barcelona')
 return {step:(q:ArrayLike<number>)=>{by(q[0]/120);air(q[0])},screens:[{x:way.x,y:6.7,z:way.z-.07,yaw:PI,w:wide-.2,h:5.0}],board:hallScreen({aspect:(wide-.2)/5,side:0,bright:asked.night?1.35:1.12,dark:'#1b2550',colour:'#a3202e',title:'Gran Premio de Barcelona',crest:()=>{}}),things:[...today(asked)?crew:[],...f.keep??[],[33.0,-54.4,.7] as const,[29.0,58.6,.7] as const].map(([x,z,r])=>({x,z,r,h:1.7}))}
}
function riders():Pony[]{
 const r=(i:number,j=0)=>lot([31,i,j]),gaits=['walk','trot','canter','walk','trot'] as Pony['gait'][]
 return gaits.map((gait,i)=>({x:-42,y:.05,z:93,yaw:0,coat:r(i,3),gait,track:{x:-42,z:93,a:27-2.4*(i%3),b:12-1.8*(i%3),yaw:.12,speed:gait==='walk'?1.6:gait==='trot'?3.2:5.6,phase:i*1.31+r(i)}}) as Pony)
}
// ---------------------------------------------------------------- the hotel
// In the garden of Torre Melina, a street further on, stands the tall hotel of the games of 1992. Over the roof of the grandstand one sees its two
// arms, blades of bare cast concrete without a window (the rooms look the other way), and between them the hall, folded glass from the ground to
// the roof between bright steel bars. On the last roof stands the storey of the machines. The plans are the survey's.
const hotel=[[51.2,10.7,0,[235,73,244,65,253,57,261,49,255,45,248,54,241,64,234,73]],[51.2,9.4,0,[248,23,241,14,234,5,227,-4,226,-4,232,6,237,16,243,26]],[48,10,1,[238,10,248,23,243,26,248,35,246,40,255,46,255,45,261,49,253,57,244,65,266,63,265,55,264,55,264,39,263,39,262,23,264,23,262,11,248,6,235,2,240,8]],[51.2,10,0,[274,62,273,54,272,54,272,40,271,40,269,26,271,26,270,14,262,11,264,23,262,23,263,39,264,39,264,55,265,55,266,63]],[54.3,10,0,[283,61,282,54,281,54,280,41,279,41,277,29,279,29,277,17,270,14,271,26,269,26,271,40,272,40,272,54,273,54,274,62]],[57.5,9.3,0,[299,60,300,49,302,38,304,27,290,22,277,17,279,29,277,29,279,41,280,41,281,54,282,54,283,61]],[63.8,8.5,0,[299,60,311,59,323,58,321,45,319,32,304,27,302,38,300,49]]] as const
const lodging=(s:Stage)=>{const g=new T.Group();g.name='The hotel';s.root.add(g);const c=0xdad5ca,tower=(i:number,more:Partial<Tower>):Tower=>{const [h,y,,p]=hotel[i];return {p,y0:y-2,y1:y+h,storey:3.2,bay:2.55,win:[2.42,3.06],sill:.07,deep:.16,wall:c,frame:0x9da3a5,seed:70+i,bare:true,...more}}
 towers(g,[tower(0,{y1:63.4}),tower(1,{y1:63.1}),tower(2,{bare:false,hall:true,wall:0xaab0b1}),...[3,4,5,6].map(i=>tower(i,{})),{...tower(6,{}),p:[303,54,318,53,315,35,306,33],y0:72,y1:75.6,wall:0x8b8f8e},{...tower(5,{}),p:[285,54,295,55,297,46,287,44],y0:66,y1:69.2,wall:0x9a9c98}],{from:[0,0],night:s.night,dusk:s.evening,low:s.low})}
// The survey's own block of it goes away; the low wings round its garden stay.
// After dark one sees of the city between the poplars only its lamps, amber and small, a row in the street behind the lane and more on the Diagonal (0009, 0010).
const streetLamps=():Lit[]=>{const L:Lit[]=[],r=(i:number,j:number)=>lot([i,j,87]),row=(a:Corner,c:Corner,step:number,y:number,seed:number,up=0,big=1)=>{const l=hypot(c[0]-a[0],c[1]-a[1]);let i=seed*100;for(let u=step*.4;u<l;u+=step*(.86+.28*r(i,1))){i++;if(r(i,2)<.12)continue;const led=r(i,3)<.22;L.push({at:[a[0]+(c[0]-a[0])*u/l+2*(r(i,4)-.5),y+up*u/l+.8*r(i,5),a[1]+(c[1]-a[1])*u/l+2*(r(i,6)-.5)],dye:led?[1,.84,.62]:[1,.52,.17],size:big*(.62+.36*r(i,7))+(big>1?.4:0)})}}
 /* the nearest ones stand at the lane, right behind the poplars and before the wood */row([-43.6,-4],[-45.0,66],7.5,6.6,6,0,1.7);row([-47.5,-30],[-49,70],11,7.6,7,0,1.4);row([-112,-70],[-124,150],25,7,1,6.6);row([-190,-150],[-214,210],29,9.8,2,22);row([-230,-168],[230,-196],27,7.4,3,1.4);row([-230,-190],[230,-218],31,7.4,4,1.4);row([-90,150],[120,156],24,9.6,5,5);return L}
const others=(b:Building)=>b.h>47&&b.p[0]>220&&b.p[0]<340&&b.p[1]>-10&&b.p[1]<75?undefined:clubHouses(b)
// ---------------------------------------------------------------- what grows
function growth():Plant[]{
 const out:Plant[]=[],r=(i:number,j:number)=>lot([i,j,31])
 // Stone pines over the drive and the car park, as wide as they are high.
 for(const [x,z,h] of [[15,-83,14.5],[6.5,-96,16],[-4.5,-75.5,11.5],[-28,-85,15.5],[-20,-99,14.5],[-59,-52,13.5],[-43,-51,11.5],[28,-92,12.5],[-40,-92,13],[37,-104,15]] as const)out.push({kind:'pine',name:'grove'+floor(3*r(x,1)),x,y:0,z,w:h*(1.02+.16*r(x,2)),h,yaw:x*1.3,tint:.92+.2*r(x,3)})
 // White poplars in one row along the lane, narrow as brooms, three metres wide and as high as a house of five floors, with a little of the night between two
 // of them. Old ones, and a few that were put in later (0004, 0009, 0061).
 for(let i=0;i<15;i++){const x=-39.4+1.3*(r(i,4)-.5),z=16.2+2.8*i+1.1*(r(i,5)-.5),young=i%5===3,h=young?9.4+1.6*r(i,6):13.2+4.6*r(i,6);out.push({kind:'olive',/* the two scans that grow upright. The leaves begin behind the hedge */name:i%5===1?'poplar4+':'poplar3+',x,y:-1.5-.7*r(i,9),z,w:h*(.080+.034*r(i,7)),h:h+1.4,yaw:i*2.1,tint:.88+.30*r(i,8)})}
 // Behind and between them planes that seeded themselves, thin, half as high, gone yellow green by the end of September (0121, 0009).
 for(let i=0;i<11;i++){const h=6.6+4.4*r(i,50);if(r(i,55)<.10)continue;out.push({kind:'olive',name:i%3?'maple1+':'maple2+',x:-42.7+1.5*(r(i,51)-.5),y:-.4,z:15.4+4.1*i+2.2*(r(i,52)-.5),w:h*(.50+.20*r(i,53)),h,yaw:i*2.3,tint:.86+.26*r(i,54),dye:[1.34,1.18,.66]})}
 // Holm oaks along the Diagonal, between the houses of the guests and the covered stand: one sees the towers over them, not under them.
 for(let i=0;i<11;i++){const h=9.5+4.5*r(i,20),u=i/10;out.push({kind:'olive',name:i%4?'oak'+(1+i%2)+'+':'maple1+',x:30+44*u+3*r(i,21),y:0,z:-112+20*u+5*r(i,22),w:h*(.72+.2*r(i,23)),h,yaw:i*2.7,tint:.66+.22*r(i,24)})}
 // Date palms at the pool and beside the gate. Their heads are darker than the oaks behind them when the sun is high.
 for(const [x,z,h] of [[56,-52,13],[72.5,-32,14],[74,-14,12.5],[70,-6,13.5],[73,-24,11.5],[64,32,12],[-42.5,1,12.5],[-41,-4,10.5],[60,-68,13]] as const)out.push({kind:'palm',name:'palm'+(floor(2*r(x,9))),x,y:0,z,w:h*.44,h,yaw:x,tint:.86+.2*r(x,10),dye:[.56,.58,.48]})
 // Behind the tower of the cameras holm oaks and cypresses stand so close that no light comes through, ivy up to the crowns, low date palms at
 // their foot. The two old palms look out of it.
 for(let i=0;i<13;i++){const x=-49.5-11*r(i,30),z=-13+2.9*i+1.6*r(i,31),h=11+4.6*r(i,32);out.push(i%3===1?{kind:'cypress',x:x+2,y:0,z,w:h*.25,h:h+1.6,yaw:i*1.9,tint:.52+.18*r(i,33)}:{kind:'olive',name:['oak2+','','oak1+'][i%3],x,y:-.6,z,w:h*(.80+.2*r(i,34)),h,yaw:i*2.3,tint:.58+.24*r(i,33)})}
 for(const [x,z,h] of [[-43.6,12.6,4.6],[-44.4,-9.6,3.8],[-41.2,16.0,3.2]] as const)out.push({kind:'palm',name:'palm2',x,y:0,z,w:h*1.05,h,yaw:x,tint:.80,dye:[.62,.64,.54]})
 // The planes of the avenue beyond the tennis courts.
 for(let i=0;i<24;i++){const h=9.5+4*r(i,35);if(r(i,38)<.12)continue;out.push({kind:'olive',name:i%4===2?'maple2+':i%2?'maple1+':'oak2+',/* it runs away from the club from the first court on */x:-84-5*r(i,36)-max(0,7.4*i-54)*.74,y:0,z:-104+7.4*i+2*r(i,37),w:h*(.78+.2*r(i,39)),h,yaw:i*2.9,tint:.72+.22*r(i,40)})}
 // The park beyond the grandstand, dark, with cypresses in it.
 for(let i=0;i<30;i++){const x=68+44*r(i,11),z=34+84*r(i,12),h=10+6*r(i,13);out.push(i%4===1?{kind:'cypress',x,y:0,z,w:h*.2,h:h+2,yaw:i,tint:.7}:{kind:i%4===2?'pine':'olive',...(i%4===2?{name:'grove'+i%3}:{}),x,y:0,z,w:h*.86,h,yaw:i*2,tint:.66+.24*r(i,14)})}
 for(const [x,z,h] of [[-40.6,-25.2,10.4],[-29.6,-64.6,6],[-46,66,10],[-52,70,9]] as const)out.push({kind:'olive',x,y:0,z,w:h*.8,h,yaw:x,tint:.8})
 for(let i=0;i<14;i++){const h=8+4*r(i,15);out.push({kind:i%3?'olive':'pine',x:-88+7.4*i,y:0,z:124+4*r(i,16)-.10*i,w:h*.8,h,yaw:i*1.7,tint:.72+.2*r(i,17)})}
 out.push(...bushes())
 return out
}
export const barcelona:Setting={fair:null,whole,land:{/* The decks of the pools lie level, the park behind them half a metre higher. */carve:(x,z,y)=>{const u=max(max(80-x,x-122),max(-40-z,z-12));return u>=6?y:y+(Math.min(y,-.12)-y)*(1-max(0,u)/6)},keep:(x,z)=>!(x>-54&&x<104&&z>-108&&z<122)&&!(x>-90&&x<-50&&z>62&&z<122),plants:growth(),soil:0x9c8a63,rooms:true,town:others}}
