// Miami Beach, on the sand between 21st and 22nd Street as the tour built it in April 2024 and 2026. Measured from two pictures
// from the air and from one that was taken in the stand (arenas/real/miami/venue.md in the project folder): a ring of 40 by
// 82 m, twenty-five metres from the water. On the side of the town one white tent of a hundred and ten metres, at the gate a
// house of two decks, at the far end the only stand. On the side of the sea there is nothing but a board and whoever comes by.
//   real/tour       the tent, the house, the arch and the benches, as they come out of the containers
//   real/beach      umbrellas, loungers, the hut of the lifeguards, carts and kiosks
//   ../skyline/southbeach    the hotels along Collins Avenue, from the map
import type {Region} from '../estate-styles'
import type {Setting} from './places'
import {plan as city} from '../skyline/southbeach'
import {Face} from './joinery'
import {brollies,cart,guards,hire,kiosk,shed,winged} from './real/beach'
import {steps,tower} from './real/bleacher'
import {boards,hoarding,panels,pickets,ribbed,where} from './real/boards'
import {clock} from './real/craft'
import {herd} from './far-end'
import {garden,lot} from './real/garden'
import {alloy,pavilion,peaks} from './real/pavilion'
import {container,cooler,genset,loos,office} from './real/plant'
import {laced,printed} from './real/laced'
import {palms,type Palm} from './real/palms'
import {heapsOf} from './real/pots'
import {sanded} from './real/soil'
import {surf} from './real/surf'
import type {Stage} from './real/stage'
import {backstage,cable,crewCorner,edge,gear,mike,press,remote,speaker,steward,tv,type Put} from './real/ringside'
import {standards} from './real/standards'
import {navy,red,tour} from './real/tour'
import {level,sheet,works} from './real/works'
import {boardsAt,letter} from './sponsors'
import {paint} from './surfaces'
import {aloft} from './real/aloft'
import {strolls} from './real/passing'

const {PI,abs,sin,cos,min}=Math
// A leaf of a coconut palm, printed on cloth: a bent rib and forty blades that get shorter to its end.
function frond(c:CanvasRenderingContext2D,x:number,y:number,long:number,a:number,bend:number){
 c.lineCap='round';const n=22;let X=x,Y=y;for(let i=0;i<n;i++){const t=i/n,q=a+bend*t,s=long/n;X+=s*cos(q);Y+=s*sin(q);c.lineWidth=long*.021*(1.15-t);for(const e of [-1,1]){const l=long*.40*sin(PI*(.16+.80*t))*(e>0?1:.9),b=q+e*(1.05-.35*t);c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+l*.6*cos(b),Y+l*.6*sin(b),X+l*cos(b+.18*e*-1),Y+l*sin(b)+l*.12);c.stroke()}}
}
// The dune between the beach and the hotels, from the lifeguards of 24th Street down to the pier: sea grape and cocoplum as high as a
// house and closed like a hedge, and out of it coconuts, cabbage palms and here and there an old fan palm, no two of a height.
const wild:NonNullable<Region['plants']>=[],stems:Palm[]=[]
for(let z=-330,n=0;z<330;z+=3.1)for(let x=-41;x>-112;x-=3.4,n++){const a=lot(n,51),X=x-2.6*a,Z=z+2.8*lot(n,52),far=abs(Z)>150;if(X>-46&&abs(Z)<66||far&&n%2)continue
 const deep=min(1,(-40-X)/26),h=1.5+(3.2+4.0*lot(n,53))*deep*(.72+.56*sin(Z*.071+X*.13)*sin(Z*.023+2)**2)*(Z>-10&&Z<150&&X<-54?1.22:1);if(lot(n,54)<.10)continue
 wild.push(h>4.1&&lot(n,55)<.55?{kind:'olive',name:['oak1+','oak2+','oak0+'][n%3],x:X,z:Z,w:h*(.95+.3*a),h:h*1.12,up:-.5,yaw:6.28*lot(n,56),tint:.40+.28*lot(n,57)}:{kind:'scrub',name:['hazel1','bush0','hazel0','bush2','hazel1'][n%5],x:X,z:Z,w:h*(1.05+.4*a),h,yaw:6.28*lot(n,56),tint:.42+.34*lot(n,57)})}
// One sees them best over the tent and past its northern end: there they stand closest. On the photographs from the public's end the green is one
// low band along the ridge of the tent, eight metres high, with palms a crown higher than the rest and one old fan palm that stands alone.
for(let i=0,z=-236;z<214;i++){const near=abs(z+30)<120;z+=(near?2.4:z>0?3.2:5.4)*(.35+1.3*lot(i,61));const a=lot(i,62),kind:Palm['kind']=a<.60?'coconut':a<.90?'sabal':'washington',back=lot(i,63);stems.push({kind,x:(z>-20&&z<90?-56:-46)-42*back**.8,z:z+2*lot(i,64),h:(kind==='washington'?10:kind==='sabal'?5.4:5.6)+3.2*lot(i,65)*(.4+.6*back),size:(kind==='coconut'?.86:1)*(.88+.26*lot(i,66)),lean:[1.5*(lot(i,67)-.35),1.6*(lot(i,68)-.5)],seed:i*7+3,dark:.10+.30*lot(i,69),tint:[.74,.76,.62]})}
// How deep the sand lies under the ring, in centimetres: a row for so many metres towards the gate, a column for so many towards the water. The bank
// falls away by a metre and a third, and whatever stands on it goes down with it.
const lies=[[-236,9,56,115,128,133,135,135,135,135,135,135],[-200,7,47,106,122,132,135,135,135,135,135,135],[-160,7,28,79,101,122,131,134,135,135,135,135],[-120,7,16,63,88,109,123,133,135,135,135,135],[-90,7,9,45,69,94,112,129,133,135,135,135],[-60,7,7,31,52,78,100,121,129,135,135,135],[-30,7,7,20,39,65,89,111,124,134,135,135],[0,7,7,14,28,51,74,97,115,131,133,135],[30,7,7,8,18,35,58,83,103,123,130,135],[60,7,7,7,14,28,46,67,91,115,126,135],[90,7,7,7,11,18,29,42,70,98,115,129],[130,7,7,7,7,7,13,21,45,71,94,114],[170,7,7,7,7,7,14,24,38,54,82,108],[210,7,7,7,7,7,14,24,39,56,85,112],[250,7,7,7,7,7,17,31,46,63,89,112],[290,7,7,7,7,7,11,14,29,47,75,100]] as const,lineX=[0,10,20,24,28,32,36,40,44,48,52] as const
const bank=(x:number,z:number)=>{
 const f=(l:readonly number[],v:number)=>{let i=0;while(i<l.length-2&&v>l[i+1])i++;return [i,min(1,Math.max(0,(v-l[i])/(l[i+1]-l[i])))] as const},[j,b]=f(lies.map(r=>r[0]),z),[i,a]=f(lineX,x),at=(q:number)=>lies[q][i+1]*(1-a)+lies[q][i+2]*a
 return -(at(j)*(1-b)+at(j+1)*b)/100
}
export const miami:Setting={fair:null,land:{city,woods:'dune',plants:wild,sown:p=>p.kind==='palm'&&p.x>-190&&abs(p.z)<240?undefined:p,town:()=>undefined,keep:(x,z,h)=>h>0||!(x>-52&&x<60&&z>-90&&z<120),earth:0xd8cbb4,breakers:true,chop:1.25,crests:5},whole:function*(s:Stage){
 const {low,floor:f}=s,{k,end}=works(s,20,[4096,3072]),{b}=k,g=garden(s,20),t=tour(s,k,20,'MIAMI BEACH','COLLINS PARK',g),{names,dine}=t,houses=boardsAt(20)
 // The two towers beside the screen first: their print is the tallest on the sheet.
 t.shroud({x:25,z:51.2,w:3.2,d:2.8,h:8.7});t.shroud({x:25,z:59.1,w:3.2,d:2.8,h:8.7,seed:2})
 // The board under the tent is navy with leaves of palms on it, lighter blue, and one name to every six metres.
 const leaves=(i:number)=>{const q=i%4;return k.print.face('leaves'+q,768,128,(c,w,h)=>{const m=c.createLinearGradient(0,0,w,0);m.addColorStop(0,'#0f2563');m.addColorStop(1,'#1b5cb4');c.fillStyle=m;c.fillRect(0,0,w,h);c.strokeStyle='#55a3e2';frond(c,w*(.70+.05*q),h*1.25,h*2.1,-1.15+.12*q,.75);c.strokeStyle='#2f7ccb';frond(c,w*(.98-.04*q),h*1.2,h*1.9,-1.9-.1*q,-.7)
  if(q===0){c.fillStyle='#f3f6f8';c.textBaseline='middle';c.textAlign='center';c.font=`700 ${h*.42}px "Archivo Variable",Archivo,sans-serif`;c.fillText('MIAMI BEACH',w*.32,h*.53,w*.5)}else letter(Object.assign(c,{fillStyle:'#17305f'}),{...houses[q],paper:'#17305f',ink:'#f3f6f8'},w*.64,h,.5)})}
 // Towards the sea stand boards of ribbed sheet as high as a hip, one name for half a dozen of them and each name twice on a board:
 // turquoise along the middle of the ring, where the lenses look, grey and white at its ends. Under the elbows runs a dark rail.
 const sea=(i:number)=>{const [paper,ink,n]=i<4?['#575c58','#c3cfcf',3]:i<11?['#62a2a9','#2e4c52',0]:i<13?['#c9d3d2','#2b4a6b',1]:['#62a2a9','#2e4c52',4];return k.print.face('sea'+paper+n+i%3,1024,204,(c,w,h)=>{c.fillStyle=paper;c.fillRect(0,0,w,h);for(const u of [.26,.76]){c.save();c.beginPath();c.rect(w*(u-.25),0,w*.5,h);c.clip();c.translate(w*(u-.25),0);letter(c,{...houses[n],paper,ink},w*.5,h,.47);c.restore()}
  ribbed(c,w,h,i%3*7+n)})}
 // ---- the ground. The ring lies in the sand of the beach; round it run mats, and where the trucks go it is ploughed up ----
 sheet(s,sanded({colour:0xd2c6b2,ridden:1,damp:.2,big:1.8}),[[-47,-78],[-38,-78],[-38,112],[-50,112]],.012,'Service road')
 sheet(s,sanded({colour:0xc4b8a4,ridden:.85,damp:.25}),[[-3,71],[20,71],[20,103],[-24,103],[-24,82],[-3,82]],.014,'Schooling ring');sheet(s,sanded({colour:0xc9bca8,ridden:.8,damp:.3}),[[10,60.4],[18,60.4],[18,71],[10,71]],.014,'Way to the ring')
 level(k,paint('canvas',0x27492f),[[-17.4,-27.6],[21,-27.6],[21,-24.3],[-17.4,-24.3]],.03);level(k,paint('canvas',0x27492f),[[-22.6,-23.2],[-17.4,-23.2],[-17.4,-30],[-22.6,-30]],.03);yield
 // ---- the rail: leaves before the tent, green plates with a rail of timber at the far end, pale blue at the sea ----
 const at=(x:number,z:number)=>where(f,x,z),P0=at(-20,58.9),P1=at(-20,-23),P2=at(20,-23),P3=at(20,59)
 boards(k,f,{from:P0+.3,to:P1-.3,h:1.02,wide:6.1,out:.06,face:leaves,back:navy,paper:navy})
 panels(k,f,{from:P1+.3,to:P2-.3,h:1.0,colour:0x1d4a37,cap:0xa9865c,out:.1});hoarding(k,[[-17.3,-24.25],[20.6,-24.25]],{h:1.05,wide:3.35,pic:i=>names(i<3?[2,0,4][i]:[6,3][i%2]),cloth:i=>i<3?navy:red,out:-1})
 boards(k,f,{from:P2+.3,to:P3-.3,h:1.03,y:-.02,wide:5.4,out:.06,face:sea,back:0xdcdedb,paper:0x5b6562,cap:0x2c5552});/* nothing behind it: in the photographs one sees people and sea over its edge */
 boards(k,f,{from:at(9.2,59),to:at(-18.5,59),h:.92,wide:4.8,out:.06,face:i=>t.plain([2,0,1][i%3],'#eef0f0','#9fb0bf',768,128,1+i%2),back:0xeef0f0,paper:0xeef0f0});pickets(k,[9.4,60.2],[10.2,60.2]);pickets(k,[17.6,60.2],[20.6,60.2]);yield
 // ---- the town side: a hundred and ten metres of white tent on posts, ferns along its front ----
 const T0=21.9,L=110,mid=10;t.tent({side:-1,front:T0,wide:15.4,long:L,mid,eave:3.12,rise:2.15,closed:[8,6],signs:[],dressed:true,bars:[[-34,-22],[2,12],[30,38]]})
 for(let z=mid-L/2+6.6;z<mid+L/2-8.4;z+=low?4.6:2.3)g.row([-T0+.25,z+(low?4.4:2.2)],[-T0+.25,z],{leaf:lot(z,1)<.75?'fern':'strap',h:.62+.12*lot(z,2),wide:.42,thick:low?3:4.4,y:.5,tint:0xd2e4c0,gain:1.75})
 // What the public sees of it from the road: a wall of cloth, printed, and the coolers that keep the kitchen cold.
 hoarding(k,[[-38.4,-44],[-38.4,64]],{h:1.9,wide:3.6,pic:i=>[undefined,names(1),undefined,names(0),undefined,names(5)][i%6],cloth:i=>[navy,0xf0f0ec,red,navy,navy,0xf0f0ec][i%6],out:1});container(k,{x:-40.2,z:-30,yaw:PI/2,colour:0xe7e8e4});cooler(k,{x:-40.3,z:-14.6,yaw:PI/2+.02,long:4.4});cooler(k,{x:-40.2,z:-6.8,yaw:PI/2-.02,long:4.4});container(k,{x:-40.2,z:21,yaw:PI/2,colour:0x2f5f8c});office(k,{x:-40.3,z:44,yaw:PI/2});genset(k,{x:-40.4,z:34.6,yaw:PI/2,colour:0xd9dad6});loos(k,{x:-40.4,z:50.4,yaw:PI/2,n:4,colour:0x3f6f58});yield
 // ---- the gate: the house, the arch at the water, the platform of the speaker beside it ----
 t.house({x0:10.2,x1:-18.9,z:61.9,wide:9,glazed:9.8,sheltered:14.6,rise:.95});t.arch(14.1,60.4,{bold:true});t.gauze({x:20.4,z:62.4,yaw:PI,w:2.9,d:2.7,h:3.9});t.parasol(20.0,62.7,{y:3.95,guests:0,r:1.5});t.watch(9.75,58.75,PI,{r:.52,foot:1.06})
 pavilion(k,{x:-14.5,z:77,yaw:0,long:22,wide:19,eave:4.2,rise:3.4,sides:['white','white','window','white'],welds:true,roof:0xd0d1ce});pavilion(k,{x:-34.4,z:76,yaw:PI/2,long:13,wide:8,eave:3,rise:2,sides:['white','white','white','open'],welds:true,roof:0xd0d1ce});yield
 // ---- the far end: ten rows of planks, the only seats for whom has not paid for lunch ----
 t.stand({side:1,at:2.2,z:-27.4,long:37,yaw:0,rows:10,first:1.0,up:.36,rail:false,net:false,full:.96});const F=new Face(b,2.2,0,-27.4,0);for(const u of [-.6,.6,-18.4,18.4])b.pipe(alloy(),[F.at(u,1.0,.02),F.at(u,.03,1.7)],.03,6);steps(k,F,0,1.3,1.0,.02)
 // The cameras stand at both ends of it, on towers in navy cloth with a white umbrella.
 const crew=[[-.6,.3,0],[.7,-.2,.5]] as const;for(const [x,z,yaw] of [[-18.8,-25.9,0],[22.7,-25.6,0]] as const){const H=2.72,q=new Face(b,x,0,z,yaw);tower(k,{x,z,yaw,w:3.2,d:3,decks:[H],crew});for(const [r,v] of [[q.turned(0,0,1.53,0),0],[q.turned(1.63,0,0,PI/2),1],[q.turned(-1.63,0,0,-PI/2),2],[q.turned(0,0,-1.53,PI),3]] as const){const w=v%3?1.48:1.58;laced(r,paint('canvas',navy),-w,w,.02,H+1.05,.012,{low,slack:1.5,both:true});printed(k.print,r,-w,w,.02,H+1.05,.021,t.net(3.1,H+1.03,v%2),{low,slack:1.5});if(!low)for(const u of [-w-.03,0,w+.03]){b.pipe(paint('zinc',0xa9aeb1),[r.at(u,0,.075),r.at(u,H+1.16,.075)],.024,6);if(u<w)for(const y of [.35,2.05,H+.9])b.pipe(paint('zinc',0xa9aeb1),[r.at(u-.06,y,.10),r.at(u+w+.06,y,.10)],.024,6)}}t.parasol(...(()=>{const p=q.at(.2,0,-.5);return [p[0],p[2]] as const})(),{y:H+.05,guests:0,r:1.75})}
 // Behind it the tents of the owners in one row, and the sponsors under pointed roofs.
 for(let i=0;i<9;i++)pavilion(k,{x:-16.5+i*4.7,z:-47.5,yaw:0,long:4.6,wide:5,eave:2.6,rise:.95,shape:'arch',sides:['open','white','white','white']});peaks(k,{x:2,z:-41.4,yaw:0,long:27,wide:3,eave:2.5,rise:1.1,n:9});for(let i=0;i<7;i++)dine(-14+i*4.6+lot(i,3),-41.2+.5*lot(i,4),.01,5,.7);for(let i=0;i<(low?12:44);i++)k.person(-19+40*lot(i,21),.01,-44.4+2.2*lot(i,22),false,6.28*lot(i,23))
 hoarding(k,[[-22,-51],[25,-51],[25,-31]],{h:1.05,wide:3.4,pic:i=>i%2?names(i%4===1?2:0):undefined,cloth:i=>[red,navy,0xf0f0ec,navy][i%4],out:-1});const flags=standards(k,Array.from({length:14},(_,i)=>({x:-15+i*2.6,z:-38.7,h:6.4,team:['FRA','GER','USA','GBR','BEL','NED','IRL','SWE','ITA','SUI','BRA','MEX','ESP','JPN'][i],wide:1.5})));yield
 // ---- the sea side: two towers of navy cloth with the screen between them, and four deep at the board ----
 const A=alloy()
 const S=new Face(b,23.9,0,55.15,-PI/2),wide=4.9,high=2.9,y0=5.2;S.box(paint('steel',0x1b1d20),-wide/2-.08,wide/2+.08,y0-high/2-.08,y0+high/2+.08,-.35,-.02,'');for(const u of [-2.4,0,2.4])b.pipe(A,[S.at(u,0,-.6),S.at(u,8.9,-.6)],.03,5);for(const v of [1.2,2.6,3.6,7.2,8.8])b.pipe(A,[S.at(-2.5,v,-.6),S.at(2.5,v,-.6)],.024,4);const m=S.at(0,y0,0),screens=[{x:m[0],y:y0,z:m[2],yaw:-PI/2,w:wide,h:high}]
 // The first row has no gap that somebody could still squeeze into, and each row behind it stands looser and looks between the heads.
 // Round the man with the camera they leave him room.
 const lens=[46.6]
 for(const [row,gap] of [[0,.54],[1,.58],[2,.66],[3,.86],[4,1.5],[5,3.4]] as const)for(let i=0,z=-22.4+.2*row;z<48.6;i++){const q=row*977+i;z+=gap*(low?2.6:1)*(.82+.40*lot(q,2));if(lot(Math.floor(z/2.3),5)<.03+.11*row||lot(q,6)<.04||lens.some(o=>abs(o-z)<(row<2?1.05:.6)))continue;{const x=20.88+row*.60+(row?.18*lot(q,3):.05*lot(q,3));k.person(x,row?bank(x,z):-.16,z,false,-PI/2,row?'peers':'leans')}}
 brollies(s,[[25.0,-14.5,0],[26.4,1.5,5],[26.2,17.4,0],[26.1,35.8,5],[29.4,24.5,1],[31.2,9.8,3],[32.5,33.4,4],[33.6,-15.6,5],[36.4,14.2,2],[35.1,45.0,0],[37.2,-1.8,1]],bank)
 for(let i=0;i<(low?8:30);i++){const x=26+13*lot(i,31),z=-34+130*lot(i,32);k.person(x,bank(x,z),z,false,6.28*lot(i,33))};yield
 // ---- behind the house: the schooling ring at the water, boards in navy and red round it ----
 hoarding(k,[[20.2,65.4],[20.2,103.4],[-24.4,103.4],[-24.4,88]],{h:1.05,wide:3.35,pic:i=>[undefined,names(3),names(0),undefined,names(6)][i%5],cloth:i=>[navy,red,navy,navy,red][i%5]});herd(s.root,[[-14,93,7.5,7.5,-3.1,.6],[-13,92,8.5,8.5,1.6,3.4]].slice(0,low?1:9).map(([x,z,a,c,v,p],i)=>({x,y:.03,z,yaw:0,coat:lot(i,61),gait:Math.abs(v)>4?'canter' as const:Math.abs(v)>2?'trot' as const:'walk' as const,track:{x,z,a,b:c,yaw:0,speed:v,phase:p}})));t.practice([[6.6,83,.15,1.2],[2,92,1.45,.95],[-12,95,-.2,1.3],[9.2,98,.3,1.05]])
 for(const [x,z,a] of [[8.4,64.6,2.8],[7.6,65.9,.4],[10.6,82,2.2],[2.6,88.2,.9],[-10,97,3.1],[17,92,4.5],[18.6,75,4.6]] as const)k.person(x,.01,z,false,a)
 // ---- the beach ----
 winged(k,26.6,83.5,PI/2);shed(k,19.0+4.2,72.6,-PI/2-.25);guards(k,33,-236,PI/2+.1,{wall:0xd9688c,trim:0xf3e9d2,roof:0x3f7fb2,rail:0xf0f0ea});yield
 hire(s,k,'North',{at:[-8,-112,33,-62],lie:bank,umbrella:[0xf2ece8,0xdb5c86],seat:0xd9688f});hire(s,k,'Next',{at:[-4,-190,35,-136],lie:bank,umbrella:[0x2f7fb8,0xeceeea],seat:0x2f6fa6,full:.72});yield
 hire(s,k,'South',{at:[-14,118,33,158],lie:bank,umbrella:[0xe9dfc8,0xe3d7bb],seat:0xf0ebdf});hire(s,k,'Turquoise',{at:[-12,176,33,226],lie:bank,umbrella:[0x35a9ad,0x2f9ba2],seat:0x35a9ad,full:.8});if(!low)hire(s,k,'Red',{at:[-14,246,31,290],lie:bank,umbrella:[0xc9372f,0xc23029],seat:0xd8d2c4,full:.75})
 for(const [x,z,a] of [[-25.6,-60,.3],[-30,-71,.1],[-28,110.6,3],[-22,-98,PI/2]] as const)kiosk(k,x,z,a);for(const [x,z,a,c] of [[-43.6,-22,.05,0xf0f0ec],[-42.8,12,3.2,0x2c3134],[-44.4,15.6,3.1,0xf0f0ec],[-42.4,52,.1,0xf0f0ec],[-27.6,84,1.9,0x2c3134],[29,38,2.9,0xf0f0ec]] as const)cart(k,x,z,a,c)
 for(let i=0;i<(low?10:34);i++)k.person(-46+6*lot(i,41),.01,-74+178*lot(i,42),false,lot(i,43)<.5?0:PI);yield
 // ---- pots at the arch and the corners: geraniums there, blue hydrangeas under the house ----
 for(const x of [9.6,10.5,17.6,18.5])for(const z of [58.6,59.4])if(abs(z-58.6)<.1||x<10||x>18){b.turn(paint('fibre',0x23272b),x,z+1.2,[[.24,0],[.33,.52],[.30,.52],[0,.46]],low?8:12);g.row([x-.2,z+1.2],[x+.2,z+1.2],{leaf:'fern',h:.62,wide:.55,thick:7,y:.42,flower:'geraniums',dye:[0xc92b2b,0xd6433a],every:1})}
 // ---- who works here: television on the sand and in front of the tent, the crew at the corner of the sea, photographers at the arch ----
 const G:Put[]=[],e=edge(f),by=(x:number,z:number,d:number,turn=0)=>e.at(where(f,x,z),d,turn)
 tv(k,G,...by(20,46.6,1.5,.25),3,{kind:'camera',alone:true});tv(k,G,...by(-20,51.5,-.9,.5),8,{kind:'camera',alone:true});crewCorner(k,G,...by(18.6,-23,-1.15,.2),6,{people:3,poles:[0x33b3ae,0xf4f4f0],barrow:false});press(k,G,...by(6.4,59,-1.0,-.1),3,4);steward(k,G,...by(18.6,59,-1.0,.3),7);steward(k,G,...by(-19.2,-22,-1.0,.1),9)
 for(const [x,z] of [[-20,10],[-20,34],[20,30],[20,-6],[0,59]] as const)mike(k,...by(x,z,-.5));for(const [x,z] of [[20,44],[-20,-12]] as const)remote(k,...by(x,z,.12),1.02,x);for(const [x,z,yaw] of [[-18.9,60.9,2.5],[21.6,-24.6,-.8]] as const)speaker(k,G,x,z,yaw)
 backstage(k,G,-25.2,64.8,.2,5);cable(k,[[20.9,61],[21.8,56.6],[22.4,48.6],[21.9,40]],{seed:3});cable(k,[[20.7,61],[21.5,56],[22.1,48.2]],{seed:8})
 for(let x=-17.4;x<8.6;x+=3.4)g.row([x,60.7],[x+1.1,60.7],{leaf:'fern',h:.7,wide:.5,thick:5,flower:'hydrangeas',dye:[0x6b86dc,0x8fa6ea],every:2})
 /* With the sun behind them the crowns along Collins Avenue are a dull olive, 85, 80 and 51 on the photograph, and not lime. */const late_=s.c.circuit?.hour==='evening',sway=palms(s,stems.filter((_,i)=>!low||i%2).map(q=>late_?{...q,dark:Math.min(.68,(q.dark??0)+.40),tint:[1,.86,.80] as const}:q)),breaks=surf(s.sc,{at:49.9,lean:.085,level:-1.1,bars:[40,11],high:1.0,often:.24,every:5.2,mid:0,long:230,ships:[[-13.5,196,-1],[21,228,1],[-39,150,1]],skis:[[84,1,16.5,61,20,0xd9482c],[131,-1,19,83,31,0xe7c63a]]},low);const clocks=heapsOf(s.c);for(const [i,h] of clocks.entries())clock(k,h.x,h.z,Math.atan2(-h.x,17-h.z)+(i?.3:-.25));gear(s,G);end('Collins Park');g.end();t.end();const inside=(x:number,z:number,d:number,r:number,h:number)=>{const [a,c]=by(x,z,d);return {x:a,z:c,r,h}};
 // All day long people go up and down where the sand is wet and firm, and a few higher up on the way to the pier. They go down with the bank.
 strolls(s.sc,[{way:[[36.6,-128],[40.4,-66],[45.4,0],[50.6,62],[55.8,124]],y:bank,n:17,wide:4.4},{way:[[31.4,-96],[34.8,-30],[38.6,34],[43.6,96]],y:bank,n:8,wide:1.6}],{low,seed:20})
 const air=aloft(s,'miami');return {screens,step:q=>{flags(q[0]);sway(q[0]);breaks();air(q[0])},things:[inside(18.6,-23,-1.2,2.4,1.6),inside(-20,51.5,-.9,.8,1.8),inside(6.4,59,-1,1.6,1.7),inside(18.6,59,-1,.7,1.6),inside(-19.2,-22,-1,.7,1.6),{x:9.75,z:58.75,r:.6,h:2.3},...clocks.map(({x,z})=>({x,z,r:1.7,h:3.2}))]}}
}
