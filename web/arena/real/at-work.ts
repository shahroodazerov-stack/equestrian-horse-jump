// WHO IS AT WORK ROUND THE SIX GRASS RINGS, and with what, as the photographs of each show have it. The things and the groups come
// from ringside.ts; here is where they stand. What stands on the lawn asks first how far away the horses of this course pass and
// moves on to its next place, or stays away, when there is no room.
import {roomAt} from '../../../content/small'
import {Face} from '../joinery'
import {lot,washed} from '../lived'
import {paint} from '../surfaces'
import {backstage,cable,crane,crewCorner,edge,gear,mike,press,ramp,remote,speaker,steward,tap,tv,type Put} from './ringside'
import {parasol} from './marquee'
import {track} from './spot'
import type {Built,Stage} from './stage'
import {works,type Works} from './works'

const {PI,hypot,sin,cos}=Math
type Spot=readonly [x:number,z:number,yaw:number]
type Things=NonNullable<Built['things']>
type Site={k:Works,G:Put[],
 // A place at the rail next to x, z: `by` metres outside it (negative: inside), looking into the ring.
 rail:(x:number,z:number,by:number,turn?:number)=>[number,number,number],
 // A cable from place to place along the rail.
 run:(at:readonly Spot[],seed:number)=>void,
 // On the lawn: at the first of these places where nobody rides within reach. r and h are what a horse has to keep clear of.
 lawn:(at:readonly Spot[],r:number,h:number,draw:(x:number,z:number,yaw:number)=>void)=>void}

// ---- what only these rings have ----
// A garden bench of slats, for two or three who have time.
function bench(k:Works,x:number,z:number,yaw:number,hue:number,sits:readonly number[]=[],role:'staff'|'crew'='staff'){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),m=paint('timber',hue),w=.86;for(const e of [-1,1]){f.box(m,e*w*.86-.035,e*w*.86+.035,0,.42,-.24,.22,'b');f.box(m,e*w*.86-.03,e*w*.86+.03,.42,.86,-.27,-.20,'b')}
 for(let i=0,n=low?1:4;i<n;i++){const t=.9+.2*lot([x,i,z]),o=low?-.22:-.22+i*.115;washed(b,[t,t,t],()=>f.box(m,-w,w,.42,.445,o,o+(low?.44:.098),''))}
 for(let i=0,n=low?1:3;i<n;i++)f.box(m,-w,w,.52+i*.125,low?.86:.61+i*.125,-.25,-.225,'');for(const u of sits)k.person(...f.at(u,0,-.02),true,yaw,role)
}
// Still cameras on the ground in a row, hooded in black against the dirt, their lenses on the place where he lands.
function stills(k:Works,x:number,z:number,yaw:number,n:number){
 const {b,low}=k,m=paint('steel',0x17191b),bag=paint('canvas',0x1c1d20)
 for(let i=0;i<n;i++){const u=(i-(n-1)/2)*.34+.07*(lot([x,i,2])-.5),f=new Face(b,x+u*cos(yaw),0,z-u*sin(yaw),yaw+.25*(lot([z,i,3])-.5));f.box(m,-.10,.10,0,.03,-.10,.10,'');f.box(bag,-.085,.085,.03,.20,-.09,.05,'');b.pipe(m,[f.at(0,.115,.05),f.at(0,.125,.23)],.042,low?5:9,.052,true)}
 cable(k,[[x-n*.17*cos(yaw),z+n*.17*sin(yaw)],[x-(n*.17+1.6)*cos(yaw)-.6*sin(yaw),z+(n*.17+1.6)*sin(yaw)-.6*cos(yaw)]],{r:.006,seed:n})
}
// The hut of the judges on the meadow of Hamburg: a pyramid of old shingles on green posts, panels with a cross in white below,
// a counter all round, and beside it the row of white chairs on which the men wait who put the poles up again.
function pavilion(k:Works,G:Put[],x:number,z:number,yaw:number){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),green=paint('timber',0x1f4a35),white=paint('timber',0xe9e8e0),shingle=paint('tile',0x6e6552),dark=paint('timber',0x4b4639),w=2.5,d=2.0,H=2.35
 f.box(paint('timber',0x6d6250),-w-.1,w+.1,0,.14,-d-.1,d+.1,'b')
 for(const u of [-w,0,w])for(const o of [-d,d])f.box(green,u-.06,u+.06,.14,H,o-.06,o+.06,'b');for(const u of [-w,w])f.box(green,u-.06,u+.06,.14,H,-.06,.06,'b')
 for(const [q,l] of [[f.turned(0,0,d,0),w],[f.turned(0,0,-d,PI),w],[f.turned(w,0,0,PI/2),d],[f.turned(-w,0,0,-PI/2),d]] as const){
  q.box(green,-l,l,1.02,1.10,-.05,.16,'');q.box(green,-l,l,.18,.26,-.04,.04,'');q.box(green,-l,l,H-.16,H,-.05,.05,'')
  for(let i=0,n=low?1:2;i<n;i++){const u0=-l+2*l*i/n+.06,u1=-l+2*l*(i+1)/n-.06;q.box(white,u0,u1,.26,1.02,-.03,.0,'');if(low)continue;b.bar(green,q.at(u0,.28,.02),q.at(u1,1.0,.02),.035,.07,false);b.bar(green,q.at(u0,1.0,.02),q.at(u1,.28,.02),.035,.07,false)}}
 // The roof: four slopes with a ridge as long as a man, rows of small bitumen shingles, a cap along every hip, a board along the edge.
 const e=.62,y0=H-.10,y1=3.95,R=.6,P=(u:number,v:number,o:number)=>f.at(u,v,o),n=low?1:8
 for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n,at=(t:number,su:number,so:number)=>P(su*(w+e-(w+e-R)*t),y0+(y1-y0)*t,so*(d+e)*(1-t));for(const so of [1,-1]){const t=.96+.07*lot([i,so,7]);washed(b,[t,t*1.01,t*.97],()=>b.quad(shingle,at(a,-so,so),at(a,so,so),at(c,so,so),at(c,-so,so)));washed(b,[t*.98,t,t*.96],()=>b.quad(shingle,at(a,so,so),at(a,so,-so),at(c,so,-so),at(c,so,so)))}}
 for(const su of [1,-1])for(const so of [1,-1])b.bar(dark,P(su*(w+e),y0+.01,so*(d+e)),P(su*R,y1+.01,0),.16,.035,false);b.bar(dark,P(-R,y1+.02,0),P(R,y1+.02,0),.2,.04,false)
 b.quad(dark,P(-w-e,y0-.02,-d-e),P(w+e,y0-.02,-d-e),P(w+e,y0-.02,d+e),P(-w-e,y0-.02,d+e),[0,-1,0])
 for(const [q,l] of [[f.turned(0,0,d+e,0),w+e],[f.turned(0,0,-d-e,PI),w+e],[f.turned(w+e,0,0,PI/2),d+e],[f.turned(-w-e,0,0,-PI/2),d+e]] as const)q.box(dark,-l,l,y0-.12,y0+.02,-.03,.02,'')
 for(const [u,o,t] of [[-1.3,.9,.2],[.2,.8,-.1],[1.4,.6,.4]] as const)k.person(...f.at(u,.14,o),false,yaw+t,'staff')
 // Two sit and talk, one has moved his chair away into the shade, one is on his feet with his back half to the ring.
 for(const [i,[u,o,t,who]] of ([[-2.05,.14,.10,'crew'],[-1.12,.02,-.16,''],[-.30,.20,.62,'crew'],[.52,.10,-.48,'staff'],[1.86,.36,.16,'']] as const).entries()){const p=f.at(u,0,d+1.1+o),q=yaw+t;G.push({kind:'chair',x:p[0],z:p[2],yaw:q+.12*(lot([i,x,3])-.5)});if(who)k.person(p[0],0,p[2],true,q,who)}
 k.person(...f.at(1.28,0,d+1.75),false,yaw+2.3,'crew')
 const c=f.at(2.6,0,d+1.0);G.push({kind:'cooler',x:c[0],z:c[2],yaw:yaw+.3});const p=f.at(-2.9,0,d+.5);G.push({kind:'crate',x:p[0],z:p[2],yaw:yaw+.7})
}

// ---- the six rings ----
const rings:Record<number,(q:Site,s:Stage)=>void>={
 // Aachen: television behind the oak fence at every bend, two men in dark suits on a bench where the course turns, a barrow by the pond.
 1({k,G,rail,lawn,run}){
  tv(k,G,...rail(-61,6,2.0,.2),3,{kind:'camera',shade:true});tv(k,G,...rail(-40,-68,1.9),8,{kind:'tripod'});tv(k,G,...rail(40,-69,1.9,-.2),5,{kind:'camera'});tv(k,G,...rail(18,60,2.1,.2),11,{kind:'camera'});crane(k,G,...rail(62,-14,2.3,.55),4)
  for(const [x,z] of [[-61,36],[-61,-24],[-20,-76.5],[26,-75.4],[62,30],[-30,60]] as const)remote(k,...rail(x,z,.02),1.34,x)
  for(const [x,z] of [[-61,48],[-61,22],[-61,-8],[-50,-61.5],[-8,-78.6],[34,-72],[62,-26],[62,8],[62,44],[36,60],[4,60],[-44,60]] as const)mike(k,...rail(x,z,-.62))
  lawn([[-56.5,43,1.2],[-57,29,1.6],[-52,52,2.4]],1.3,1,(x,z,a)=>bench(k,x,z,a,0xa98f66,[-.42,.36]));lawn([[53,-38,-1.2],[56,-24,-1.4],[56,12,-1.6]],1.3,1,(x,z,a)=>bench(k,x,z,a,0x9f865e,[.1]))
  lawn([[-6,55.4,PI],[8,55.6,PI],[-22,55.5,PI]],1.3,1,(x,z,a)=>bench(k,x,z,a,0xa98f66,[-.4,.38]));press(k,G,...rail(-24,60,-.85),3,2);press(k,G,...rail(61.8,20,-.85),2,9)
  steward(k,G,...rail(44,60,-.9,.3),7);crewCorner(k,G,...rail(12,60,2.8,-.2),6,{poles:[0x1d5a37,0xd8b13a],people:3});tap(G,...rail(62,-34,1.6));speaker(k,G,...rail(-61,-34,1.6,PI))
  run([[-61,6,.8],[-61,-20,.7],[-60,-44,.9]],4);run([[62,-14,1.0],[62,20,.8],[62,52,.9]],7);ramp(k,...rail(62,40,1.6))
  G.push({kind:'quad',x:58.4,z:66.5,yaw:-2.2},{kind:'cone',x:55.6,z:65.2,yaw:1},{kind:'cone',x:46.6,z:65.6,yaw:2})
 },
 // Calgary: a crane over the wall at the bank, men in green on black chairs, golf carts and a quad behind the tower.
 2({k,G,rail,lawn,run}){
  tv(k,G,...rail(-53.3,8,1.9),2,{kind:'camera',shade:true});tv(k,G,...rail(51.5,2,2.0,.1),6,{kind:'camera'});tv(k,G,...rail(20,-109.6,1.8),9,{kind:'tripod'});crane(k,G,...rail(-53.3,-30,2.2,-.4),3)
  for(const [x,z] of [[-53.3,30],[-46,-64],[-17,-103],[36,-103],[53,-52],[48,28],[28,53]] as const)remote(k,...rail(x,z,.10),1.12,x)
  for(const [x,z] of [[-53.3,38],[-53.3,-10],[-34,-81],[-2,-109.6],[42,-99],[52,-62],[53,-8],[46.4,38],[24,54.5],[-24,60]] as const)mike(k,...rail(x,z,-.62))
  lawn([[-47,24,1.3],[-48,8,1.6],[-46,-40,1.7]],1.5,1.8,(x,z,a)=>{for(const [i,u] of [-.5,.45].entries())G.push({kind:'chair',x:x+u*cos(a),z:z-u*sin(a),yaw:a+.2*(i-.5),tint:0x1b1c1e});k.person(x-.5*cos(a),0,z+.5*sin(a),true,a,'crew');k.person(x+1.3*cos(a),0,z-1.3*sin(a),false,a-.4,'crew');k.person(x-1.4*cos(a),0,z+1.4*sin(a),false,a+.5,'staff')})
  lawn([[31,-101,-.4],[8,-103,.1],[42,-90,-.9]],1.5,1.8,(x,z,a)=>{G.push({kind:'chair',x,z,yaw:a,tint:0x1b1c1e},{kind:'cooler',x:x+.9,z:z-.2,yaw:a+.4});k.person(x-.9,0,z+.1,false,a+.3,'crew');k.person(x-1.7,0,z-.2,false,a-.2,'crew')})
  press(k,G,...rail(54.4,-40,-.85),3,5);press(k,G,...rail(-14,-106.4,-.85),2,4);steward(k,G,...rail(12.5,59,-.9,.3),3)
  run([[-53.3,8,.8],[-53.3,-12,.7],[-53.3,-30,.9]],2);tap(G,...rail(43.4,46,1.6))
  G.push({kind:'golf',x:14.8,z:67.5,yaw:2.6},{kind:'golf',x:17.6,z:68.6,yaw:2.9},{kind:'golf',x:2.0,z:68.7,yaw:3.08},{kind:'quad',x:-4.4,z:68,yaw:-2.5},{kind:'barrow',x:-6.8,z:66.2,yaw:.6})
 },
 // Dublin: white shirts and green caps on blue benches before the flags, a crane with its arm over the bed, the old bank with two who watch from it.
 3({k,G,rail,lawn,run}){
  crewed(k,G,lawn,[[-5.9,-38.6,1.57],[-5.9,-45.4,1.57],[-16.6,-38.6,-1.57]],0x223f86);crewed(k,G,lawn,[[-5.9,-45.6,1.57],[-16.6,-45.6,-1.57],[-20,-60,1.2]],0x223f86)
  tv(k,G,...rail(-36,-6,1.9,.1),4,{kind:'camera'});tv(k,G,...rail(40.5,-96,1.7),7,{kind:'camera',shade:true});tv(k,G,...rail(-4,-146,1.8),12,{kind:'tripod'});tv(k,G,...rail(40.5,-30,1.5,-.2),2,{kind:'tripod'});lawn([[-19,-36,1.9],[-19,-48,1.2],[-24,-42,1.57]],2.0,2,(x,z,a)=>crane(k,G,x,z,a,6))
  for(const [x,z] of [[-36,20],[-36,-40],[-36,-84],[-20,-142],[16,-146.6],[40.5,-60],[40.5,4]] as const)remote(k,...rail(x,z,.28),1.02,x)
  for(const [x,z] of [[-36,8],[-36,-22],[-36,-62],[-36,-104],[-14,-143.6],[14,-147],[40.5,-112],[40.5,-78],[40.5,-46],[40.5,-14],[40.5,20]] as const)mike(k,...rail(x,z,-.60))
  press(k,G,...rail(-36,-50,-.85),3,7);press(k,G,...rail(40.5,-68,-.85),3,3);steward(k,G,...rail(24,60,-1.0,.2),5);steward(k,G,...rail(-36,-118,-1.0,.2),8)
  lawn([[31,-126,-.7],[-26,-124,.8]],1.6,1.8,(x,z,a)=>{for(const u of [-.8,0,.8])k.person(x+u*cos(a),0,z-u*sin(a),false,a+.5*u,'crew')})
  run([[-36,-6,.8],[-36,-40,.9],[-36,-80,.8]],5);G.push({kind:'quad',x:35.4,z:66.6,yaw:-2.4},{kind:'barrow',x:24.4,z:66.8,yaw:.5})
 },
 // Hickstead: cones and a barrow where a pole was mended, television on the grass between the parked cars, a bench for the crew under the maple.
 10({k,G,rail,lawn,run}){
  tv(k,G,...rail(-49,-26,1.7,-.1),3,{kind:'camera',shade:true});tv(k,G,...rail(-57.6,-93,1.8),6,{kind:'tripod'});tv(k,G,...rail(60,14,1.4),9,{kind:'tripod'});tv(k,G,...rail(20,-106.5,1.7,.2),12,{kind:'camera'});crane(k,G,...rail(68.5,-60,2.0,.4),5)
  for(const [x,z] of [[-42.6,15],[-52,-46],[-30,-106.4],[52,-98],[68.5,-46],[60,-4],[53,42]] as const)remote(k,...rail(x,z,.06),1.28,x)
  for(const [x,z] of [[-42,17],[-47,-14],[-54,-62],[-46,-105.6],[2,-106.5],[46,-103.6],[68.5,-72],[62,-20],[60,10],[54,38],[36,56.6],[-21,48.6]] as const)mike(k,...rail(x,z,-.62))
  lawn([[-28.5,33,-2.6],[-34.5,25,2.0],[-33,12,1.8]],1.4,1.2,(x,z,a)=>{bench(k,x,z,a,0x7a6a52,[-.4,.4],'crew');G.push({kind:'cooler',x:x+1.3*cos(a),z:z-1.3*sin(a),yaw:a+.3})});lawn([[60,-44,-1.8],[61,-62,-1.6],[56,-30,-1.4]],1.4,1.2,(x,z,a)=>bench(k,x,z,a,0x7a6a52,[-.38,.30],'crew'))
  press(k,G,...rail(-49.8,-32,-.85),3,4);press(k,G,...rail(60.6,-10,-.85),2,8);steward(k,G,...rail(20,60,-1.1,.2),6)
  lawn([[44,-92,-.8],[52,-84,-.8],[38,-98,-.4]],1.7,1.2,(x,z,a)=>{G.push({kind:'barrow',x,z,yaw:a},{kind:'cone',x:x+1.1,z:z+.3,yaw:1},{kind:'cone',x:x-1.0,z:z-.5,yaw:2},{kind:'broom',x:x+.2,z:z-.8,yaw:a,lean:[-1.45,0]});k.person(x-.4,0,z+1.0,false,a+.4,'crew')})
  run([[-49,-26,.7],[-53,-52,.8],[-56,-76,.7]],3);G.push({kind:'quad',x:5.2,z:69.4,yaw:2.7},{kind:'golf',x:24.6,z:70.8,yaw:-2.3})
 },
 // Hamburg: the hut of the judges with its row of white chairs, still cameras in a row at the foot of the wall, a microphone in grey fur at every corner.
 14({k,G,rail,lawn,run}){
  lawn([[36.6,24,-PI/2],[36.6,36,-PI/2],[36.4,-8,-PI/2],[36.4,-22,-PI/2]],3.6,3.6,(x,z,a)=>pavilion(k,G,x,z,a))
  lawn([[25,-27.4,PI+.25],[31.5,-28,PI-.2],[22,-28,PI+.4]],1.0,.4,(x,z,a)=>stills(k,x,z,a,6));lawn([[34,-28.5,-2.8],[21,-30,2.7]],1.3,1.4,(x,z,a)=>press(k,G,x,z,a,2,3))
  tv(k,G,...rail(-53,-46,1.9,.1),2,{kind:'camera'});tv(k,G,...rail(42.6,16,1.9,-.1),5,{kind:'camera',shade:true});tv(k,G,...rail(-20,-81.8,1.8),7,{kind:'tripod'});tv(k,G,...rail(20,60.7,1.8,.3),13,{kind:'tripod'});crane(k,G,...rail(42.8,-34,2.1,.5),6)
  for(const [x,z] of [[-53,24],[-53,-30],[-40,-81],[8,-82.4],[42.9,-50],[42.6,4],[10,60.6]] as const)remote(k,...rail(x,z,.06),1.12,x)
  for(const [x,z] of [[-53,34],[-53,4],[-53,-36],[-51.4,-76],[-24,-81.6],[4,-82.3],[32,-78],[42.8,-46],[42.7,-18],[42.6,8],[41.4,46],[12,60.7],[-32,60.8]] as const)mike(k,...rail(x,z,-.62))
  press(k,G,...rail(-53,-60,-.85),3,6);press(k,G,...rail(42.6,28,-.85),2,3);steward(k,G,...rail(2,60.5,-1.0,.2),4);crewCorner(k,G,...rail(14,60.7,2.4),9,{poles:[0x233a66,0xf0efe8],people:2,barrow:true})
  run([[42.6,16,.8],[42.7,-8,.7],[42.8,-34,.9]],8);speaker(k,G,...rail(42.6,36,1.5,PI));G.push({kind:'quad',x:4.6,z:66.2,yaw:2.4})
 },
 // St. Gallen: the great white parasol on the lawn before the bank, crew in black, a car on show beside the boards.
 16({k,G,rail,lawn,run}){
  lawn([[53.6,12,-1.75],[53.4,24,-1.6],[54,-1,-1.9]],2.6,3.2,(x,z,a)=>{parasol(k,x,0,z,2.6,2.95,0xefeee8,3);G.push({kind:'trunk',x:x+.7*cos(a)-.4*sin(a),z:z-.7*sin(a)-.4*cos(a),yaw:a+.2},{kind:'chair',x:x-.6*cos(a),z:z+.6*sin(a),yaw:a},{kind:'chair',x:x-1.4*cos(a),z:z+1.4*sin(a),yaw:a-.3});k.person(x-.6*cos(a),0,z+.6*sin(a),true,a,'crew');k.person(x+1.5*cos(a),0,z-1.5*sin(a),false,a-.3,'crew')})
  tv(k,G,...rail(58.6,30,1.7),3,{kind:'camera'});tv(k,G,...rail(-64,-10,1.4),6,{kind:'tripod'});tv(k,G,...rail(-8,-54,1.8),9,{kind:'camera',shade:true});tv(k,G,...rail(-30,60,1.8),4,{kind:'tripod'});crane(k,G,...rail(37,-36.4,2.2,.4),7)
  for(const [x,z] of [[-64,26],[-64,-30],[-40,-54],[10,-54],[46,-26],[58,0],[10,60]] as const)remote(k,...rail(x,z,-.06),1.12,x)
  for(const [x,z] of [[-64,40],[-64,14],[-64,-16],[-64,-42],[-30,-54],[2,-54],[28,-46],[44,-29],[56,-9],[59.2,18],[57,40],[34,60],[2,60],[-34,60]] as const)mike(k,...rail(x,z,-.66))
  press(k,G,...rail(-62.6,-52,-.9),2,5);press(k,G,...rail(59.2,8,-.9),3,8);steward(k,G,...rail(44,60,-1.0,.2),6);crewCorner(k,G,...rail(30,60,2.2,.1),7,{poles:[0x16244a,0xf0efe8],people:2})
  lawn([[-58.6,-12,PI/2],[-58.6,-22,PI/2],[-58.6,-34,PI/2]],1.6,1.8,(x,z,a)=>{for(const [u,o] of [[-.9,0],[0,.3],[.95,-.1]] as const)k.person(x+u*cos(a)+o*sin(a),0,z-u*sin(a)+o*cos(a),false,a+.5*u,'crew')})
  lawn([[-46,-49.4,.3],[-26,-49.6,.1],[-58,-44,1.2]],1.4,1.2,(x,z,a)=>bench(k,x,z,a,0x5e4632,[-.4,.35],'crew'))
  run([[58.6,30,.8],[59.2,10,.7],[57,-6,.9]],6);backstage(k,G,-70.4,64.6,.4,5);G.push({kind:'quad',x:44.2,z:66.4,yaw:2.4})
 }
}
function crewed(k:Works,G:Put[],lawn:Site['lawn'],at:readonly Spot[],hue:number){lawn(at,1.35,1.2,(x,z,a)=>{bench(k,x,z,a,hue,[-.52,.02,.50],'crew');G.push({kind:'bag',x:x+1.15*cos(a),z:z-1.15*sin(a),yaw:a+.5})})}

export function atWork(s:Stage,there:Things):Things{
 const put=rings[s.site],out:Things=[];if(!put||s.c.home)return out
 const {k,end}=works(s,907,[64,64]),G:Put[]=[],e=edge(s.floor),near=track(s.c)
 const along=(x:number,z:number)=>{let best=1e9,at=0;for(let d=0;d<e.long;d+=.5){const p=e.at(d),q=hypot(p[0]-x,p[1]-z);if(q<best){best=q;at=d}}return at},rail=(x:number,z:number,by:number,turn=0)=>e.at(along(x,z),by,turn)
 const free=(x:number,z:number,r:number)=>roomAt(s.floor,x,z)>r+.2&&near(x,z)>r+2.5&&[...there,...out].every(t=>hypot(t.x-x,t.z-z)>t.r+r+.3)&&s.c.g.every(g=>hypot(g.p[0]-x,-g.p[1]-z)>r+g.w/2+3.4)
 put({k,G,rail,run:(at,seed)=>cable(k,at.map(q=>{const p=rail(...q);return [p[0],p[1]] as const}),{seed}),lawn(at,r,h,draw){const p=at.find(q=>free(q[0],q[1],r));if(p){draw(...p);out.push({x:p[0],z:p[1],r,h})}}},s)
 // Nobody of the public stands where a man works.
 const own=s.guests.filter(g=>g.role&&g.role!=='loge'&&g.role!=='waiter'),busy=[...G.map(p=>({x:p.x,z:p.z,r:p.kind==='quad'||p.kind==='golf'?1.7:.75})),...own.map(g=>({x:g.x,z:g.z,r:.55}))],stay=s.guests.filter(g=>own.includes(g)||g.y>1||busy.every(q=>hypot(q.x-g.x,q.z-g.z)>q.r))
 s.guests.splice(0,s.guests.length,...stay);end('At work');gear(s,G);return out
}
