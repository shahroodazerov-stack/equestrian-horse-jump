// Rio de Janeiro, the riding club between the Botanical Garden and the lagoon. The show is ridden in the eastern of its
// two rings, before the clubhouse; the western one is where they warm up. Left the porch under its white sheets behind a
// row of white poles, over it the wood that climbs to the wall of Corcovado, right a hedge and the trees of the avenue,
// behind which the lagoon lies unseen. Measured from the air and from photographs (arenas/real/rio/venue.md in the project folder).
//   rio-club   the house, the sheets, the rail, the hall at the other ring
//   tools/assets/vistas/rio.py   the mountains, from their real heights
import * as T from 'three'
import {round as walk} from '../../content/small'
import type {Setting} from './places'
import {group} from '../mesh'
import {floods} from '../light/floods'
import {Body,type P3} from './body'
import {herd} from './far-end'
import {Face} from './joinery'
import {tower} from './real/bleacher'
import {boards,where} from './real/boards'
import {garden,lot} from './real/garden'
import {masts} from './real/masts'
import {cars,type Parked} from './real/cars'
import {crewCorner,edge,gear,mike,press,remote,speaker,steward,tap,tv,type Put} from './real/ringside'
import {palms,type Palm} from './real/palms'
import {heapsOf} from './real/pots'
import {screen} from './real/screen'
import {sanded} from './real/soil'
import type {Stage} from './real/stage'
import {standards} from './real/standards'
import {tour} from './real/tour'
import {level,sheet,works,type Works} from './real/works'
import {genset,haulier,loos} from './real/plant'
import {bent,clippedHedge,clubhouse,drum,hall,juryHouse,navy,rail,sheets,slatted,slender,terrace,toldo,wicket} from './rio-club'
import {distant,turfed} from './sward'
import {paint,settle} from './surfaces'
import {vista} from './vista'
import {aloft} from './real/aloft'
import {strolls} from './real/passing'
import {aside} from './real/yard'
import {standing} from './real/lawn-blades'

const {PI,sin,cos,round,max,min}=Math
type P2=readonly [number,number]
// Where the sun stood when the shadows of the mountains were taken: a morning in November, over the lagoon.
const sun:[number,number]=[30,38]
// Broad trees of the club's own ground, from the air: x, z, how wide the crown is, how high. Between the rings, behind the house,
// round the garden at the far end and along the avenue.
const trees=[[-29.4,-37.4,13,16.4],[-21.6,-43.4,12,15.6],[-36.8,-19.4,8,9],[-45.6,-39.4,17,16],[-2.6,-46.8,9,12],[8.4,-43.6,12,14],[-26,-49.6,14,17.6],[0,-52,13,16],[10,-52,12,15],[17.4,-37.6,9,12],[21.8,-26.4,8,10],[31,-24,8,9],[34.6,-9.4,9,10],[33.6,20.6,9,9.5],[35,29.6,9,10],[36.6,43,8.6,9.5],[37.6,50.6,8,9],[29.6,66.4,5.4,6.4],[-11.1,67,6,7],[-30.4,71.6,9,10],[36.4,70.6,8,9],
 // Behind the house, between it and the big one.
 [-73,20,11,16],[-73.4,11,12,17],[-71,2.4,12,18],[-66,-4.6,12,19],[-55.4,-10.8,9,16.6],[-49.8,-12.2,8,14.4],[-60.4,-7,10,17.4],[-74,31,10,14],[-72.6,42,10,14],
 [-38.4,72,12,13],[-54.6,71.5,9,11],[-20,70.6,9.4,10],[-9.7,73.4,9,11],[0,75.4,7,8],[9,80,7.4,9],[-46.5,68.4,6.4,8],[-64.6,63.6,10,12],[-76,65,12,14],[-69,73.4,13,14],[-80,76,15,16],[-90,80,15,17],[-75.4,83,13,15],[-99,82,15,16],[-96.4,91,14,16],[-90,66,11,14],
 [-99.8,72,13,15],[-113.4,79,15,17],[-122,60,13,15],[-110.4,100,15,16],[-120,120,14,16],[-112,140,14,15],[-112,-10,13,15],[-120,12,12,14],[-117,32,12,14],
 [-73,-5.4,10,12],[-66,-9,11,14],[-60.9,-11,9,12],[-64.6,-22.6,10,14],[-58.9,-28,14,16],[-52,-31,13,15],[-47.5,-41,14,16],[-40,-46,11,14],[-50,-54,10,12],[-28.6,-51.6,14,15],[-31.6,-44.8,8,10],[-15,-56,14,16],[-3.9,-57,17,18],[7.2,-63,15,16],[11.4,-55,13,15],[-1.5,-77,14,15],[16,-46.4,11,13],[24,-45,10,12],[-20,-52.4,8,10],[3,-50.6,9,12],[13.6,-43.6,8,9],
 [41.6,-9.6,10,12],[34,-24,7.4,9],[29,-31,9,10],[41,2,9,11],[39.6,14,8,10],[40.6,25,10.4,12],[42,38,9,11],[44,48,11,12],[43,58,9,10],[45,71,11,12],[38,81,9,11],[46,88,10,12],[44,104,11,13],[42,124,11,13],[46,142,12,13],[40,160,11,13],
 [-55,-76.7,9,11],[-45.6,-73,9,11],[-36.3,-69.6,9,10],[-65,-78.3,10,12],[-28.3,-63,9,11],[-84,-46,12,14],[-96,-50,12,14],[-104,-32,12,15]] as const
// The far strip along the road round the lagoon, and the wood behind the hall.
const belt=[[[62,-62],[66,92],15,10],[[78,-60],[84,100],17,11],[[-62,176],[34,180],10,12],[[-128,150],[-104,186],6,15]] as const
const stems:readonly Palm[]=[
 // Royal palms before the left wing and at the corner of the garden, coconuts and queens between the rings, a thicket of fishtails behind the house.
 {kind:'royal',x:-38.6,z:52.7,h:13.2,size:.78,lean:[-.5,-.4]},{kind:'royal',x:-45.4,z:64.8,h:12.2},{kind:'royal',x:-56,z:62,h:14.2},{kind:'royal',x:-42,z:-22.8,h:12.6},{kind:'royal',x:-70.4,z:-12.6,h:15},{kind:'coconut',x:-43.8,z:-9,h:20.4,size:1.15,lean:[1.3,.3]},{kind:'coconut',x:-39.6,z:-13.8,h:9.2,lean:[-.6,1]},
 // The thicket behind the north wing: one root, and fifteen stems of every age out of it.
 {kind:'fishtail',x:-50.4,z:-8.2,h:20.6,size:1.15,lean:[0.8,-0.4]},{kind:'fishtail',x:-53,z:-6.2,h:21.2,size:1.15,lean:[-0.2,0.6]},{kind:'fishtail',x:-55.8,z:-5.4,h:20,size:1.1,lean:[-0.8,0.8]},{kind:'fishtail',x:-58.4,z:-6.6,h:18.6,size:1.15,lean:[-1.4,0.2]},{kind:'fishtail',x:-48.4,z:-9.8,h:18,size:1.05,lean:[1.2,-0.8]},{kind:'fishtail',x:-51.8,z:-10.4,h:19.4,size:1.1,lean:[0.2,-1]},{kind:'fishtail',x:-56.6,z:-9.2,h:17.6,size:1.2,lean:[-1,-0.6]},{kind:'fishtail',x:-60.2,z:-8.8,h:16.4,size:1.1,lean:[-1.2,-0.2]},{kind:'fishtail',x:-49.6,z:-5.8,h:16.2,size:1.1,lean:[1.3,0.8]},{kind:'fishtail',x:-54.2,z:-8.2,h:15.4,size:1.2,lean:[0,0]},{kind:'fishtail',x:-51.4,z:-7.2,h:12.8,size:1.1,lean:[0.9,0.6]},{kind:'fishtail',x:-58,z:-8.2,h:13.2,size:1.15,lean:[-0.6,-0.9]},{kind:'fishtail',x:-47.6,z:-7.6,h:10.6,size:1.05,lean:[0.8,0.2]},{kind:'fishtail',x:-55.4,z:-6.8,h:10.2,size:1.1,lean:[-0.3,0.7]},{kind:'fishtail',x:-60.6,z:-6,h:9,size:1,lean:[-1,0.5]},{kind:'norfolk',x:-34.2,z:-24.6,h:20.6},
 {kind:'royal',x:-90.4,z:18.4,h:17.6,size:.7},{kind:'royal',x:-92.6,z:21.4,h:16.4,size:.7},{kind:'coconut',x:-66.4,z:41,h:13.4},
 {kind:'coconut',x:-11.6,z:67.8,h:5.4,size:.8},{kind:'coconut',x:6.4,z:68,h:5.8,size:.75,lean:[-.3,.2]},{kind:'coconut',x:29.4,z:66.4,h:5.2,size:.8},{kind:'coconut',x:-32.8,z:68.4,h:7.6,lean:[-.4,-.6],size:.85},
 {kind:'royal',x:-73,z:3.6,h:13},{kind:'royal',x:-75.4,z:49.4,h:14.4},{kind:'royal',x:-77.4,z:12,h:12.8},{kind:'coconut',x:-61,z:-6.4,h:10.6,lean:[.8,0]},{kind:'coconut',x:-55.6,z:-9.8,h:12.4,lean:[.2,1.1]},{kind:'coconut',x:-51.4,z:-13.4,h:10.2,lean:[1.1,.2]},
 {kind:'royal',x:12.4,z:-47.8,h:9.6},{kind:'coconut',x:-7.4,z:-46.4,h:6.4,lean:[-.6,.4]},{kind:'coconut',x:20.6,z:-37.6,h:7.4,lean:[-.8,.6]},{kind:'royal',x:-48,z:104,h:12.4},{kind:'royal',x:-46,z:90.6,h:11.2},{kind:'coconut',x:37.8,z:52,h:7.6,lean:[-.4,.5],size:.85}]
// The club's own colours, blue over yellow, with the five stars of its arms in the blue.
const club=(c:CanvasRenderingContext2D)=>{c.fillStyle='#e9bd1d';c.fillRect(0,0,60,40);c.fillStyle='#1c4bb0';c.fillRect(0,0,60,16);c.fillStyle='#eef0ee';for(let i=0;i<5;i++){c.beginPath();for(let j=0;j<10;j++){const a=-PI/2+j*PI/5,r=j%2?1.25:3.1;c.lineTo(12+9*i+r*cos(a),8.2+r*sin(a))}c.fill()}}
// A bed is dug in curves: the corners of an outline drawn round.
const curved=(line:readonly P2[],n=5):P2[]=>line.flatMap((_,i)=>{const [a,b,c,d]=[-1,0,1,2].map(j=>line[(i+j+line.length)%line.length]);return Array.from({length:n},(_,j):P2=>{const t=j/n,f=(o:0|1)=>.5*(2*b[o]+(c[o]-a[o])*t+(2*a[o]-5*b[o]+4*c[o]-d[o])*t*t+(3*b[o]-a[o]-3*c[o]+d[o])*t*t*t);return [f(0),f(1)]})})
// What stands on the rock, 38 m with its foot: eight metres of plinth, the robe in long folds, the arms spread. From the ring it is no more than a sign on the ridge.
function redeemer(root:T.Object3D,low:boolean,night:boolean){
 const b=new Body(),S=paint('render',0xc9c5b6),g=group(root,-1040,699,-675),yaw=PI-.185,f=new Face(b,0,0,0,yaw),n=low?8:18
 f.box(S,-4.6,4.6,-6,8,-4.4,4.4,'b');f.box(S,-14,14,-9,-.4,-11,9,'b')
 const R=(y:number)=>y<18?4.0-.09*(y-8):y<29?3.1+.02*(y-18):3.3-.42*(y-29),ring=(y:number,i:number):P3=>{const a=2*PI*i/n,q=R(y)*(1+(low?0:.07*sin(a*7+y*.05)*min(1,(31-y)/9)));return f.at(q*sin(a),y,q*.78*cos(a))}
 const rows=[8,13,18,24,29,32.4];for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)b.quad(S,ring(rows[j-1],i),ring(rows[j-1],i+1),ring(rows[j],i+1),ring(rows[j],i))
 for(const s of [-1,1]){const w=(x:number)=>1.5-.055*x;for(const [x0,x1] of [[1.6,7],[7,12.6]] as const){const p=(x:number,v:number,o:number)=>f.at(s*x,30.6-.03*x+v*w(x)*(v<0?1.5+(x<8?.9:0):.8),o*w(x)*.85);for(const [a,c] of [[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]]] as const)b.leaf(S,p(x0,a[0],a[1]),p(x1,a[0],a[1]),p(x1,c[0],c[1]),p(x0,c[0],c[1]))}f.box(S,s>0?12.4:-14.6,s>0?14.6:-12.4,29.6,30.5,-.5,.5,'')}
 b.turn(S,...([f.at(0,0,.5)[0],f.at(0,0,.5)[2]] as [number,number]),[[1,32],[1.25,33.4],[1.55,35],[1.35,36.6],[.7,37.7],[0,38]],low?6:12)
 b.into(g);settle(g,{cast:false});g.traverse(o=>{if(o instanceof T.Mesh){const m=(o.material as T.MeshStandardMaterial),c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;delete c.userData.kept;/* After the sky, which is nearer than the ridge. */c.transparent=true;/* White lamps burn at his feet all night. */if(night){c.emissive.setRGB(.86,.92,1);c.emissiveIntensity=.34}o.renderOrder=-14;o.material=distant(c,2.2,1.1);o.frustumCulled=false;o.userData.noShadow=true;o.name='The statue on the ridge'}})
}
// A portal of aluminium truss, as it is hired for every start.
function portal(k:Works,x:number,z:number,yaw:number,w:number,h:number){
 const f=new Face(k.b,x,0,z,yaw),A=paint('zinc',0xd3d7d9),r=.018,q=.15,leg=(a:(t:number,i:number)=>P3,n:number)=>{for(let i=0;i<4;i++)k.b.pipe(A,[a(0,i),a(1,i)],.025,k.low?3:5);if(!k.low)for(let j=0;j<n;j++)for(let i=0;i<4;i++)k.b.pipe(A,[a(j/n,i),a((j+1)/n,(i+1)%4)],r,3)},c=[[-q,-q],[q,-q],[q,q],[-q,q]] as const
 for(const s of [-1,1])leg((t,i)=>f.at(s*w/2+c[i][0],t*h,c[i][1]),12);leg((t,i)=>f.at(-w/2+t*w,h+c[i][0],c[i][1]),16);for(const s of [-1,1])f.box(paint('steel',0x3a3d40),s*w/2-.4,s*w/2+.4,0,.05,-.5,.5,'b')
}

export const rio:Setting={fair:null,land:{worn:.45,earth:0xb08a68,plants:[
 ...trees.map(([x,z,w,h],i)=>{/* Those behind the house grow in the shade of the mountain until noon: dark, dull leaves, half as light as the trees at the avenue. */const back=x<-55&&z>-16&&z<48;return {kind:'olive' as const,x,z,w:w*.52,h,yaw:lot(i,1)*6.28,tint:.62+.3*lot(i,2),...(back?{dye:[.56,.54,.78] as [number,number,number]}:{})}}),
 ...belt.flatMap(([a,c,n,h],k)=>Array.from({length:n},(_,i)=>{const t=(i+.2+.6*lot(i,k,3))/n,e=lot(i,k,4);return {kind:'olive' as const,x:a[0]+(c[0]-a[0])*t+7*(lot(i,k,5)-.5),z:a[1]+(c[1]-a[1])*t+5*(e-.5),h:h*(.8+.45*e),w:h*(.34+.2*lot(i,k,6)),yaw:e*6.28,tint:.6+.3*lot(i,k,7)}})),
 // What was planted under them against the noise of the avenue: a dense strip, never clipped to one height.
 ...Array.from({length:64},(_,i)=>{const t=i/64,z=-24+92*t,x=z<14?33.4+.06*(z+10):36.2+.02*(z-14),e=lot(i,8);return {kind:'scrub' as const,x:x+1.6*(e-.3)+(z<-12?(-12-z)*-.42:0),z,h:1.7+1.9*lot(i,9),w:1.5+.9*e,yaw:e*6.28,tint:.6+.4*lot(i,10)}}),
 ...Array.from({length:34},(_,i)=>{const a=-.62+1.5*i/34,e=lot(i,11),r=2.6+3*e;return {kind:'scrub' as const,x:-4+(33.6+r)*sin(a-.05),z:-10.4-(35+r)*cos(a-.05),h:1.3+1.9*lot(i,12),w:1.4+.9*e,yaw:e*6.28,tint:.6+.4*lot(i,13)}})
]},whole:function*(s:Stage){
 const {low,floor:f,night,sc}=s,{k,end}=works(s,23,[2048,2048]),{b}=k,g=garden(s,23),t=tour(s,k,23,'RIO DE JANEIRO','LAGOA',g),{plain,dine}=t,blue='#1c2a50',at=(x:number,z:number)=>where(f,x,z)
 // ---- the mountains, and nothing of the horizon that every other place has ----
 // The rock is as light as it is, the wood under it a third as light as the sand of the ring, as in the photographs.
 const far=group(s.root),old=sc.getObjectByName('Surveyed horizon');if(old)old.visible=false
 vista(far,'rio',{name:'Range beyond',low,sun,murk:1.1,k:4.6,mist:.8,damp:160,only:[0]});vista(far,'rio',{name:'Corcovado',low,sun,murk:1.1,k:1.0,mist:1.0,damp:90,tint:[.86,.86,.88],wood:[.52,.67,.60],loose:.66,only:[1]});vista(far,'rio',{name:'Cantagalo',low,sun,murk:1.1,k:1.45,mist:1.0,damp:90,tint:[1.42,1.42,1.36],wood:[.52,.60,.66],loose:.72,only:[2]});redeemer(far,low,night);yield
 // ---- the ground: lawn before the house and in the garden at the far end, gravel and paving between, the sand of the other ring ----
 const grass=turfed('guanabara',{wild:.42,mown:0,lawn:0x5c7236}),S=paint('stone',0x8d8273),A=paint('concrete',0x5d5b57)
 // Where one walks lies crushed stone, grey from the shoes of a hundred years. The lawn has a kerb, limed once a season.
 const gravel=sanded({colour:0x9a9082,ridden:.12,damp:.45,big:.55}),before=curved([[-47.2,48.4],[-44,48.9],[-40.6,50.2],[-38.1,52.2],[-37.2,54.6],[-38.2,57.3],[-41.2,59],[-47.2,59.4]])
 const earth=paint('stone',0x8d7a66),Y=terrace,bank=(line:readonly P2[])=>{for(let i=1;i<line.length;i++){const [p,q]=[line[i-1],line[i]];b.quad(earth,[p[0],-.05,p[1]],[q[0],-.05,q[1]],[q[0]-.25,Y+.02,q[1]],[p[0]-.25,Y+.02,p[1]])}}
 const lawns=[['Lawn along the rail',[[-33.9,-9.5],[-33.2,5],[-33.4,46],[-34.4,46],[-34.4,-9]],Y+.02],['Lawn before the left wing',before,Y+.03],['Garden',[[-52,-8],[-34.4,-3],[-32.6,-11],[-30.6,-25.4],[-26.6,-34.4],[-20,-40.4],[-22,-47],[-34,-44],[-42,-31],[-54,-20]],.03],['Strip between the rings',[[-29.4,61.6],[19,61.6],[19,66.6],[-26,68.4],[-28.6,66]],.03],['Verge',[[29.6,60],[36,50],[36,38],[33.2,13],[29.4,-5],[31,-22],[44,-16],[46,60],[40,72]],.03],['Bank at the far end',[[-20,-40.4],[-12,-43],[-2.6,-43.2],[8,-39.4],[18.2,-30.4],[25.4,-18.8],[31,-22],[26,-40],[8,-52],[-14,-50]],.03]] as [string,P2[],number][];for(const [name,edge,y] of lawns)sheet(s,grass,edge,y,name)
 standing(s,f,'rio',lawns.map(l=>[l[1],l[2]] as const),{reach:6,most:60000,tall:1.15,leaves:1.4,tint:[.92,.90,.95],worn:(x,z)=>x<-34.2&&z>-8?0:.35*Math.exp(-(((x+33)/.7)**2))})
 sheet(s,gravel,[[-49,46],[-34.2,46],[-33.4,50.6],[-32.2,56.6],[-36,59.6],[-49,59.6]],Y,'Forecourt');level(k,S,[[-49,-3],[-34.4,-3],[-34.4,46],[-49,46]],Y);bank([[-33.4,-9.5],[-33,5],[-33.1,46],[-33.1,50.6],[-32,56.6],[-35.8,59.8]]);bank([[-49.2,59.6],[-35.8,59.8]]);sheet(s,gravel,[[-33.2,56.4],[-31.6,56.4],[-27.6,60.5],[-27,62],[-26,68.6],[-34,69],[-58,66],[-58,59.4],[-37,59.4]],.04,'Way to the rings');{const L=paint('render',0xc9c5ba),n=before.length;for(let i=0;i<n;i++){const p=before[i],q=before[(i+1)%n];if(p[0]<-46.6&&q[0]<-46.6)continue;const d=Math.hypot(q[0]-p[0],q[1]-p[1]),u=(q[1]-p[1])/d*.075,v=-(q[0]-p[0])/d*.075,h=Y+.075+.012*lot(i,38),l=Y-.02;b.quad(L,[p[0]-u,h,p[1]-v],[p[0]+u,h,p[1]+v],[q[0]+u,h,q[1]+v],[q[0]-u,h,q[1]-v]);b.quad(L,[p[0]+u,h,p[1]+v],[p[0]+u,l,p[1]+v],[q[0]+u,l,q[1]+v],[q[0]+u,h,q[1]+v]);b.quad(L,[q[0]-u,h,q[1]-v],[q[0]-u,l,q[1]-v],[p[0]-u,l,p[1]-v],[p[0]-u,h,p[1]-v])}}level(k,A,[[-57,-7],[-52,-8],[-54,-20],[-42,-31],[-34,-44],[-22,-47],[-22,-51],[-37,-48.6],[-46,-34],[-60,-20]],.04)
 level(k,paint('concrete',0xb7a78f),[[19,60.6],[28,60.6],[30.4,63],[34,74],[19,70],[19,66.6]],.02);yield
 const west=[[-57,69.4],[-62,80],[-43.7,160.5],[-31.3,167.3],[-16.8,168.4],[25.6,152.3],[37.7,143],[40.4,123.8],[39,105],[34,75.4],[19,70.4]] as const
 sheet(s,sanded({colour:0xc9a582,ridden:.85,damp:.35,big:1.4}),west,.022,'The western ring');/* It is open where the lane to the show ring leaves it, and two leaves of a gate stand against the posts. */bent(k,[[20.4,70.87],west[10],...west.slice(0,10),[25.9,72.7]],-1);for(const [x,z,s] of [[20.4,70.87,-1],[25.9,72.7,1]] as const){const W=paint('timber',0xe6e2d6);for(let i=0;i<4;i++)b.bar(W,[x,.28+.27*i,z],[x+s*.35,.24+.27*i,z+2.55],.035,.09,false);for(const t of [0,.5,1])b.bar(W,[x+s*.35*t,.12,z+2.55*t],[x+s*.35*t,1.22-.04*t,z+2.55*t],.05,.09);b.bar(W,[x,.28,z],[x+s*.35,1.05,z+2.55],.03,.08,false)}bent(k,[[36.6,97.8],[-54.4,113.4]],1,0x8a7a68)
 // ---- the rail, and on it the printed cloth of the week ----
 const NW=at(-32.4,50),HS=at(-32.2,4),MID=at(-32.3,33),NE=at(-29.4,-24.8),E0=at(-12.3,-41.6),SE=at(17.2,-29.1),SW=at(34.5,51),G1=at(28,60),way=walk(f),all=way.length,gap=(d:number)=>{const p=way.at(d);return [p.x,p.z,Math.atan2(-p.along[1],p.along[0])] as const}
 rail(k,f,.4,NW-6);wicket(k,...gap(NW-4.7),2.5);rail(k,f,NW-3.4,MID-1.1);wicket(k,...gap(MID),2.0);rail(k,f,MID+1.1,G1-.2);rail(k,f,at(19,60),all-.3,false)
 clippedHedge(g,f,NW-3,MID-1.3);clippedHedge(g,f,MID+1.3,NE-12,.8,.6);if(!low)clippedHedge(g,f,NE,E0+8,.95,.8);yield
 // Cloth with the names of the houses, laced to the posts on the side of the sand: navy, green, white.
 const firm=(i:number,worn=0)=>{const [n,paper,ink]=([[0,blue,'#eef0f2'],[1,'#0f5a45','#f1f3ee'],[3,blue,'#eef0f2'],[2,'#eceae3',blue],[0,'#0f5a45','#f1f3ee'],[1,blue,'#eef0f2']] as [number,string,string][])[((i%6)+6)%6];return plain(n,paper,ink,768,128,worn)},cloth=(from:number,to:number,o:number,skip:(i:number)=>boolean)=>{const n=max(1,round((to-from)/4.7)),w=(to-from)/n;for(let i=0;i<n;i++)if(!skip(i))boards(k,f,{from:from+i*w+.03,to:from+(i+1)*w-.03,h:.80,y:.16,wide:w,out:-.045,thick:.02,back:0x22304f,face:()=>firm(i+o,1+(i*5+o)%3)})}
 cloth(NW+.5,MID-1.3,0,()=>false);cloth(MID+1.3,HS+4,3,i=>i===4);cloth(HS+6,NE,2,i=>i===2||i===3);cloth(NE,E0,1,i=>i%5===4);cloth(E0,SE,4,i=>i===3);cloth(SE,SW,0,i=>i%7===5);cloth(at(17.5,60),all-6,3,i=>i===1);yield
 // ---- the house, its sheets, the poles with the colours of the club ----
 clubhouse(k,g,dine,night);slender(k,aside(s),-45.2,47.3);yield;sheets(k,dine,night);yield
 const poles=Array.from({length:18},(_,i)=>({x:-33.95+.05*(lot(i,31)-.5),z:52.1-3.18*i,h:7.6+.1*lot(i,32),team:i===5||i===12?'BRA':[1,4,8,9,13,16].includes(i)?'':'club',wide:1.2,lean:.22*(lot(i,33)-.5),pole:0xe8e8e3})),flags=standards(k,poles,.26,{club})
 for(const [x,z,a] of [[-43.9,48.4,.06],[-41.7,48.2,-.04],[-39.5,48.3,.05],[-37.4,48.1,-.03],[-42.9,47.0,.02],[-40.8,46.9,.08],[-38.5,46.8,-.05],[-36.4,46.9,.03]] as const)slatted(k,x,z,a,1.95,Y);drum(aside(s),-42.5,52.1,Y,1.62,1.02,low);for(let i=0;i<14;i++){const p=(q:number):P2=>[-42.5+1.95*cos(q*6.2832/14),52.1+1.8*sin(q*6.2832/14)];g.row(p(i),p(i+1),{leaf:'fern',h:.24,wide:.5,thick:4,cards:7})}for(let i=0;i<16;i++){const x=-46.4+8.6*lot(i,33),z=49.6+8.6*lot(i,34);if(Math.hypot((x+42.3)/4.1,(z-53.9)/4.4)<1)g.row([x,z],[x+.4,z+.3],{leaf:i%2?'croton':'strap',h:.45,wide:.6,thick:6,y:Y})}
 for(let i=0;i<(low?24:34);i++){const z=-2+58*lot(i,35),x=z>47?-45+10*lot(i,36):-34.0-.3*lot(i,36);k.person(x,Y+.02,z,false,PI/2+(lot(i,37)-.5)*(z>47?4:.9))}yield
 // ---- between the rings: the awnings of the stables, the wall of diodes, the portal of the gate ----
 for(const [x,z,w,c,a] of [[-15.6,64.2,4.4,0x27357e,.06],[-6.6,64.5,4.5,0x2b3a86,-.05],[1.8,64.3,4.8,0x2f62a4,.03],[10.6,64.8,4.7,0x2a86ae,-.04],[15.9,68.0,4.2,0x2c4f9c,.1],[-52,66.6,4.6,0x26418f,.5]] as const)toldo(k,x,z,a,w,c,dine)
 const wall=screen(k,{x:-21.4,z:63.6,yaw:PI-.12,w:5.6,h:3.2,y:3.5,side:.25,over:.3,under:.4,cloth:0x1a1c1f});portal(k,23.2,60.9,0,5.6,4.4)
 for(let i=0;i<(low?30:44);i++){const x=-24+40*lot(i,41),z=60.9+2.3*lot(i,42);k.person(x,-.07,z,false,PI+(lot(i,43)-.5)*1.4)}for(const [x,z,a] of [[19.4,61.6,2.9],[18.6,62.5,2.6],[27.4,62.2,-2.8],[28.6,63.4,-2.4],[21.4,69,.6],[25.4,71,2.2],[24.6,72,5.1]] as const)k.person(x,z>71.5?-.07:.02,z,false,a)
 // ---- right: the low house of the jury at the rail with its tiles, a camera on its scaffold, crates and a cool box behind the hedge ----
 juryHouse(k,28.4,-12.6,-PI/2+.28,plain(2,'#f1efe8',blue))
 const hung=plain(0,blue,'#eef0f2',384,256),green=plain(1,'#0f5a45','#f1f3ee',384,256);tower(k,{x:36.9,z:20.6,yaw:-PI/2,w:2.4,d:2.2,decks:[2.4],skirt:0x0f5a45,signs:[green,undefined,undefined,green],crew:[[.3,.3,0],[-.5,.1,.3]]});tower(k,{x:-16.4,z:-45.4,yaw:.3,w:2.2,d:2.2,decks:[2.8],skirt:0x1c2a50,signs:[hung,undefined,undefined,hung],crew:[[.1,.3,0]]})
 genset(k,{x:38.6,z:29,yaw:-PI/2,colour:0x4d6f58,long:3.4,high:2.05});genset(k,{x:37.8,z:44.6,yaw:-PI/2+.05,colour:0xb9b4a8,long:2.6,high:1.5});loos(k,{x:38.2,z:36.6,yaw:-PI/2,n:3,colour:0x2f5f8c})
 // ---- the other ring: the hall, whoever warms up, the fences to school over ----
 hall(k,-55.4,133.4,1.813);t.practice([[-6,92,.4,1.3],[6,86,-.3,1.1],[14,104,.1,1.25],[-24,99,1.3,1.0],[-16,128,.5,1.2],[6,136,-.2,1.05]]);for(let i=0;i<(low?9:16);i++)k.person(-40+66*lot(i,51),.02,82+66*lot(i,52),false,6.28*lot(i,53));yield
 herd(far,[[-16,98,19,12,.2,4.9,.1],[-13,99,15,9,.2,3.4,2.2],[-22,98,17,13,.1,3.2,4.0],[-10,136,30,19,-.25,-3.3,1.2],[-6,134,25,15,-.25,5.0,3.6],[0,132,19,12,-.2,-1.6,5.2]].slice(0,low?3:6).map(([x,z,a,c,yaw,v,p],i)=>({x,y:.03,z,yaw:0,coat:lot(i,61),gait:Math.abs(v)>4?'canter' as const:Math.abs(v)>2?'trot' as const:'walk' as const,track:{x,z,a,b:c,yaw,speed:v,phase:p}})))
 // ---- the road through the garden with its cars, the avenue with the lorries that brought the horses ----
 const left:Parked[]=[];for(let i=0;i<(low?7:19);i++){const u=i/19,x=-38.4+19*u,z=-37.6-10*sin(u*1.35);left.push({x:x-1.6,z:z-6.4-1.2*u,yaw:.75+.5*u+(lot(i,70)<.3?PI:0),y:.04})}
 for(const [x,z,l,c] of [[53.6,88.6,9.4,0xd9d7cf],[52.0,77.6,8.6,0x3e5f8a],[50.6,66.8,9.8,0xe2e0d8]] as const)haulier(k,{x:x+sin(-.13+PI)*(l/2-2.6),z:z+cos(-.13+PI)*(l/2-2.6),yaw:-.13+PI,long:l-2.4,colour:0xdedcd2,cab:c});for(let i=0;i<(low?6:17);i++)if(lot(i,74)<.86)left.push({x:56.4-i*.62+.1*lot(i,75),z:84-i*5.7,yaw:PI-.12});cars(s,left,.02,130)
 // ---- in the ring: pots with areca, red ti and ferns where the course of the day leaves room (real/pots.ts) ----
 const spots=heapsOf(s.c).map(h=>[h.x,h.z] as const)
 const sway=palms(s,stems.map(q=>({...q,dark:q.kind==='coconut'?.40:q.kind==='royal'?.24:0,tint:night?[.62,.82,.45] as const:undefined})));masts(sc,floods.rio.list.map(({x,z,h,aim,kelvin})=>({x,z,h,aim,white:kelvin,uneven:.9,pole:'lattice' as const,foot:.46,neck:.36,colour:0xc6cacb,lamps:{cols:6,rows:4,gap:[1.06,.94] as const,size:.66},dead:x<0?[9]:[20]})),{lit:night,low});yield
 // ---- who works here on a Saturday: two cameras, the crew with its poles in the bend, a judge at the gate ----
 const kit:Put[]=[],e=edge(f),by=(x:number,z:number,d:number,turn=0)=>e.at(at(x,z),d,turn);tv(k,kit,...by(33.6,30,-1.5,.2),3,{kind:'camera',shade:true});tv(k,kit,...by(-26.6,-31,-1.4,-.3),7,{kind:'camera',alone:true});crewCorner(k,kit,...by(-21,-37.2,-1.7,.2),5,{people:4,poles:[0xf4f4f1,0x1f4c9a],barrow:true});crewCorner(k,kit,...by(-32.2,13,-1.5,-.1),9,{people:3,barrow:false});press(k,kit,...by(-28.6,58.4,-1.2,.2),3,3);steward(k,kit,...by(17.6,60,1.1,.3),4,{shade:0xefefe9})
 for(const [x,z] of [[-32.2,30],[33.9,38],[25.4,-14],[-8,-41.7]] as const)mike(k,...by(x,z,-.5));for(const [x,z] of [[33.2,26],[-30.4,-18]] as const)remote(k,...by(x,z,.14),1.0,x);for(const [x,z,yaw] of [[18.4,61.8,2.8],[-35,58.4,2.2]] as const)speaker(k,kit,x,z,yaw);tap(kit,33.2,-3.6,-1.2);gear(s,kit);const inside=(x:number,z:number,d:number,r:number,h:number)=>{const [a,c]=by(x,z,d);return {x:a,z:c,r,h}}
 end('Sociedade Hípica');g.end();t.end()
 // From the cars in the garden to the house and back, along the poles.
 strolls(sc,[{way:Array.from({length:9},(_,i)=>[-37.6+18.6*i/8,-41.4-10*sin(i/8*1.35)] as const),y:.03,n:6,wide:.7}],{low,seed:23})
 const air=aloft(s,'rio')
 return {screens:[wall],step:q=>{sway?.(q[0]/120);flags(q[0]);air(q[0])},things:[inside(33.6,30,-1.5,1,2),inside(-26.6,-31,-1.4,.9,1.8),inside(-21,-37.2,-1.8,2.7,1.6),inside(-32.2,13,-1.6,2.4,1.6),inside(-28.6,58.4,-1.2,1.6,1.7),...spots.map(([x,z])=>({x,z,r:1.4,h:1.2}))]}
}}
