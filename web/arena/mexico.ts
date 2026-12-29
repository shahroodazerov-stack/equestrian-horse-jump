// Mexico City, the army's polo field at Campo Marte with the show of April 2026 on it: 82 by 117 m of grass. On three
// sides galleries under a striped roof, in the corner behind the gate the box with the tunnel, on the west side the red
// roofs of the field itself, and before them whoever has no table stands on the grass, six deep. North of it the
// hotels of Campos Elíseos rise over the trees, and beside the ring flies the flag that one sees from half the town.
// Measured from photographs and from the air (arenas/real/mexico/venue.md in the project folder).
//   mexico-stands        the galleries, the box, the red roofs
//   ../skyline/polanco   the hotels, from the map and from the pictures
import type {Setting} from './places'
import {plan as city} from '../skyline/polanco'
import type {P3} from './body'
import {Face} from './joinery'
import {washed} from './lived'
import {figures} from './mexico-figures'
import {house} from './mexico-house'
import {gallery,gate,redRoof,navy,sailcloth} from './mexico-stands'
import {bleacher,deck,steps,tower} from './real/bleacher'
import {boarded} from './real/boarded'
import {boards,hoarding,paddock,where} from './real/boards'
import {clear} from './parts'
import {herd,onTrack,riders,type Round} from './far-end'
import {lorries} from './lorries'
import {garden,lot} from './real/garden'
import {pavilion,peaks} from './real/pavilion'
import {container,cooler,genset,loos,office} from './real/plant'
import {backstage,cable,crane,crewCorner,edge,gear,mike,press,remote,speaker,steward,tap,tv,type Put} from './real/ringside'
import {heapsOf} from './real/pots'
import {screen} from './real/screen'
import {sanded} from './real/soil'
import type {Stage} from './real/stage'
import {standards} from './real/standards'
import {tour} from './real/tour'
import {level,sheet,works,type Works} from './real/works'
import {paint} from './surfaces'
import {aloft} from './real/aloft'

const {PI,sin,cos,round,floor,min:min_}=Math
// The kiosk in the ring: eight posts, a panel under the eave and one below the counter, a low roof of narrow boards with a batten on each
// of its hips and a small roof over the first. In one piece, as Performance had it, the roof was a sheet of pink card from the saddle. All of it is the same cedar, oiled red, and bleached where the sun lies on it.
function kiosk(k:Works,x:number,z:number){
 const {b,low}=k,T=paint('timber',0x85573f),L=paint('timber',0xa87456),R=[0xb18a78,0xa67d6c,0xbb9584].map(c=>paint('timber',c)),at=(i:number,r:number,y:number):P3=>[x+r*sin((i+.5)*PI/4),y,z+r*cos((i+.5)*PI/4)]
 const between=(i:number,t:number,r:number,y:number):P3=>{const a=at(i,r,y),c=at(i+1,r,y);return [a[0]+(c[0]-a[0])*t,y,a[2]+(c[2]-a[2])*t]}
 // Boards up a slope from (r0,y0) to (r1,y1), each lapped a finger's breadth over the one below, no two of one colour, and one in three with a joint.
 const slope=(i:number,n:number,r0:number,y0:number,r1:number,y1:number,q:number)=>{for(let j=0;j<n;j++){const a=j/n,c=(j+1)/n,lap=low?0:.009,ra=r0+(r1-r0)*a+lap*.6,ya=y0+(y1-y0)*a+lap,rc=r0+(r1-r0)*c,yc=y0+(y1-y0)*c,cut=!low&&lot(i,j,q)<.34?.25+.5*lot(i,j,q+1):1
  for(const [t0,t1] of cut<1?[[0,cut-.002],[cut+.002,1]]:[[0,1]]){const w=.86+.26*lot(i*31+j,q+2,t0*9);washed(b,[w*1.02,w,w*(.95+.08*lot(i,j,q+3))],()=>{b.leaf(R[floor(3*lot(i*31+j,q+4,t0*7))],between(i,t0,ra,ya),between(i,t1,ra,ya),between(i,t1,rc,yc),between(i,t0,rc,yc));if(!low)b.leaf(T,between(i,t0,ra,ya-.012),between(i,t1,ra,ya-.012),between(i,t1,ra,ya),between(i,t0,ra,ya))})}}}
 for(let i=0;i<8;i++){
  b.bar(L,at(i,1.75,0),at(i,1.75,2.3),.13,.13,false)
  // Under the eave a panel as high as a forearm, with a frame of its own.
  b.leaf(L,at(i,1.72,1.90),at(i+1,1.72,1.90),at(i+1,1.72,2.28),at(i,1.72,2.28));for(const y of [1.90,2.25])b.bar(T,at(i,1.75,y),at(i+1,1.75,y),.07,.06,false)
  b.bar(L,at(i,1.80,1.0),at(i+1,1.80,1.0),.28,.045,false);b.bar(T,at(i,1.76,.955),at(i+1,1.76,.955),.05,.06,false);b.bar(T,at(i,1.76,.09),at(i+1,1.76,.09),.05,.12,false)
  for(let j=0,n=low?3:5;j<n;j++){const a=j/n+.003,c=(j+1)/n-.003,w=.86+.22*lot(i,j,71);washed(b,[w,w,w],()=>b.leaf(L,between(i,a,1.73,.10),between(i,c,1.73,.10),between(i,c,1.73,.96),between(i,a,1.73,.96)))}
  slope(i,low?9:13,2.22,2.26,.50,2.86,21);b.leaf(T,at(i,2.21,2.20),at(i+1,2.21,2.20),at(i+1,2.23,2.262),at(i,2.23,2.262));b.leaf(T,at(i+1,2.20,2.21),at(i,2.20,2.21),at(i,.5,2.84),at(i+1,.5,2.84))
  slope(i,low?3:4,.66,2.97,.03,3.20,41);b.leaf(T,at(i,.46,2.80),at(i+1,.46,2.80),at(i+1,.46,2.97),at(i,.46,2.97));b.tri(T,at(i+1,.66,2.955),at(i,.66,2.955),[x,3.17,z])
  b.bar(L,at(i,2.24,2.275),at(i,.50,2.882),.075,.028,false);if(!low){b.bar(L,at(i,.67,2.985),at(i,.04,3.215),.055,.022,false)}
 }
 b.turn(L,x,z,[[.07,3.19],[.055,3.27],[0,3.29]],8);b.turn(paint('timber',0x7a5540),x,z,[[1.72,.12],[0,.12]],8);k.person(x+.4,.12,z-.5,false,.6);k.person(x-.6,.12,z+.3,false,3.4)
}
// Hotels that polanco.ts builds itself, and houses that no picture shows.
const built=[[232,-281],[186,-270],[369,-305],[277,-276],[279,-18]] as const
// Trees that one knows from the photographs: jacarandas in flower behind the red roofs, eucalyptus over twenty metres high round the
// corner of the flags. The last of them stands alone with a crown like an umbrella; from there on trees step down behind the
// tent, and over its middle there is nothing but sky.
const known:readonly (readonly [string,number,number,number,number,number?])[]=[['blossom0!',-64,-15,12.5,9],['blossom1!',-70.5,-25,14,10],['blossom0!',-66,27,11.5,9],['blossom1!',-75,58,13,9.5],['blossom0!',-70,-64,10.5,8],['blossom1!',34,-104,11,8],
 ['gum2',-60.5,-84,25,12],['gum3',-67,-79,22.5,13],['gum2',-71.5,-91,27,13],['gum3',-33.6,-104,22,23,.8],['gum2',-23.6,-107,18.8,15.5,.85],['oak1+',-17,-110,14.6,10,.8],['oak0+',-9.5,-112,11.4,9,.9],['gum2',-79,-46,24,12],['gum3',-74,-36,21,12],['gum2',-81,-9,25,13],['spruce1!',-76,7,14.6,11,.62],['oak1+',-73,21,10.4,9],['gum2',-84,39,26,13],['gum3',-76,47,20,12],['gum2',-74,74,22,12],['gum3',-80,90,23,13],['gum2',44,-101,13.4,8],['gum3',57,-97,14,9],['oak0+',66.5,-93,14.8,11,.8],
 // And over the tents on the east a pair of spruces and one dark cedar, before the concert hall, and at their south end a broad old tree.
 ['spruce0!',80,-48.3,17.6,17,.64],['spruce1!',81,-52,15.4,16,.70],['spruce1!',80,-25.6,16.4,19,.5],['oak1+',81,-11,13.1,9],['oak0+',82,-3,13.3,10],['oak1+',83,4,12.3,9],['oak0+',88,55,13.6,8],['oak1+',86,83,21.6,19,.62],['oak0+',95,-89,18.9,13,1.75],['oak1+',96,-79,18.5,13,1.6],['oak0+',95,-68,16.6,12,1.85]]
export const mexico:Setting={fair:null,land:{worn:.7,plants:known.map(([name,x,z,h,w,own],i)=>({kind:'olive' as const,name,x,z,h:h*(.96+.1*lot(i,81)),w:w*.5,yaw:6.28*lot(i,82),tint:own??.72+.42*lot(i,83)})),city,town:b=>built.some(([x,z])=>Math.hypot(b.p[0]-x,b.p[1]-z)<34)||b.h>55?undefined:b,/* Before the leaning tower the wood stands lower, so that one sees it from the field down to its lower third (web/skyline/polanco.ts). */crown:(x,z)=>x<-60&&x>-420?10+Math.max(0,Math.abs(z-(20-x)*.1475)-15)*.75+1.8*Math.sin(x*.37+z*.21):1e4,keep:(x,z,h)=>h>0||!(x>-69&&x<104&&z>-82&&z<186),earth:0x9a8a66},whole:function*(s:Stage){
 const {low,floor:f}=s,{k,end}=works(s,22,[4096,2048]),{b}=k,g=garden(s,22),sail=sailcloth(low),t=tour(s,k,22,'CIUDAD DE MÉXICO','CAMPO MARTE',g),{plain,dine}=t,navy_='#1c2848'
 // The firms of the week in their own colours: navy, red, black, white, turquoise.
 const firm=(i:number,worn=0)=>{const [n,paper,ink]=([[0,navy_,'#f2f3f1'],[2,'#b02330','#f8f4ee'],[1,'#17181b','#f1efe9'],[0,navy_,'#f2f3f1'],[4,'#f1f1ed','#9c2338'],[3,'#1f5b47','#f3eedd']] as [number,string,string][])[((i%6)+6)%6];return plain(n,paper,ink,768,128,worn)},at=(x:number,z:number)=>where(f,x,z)
 // ---- the ground round the ring: grass that a thousand shoes walked thin, and gravel behind the galleries ----
 sheet(s,sanded({colour:0x8f8a60,ridden:.35,damp:.3,big:1.6}),[[-61,-54],[-42.2,-54],[-42.2,97],[-61,97]],.012,'Trodden grass');sheet(s,sanded({colour:0xa79c84,ridden:.4,damp:.35,big:1.8}),[[60.4,-60],[76,-60],[76,92],[60.4,92]],.01,'Gravel');sheet(s,sanded({colour:0xa79c84,ridden:.4,damp:.35,big:1.8}),[[-34,75.6],[30.4,75.6],[33,72.6],[42,68.8],[60.4,68],[60.4,95],[-34,95]],.011,'Gravel behind the gate')
 level(k,paint('timber',0x6d6459),[[-24,-57.9],[34.6,-57.9],[34.6,-57.3],[-24,-57.3]],.03);yield
 // ---- the rail: boards that lean back, and on the west a second row before the feet of the people ----
 const G0=at(39.1,60),G1=at(28.4,60),NW=at(-41,-57),NE=at(41,-57),SE=at(41,60);boards(k,f,{from:.3,to:NW-.2,h:.96,wide:4.4,out:.10,lean:.30,back:0x2a2d33,paper:0x1c2848,face:i=>firm(i%9===4?2:i%9===7?4:i%4===1?5:i%3===2?1:0,1+i%3)})
 boards(k,f,{from:NW+.3,to:NE-.3,h:.98,wide:4.1,out:.08,back:0x2a2d33,paper:0x1c2848,face:i=>firm([0,4,0,2,1,0,5][i%7],1+i%3)});boards(k,f,{from:NE+.3,to:SE-1.8,h:.98,wide:4.6,out:.08,back:0x2a2d33,paper:0x1c2848,face:i=>firm([2,2,0,1,0,4,0,1][i%8],1+i%3)})
 boards(k,f,{from:SE+.1,to:G0,h:.98,wide:1.9,out:.08,back:0x2a2d33,face:()=>firm(0,2)});boards(k,f,{from:G1,to:G1+69.1,h:.98,wide:4.3,out:.08,back:0x2a2d33,paper:0x1c2848,face:i=>firm([1,0,4,0,2,0][i%6],1+i%3)});yield
 // ---- the three galleries ----
 const north_=gallery(k,{x:5.5,z:-58,yaw:0,cloth:'gnggggggng',eave:5.0,ridge:8.2,crest:4.6,deep:14.5,back:4.6,tiers:4},dine,sail);yield
 const east=gallery(k,{x:45,z:-1.4,yaw:-PI/2,cloth:'gnngggggngggggnng',eave:6.0,ridge:9.5,crest:4.2,deep:15,back:4.6,shade:[3,4.4],tiers:5},dine,sail);yield
 const south_=gallery(k,{x:2,z:60.9,yaw:PI,cloth:'gngggggng',eave:5.0,ridge:8.2,crest:4.6,deep:14.2,back:4.6,tiers:4},dine,sail);yield
 // The back of each: cloth in folds, a bar on both sides of the middle, televisions for those who sit behind a post, plants in the corners.
 for(const [q,bars] of [[north_,[[-20,-12.5],[7,15.5]]],[east,[[-38,-29],[-9.5,.5],[24,33]]],[south_,[[-17.5,-9.5],[9,17]]]] as const){const {back:B,L}=q,I=t.inside,free=(u:number,w:number)=>!bars.some(([a,c])=>u+w>a-.6&&u-w<c+.6)
  for(let u=-L+.2;u<L-1;u+=8.7)I.drape(B,u,min_(L-.2,u+8.7),2.0,.04,round(u)%3?0x20242d:0x2c3340,free(u+4.3,3)&&lot(u,3)<.7?1:0);for(const [a,c] of bars)I.bar(B,a,c,.22,{staff:2,guests:4});for(let u=-L+3,i=0;u<L-2;u+=6.4,i++){if(i%2&&free(u,1))I.tv(B,u,1.72,.7,1.35);else if(free(u,.8)){const e=B.at(u,0,.7);I.leafy(e[0],e[1],e[2],.8+.3*lot(i,72))}}}yield
 // ---- the corner: the box, the names on it, the board with the results, snake plants in long pots ----
 const show=(q:Face,u0:number,u1:number,v0:number,v1:number,pic:number[],o=.02)=>k.print.quad(q.at(u0,v0,o),q.at(u1,v0,o),q.at(u1,v1,o),q.at(u0,v1,o),pic as never)
 // A sign is a tray of sheet metal that stands a hand before the wall, with a folded edge and two or three lamps on arms that look back at it.
 const tray=(q:Face,u0:number,u1:number,v0:number,v1:number,pic:number[],{deep=.09,lamps=0,edge=0x20242e}={})=>{q.box(paint('steel',edge),u0-.03,u1+.03,v0-.03,v1+.03,0,deep,'k');show(q,u0,u1,v0,v1,pic,deep+.004);if(!low)for(let i=0;i<lamps;i++){const u=u0+(u1-u0)*(i+.5)/lamps,D=paint('steel',0x17191d);b.pipe(D,[q.at(u,v1+.02,deep*.5),q.at(u,v1+.22,deep+.12),q.at(u,v1+.24,deep+.36),q.at(u,v1+.16,deep+.44)],.014,5);q.box(D,u-.13,u+.13,v1+.08,v1+.17,deep+.38,deep+.52,'')}}
 const results=k.print.face('mexico-results',384,256,(c,w,h)=>{c.fillStyle='#2b62ad';c.fillRect(0,0,w,h);c.fillStyle='#1b3f7c';c.fillRect(0,0,w,34);c.fillStyle='#f4f6f8';c.font='700 19px "Barlow Condensed",sans-serif';c.textBaseline='middle';c.fillText('GRAN PREMIO  1.60 M',14,18);c.font='600 17px "Barlow Condensed",sans-serif'
  const who=['H. Barrientos','L. Vandeputte','M. Achterberg','S. Lindqvist','J. Carranza','P. Delacourt','T. O’Farrell','R. Uribe'];for(let i=0;i<8;i++){const y=50+i*25;c.fillStyle=i%2?'#2f6cbc':'#265aa1';c.fillRect(0,y-12,w,24);c.fillStyle='#f4f6f8';c.fillText(String(i+1),14,y);c.fillText(who[i],44,y);c.textAlign='right';c.fillText(['0/0','0/0','0/4','0/4','4','4','8','12'][i],w-88,y);c.fillText(['36.41','37.08','35.92','38.60','74.15','75.33','73.80','79.02'][i],w-14,y);c.textAlign='left'}})
 const box=gate(k,{x:35.5,z:66.8,turn:.45,u0:-11.4,u1:6.1,deep:6,lane:1.95},{board:(u0,u1,H,half,q)=>{tray(q,-2.6,2.6,H-1.02,H-.15,plain(0,navy_,'#f4f5f3'),{lamps:3});tray(q,-half-6.6,-half-1.4,1.35,3.8,results,{deep:.16,edge:0x111317});tray(q,u0+.4,u0+3.4,3.98,4.48,plain(1,navy_,'#f4f5f3'),{lamps:2});tray(q,half+.5,u1-.2,2.7,3.25,plain(3,navy_,'#f4f5f3'),{lamps:2})}})
 for(const [u0,u1] of [[-5.4,-2.5],[2.5,4.9]] as const){box.box(paint('timber',0x5d4330),u0,u1,0,.62,.35,1.0,'b');const a=box.at(u0+.1,0,.68),c=box.at(u1-.1,0,.68);g.row([a[0],a[2]],[c[0],c[2]],{leaf:'strap',h:1.35,wide:.35,thick:7,y:.55,cards:5,tint:0xb7c58e})}
 // From the box a lane of hurdles goes to the schooling rings.
 for(const x of [33.2,37.9])hoarding(k,[[x+(x>35?1.2:-.9),76],[x+(x>35?1.2:-.9),96.5]],{h:1.3,wide:3.4,pic:i=>i%3===1?plain(x>35?1:3,navy_,'#f4f5f3'):undefined,cloth:()=>navy,out:x>35?-1:1})
 // ---- west: the red roofs, and between them the tower with the second screen ----
 const nations=['GRE','GBR','GER','DEN','NOR','POR','ITA','CAN','BRA','BEL','AUT','FIN','USA','SWE','SUI','ESP','POL','NED','MEX','IRL','FRA','AUS','NZL','UAE','JPN'];redRoof(k,{x:-48.2,z0:-53,z1:-11,flags:nations,seed:3});yield;redRoof(k,{x:-48.2,z0:.8,z1:43,flags:nations,seed:16,full:.94});yield;redRoof(k,{x:-48.2,z0:53,z1:96,flags:nations,seed:9,full:.7});yield
 const N=new Face(b,-49,0,-5.2,PI/2),W=paint('fibre',navy);N.box(W,-3.88,3.88,0,4.6,-4.98,-.024,'b');N.box(paint('timber',0x6b4a35),-4,4,4.6,4.74,-5.1,.1,'');tray(N,-3.2,3.2,3.35,4.35,firm(0),{lamps:3})
 // Its walls are boards on a scaffold. Round the top goes a pane as high as the hip in a frame of brown steel, and a stair climbs up behind.
 {const brown=paint('steel',0x5b4537);boarded(N,'fibre',navy,-3.9,3.9,0,4.6,{low,even:.16,foot:0x0c1120});for(const e of [-1,1]){const S=N.turned(e*3.9,0,-2.5,e*PI/2);boarded(S,'fibre',navy,-2.5,2.5,0,4.6,{low,even:.16,foot:0x0c1120});S.box(paint('steel',0x2b3348),.9,1.0,2.3,4.6,0,.06,'');for(const o of [-2.45,2.45])S.box(paint('steel',0x2b3348),o-.05,o+.05,0,4.6,-.02,.03,'b')}
  const rail:[Face,number][]=[[N.turned(0,0,.02,0),3.92],[N.turned(3.92,0,-2.5,PI/2),2.5],[N.turned(-3.92,0,-2.5,-PI/2),2.5]];for(const [F,l] of rail){const n=round(2*l/1.55);F.box(brown,-l,l,5.78,5.84,-.04,.03,'');for(let i=0;i<=n;i++)F.box(brown,-l+2*l*i/n-.025,-l+2*l*i/n+.025,4.74,5.8,-.035,.015,'b');for(let i=0;i<n;i++)clear(k.glass,...(F.at(-l+2*l*(i+.5)/n,5.25,-.01) as [number,number,number]),2*l/n-.08,.92,F.yaw)}
  steps(k,N.turned(1.2,0,-5,PI),0,1.3,4.7,0,0x55504a,0x2b3348)}
 for(const u of [-1.9,1.9])t.parasol(...([N.at(u,0,-2.2)[0],N.at(u,0,-2.2)[2],{y:4.74}] as [number,number,{y:number}]));for(let i=0;i<(low?4:11);i++){const q=N.at(-3.4+6.8*lot(i,1),0,-.5-3.6*lot(i,2)**2);k.person(q[0],4.74,q[2],false,PI/2+(lot(i,3)-.5))}
 // Before the roofs they stand on the grass, six deep: close at the board, thinner towards the wall, and in knots, not in rows.
 for(let i=0,n=low?380:1250;i<n;i++){const z=-52+107*lot(i,21),v=lot(i,22)**1.35,x=-42.35-4.9*v;if(sin(z*.23+2)*.5+sin(z*.071)*.5<-.62&&v>.35)continue;k.person(x,.01,z+.3*lot(i,23),false,PI/2+(lot(i,24)-.5)*1.1)}
 for(let z=-50,i=0;z<54;z+=3.5+lot(i,31),i++){b.slab(paint('timber',i%4===2?0xd8d5cb:0xc9512b),-41.95,.42,z,.10,.84,.62,'b')}
 // A few have come with an umbrella against the sun.
 for(const [z,x,c] of [[-41,-44.1,0xf0efe9],[-27.4,-43.4,0x23407c],[-12,-45,0xf0efe9],[11.5,-44.3,0xb8323a],[29,-43.7,0xf0efe9],[38,-45.2,0x2a2c30]] as const){b.pipe(paint('steel',0x3a3c3f),[[x,1.2,z],[x+.05,2.18,z]],.012,4);b.turn(paint('canvas',c),x+.05,z,[[.58,2.02],[.42,2.16],[.2,2.25],[0,2.28]],low?6:9)};yield
 // ---- south west: a deck with white umbrellas, and the large screen on its truss ----
 const S=new Face(b,-35.4,0,67.4,PI);deck(k,S,{u0:-6.4,u1:6.4,o0:-4.6,o1:4.4,h:1.25,wall:navy,floor:0x7a6a55});steps(k,new Face(b,-41.9,0,67,-PI/2),0,1.6,1.25,0);for(const [x,z] of [[-39,65.6],[-35,65.2],[-31.2,65.8],[-37,69.6],[-32.8,69.9]] as const){t.parasol(x,z,{y:1.25});dine(x,z,1.25,5,.85)}for(let i=0;i<(low?5:16);i++)k.person(-41+11.4*lot(i,41),1.25,63.4+.35*lot(i,42),false,PI+(lot(i,43)-.5))
 const north=screen(k,{x:42.4,z:-60.6,yaw:-.36,w:6.8,h:3.3,y:4.55,side:.3,over:.35,under:2.5,cloth:navy,foot:0xb52a35,sill:k.print.face('mexico-sill',680,250,(c,w,h)=>{c.fillStyle='#b52a35';c.fillRect(0,0,w,h);c.fillStyle='#f3f1ec';c.textAlign='center';c.textBaseline='middle';c.font='700 74px "Archivo Variable",Archivo,sans-serif';c.fillText('CAMPO MARTE',w/2,h*.29,w*.86);c.fillRect(w*.07,h*.475,w*.86,3);c.font='600 27px "Barlow Condensed",sans-serif';c.letterSpacing='4px';c.fillText('CIUDAD DE MÉXICO      GRAN PREMIO CSI5*',w/2,h*.555,w*.86)})}),south=screen(k,{x:-34,z:73.4,yaw:PI-.35,w:8.6,h:4.8,y:7.9,side:.25,over:.3,under:.9,cloth:navy}),middle=screen(k,{x:-48.7,z:-5.2,yaw:PI/2,w:3.6,h:1.7,y:2.25})
 // ---- north west: the house of the firm that pays for all this, a camera on a crane before it, and eight flags of Mexico close together behind ----
 const corner=house(k,g,-39.6,-62.6,.34,{head:plain(0,'#2450a4','#f4f6f8',512,256),wall:i=>plain(i%2?0:3,'#2450a4','#f4f6f8',512,384),side:plain(1,'#77736f','#d8b25a')})
 tower(k,{x:-37.6,z:-66,yaw:.3,w:2.4,d:2.4,decks:[2.7,5.2],skirt:navy,crew:[[.3,.4,0],[-.5,.2,.4]]});for(const [x,z,a] of [[-54,-66,.3],[-60,-61,.9],[-50.6,-72,.1]] as const)peaks(k,{x,z,yaw:a,long:5,wide:5,eave:2.4,rise:1.9,n:1,steep:1.3})
 const flags=standards(k,[...['MEX','USA','GBR','SWE','IRL','NED'].map((team,i)=>({x:62+.3*lot(i,53),z:-40+i*17,h:8.4,team,wide:2,pole:0xd6d9d9}))],.55),mexican=standards(k,Array.from({length:8},(_,i)=>({x:-46.6-1.14*i+.3*lot(i,51),z:-69-1.9*lot(i,52),h:12.9+.7*lot(i,54),team:'MEX',wide:4.7+.5*lot(i,56),pole:0xe4e6e6})),/* They hang down their poles on nearly every photograph: the trees behind keep the wind off. */.16);yield
 // ---- in the ring: the kiosk; its flowers and those that are set down where the course of the day leaves room are in real/pots.ts ----
 kiosk(k,2,-1.5);const spots=heapsOf(s.c);figures(s,k,spots)
 // ---- behind the south gallery two schooling rings of sand with their fences, and the white halls of the stables ----
 const work:Round[]=[[45,124,12.9,24,0,4.7,.3],[13,124,12.9,24,0,3.2,1.1],[45,124,12.9,24,0,4.7,2.0],[50.2,135.4,3.6,6.4,0,-1.6,4.6],[13,124,12.9,24,0,3.2,2.7],[18.0,109.2,3.6,4.0,0,1.6,.4]]
 for(const [x0,x1,seed] of [[30,60,1],[-2,28,2]] as const){sheet(s,sanded({colour:0xbba988,ridden:.9,damp:.4}),[[x0,97],[x1,97],[x1,150],[x0,150]],.02,'Schooling ring');for(const [a,c] of [[[x0,97],[x0,150]],[[x1,97],[x1,150]],[[x0,150],[x1,150]]] as const)paddock(k,a,c,{h:1.25,rails:2,colour:0xe9e8e2,wide:.12,every:3});t.practice([[x0+9,112,.2,1.2],[x0+20,121,1.5,.9],[x0+11,134,-.3,1.35]]);for(let i=0;i<5;i++){const x=x0+5+20*lot(i,seed,5),z=103+40*lot(i,seed,6);if(!onTrack(work,x,z))k.person(x,.02,z,false,6.28*lot(i,seed,7))}}
 pavilion(k,{x:82,z:139,yaw:PI/2,long:82,wide:34,eave:4.2,rise:6.4,shape:'arch',sides:['white','window','white','window'],doors:3,roof:0xe0e0da});for(const z of [-36,-12])pavilion(k,{x:90,z,yaw:0,long:26,wide:22,eave:4.4,rise:5.4,shape:'arch',sides:['white','white','white','white'],welds:true,roof:0xe0e0da})
 for(let i=0;i<4;i++)pavilion(k,{x:-14+i*13,z:-92,yaw:PI/2,long:26,wide:10,eave:2.8,rise:2.2,sides:['white','open','white','open']})
 // Six are at work in the two rings.
 herd(s.root,riders(work,low))
 // Those who came with one or two horses have parked where the sand is left over beside the lane, ramps down towards it, two more along the first hall.
 lorries(s.root,s.site,low,[{make:'coach',x:52.6,z:91.4,yaw:.05,paint:0xe6e3da,band:0x7a2f2b,open:true},{make:'continental',x:53.8,z:84.6,yaw:-.06,paint:0x51606a,band:0xc9ccc8,open:true},{make:'van',x:18.6,z:90.8,yaw:PI+.09,paint:0xe9e7e0,band:0x2c4a6b,open:true},{make:'coach',x:64.6,z:108.5,yaw:PI/2+.03,paint:0x24324f,band:0xb59a5c},{make:'trailer',x:64.2,z:122.5,yaw:-PI/2-.05,paint:0xe2e0d6,band:0x6e5a3c}],false);
 for(const [x,z,a] of [[45.6,94.1,2.2],[46.4,88.0,.4],[25.8,92.4,-2.2],[26.6,93.3,-1.1]] as const)k.person(x,.02,z,false,a);
 // What stands behind the galleries where nobody was to look: cool boxes, generators, a water cart, crates.
 cooler(k,{x:64,z:-44,yaw:-PI/2});container(k,{x:64.4,z:-30,yaw:PI/2,colour:0x9c3b2e,long:12.19});genset(k,{x:63.8,z:-8,yaw:-PI/2+.03,colour:0xe3b534,long:4.4,high:2.2});container(k,{x:64.2,z:8,yaw:-PI/2-.02,colour:0x44617c});office(k,{x:63.9,z:31,yaw:-PI/2});genset(k,{x:65,z:44,yaw:-PI/2,colour:0x5b6b53,long:4,high:2});loos(k,{x:64.6,z:21.4,yaw:-PI/2,n:5,colour:0x2c6a4a})
 for(const [x,z,colour] of [[-20,79,0xe6e7e3],[8,79,0x44617c]] as const)container(k,{x,z,yaw:PI+.02,colour});genset(k,{x:-8,z:79.4,yaw:PI,colour:0xe3b534,long:4.2,high:2.1})
 // The monument in the park north of the field: a blade of white concrete that leans out of its plinth, and a lower wedge before it.
 {const C=paint('concrete',0xdedcd4),wedge=(p:readonly (readonly [number,number])[],z0:number,z1:number)=>{for(let i=0;i<p.length;i++){const [x0,y0]=p[i],[x1,y1]=p[(i+1)%p.length];b.leaf(C,[x0,y0,z0],[x1,y1,z0],[x1,y1,z1],[x0,y0,z1])}for(const [z,e] of [[z0,1],[z1,-1]] as const)for(let i=1;i<p.length-1;i++){const q=(j:number):P3=>[p[j][0],p[j][1],z];if(e>0){b.tri(C,q(0),q(i),q(i+1))}else b.tri(C,q(0),q(i+1),q(i))}};b.slab(C,13.5,3,-122.5,47,6,21,'b');wedge([[20,6],[33,6],[40,19.5],[34.5,16]],-126,-121);wedge([[14,6],[31,6],[28.8,10.6],[16.5,13.6]],-119,-114)}
 for(let i=0;i<(low?10:34);i++)k.person(-35+66*lot(i,91),.01,76.4+7*lot(i,92),false,6.28*lot(i,93));for(const [x,z,a] of [[30.2,58.4,2.6],[29.1,58.9,2.9],[40.3,55.9,-1.8],[-39.9,-54.2,.8],[-39.2,-55.3,1.1],[25,-56.2,.1]] as const)k.person(x,.01,z,false,a)
 // ---- who works here: the crane with the camera at the corner of the house, a camera by the last fence, the crew before the red roofs, photographers at the tunnel ----
 const G:Put[]=[],e=edge(f),by=(x:number,z:number,d:number,turn=0)=>e.at(at(x,z),d,turn);crane(k,G,...by(-38.6,-57,1.6,.5),3,{long:8.6,lift:.42,y:0});tv(k,G,...by(41,-49,-1.4,.3),5,{kind:'camera',shade:true});tv(k,G,...by(-41,52,-1.6,-.3),2,{kind:'camera',alone:true});crewCorner(k,G,...by(-41,10,-1.5,.2),8,{people:4,poles:[0xf4f4f1,0x1c2f7a],barrow:true});crewCorner(k,G,...by(41,-53.6,-1.6,-.4),4,{people:2,barrow:false});press(k,G,...by(26.4,60,-1.0,.2),4,9);press(k,G,...by(-36,-57,-.9,-.1),3,2);steward(k,G,...by(27.6,60,1.4,.2),6,{shade:0xf1f1ec})
 for(const [x,z] of [[-41,30],[-41,-22],[41,4],[41,38],[10,-57],[-12,60]] as const)mike(k,...by(x,z,-.5));for(const [x,z] of [[41,20],[-41,-40],[-4,60]] as const)remote(k,...by(x,z,.14),1.0,x);for(const [x,z,yaw] of [[27.2,63.2,2.6],[42.6,59.4,-2.2]] as const)speaker(k,G,x,z,yaw)
 backstage(k,G,44,64.6,.5,5);cable(k,[[-39.6,-60.2],[-41.9,-54],[-42.1,-40]],{seed:4});tap(G,-40.2,20,.4);gear(s,G);const inside=(x:number,z:number,d:number,r:number,h:number)=>{const [a,c]=by(x,z,d);return {x:a,z:c,r,h}}
 end('Campo Marte');sail.into(s.root);g.end();t.end()
 const air=aloft(s,'mexico')
 return {screens:[north,south,middle],step:q=>{flags(q[0]);mexican(q[0]);air(q[0])},things:[inside(41,-49,-1.4,1,2),inside(-41,52,-1.6,.9,1.8),inside(-41,10,-1.6,2.8,1.6),inside(41,-53.6,-1.7,2.4,1.6),inside(26.4,60,-1,1.8,1.7),inside(-36,-57,-.9,1.4,1.7),{x:2,z:-1.5,r:3.3,h:3.3},...spots.filter(h=>!h.stays).map(({x,z,what})=>({x,z,r:what?2.1:1.7,h:what==='balloon'?5:what?3.2:2}))]}
}}
