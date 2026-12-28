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
import {gallery,gate,redRoof,navy} from './mexico-stands'
import {bleacher,deck,steps,tower} from './real/bleacher'
import {boards,hoarding,paddock,where} from './real/boards'
import {garden,lot} from './real/garden'
import {pavilion,peaks} from './real/pavilion'
import {roomFor} from './real/room'
import {screen} from './real/screen'
import {sanded} from './real/soil'
import type {Stage} from './real/stage'
import {standards} from './real/standards'
import {tour} from './real/tour'
import {level,sheet,works,type Works} from './real/works'
import {cypresses} from './ring-props'
import {paint} from './surfaces'

const {PI,sin,cos,round,max}=Math
type Garden=ReturnType<typeof garden>
// The kiosk in the ring: eight posts, a counter of boards, a low roof of planks and a cap on it, all of the same oiled pine.
function kiosk(k:Works,g:Garden,x:number,z:number){
 const {b,low}=k,T=paint('timber',0x7d5836),R=[0xb98a52,0xae7e47,0xc4965e].map(c=>paint('timber',c)),at=(i:number,r:number,y:number):P3=>[x+r*sin((i+.5)*PI/4),y,z+r*cos((i+.5)*PI/4)]
 for(let i=0;i<8;i++){b.bar(T,at(i,1.75,0),at(i,1.75,2.3),.12,.12,false);b.bar(T,at(i,1.75,2.24),at(i+1,1.75,2.24),.10,.20,false);b.bar(T,at(i,1.8,1.0),at(i+1,1.8,1.0),.30,.05,false);b.leaf(paint('timber',0x94683f),at(i,1.72,.05),at(i+1,1.72,.05),at(i+1,1.72,.98),at(i,1.72,.98))
  // Boards up the slope, each lapped over the one below it.
  const n=low?1:5,f=(t:number,r:number,y:number):P3=>{const a=at(i,r,y),c=at(i+1,r,y);return [a[0]+(c[0]-a[0])*t,y,a[2]+(c[2]-a[2])*t]};for(let j=0;j<n;j++){const r0=2.2-1.75*j/n,y0=2.26+.62*j/n,r1=2.2-1.75*(j+1)/n+(low?0:.03),y1=2.26+.62*(j+1)/n+(low?0:.025);b.leaf(R[(i*2+j)%3],f(0,r0,y0),f(1,r0,y0),f(1,r1,y1),f(0,r1,y1))}
  b.leaf(T,at(i,.40,2.84),at(i+1,.40,2.84),at(i+1,.40,2.99),at(i,.40,2.99));b.tri(R[i%3],at(i,.62,2.97),at(i+1,.62,2.97),[x,3.22,z]);b.tri(T,at(i+1,.62,2.96),at(i,.62,2.96),[x,3.18,z])}
 b.turn(paint('timber',0x86592f),x,z,[[0,.12],[1.72,.12]],8);k.person(x+.4,.12,z-.5,false,.6);k.person(x-.6,.12,z+.3,false,3.4)
 bed(g,x,z,2.35,3.0,[0xf2b21c,0xf0c93a,0xe07a2a],.72)
}
// Ferns in a ring with whatever flowers between them, and in the middle something taller.
function bed(g:Garden,x:number,z:number,r0:number,r1:number,dye:number[],h:number){
 const n=round(5+3*r1),p=(r:number,i:number)=>[x+r*cos(2*PI*i/n),z+r*sin(2*PI*i/n)] as const
 for(let i=0;i<n;i++){const e=lot(i,x,z);g.row(p(r1,i),p(r1,i+1),{leaf:'fern',h:h*.66,wide:.5,thick:2.6,cards:7});g.row(p((r0+r1)/2,i),p((r0+r1)/2,i+1),e<.62?{leaf:'fern',h:h*.8,wide:.5,thick:2.2,cards:6,flower:e<.3?'daisies':'geraniums',dye:[dye[i%dye.length],dye[(i+1)%dye.length]],every:1}:{leaf:'croton',h,wide:.4,thick:2.2})}
 if(r0<1)g.put(cypresses([0,0,h*2.1]),x,z,e_(x,z))
}
const e_=(x:number,z:number)=>lot(x,z)*6.28
// Hotels that polanco.ts builds itself, and houses that no picture shows.
const built=[[232,-281],[186,-270],[369,-305],[277,-276],[279,-18]] as const
export const mexico:Setting={fair:null,land:{city,town:b=>built.some(([x,z])=>Math.hypot(b.p[0]-x,b.p[1]-z)<34)||b.h>55?undefined:b,keep:(x,z,h)=>h>0||!(x>-69&&x<104&&z>-82&&z<186),earth:0x9a8a66},whole:function*(s:Stage){
 const {low,floor:f}=s,{k,end}=works(s,22,[4096,2048]),{b}=k,g=garden(s,22),t=tour(s,k,22,'CIUDAD DE MÉXICO','CAMPO MARTE'),{plain,dine}=t,navy_='#1c2848'
 // The firms of the week in their own colours: navy, red, black, white, turquoise.
 const firm=(i:number)=>[plain(0,navy_,'#f2f3f1'),plain(2,'#cf2433','#f8f4ee'),plain(1,'#17181b','#f1efe9'),plain(0,navy_,'#f2f3f1'),plain(4,'#f1f1ed','#9c2338'),plain(3,'#1f5b47','#f3eedd')][((i%6)+6)%6],at=(x:number,z:number)=>where(f,x,z)
 // ---- the ground round the ring: grass that a thousand shoes walked thin, and gravel behind the galleries ----
 sheet(s,sanded({colour:0x8f8a60,ridden:.35,damp:.3,big:1.6}),[[-61,-54],[-42.2,-54],[-42.2,97],[-61,97]],.012,'Trodden grass');sheet(s,sanded({colour:0xa79c84,ridden:.4,damp:.35,big:1.8}),[[60.4,-60],[76,-60],[76,92],[60.4,92]],.01,'Gravel');sheet(s,sanded({colour:0xa79c84,ridden:.4,damp:.35,big:1.8}),[[-34,75.6],[30.4,75.6],[33,72.6],[42,68.8],[60.4,68],[60.4,95],[-34,95]],.011,'Gravel behind the gate')
 level(k,paint('timber',0x6d6459),[[-24,-57.9],[34.6,-57.9],[34.6,-57.3],[-24,-57.3]],.03);yield
 // ---- the rail: boards that lean back, and on the west a second row before the feet of the people ----
 const G0=at(39.1,60),G1=at(28.4,60),NW=at(-41,-57),NE=at(41,-57),SE=at(41,60);boards(k,f,{from:.3,to:NW-.2,h:.96,wide:4.4,out:.10,lean:.30,back:0x2a2d33,paper:0x1c2848,face:i=>firm(i%9===4?2:i%9===7?4:i%4===1?5:i%3===2?1:0)})
 boards(k,f,{from:NW+.3,to:NE-.3,h:.98,wide:4.1,out:.08,back:0x2a2d33,paper:0x1c2848,face:i=>firm([0,4,0,2,1,0,5][i%7])});boards(k,f,{from:NE+.3,to:SE-1.8,h:.98,wide:4.6,out:.08,back:0x2a2d33,paper:0x1c2848,face:i=>firm([2,2,0,1,0,4,0,1][i%8])})
 boards(k,f,{from:SE+.1,to:G0,h:.98,wide:1.9,out:.08,back:0x2a2d33,face:()=>firm(0)});boards(k,f,{from:G1,to:G1+69.1,h:.98,wide:4.3,out:.08,back:0x2a2d33,paper:0x1c2848,face:i=>firm([1,0,4,0,2,0][i%6])});yield
 // ---- the three galleries ----
 gallery(k,{x:5.5,z:-58,yaw:0,cloth:'gnggggggng',eave:5.0,ridge:8.2,crest:4.6,deep:14.5,back:4.6,tiers:4},dine);yield
 gallery(k,{x:45,z:-1.4,yaw:-PI/2,cloth:'gnngggggngggggnng',eave:6.0,ridge:9.5,crest:4.2,deep:15,back:4.6,shade:[3,4.4],tiers:5},dine);yield
 gallery(k,{x:2,z:60.9,yaw:PI,cloth:'gngggggng',eave:5.0,ridge:8.2,crest:4.6,deep:14.2,back:4.6,tiers:4},dine);yield
 // ---- the corner: the box, the names on it, the board with the results, snake plants in long pots ----
 const show=(q:Face,u0:number,u1:number,v0:number,v1:number,pic:number[],o=.02)=>k.print.quad(q.at(u0,v0,o),q.at(u1,v0,o),q.at(u1,v1,o),q.at(u0,v1,o),pic as never)
 const results=k.print.face('mexico-results',384,256,(c,w,h)=>{c.fillStyle='#2b62ad';c.fillRect(0,0,w,h);c.fillStyle='#1b3f7c';c.fillRect(0,0,w,34);c.fillStyle='#f4f6f8';c.font='700 19px "Barlow Condensed",sans-serif';c.textBaseline='middle';c.fillText('GRAN PREMIO  1.60 M',14,18);c.font='600 17px "Barlow Condensed",sans-serif'
  const who=['H. Barrientos','L. Vandeputte','M. Achterberg','S. Lindqvist','J. Carranza','P. Delacourt','T. O’Farrell','R. Uribe'];for(let i=0;i<8;i++){const y=50+i*25;c.fillStyle=i%2?'#2f6cbc':'#265aa1';c.fillRect(0,y-12,w,24);c.fillStyle='#f4f6f8';c.fillText(String(i+1),14,y);c.fillText(who[i],44,y);c.textAlign='right';c.fillText(['0/0','0/0','0/4','0/4','4','4','8','12'][i],w-88,y);c.fillText(['36.41','37.08','35.92','38.60','74.15','75.33','73.80','79.02'][i],w-14,y);c.textAlign='left'}})
 const box=gate(k,{x:35.5,z:66.8,turn:.45,u0:-11.4,u1:6.1,deep:6,lane:1.95},{board:(u0,u1,H,half,q)=>{show(q,-2.6,2.6,H-.98,H-.11,plain(0,navy_,'#f4f5f3'));show(q,-half-6.6,-half-1.4,1.35,3.4+.4,results);show(q,u0+.4,u0+3.4,2.6,3.1,plain(1,navy_,'#f4f5f3'));show(q,half+.5,u1-.2,2.7,3.25,plain(3,navy_,'#f4f5f3'))}})
 for(const [u0,u1] of [[-5.4,-2.5],[2.5,4.9]] as const){box.box(paint('timber',0x5d4330),u0,u1,0,.62,.35,1.0,'b');const a=box.at(u0+.1,0,.68),c=box.at(u1-.1,0,.68);g.row([a[0],a[2]],[c[0],c[2]],{leaf:'strap',h:1.35,wide:.35,thick:7,y:.55,cards:5,tint:0xb7c58e})}
 // From the box a lane of hurdles goes to the schooling rings.
 for(const x of [33.2,37.9])hoarding(k,[[x+(x>35?1.2:-.9),76],[x+(x>35?1.2:-.9),96.5]],{h:1.3,wide:3.4,pic:()=>undefined,cloth:()=>navy,out:x>35?-1:1})
 // ---- west: the red roofs, and between them the tower with the second screen ----
 const nations=['GRE','GBR','GER','DEN','NOR','POR','ITA','CAN','BRA','BEL','AUT','FIN','USA','SWE','SUI','ESP','POL','NED','MEX','IRL','FRA','AUS','NZL','UAE','JPN'];redRoof(k,{x:-48.2,z0:-53,z1:-11,flags:nations,seed:3});yield;redRoof(k,{x:-48.2,z0:.8,z1:43,flags:nations,seed:16,full:.94});yield;redRoof(k,{x:-48.2,z0:53,z1:96,flags:nations,seed:9,full:.7});yield
 const N=new Face(b,-49,0,-5.2,PI/2),W=paint('timber',navy);N.box(W,-3.9,3.9,0,4.6,-5,0,'b');N.box(paint('timber',0x6b4a35),-4,4,4.6,4.74,-5.1,.1,'');show(N,-3.2,3.2,3.35,4.35,firm(0));for(const u of [-1.9,1.9])t.parasol(...([N.at(u,0,-2.2)[0],N.at(u,0,-2.2)[2],{y:4.74}] as [number,number,{y:number}]));for(let i=0;i<(low?4:11);i++){const q=N.at(-3.4+6.8*lot(i,1),0,-.5-3.6*lot(i,2)**2);k.person(q[0],4.74,q[2],false,PI/2+(lot(i,3)-.5))}
 // Before the roofs they stand on the grass, six deep: close at the board, thinner towards the wall, and in knots, not in rows.
 for(let i=0,n=low?380:1250;i<n;i++){const z=-52+107*lot(i,21),v=lot(i,22)**1.35,x=-42.35-4.9*v;if(sin(z*.23+2)*.5+sin(z*.071)*.5<-.62&&v>.35)continue;k.person(x,.01,z+.3*lot(i,23),false,PI/2+(lot(i,24)-.5)*1.1)}
 for(let z=-50,i=0;z<54;z+=3.5+lot(i,31),i++){b.slab(paint('timber',i%4===2?0xd8d5cb:0xc9512b),-41.95,.42,z,.10,.84,.62,'b')}
 // A few have come with an umbrella against the sun.
 for(const [z,x,c] of [[-41,-44.1,0xf0efe9],[-27.4,-43.4,0x23407c],[-12,-45,0xf0efe9],[11.5,-44.3,0xb8323a],[29,-43.7,0xf0efe9],[38,-45.2,0x2a2c30]] as const){b.pipe(paint('steel',0x3a3c3f),[[x,1.2,z],[x+.05,2.18,z]],.012,4);b.turn(paint('canvas',c),x+.05,z,[[.58,2.02],[.42,2.16],[.2,2.25],[0,2.28]],low?6:9)};yield
 // ---- south west: a deck with white umbrellas, and the large screen on its truss ----
 const S=new Face(b,-35.4,0,67.4,PI);deck(k,S,{u0:-6.4,u1:6.4,o0:-4.6,o1:4.4,h:1.25,wall:navy,floor:0x7a6a55});steps(k,new Face(b,-41.9,0,67,-PI/2),0,1.6,1.25,0);for(const [x,z] of [[-39,65.6],[-35,65.2],[-31.2,65.8],[-37,69.6],[-32.8,69.9]] as const){t.parasol(x,z,{y:1.25});dine(x,z,1.25,5,.85)}for(let i=0;i<(low?5:16);i++)k.person(-41+11.4*lot(i,41),1.25,63.4+.35*lot(i,42),false,PI+(lot(i,43)-.5))
 const north=screen(k,{x:42.4,z:-60.6,yaw:-.36,w:6.8,h:3.3,y:4.55,side:.3,over:.35,under:2.5,cloth:navy,foot:0xb52a35}),south=screen(k,{x:-34,z:73.4,yaw:PI-.35,w:8.6,h:4.8,y:7.9,side:.25,over:.3,under:.9,cloth:navy}),middle=screen(k,{x:-48.7,z:-5.2,yaw:PI/2,w:3.6,h:1.7,y:2.25})
 // ---- north west: a room of orange timber open to the ring, seats in steps in it, a black box beside it, the nations behind ----
 {const q=new Face(b,-42.6,0,-61.2,.36),O=paint('timber',0xc4632b),K=paint('timber',navy);deck(k,q,{u0:-6,u1:6,o0:-8,o1:0,h:.7,wall:navy,floor:0x7a5a3e});for(const u of [-6,-2,2,6])for(const o of [-7.8,-4,-.1])q.box(O,u-.11,u+.11,.7,4.1,o-.11,o+.11,'b');q.box(K,-6.3,6.3,3.95,4.7,-8.2,.12,'');for(const u of [-6.1,6.1])q.box(O,u-.1,u+.1,.7,4,-7.9,-4.2,'');show(q,-2.2,2.2,4.02,4.64,firm(0),.13);show(q,-5.8,-2.8,4.05,4.6,plain(1,navy_,'#e98a3a'),.13);show(q,2.8,5.8,4.05,4.6,plain(3,navy_,'#e98a3a'),.13)
  const c=q.at(0,0,-1.5);bleacher(k,{x:c[0],z:c[2],yaw:.36,ground:.7,long:11,rows:5,first:.3,up:.42,back:1.1,full:.9});k.shades.push((X,y,Z)=>Math.hypot(X-c[0],Z-c[2])<7.5&&y<4?.35:undefined);b.slab(paint('timber',0x2a2c30),-32.4,1.7,-62.4,4.2,3.4,3.4,'b');show(new Face(b,-32.4,0,-60.7,0),-1.7,1.7,1.9,3.0,firm(2))}
 tower(k,{x:-37.6,z:-66,yaw:.3,w:2.4,d:2.4,decks:[2.7,5.2],skirt:navy,crew:[[.3,.4,0],[-.5,.2,.4]]});for(const [x,z,a] of [[-54,-66,.3],[-60,-61,.9],[-50.6,-72,.1]] as const)peaks(k,{x,z,yaw:a,long:5,wide:5,eave:2.4,rise:1.9,n:1,steep:1.3})
 const flags=standards(k,[...['MEX','USA','MEX','QAT','MEX','FRA','BEL','MEX','GER'].map((team,i)=>({x:-49.8+i*1.72+.2*lot(i,51),z:-74.5+.5*lot(i,52),h:9.6,team,wide:2.6,pole:0xd6d9d9})),...['MEX','USA','GBR','SWE','IRL','NED'].map((team,i)=>({x:62+.3*lot(i,53),z:-40+i*17,h:8.4,team,wide:2,pole:0xd6d9d9}))],.55);yield
 // ---- in the ring: the kiosk, and beds that are set down where the course of the day leaves room for them ----
 kiosk(k,g,2,-1.5);const spots=roomFor(s.c,[[-24,30],[23,40],[-27,-6],[26,-14],[-16,-38],[10,-46],[29,14],[-31,48],[4,18],[-33,-28],[31,-42],[12,30]] as const,low?4:7,4.2);spots.forEach(([x,z],i)=>bed(g,x,z,.6,1.75+.4*lot(i,55),[[0xf2b21c,0xf6d543],[0xef6a24,0xd93a2a],[0xf2b21c,0x8c2f6b],[0xf0f0ea,0xe85f8b]][i%4],.8))
 // ---- behind the south gallery two schooling rings of sand with their fences, and the white halls of the stables ----
 for(const [x0,x1,seed] of [[30,60,1],[-2,28,2]] as const){sheet(s,sanded({colour:0xc9b48f,ridden:.9,damp:.4}),[[x0,97],[x1,97],[x1,150],[x0,150]],.02,'Schooling ring');for(const [a,c] of [[[x0,97],[x0,150]],[[x1,97],[x1,150]],[[x0,150],[x1,150]]] as const)paddock(k,a,c,{h:1.25,rails:2,colour:0xe9e8e2,wide:.12,every:3});t.practice([[x0+9,112,.2,1.2],[x0+20,121,1.5,.9],[x0+11,134,-.3,1.35]]);for(let i=0;i<5;i++)k.person(x0+5+20*lot(i,seed,5),.02,103+40*lot(i,seed,6),false,6.28*lot(i,seed,7))}
 pavilion(k,{x:82,z:139,yaw:PI/2,long:82,wide:34,eave:4.2,rise:6.4,shape:'arch',sides:['white','white','white','white']});for(const z of [-36,-12])pavilion(k,{x:90,z,yaw:0,long:26,wide:22,eave:4.4,rise:5.4,shape:'arch',sides:['white','white','white','white']})
 for(let i=0;i<4;i++)pavilion(k,{x:-14+i*13,z:-92,yaw:PI/2,long:26,wide:10,eave:2.8,rise:2.2,sides:['white','open','white','open']})
 // What stands behind the galleries where nobody was to look: cool boxes, generators, a water cart, crates.
 for(const [x,z,w,d,h,c] of [[64,-44,2.4,6.1,2.6,0xe6e7e3],[64.4,-30,2.4,12.2,2.9,0x9c3b2e],[63.8,-8,2.2,4.4,2.3,0xe3b534],[64.2,8,2.4,6.1,2.6,0x44617c],[63.9,31,2.4,6.1,2.6,0xe9e9e5],[65,44,2.1,4.2,2.0,0x5b6b53],[-20,79,6.1,2.4,2.6,0xe6e7e3],[-8,79.4,4.2,2.1,2.1,0xe3b534],[8,79,6.1,2.4,2.6,0x44617c]] as const){b.slab(paint('sheet',c),x,h/2+.16,z,w,h,d,'b');b.slab(paint('steel',0x2c2f31),x,.08,z,w*.9,.16,d*.94,'b')}
 // The monument in the park north of the field: a blade of white concrete that leans out of its plinth, and a lower wedge before it.
 {const C=paint('concrete',0xdedcd4),wedge=(p:readonly (readonly [number,number])[],z0:number,z1:number)=>{for(let i=0;i<p.length;i++){const [x0,y0]=p[i],[x1,y1]=p[(i+1)%p.length];b.leaf(C,[x0,y0,z0],[x1,y1,z0],[x1,y1,z1],[x0,y0,z1])}for(const [z,e] of [[z0,1],[z1,-1]] as const)for(let i=1;i<p.length-1;i++){const q=(j:number):P3=>[p[j][0],p[j][1],z];if(e>0){b.tri(C,q(0),q(i),q(i+1))}else b.tri(C,q(0),q(i+1),q(i))}};b.slab(C,13.5,3,-122.5,47,6,21,'b');wedge([[20,6],[33,6],[40,19.5],[34.5,16]],-126,-121);wedge([[14,6],[31,6],[28.8,10.6],[16.5,13.6]],-119,-114)}
 for(let i=0;i<(low?10:34);i++)k.person(-35+66*lot(i,91),.01,76.4+7*lot(i,92),false,6.28*lot(i,93));for(const [x,z,a] of [[30.2,58.4,2.6],[29.1,58.9,2.9],[40.3,55.9,-1.8],[-39.9,-54.2,.8],[-39.2,-55.3,1.1],[25,-56.2,.1]] as const)k.person(x,.01,z,false,a)
 end('Campo Marte');g.end();t.end()
 return {screens:[north,south,middle],seldom:(tick:number)=>flags(tick),things:[{x:2,z:-1.5,r:3.3,h:3.3},...spots.map(([x,z])=>({x,z,r:1.9,h:2}))]}
}}
