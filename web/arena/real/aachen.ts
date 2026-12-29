// Aachen, the Hauptstadion of the Soers as it stands: measured from the aerial survey and some three
// hundred photographs. A horseshoe of lawn. On the closed end twenty rows bend round it under twelve
// barrel vaults of ribbed sheet, on the gate side the main stand with its flat roof on slim columns,
// on the left the stand with navy girders, on the right the white one behind a lane of asphalt.
import * as T from 'three'
import {gear,press,type Put} from './ringside'
import type {Corner} from '../../../content/small'
import {floorAt} from '../../../content/small'
import {drawn} from '../../flags'
import {Face} from '../joinery'
import {lamp} from '../../bulbs'
import type {P3} from '../body'
import {arch,bank,begin,clear,fence,flank,flight,P,screen,speakers,words,type Work} from '../parts'
import {letter,type Sponsor} from '../sponsors'
import {paint,shelter,type Open} from '../surfaces'
import {atWork} from './at-work'
import {bowl,lineOf,nearest,tubes,yawAt,type Line} from './bowl'
import {hoarding,laid,legend,paling,pavement} from './edge'
import {mound,turfed} from '../sward'
import {garden} from './hedge'
import {array,basket,nation} from './hung'
import {chair} from './bits'
import {masts} from './masts'
import {peaks,pavilion} from './pavilion'
import {tivoli} from './tivoli'
import {ways} from './grass-roads'
import {works,type At} from './works'
import type {Plant} from '../../groves'
import {shells} from './seats'
import {deep as rise,spot,track} from './spot'
import {trays,waters} from './water'
import {stadiumRoof,vault} from './stadium-roof'
import type {Stage,Built} from './stage'
const reed=[0xffffff,0xd9e0a8,0xc4cf86,0xeef0cf].map(c=>new T.Color(c)),sedge=reed.map(c=>c.clone().multiplyScalar(2.3))
const glow=(s:Stage,k:Work,x:number,y:number,z:number,w:number,h:number,d:number)=>{s.night||s.evening?lamp(k.glass,x,y,z,w,h,d):k.b.slab(paint('fibre',0xdfe2df),x,y,z,w,h,d,'t')}
const {sin,cos,PI,min,max,round,abs,hypot,atan2,sqrt}=Math
// A round floodlight under the edge of a roof, burning in the afternoon as well: the cameras want it. It looks out at the lawn and down.
let burning:T.MeshBasicMaterial|undefined
const lens=()=>burning??=new T.MeshBasicMaterial({color:new T.Color(1,.97,.90).multiplyScalar(26),name:'Floodlight that burns'})
const lit=(k:Work,[x,y,z]:P3,[u,v]:readonly [number,number],r:number)=>{const n=9,at=(a:number,h:number,f:number):P3=>[x+a*v+f*u,y+h,z-a*u+f*v],e=Array.from({length:n},(_,i)=>{const a=i/n*2*PI;return at(r*cos(a),r*sin(a)*.86,.04-r*sin(a)*.5)});k.b.bar(P.dark(),at(0,.05,-.42),at(0,-.02,-.03),r*1.7,r*1.7);for(let i=0;i<n;i++)k.b.tri(lens(),at(0,0,.07),e[i]!,e[(i+1)%n]!);k.b.bar(P.dark(),at(0,.1,-.3),at(0,.62,-.3),.07,.07)}
const seat=0x173768,brick=0x8b9190,asphalt=0x65655f
// Who has booked the boards. All invented; colours and places are those of the show.
const S=(name:string,paper:string,ink:string,face:0|1|2|3=0):Sponsor=>({name,paper,ink,face})
const house=S('ARNSBECK','#0f4a33','#dcc77e',1),orange=S('RURKRAFT','#dd5a1c','#ffffff',2),slate_=S('RURKRAFT','#16191c','#d9dcdd',2),navy=S('AUTOHAUS KRAPOLL','#1b2633','#f2f3f3',2),white=S('Tierklinik Lousberg','#f1f2f0','#1c4f91',0),red=S('PRINTEN KLINKENS','#7a1626','#f4e6cf',1),blue=S('WURM & INDE BANK','#1f4d9a','#ffffff',0),lime=S('Hermanns Dachbau','#e9c22b','#23282b',2),pale=S('WESTSTADT NETZ','#eef1f3','#27405e',2),brown=S('PRINTEN KLINKENS','#3a1419','#f1e5d2',1),iron=S('EISEN NIESSEN','#f3f3f0','#b11c2b',2),jet=S('AUTOHAUS KRAPOLL','#15181b','#f3f4f4',2)
const teams=['GER','NED','BEL','FRA','GBR','IRL','SUI','SWE','USA','BRA','ITA','ESP','AUT','DEN','CAN','AUS','JPN','UAE','NOR','POL','POR','MEX','NZL','FIN'].filter(drawn)

// ---- the main stand, on the side of the gate ----
function main(s:Stage){
 // Measured on 0928: the first row stands two metres over the lawn, the last at eight and a half, and the parapet rises nearly three metres over that.
 const half=52.5,rows=24,up=.284,back=.84,y=2.0,top=y+(rows-1)*up,rear=-.6-rows*back+back/2,head=(z:number)=>17.1+.05*(z-.6),floor=10.1
 const open=bounced(shelter([17,.4],[1.0,0],-38,half,(_,z)=>head(z))),{k,end,root}=rise(s,spot(s,-4.8,71,PI),open,31,.45),{b,low,print}=k,wall=paint('concrete',0xa19e94),steel=0x74776f
 bank(k,{x0:-half,x1:half,y,z:-.6,rows,up,back,blocks:10,pitch:.52,aisle:1.25,full:.94,seat:()=>seat,step:paint('concrete',0x6e6b63),wall})
 // The slab the first row stands on reaches out over the pavement, dark below.
 b.slab(paint('concrete',0x3f3e3b),0,.62,-1.5,2*half-.4,1.24,.4,'bk');b.slab(wall,0,1.62,-.14,2*half,.80,.2,'');b.wall(wall,0,[-half,0,-.03],[half,0,-.03],1.22,2.02,[1,0,0]);b.slab(P.precast(),0,2.0,-.4,2*half,.07,.72)
 for(let i=0;i<=(low?10:30);i++)b.slab(wall,-half+.2+(2*half-.4)*i/(low?10:30),.62,-.5,.24,1.24,.5,'tb')
 // Its two ends are walls of cast concrete. One sees the joints of the boards it was poured between and the plugged holes of the ties.
 if(!low)for(const e of [-1,1]){const f=new Face(b,e*(half+.239),0,0,e*PI/2),joint=paint('concrete',0x99978f),plug=paint('concrete',0x7a7871),end_=rear-5.95,over=(z:number)=>z<rear?top+.16:y+.46+(top-y+.05)*max(0,(-.5-z)/(-.5-rear)),box=(m:ReturnType<typeof paint>,z0:number,z1:number,v0:number,v1:number)=>f.box(m,min(-e*z0,-e*z1),max(-e*z0,-e*z1),v0,v1,0,.007,'k')
  for(let i=0;i<10;i++){const z=-.9-i*2.7;if(z<end_)break;box(joint,z-.011,z+.011,0,over(z));for(const o of [-.68,-2.02])for(let v=.62;v<over(z+o)-.2;v+=1.38)if(z+o>end_)box(plug,z+o-.024,z+o+.024,v-.024,v+.024)}
  for(const v of [2.76,5.52,8.28]){const z=-.5-(v-y-.46)/(top-y+.05)*(-.5-rear);if(z>rear)box(joint,min(-.05,z),end_,v-.010,v+.010)}}
 for(const h of [.95,.52])b.pipe(P.zinc(),[[-half,2.02+h,-.12],[half,2.02+h,-.12]],h>.9?.024:.014,low?4:6);for(let i=0;i<=(low?20:58);i++){const x=-half+2*half*i/(low?20:58);b.pipe(P.zinc(),[[x,1.72,-.02],[x,2.97,-.12]],.018,4)}
 // Behind the last row a parapet of cast walls, a head taller than who stands there, with five wide stairs through it to the gallery. On its
 // first part the sign for riders and press, further on names on grey boards (0928, empty, in winter; 0291 and 0433 in the week of the show).
 const beige=paint('concrete',0x9d9689),rim=11.26,gaps=[2,4,5,7,9].map(i=>-half+i*10.5),parts=[-half,...gaps].map((x,i)=>[i?x+1.45:x,i<gaps.length?gaps[i]-1.45:half] as const)
 for(const [i,[a,c]] of parts.entries()){
  b.slab(beige,(a+c)/2,(top+rim)/2,rear-.55,c-a,rim-top,.22,'b');b.slab(P.precast(),(a+c)/2,rim+.03,rear-.55,c-a+.06,.07,.34);b.wall(beige,0,[a,0,rear-.44],[c,0,rear-.44],top,rim,[1,0,0])
  // Joints of the formwork.
  if(!low)for(let x=a+3.5;x<c-1;x+=3.5)b.slab(paint('concrete',0x8d8575),x,(top+rim)/2,rear-.436,.035,rim-top,.012,'f')
  if(i===0){const f=print.face('press',1280,72,(g,W,H)=>words('Teilnehmer + Presse / Competitors + Media','#e9e5d8','#6d7278','700',.62)(g,W,H));print.board((a+c)/2,10.28,rear-.42,15.9,.92,f)}
  else if(i<5){const q=i===1||i===3,f=print.face('dark'+i,640,64,words(['','AUTOHAUS KRAPOLL','WESTSTADT NETZ','RURKRAFT','AUTOHAUS KRAPOLL'][i],q?'#50555a':'#b3aa98',q?'#e9ebeb':'#f3f1ea','700',.66));print.board((a+c)/2,10.34,rear-.42,q?9.4:6.4,q?1.0:.66,f)}
 }
 // The cheeks beside those stairs fall with the steps towards the seats.
 for(const x of gaps)for(const e of [-1,1]){
  const X=x+e*1.36,z0=rear-.5,z1=rear+2.5,v=top-2.9*up+1.02,q=(d:number,y:number,z:number):P3=>[X+d,y,z];b.quad(beige,...(e>0?[q(-.09,top-3*up,z1),q(-.09,top,z0),q(-.09,rim,z0),q(-.09,v,z1)]:[q(.09,top,z0),q(.09,top-3*up,z1),q(.09,v,z1),q(.09,rim,z0)]) as [P3,P3,P3,P3])
  b.quad(beige,...(e>0?[q(.09,top,z0),q(.09,top-3*up,z1),q(.09,v,z1),q(.09,rim,z0)]:[q(-.09,top-3*up,z1),q(-.09,top,z0),q(-.09,rim,z0),q(-.09,v,z1)]) as [P3,P3,P3,P3])
  b.quad(P.precast(),...(e>0?[q(-.12,v,z1),q(-.12,rim,z0),q(.12,rim,z0),q(.12,v,z1)].reverse():[q(.12,v,z1),q(.12,rim,z0),q(-.12,rim,z0),q(-.12,v,z1)]) as [P3,P3,P3,P3]);b.quad(beige,q(-.09,top-3*up,z1),q(.09,top-3*up,z1),q(.09,v,z1),q(-.09,v,z1))
 }
 // The floor of the gallery, a man's height over the last row, and in every gap nine steps up to it.
 {const F=paint('precast',0x9c978b);b.slab(F,0,floor-.12,rear-4.45,2*half,.24,2.7);for(const [a,c] of parts)b.slab(F,(a+c)/2,floor-.12,rear-1.85,c-a,.24,2.5)
  for(const x of gaps){for(let i=0;i<9;i++)b.slab(F,x,top+(floor-top)*(i+.5)/9,rear-.42-i*.31-.17,2.9,(floor-top)/9+.02,.36,'b');for(const e of [-1,1])b.slab(beige,x+e*1.5,(top+floor)/2,rear-1.8,.12,floor-top,2.7,'b')}
  // Some lean there and look down, more of them near the stairs.
  for(let i=0;i<(low?20:84);i++){const q=parts[i%parts.length],u=(i*.618+.3*k.r())%1,x=q[0]+.4+(q[1]-q[0]-.8)*(i%3?u*u:1-u*u*.6);k.person(x,floor,rear-.98-(i%5===4?1.2:.1*k.r()),false,(k.r()-.5)*.7)}}
 // The first eight blocks of the upper rows belong to those who write: four rows of white desks with a lid each.
 {const W=paint('steel',0xd9dcda);for(let j=17;j<21;j++)for(let i=0;i<(low?5:11);i++){const x=-half+1.9+i*(low?3.9:1.78)+(i>5?.5:0),Y=y+j*up,z=-.6-j*back+.30;if(x>gaps[0]-2)continue;b.slab(W,x,Y+.74,z,1.42,.035,.36);for(const e of [-.69,.69])b.slab(W,x+e,Y+.37,z,.035,.74,.34,'tb');b.slab(W,x,Y+.62,z+.17,1.42,.16,.025,'')}}
 // The wall at the back of the gallery: behind the parapet a strip of windows a good metre high, pale sheets from there to the roof, a pier with
 // a letter every eighteen metres, and at the end by the tower the two cabins of the speakers and the press.
 {const g0=9.88,z=rear-5.9,h=head(z)-.12,w0=g0+2.05,w1=g0+3.62,sheets=paint('sheet',0x9a9388),n=low?21:Math.round(2*half/1.35),frame=paint('steel',0xd9d8d2),dim=paint('glass',0x2b343a),X=(x:number)=>-x-4.8
  b.slab(beige,0,(g0+w0)/2,z,2*half,w0-g0,.24,'k');b.slab(sheets,0,(w1+h)/2,z,2*half,h-w1,.16,'');if(!low)for(let x=-half+3.5;x<half;x+=3.5)b.slab(paint('sheet',0x8f8878),x,(w1+h)/2,z+.09,.05,h-w1,.02,'f')
  for(let i=0;i<=n;i++)b.slab(frame,-half+i*2*half/n,(w0+w1)/2,z,.08,w1-w0,.1,'tb');for(const v of [w0,w1])b.slab(frame,0,v,z,2*half,.1,.14);if(!low)for(let i=0;i<n;i++)clear(k.glass,-half+(i+.5)*2*half/n,(w0+w1)/2,z,2*half/n-.1,w1-w0)
  for(const [i,x] of [39.8,22.2,4.5,-13.3,-30.9,-48.4].entries()){b.slab(beige,X(x),(g0+h)/2,z+.3,.62,h-g0,.5,'b');const f=print.face('pier'+i,64,64,words('ABCDEF'[i],'#aba497','#4a463e','700',.72));print.board(X(x)+1.15,w1+.55,z+.12,.95,.95,f)}
  for(const [x0,x1,panes,m] of [[46.6,42.2,[.14,.33,.60,.79],paint('timber',0x9f937f)],[37.6,32.2,[.12,.36,.60,.86],paint('sheet',0xaaa294)]] as const){const a=X(x0),c=X(x1),q=low?0:1,f=new Face(b,(a+c)/2,0,z+2.1,0),hw=(c-a)/2;f.box(m,-hw,hw,g0,h-.35,-2,0,'');for(const t of panes){const u=-hw+2*hw*t;f.box(paint('timber',0x8d8168),u-.50,u+.50,g0+1.9,g0+3.35,0,.05,'k');f.box(dim,u-.42,u+.42,g0+1.98,g0+3.27,.02,.07,'k')}if(q&&panes[0]<.13)for(let u=-hw+.3;u<hw;u+=.3)f.box(paint('sheet',0xa79e8a),u-.03,u+.03,g0,g0+1.85,0,.03,'k')}
 }
 // The house behind: two floors of offices, stables' secretary, kitchens.
 const zb=-38.4,fz=(rear-6.05+zb)/2,plaster=paint('render',0xd3d5d1),pane=paint('glass',0x31414b)
 b.slab(plaster,0,5.85,fz,2*half,11.7,rear-6.05-zb,'bf');b.wall(plaster,PI,[half,0,zb],[-half,0,zb],0,11.7,[1,0,0])
 for(let i=0;i<(low?18:36);i++){const w=low?5.83:2.917,x=half-(i+.5)*w;for(const [v,h] of [[1.0,2.1],[4.9,1.7],[8.7,1.7]]){b.slab(pane,x,v+h/2,zb-.01,w-.75,h,.06,'f');if(!low)b.slab(paint('precast',0xb9b6ac),x,v-.05,zb-.08,w-.6,.07,.2,'f')}}
 for(const e of [-1,1]){b.slab(plaster,e*half,(top)/2,(rear-6)/2-6,.3,top-.4,12,'')}
 const roof=stadiumRoof(k,{x0:-half-.5,x1:half+.5,line:t=>[17.1-1.97*t,.6-39.4*t],girders:21,depth:t=>.5+.42*min(1,t*5),holes:.92,steel,top:0xa7aba8,under:0x9a9387,purlin:0x625d55,trim:0x9da2a1,columns:[{z:-13.7,floor:y+15*up,every:21,at:[-41.7,-20.7,.3,21.3,42.3],r:.17,colour:0xd6dfe7,head:'plain'}],purlins:14,strips:[.24,.40,.56]})
 // Floodlights on the second purlin, one bay in two. From the front edge hang the flags of those who ride here,
 // two long rows of loudspeakers and the cage of the camera that sees the whole ring.
 for(let i=0;i<10;i++){const x=-half+(i+.5)*10.5,[u,v]=roof.L(.09,1.15);/* They burn by day as well: on every photograph of the afternoon a row of white points hangs in the dark under the roof. */if(!low)lamp(k.glass,x,u-.1,v,.5,.06,.4)}
 // One nation every two and a half metres, edge to edge along a pipe under the front (0291).
 {const [u,v]=roof.L(.016,.62),speakers=[-half+15.6,-half+45,half-17.2],n=low?14:41,L0=roof.L(.012,.42);b.pipe(P.zinc(),[[-half,L0[0],L0[1]],[half,L0[0],L0[1]]],.045,low?4:6);for(let i=0;i<n;i++){const x=-half+1.9+(i+.5)*(2*half-3.8)/n+(i%3-1)*.12;if(speakers.some(q=>abs(q-x)<.95))continue;nation(k,teams[(i*7+2)%teams.length],[x,u,v],[1,0],{w:1.2,h:2.35,pole:false})}
  for(const x of speakers)array(k,x,u-.95,v-.8,PI,x>0?8:10);basket(k,half-36,u-3.4,v-1.6,3.6,1.7,3.6);k.person(half-36.4,u-3.4,v-1.7,false,PI)}
 // Glazed ends. They start a third of the way up the seats.
 const foot=(z:number)=>z<rear-.3?top+.2:y+.5+(-.6-z)/back*up
 for(const e of [-1,1]){
  screen(k,e*(half+.30),foot,z=>head(z)-1.0,-6.2,rear-5.6)
  flank(b,e*half,e,[[.0,y+.5],[-.5,y+.5],[rear,top+.55],[rear-.02,top+.2]],rear-6,paint('render',0xdcdedb))
  // A round post at the front corner, thick as a mast, and the stairs up to the first row.
  b.pipe(paint('steel',0xbfc9d3),[[e*(half+.2),0,-5.4],[e*(half+.2),roof.L(.15,1)[0],-5.4]],.24,low?8:14)
 }
 for(const x of [-half+9.6,-half+30.6,-half+51.6,-half+72.6,half-9.6]){
  b.slab(paint('timber',0xa59572),x,y-.42,1.0,2.6,.12,1.7);for(const e of [-1,1])for(const z of [.25,1.75])b.slab(P.zinc(),x+e*1.2,(y-.42)/2,z,.09,y-.42,.09,'tb')
  flight(b,[x-3.9,.02,1.0],[x-1.3,y-.4,1.0],1.3,low);for(const [p,q] of [[[x-1.2,1.8],[x+1.3,1.8]],[[x+1.3,1.8],[x+1.3,.2]]])b.pipe(P.zinc(),[[p[0],y-.36,p[1]],[p[0],y+.72,p[1]],[q[0],y+.72,q[1]],[q[0],y-.36,q[1]]],.026,6)
  if(!low)for(const v of [.0,.36])b.pipe(P.zinc(),[[x-1.2,y+v,1.8],[x+1.3,y+v,1.8]],.012,4)
 }
 shells(root,k.seats,low);end()
}
// What the sun throws back from the lawn and the pale steps lights a roof from below: on the photographs the sheet between the
// girders is grey and not black.
const bounced=(o:Open):Open=>(x,y,z,nx,ny,nz)=>min(1,o(x,y,z,nx,ny,nz)*(ny<-.3?1.8:1))
// ---- the stand on the left: navy girders that run out to a point ----
function left(s:Stage){
 const half=56,up=.37,back=.84,y=1.34,z0=-1.5,line=arch([15.1,2.6],[16.3,-8.6],[12.9,-23.8]),head=(z:number)=>{const t=max(0,min(1,(2.6-z)/26.4));return line(t)[0]}
 const open=bounced(shelter([15,2.4],[1.6,0],-23.4,half,(_,z)=>head(z))),{k,end,root}=rise(s,spot(s,-66,19,PI/2),open,57,.34),{b,low,print,r}=k,wall=paint('concrete',0x9d9a90),pale_=paint('render',0xd6d7d2),dark=0x26334b
 const lower=8,upper=13,walk=y+(lower-1)*up,z1=z0-.6-(lower-.5)*back-1.7-back/2,y1=walk+.74,top=y1+(upper-1)*up,rear=z1-(upper-.5)*back
 bank(k,{x0:-half,x1:half,y,z:z0-.6,rows:lower,up,back,blocks:10,pitch:.52,aisle:.98,step:paint('concrete',0x8a877f),full:1,foot:.72,seat:()=>seat,wall})
 // In front of the first row runs a gangway at the height of a horse's knee, on a wall of its own.
 b.slab(paint('precast',0xa9a599),0,.66,(z0-.05)/2,2*half,.12,-z0,'b',[1,0,0]);for(let i=0;i<20;i++){b.slab(pale_,-half+(i+.5)*5.6,.5,0,5.58,1.0,.2,'b',[1,0,0]);b.slab(P.precast(),-half+(i+.5)*5.6,1.03,0,5.58,.06,.28,'',[1,0,0])}b.wall(pale_,0,[-half,0,.1],[half,0,.1],0,1,[1,0,0])
 for(let i=0;i<10;i++)fence(b,[-half+i*11.2+.7,1.06,0],[-half+(i+1)*11.2-.7,1.06,0],.62,'tube',low)
 b.slab(paint('precast',0xa9a599),0,walk-.12,z1+back/2+.85,2*half,.24,1.8,'b')
 const exits=[1,3,5,7,9].map((i,n)=>({x:-half+(i-.5)*11.2,w:2.3,from:1,to:4,name:'KLMNO'[n],way:'Reihe 1–21'}))
 bank(k,{x0:-half,x1:half,y:y1,z:z1,rows:upper,up,back,blocks:10,pitch:.52,aisle:.98,step:paint('concrete',0x8a877f),full:1,foot:walk,exits,seat:()=>seat,wall})
 // The way between the two banks is never empty while a horse is in the ring, and at the rail before the first row they stand and lean.
 for(let i=0;i<(low?24:120);i++){const x=-half+1+(2*half-2)*((i*.618+.05*r())%1);if(r()<.86)k.person(x,walk,z1+back/2+.35+1.25*r(),false,(r()-.5)*.5)}
 for(let i=0;i<(low?20:96);i++){const x=-half+1.4+(2*half-2.8)*((i*.618+.04*r())%1);if(abs((x+half)%11.2)<.8)continue;k.person(x,.72,-.42-.5*r(),r()<.3,(r()-.5)*.4)}
 // The way behind the last row, open under the roof but for a rail.
 b.slab(paint('precast',0xa9a599),0,top-.12,rear-1.3,2*half,.24,2.6);for(const [h,q] of [[1.06,.026],[.72,.012],[.38,.012]])b.pipe(P.zinc(),[[-half,top+h,rear-2.4],[half,top+h,rear-2.4]],q,low?4:6)
 for(let i=0;i<=(low?20:70);i++)b.pipe(P.zinc(),[[-half+i*2*half/(low?20:70),top,rear-2.4],[-half+i*2*half/(low?20:70),top+1.06,rear-2.4]],.02,4)
 // Outside: a plain wall with doors to the stores, the stair towers.
 {const m=paint('render',0xc9ced2);b.quad(m,[half,0,rear-2.5],[-half,0,rear-2.5],[-half,top-.1,rear-2.5],[half,top-.1,rear-2.5]);b.wall(m,PI,[half,0,rear-2.5],[-half,0,rear-2.5],0,top-.1,[1,0,0]);for(let i=0;i<14;i++){const x=-half+4+i*8;b.slab(paint('steel',i%4?0x7c878d:0x2b4f86),x,1.5,rear-2.54,i%3?2.6:1.1,i%3?3:2.1,.1,'f')}
  for(const x of [-half+18,half-20])flight(b,[x+9.5,.02,rear-4.0],[x,top-.1,rear-4.0],1.8,low)}
 for(const e of [-1,1])flank(b,e*half,e,[[.0,1.1],[z0,1.12],[z0-.1,y+.5],[z1+back/2+1.7,walk+.5],[z1+back/2,y1+.5],[rear,top+.55],[rear-.02,top+.1]],rear-2.5,wall)
 const roof=stadiumRoof(k,{x0:-half-1.6,x1:half+1.6,line,girders:20,depth:t=>.26+.52*sin(PI*min(1,.08+t*1.05)),tip:2.5,steel:dark,top:0xdcdfdc,under:0x56544a,trim:dark,columns:[{z:z1+back/2+.2,floor:walk,every:22.4,r:.21,head:'fork'},{z:rear-1.9,floor:top,every:5.7,r:.13,head:'plain'}],lattice:{z:z1+back/2+.2,h:1.45},purlins:12,lamps:3,lit:s.night||s.evening})
 // Solar panels in long rows on the back of the roof.
 {const m=paint('glass',0x1a2230);for(const t of [.42,.53,.64,.75,.86])for(let i=0;i<(low?10:40);i++){const w=(2*half-3)/(low?10:40),x=-half+1.5+(i+.5)*w,[a,c]=roof.L(t,-.16),[d,e]=roof.L(t+.085,-.16);b.quad(m,[x-w/2+.03,a,c],[x+w/2-.03,a,c],[x+w/2-.03,d,e],[x-w/2+.03,d,e])}}
 const beam=roof.L(roof.tOf(z1+back/2+.2),.2+.75)[0]
 for(const i of [0,3,5,8]){const x=-half+(i+.55)*11.3,f=print.face('beam'+slate_.name,768,112,words(slate_.name,slate_.paper,slate_.ink,'700',.62));print.board(x,beam-.72,z1+back/2+.46,6.6,1.0,f);b.slab(P.dark(),x,beam-.72,z1+back/2+.41,6.6,1.0,.05,'f')}
 for(let i=0;i<10;i++){const x=-half+(i+.5)*11.2,[u,v]=roof.L(.12,.9);if(i===2||i===6){b.slab(P.dark(),x,u-1.4,v-2,3.4,.1,1.6);for(const e of [-1,1])b.pipe(P.dark(),[[x+e*1.6,u-1.4,v-2],[x+e*1.6,u+.9,v-2]],.04,5);speakers(b,x-.7,u-.2,v-2,4);speakers(b,x+.7,u-.2,v-2,4)}else if(!low)lit(k,[x,u-.5,v+.5],[0,1],.42)}
 // Behind the last row the roof stands on broad raking plates with a frame of thin bars between them, and the light of the fields comes through.
 for(let i=0,n=low?10:20;i<=n;i++){const x=-half+i*2*half/n,u=head(rear-1.9)-.5;b.bar(paint('steel',dark),[x,top+.05,rear-2.2],[x,u,rear-1.1],.62,.24);if(!low&&i<n){const w=2*half/n;for(const h of [1.75,2.65,3.5])if(top+h<u-.1)b.slab(paint('steel',dark),x+w/2,top+h,rear-2.3,w-.6,.07,.06,'');for(const q of [.33,.67])b.slab(paint('steel',dark),x+w*q,(top+1.06+u)/2,rear-2.3,.06,u-top-1.06,.06,'')}}
 shells(root,k.seats,low)
 // Glass in the upper half of both ends, the name of the town's power works on the frame.
 for(const e of [-1,1]){screen(k,e*(half+.55),z=>z<z1?y1+.5+(z1-z)/back*up:walk+1.1,z=>head(z)-1.0,z1+2.2,rear-1.2,1.5,0x2b3550);const f=print.face('gable'+orange.name,512,160,words(orange.name,orange.paper,orange.ink,'800',.8)),x=e*(half+.72),A=[x,top+1.5,z1-5.2] as P3,B=[x,top+1.5,z1-11.6] as P3,C=[x,top+3.5,z1-11.6] as P3,D=[x,top+3.5,z1-5.2] as P3;e>0?print.quad(A,B,C,D,f):print.quad(B,A,D,C,f);b.leaf(P.dark(),A,B,C,D)}
 end()
}
// ---- the stand on the right: a white shell, glass at the ends, a lane for lorries in front ----
function right(s:Stage){
 // Its front edge hangs eleven metres over the lane, lower than the drum of the judges behind it (0291, 1435).
 const half=54,rows=22,up=.345,back=.84,y=1.62,line=arch([11.1,2.6],[12.9,-11.8],[11.2,-27.6]),head=(z:number)=>line(max(0,min(1,(2.6-z)/30.2)))[0]
 const under=bounced(shelter([11.0,2.4],[1.6,0],-27.2,half,(_,z)=>head(z))),open:Open=(x,yy,z,nx,ny,nz)=>under(x,yy,z,nx,ny,nz)*(z<0&&ny>-.3?.70:1),{k,end,root}=rise(s,spot(s,72.2,21,-PI/2),open,83,.45),{b,low,print}=k,wall=paint('render',0xe6e6e1),top=y+(rows-1)*up,rear=-.6-(rows-.5)*back
 bank(k,{x0:-half,x1:half,y,z:-.6,rows,up,back,blocks:10,pitch:.52,aisle:1.25,full:.93,seat:()=>seat,wall,exits:[3,8].map((i,n)=>({x:-half+(i-.5)*10.8,w:2.3,from:4,to:7,name:'ST'[n],way:'Reihe 1–22'}))})
 // White stairs from the lane, one at every second block, with cheeks as thick as a step.
 for(let i=0;i<10;i+=1){const x=-half+(i+.5)*10.8+(i%3-1)*.7,n=8;if(i%5===4)continue;for(let j=0;j<n;j++)b.slab(wall,x,(j+1)*(y/n)/2,2.6-j*.3,1.9,(j+1)*(y/n),.31,'bk');for(const e of [-1,1]){b.quad(wall,[x+e*1.05,0,2.9],[x+e*1.05,0,.1],[x+e*1.05,y+.2,.1],[x+e*1.05,.25,2.9]);b.quad(wall,[x+e*1.05,0,.1],[x+e*1.05,0,2.9],[x+e*1.05,.25,2.9],[x+e*1.05,y+.2,.1])}b.pipe(P.zinc(),[[x+1.05,.9,2.8],[x+1.05,y+.95,.1]],.024,6)}
 for(let i=1;i<10;i++)b.slab(paint('steel',0x3c453f),-half+i*10.8,1.52,.16,6.7,.30,.34,'b')
 b.slab(paint('precast',0xa9a599),0,top-.12,rear-1.6,2*half,.24,3.2)
 {const m=paint('render',0xdfe0dc),g=paint('glass',0x31414b);b.quad(m,[half,0,rear-3.2],[-half,0,rear-3.2],[-half,top-.1,rear-3.2],[half,top-.1,rear-3.2]);b.wall(m,PI,[half,0,rear-3.2],[-half,0,rear-3.2],0,top-.1,[1,0,0]);for(let i=0;i<24;i++)for(const v of [2.6,6.2])b.slab(g,-half+(i+.5)*4.5,v,rear-3.24,1.5,1.2,.08,'f')}
 const roof=stadiumRoof(k,{x0:-half-1.6,x1:half+1.6,line,girders:24,depth:t=>.24+.55*sin(PI*min(1,.08+t*1.02)),tip:2.2,steel:0x23272e,top:0xd6d9d9,under:0xc6c1b1,trim:0xe6e8e7,columns:[{z:-9.2,floor:y+10*up,every:13.9,r:.17,head:'fork'},{z:rear-2.6,floor:top,every:9.27,r:.15,head:'plain'}],lattice:{z:-9.2,h:1.3},purlins:13,lamps:3,lit:s.night||s.evening})
 const foot=(z:number)=>z<rear-.3?top+.1:y+.5+(-.6-z)/back*up
 for(const e of [-1,1]){
  // Black posts a good metre apart, from the first row to behind the last, with the sky in every pane.
  screen(k,e*(half+.5),z=>z>-.7?0:foot(z),z=>head(z)-.55,-.62,rear-6.2,1.3,0x23272e);flank(b,e*half,e,[[.0,y+.5],[-.5,y+.5],[rear,top+.55],[rear-.02,top+.1]],rear-3.2,wall)
  const f=print.face('gable'+navy.name,768,144,words(navy.name,navy.paper,navy.ink,'700',.58)),x=e*(half+.68),Z=[-16.5,-10.6];e>0?print.quad([x,9.2,Z[1]],[x,9.2,Z[0]],[x,10.4,Z[0]],[x,10.4,Z[1]],f):print.quad([x,9.2,Z[0]],[x,9.2,Z[1]],[x,10.4,Z[1]],[x,10.4,Z[0]],f)
 }
 for(let i=0;i<10;i++)if(!low){const x=-half+(i+.5)*10.8,[u,v]=roof.L(.12,.9);i%4===2?speakers(b,x,u-.3,v-1.5,5):lit(k,[x,u-.5,v+.5],[0,1],.42)}
 shells(root,k.seats,low);end()
}
// ---- the closed end: twenty rows round the curve, twelve vaults of not quite eight metres over them. Both ends lie
// under the open sky, the one by the pond for twenty-four metres and the other for forty: counted from the air ----
// The rows begin right behind the end of the stand on the left, `sh` metres before the lawn turns.
function bow(s:Stage,line:Line,sh:number){
 // Heights from the shadows on the aerial picture: the eaves stand at a little over eight metres, the crowns at eleven and a half,
 const rows=20,up=.215,back=.8,y=.95,top=y+(rows-1)*up,deep=.55+rows*back,a=24+sh,z=117+sh,n=12,span=(z-a)/n,H=9.3,h=8.5,front=.3,far=deep+1.6
 const under=(x:number,yy:number,Z:number)=>{if(yy>H+3.4)return 1;const t=nearest(line,x,Z),p=line.at(t),o=line.out(t),d=(x-p[0])*o[0]+(Z-p[2])*o[1];return t<a||t>z||d<front?1:max(.5,min(1,.92-.02*(d-front)))}
 const {k,end,root}=rise(s,spot(s,0,0,0),(x,yy,Z,_,ny)=>{const u=under(x,yy,Z);return u<1&&ny<-.4?u*.95:u},71),{b,low,print}=k,steel=paint('steel',0x454b4e),light=paint('steel',0x868e92)
 const L=line.length-1.2,every=10.4,first=1.2,stairs=Array.from({length:round((L-first)/every)-1},(_,i)=>first+(i+1)*(L-first)/round((L-first)/every))
 bowl(k,{line,from:first,to:L,d:.55,y,rows,up,back,stairs,aisle:.95,pitch:.52,seat:()=>seat,full:.985,curb:.02,step:paint('concrete',0x8b8983),wall:paint('concrete',0x86847f)})
 // Behind the last row a gangway, a rail with the boards of the firms who booked the bow, and the wall to the park.
 const q=(t:number,d:number,v:number):P3=>{const p=line.at(t,d);return [p[0],v,p[2]]},N=round((L-first)/(low?6:3)),render=paint('render',0xd4d7d8),endwall=paint('concrete',0x85837b)
 for(let i=0;i<N;i++){const t=first+(L-first)*i/N,u=first+(L-first)*(i+1)/N;b.quad(paint('precast',0xa9a599),q(t,deep,top),q(u,deep,top),q(u,deep+2.3,top),q(t,deep+2.3,top));b.quad(render,q(u,deep+2.3,0),q(t,deep+2.3,0),q(t,deep+2.3,top+.1),q(u,deep+2.3,top+.1));b.quad(render,q(t,deep+2.3,top),q(u,deep+2.3,top),q(u,deep+2.3,top+.1),q(t,deep+2.3,top+.1))}
 tubes(k,line,first,L,deep+2.1,top,1.1,2,low?4:2);hoarding(k,line,{from:a,to:z,d:deep+2.02,y:top+.35,h:.72,each:5.2,list:[pale,white,pale,blue],key:'bow'})
 // Outside the wall goes down into a bank of high grass with three stairs in it, and a kerb of concrete at its foot.
 {const crown=3.1,d0=deep+2.35,d1=deep+10.2,slope=(x:number,Z:number)=>{const t=nearest(line,x,Z),p=line.at(t),o=line.out(t),d=(x-p[0])*o[0]+(Z-p[2])*o[1];if(t<3||t>line.length-3||d<d0-1.2||d>d1+1.5)return -.6;return d<d0?crown:d>d1?-.35-.2*(d-d1):crown*(1-(d-d0)/(d1-d0))+.12*sin(x*.9+Z*.7)}
  mound(s.root,turfed('soers',{as:'aachen',wild:.75,bare:0x8f8a63}),{x0:-92,x1:92,z0:-109,z1:-34,nx:low?62:150,nz:low?26:64,h:slope,name:'Bank behind the bow'})
  for(const t of [line.length*.2,line.length*.46,line.length*.74]){const A=q(t,d1+.4,.03),B=q(t,d0+.1,crown+.05);flight(b,A,B,2.2,low);for(const e of [-1,1]){const o=line.out(t),m=(p:P3,v:number):P3=>[p[0]-o[1]*e*1.15,p[1]+v,p[2]+o[0]*e*1.15];b.pipe(P.zinc(),[m(A,0),m(A,.95),m(B,.95),m(B,0)],.026,5)}}
  for(let i=0;i<N;i++){const t=first+(L-first)*i/N,u=first+(L-first)*(i+1)/N;b.quad(paint('precast',0xa29f94),q(u,d1+.25,0),q(t,d1+.25,0),q(t,d1+.25,.34),q(u,d1+.25,.34));b.quad(paint('precast',0xa29f94),q(t,d1-.05,.34),q(u,d1-.05,.34),q(u,d1+.25,.34),q(t,d1+.25,.34))}}
 // The ends of the bow: white walls that climb with the rows, and a stair beside each.
 for(const t of [first,L]){const e=t===first?-1:1,o=line.out(t),g:P3=[o[0],0,o[1]];void g
  for(const f of [0,.26]){const m=(d:number,v:number):P3=>{const p=q(t,d,v),w:readonly [number,number]=[-o[1]*e*f,o[0]*e*f];return [p[0]+w[0],p[1],p[2]+w[1]]},A=m(.2,0),B=m(deep+2.3,0),C=m(deep+2.3,top+.34),D=m(.2,y+.16);(f>0)===(e>0)?b.quad(endwall,A,B,C,D):b.quad(endwall,B,A,D,C)}
  const m=(d:number,v:number,f:number):P3=>{const p=q(t,d,v);return [p[0]-o[1]*e*f,p[1],p[2]+o[0]*e*f]};b.quad(P.precast(),...(e>0?[m(.2,y+.17,0),m(deep+2.3,top+.35,0),m(deep+2.3,top+.35,.26),m(.2,y+.17,.26)]:[m(.2,y+.17,.26),m(deep+2.3,top+.35,.26),m(deep+2.3,top+.35,0),m(.2,y+.17,0)]) as [P3,P3,P3,P3])
  {const land=paint('concrete',0xb4b1a7);for(let j=0;j<8;j++){const d0=.4+1.8+j*.3,h1=y*(1-(j+1)/8.5),c=(d:number,f:number,v:number)=>m(d,v,f),A=c(d0,.3,0),B=c(d0+.3,.3,0),C=c(d0+.3,1.6,0),D=c(d0,1.6,0),U=(p:P3,v:number):P3=>[p[0],v,p[2]];b.leaf(land,U(A,h1),U(B,h1),U(C,h1),U(D,h1));b.leaf(land,B,C,U(C,h1),U(B,h1));b.leaf(land,D,C,U(C,h1),U(D,h1))}
   const U=(d:number,f:number,v:number)=>m(d,v,f);b.leaf(land,U(.4,.3,y),U(2.2,.3,y),U(2.2,1.6,y),U(.4,1.6,y));b.leaf(land,U(.4,.3,0),U(.4,1.6,0),U(.4,1.6,y),U(.4,.3,y));b.leaf(land,U(.4,1.6,0),U(2.2,1.6,0),U(2.2,1.6,y),U(.4,1.6,y))
   for(const v of [.45,.95])b.pipe(P.zinc(),[U(.45,.3,y+v),U(.45,1.55,y+v),U(2.2,1.55,y+v),U(4.6,1.55,v)],.024,5);for(const [d,f] of [[.45,1.55],[2.2,1.55]])b.pipe(P.zinc(),[U(d,f,y),U(d,f,y+.95)],.024,5);b.pipe(P.zinc(),[U(4.6,1.55,0),U(4.6,1.55,.95)],.024,5)}
  b.pipe(P.zinc(),[m(.3,y+1.05,.13),m(deep+2.2,top+1.25,.13)],.026,6);for(let i=0;i<=9;i++){const d=.3+(deep+1.9)*i/9,v=y+.17+(top+.18-y)*i/9;b.pipe(P.zinc(),[m(d,v,.13),m(d,v+.85,.13)],.02,5)}
 }
 // Steel: a frame between every two vaults, thick posts at the back with a haunch, two slim columns in the rows.
 const dy=(d:number)=>H+(h-H)*(d-front)/(far-front)
 for(let i=0;i<=n;i++){
  const t=a+i*span,beam=(d0:number,d1:number,w:number,e:number,m=steel)=>b.bar(m,q(t,d0,dy(d0)-e/2),q(t,d1,dy(d1)-e/2),w,e);beam(front,far,.24,.44)
  const post=(d:number,r:number,floor:number)=>b.pipe(light,[q(t,d,floor),q(t,d,dy(d)-.44)],r,low?6:10)
  post(5.0,.11,y+5*up);post(11.6,.11,y+13*up);b.bar(steel,q(t,deep+1.45,top),q(t,deep+1.45,dy(deep+1.45)-.4),.3,.42);b.leaf(steel,q(t,deep+1.3,dy(deep)-1.7),q(t,deep-.6,dy(deep)-.44),q(t,deep+1.3,dy(deep)-.44),q(t,deep+1.3,dy(deep)-.44))
  if(i<n){
   const u=t+span;for(const d of [front+.1,5.0,11.6,deep+1.45])b.bar(steel,q(t,d,dy(d)-.3),q(u,d,dy(d)-.3),.14,.26,false)
   const F=vault(k,q(t+.12,front,H),q(u-.12,front,H),q(u-.12,far,h),q(t+.12,far,h),3.2,2.9,{top:0x99a0a3,under:0x3b4042,rim:0x34393c})
   // Two nations hang in every vault, one behind the other's shoulder, and a lamp behind them.
   for(const [j,U] of [[0,-.185],[1,.19]] as const){const m=F(U,.05),A=q(t,front,0),C=q(u,front,0);nation(k,teams[(i*2+j)%teams.length],[m[0],m[1]-.16,m[2]],[(C[0]-A[0])/span,(C[2]-A[2])/span],{w:1.18,h:3.0})}
   if(!low){const m=F(0,.30),A=F(0,0),C=F(0,.6),l=hypot(A[0]-C[0],A[2]-C[2]);lit(k,[m[0],m[1]-.75,m[2]],[(A[0]-C[0])/l,(A[2]-C[2])/l],.26)}
   // Behind, the lower half of the arch is closed with a white board that the road can read.
   {const own=i>1&&i<11,f=print.face('arch'+(i%2),512,112,(g,W,H)=>{g.fillStyle='#e9ebea';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';if(i%2){g.fillStyle='#2a3f66';g.font='700 62px "Barlow Condensed",sans-serif';g.fillText('WESTSTADT NETZ',W*.53,H*.6);g.fillStyle='#c1312c';g.fillRect(W*.10,H*.34,14,52);g.fillStyle='#3c78b4';g.fillRect(W*.14,H*.34,14,52)}else{g.fillStyle='#24478c';g.font='800 84px "Barlow Condensed",sans-serif';g.fillText('AACHEN',W/2,H*.58)}}),n=low?6:12,y0=dy(far)+.2,U=(j:number)=>.86-1.72*j/n,at=(j:number,h:number):P3=>{const p=F(U(j),1);return [p[0],y0+(max(y0+.05,min(p[1]-.18,y0+1.75))-y0)*h,p[2]]}
    if(own)for(let j=0;j<n;j++)print.quad(at(j,0),at(j+1,0),at(j+1,1),at(j,1),f,[j/n,(j+1)/n])}
   // Under the first five sit the people who talk about it: a long dark cabin on the gangway with a white window for every bay.
   if(i<5){const D0=deep-.5,D1=deep+1.35,y0=top+.02,y1=dy(deep)-.42,P4=(a:number,d:number,v:number)=>q(t+span*a,d,v),dark=paint('steel',0x2c3032),white=paint('render',0xe4e5e0),pane=paint('glass',0x47545a)
    b.quad(dark,P4(0,D0,y0),P4(1,D0,y0),P4(1,D0,y1),P4(0,D0,y1));b.quad(dark,P4(0,D0,y1),P4(1,D0,y1),P4(1,D1,y1),P4(0,D1,y1));b.quad(dark,P4(1,D1,y0),P4(0,D1,y0),P4(0,D1,y1),P4(1,D1,y1))
    b.quad(white,P4(.30,D0-.02,y0+.98),P4(.72,D0-.02,y0+.98),P4(.72,D0-.02,y0+2.02),P4(.30,D0-.02,y0+2.02));b.quad(pane,P4(.33,D0-.04,y0+1.08),P4(.69,D0-.04,y0+1.08),P4(.69,D0-.04,y0+1.92),P4(.33,D0-.04,y0+1.92))}
   {const m=q((t+u)/2,4.6,dy(4.6)+.55);b.slab(P.dark(),m[0],m[1]+.12,m[2],.7,.16,.5);glow(s,k,m[0],m[1],m[2],.6,.06,.4)}
  }
 }
 // The two outer vaults close with a white board.
 for(const [t,e] of [[a,-1],[z,1]] as const){const f=print.face('shell'+pale.name,1536,128,words('WESTSTADT NETZ            WESTSTADT NETZ','#eef1f3','#27405e','700',.66)),o=line.out(t),m=(d:number,v:number):P3=>{const p=q(t,d,v);return [p[0]-o[1]*e*.3,p[1],p[2]+o[0]*e*.3]},A=m(front-.7,dy(front)-.55),B=m(far,dy(far)-.55),C=m(far,dy(far)+.7),D=m(front-.7,dy(front)+.7);e>0?print.quad(A,B,C,D,f):print.quad(B,A,D,C,f);b.leaf(light,A,B,C,D)}
 // Boards along the foot of the bow, close together, each firm three or four times in a row.
 hoarding(k,line,{from:2.4,to:line.length-2.4,d:.25,y:.12,h:.95,each:6.2,scale:1.5,list:[lime,lime,jet,jet,white,white,white,jet,jet,jet,brown,brown,brown,iron,iron,iron,jet,jet,white,white,house,house,house,orange,orange,blue,blue,pale,pale],key:'foot'})
 shells(root,k.seats,low);end()
}
// ---- the judges: a round pavilion on one thick leg ----
function tower(s:Stage){
 const {k,end}=begin(spot(s,57.6,83.8,PI-.35),()=>1,5),{b,low,print}=k,n=low?24:44,ash=paint('render',0xd3dae2),band=paint('steel',0xc22d20),zinc=paint('steel',0xc3c8ca),glass=paint('glass',0x2b3942),R=7.1,y0=7.7
 b.turn(ash,0,0,[[2.35,0],[2.35,y0-1.5]],n);
 // The boards it was cast in left a ring every storey, eight seams between them and the plugs of the ties.
 if(!low){const joint=paint('concrete',0x8d8b84),plug=paint('concrete',0x77746d);for(let v=2.76;v<y0-1.8;v+=2.76)b.turn(joint,0,0,[[2.356,v-.009],[2.356,v+.009]],n);for(let i=0;i<8;i++){const a=(i+.5)*PI/4,F=(t:number)=>new Face(b,2.352*sin(t),0,2.352*cos(t),t);F(a).box(joint,-.009,.009,0,y0-1.6,-.01,.008,'k');for(const q of [-.2,.2])for(let v=.62;v<y0-1.9;v+=1.38)F(a+PI/8+q).box(plug,-.024,.024,v-.024,v+.024,-.01,.007,'k')}}
b.turn(ash,0,0,[[2.35,y0-1.6],[R-1.5,y0-1.25]],n);b.turn(ash,0,0,[[R-1.5,y0-1.25],[R-.1,y0-.98],[R,y0-.86],[R,y0+.35]],n)
 b.turn(glass,0,0,[[R-.02,y0+.35],[R-.02,y0+2.0]],n);b.turn(zinc,0,0,[[R+.05,y0+2.0],[R+.05,y0+2.2]],n);b.turn(band,0,0,[[R+.02,y0+2.2],[R+.02,y0+4.1]],n)
 for(const v of [.35,1.15,2.0])b.turn(zinc,0,0,[[R,y0+v-.04],[R+.06,y0+v-.04],[R+.06,y0+v+.04],[R,y0+v+.04]],n);for(let i=0;i<n;i++){const e=(i+.5)*2*PI/n;b.pipe(zinc,[[(R+.03)*sin(e),y0+.35,(R+.03)*cos(e)],[(R+.03)*sin(e),y0+2.0,(R+.03)*cos(e)]],.045,4)}
 b.turn(zinc,0,0,[[R,y0+4.1],[8.5,y0+4.35],[8.75,y0+4.55],[8.75,y0+4.95],[8.5,y0+5.05],[0,y0+5.15]],low?32:64)
 {const f=print.face('round',1600,120,(c,w,h)=>{c.fillStyle='#c22d20';c.fillRect(0,0,w,h);words('AUTOHAUS KRAPOLL','#c22d20','#ffffff','800',.7)(c,w/2,h);c.save();c.translate(w/2,0);words('PRINTEN KLINKENS','#c22d20','#ffffff','800',.7)(c,w/2,h);c.restore()}),m=48;for(let i=0;i<m;i++){const e=i*2*PI/m,g=(i+1)*2*PI/m,q=(a:number,v:number):P3=>[(R+.05)*sin(a),y0+v,(R+.05)*cos(a)],t=i%16;print.quad(q(e,2.35),q(g,2.35),q(g,3.95),q(e,3.95),f,[t/16,(t+1)/16])}}
 // The small house at its foot, with the name of the show over the window of the speaker.
 b.slab(paint('render',0xc4ccd2),0,3.1,2.7,5.2,6.2,1.6,'b');b.slab(glass,0,3.4,3.52,3.6,2.4,.06,'k');{const f=print.face('soers',512,80,words('SOERS  AACHEN','#dfe3e5','#22303c','700',.64));print.board(0,5.55,3.52,4.8,.75,f)}
 b.slab(glass,.2,y0-1.6,2.56,.9,.7,.1,'k');b.pipe(P.zinc(),[[0,y0+5.1,0],[0,y0+11.4,0]],.07,8)
 // Its pennant.
 k.fly?.({at:[.08,y0+11.2,0],w:2.75,h:1.5,team:'town of Aachen',dir:.1,force:.8,art:c=>{c.fillStyle='#f2c500';c.fillRect(0,0,60,20);c.fillStyle='#17181a';c.fillRect(0,20,60,20)}})
 for(const x of [-3.2,2.4])b.pipe(P.zinc(),[[x,y0+5,1],[x,y0+7.4,1]],.02,5);b.slab(P.zinc(),-2,y0+5.5,-2,1.6,.9,1.2,'b')
 end()
}
// ---- a screen between two slabs of slate blue with the name of the town running down them ----
function gantry(s:Stage,x:number,z:number,turn:number,screens:Built['screens'],up=0){
 const {k,end}=begin(spot(s,x,z,turn),()=>1,9),{b,print,low}=k,slate=paint('steel',0x55626f),W=5.6,H=12.6
 for(const e of [-1,1]){b.slab(slate,e*W,H/2,0,1.7,H,.9,'b');b.slab(P.dark(),e*W,.35,0,2.3,.7,1.6,'b');const f=print.face('town',72,560,(c,w,h)=>{c.fillStyle='#55626f';c.fillRect(0,0,w,h);c.fillStyle='#c5d8ea';c.font='700 74px "Barlow Condensed",sans-serif';c.textAlign='center';c.textBaseline='middle';'AACHEN'.split('').forEach((t,i)=>c.fillText(t,w/2,h*(i+.55)/6))});print.board(e*W,H*.55,.46,1.3,9.4,f)}
 b.slab(paint('steel',0xdd5a1c),0,H-.75,0,2*W-1.7,1.5,.7);{const f=print.face('gantry',768,112,words(orange.name,orange.paper,orange.ink,'800',.74));print.board(0,H-.75,.36,2*W-1.9,1.4,f)}
 b.slab(P.dark(),0,7.6+up,-.1,2*W-1.75,5.5,.5);for(let i=0;i<4;i++)b.bar(P.frame(),[-W+.9+i*2.45,.4,-1.4],[-W+.9+i*2.45,10.6+up,-.3],.12,.12);if(!low)b.bar(P.frame(),[-W+.9,4.6+up,-1],[W-.9,4.6+up,-1],.1,.1)
 const c=cos(turn),v=sin(turn);screens!.push({x:x+v*.19,y:7.6+up,z:z+c*.19,yaw:turn,w:9.2,h:5.17});end()
}
// ---- the old board behind the open end of the bow: green, on two legs ----
function board(s:Stage,line:Line,screens:Built['screens']){
 const p=line.at(7.5,20.6),o=line.out(7.5),turn=atan2(-o[0]+.25,-o[1]),{k,end}=begin(spot(s,p[0],p[2],turn),()=>1,12),{b,print}=k,m=paint('steel',0x0f4632),y=9.2
 for(const e of [-1,1]){b.bar(P.zinc(),[e*2.5,0,-.3],[e*2.5,y-3,-.3],.34,.34);b.bar(P.zinc(),[e*2.5,.2,-2.6],[e*2.5,y+1.5,-.45],.2,.2)}
 b.slab(m,0,y,0,7.7,6.5,.44,'');{const f=print.face('board-title',640,96,words('SOERS  AACHEN','#0f4632','#e9e6d4','500',.66));print.board(0,y+2.62,.23,7.3,1.0,f)}{const f=print.face('board-foot',640,72,(g,W,H)=>{g.fillStyle='#0f4632';g.fillRect(0,0,W,H);letter(g,house,W,H,.5,1)});print.board(0,y-2.72,.23,7.3,.8,f)}
 const c=cos(turn),v=sin(turn);screens!.push({x:p[0]+v*.25,y:y-.05,z:p[2]+c*.25,yaw:turn,w:7.2,h:4.2});end()
}
// ---- everything that lies or stands on the ground ----
function ground(s:Stage,line:Line){
 const {k,end}=begin(spot(s,0,0,0),()=>1,15),{b,low}=k,f=floorAt(s.site),gate=f.gate,o=f.outline!,bend=[o[1],...o.slice(2,-1)]
 // Brick between the fence and the stands, asphalt on the right and behind the gate, gravel under the masts.
 pavement(k,[[-66.6,-44],[-61.2,-43],[-61.2,60.2],[62.2,60.2],[62.2,71.4],[-57.5,71.4],[-66.6,71.4]],'brick',brick,.015)
 laid(s,{kind:'gravel',tone:0x8d8a7e},[[[-90,-46],[-66,-44],[-60,-60],[-40,-76],[-14,-86],[14,-86],[40,-78],[62,-56],[70,-42],[96,-42],[96,-98],[70,-106],[20,-111],[-40,-119],[-86,-124]]],0.012);pavement(k,[[-90,71.4],[-57.5,71.4],[-57.5,110],[-90,110]],'concrete',0x75736c,.012)
 laid(s,{kind:'asphalt',tone:0x8b867b,strewn:0xa9a08c,cover:.12},[[[62.2,-42],[73,-48],[73,98],[48.6,98],[48.6,71.4],[62.2,71.4]],[[-56,106],[73,106],[73,128],[-90,128],[-90,110],[-56,110]]],0.014)
 for(let i=0;i<4;i++){const x=64+i*2.1,z=20+i*17;b.turn(paint('steel',0x4a4c4b),x,z,[[0,.034],[.33,.034],[.36,.02]],14)}
 const side=lineOf([[-61.35,60.35],[-61.35,-42.6]],true),front=lineOf([[62.4,60.35],[-61.35,60.35]],true),rightSide=lineOf([[62.4,-41.4],[62.4,60.35]],true)
 // The fence of grey oak. One double gate at the lane by the judges, others where the pavement meets the bow.
 paling(k,front,{gates:[{from:62.4-gate-3.3,to:62.4-gate+3.3,open:-1.35},{from:88,to:92}]});paling(k,side,{gates:[{from:6,to:11.5},{from:93.5,to:98.6}]});paling(k,rightSide,{gates:[{from:3,to:9}]})
 // Boards on the inside of it, edge to edge: every firm has three or four in a row with its name large on each, light and dark by turns, so that
 // from the stand opposite one reads a band of a dozen colours right round the lawn. The title of the class stands once on the side of the main stand.
 const inside=(l:Line,from:number,to:number,list:Sponsor[],shift=0)=>hoarding(k,l,{from,to,d:-.18,y:.10,h:.90,each:6.8,list,scale:1.5,shift,key:'rail'})
 const round_=[brown,brown,brown,iron,iron,iron,jet,jet,jet,white,white,lime,lime,lime,house,house,house,jet,jet,red,red,pale,pale,orange,orange,blue,blue]
 inside(front,16.5,40,round_,11);legend(k,front,{from:40,to:64,d:-.18,y:.10,h:.90,text:'GROSSER PREIS VON AACHEN',paper:'#f1f2ee',ink:'#23342c'});inside(front,64,86.8,round_,6);inside(front,93.2,121.4,round_,19)
 inside(side,13,92.4,round_);inside(rightSide,10.5,99.4,round_,14)
 // Rows of boards at the foot of the main stand too, behind the public that walks there.
 hoarding(k,lineOf([[47.7,71.05],[-57.3,71.05]],true),{from:1,to:104,d:-.10,y:1.14,h:.86,each:5.2,list:[jet,jet,white,white,house,house,house,iron,iron,brown,brown,blue,blue,pale],key:'stand'})
 // In the corner by the judges, between the end of the stand and the way in, they stand three deep behind a row of boards.
 {const q=lineOf([[72.4,65.2],[62.9,64.4]],true);hoarding(k,q,{from:.1,to:q.length-.1,d:.0,y:.10,h:.9,each:3.1,list:[red,white,red],key:'corner'});for(const e of [0,.33,.66,1]){const p=q.at(q.length*e,.12);b.pipe(P.zinc(),[[p[0],0,p[2]],[p[0],1.08,p[2]]],.03,5)}
  for(let i=0;i<(low?14:44);i++){const row=i%3,u=.25+(q.length-.5)*((i*.618+.13*row)%1),p=q.at(u,.55+row*.62+.16*sin(i*7.1));if(row===2&&i%4===1)continue;k.person(p[0],0,p[2],false,PI+atan2(p[0],p[2]-10)+.35*sin(i*3.7))}}
 // On the asphalt before the white stand everybody stops who is on the way somewhere: in the evening of the big class they stand along the grey oak
 // up to four deep, shoulder to shoulder, thickest at the end by the way in, with holes where a gate must open. Behind them others walk past.
 // Before the main stand there is one row of them, with gaps.
 {const r=k.r;for(let row=0;row<4;row++)for(let z=-29;z<58.5;z+=(low?1.4:.45)+.17*r()){
   const full=.56+.20*sin(z*.29+.8)+.16*sin(z*.113+1.4)+.10*sin(z*.93)+.14*max(-1,min(1,(z-12)/26));if(r()>[1.5,1.3,1,.62][row]*full)continue
   k.person(62.96+row*.56+.20*r(),0,z+.1*r(),false,-PI/2+.30*sin(z*.23+1)+(row>1&&r()<.22?(r()-.5)*4:(r()-.5)*.5))}
  // At the foot of the stand, between its stairs, stand two rows of folding chairs, a few of them pulled out of line.
  const chairs:At[]=[];for(let i=0;i<9;i++)for(let row=0;row<2;row++)for(let q=0;q<(low?5:12);q++){if(r()>.84)continue;const z=21-54+10.8*(i+1)+(q-(low?2:5.5))*(low?1.2:.56)+.05*r(),x=70.25+row*.86+.12*r(),y=-PI/2+.24*(r()-.5);chairs.push([x,0,z,y]);if(r()<.9)k.person(x-.02,0,z,true,y)}chair(s,chairs,0x3b4146)
  for(let i=0;i<(low?10:40);i++){const z=-30+88*((i*.618+.11*r())%1),x=65.9+2.5*r();k.person(x,0,z,false,(i%2?0:PI)+.5*(r()-.5));if(i%3===0)k.person(x+.5*r(),0,z+.62,false,(i%2?0:PI)+.4*(r()-.5))}
  for(let x=-55.5;x<44;x+=(low?1.6:.62)+.5*r()){const full=.30+.26*sin(x*.31+.8)+.20*sin(x*.117+2.1);if(x>-30.4&&x<-24.8||r()>full)continue;k.person(x+.1*r(),0,60.86+.22*r()+(r()<.3?.55:0),false,PI+.30*sin(x*.23+1)+(r()-.5)*.5)}
  for(let i=0;i<(low?6:18);i++){const x=-54+97*((i*.618+.11*r())%1);k.person(x,0,64.6+3.8*r(),false,(i%2?1:-1)*PI/2+.5*(r()-.5));if(i%4===0)k.person(x+.2,0,65.15+3.3*r(),false,(i%2?1:-1)*PI/2+.4*(r()-.5))}}
 void bend;void line;end()
}
// ---- the week of the show round the stadium: halls for the horses, white tents along the way behind the bow ----
function village(s:Stage,line:Line){
 const {k,end}=works(s,19,[512,512]),low=s.low
 // Four halls with roofs that let the light through. They stand from June to July and hold three hundred horses.
 for(const [x,z,long,wide] of [[131,26,76,30],[-66,158,36,31],[-29,158,36,31]] as const)pavilion(k,{x,z,yaw:PI/2,long,wide,eave:3.9,rise:4.4,bay:low?long/4:5,sides:['white','white','white','white'],roof:0xeef0ee})
 // Between the judges' tower and the practice ground: small white tents with one peak in four rows, a larger one where one sits down.
 for(const [j,z] of [92,102.5,118,128.5].entries())for(let i=0;i<8;i++){const x=80.5+i*6.1+(j%2)*1.4;if(j===1&&i<2||j===2&&i===0||(i*7+j*5)%9===4||low&&(i+j)%2)continue;peaks(k,{x,z:z+.5*sin(i*2.3+j),yaw:(j%2?0:PI)+.05*sin(i*4.1+j*2),long:5,wide:5,eave:2.35,rise:2.2+.2*sin(i*1.7),n:1,guys:false,sides:(i+j)%3>0})}
 peaks(k,{x:82.5,z:109,yaw:.2,long:10,wide:10,eave:2.8,rise:4.6,n:1,guys:false,sides:true})
 // Food and saddlers: small tents with one peak, never quite in a row, and two long ones.
 const r=k.r;for(let i=0;i<(low?9:17);i++){const t=9+(line.length-18)*(i+.5)/(low?9:17),p=line.at(t,30.5+1.2*r()+(i%4===2?5.5:0)),o=line.out(t);if(i%6===4)continue;peaks(k,{x:p[0],z:p[2],yaw:atan2(-o[0],-o[1])+.06*(r()-.5),long:5,wide:5,eave:2.35,rise:2.3,n:1,guys:false,sides:i%3>0})}
 pavilion(k,{x:6,z:-117.5,yaw:-.13,long:35,wide:9,eave:2.7,rise:1.9,sides:['open','white','white','white']});pavilion(k,{x:-52,z:-112,yaw:.32,long:25,wide:8,eave:2.7,rise:1.8,sides:['open','white','white','window']})
 // In the gap between the stand on the left and the first vault one sees the cabin of the television people on its scaffold, wrapped in blue, and the round back of a white hall.
 {const {b}=k,x=-71,z=-65.5,blue=paint('canvas',0x24599c),pipe=P.zinc();for(const e of [-1,1])for(const f of [-1,1]){b.pipe(pipe,[[x+e*1.5,0,z+f*1.5],[x+e*1.5,8.4,z+f*1.5]],.03,low?4:6);b.pipe(pipe,[[x+e*1.5,.4,z+f*1.5],[x+e*1.5,5,z-f*1.5]],.024,4)}for(const h of [1.8,3.6])for(const e of [-1,1]){b.pipe(pipe,[[x-1.5,h,z+e*1.5],[x+1.5,h,z+e*1.5]],.024,4);b.pipe(pipe,[[x+e*1.5,h,z-1.5],[x+e*1.5,h,z+1.5]],.024,4)}
  b.slab(paint('timber',0x9a8462),x,5.0,z,3.4,.12,3.4);b.slab(blue,x+.03,6.1,z-.02,2.9,2.1,2.8);b.slab(P.dark(),x+.8,6.5,z+1.42,.9,.9,.05,'');b.slab(paint('canvas',0xd9d9d2),x-.2,7.22,z+.1,3.3,.08,3.2)
  pavilion(k,{x:-77,z:-86,yaw:.5,long:15,wide:9,eave:3.6,rise:2.5,sides:['white','white','white','white']})}
 for(const [x,z,yaw] of [[-101,-31,.2],[-101.5,-24.6,-.1],[-102,8,.05],[-101,14.8,0],[-101.8,41,.1],[86,-59,.6],[92,-52,.5]] as const)peaks(k,{x,z,yaw:yaw+(x<0?-PI/2:0),long:5,wide:5,eave:2.35,rise:2.2,n:1,guys:false,sides:true})
 for(let i=0;i<(low?10:46);i++){const t=6+(line.length-12)*r(),p=line.at(t,27.6+1.5*r());k.person(p[0],.03,p[2],false,r()*6.28)}
 end('Show village')
}
// ---- hedges, the pond, the star of box: what the gardeners keep inside the ring ----
function gardens(s:Stage,wet:ReturnType<typeof waters>):NonNullable<Built['things']>{
 const g=garden(s.site,s.low),near=track(s.c),things:NonNullable<Built['things']>=[],{k,end}=begin(spot(s,0,0,0),()=>1,3),{b,low}=k,wall=paint('stone',0x8b8a80),brickwork=paint('brick',0x8a4d3b)
 // A horse needs its line. Where a course leads through, that piece is not planted this year.
 const free=(p:readonly Corner[],r=3.1)=>p.every(q=>near(q[0],q[1])>r),row=(a:Corner,c:Corner,n=8)=>Array.from({length:n+1},(_,i)=>[a[0]+(c[0]-a[0])*i/n,a[1]+(c[1]-a[1])*i/n] as Corner)
 const stand=(p:readonly Corner[],r:number,h:number)=>{for(const q of p)things.push({x:q[0],z:q[1],r,h})},red=0xb8584a
 const twin=(a:Corner,c:Corner)=>{const p=row(a,c);if(!free(p))return;const m=(t:number):Corner=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];g.hedge(a,m(.11),1.5,1.22,{tint:0xc48573,heart:0x5b3a30});g.hedge(m(.11),m(.89),1.35,1.12);g.hedge(m(.89),c,1.5,1.22,{tint:0xc48573,heart:0x5b3a30});stand(p,1,1.2)};void red
 // The two hedges at the closed end with a lane between them, the ends in red photinia.
 twin([-8,-64],[11.5,-65.5]);twin([-7,-57],[12.5,-58.2])
 // The pond: pale sand under a hand of water, a low wall of broken stone round its far side, a hedge outside the wall.
 {const pond:Corner[]=[[-39.5,-37.6],[-37.6,-43],[-32.4,-45],[-26,-44.6],[-22.9,-40.8],[-22.5,-33.4],[-24.6,-22.7],[-26.7,-16.4],[-28.2,-10.4],[-34,-10],[-38,-12.4],[-38.9,-20.6],[-39.5,-29.1]],mid=(p:Corner,a:number,c:number):Corner=>[-31+(p[0]+31)*a,-28+(p[1]+28)*c]
  if(free(pond,1.6)&&free([[-31,-28],[-31,-37],[-31,-18]],6)){
   pavement(k,pond.map(p=>mid(p,.975,.985)),'render',0x7d7a5c,.03);wet.lay(pond.map(p=>mid(p,.93,.955)),{bed:'sand',depth:.42,slope:2.6,y:.045,near:34,up:.30})
   const L=lineOf([pond[10],pond[11],pond[12],pond[0],pond[1],pond[2],pond[3],pond[4],pond[5]],true);for(let t=0;t<L.length-.9;t+=.95){const A=L.at(t),C=L.at(t+.93),h=.5+.05*sin(t*5);const o=L.out(t+.4);b.hue=[.86+.24*abs(sin(t*3.1)),.86+.24*abs(sin(t*3.1)),.84+.24*abs(sin(t*3.3))];for(const e of [1,-1]){const q=(p:P3,y:number):P3=>[p[0]+o[0]*e*.22,y,p[2]+o[1]*e*.22];e<0?b.quad(wall,q(A,0),q(C,0),q(C,h),q(A,h)):b.quad(wall,q(C,0),q(A,0),q(A,h),q(C,h))}b.quad(wall,[A[0]-o[0]*.24,h,A[2]-o[1]*.24],[C[0]-o[0]*.24,h,C[2]-o[1]*.24],[C[0]+o[0]*.24,h,C[2]+o[1]*.24],[A[0]+o[0]*.24,h,A[2]+o[1]*.24])}b.hue=undefined
   for(let t=.6;t<L.length-3;t+=3.2){const A=L.at(t,.75),C=L.at(min(L.length,t+3.2),.75);g.hedge([A[0],A[2]],[C[0],C[2]],.9,1.12+.08*sin(t))}
   // An island of reed in it, held together by a ring of oak stakes. The coots nest there and nobody cuts it back.
   {const X=-32.8,Z=-25.2,R=1.62,oak=paint('timber',0x6d6252),n=low?14:34,l=g.l
    for(let i=0;i<n;i++){const a=i*2*PI/n,h=.62+.07*sin(i*4.1),t=.02*sin(i*2.7),q=(e:number,y:number):P3=>[X+(R+t)*sin(e),y,Z+(R+t)*cos(e)];b.pipe(oak,[q(a,-.05),q(a,h)],.055+.012*sin(i*1.9),low?4:6,undefined,true);const c=a+2*PI/n;for(const y of [.2,.46])b.bar(oak,q(a,y),q(c,y),.16,.03)}
    b.turn(paint('stone',0x4a4031),X,Z,[[R-.05,.40],[.8,.52],[0,.56]],12);b.hue=undefined
    for(let i=0;i<(low?16:74);i++){const a=i*2.39996,q=(R-.12)*sqrt((i+.5)/(low?16:74)),h=1.02+.62*l.r()-.22*q,x=X+q*cos(a),z=Z+q*sin(a);l.tuft(i%3===2?'sedge':'reed',x,.42,z,.62+.2*l.r(),h,low?2:3,{ao:.92,sway:.5,tint:sedge[i%4]})}
    for(let i=0;i<(low?0:22);i++){const a=i*2.39996+.6,q=R+.10+.16*l.r();l.tuft('sedge',X+q*cos(a),.03,Z+q*sin(a),.34,.48+.25*l.r(),2,{ao:.75,sway:.4,tint:reed[(i+1)%4]})}}
   // Rush along the water's edge in the corners where the mower does not get to, thick here and thin there.
   for(let i=0;i<(low?20:120);i++){const t=(i*.618)%1*(L.length-2)+1;if(.5+.5*sin(t*.83+1)+.3*sin(t*2.1)<.62)continue;const A=L.at(t,-.42-.35*((i*.37)%1));g.l.tuft(i%4?'sedge':'reed',A[0],.02,A[2],.42,.5+.4*g.l.r(),2,{ao:.8,sway:.4,tint:reed[i%4]})}
   // At the near end the gardeners let it grow: laurel and lilac as high as a man on both sides of the water, a tub of white petunias, the loose heads of a hydrangea.
   for(const [x,z,q,h,leaf,t] of [[-36.9,-8.2,.95,1.7,'rhodo',0xc9d6b0],[-35.4,-7.4,1.05,1.55,'broad',0xb8cba2],[-34.0,-8.0,.8,1.25,'rhodo',0xdfe3c0],[-30.6,-8.3,.9,1.5,'rhodo',0xb4c79c],[-29.2,-8.9,1.0,1.65,'broad',0xc2cfa6],[-27.9,-9.6,.75,1.2,'olive',0xd2d8bd],[-23.7,-19.4,.8,1.35,'rhodo',0xc4d1ab],[-23.0,-20.9,.95,1.6,'broad',0xb6c69d]] as const)g.shrub(x,0,z,q,h,leaf,{tint:t,flower:leaf==='broad'?['hydrangeas',0xefe9df]:undefined})
   for(const [x,z,q] of [[-29.6,-7.1,.95],[-35.6,-5.9,.8]] as const){const ring=(R:number)=>Array.from({length:10},(_,i)=>[x+R*cos(i*PI/5),z+R*sin(i*PI/5)] as Corner);b.turn(paint('precast',0xd9d6cc),x,z,[[q+.06,0],[q+.10,.26],[q+.02,.28],[q-.02,.18]],low?12:24);g.bed(ring(q-.04),{leaf:'trail',flower:['petunias','petunias','geraniums'],tints:[0xf4f1ea,0xfaf8f3,0xd7dfe8],h:.24,s:.2,gap:.2,y:.18})}
   stand([[-36.2,-7.8],[-29.4,-8.6],[-23.4,-20.2]],1.4,1.6)
   // The white pole with the flag of the show.
   {const x=-39.4,z=-17.8;b.pipe(paint('render',0xe9eae6),[[x,0,z],[x,9.6,z]],.055,low?5:8);nation(k,'GER',[x+.62,9.3,z],[1,0],{w:1.15,h:3.4,pole:true});stand([[x,z]],.5,3)}
   stand(pond.slice(0,6),1.2,1.1);stand([[-31,-37],[-31,-28],[-31,-19],[-34,-32],[-28,-32]],4,.5)}}
 // The open water before the stand at the gate, and a red wall that waits beside it: both are on the plan of the builder
 // every year, whether the course of the day jumps them or not.
 {const [x,z]=[-12.5,45] as Corner,r=(a:number,c:number):Corner[]=>[[x-a,z-c],[x+a,z-c],[x+a,z+c],[x-a,z+c]]
  if(free(r(2.2,4.4),2.8)){
   pavement(k,r(2.06,2.35),'render',0xd9d8ce,.028);wet.lay(r(1.97,2.26),{bed:'blue',tone:trays.aachen,depth:.16,slope:.12,y:.045,near:45,still:true,hedge:.74});b.slab(paint('timber',0xe9e8e2),x-2.10,.05,z,.10,.10,4.6)
   // On both long sides a hedge of box in troughs, dense and dark, with the light on its young tips; at the four corners a pot or two that somebody
   // pushed up to it. On the side where they take off a white plank lies in the grass with a row of green behind it.
   for(const e of [-1,1]){const Z=z+e*2.72;g.bank([[x-2.16,Z,.10,.62,.60],[x-1.1,Z+.03*e,.10,.70,.70],[x+.5,Z-.02*e,.10,.64,.62],[x+2.16,Z+.03*e,.10,.66,.68]],{tint:0xc3cf98,lit:1.5,loose:2.6,soft:.12});for(let i=0;i<(low?5:13);i++){const u=(i+.5)/(low?5:13);g.shrub(x-2.1+4.2*u,.12,Z+.10*sin(i*2.4),.27+.07*sin(i*4.1),.68+.16*sin(i*2.9+e),i%4?'rhodo':'olive',{tint:[0xc2cf98,0xd8dfb0,0xaebf8c,0xcbd6a2][i%4]})}b.slab(paint('timber',0x6d5a43),x,.09,Z,4.2,.18,.60)
    for(const f of [-1,1]){g.shrub(x+f*2.76,0,z+e*(3.14+.08*f),.30,.44,'olive',{tint:0xe8edd8,flower:['petunias',0xf4f2ea]});if(e*f>0)g.shrub(x+f*3.0,0,z+e*2.80,.24,.34,'rhodo',{tint:0xd9e2be,flower:['petunias',0xefece2]})}}
   {const X=x+2.95;b.slab(paint('timber',0xe9e8e2),X,.11,z,.05,.22,4.1);for(let i=0;i<(low?7:15);i++)g.shrub(X-.24-.05*sin(i*2.7),0,z-1.95+3.9*(i+.5)/(low?7:15),.17+.04*sin(i*4.1),.34+.14*sin(i*1.9+1),i%3?'rhodo':'olive',{tint:[0xc5d2a4,0xdfe6cc,0xb2c295][i%3]})}
   // Four open frames of blue boards, as high as a man, a white panel in each and a board across it from corner to corner, so that a horse sees from afar where the water ends.
   {const blue=paint('timber',0x1b429a),pale=paint('timber',0xdfe3e8);for(const e of [-1,1])for(const f of [-1,1]){const X=x+e*2.42,Z=z+f*2.72,h=1.72+.02*e*f,w=.80;
     for(const q of [-1,1])b.slab(blue,X,h/2,Z+q*(w-.10)/2,.20,h,.10,'b');for(const v of [.10,h-.06])b.slab(blue,X,v,Z,.20,.12,w-.2,'');b.slab(pale,X,h/2+.02,Z,.05,h-.24,w-.2,'');
     for(const q of [-1,1])b.bar(blue,[X+q*.065,.16,Z-(w-.24)/2*f],[X+q*.065,h-.14,Z+(w-.24)/2*f],.13,.05);b.slab(paint('timber',0xe4e6e6),X,h+.012,Z,.22,.024,w+.02,'b');b.slab(paint('concrete',0xb9b6ac),X+e*.24,.09,Z+f*.18,.24,.18,.30,'b')}}
   stand([[x,z-3.4],[x,z+3.4],[x,z-1.2],[x,z+1.2]],1.9,1.4)}
  const [u,v]=[3,50.5],bricks=paint('render',0xa8322b),cap=paint('timber',0xe6e2d8)
  if(free([[u,v-3.2],[u,v],[u,v+3.2]],2.6)){
   for(let i=0;i<4;i++)b.slab(bricks,u+.012*sin(i*2.3),.46,v-1.95+1.3*i,.42,.92,1.28);for(let i=0;i<4;i++)b.slab(cap,u+.02*sin(i*3.1),.97,v-1.95+1.3*i,.5,.10,1.27)
   for(const e of [-1,1]){b.slab(bricks,u,.68,v+e*2.95,.62,1.36,.62);b.slab(cap,u,1.40,v+e*2.95,.72,.09,.72)}
   stand([[u,v-2],[u,v],[u,v+2]],.9,1.3)}}
 // Four low beds in the shape of a leaf round an empty middle: box a foot high, bedding plants in it.
 {const c:Corner=[-30,25],leaves=[[-4.4,-6,-.62],[6,-3.3,.55],[-6.2,4.4,.6],[3.8,6.3,-.55]] as const
  if(free(leaves.map(l=>[c[0]+l[0],c[1]+l[1]] as Corner),3.2)&&free([c],4))for(const [x,z,turn] of leaves){
   // The side that looks away from the middle has a corner in it, the inner side is nearly straight.
   const out=-sin(turn)*x+cos(turn)*z>0?1:-1,e=(a:number,w:number):Corner=>{const u=3.15*a,v=w*(w*out>0?1.95*(1-abs(a-.12)/1.12)**.86:.62*(1-a*a)**.8);return [c[0]+x+u*cos(turn)-v*sin(turn),c[1]+z+u*sin(turn)+v*cos(turn)]},N=low?4:9
   for(const w of [-1,1])for(let i=0;i<N;i++)g.hedge(e(-1+2*i/N,w),e(-1+2*(i+1)/N,w),.40,.42,{piece:3})
   const rim=(q:number):Corner[]=>[...Array.from({length:9},(_,i)=>e(-.9+i*.225,q)),...Array.from({length:9},(_,i)=>e(.9-i*.225,-q))]
   // Three rings of bedding: begonias low along the box, geraniums mixed as the nursery had them, white phlox and grey leaves on the crown.
   g.bed(rim(.86),{leaf:'geranium',flower:['geraniums','geraniums','petunias','geraniums','salvia'],tints:[0xbf2430,0xd8475a,0xe9b7bd,0xc8302a,0xa81f3a],h:.36,s:.22,gap:.235})
   g.bed(rim(.46).map(p=>[c[0]+x+(p[0]-c[0]-x)*.62,c[1]+z+(p[1]-c[1]-z)*.8] as Corner),{leaf:'rose',flower:['petunias','geraniums','petunias','marigolds'],tints:[0xf7f3e8,0xe06a78,0xf5e3d4,0xeec14a],h:.40,s:.24,gap:.26,y:.17})
   for(let i=0;i<(low?2:7);i++){const p=e(-.55+i*.18,.16*sin(i*2.3));g.l.tuft(i%2?'feathergrass':'sedge',p[0],.2,p[1],.5,.52+.14*g.l.r(),3,{ao:.95,sway:.5})}
   // Along the foot of the box on the outer side a hand's width of red begonias in the grass.
   g.bed([...Array.from({length:8},(_,i)=>e(-.84+i*.24,out*1.16)),...Array.from({length:8},(_,i)=>e(.84-i*.24,out*1.30))],{leaf:'geranium',flower:['geraniums','marigolds'],tints:[0xb3222e,0xe2b02a],h:.17,s:.15,gap:.2})
   stand([[c[0]+x,c[1]+z]],2.3,.5)}}
 // Domes of yew by the pond.
 for(const [x,z,q] of [[-15.6,-30.6,1.0],[-19.3,-18.4,.85]] as const)if(free([[x,z]],3)){g.dome(x,z,q,q*1.9);stand([[x,z]],q,1.7)}
 // Green that hangs over the parapet of the gallery in the main stand, planted for the week: long and short, with holes where a box was forgotten (0291).
 {const rim=11.30,z=91.86,cut=[-31.5,-10.5,0,21,42];for(let i=0,n=low?90:300;i<n;i++){const u=-52.2+104.4*(i+.5)/n,own=.5+.5*sin(u*1.7)*sin(u*.63+2),hole=sin(u*.41+1.3)*sin(u*.173)>.62;if(hole||cut.some(q=>abs(u-q)<1.6))continue
   const x=-4.8-u,dark=[0x5f7a4a,0x4d6a40,0x6d8450][i%3];g.l.trail(i%4?'vine':'trail',x,rim+.10,z,.16,.14,.55+.75*own,3,{arc:[PI-.55,PI+.55],w:.52,ao:.80,tint:new T.Color(dark)});if(i%2)g.l.card('broad',x,rim+.10,z+.05,.55,.42,{yaw:PI+(g.l.r()-.5),pitch:-.5,ao:.85,tint:new T.Color(dark)})}}
 // Where the photographers stand on this day: a pen of green pickets on the lawn, and nobody may leave it.
 {const at=([[16,-14],[-4,2],[24,8],[4,22],[-12,-20],[36,-30],[20,34],[42,10]] as Corner[]).find(q=>free([q,[q[0]-4,q[1]],[q[0]+4,q[1]]],4.6));if(at){
  const [x,z]=at,m=paint('timber',0x1c5a3c),w=5,d=2.1,rim:[Corner,Corner][]=[[[x-w,z+d],[x+w,z+d]],[[x+w,z+d],[x+w,z-d]],[[x+w,z-d],[x-w,z-d]],[[x-w,z-d],[x-w,z+d]]]
  for(const [a,c] of rim){const l=hypot(c[0]-a[0],c[1]-a[1]),n=round(l/(low?.5:.17));for(const y of [.22,.62])b.bar(m,[a[0],y,a[1]],[c[0],y,c[1]],.03,.07);for(let i=0;i<=n;i++){const u=a[0]+(c[0]-a[0])*i/n,v=a[1]+(c[1]-a[1])*i/n,h=.80+.03*sin(i*2.3+u);b.bar(m,[u,.03,v],[u,h,v],.09,.022)}}
  // Two and three together where the light is good, back to back, with their cases behind them and one end of the pen nearly empty.
  const G:Put[]=[];press(k,G,x-2.9,z+1.25,.15,4,31);press(k,G,x-1.6,z-1.2,PI-.3,3,53);press(k,G,x+2.3,z+1.1,-.35,2,17);press(k,G,x+3.9,z-.5,PI/2+.2,2,71);press(k,G,x+.6,z-1.3,PI+.4,1,29);k.person(x+.9,0,z+.4,false,2.2,'staff');gear(s,G)
  stand([[x-3.4,z],[x,z],[x+3.4,z]],2.3,1.7)}}
 // Two clocks on green posts at the edge, for the riders.
 for(const [x,z,yaw] of [[-26.2,-13.4,.25],[24,-70,-.2]] as const)if(free([[x,z]],2.4)){
  const m=paint('timber',0x1c4b36),s1=sin(yaw),c1=cos(yaw),q=(u:number,y:number,d:number):P3=>[x+u*c1+d*s1,y,z-u*s1+d*c1];for(const e of [-1,1])for(const f of [-1,1])b.pipe(m,[q(e*.85,0,f*.85),q(e*.85,2.25,f*.85)],.055,6);for(const e of [-1,1]){b.bar(m,q(e*.95,2.25,-1),q(e*.95,2.25,1),.1,.12);b.bar(m,q(-1,2.25,e*.95),q(1,2.25,e*.95),.1,.12)}
  for(const [a,c] of [[[-1.1,1.1],[1.1,1.1]],[[1.1,1.1],[1.1,-1.1]],[[1.1,-1.1],[-1.1,-1.1]],[[-1.1,-1.1],[-1.1,1.1]]])b.leaf(m,q(a[0],2.3,a[1]),q(c[0],2.3,c[1]),q(0,2.95,0),q(0,2.95,0));b.pipe(m,[q(0,2.9,0),q(0,3.3,0)],.05,6)
  const n=low?14:28,f=k.print.face('dial',128,128,g=>{g.fillStyle='#1c4b36';g.fillRect(0,0,128,128);g.fillStyle='#f5f4ee';g.beginPath();g.arc(64,64,57,0,7);g.fill();g.fillStyle='#22302a';for(let i=0;i<12;i++){g.save();g.translate(64,64);g.rotate(i*PI/6);g.fillRect(-2,-53,4,i%3?8:14);g.restore()}g.lineWidth=5;g.lineCap='round';g.strokeStyle='#22302a';for(const [w,l] of [[2.26,30],[4.4,44]]){g.beginPath();g.moveTo(64,64);g.lineTo(64+l*sin(w),64-l*cos(w));g.stroke()}})
  for(const e of [-1,1])for(let i=0;i<n;i++){const a=i*2*PI/n,c=(i+1)*2*PI/n,p=(w:number):P3=>q(.5*sin(w)*e,3.75+.5*cos(w),.1*e),v=(w:number):[number,number]=>[f[0]+(f[2]-f[0])*(.5+.5*sin(w)),f[1]+(f[3]-f[1])*(.5+.5*cos(w))],o=q(0,3.75,.1*e),oo:[number,number]=[(f[0]+f[2])/2,(f[1]+f[3])/2];k.print.poly([o,p(c),p(a)],[oo,v(c),v(a)])}
  {const ring=paint('steel',0x1c4b36);for(let i=0;i<n;i++){const a=i*2*PI/n,c=(i+1)*2*PI/n;b.bar(ring,q(.52*sin(a),3.75+.52*cos(a),0),q(.52*sin(c),3.75+.52*cos(c),0),.05,.22)}}stand([[x,z]],1.3,3)}
 end();g.end(s.root);return things
}
export function* build(s:Stage):Generator<undefined,Built,undefined>{
 const o=floorAt(s.site).outline!,line=lineOf(o.slice(1,-1)),screens:NonNullable<Built['screens']>=[]
 ground(s,line);yield
 bow(s,lineOf([[-61.5,-38.9],...o.slice(1,-1)]),hypot(o[1][0]+61.5,o[1][1]+38.9));yield
 main(s);yield
 left(s);yield
 right(s);yield
 tower(s);gantry(s,-60,72,PI*.78,screens);gantry(s,73,-65,-PI*.22,screens,2.4);board(s,line,screens);yield
 village(s,line);yield
 tivoli(s,[-190,290],.09);yield
 // Measured on 0291, 1434 and 1435: the head starts at 38 metres. The paint is a pale blue of the sky with three rings of it in the cream above, and by day no lamp burns.
 masts(s.root,[[-76,-66],[78,-49],[-66,83],[91,80]].map(([x,z],i)=>({x,z,h:42,pole:'tube' as const,foot:1.5,neck:.94,colour:0xd6d3c8,frame:0x3a3f43,rim:true,...(i===1||i===2?{round:2.1}:{}),bands:[[0,.135,0xa9bdd3],[.135,.152,0xc6d2de],[.152,.170,0x9db4cd],[.170,.187,0xc6d2de],[.187,.682,0x93adc9],[.696,.711,0x93adc9],[.725,.740,0x93adc9],[.755,.770,0x93adc9]] as const,aim:[x>0?14:-14,z>0?16:-18] as [number,number],lamps:{cols:6,rows:8,gap:[.98,.84] as [number,number],size:.56},dead:i===2?[17]:[],uneven:.4})),{lit:s.night||s.evening,low:s.low});yield
 const wet=waters(s),things=gardens(s,wet);yield
 things.push(...atWork(s,things));yield
 const go=ways(s,'aachen');return {screens,things,step:q=>{wet.step?.(q);go(q)}}
}
void yawAt
// The trees along the road beyond the bow and the grown hedges round the pitch of the railwaymen's club, from the
// aerial picture: the map has none of them.
const tree=(x:number,z:number,h:number,i:number):Plant=>({kind:'olive',x,y:0,z,w:h*(.52+.16*sin(i*2.7)),h,yaw:i*2.4,tint:.60+.16*abs(sin(i*4.1))}),road=(x:number)=>-130+.137*x
const trees:Plant[]=[...Array.from({length:15},(_,i)=>-66+i*12.6+3*sin(i*4.3)).map((x,i):Plant=>{const q=tree(x,road(x)-7.4-abs(sin(i*2.1))*2,5.4+3.2*abs(sin(i*3.3)),i);return {...q,w:q.h*(.38+.16*abs(sin(i*5.1)))}}),...[[104,-133,17],[111,-138,19],[118,-131,18],[127,-136,16],[134,-128,17],[19.5,-127.5,10],[49,-118,11],[69,-116,12],[62,-114,9]].map(([x,z,h],i)=>tree(x,z,h,i+20)),
 ...Array.from({length:15},(_,i)=>tree(-94.5+1.6*sin(i*3.7),-146+i*6.9,7.5+3.4*abs(sin(i*2.3)),i+40)),...Array.from({length:9},(_,i)=>tree(-101-i*7.2,-47.5+1.5*sin(i*2.9),6.5+3*abs(sin(i*1.9)),i+60)),...[[52,103,12],[50,112,14],[53,121,13],[4,113,1.2]].filter(q=>q[2]>2).map(([x,z,h],i)=>tree(x,z,h,i+80)),
 // Out in the fields: round trees on the hedge lines, and the three old poplars that every picture from the main stand has over the vaults.
 ...[[-223,-237,13],[-219,-300,14],[-240,-262,11],[-186,-314,12],[-262,-318,14],[-126,-352,13],[-214,-372,15]].map(([x,z,h],i):Plant=>({...tree(x,z,h,i+90),w:h*(.92+.2*sin(i*2.3))})),
 ...[[-160,-372,26],[-163.5,-376,28],[-167,-371,25]].map(([x,z,h],i):Plant=>({...tree(x,z,h,i+110),name:'fir1',w:h*.20}))]
// The club house across the road is two floors of white plaster, not a tenement.
type Land=NonNullable<import('../places').Setting['land']>
// Between the stand on the right and the practice ground are young limes in two lines: on photographs from the lawn they look just over the tents.
const limes=(x:number,z:number)=>x>58&&z>78&&x<250&&z<330?7.6+1.6*sin(x*1.3+z*.7):1e4
export const aachen={fair:null,whole:build,land:{crown:limes,keep:(x:number,z:number)=>!(z>285&&z<500&&abs(x)<330),plants:trees,town:b=>{const x=b.p.filter((_,i)=>i%2===0).reduce((a,v)=>a+v,0)*2/b.p.length,z=b.p.filter((_,i)=>i%2===1).reduce((a,v)=>a+v,0)*2/b.p.length
 // The football ground next door is built in tivoli.ts, and so are the club house of the railwaymen and nothing else: a low roof of brown tiles.
 if(b.k===7&&abs(x+197)<130&&abs(z-292)<100)return undefined
 return b.k===1&&hypot(x,z)<300?{...b,k:0,h:6.6,r:1,c:'#d8cfbb',rc:'#5d3d33'}:b}} satisfies Land}
