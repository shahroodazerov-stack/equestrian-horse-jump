// Miami Beach, on the sand between 21st and 22nd Street as the tour built it in April 2024 and 2026. Measured from two pictures
// from the air and from one that was taken in the stand (arenas/real/miami/venue.md in the project folder): a ring of 40 by
// 82 m, twenty-five metres from the water. On the side of the town one white tent of a hundred and ten metres, at the gate a
// house of two decks, at the far end the only stand. On the side of the sea there is nothing but a board and whoever comes by.
//   real/tour       the tent, the house, the arch and the benches, as they come out of the containers
//   real/beach      umbrellas, loungers, the hut of the lifeguards, carts and kiosks
//   ../skyline/southbeach    the hotels along Collins Avenue, from the map
import type {Setting} from './places'
import {plan as city} from '../skyline/southbeach'
import {Face} from './joinery'
import {brollies,cart,guards,hire,kiosk,shed,winged} from './real/beach'
import {steps,tower} from './real/bleacher'
import {boards,hoarding,panels,pickets,where} from './real/boards'
import {clock} from './real/craft'
import {garden,lot} from './real/garden'
import {alloy,pavilion,peaks} from './real/pavilion'
import {heapsOf} from './real/pots'
import {sanded} from './real/soil'
import {surf} from './real/surf'
import type {Stage} from './real/stage'
import {backstage,cable,crewCorner,edge,gear,mike,press,ramp,remote,speaker,steward,tv,type Put} from './real/ringside'
import {standards} from './real/standards'
import {navy,red,tour} from './real/tour'
import {level,sheet,works} from './real/works'
import {boardsAt,letter} from './sponsors'
import {paint} from './surfaces'

const {PI,abs,sin,cos}=Math
// A leaf of a coconut palm, printed on cloth: a bent rib and forty blades that get shorter to its end.
function frond(c:CanvasRenderingContext2D,x:number,y:number,long:number,a:number,bend:number){
 c.lineCap='round';const n=22;let X=x,Y=y;for(let i=0;i<n;i++){const t=i/n,q=a+bend*t,s=long/n;X+=s*cos(q);Y+=s*sin(q);c.lineWidth=long*.021*(1.15-t);for(const e of [-1,1]){const l=long*.40*sin(PI*(.16+.80*t))*(e>0?1:.9),b=q+e*(1.05-.35*t);c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+l*.6*cos(b),Y+l*.6*sin(b),X+l*cos(b+.18*e*-1),Y+l*sin(b)+l*.12);c.stroke()}}
}
export const miami:Setting={fair:null,land:{city,town:()=>undefined,keep:(x,z,h)=>h>0||!(x>-52&&x<60&&z>-90&&z<120),earth:0xd8cbb4},whole:function*(s:Stage){
 const {low,floor:f}=s,{k,end}=works(s,20,[4096,2048]),{b}=k,g=garden(s,20),t=tour(s,k,20,'MIAMI BEACH','COLLINS PARK',g),{names,dine}=t,houses=boardsAt(20)
 // The board under the tent is navy with leaves of palms on it, lighter blue, and one name to every six metres.
 const leaves=(i:number)=>{const q=i%4;return k.print.face('leaves'+q,768,128,(c,w,h)=>{const m=c.createLinearGradient(0,0,w,0);m.addColorStop(0,'#14264d');m.addColorStop(1,'#1d4a86');c.fillStyle=m;c.fillRect(0,0,w,h);c.strokeStyle='#3f86bd';frond(c,w*(.70+.05*q),h*1.25,h*2.1,-1.15+.12*q,.75);c.strokeStyle='#2c68a4';frond(c,w*(.98-.04*q),h*1.2,h*1.9,-1.9-.1*q,-.7)
  if(q===0){c.fillStyle='#f3f6f8';c.textBaseline='middle';c.textAlign='center';c.font=`700 ${h*.42}px "Archivo Variable",Archivo,sans-serif`;c.fillText('MIAMI BEACH',w*.32,h*.53,w*.5)}else letter(Object.assign(c,{fillStyle:'#17305f'}),{...houses[q],paper:'#17305f',ink:'#f3f6f8'},w*.64,h,.5)})}
 // Towards the sea it is a net of black threads with the colour printed on it: one sees the weave from near by and the light of the beach
 // through it, it hangs in shallow folds from its cable ties, and the sand has blown against its foot.
 const sea=(i:number)=>{const lime=i%9>4&&i%9<8,n=[0,3,1,4][i%4],q=lot(i%9,17);return k.print.face('net'+(i%9)+n,1024,192,(c,w,h)=>{const paper=lime?'#3f9d95':['#575c58','#525753','#5d625d'][i%3];c.fillStyle=paper;c.fillRect(0,0,w,h);letter(c,{...houses[n],paper,ink:lime?'#1d3f45':'#c3cfcf'},w,h,.52)
  for(let j=0;j<11;j++){const x=w*((j+.5*lot(j,i+3))/10.5-.03),d=(8+26*lot(j,i+5))*(1+q),g=c.createLinearGradient(x,0,x+d*2.4,0);g.addColorStop(0,'rgba(10,16,16,0)');g.addColorStop(.36,`rgba(10,16,16,${(.10+.12*lot(j,i+8)).toFixed(3)})`);g.addColorStop(.62,`rgba(226,238,234,${(.06+.09*lot(j,i+9)).toFixed(3)})`);g.addColorStop(1,'rgba(226,238,234,0)');c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+d*2.4,0);c.lineTo(x+d*2.4+(lot(j,i+11)-.5)*90,h);c.lineTo(x+(lot(j,i+11)-.5)*90,h);c.fill()}
  c.fillStyle='rgba(12,16,16,.10)';for(let y=0;y<h;y+=2)c.fillRect(0,y,w,1);for(let x=0;x<w;x+=2)c.fillRect(x,0,1,h);const m=c.createLinearGradient(0,h*.62,0,h);m.addColorStop(0,'rgba(206,194,170,0)');m.addColorStop(1,'rgba(206,194,170,.26)');c.fillStyle=m;c.fillRect(0,h*.62,w,h*.38)})}
 // ---- the ground. The ring lies in the sand of the beach; round it run mats, and where the trucks go it is ploughed up ----
 sheet(s,sanded({colour:0xd2c6b2,ridden:1,damp:.2,big:1.8}),[[-47,-78],[-38,-78],[-38,112],[-50,112]],.012,'Service road')
 sheet(s,sanded({colour:0xc4b8a4,ridden:.85,damp:.25}),[[-3,71],[20,71],[20,103],[-24,103],[-24,82],[-3,82]],.014,'Schooling ring');sheet(s,sanded({colour:0xc9bca8,ridden:.8,damp:.3}),[[10,60.4],[18,60.4],[18,71],[10,71]],.014,'Way to the ring')
 level(k,paint('canvas',0x2f6a45),[[-17.4,-27.6],[21,-27.6],[21,-24.3],[-17.4,-24.3]],.03);level(k,paint('canvas',0x2f6a45),[[-22.6,-23.2],[-17.4,-23.2],[-17.4,-30],[-22.6,-30]],.03);yield
 // ---- the rail: leaves before the tent, green plates with a rail of timber at the far end, pale blue at the sea ----
 const at=(x:number,z:number)=>where(f,x,z),P0=at(-20,58.9),P1=at(-20,-23),P2=at(20,-23),P3=at(20,59)
 boards(k,f,{from:P0+.3,to:P1-.3,h:1.02,wide:6.1,out:.06,face:leaves,back:navy,paper:navy})
 panels(k,f,{from:P1+.3,to:P2-.3,h:1.0,colour:0x1d4a37,cap:0xa9865c,out:.1});hoarding(k,[[-17.3,-24.25],[20.6,-24.25]],{h:1.05,wide:3.35,pic:i=>names(i<3?[2,0,4][i]:[6,3][i%2]),cloth:i=>i<3?navy:red,out:-1})
 boards(k,f,{from:P2+.3,to:P3-.3,h:1.02,wide:5.4,out:.06,face:sea,back:0xdcdedb,paper:0x5b6562});/* nothing behind it: in the photographs one sees people and sea over its edge */
 boards(k,f,{from:at(9.2,59),to:at(-18.5,59),h:.92,wide:4.8,out:.06,face:i=>t.plain([2,0,1][i%3],'#eef0f0','#9fb0bf'),back:0xeef0f0,paper:0xeef0f0});pickets(k,[9.4,60.2],[10.2,60.2]);pickets(k,[17.6,60.2],[20.6,60.2]);yield
 // ---- the town side: a hundred and ten metres of white tent on posts, ferns along its front ----
 const T0=21.9,L=110,mid=10;t.tent({side:-1,front:T0,wide:15.4,long:L,mid,eave:3.12,rise:2.15,closed:[8,6],signs:[],dressed:true,bars:[[-34,-22],[2,12],[30,38]]})
 for(let z=mid-L/2+6.6;z<mid+L/2-8.4;z+=low?4.6:2.3)g.row([-T0+.25,z+(low?4.4:2.2)],[-T0+.25,z],{leaf:lot(z,1)<.75?'fern':'strap',h:.62+.12*lot(z,2),wide:.42,thick:low?3:4.4,y:.5,tint:0xe4f2cc,gain:2.1})
 // What the public sees of it from the road: a wall of cloth, printed, and the coolers that keep the kitchen cold.
 hoarding(k,[[-38.4,-44],[-38.4,64]],{h:1.9,wide:3.6,pic:i=>[undefined,names(1),undefined,names(0),undefined,names(5)][i%6],cloth:i=>[navy,0xf0f0ec,red,navy,navy,0xf0f0ec][i%6],out:1});for(const [z,w,d,h,c] of [[-30,2.4,6.1,2.6,0xe7e8e4],[-12,2.3,3.2,2.1,0xd9dad6],[-7.6,2.3,3.2,2.1,0xd9dad6],[21,2.4,6.1,2.6,0x2f5f8c],[44,2.4,6.1,2.6,0xe9e9e5]] as const){b.slab(paint('sheet',c),-40.2,h/2+.14,z,w,h,d,'b');b.slab(paint('steel',0x2c2f31),-40.2,.07,z,w*.9,.14,d*.94,'b')}yield
 // ---- the gate: the house, the arch at the water, the platform of the speaker beside it ----
 t.house({x0:10.2,x1:-18.9,z:61.9,wide:9,glazed:9.8,sheltered:14.6,rise:.95});t.arch(14.1,60.4,{bold:true});t.gauze({x:20.4,z:62.4,yaw:PI,w:2.9,d:2.7,h:3.9});t.parasol(20.0,62.7,{y:3.95,guests:0,r:1.5});t.watch(9.75,58.75,PI,{r:.52,foot:1.06})
 pavilion(k,{x:-14.5,z:77,yaw:0,long:22,wide:19,eave:4.2,rise:3.4,sides:['white','white','window','white']});pavilion(k,{x:-34.4,z:76,yaw:PI/2,long:13,wide:8,eave:3,rise:2,sides:['white','white','white','open']});yield
 // ---- the far end: ten rows of planks, the only seats for whom has not paid for lunch ----
 t.stand({side:1,at:2.2,z:-27.4,long:37,yaw:0,rows:10,first:1.0,up:.36,rail:false,net:false,full:.96});const F=new Face(b,2.2,0,-27.4,0);for(const u of [-.6,.6,-18.4,18.4])b.pipe(alloy(),[F.at(u,1.0,.02),F.at(u,.03,1.7)],.03,6);steps(k,F,0,1.3,1.0,.02)
 // The cameras stand at both ends of it, on towers in navy cloth with a white umbrella.
 const crew=[[-.6,.3,0],[.7,-.2,.5]] as const;for(const [x,z,yaw] of [[-18.8,-25.9,0],[22.7,-25.6,0]] as const){const H=2.72,q=new Face(b,x,0,z,yaw);tower(k,{x,z,yaw,w:3.2,d:3,decks:[H],skirt:navy,crew});for(const [r,v] of [[q.turned(0,0,1.53,0),0],[q.turned(1.63,0,0,PI/2),1],[q.turned(-1.63,0,0,-PI/2),2],[q.turned(0,0,-1.53,PI),3]] as const){const w=v%3?1.48:1.58;r.box(paint('canvas',navy),-w,w,.02,H+1.05,0,.03,'k');for(const [i,y] of [[1,3.35],[3,2.5],[5,1.7]] as const)k.print.quad(r.at(-.95,y-.24,.045),r.at(.95,y-.24,.045),r.at(.95,y+.24,.045),r.at(-.95,y+.24,.045),names([2,0,4][(i-1)/2],512,128))}t.parasol(...(()=>{const p=q.at(.2,0,-.5);return [p[0],p[2]] as const})(),{y:H+.05,guests:0,r:1.75})}
 // Behind it the tents of the owners in one row, and the sponsors under pointed roofs.
 for(let i=0;i<9;i++)pavilion(k,{x:-16.5+i*4.7,z:-47.5,yaw:0,long:4.6,wide:5,eave:2.6,rise:.95,shape:'arch',sides:['open','white','white','white']});peaks(k,{x:2,z:-41.4,yaw:0,long:27,wide:3,eave:2.5,rise:1.1,n:9});for(let i=0;i<7;i++)dine(-14+i*4.6+lot(i,3),-41.2+.5*lot(i,4),.01,5,.7);for(let i=0;i<(low?12:44);i++)k.person(-19+40*lot(i,21),.01,-44.4+2.2*lot(i,22),false,6.28*lot(i,23))
 hoarding(k,[[-22,-51],[25,-51],[25,-31]],{h:1.05,wide:3.4,pic:i=>i%2?names(i%4===1?2:0):undefined,cloth:i=>[red,navy,0xf0f0ec,navy][i%4],out:-1});const flags=standards(k,Array.from({length:14},(_,i)=>({x:-15+i*2.6,z:-38.7,h:6.4,team:['FRA','GER','USA','GBR','BEL','NED','IRL','SWE','ITA','SUI','BRA','MEX','ESP','JPN'][i],wide:1.5})));yield
 // ---- the sea side: two towers of navy cloth with the screen between them, and four deep at the board ----
 const A=alloy();t.shroud({x:25,z:51.2,w:3.2,d:2.8,h:8.7});t.shroud({x:25,z:59.1,w:3.2,d:2.8,h:8.7,seed:2})
 const S=new Face(b,23.9,0,55.15,-PI/2),wide=4.9,high=2.9,y0=5.2;S.box(paint('steel',0x1b1d20),-wide/2-.08,wide/2+.08,y0-high/2-.08,y0+high/2+.08,-.35,-.02,'');for(const u of [-2.4,0,2.4])b.pipe(A,[S.at(u,0,-.6),S.at(u,8.9,-.6)],.03,5);for(const v of [1.2,2.6,3.6,7.2,8.8])b.pipe(A,[S.at(-2.5,v,-.6),S.at(2.5,v,-.6)],.024,4);const m=S.at(0,y0,0),screens=[{x:m[0],y:y0,z:m[2],yaw:-PI/2,w:wide,h:high}]
 // The first row has no gap that somebody could still squeeze into, and each row behind it stands looser and looks between the heads.
 // Round the man with the camera they leave him room.
 const lens=[8.7]
 for(const [row,gap] of [[0,.50],[1,.68],[2,1.15],[3,2.4]] as const)for(let i=0,z=-22.4+.2*row;z<48.6;i++){const q=row*977+i;z+=gap*(low?2.6:1)*(.66+.68*lot(q,2));if(lot(Math.floor(z/2.3),5)<.03+.11*row||lot(q,6)<.04||lens.some(o=>abs(o-z)<(row<2?1.05:.6)))continue;k.person(20.98+row*.6+.2*lot(q,3),0,z,false,-PI/2+.8*(lot(q,4)-.5))}
 brollies(s,[[25.0,-14.5,0],[26.4,1.5,5],[26.2,17.4,0],[26.1,35.8,5],[29.4,24.5,1],[31.2,9.8,3],[32.5,33.4,4],[33.6,-15.6,5],[36.4,14.2,2],[35.1,45.0,0],[37.2,-1.8,1]])
 for(let i=0;i<(low?8:30);i++)k.person(26+13*lot(i,31),0,-34+130*lot(i,32),false,6.28*lot(i,33));yield
 // ---- behind the house: the schooling ring at the water, boards in navy and red round it ----
 hoarding(k,[[20.2,65.4],[20.2,103.4],[-24.4,103.4],[-24.4,88]],{h:1.05,wide:3.35,pic:i=>[undefined,names(3),names(0),undefined,names(6)][i%5],cloth:i=>[navy,red,navy,navy,red][i%5]});t.practice([[12,80,.15,1.2],[4,90,1.45,.95],[-12,95,-.2,1.3],[13,96,.3,1.05]])
 for(const [x,z,a] of [[8.4,64.6,2.8],[7.6,65.9,.4],[10.6,82,2.2],[2.6,88.2,.9],[-10,97,3.1],[17,92,4.5],[18.6,75,4.6]] as const)k.person(x,.01,z,false,a)
 // ---- the beach ----
 winged(k,26.6,83.5,PI/2);shed(k,19.0+4.2,72.6,-PI/2-.25);guards(k,33,-236,PI/2+.1,{wall:0xd9688c,trim:0xf3e9d2,roof:0x3f7fb2,rail:0xf0f0ea});yield
 hire(s,k,'North',{at:[-8,-112,33,-62],umbrella:[0xf2ece8,0xdb5c86],seat:0xd9688f});hire(s,k,'Next',{at:[-4,-190,35,-136],umbrella:[0x2f7fb8,0xeceeea],seat:0x2f6fa6,full:.72});yield
 hire(s,k,'South',{at:[-14,118,33,158],umbrella:[0xe9dfc8,0xe3d7bb],seat:0xf0ebdf});hire(s,k,'Turquoise',{at:[-12,176,33,226],umbrella:[0x35a9ad,0x2f9ba2],seat:0x35a9ad,full:.8});if(!low)hire(s,k,'Red',{at:[-14,246,31,290],umbrella:[0xc9372f,0xc23029],seat:0xd8d2c4,full:.75})
 for(const [x,z,a] of [[-25.6,-60,.3],[-30,-71,.1],[-28,110.6,3],[-22,-98,PI/2]] as const)kiosk(k,x,z,a);for(const [x,z,a,c] of [[-43.6,-22,.05,0xf0f0ec],[-42.8,12,3.2,0x2c3134],[-44.4,15.6,3.1,0xf0f0ec],[-42.4,52,.1,0xf0f0ec],[-27.6,84,1.9,0x2c3134],[29,38,2.9,0xf0f0ec]] as const)cart(k,x,z,a,c)
 for(let i=0;i<(low?10:34);i++)k.person(-46+6*lot(i,41),.01,-74+178*lot(i,42),false,lot(i,43)<.5?0:PI);yield
 // ---- pots at the arch and the corners: geraniums there, blue hydrangeas under the house ----
 for(const x of [9.6,10.5,17.6,18.5])for(const z of [58.6,59.4])if(abs(z-58.6)<.1||x<10||x>18){b.turn(paint('fibre',0x23272b),x,z+1.2,[[.24,0],[.33,.52],[.30,.52],[0,.46]],low?8:12);g.row([x-.2,z+1.2],[x+.2,z+1.2],{leaf:'fern',h:.62,wide:.55,thick:7,y:.42,flower:'geraniums',dye:[0xc92b2b,0xd6433a],every:1})}
 // ---- who works here: television on the sand and in front of the tent, the crew at the corner of the sea, photographers at the arch ----
 const G:Put[]=[],e=edge(f),by=(x:number,z:number,d:number,turn=0)=>e.at(where(f,x,z),d,turn)
 tv(k,G,...by(20,8.5,1.35,.25),3,{kind:'tripod',alone:true});tv(k,G,...by(-20,51.5,-.9,.5),8,{kind:'tripod',alone:true});crewCorner(k,G,...by(18.6,-23,-1.15,.2),6,{people:3,poles:[0x33b3ae,0xf4f4f0],barrow:false});press(k,G,...by(6.4,59,-1.0,-.1),3,4);steward(k,G,...by(18.6,59,-1.0,.3),7);steward(k,G,...by(-19.2,-22,-1.0,.1),9)
 for(const [x,z] of [[-20,10],[-20,34],[20,30],[20,-6],[0,59]] as const)mike(k,...by(x,z,-.5));for(const [x,z] of [[20,44],[-20,-12]] as const)remote(k,...by(x,z,.12),1.02,x);for(const [x,z,yaw] of [[-18.9,60.9,2.5],[21.6,-24.6,-.8]] as const)speaker(k,G,x,z,yaw)
 backstage(k,G,-25.2,64.8,.2,5);cable(k,[[20.9,61],[21.8,56.6],[22.4,48.6],[21.9,40]],{seed:3});cable(k,[[20.7,61],[21.5,56],[22.1,48.2]],{seed:8});ramp(k,14.1,66.4,0,4)
 for(let x=-17.4;x<8.6;x+=3.4)g.row([x,60.7],[x+1.1,60.7],{leaf:'fern',h:.7,wide:.5,thick:5,flower:'hydrangeas',dye:[0x6b86dc,0x8fa6ea],every:2})
 const breaks=surf(s.sc,{at:49.9,lean:.085,level:-1.1,bars:[62,25],high:1.9,every:6.4,mid:0,long:230,ships:[[-13.5,196,-1],[21,228,1],[-39,150,1]]},low);const clocks=heapsOf(s.c);for(const [i,h] of clocks.entries())clock(k,h.x,h.z,Math.atan2(-h.x,17-h.z)+(i?.3:-.25));gear(s,G);end('Collins Park');g.end();t.end();const inside=(x:number,z:number,d:number,r:number,h:number)=>{const [a,c]=by(x,z,d);return {x:a,z:c,r,h}};return {screens,step:q=>{flags(q[0]);breaks()},things:[inside(18.6,-23,-1.2,2.4,1.6),inside(-20,51.5,-.9,.8,1.8),inside(6.4,59,-1,1.6,1.7),inside(18.6,59,-1,.7,1.6),inside(-19.2,-22,-1,.7,1.6),{x:9.75,z:58.75,r:.6,h:2.3},...clocks.map(({x,z})=>({x,z,r:1.7,h:3.2}))]}}
}
