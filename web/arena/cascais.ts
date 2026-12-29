// Cascais: the Hipodromo Municipal Manuel Possolo between the Avenida da Republica and the park, on the days of its
// five star show. Measured on the aerial picture of the Direcao-Geral do Territorio, which was flown while the show was on, and
// on the pictures of the show; docs/venues/cascais.md has the sizes. The gate and the tower of the judges lie at the road,
// -z runs to the park, the stand of the town is on the left, the white tent on the right.
import * as T from 'three'
import {aloft} from './real/aloft'
import type {Corner} from '../../content/small'
import type {Plant} from '../groves'
import type {Pony} from '../village'
import {lamp} from '../bulbs'
import type {P3} from './body'
import {herd} from './far-end'
import {Face} from './joinery'
import {lot,washed} from './lived'
import type {Work} from './parts'
import type {Setting} from './places'
import {cabin,dwelling,type House} from './real/cabins'
import {barrier} from './real/bits'
import {truck} from './real/trailer-truck'
import {cars,lane} from './real/cars'
import {vehicles} from './real/vehicles'
import {group} from '../mesh'
import {clock} from './real/craft'
import {hallScreen} from './real/screen'
import {garden} from './real/hedge'
import {cypressWall} from './real/cypress-wall'
import {curtain,deck,dining,hall,handrail,pagoda,parasol,stairs} from './real/marquee'
import {along,ribbon,type Panel} from './real/ribbon'
import {backstage,cable,crewCorner,edge,gear,lift,mike,press,remote,speaker,steward,tap,tv,type Put} from './real/ringside'
import {today,type Stage} from './real/stage'
import {litRoof,litWall} from './real/uplight'
import {flags,lampBar,lenses,scaffoldStand,tower,truss,type Lens,type Pole} from './real/truss'
import {aside,atHome,flat,outlineOf,slabs,under,yard,type Lid} from './real/yard'
import {boardsAt,houseOf,letter} from './sponsors'
import {paint} from './surfaces'
import {panes} from './real/panes'
import {passers} from './real/ways'

const {sin,cos,PI,max,min,round,floor,abs,hypot,atan2}=Math
const blue=0x24427f,ink='#1c2f57',turquoise=0x3fb3b0,pillar=0x8d9398
const white=()=>paint('sheet',0xf1f1ed),concrete=()=>paint('concrete',0xb9b4a8),steel=()=>paint('zinc',0xaeb4b6),navy=()=>paint('sheet',blue)
const grey=(t:number):P3=>[t,t,t]
const word=(c:CanvasRenderingContext2D,t:string,x:number,y:number,big:number,fill:string,face='600',air=.06,font='"Barlow Condensed",sans-serif')=>{c.fillStyle=fill;c.textAlign='center';c.textBaseline='middle';c.font=`${face} ${big}px ${font}`;c.letterSpacing=big*air+'px';c.fillText(t,x,y);c.letterSpacing='0px'}

// ---------------------------------------------------------------- the ground
function ground(k:Work,s:Stage){
 const {b}=k,f=s.floor,A=outlineOf(f,.25),C=outlineOf(f,3.6),E=outlineOf(f,6.8),n=A.length
 // The old sand track runs outside the grass. Where the public walks at the park end it is covered with dark hired floor.
 const sand=paint('render',0xc9b68f),dark=paint('fibre',0x4b4750),strip=(m:ReturnType<typeof paint>,P:Corner[],Q:Corner[],i:number,y:number,w:number,tone:(i:number,j:number)=>P3)=>{const j=(i+1)%n;slabs(b,m,[P[i],P[j],Q[j],Q[i]],y,{w,d:w*.7,yaw:.2*i,tone})}
 for(let i=0;i<n;i++){const z=(A[i][1]+A[(i+1)%n][1])/2,x=(A[i][0]+A[(i+1)%n][0])/2
  if(z<-36)strip(dark,A,E,i,.05,1.25,(p,q)=>grey(.80+.3*lot([p,q,i])))
  else if(x<0||z>45)strip(sand,A,z>45?C:E,i,.018,3.1,(p,q)=>grey(.86+.18*lot([p,q,i])))}
 // Tarmac from the road to the gate and on to the ring where they warm up, poured in two years.
 slabs(b,paint('render',0x6f6c68),[[11,60.3],[22.5,60.6],[36,57],[58,60],[100,63],[100,68],[56,67],[20,69],[9,68]],.03,{w:7.4,d:3.6,yaw:.06,tone:(i,j,x)=>grey((x>47?.86:1)*(.92+.12*lot([i,j,2])))})
 // The walk between the stand and the car park, and the red paving that leads to it.
 slabs(b,paint('render',0x918b82),[[-65,-28],[-54.4,-28],[-54.4,66],[-65,66]],.02,{w:5.2,d:6.1,tone:(i,j)=>grey(.90+.14*lot([i,j,3]))});slabs(b,paint('brick',0xa8705c),[[-69.5,16],[-65,16],[-65,64],[-69.5,64]],.022,{w:1.5,d:1.5,tone:(i,j)=>grey(.84+.26*lot([i,j,4]))})
 // The ring where they warm up: pale sand, long and round, askew behind the tent, rails of dark poles with the cloths of the show on them.
 const w=warm.map(p=>[p[0],p[1]] as Corner);slabs(b,paint('render',0xd6c6a6),w,.035,{w:5.4,d:4.8,yaw:.7,tone:(i,j)=>grey(.93+.10*lot([i,j,5]))})
 for(let i=0;i<w.length;i++){const p=w[i],q=w[(i+1)%w.length],l=hypot(q[0]-p[0],q[1]-p[1]),m=max(1,round(l/2.6)),P=paint('timber',0x4a3426);for(let j=0;j<m;j++){const a=(t:number,y:number):P3=>[p[0]+(q[0]-p[0])*t,y,p[1]+(q[1]-p[1])*t];b.pipe(P,[a(j/m,0),a(j/m,1.30)],.065,k.low?4:7);for(const y of [.45,.82,1.22])b.pipe(P,[a(j/m,y),a((j+1)/m,y)],.048,k.low?3:6);if((i*3+j)%4===1&&m>1){const c=(i+j)%3?blue:0xa3262f,h=.62;b.quad(paint('canvas',c),a((j+.12)/m,.40),a((j+.88)/m,.40),a((j+.88)/m,.40+h),a((j+.12)/m,.40+h));b.quad(paint('canvas',c),a((j+.88)/m,.40),a((j+.12)/m,.40),a((j+.12)/m,.40+h),a((j+.88)/m,.40+h))}}}
}
const warm:readonly Corner[]=[[60,17],[66,13.5],[74,16],[91,26],[107,36.5],[109,48],[103.5,58.5],[94,60.5],[84,56],[70,46],[61,31]]
// ---------------------------------------------------------------- the stand of the town
// Two hired stands in front of the old steps of concrete, a gap with sand between them. Their shells came from five
// stadiums and were put in as they lay in the lorry: mostly white and red, some yellow and orange, a few grey.
// On the night of the Grand Prix nobody sees them: people sit shoulder to shoulder from the rail to the last row (0019).
const hired=[{z0:-25.4,z1:6.6},{z0:11.2,z1:46}] as const
function stand(k:Work,s:Stage,part:number){
 const {b}=k,{z0,z1}=hired[part],w=z1-z0,x=-36.3,lane=.30;const shell=(u:number,j:number)=>{const q=lot([floor(u*2.2),j,part+15]);return q<.42?0xe6e5df:q<.72?0xb3262a:q<.84?0xd9a526:q<.92?0xc9581f:0x8d9194}
 scaffoldStand(k,{x,z:(z0+z1)/2,yaw:PI/2,w,rows:8,seat:shell,full:1.28,packed:true,seed:291+part,skirt:blue,first:1.15,up:.36,back:.82,aisles:part?[-9.2,2.4,11.8]:[-7.4,5.2],lane})
 const f=new Face(b,x,0,(z0+z1)/2,PI/2);if(!k.low)for(let i=0;i<floor(w/7.6);i++){const u=-w/2+3.8+i*7.6,face=k.print.face('cloth of the stand '+i%3,480,84,(c,W,H)=>{c.fillStyle='#2b3a5e';c.fillRect(0,0,W,H);if(i%3===1)letter(c,houseOf(s.site),W,H,.5,.9);else word(c,i%3?'CASCAIS':'MANUEL POSSOLO',W/2,H*.54,H*(i%3?.62:.46),'#eef0ea',i%3?'700':'500',.10)});k.print.quad(f.at(u-2,1.24,.125+lane),f.at(u+2,1.24,.125+lane),f.at(u+2,1.94,.125+lane),f.at(u-2,1.94,.125+lane),face)}
 // The cloth with the name hangs on the rail of the first row, so that one reads it over the boards and the hedge (0019).
 curtain(k,f,-w/2+.05,w/2-.05,1.17,2.02,.07+lane,paint('canvas',0x2b3a5e),3.8)
}
// The steps belong to the ground all year: poured concrete, grey and streaked, with a wall behind and posts that carry a beam.
function terrace(k:Work){
 const {b,low}=k,C=concrete(),x0=-43.9,rows=9,up=.42,back=.80,v0=1.35,z0=-33,z1=50.5,cut=5.2
 for(let z=z0;z<z1-.5;z+=cut){const e=min(z1,z+cut);if(z>-9&&z<-3.5)continue
  for(let j=0;j<rows;j++){const t=.86+.16*lot([round(z),j,31])-(lot([round(z),j,32])<.12?.10:0),y=v0+j*up;washed(b,[t,t*.99,t*(.96-.03*lot([round(z),j,33]))],()=>b.slab(C,x0-back*(j+.5),y/2,(z+e)/2,back,y,e-z-.03,j?'b':'b'))
   for(let i=0;i<(low?4:9);i++){const q=(n:number)=>lot([round(z)+i*37,j,n]),full=j<3?.34:.70+.24*sin(z*.13+j)**2;if(q(1)<full)k.person(x0-back*(j+.42),y+.02,z+.3+(e-z-.6)*(i+.5+.4*(q(2)-.5))/(low?4:9),q(3)<.86,PI/2+.3*(q(4)-.5))}}}
 // Two flights cut through the steps, and a dark way under them.
 for(const z of [-6.4])for(const e of [-1,1])b.slab(C,x0-3.6,2.4,z+e*2.4,7.2,4.8,.25,'b');b.slab(paint('concrete',0x5b5852),x0-6.8,1.5,-6.4,.3,3,4.6,'b')
 const X=x0-rows*back-1.6,top=v0+(rows-1)*up,ashlar=paint('stone',0xdac297);b.slab(C,X+.8,top-.1,(z0+z1)/2,1.7,.2,z1-z0,'b');const wall=new Face(b,X-.1,0,(z0+z1)/2,PI/2),W=(z1-z0)/2
 for(let u=-W;u<W-.1;u+=4.4){const t=.90+.12*lot([round(u*3),7,29]);washed(b,[t,t*.99,t*.955],()=>wall.box(ashlar,u,min(W,u+4.4),0,top+2.35,-.35,0,''))
  // Buff rubble, laid by hand: flat pieces and fist-sized ones in courses that do not hold their line, the mortar hardly darker than they are (0019, 0335).
  const n=round((u+W)/4.4),e=min(W,u+4.4),face=k.print.face('rubble '+n%4,660,353,c=>{const w=1100,h=588;c.scale(.6,.6);c.fillStyle='#6f6048';c.fillRect(0,0,w,h);const g=(...q:number[])=>lot([n%4+61,...q] as unknown as [number,number,number]);let y=-10,r=0
   while(y<h){const d=12+17*g(r,1)**1.5;let q=-40*g(r,2),i=0;while(q<w){const l=15+48*g(r*97+i,3)**1.7,v=g(r*97+i,4),t=g(r*97+i,5),f=.78+.24*v,o=(j:number)=>(g(r*97+i,10+j)-.5),low=o(7)*d*.35,hi=d*(.86+.24*o(8));if(d>22&&g(r*97+i,6)<.3){/* two small ones in the place of a large one */for(const m of [0,1]){const z=f*(.86+.3*g(r*97+i,20+m));c.fillStyle=`rgb(${204*z|0},${(186-10*t)*z|0},${(148-24*t)*z|0})`;c.beginPath();c.ellipse(q+l/2+o(m+1)*5,y+low+hi*(.27+.5*m),l*.46,hi*.24,o(m+3)*.3,0,2*PI);c.fill()}}
     else{c.fillStyle=`rgb(${234*f|0},${(220-11*t)*f|0},${(186-28*t)*f|0})`;c.beginPath();c.moveTo(q+2+o(1)*3,y+low+2+o(2)*3);c.lineTo(q+l*.5,y+low+1+o(3)*3);c.lineTo(q+l-2+o(4)*3,y+low+2+o(5)*3);c.lineTo(q+l-2,y+low+hi-3+o(6)*3);c.lineTo(q+l*.45,y+low+hi-1+o(9)*3);c.lineTo(q+2,y+low+hi-3+o(0)*3);c.closePath();c.fill();c.strokeStyle='rgba(255,240,206,.20)';c.lineWidth=2;c.beginPath();c.moveTo(q+5,y+low+4+o(2)*5);c.lineTo(q+l*.5,y+low+3+o(3)*5);c.lineTo(q+l-6,y+low+5+o(5)*5);c.stroke();c.fillStyle='rgba(60,46,28,.16)';c.fillRect(q+4,y+low+hi*.72,l-8,hi*.2)}
     q+=l+1;i++}y+=d;r++}
   // Rain has run down from the roof here and there, and nobody brushes the foot of it.
   for(let i=0;i<7;i++){const x=w*g(i,31),a=c.createLinearGradient(0,0,0,h);a.addColorStop(0,'rgba(30,24,16,.24)');a.addColorStop(1,'rgba(30,24,16,0)');c.fillStyle=a;c.fillRect(x,0,18+50*g(i,32),h)}const a=c.createLinearGradient(0,h*.7,0,h);a.addColorStop(0,'rgba(36,30,20,0)');a.addColorStop(1,'rgba(36,30,20,.30)');c.fillStyle=a;c.fillRect(0,h*.7,w,h*.3)})
  k.print.quad(wall.at(u,top,.012),wall.at(e,top,.012),wall.at(e,top+2.35,.012),wall.at(u,top+2.35,.012),face)
 }
 // A roof of brown sheet rests on the wall and on slim posts: rafters under it, a pale gutter along its edge that catches the lamps, and
 // behind the last row a rail of upright bars from one end to the other.
 const brown=paint('sheet',0x6a4c40),raft=paint('steel',0x5b4339),post=paint('steel',0x8b8880),grey=paint('zinc',0x9ea3a2),edge=paint('steel',0xc9c2b6)
 b.quad(brown,wall.at(-W-.2,top+2.44,-.9),wall.at(W+.2,top+2.44,-.9),wall.at(W+.2,top+2.62,1.42),wall.at(-W-.2,top+2.62,1.42));b.quad(brown,wall.at(-W-.2,top+2.60,1.42),wall.at(W+.2,top+2.60,1.42),wall.at(W+.2,top+2.42,-.9),wall.at(-W-.2,top+2.42,-.9))
 wall.box(edge,-W-.2,W+.2,top+2.52,top+2.66,1.42,1.50,'');for(let u=-W+.3;u<W;u+=low?2.2:1.1)b.bar(raft,wall.at(u,top+2.33,.02),wall.at(u,top+2.52,1.40),.07,.14);for(let u=-W+1.1;u<W;u+=4.4){wall.box(post,u-.06,u+.06,top,top+2.52,1.22,1.34,'b');b.bar(post,wall.at(u,top+1.9,1.28),wall.at(u,top+2.46,.62),.06,.06)}
 for(const y of [.10,1.06])b.pipe(grey,[wall.at(-W,top+y,.93),wall.at(W,top+y,.93)],.022,low?3:5);for(let u=-W;u<=W;u+=2.2)b.pipe(grey,[wall.at(u,top,.93),wall.at(u,top+1.10,.93)],.024,4);if(!low)for(let u=-W+.14;u<W;u+=.14)b.bar(grey,wall.at(u,top+.10,.93),wall.at(u,top+1.06,.93),.012,.012,false)
 handrail(k,[[x0+.1,v0,z0],[x0+.1,v0,-9]],1.05,paint('steel',0x4d5a66),2.2);handrail(k,[[x0+.1,v0,-3.6],[x0+.1,v0,z1]],1.05,paint('steel',0x4d5a66),2.2)
}
// The flags of those who ride, on the wall behind the last step. Those at the park end belong to the town and to the show.
const poles=():Pole[]=>['town','town','town','town','show','house','club','SUI','MEX','JPN','ITA','QAT','IRL','NED','DEN','BRA','CAN','SWE','GBR','USA','FRA','ESP','GER','BEL','POR'].map((team,i)=>({x:-53.7+.1*lot([i,5,29]),z:-32.4+3.42*i+.2*lot([i,8,29]),y:6.3,h:6.75+.3*lot([i,6,29]),team,w:2.2}))
const cloths=(site:number):Record<string,(c:CanvasRenderingContext2D)=>void>=>{const fill=(c:CanvasRenderingContext2D,p:string)=>{c.fillStyle=p;c.fillRect(0,0,60,40)};return {
 town:c=>{fill(c,'#20292e');word(c,'CASCAIS',30,21,12,'#e9e9e4','700',.10)},show:c=>{fill(c,'#b3232d');word(c,'CSI5*',30,21,15,'#f3efe6','700',.04)},house:c=>{fill(c,'#1d3767');letter(c,{...houseOf(site),ink:'#eef0ea'},60,40,.5,.62)},club:c=>{fill(c,'#eceae3');word(c,'MANUEL',30,15,10,ink,'700',.06);word(c,'POSSOLO',30,27,10,ink,'700',.06)}}}
// The pavilion on the lawn before the steps, where the prizes stand until they are given away: six posts of planed and oiled
// pine, trellis of laths below the rail and under the eave, a roof of boards (0023: 2.6 m from side to side, the eave at the
// height of a man with his arm up). At its foot red boxes with low plants, at one corner a laurel tied to two white sticks.
const kiosk={x:-23.6,z:-30.2,yaw:PI/2-.16,r:1.36} as const
function pavilion({b,low}:Work,g:ReturnType<typeof garden>){
 const {x,z,yaw}=kiosk,r:number=kiosk.r,W=[paint('timber',0xb98243),paint('timber',0xae783b),paint('timber',0xc28c4c)],lid=[paint('timber',0x94632b),paint('timber',0x8a5b26),paint('timber',0x9d6b31)],lath=paint('timber',0xbd8848),pot=paint('fibre',0xa5432b),soil=paint('fibre',0x3a2c22)
 const P=(i:number,q=r,y=0):P3=>{const a=yaw+PI/6+i*PI/3;return [x+q*sin(a),y,z+q*cos(a)]}
 for(let i=0;i<6;i++){
  const c=P(i),d=P(i+1),f=new Face(b,(c[0]+d[0])/2,0,(c[2]+d[2])/2,yaw+PI/6+i*PI/3+PI/6),w=r,h=w/2,m=W[i%3],door=i===2
  b.slab(m,c[0],1.35,c[2],.105,2.62,.105,'bt')
  for(const [v,t] of [[2.60,.10],[2.14,.085],...(door?[]:[[1.17,.085],[.10,.10]])] as [number,number][])f.box(W[(i+1)%3],-h+.05,h-.05,v-t/2,v+t/2,-.035,.035,'lr')
  // The laths: two layers crosswise, the outer one a lath thicker than the inner.
  const net=(v0:number,v1:number,o:number)=>{const n=low?7:15,H=v1-v0,step=(w-.1+H)/n
   for(const s of [-1,1])for(let j=1;j<n;j++){const u=-h+.05-H+j*step+.006*(lot([i,j,s+61])-.5),l0=max(0,(-h+.05-u)/H),l1=min(1,(h-.05-u)/H);if(l1-l0<.04)continue
    const a=s*(u+l0*H),e=s*(u+l1*H),t=low?.024:.0165,O=o+s*.007;b.leaf(lath,f.at(a-t,v0+l0*H,O),f.at(a+t,v0+l0*H,O),f.at(e+t,v0+l1*H,O),f.at(e-t,v0+l1*H,O))}}
  net(2.18,2.55,0);if(!door)net(.15,1.13,0)
  // The roof: boards from the eave to the top, each a finger over the next, and a lath on every hip.
  const n=low?1:10,R=r+.17,top=3.16,eave=2.66,Q=(e:P3,t:number,up:number):P3=>[x+(e[0]-x)*(1-t),eave+(top-eave)*t+up,z+(e[2]-z)*(1-t)],A=P(i,R),B=P(i+1,R)
  for(let j=0;j<n;j++){const t0=max(0,j/n-.02),t1=min(1,(j+1)/n),u=.018;b.quad(lid[(i+j*2)%3],Q(A,t0,u),Q(B,t0,u),Q(B,t1,.002),Q(A,t1,.002),[(B[0]-A[0])/w,0,(B[2]-A[2])/w]);if(!low)b.quad(W[1],Q(A,t0,0),Q(B,t0,0),Q(B,t0,u),Q(A,t0,u))}
  b.quad(W[1],Q(B,0,-.004),Q(A,0,-.004),Q(A,1,-.02),Q(B,1,-.02));b.bar(lid[2],Q(A,0,.02),Q(A,.98,.02),.05,.024)
  // Two boxes stand along each side that the ring sees, never pushed quite straight.
  if(i===5||i===4||i===0)for(const e of [-1,1]){const u=e*.35+.05*(lot([i,e,62])-.5),o=.20+.05*lot([i,e,63]),v0=u-.31,v1=u+.31;f.box(pot,v0,v1,0,.17,o-.1,o+.1,'b');f.box(soil,v0+.02,v1-.02,.165,.176,o-.08,o+.08,'b')
   for(let j=0;j<(low?2:5);j++){const q=f.at(v0+.07+j*(low?.36:.12),.16,o+.03*(lot([i,j,e+64])-.5));g.shrub(q[0],q[1],q[2],.10+.03*lot([i,j,e+65]),.13+.07*lot([i,j,e+66]),'broad',{tint:0x9fae7c})}}
 }
 b.turn(W[0],x,z,[[.07,3.10],[.075,3.2],[.03,3.27],[0,3.29]],low?6:10)
 // The floor of planks, a table with a white cloth inside, and the laurel.
 b.slab(W[1],x,.05,z,1.9,.05,1.9,'b');b.slab(paint('canvas',0xe9e6df),x,.41,z,.72,.74,.72,'b')
 const L=P(0,r+.50);b.turn(paint('fibre',0x2e3033),L[0],L[2],[[.16,0],[.21,.30],[.19,.31],[.19,.27],[0,.27]],low?8:14);g.shrub(L[0],.27,L[2],.34,1.02,'broad',{tint:0x96a877});g.shrub(L[0]+.13,.30,L[2]-.10,.25,.78,'broad',{tint:0xaebb84})
 for(const e of [-1,1])b.pipe(paint('fibre',0xe6e4dd),[[L[0]+e*.16,.2,L[2]+.2],[L[0]+e*.18,1.02,L[2]+.22]],.011,low?4:6)
}
// Where the boards of the park end leave off, and where they begin again.
const open_=[[2.2,-52.1],[14.6,-48.4]] as const
const violets=[[-7.35,60.75,PI+.05,2],[-6.05,60.70,PI-.03,2],[-1.55,60.85,PI+.08,2],[.55,60.75,PI,2],[8.55,59.55,PI+.35,3],[21.6,59.25,PI-.3,3],[-25.3,-33.4,.7,2],[-21.4,-32.9,-.4,2]] as const
function planter(k:Work,f:Stage['floor'],root:T.Object3D,site:number,night=false){
 // One hedge in long troughs follows the boards all along the stand, dark, uneven, with shoots that nobody has cut since the
 // week before (0021: seen from the steps it is a black-green line between the lawn and the first row).
 const {b,low}=k,o=outlineOf(f,.62),pts=[2,3,4,5,6,7].map(i=>o[i]),g=garden(site,low,31),line:[number,number,number,number,number][]=[]
 for(let i=0;i<pts.length-1;i++){const p=pts[i],q=pts[i+1],l=hypot(q[0]-p[0],q[1]-p[1]),m=max(1,round(l/(low?3:1.1)));for(let j=i?1:0;j<=m;j++){const t=j/m,n=line.length;line.push([p[0]+(q[0]-p[0])*t+.05*(lot([n,1,29])-.5),p[1]+(q[1]-p[1])*t+.05*(lot([n,2,29])-.5),.60,.54+.12*lot([n,3,29]),.56+.20*lot([n,4,29])])}
  for(let j=0;j<round(l/2);j++){const a=j/round(l/2),c=(j+.985)/round(l/2),P=(t:number,y:number):P3=>[p[0]+(q[0]-p[0])*t,y,p[1]+(q[1]-p[1])*t];b.bar(paint('fibre',0x2c3036),P(a,.50),P(c,.50),.52,.34,false)}}
 g.bank(line,{loose:1.6,tint:0xb9c7a4})
 const w=new Face(b,tent.x,0,tent.z,tent.yaw);for(let i=0;i<13;i++)for(const e of [-.2,.18]){const p=w.at(trough(i)+e,.2,.29);g.shrub(p[0],p[1],p[2],.17+.05*lot([i,e*50,13]),.24+.10*lot([i,e*50,14]),'broad',{tint:0x9fb58a})}
 pavilion(k,g)
 // At the park end the boards stop for a dozen metres and people stand right behind the grass: a row of dark troughs is all there is
 // between them and the horses, full of small white flowers over grey green leaves. The same ones stand on top of the last boards (0335, 0378).
 const e=edge(f),box=paint('fibre',0x23262a),green_=new T.Color(.86,.98,.86),pale=[0xffffff,0xeef1e6,0xf8f8f2].map(c=>new T.Color(c)),bloom=(x:number,y:number,z:number,yaw:number,i:number,L=.80)=>{const t=new Face(b,x,y,z,yaw),h=L/2;t.box(box,-h,h,0,.23,-.15,.15,'b')
  const up=.21+.09*lot([i,3,83]),n=low?18:74,R=g.l.r
  for(let m=0;m<n;m++){const a=m*2.39996,d=Math.sqrt((m+.5)/n),c=d*cos(a),o_=d*sin(a),y_=up*Math.sqrt(max(0,1-d*d*.92))*(.82+.36*R()),p=t.at(c*(h+.05),.20+y_-.05*d,o_*.21),n_=t.at(c*(h+.05)+c*.8,.20+y_+.75,o_*.21+o_*.8),D:[number,number,number]=[n_[0]-p[0],n_[1]-p[1],n_[2]-p[2]],leaf=m%5<2
   g.l.face(leaf?'lavender':'daisies',p[0],p[1]-(leaf?.02:0),p[2],D,(leaf?.17:.115)*(low?1.7:1)*(.8+.4*R()),6.3*R(),{bloom:!leaf,ao:leaf?.62+.3*R():.8+.2*R(),n:[D[0]*.6,.8,D[2]*.6],sway:.2,tint:leaf?green_:pale[m%3]})}}
 const u0=along(f,open_[0][0],open_[0][1]),u1=along(f,open_[1][0],open_[1][1])
 for(let i=0,u=u0+.7;u<u1-.5;u+=1.42+.22*lot([i,1,83]),i++){const [x,z,yaw]=e.at(u,-.22+.10*(lot([i,2,83])-.5),.10*(lot([i,4,83])-.5));bloom(x,0,z,yaw,i)}
 for(let i=0;i<9;i++){const [x,z,yaw]=e.at(u0-.55-i*.93,.10,0);bloom(x,1.0,z,yaw,i+40,.88)}
 // Two violet pots to a black plinth, lavender in them that nobody has cut and white alyssum round its foot (0008, 0013, 0014 and 0016 of the press
 // pictures): before the wall of the winners, on both sides of the gate, beside the pavilion.
 const violet=[paint('fibre',0x6f4fa0),paint('fibre',0x7a59a9),paint('fibre',0x664895)],plinth=paint('fibre',0x191b1e),earth=paint('fibre',0x33271e)
 for(const [i,[x,z,yaw,m]] of violets.entries()){const t=new Face(b,x,0,z,yaw),L=.52*m+.06;t.box(plinth,-L/2,L/2,0,.24,-.25,.25,'b')
  for(let j=0;j<m;j++){const R=(q:number)=>lot([i,j,q+90]),p=t.at((j-(m-1)/2)*.52+.03*(R(1)-.5),.24,.04*(R(2)-.5)),y=p[1];b.turn(violet[(i+j*2)%3],p[0],p[2],[[.155,y],[.215,y+.35],[.238,y+.36],[.240,y+.44],[.214,y+.44],[.206,y+.40]],low?8:18);b.turn(earth,p[0],p[2],[[.21,y+.40],[0,y+.42]],low?6:12)
   for(let q=0;q<(low?2:5);q++){const a=q*2.4+R(3)*6,d=.09*Math.sqrt(q/4);g.l.tuft('lavender',p[0]+d*cos(a),y+.40,p[2]+d*sin(a),.30+.10*R(q+4),.36+.20*R(q+9),low?2:4,{ao:.85})}
   for(let q=0;q<(low?8:34);q++){const a=q*2.39996+R(20),d=.15+.09*lot([i,j,q+120]),u=[cos(a),sin(a)],D:[number,number,number]=[u[0]*.8,.9,u[1]*.8];g.l.face('daisies',p[0]+d*u[0],y+.43+.05*lot([i,j,q+160]),p[2]+d*u[1],D,.075*(low?1.8:1)*(.8+.4*lot([i,j,q+200])),6.3*lot([i,j,q+240]),{bloom:true,ao:.85,n:[D[0]*.6,.8,D[2]*.6],sway:.2,tint:pale[q%3]})}}}
 g.end(root)
 // The green wall behind the steps: Monterey cypress, planted as one row and never cut to one height.
 cypressWall(root,[{line:[[-54.8,-33.5],[-54.6,10],[-54.9,53]],h:6.4,deep:1.5,side:1,wave:1.0,gap:1.15,seed:29,young:[[31,4.4],[67,4.9]]}],low,undefined,night?.20:1)
}
// ---------------------------------------------------------------- the white tent
const tent={x:34.75,z:8.6,yaw:-PI/2+.0275,u0:-34.4,u1:34,d:19.4,v:2.35} as const,trough=(i:number)=>tent.u0+2.4+i*5.3+.8*lot([i,1,13])
function guests(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,tent.x,0,tent.z,tent.yaw),{u0,u1,d,v}=tent,n=13,bay=(u1-u0)/n
 deck(k,f,{u0,u1,d,h:v,legs:false,sides:'',top:paint('fibre',0x77736c)})
 // The wall under it is white and as high as a man on a chest, with the marks of the show on it, large and far apart.
 const list=boardsAt(s.site),art=(i:number)=>k.print.face('wall of the tent '+i,760,320,(c,w,h)=>{c.fillStyle='#f2f2ee';c.fillRect(0,0,w,h);c.fillStyle='rgba(60,60,54,.10)';c.fillRect(0,0,3,h);c.fillRect(w/2,0,2,h);c.fillRect(0,h*.93,w,h*.07)
  if(i===0){word(c,'CASCAIS',w/2,h*.45,h*.46,ink,'700',.12);word(c,'Hipódromo Manuel Possolo',w/2,h*.76,h*.14,ink,'500',.03)}
  else if(i===1){c.save();c.translate(0,h*.10);letter(c,{...houseOf(s.site),ink},w,h*.76,.5,1.0);c.restore()}
  else if(i===2){c.strokeStyle='#b02a33';c.lineWidth=h*.035;for(const e of [0,1,2]){c.beginPath();c.arc(w*.27,h*.62,h*(.16+.09*e),PI*1.08,PI*1.92);c.stroke()}c.fillStyle='#b02a33';c.textAlign='left';word(c,'GRANDE PRÉMIO',w*.63,h*.42,h*.17,'#b02a33','600',.04);word(c,'CSI5*',w*.63,h*.63,h*.16,'#b02a33','600',.04)}
  else{const q=list[2];word(c,q.name,w/2,h*.48,h*.30,ink,'600',.06)}})
 for(let i=0;i<n;i++){const a=u0+i*bay,c=a+bay,q=art([0,3,1,0,2,1,3,0,1,2,0,3,1][i]);k.print.quad(f.at(a,.02,.05),f.at(c,.02,.05),f.at(c,v+.02,.05),f.at(a,v+.02,.05),q)}
 f.box(white(),u0-.05,u1+.05,v,v+.10,-.12,.09,'b')
 const roof=hall(k,f,{u0,u1,d,v,h:3.95,rise:2.75,bay,roof:'along',sides:'owgg',post:paint('zinc',0x9ba0a2),inner:0x35363a,hem:.18,gable:'w',sag:.13})
 // Cloth in grey and turquoise round every second post, none tied like the other.
 for(let i=0;i<=n;i++){const u=u0+i*bay,m=paint('canvas',i%2?pillar:turquoise),r=.27+.03*lot([i,3,12]);b.turn(m,...([f.at(u,0,-.08)[0],f.at(u,0,-.08)[2]] as [number,number]),[[r,v+.1],[r*.93,v+1.5],[r*1.05,v+2.7],[r*.92,v+3.9]],low?6:10)}
 // Clear panes along the edge, between posts of steel: one sees the cloths of the tables and those who sit at them.
 if(!low)panes(aside(s),[{f,a:u0+.1,c:u1,v0:v+.14,v1:v+1.05,o:.02}],{dim:.17,wide:1.45})
 for(let i=0;i<round((u1-u0)/1.45);i++){const a=u0+.1+i*1.45,c=min(u1,a+1.42);if(low&&i%2===0&&i)continue;if(low)washed(b,grey(.8+.5*lot([i,4,12])),()=>f.sheet(paint('glass',0x5c6a6b),a+.03,v+.14,a+2.8,v+1.05,.02));f.box(steel(),a-.02,a+.02,v+.1,v+1.12,-.02,.03,'b')}f.box(steel(),u0,u1,v+1.09,v+1.13,-.03,.04,'')
 // Tables on the edge, a bar down the middle, and the kitchen behind a dark cloth.
 for(let i=0;i<4;i++)dining(k,f,{u0:u0+.6+i*17.1,u1:u0+16.4+i*17.1,o0:-1.4,o1:-9.2,v,rows:low?2:3,w:i%2?1.9:2.3,gap:1.0,full:[.88,.76,.92,.6][i],seed:120+i,stand:.10,waiters:2,cloth:0xf0eee7,round:i%2===0})
 for(const [a,c] of [[-26,-17],[-3,7],[18,27]] as const){curtain(k,f,a-3.2,c+3.2,v,v+4.4,-13.2,paint('canvas',0x4a4540),1.7);f.box(paint('timber',0xe9e6dd),a,c,v,v+1.12,-12.1,-11.4,'b');f.box(paint('timber',0x3d3630),a-.06,c+.06,v+1.12,v+1.17,-12.2,-11.3,'')}
 for(let i=0;i<(low?24:122);i++){const r=(j:number)=>lot([i,j,129]),knot=.5+.5*sin(r(1)*31);if(knot<.22&&r(6)<.7)continue;k.person(...f.at(u0+1+(u1-u0-2)*r(1),v+.02,r(2)<.70?-.45-.5*r(3):-9.4-1.6*r(3)),false,tent.yaw+(r(2)<.70?.8:4)*(r(4)-.5),'loge')}
 if(!low)for(let i=0;i<n;i++){lamp(s.root,...f.at(u0+(i+.5)*bay,v+4.5,-4.4),.5,.10,.5);if(i%2)lamp(s.root,...f.at(u0+(i+.5)*bay,v+5.0,-9.6),.5,.10,.5)}
 // In the evening the lamps of the caterers are on: warm on the cloth overhead, in pools on the curtain at the back.
 if(s.night||s.evening){const share=s.night?1:.55,point=(u:number,y:number,o:number)=>f.at(u,y,o);litRoof(s,{u0,u1,d,every:bay,top:roof,point,hue:[1,.76,.46],share:.42*share});for(const [a,c] of [[-26,-17],[-3,7],[18,27]] as const)litWall(s,{u0:a-3.1,u1:c+3.1,v0:v+.1,v1:v+4.3,o:-13.0,every:bay*.62,point,hue:[1,.66,.34],share:.62*share})}
 // Black troughs stand along the foot of the wall; `planter` puts the ivy in.
 for(let i=0;i<13;i++){const u=trough(i);f.box(paint('fibre',0x24262a),u-.42,u+.42,0,.24,.16,.42,'b');}
 // The terrace in the sun at the park end, one step lower, and the smaller tent behind it.
 const t={u0:u0-12.8,u1:u0-.1,d:11.6,v:1.9};deck(k,f,{u0:t.u0,u1:t.u1,d:t.d,h:t.v,legs:false,skirt:0xe9e9e4,sides:'fkl',top:paint('timber',0x8d857a),o:-1.6});handrail(k,[f.at(t.u1,t.v,-1.7),f.at(t.u0+.1,t.v,-1.7),f.at(t.u0+.1,t.v,-13)],1.08,steel(),1.6);stairs(k,f.at(t.u0-3.0,0,-9.2),f.at(t.u0-.1,t.v,-9.2),1.8,paint('timber',0x8d857a))
 for(const [u,o,q] of [[-44.4,-4.4,1],[-40.1,-8.8,2],[-38.6,-4.0,3]] as const){const p=f.at(u,t.v,o);parasol(k,p[0],p[1],p[2],1.7,2.6,0xf0efe9,q)}dining(k,f,{u0:t.u0+.6,u1:t.u1-.4,o0:-3,o1:-12,v:t.v,rows:3,w:1.4,gap:1.6,full:.7,seed:131,stand:.3,cloth:0xe9e6dd})
 hall(k,f,{u0:u0-7,u1:u0-.05,d:12.2,v:0,h:5.1,rise:1.9,bay:3.5,roof:'along',sides:'gwwo',hem:.2});deck(k,f,{u0:u0-6.8,u1:u0-.2,d:11.8,h:v,legs:false,skirt:0xe9e9e4,sides:'f',top:paint('fibre',0x77736c),o:-.2});dining(k,f,{u0:u0-6.4,u1:u0-.6,o0:-1.2,o1:-6.4,v,rows:2,w:1.6,gap:1.1,full:.7,seed:134,cloth:0xf0eee7})
}
// ---------------------------------------------------------------- the end at the road
// The tower of the judges is the gate as well: a white wall with a way through it, glass boxes on top.
const gate={x:15,z:61.1} as const
function judges(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,gate.x,0,gate.z,PI-.05),W=white(),half=5.6,g=2.45,H=3.75,top=5.75,d=3.3
 for(const e of [-1,1])f.box(W,e<0?-half:g,e<0?-g:half,0,H,-d,0,'b');f.box(W,-half,half,H,top,-d,0,'')
 const list=boardsAt(s.site),dirt=(c:CanvasRenderingContext2D,w:number,h:number,n:number)=>{c.fillStyle='rgba(50,50,46,.10)';for(let x=1;x<n;x++)c.fillRect(w*x/n,0,2,h)}
 // The printed wall: two lines over the way through, small marks one under the other on both sides of it.
 const over=k.print.face('over the gate',1200,214,(c,w,h)=>{c.fillStyle='#f2f1ec';c.fillRect(0,0,w,h);word(c,'GRANDE PRÉMIO DE PORTUGAL',w/2,h*.32,h*.33,ink,'500',.05);word(c,'CASCAIS, MANUEL POSSOLO',w/2,h*.70,h*.36,ink,'600',.05);dirt(c,w,h,9)});k.print.quad(f.at(-half,H,.02),f.at(half,H,.02),f.at(half,top,.02),f.at(-half,top,.02),over)
 for(const e of [0,1]){const [a,c_]=e?[g,half]:[-half,-g],leg=k.print.face('beside the gate '+e,336,400,(c,w,h)=>{c.fillStyle='#f2f1ec';c.fillRect(0,0,w,h);for(let i=0;i<6;i++){const q=list[(i+e*2)%list.length],own=i%3===2;word(c,own?'CSI5*':i%3?q.name:'CASCAIS',w/2,h*(.10+.145*i),h*(own?.075:.056),own?'#b02a33':'#3a4356','600',.05)}dirt(c,w,h,3);c.fillStyle='rgba(90,84,70,.16)';c.fillRect(0,h*.95,w,h*.05)});k.print.quad(f.at(a,0,.02),f.at(c_,0,.02),f.at(c_,H,.02),f.at(a,H,.02),leg)}
 // Two hired cabins, one with the judges and the clock, one for those who speak.
 for(const [a,c,n] of [[-half+.1,-.35,6],[.35,half-.2,5]] as const){f.box(W,a,c,top,top+.16,-d+.1,.05,'');f.box(W,a,c,top+2.45,top+2.72,-d,.18,'');f.box(W,a,c,top+.16,top+2.45,-d+.1,-d+.2,'');for(const u of [a,c-.12])f.box(W,u,u+.12,top+.16,top+2.45,-d+.1,.05,'bt');f.box(W,a,c,top+.16,top+.50,-.02,.05,'')
  for(let i=0;i<=3;i++){const u=a+.05+(c-a-.1)*i/3;f.box(W,u-.04,u+.04,top+.5,top+2.45,-.03,.05,'bt')}if(low)washed(b,grey(1.25),()=>f.sheet(paint('glass',0x6b8088),a+.08,top+.5,c-.08,top+2.42,.0));f.sheet(W,a+.12,top+.18,c-.12,top+2.44,-d+.21);f.box(paint('canvas',0x1c2b52),a+.2,c-.2,top+.16,top+.93,-1.05,-.35,'b');for(let i=0;i<n;i++)f.box(paint('sheet',i%3?0x24272b:0xd9dade),a+.62+(c-a-1.2)*i/n,a+.62+(c-a-1.2)*i/n+.38,top+.95,top+1.24,-.62,-.58,'')
  for(let i=0;i<n;i++)k.person(...f.at(a+.5+(c-a-1)*(i+.5)/n,top+.18,-1.15-.5*lot([i,n,29])),i%3>0,PI+.5*(lot([i,n,30])-.5),'loge');if(!low)lamp(s.root,...f.at((a+c)/2,top+2.36,-1.7),1.1,.06,.16)}
 // Glass before them, corner posts and joints of the hired cabins, the machines and the lamps on top, joints and edges of the wall below (0010, 0020).
 if(!low)panes(aside(s),[[-half+.1,-.35],[.35,half-.2]].map(([a,c])=>({f,a:a+.12,c:c-.12,v0:top+.5,v1:top+2.45,o:.01})),{dim:.10,wide:1.6})
 const J=paint('steel',0xc9cbc7),K=paint('steel',0x5d6569);for(const [a,c] of [[-half+.1,-.35],[.35,half-.2]] as const){for(const u of [a-.02,c-.12])f.box(J,u,u+.14,top+.02,top+2.74,-.02,.075,'');f.box(J,a,c,top+2.42,top+2.47,.0,.09,'');f.box(K,a,c,top+.14,top+.18,.0,.075,'');const q=f.turned((a+c)/2,0,-d,PI),w2=(c-a)/2;for(let u=-w2+1.2;u<w2;u+=1.2)q.box(J,u-.02,u+.02,top+.16,top+2.6,0,.02,'k');q.box(K,-.45,.45,top+.18,top+2.16,0,.03,'k')
  const m=f.turned(a+1.2,top+2.74,-2.1,.1);m.box(paint('sheet',0xd9dad4),-.42,.42,0,.64,-.16,.16,'b');m.box(paint('fibre',0x24282a),-.36,.14,.08,.56,.16,.17,'k');for(const u of [a+.5,c-.5]){b.bar(K,f.at(u,top+2.7,-.2),f.at(u,top+3.05,-.2),.04,.04);f.turned(u,top+3.0,-.1,.2*(u>0?-1:1)).box(paint('steel',0x33383b),-.2,.2,0,.17,-.12,.10,'')}}
 if(!low){for(const e of [-1,1]){for(let v=.95;v<H;v+=.95)f.turned(e*half,0,-d/2,e*PI/2).box(J,-d/2,d/2,v-.006,v+.006,0,.004,'k');for(const o of [-1.1,-2.2])f.turned(e*half,0,o,e*PI/2).box(J,-.006,.006,0,top,0,.004,'k');f.box(J,e*half-(e>0?.07:0),e*half+(e>0?0:.07),0,top,.02,.045,'k');f.turned(e*g,0,-d/2,-e*PI/2).box(paint('canvas',0xdedfd9),-d/2+.05,d/2-.05,.02,H-.05,.01,.03,'k')
   f.box(K,e*(g+.02)-.03,e*(g+.02)+.03,0,H,.02,.05,'k')}f.box(K,-g,g,H-.02,H+.05,.02,.06,'k');f.box(J,-half,half,top-.06,top,.02,.06,'k');for(let i=0;i<=11;i++){const u=-half+.3+i*(2*half-.6)/11;for(const v of [.16,top-.14])f.box(K,u-.014,u+.014,v-.014,v+.014,.021,.026,'k')}}
 // Scaffold on its side with the stair, and the net that hangs on it.
 const S=half+.15;for(const u of [S,S+1.7])for(const o of [-.2,-d+.1])b.pipe(steel(),[f.at(u,0,o),f.at(u,top+3.6,o)],.03,low?3:6);for(let i=0;i<3;i++){const v=1.95*i,q=i%2;stairs(k,f.at(S+.45,v,q?-d+.3:-.4),f.at(S+.45,v+1.92,q?-.5:-d+.4),.75,steel());f.box(steel(),S,S+1.7,v+1.88,v+1.93,q?-.6:-d,q?0:-d+.7,'')}
 curtain(k,f.turned(S+1.75,0,-d/2,PI/2),-d/2,d/2,.3,top+3.3,0,paint('canvas',0xc9cbc8),.8);handrail(k,[f.at(-half,top+2.72,-.1),f.at(half,top+2.72,-.1)],.9,steel(),1.8)
 // Whoever is next waits under it, and those who have ridden talk it over.
 for(let i=0;i<9;i++){const r=(j:number)=>lot([i,j,28]);k.person(...f.at((r(1)<.5?-1:1)*(g-.4-.3*r(2)),.04,-d-.4-3.6*r(3)),false,6.3*r(4))}
}
// Where they give the prizes: white steps and a folded white wall, two pictures on trusses over it.
function podium(k:Work,s:Stage){
 const {b,low}=k,f=new Face(b,-3.2,0,61.4,PI+.05),W=white(),half=4.6,v=1.0
 deck(k,f,{u0:-half,u1:half,d:3.3,h:v,legs:false,sides:'',top:paint('fibre',0xdedcd4)});const base=k.print.face('front of the steps',1100,120,(c,w,h)=>{c.fillStyle='#f0efea';c.fillRect(0,0,w,h);word(c,'GRANDE PRÉMIO DE CASCAIS',w/2,h*.54,h*.50,ink,'600',.10)});k.print.quad(f.at(-half,0,.05),f.at(half,0,.05),f.at(half,v,.05),f.at(-half,v,.05),base)
 for(const [u,h,n] of [[-1.35,.30,'2'],[0,.50,'1'],[1.35,.20,'3']] as const){f.box(paint('sheet',blue),u-.66,u+.66,v,v+h,-1.9,-.7,'b');const q=k.print.face('step '+n,64,32,(c,w,h_)=>{c.fillStyle='#24427f';c.fillRect(0,0,w,h_);word(c,n,w/2,h_*.55,h_*.8,'#f1efe6','700',0)});k.print.quad(f.at(u-.3,v+.02,-.69),f.at(u+.3,v+.02,-.69),f.at(u+.3,v+h-.02,-.69),f.at(u-.3,v+h-.02,-.69),q)}
 const list=boardsAt(s.site),marks=k.print.face('wall of marks',900,440,(c,w,h)=>{c.fillStyle='#eeede8';c.fillRect(0,0,w,h);word(c,'CASCAIS',w/2,h*.14,h*.12,ink,'700',.16);for(let j=0;j<6;j++)for(let i=0;i<5;i++){const t=(i+j*2)%5,q=t===4?undefined:list[t%list.length];c.globalAlpha=.9;word(c,q?q.name:'CASCAIS',w*(i+.5+(j%2?.12:-.06))/5,h*(.30+.12*j),h*.040,(i+j)%4===0?'#8a8f96':ink,q?'600':'700',.05)}c.globalAlpha=1})
 f.box(W,-half,half,v,5.0,-3.4,-3.2,'');k.print.quad(f.at(-half,v,-3.18),f.at(half,v,-3.18),f.at(half,5,-3.18),f.at(-half,5,-3.18),marks);const wing=k.print.face('wing of the wall',300,520,(c,w,h)=>{c.fillStyle='#efeee9';c.fillRect(0,0,w,h);for(let j=0;j<9;j++)for(let i=0;i<2;i++){const q=list[(i+j*2)%list.length],own=(i+j)%3===0;word(c,own?'CASCAIS':q.name,w*(.27+.46*i),h*(.08+.105*j+(i?.03:0)),h*.020,own?'#8a8f96':ink,own?'700':'600',.05)}c.fillStyle='rgba(60,60,54,.13)';c.fillRect(w/2-1,0,2,h);c.fillStyle='rgba(90,84,70,.14)';c.fillRect(0,h*.965,w,h*.035)});for(const e of [-1,1]){const q=f.turned(e*(half+.95),0,-2.6,-e*.75);q.box(W,-1.35,1.35,0,4.7,-.14,.0,'b');k.print.quad(q.at(-1.33,.05,.012),q.at(1.33,.05,.012),q.at(1.33,4.66,.012),q.at(-1.33,4.66,.012),wing);if(!low){for(const u of [-1.35,1.31])q.box(steel(),u,u+.04,0,4.72,-.15,.03,'b');b.bar(steel(),q.at(0,3.6,-.16),q.at(0,.05,-1.9),.05,.05);b.slab(paint('concrete',0xa9a59b),...q.at(0,.12,-1.9),.6,.24,.4,'b')}}
 // The pictures: a large one for the ring and a narrow one with the order of the class, not hung at the same height.
 const A=f.at(.6,0,-4.6),B=f.at(-4.9,0,-4.4),D=paint('steel',0x15171a),frame=(c:Face,w:number,h:number,y:number)=>{c.box(D,-w/2-.08,w/2+.08,y-h/2-.08,y+h/2+.08,-.24,-.03,'');for(let i=0;i<4;i++)c.box(steel(),-w/2+w*(i+.5)/4-.04,-w/2+w*(i+.5)/4+.04,y-h/2,y+h/2,-.36,-.24,'f')}
 const F=new Face(b,A[0],0,A[2],PI+.05),G=new Face(b,B[0],0,B[2],PI-.10);frame(F,6.4,3.7,7.5);frame(G,3.0,3.0,7.1)
 for(const q of [f.at(-2.5,0,-5.3),f.at(3.7,0,-5.3),f.at(-6.3,0,-5.0)])tower(k,q[0],0,q[2],10.1,{yaw:.1,s:.42});truss(k,[f.at(-6.6,0,-5.2)[0],9.9,f.at(-6.6,0,-5.2)[2]],[f.at(4.1,0,-5.3)[0],9.9,f.at(4.1,0,-5.3)[2]],.40)
 // The camera on its own scaffold beside it.
 const c=new Face(b,-10.6,0,62.0,PI-.35);deck(k,c,{u0:-1.1,u1:1.1,d:2.2,h:3.3});{const cloth=k.print.face('cloth of the camera',220,320,(p,w,h)=>{p.fillStyle='#24427f';p.fillRect(0,0,w,h);for(let i=0;i<9;i++){p.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(8,14,34,.10)';p.fillRect(w*lot([i,4,31]),0,w*.07,h)}word(p,'CASCAIS',w/2,h*.40,h*.115,'#eef0ee','700',.12);word(p,'CSI5*',w/2,h*.55,h*.085,'#cfd8ea','600',.05);p.fillStyle='rgba(120,110,88,.28)';p.fillRect(0,h*.95,w,h*.05)});for(const q of [c,c.turned(-1.1,0,-1.1,-PI/2)])k.print.quad(q.at(-1.08,.08,.04),q.at(1.08,.08,.04),q.at(1.08,3.18,.04),q.at(-1.08,3.18,.04),cloth)}handrail(k,[c.at(-1.05,3.3,-.05),c.at(1.05,3.3,-.05),c.at(1.05,3.3,-2.1)],1.0,steel(),1.1);k.person(...c.at(.2,3.3,-1.1),false,PI-.2);b.slab(D,...c.at(.2,4.9,-.62),.24,.26,.62,'')
 void low;const p=F.at(0,7.5,-.02),q=G.at(0,7.1,-.02);return [{x:p[0],y:p[1],z:p[2],yaw:PI+.05,w:6.4,h:3.7},{x:q[0],y:q[1],z:q[2],yaw:PI-.10,w:3.0,h:3.0}]
}
// The wall along the avenue: ochre render on stone, a coping of slabs, and over it the dark printed cloth that keeps the street out.
function avenue(k:Work){
 const {b}=k,f=new Face(b,2,0,68.1,PI),W=36,B=paint('stone',0x8d7a64),R=paint('render',0xc99a72);for(let u=-W;u<W;u+=5.2){const t=.90+.16*lot([u,3,68]);washed(b,[t,t*.985,t*.96],()=>{f.box(B,u,min(W,u+5.2),0,.55,-.32,.03,'');f.box(R,u,min(W,u+5.2),.55,1.55,-.30,0,'')})}f.box(paint('concrete',0x8b8175),-W,W,1.55,1.66,-.36,.06,'')
 curtain(k,f,-W,W,1.70,3.35,-.1,paint('canvas',0x272f36),2.6);for(let i=0;i<7;i++){const u=-31+10.3*i,q=k.print.face('cloth of the avenue '+i%2,420,120,(c,w,h)=>{c.fillStyle='#272f36';c.fillRect(0,0,w,h);word(c,i%2?'CASCAIS':'CSI5*  MANUEL POSSOLO',w/2,h*.53,h*(i%2?.56:.34),'#cfd3d3','600',.08)});k.print.quad(f.at(u-2.4,1.85,-.05),f.at(u+2.4,1.85,-.05),f.at(u+2.4,3.2,-.05),f.at(u-2.4,3.2,-.05),q)}
}
const streetHouses:readonly (House&{x:number,z:number,yaw:number,y?:number,cut:[number,number]})[]=[
 {x:48,z:83,yaw:PI,w:15.6,d:5.2,floors:2,storey:2.75,wall:0xe9e4d6,shutter:0x3f5d4a,foot:0x8f97a0,seed:2951,cut:[46,86],chimneys:2},
 {x:-17.4,z:86.4,yaw:PI+.03,w:18.6,d:10.4,floors:2,storey:3.0,wall:0xe6cfa6,shutter:0x355a50,foot:0x9a8f7c,seed:2952,cut:[-17,91],chimneys:2,balcony:true},
 {x:-36.4,z:87.4,yaw:PI-.02,w:18.4,d:10.0,floors:2,storey:3.15,wall:0xf0ede3,shutter:0x7a3a34,foot:0x8c8a84,seed:2953,cut:[-36,92],chimneys:1,roof:{kind:'gable',skin:'tile',rise:2.4,eave:.4,cover:0xa35c3d,trim:0xe9e4d6,pipes:[0,1]}},
 {x:12.4,z:91.4,yaw:PI-.05,w:8.6,d:13.2,floors:2,storey:3.0,wall:0xdfe0da,stone:0xbfc0ba,shutter:0x2f4e6b,foot:0x7e8890,seed:2954,cut:[12,99],balcony:true},
 {x:8.8,z:-77.6,yaw:0,w:17,d:18,floors:2,storey:2.85,wall:0xe3b58f,shutter:0x3f5d4a,foot:0x9a8878,seed:2955,cut:[6,-91],chimneys:3,balcony:true}]
function road(k:Work,s:Stage){
 const {b,low}=k,g=new Face(b,5.6,0,61.6,PI+.04)
 for(const [u,q] of [[-1.75,3.4],[1.75,3.4]] as const){pagoda(k,g,{u,s:q,h:2.55,rise:2.35,hem:.26,walls:'k'});g.box(paint('timber',0xe7e4da),u-1.2,u+1.2,0,1.05,-1.5,-.95,'b')}barrier(k,[[9.1,60.9],[2.2,60.8]])
 // Offices of the show in three hired cabins under the trees, their colour is of another firm each year.
 for(let i=0;i<3;i++){const q=new Face(b,-14.2-i*3.1,0,63.0-i*2.4,PI-.66);cabin(k,q,{w:5.9,d:2.4,h:2.62,wall:[0xe7e6e0,0xdfe1e2,0xd9d2c4][i],skin:i===1?'panels':'ribs',trim:[0x5f6a72,0xd8dad8,0x6d6458][i],lift:.16,foot:.06,seed:2901+i,machines:1,front:[{kind:'window',at:i%2?-1.7:.4,w:1.2,v:1.0,h:1.0},{kind:'door',at:i%2?.1:-1.9,w:.88,colour:0xf0efe9},{kind:i===2?'print':'window',at:2.0,w:i===2?.8:1.2,v:i===2?.6:1.0,h:i===2?1.5:1.0,name:'plan on the office',draw:(c,w,h)=>{c.fillStyle='#f0eee6';c.fillRect(0,0,w,h);c.fillStyle=ink;c.fillRect(0,0,w,h*.16);c.fillStyle='#7f9a66';c.fillRect(w*.1,h*.24,w*.8,h*.38);c.fillStyle='#d9c9a2';c.fillRect(w*.22,h*.31,w*.52,h*.24);c.fillStyle='rgba(40,44,52,.6)';for(let j=0;j<7;j++)c.fillRect(w*.1,h*(.68+.04*j),w*(.75-.3*lot([j,2,29])),h*.014)}}],right:[{kind:'grille',at:-.4,w:.5}]});for(let j=0;j<2;j++)k.b.slab(paint('fibre',0x26292b),...q.at((i%2?.1:-1.9),.08+.0*j,.35),1.0,.12,.7,'b')}
 avenue(k);clock(k,29.6,59.0,PI+.55);clock(k,-26.2,-46.8,.62);void s
 for(let i=0;i<(low?8:30);i++){const r=(j:number)=>lot([i,j,33]);k.person(r(1)<.4?2.4+6.6*r(2):-20+34*r(2),.03,r(1)<.4?61.9+1.6*r(3):63.6+2.2*r(3),false,6.3*r(4))}
 // The houses on the other side of the avenue, where the survey has them: plaster, frames of stone, green or blue shutters, hollow tiles.
 for(const h of streetHouses)dwelling(k,new Face(b,h.x,h.y??0,h.z,h.yaw),h)
 // The low building of the club behind the tent, and a lorry with its door open at the warm-up.
 truck(k,57.8,0,54.5,PI*.55,{c:0xe9e9e5,cab:0xdadad5,band:0x4d7480})
}
// ---------------------------------------------------------------- the end at the park
function park(k:Work,s:Stage){
 const {b,low}=k,f=s.floor,o=outlineOf(f,5.9),i0=8,pts=o.slice(i0,16)
 // People stand three deep along the walk, and lean on whatever there is.
 const in_=outlineOf(f,.95).slice(i0,16);barrier(k,in_.map(p=>[p[0],p[1]] as Corner))
 for(let i=0;i<(low?30:120);i++){const r=(j:number)=>lot([i,j,41]),t=r(1)*(in_.length-1),j=min(in_.length-2,floor(t)),e=t-j,near=r(2)<.62?.35+.35*r(3):1.2+3.4*r(3),a=in_[j],c=in_[j+1],l=hypot(c[0]-a[0],c[1]-a[1]),x=a[0]+(c[0]-a[0])*e,z=a[1]+(c[1]-a[1])*e,q:[number,number]=[(c[1]-a[1])/l,-(c[0]-a[0])/l],g=q[0]*x+q[1]*z>0?1:-1;k.person(x+g*q[0]*near,.06,z+g*q[1]*near,false,near<1?atan2(-g*q[0],-g*q[1])+.5*(r(4)-.5):6.3*r(5))}
 for(let i=0;i<pts.length-1;i++)curtain(k,new Face(b,(pts[i][0]+pts[i+1][0])/2,0,(pts[i][1]+pts[i+1][1])/2,atan2(-(pts[i+1][1]-pts[i][1]),pts[i+1][0]-pts[i][0])),-hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1])/2,hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1])/2,.1,1.25,0,paint('canvas',0x20303a),2.4)
 // A third small stand where the walk begins, turned to the middle.
 scaffoldStand(k,{x:-27.9,z:-43.6,yaw:.80,w:10.4,rows:6,seat:()=>0x22262c,full:.8,seed:297,skirt:blue,first:.95,up:.34,back:.80,aisles:[.6]})
 // The bar with the van, half under the trees.
 truck(k,20.5,0,-55.4,PI*.60,{c:0xf0efe9,cab:0xe6e4dc,band:0xa8442f});pagoda(k,new Face(b,28.6,0,-48.6,-.75),{u:0,s:3.4,h:2.4,rise:2.1,hem:.3,walls:'k'})
}
// ---------------------------------------------------------------- light on masts
function masts(k:Work,lens:Lens[]){
 const {b,low}=k,H=24.5
 ;([[-40.4,-28.6,.9],[-39.6,51.4,2.3],[44.6,-31.6,-.9],[47.4,57.2,-2.35]] as const).forEach(([x,z,yaw],i)=>{
  b.turn(paint('zinc',0x9ea3a2),x,z,[[.34,0],[.30,3],[.17,H]],low?7:12);b.slab(paint('concrete',0xa29d92),x,.35,z,1.3,.7,1.3,'b');const f=new Face(b,x,0,z,yaw),m=paint('zinc',0xa9aeae)
  for(const v of [H-3.1,H-1.6,H-.1])f.box(m,-2.3,2.3,v-.05,v+.05,.02,.12,'');for(const u of [-2.2,0,2.2])f.box(m,u-.05,u+.05,H-3.2,H+.5,.0,.10,'');f.box(m,-1.0,1.0,H-3.75,H-3.68,-.7,.9,'');handrail(k,[f.at(-1,H-3.68,.9),f.at(1,H-3.68,.9)],1,m,1)
  for(let j=0;j<3;j++){const p=f.at(0,H-2.75+1.5*j,.18);lampBar(k,lens,p[0],p[1],p[2],{yaw,w:4.5,n:low?3:5,aim:[-x*.12,0,z*.15],size:.62,seed:310+i*4+j})}})
}
// ---------------------------------------------------------------- what lies behind
function behind(k:Work,root:T.Object3D){
 const {b,low}=k
 // Boxes for the horses under blue-green cloth, ten rows beside the road behind the trees.
 const T=paint('canvas',0x3f7f84),W=paint('canvas',0xe6e6e0),f=new Face(b,78,0,-46,-.42);for(let i=0;i<4;i++)for(let j=0;j<3;j++){if(i===3&&j===2)continue;const u=-14+i*8.2,o=26-j*25;f.box(W,u-2.7,u+2.7,0,2.5,o-22,o,'bt');for(const e of [-1,1])b.quad(T,...(e>0?[f.at(u+2.8,2.5,o),f.at(u+2.8,2.5,o-22),f.at(u,3.5,o-22),f.at(u,3.5,o)]:[f.at(u-2.8,2.5,o-22),f.at(u-2.8,2.5,o),f.at(u,3.5,o),f.at(u,3.5,o-22)]) as [P3,P3,P3,P3])}
 truck(k,-57.6,0,16.5,0,{c:0xeceae4,cab:0x2c3f63,horses:true,band:0x2c3f63});truck(k,-57.2,0,36.5,.02,{c:0xdfe1df,cab:0x243a66,horses:true});truck(k,-69.6,0,-7,PI,{c:0xeeece6,cab:0x9b2f2c})
 // The lamps of the avenue behind the steps: a slim mast that parts into two bows, some with one. From the ring one sees the bows over the last row.
 const post=paint('steel',0xb4b9ba),head=paint('steel',0xd9dcda);for(let i=0;i<7;i++){const x=-57.4-.4*lot([i,1,52]),z=-26+12.6*i+1.4*lot([i,2,52]),h=9.4+.5*lot([i,3,52]),yaw=.10*(lot([i,4,52])-.5);b.pipe(post,[[x,0,z],[x,h-1.5,z]],.055,low?4:7)
  for(const e of i%3===1?[1]:[-1,1]){const at=(t:number):P3=>[x+.4*yaw*t,h-1.5+1.5*Math.sin(t*1.9)/Math.sin(1.35),z+e*(2.3*t*t+.25*t)],n=low?3:7;b.pipe(post,Array.from({length:n+1},(_,j)=>at(.86*j/n)),.034,low?3:5);const q=at(.90);b.slab(head,q[0],q[1]+.01,q[2]+e*.18,.20,.10,.62,'');lamp(root,q[0]+.02,q[1],q[2]+e*.18,.17,.03,.52)}}
 for(let i=0;i<(low?10:46);i++){const r=(j:number)=>lot([i,j,51]);k.person(-64+8.6*r(1),.03,-26+88*r(2),false,r(3)<.5?0:PI)}
}
const marks=(s:Stage):Panel[]=>{
 const h=houseOf(s.site),list=boardsAt(s.site),fill=(c:CanvasRenderingContext2D,w:number,q:number,p:string)=>{c.fillStyle=p;c.fillRect(0,0,w,q)}
 return [
  {w:7.7,draw:(c,w,q)=>{fill(c,w,q,'#17284f');letter(c,{...h,ink:'#f3f3ee'},w,q,.5,1.05)}},
  {w:5.76,draw:(c,w,q)=>{fill(c,w,q,'#f1f1ec');word(c,'CASCAIS',w/2,q*.52,q*.72,ink,'700',.18)}},
  {w:5.76,draw:(c,w,q)=>{fill(c,w,q,'#3a424b');word(c,'HIPÓDROMO MANUEL POSSOLO',w/2,q*.53,q*.42,'#f3f3ee','500',.06)}},
  {w:5.76,draw:(c,w,q)=>{fill(c,w,q,'#f1f1ec');word(c,list[1].name,w/2,q*.53,q*.40,'#2b3a2e','600',.05)}},
  {w:5.76,draw:(c,w,q)=>{fill(c,w,q,'#5d2a22');word(c,list[2].name,w/2,q*.53,q*.44,'#f0e4d2','500',.02,'"EB Garamond",serif')}},
  {w:3.84,draw:(c,w,q)=>{fill(c,w,q,'#17284f');word(c,'CSI5*',w/2,q*.53,q*.62,'#f3f3ee','700',.04)}}]
}
// Who works here. The camera that looks over the stand rides on a red lift behind the last wall; one more stands on the sand of the old
// track, one in the grass in front of the tent. The crew has its poles in the corner where nobody rides.
const prize=[-20.0,-43.6,2.62] as const
const crew=[[-27.0,40.4,2.9],[31.9,17.4,1.5],[31.6,28.2,1.6]] as const
function atWork(k:Work,s:Stage,G:Put[]){
 const e=edge(s.floor),at=(x:number,z:number,by:number,turn=0)=>e.at(along(s.floor,x,z),by,turn)
 lift(k,-57.3,-13.4,PI/2+.05,{up:12.6,out:5.2});tv(k,G,...at(-33.7,-1.5,2.0,.2),3,{kind:'camera',shade:true});tv(k,G,crew[1][0],crew[1][1],-PI/2-.2,8,{kind:'camera'});tv(k,G,...at(24.6,57.8,1.5,.2),11,{kind:'tripod'})
 for(const [x,z] of [[-33.2,22],[-33.9,-14],[-21,-46.2],[8,-50.7],[32.7,-23],[34.4,34],[31.6,49],[-3,60]] as const)mike(k,...at(x,z,-.5));for(const [x,z] of [[-33.5,10],[4,-51.7],[33.6,-3]] as const)remote(k,...at(x,z,.12),1.02,x+z)
 press(k,G,crew[2][0],crew[2][1],-PI/2-.45,4,5);press(k,G,-25.4,-40.2,.62,2,9);steward(k,G,-24.6,-28.0,1.9,12);steward(k,G,-25.4,-27.6,2.6,15);steward(k,G,11.4,59.0,PI+.25,7);steward(k,G,...at(-32.9,30.4,1.6),4)
 crewCorner(k,G,crew[0][0],crew[0][1],2.52,6,{poles:[0x24427f,0xf0efe8],people:4});backstage(k,G,-9.4,64.0,PI+.2,5);speaker(k,G,...at(-33.6,8.0,1.3),2.0);speaker(k,G,...at(-32.6,-31,1.3),2.0);tap(G,-35.6,-27.4,1.2)
 cable(k,[[-35.9,-1.2],[-36.0,-12],[-35.7,-22],[-35.0,-28.6]],{y:.02,r:.012,seed:4});cable(k,[[33.0,16.6],[34.1,14],[34.2,8]],{y:.03,r:.010,seed:7})
 G.push({kind:'ambulance',x:33.2,z:61.2,yaw:-1.95},{kind:'golf',x:25.6,z:61.6,yaw:-1.6},{kind:'quad',x:21.6,z:62.6,yaw:2.2},{kind:'cone',x:21.0,z:60.9,yaw:1},{kind:'cone',x:11.0,z:61.6,yaw:2},{kind:'barrow',x:-29.6,z:38.0,yaw:.5})
}
function* whole(asked:Stage){
 const s=atHome(asked,29)
 const lens:Lens[]=[],lids:Lid[]=[{x:45,z:8.6,w:20,d:68.6,y:6.3},{x:14.8,z:62.8,w:11,d:3.4,y:5.8}],open=under(lids),f=s.floor
 const base=yard(s,291,open);ground(base.k,s);planter(base.k,f,s.root,s.site,s.night);base.end();yield
 for(const i of [0,1]){const y=yard(s,292+i,open);stand(y.k,s,i);y.end();yield}
 const old=yard(s,295,open);terrace(old.k);const wind=flags(s,old.k,poles(),{wind:2.72,force:.34,own:cloths(s.site)});old.end();yield
 const guest=yard(s,296,open);guests(guest.k,s);guest.end();yield
 const end=yard(s,297,open);judges(end.k,s);const at=podium(end.k,s);road(end.k,s);end.end();yield
 const far=yard(s,298,open);park(far.k,s);masts(far.k,lens);behind(far.k,s.root);far.end();lenses(s,lens);yield
 const work=yard(s,301,open),G:Put[]=[];if(today(asked))atWork(work.k,s,G);work.end();gear(s,G);yield
 herd(s.root,riders());cars(s,[...lane([-73,17],[-112,17],1,.9),...lane([-73,27.5],[-112,27.5],2,.96),...lane([-73,32.6],[-112,32.6],3,.9),...lane([-73,43.5],[-112,43.5],4,.94),...lane([-73,52],[-112,52],5,.9),...lane([-73,64],[-112,64],6,.82),...lane([34,-107],[62,-93],7,.9)],.02,100)
 vehicles(group(s.root),[{kind:'Saloon',x:-20.6,z:51.2,yaw:.73+PI/2,paint:0x9d1418,dust:.05},{kind:'Saloon',x:prize[0],z:prize[1],yaw:prize[2],paint:0x5e0d15,dust:0},{kind:'Hatchback',x:-13.4,z:56.6,yaw:1.21+PI/2,paint:0xe6e8e7,dust:.08}],{low:s.low});yield
 const b=yard(s,299),p=(x:number,z:number)=>along(f,x,z),L=p(34,43),R=p(33,-22)
 ribbon(s,b.k.b,f,{panels:marks(s),mud:'#5f5a3c',glow:s.night?.60:s.evening?.4:.18,runs:[
  {from:.2,to:p(-33.6,5),show:[0,1,2,1,3]},{from:p(-33.6,5),to:p(-29,-38.5),show:[1,0,1,2]},{from:p(-29,-38.5),to:p(...open_[0]),show:[0,2,4,0,1]},{from:p(...open_[1]),to:R-.6,show:[0,5,3,2]},
  {from:L+.5,to:p(22,60),show:[2,0]},{from:p(9.2,60),to:p(2.2,60),show:[1,5]}]});b.end()
 const by=passers(s,'cascais'),air=aloft(s,'cascais')
 return {step:(q:ArrayLike<number>)=>{by(q[0]/120);air(q[0])},screens:at,board:hallScreen({aspect:at[0].w/at[0].h,side:0,bright:asked.night?1.35:1.12,dark:'#24427f',colour:'#24427f',title:'Grande Prémio de Cascais',crest:()=>{}}),seldom:(t:number)=>wind(t/60),things:[...(today(asked)?[...crew,[-25.0,-27.8,.9] as const]:[]),...f.keep??[],...[-1.5,0,1.5].map(q=>[prize[0]+q*sin(prize[2]),prize[1]+q*cos(prize[2]),1.0] as const)].map(([x,z,r])=>({x,z,r,h:1.7}))}
}
// Horses that wait for their turn walk and trot round the warm-up.
function riders():Pony[]{
 const r=(i:number,j=0)=>lot([29,i,j]),gaits:Pony['gait'][]=['walk','trot','trot','canter','walk','trot'] as Pony['gait'][]
 return gaits.map((gait,i)=>({x:85,y:.05,z:37,yaw:0,coat:r(i,3),gait,track:{x:85,z:37,a:20-1.9*(i%3),b:13.5-1.6*(i%3),yaw:-.68,speed:gait==='walk'?1.6:gait==='trot'?3.2:5.4,phase:i*1.13+r(i)}}) as Pony)
}
// ---------------------------------------------------------------- what grows
function growth():Plant[]{
 // Whatever grows behind the steps for the winners stands clear of the two screens and their towers.
 const out:Plant[]=[],r=(i:number,j:number)=>lot([i,j,29]),clear=(x:number)=>x>-10.5&&x<5.6?4.1:0
 // Between the ring and the avenue stands one close row: Monterey cypresses nearly black, two slender ones, and what sowed itself.
 for(const [x,z,h,n] of [[-22.6,66.2,14.6,1],[-15.2,66.6,16.2,2],[-7.4,66.4,13.2,0],[-1.2,66.8,15.4,2],[5.2,66.9,12.4,1],[-29.4,63.4,11.6,0]] as const)out.push({kind:'pine',name:'macro'+n,x,y:0,z:z+clear(x),w:h*[.50,.66,.42][n],h,yaw:x*1.7,tint:.86+.22*r(x,1)})
 for(const [x,z,h] of [[-19.2,65.6,13.2],[-11.4,66.9,14.4],[1.9,65.9,12.2],[28.2,65.8,11.8]] as const)out.push({kind:'cypress',x,y:0,z:z+clear(x),w:h*.16,h,yaw:x,tint:.60+.2*r(x,1)})
 for(let i=0;i<8;i++){const x=[-26,-18,-10,-4,3.6,25,30.6,34.5][i],h=6.2+3.0*r(i,4);out.push({kind:i%3?'olive':'pine',x:x+1.2*r(i,2),y:0,z:65.4+1.6*r(i,3)+clear(x+1),w:h*(.62+.14*r(i,5)),h,yaw:i*2.3,tint:.60+.22*r(i,6)})}
 // Norfolk pines look over everything on three sides, planted when the villas were built.
 for(const [x,z,h,n] of [[-68,-24,19,0],[-74,41,17.5,1],[47,90,18.5,0],[-38,88,16.5,1],[118,24,20,0],[24,-92,18,1]] as const)out.push({kind:'pine',name:'norfolk'+n,x,y:0,z,w:h*.45,h,yaw:x,tint:.62+.16*r(x,31)})
 for(const [x,z,h,n] of [[-61,-35,13.5,1],[-59.4,-44,12,0],[-71,56,14,2],[-64,72,12.8,0],[62,71,14.8,2],[70,75,13,1],[112,40,15,2],[108,18,13.6,0],[97,14,14.4,1],[84,8,13,2]] as const)out.push({kind:'pine',name:'macro'+n,x,y:0,z,w:h*[.50,.66,.42][n],h,yaw:x*1.7,tint:.84+.22*r(x,1)})
 // Over it the trees of the park, close together and three to six metres higher than the last row: holm oaks, Monterey cypresses, one gap where the lift stands.
 for(const [x,z,h,n] of [[-60.6,-27,11.6,3],[-63.5,-19.6,13.2,1],[-59.8,-8.4,10.4,3],[-64.4,13.4,14.6,2],[-60.8,19.8,10.6,3],[-61.6,26.4,12.4,3],[-63.8,33.2,13.8,0],[-60.4,46.6,11.8,3],[-62.4,52.4,12.6,1]] as const)
  out.push({kind:n===3?'olive':'pine',...n===3?{name:'oak'+(lot([x,z,3])<.5?1:2)+'+'}:{name:'macro'+n},x,y:0,z,w:h*(n===3?.86:[.50,.66,.42][n]),h,yaw:x*2.3,tint:.78+.24*r(z,3)})
 // The lamps of the steps reach one large grey poplar behind the last row, and the tips of a few young cypresses (0019).
 out.push({kind:'olive',name:'poplar1+',x:-61.4,y:0,z:3.4,w:12.6,h:15.6,yaw:1.1,/* grey, and the one tree the lamps reach: (66, 73, 54) on 0019 */tint:1.7,dye:[1.06,1.0,1.62]});for(const [x,z,h] of [[-57.2,17.6,9.2],[-57.6,12.2,10.4],[-57.0,-3.6,8.9],[-57.4,29,9.6],[-57.8,40.4,10.1]] as const)out.push({kind:'cypress',x,y:0,z,w:h*.36,h,yaw:z,tint:1.0})
 for(const [x,z,h] of [[60.6,17.4,9.4],[-31.4,-31.6,6.2]] as const)out.push({kind:'pine',x,y:0,z,w:h*.8,h,yaw:x,tint:.7})
 return out
}
export const cascais:Setting={fair:null,whole,
 // The white tower at the marina is white. The roofs on the ridge are old tiles under pines: one sees a gable here and there, no row of them.
 land:{town:b=>{const x=b.p[0],z=b.p[1],D=hypot(x,z);if(D<140){let X=0,Z=0;for(let i=0;i<b.p.length;i+=2){X+=b.p[i]*2/b.p.length;Z+=b.p[i+1]*2/b.p.length}if(streetHouses.some(h=>hypot(h.cut[0]-X,h.cut[1]-Z)<3))return undefined}if(b.n==='Edificio Onda Branca')return {...b,h:46,own:{kind:2,walls:[[2,0xe9e8e2] as const],trim:[0xf4f3ee],storey:3.0,deck:[9,0xc9c5bb] as const}};return D>250&&b.h<18&&b.k<3?{...b,h:b.h*(.52+.22*lot([round(x),round(z),7])),own:{...b.own,roofs:[[7,0x8d6350] as const,[7,0x7d5a49] as const,[7,0x9b7560] as const]}}:b},keep:(x,z,h)=>!(x>-66&&x<59&&z>-59&&z<70&&(abs(x)<57||h<14)),plants:growth(),lawn:0x4f6a34,field:0x68703f,soil:0x9b8868}}
