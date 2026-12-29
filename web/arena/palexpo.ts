// Palexpo, Geneva: hall 4 as it stands for the show in December, with the long stand reaching into hall 5.
//
// The ring is that of the course plans of 2026. Where the stands, the terraces with the tables, the gate and the
// screen are was read off the plan the show publishes of its hall, and how high they are off two photos of 2024 whose
// cameras were worked out: arenas/real/geneva/venue.md. Metres of the game: x to the right of a rider who comes in,
// z towards the gate. The long stand is on his right, the tables are on his left.
import {floorAt} from '../../content/small'
import * as T from 'three'
import type {LampOf} from '../engine/render/lamps'
import {group,rand} from '../mesh'
import {Body,type P3} from './body'
import {gateFirs,pond} from './palexpo-pond'
import {turfBlades,turfPaint} from './laid-turf'
import {board,boards,cloths,fittings,flags,head,nations,plain,type Board} from './palexpo-signs'
import {strolls} from './real/passing'
import {tables} from './palexpo-tables'
import {hang} from './real/drapes'
import {Face} from './joinery'
import {ledSheet} from './real/led'
import {array,head as lampCase,lit,truss,type Burning} from './real/rig'
import {hallScreen} from './real/screen'
import {cable,gear,press,remote,speaker,tv,type Put} from './real/ringside'
import type {Built,Stage} from './real/stage'
import {atHome,yard} from './real/yard'
import type {Work} from './parts'
import {tribune,type Block,type P2} from './real/tribune'
import {paint,settle} from './surfaces'

const {PI,sin,cos,hypot,abs,round,max}=Math
// The grey of everything that was built for the show: the wall of the ring, terraces, portals.
export const grey=()=>paint('canvas',0x6c7580),steel=()=>paint('steel',0x23252a),drape=0x060608
const black=()=>paint('canvas',drape),rail=1.28
// The hall between its curtains, and the line where hall 5 begins: from there up to the roof stands a pale wall.
const room={x0:-57.6,x1:57.4,z0:-57.4,z1:75},border=37,under=14.2,deck=21.9,chord=18

export const palexpo={fair:null,whole:function*(asked:Stage):Generator<undefined,Built,undefined>{
 const s=atHome(asked,8)
 const {root,low}=s,b=new Body(),hall=group(root),r=rand(2612)
 hall.name='Hall in Palexpo'
 const o=floorAt(s.site).outline!
 // ---- The stands
 const front=29.1,up=.2
 const from=(z:number)=>(z+25.6)/80.4,way=(z:number,row:number,last:number)=>({from:from(z)-.018,to:from(z)+.018,row,last})
 const blocks:Block[]=[
  // The long side: thirteen rows, a gangway, and seventeen more behind it.
  {front:[[front,-25.6],[front,54.8]],back:[[front+13*.8,-25.6],[front+13*.8,54.8]],y:rail+.02,rows:13,rise:up,stairs:[-15.8,-2.6,12.6,28.4,44].map(from),holes:[-9.2,5,20.5,36.2].map(z=>way(z,8,12)),full:(t,row)=>row<1?.7:.95,shade:.95,rail:'bars'},
  {front:[[front+13*.8+1.3,-25.6],[front+13*.8+1.3,54.8]],back:[[front+31*.8+.5,-25.2],[front+31*.8+.5,54.8]],y:rail+13*up+.1,rows:17,rise:up+.012,stairs:[-15.8,-2.6,12.6,28.4,44].map(from),holes:[-9.2,5,20.5,36.2,49.6].map(z=>way(z,0,3)),full:(_t,row)=>row>14?.8:.955,shade:(_t,row)=>.92-.014*row,wall:drape,cheeks:[true,true]},
  // The far end, in dark green.
  {front:[[-20.2,-36.7],[19.6,-36.7]],back:[[-20,-54.5],[22,-54.5]],y:rail+.02,rows:22,rise:.215,stairs:[.04,.17,.56,.97],wide:1.7,holes:[{from:.33,to:.37,row:3,last:6},{from:.77,to:.81,row:3,last:6},{from:.60,to:.64,row:14,last:17}],full:(_t,row)=>row>19?.7:.93,shade:.86,rail:'bars',cheeks:[true,true]},
  // Under the screen: the riders and those who came with them.
  {front:[[-19.9,61.5],[11.9,61.5]],back:[[-19.9,67.7],[11.9,67.7]],y:.95,rows:8,rise:.36,stairs:[.02,.19,.98],full:.9,shade:.8,rail:'bars',cheeks:[true,true]}
 ]
 tribune(s,b,blocks,{seat:0x243b33,step:0x3d3f42,riser:0x2e3033,stair:0xb3a193,nose:0xc2b8ae,cheek:0x15161a,whole:2})
 // The gangway between the two halves, and who walks along it.
 strolls(s.sc,[{way:[[front+13*.8+.62,-24.6],[front+13*.8+.66,15],[front+13*.8+.62,53.6]],y:rail+13*up-.19,n:12,wide:.3}],{low,seed:1926})
 b.quad(paint('concrete',0x3d3f42),[front+13*.8,rail+13*up-.2,54.8],[front+13*.8+1.3,rail+13*up-.2,54.8],[front+13*.8+1.3,rail+13*up-.2,-25.6],[front+13*.8,rail+13*up-.2,-25.6])
 yield
 // ---- The wall of the ring: grey boards as high as a chest, artificial grass at its foot
 const wall=grey(),cap=paint('steel',0x4d5056),turf=turfPaint(0x263a1f),blades:[number,number,number,number][]=[],q_=rand(52)
 const side=(i:number)=>{const [a,c]=[o[i],o[(i+1)%o.length]],l=hypot(c[0]-a[0],c[1]-a[1]),u:P2=[(c[0]-a[0])/l,(c[1]-a[1])/l];return {a,c,l,u,n:[-u[1],u[0]] as P2}}
 for(let i=0;i<o.length;i++){
  const {a,c,l,u,n}=side(i),inward=n[0]*(0-a[0])+n[1]*(12-a[1])>0?1:-1,p=(t:number,y:number,d:number):P3=>[a[0]+u[0]*t+n[0]*d*inward,y,a[1]+u[1]*t+n[1]*d*inward]
  // The gate is open, and so are the first metres left of it.
  const gaps:[number,number][]=i===o.length-1?[[0,5.9]]:[],parts:[number,number][]=[];let t=0;for(const [g,h] of gaps){if(g>t)parts.push([t,g]);t=h}parts.push([t,l])
  for(const [e,f] of parts){
   const k=low?1:max(1,round((f-e)/3.1));for(let j=0;j<k;j++){const A=e+(f-e)*j/k,B=e+(f-e)*(j+1)/k,q=1-.05*((j*7)%3);b.hue=[q,q,q];b.leaf(wall,p(A,0,0),p(B-(low?0:.012),0,0),p(B-(low?0:.012),rail,0),p(A,rail,0));b.hue=undefined}
   b.leaf(cap,p(e,rail,0),p(f,rail,0),p(f,rail,-.16),p(e,rail,-.16))
   // Turf from the roll, laid in lengths that never end in one line, and sand kicked over its edge.
   const E=i===o.length-1?e+1.2:e,m=low?max(1,round((f-E)/6)):max(1,round((f-E)/.8)),wide=(j:number)=>.47+.055*sin(j*1.9+i*2.3)+.05*sin(j*.63+i)+(j%4===0?.05:0)
   for(let j=0;j<m;j++){const A=E+(f-E)*j/m,B=E+(f-E)*(j+1)/m,x=wide(j),y=wide(j+1);b.leaf(turf,p(A,.034,.01),p(B,.034,.01),p(B,.030,y-.07),p(A,.030,x-.07));b.leaf(turf,p(A,.030,x-.07),p(B,.030,y-.07),p(B,.002,y),p(A,.002,x))
    if(!low)for(let n_=0;n_<22;n_++){const t=q_(),rim_=n_%3>0,wd=x+(y-x)*t,d=rim_?wd*(1-.16*q_()):wd*q_(),[X,,Z]=p(A+(B-A)*t,0,d);blades.push([X,Z,d>wd-.07?.004+.026*(wd-d)/.07:.030,rim_?1:0])}}
  }
 }
 if(!low)root.add(turfBlades(0x263a1f,blades,626))
 yield
 tables(s,b,{rail,grey:paint('render',0x4c4e53),steel:steel()})
 yield
 corners(s,b)
 const lit_=shining(),gate=gateway(b,lit_,low)
 stage(s,b,lit_)
 yield
 shell(b,low)
 roof(b,low)
 const glow=tubes(),lights_=lights(b,low,glow.add)
 const cube=cage(b,low)
 b.into(hall);settle(hall,{cell:low?0:46})
 hall.traverse(m=>{m.castShadow=false})
 yield
 const ripple=pond(s,b,{rows,high:high-.75})
 yield
 const works=yard(s,8),G:Put[]=[],feet=atWork(works.k,G);works.end();gear(s,G)
 yield
 // ---- Everything printed
 const led=ledSheet([board,fittings,head,flags,cloths,plain],{metres:24,gain:.62})
 // Boards along a side: where each begins, seen from the ring.
 const put=(kind:Board,x0:number,z0:number,x1:number,z1:number)=>{const [at,long]=boards[kind],l=hypot(x1-x0,z1-z0),u=[(x1-x0)/l,(z1-z0)/l];led.strip([[x0,z0],[x0+u[0]*long,z0+u[1]*long]],{y:.30,h:.72,row:0,from:at,gain:.92})}
 const d=.03,list:[Board,number][]=[['green',-24],['yellow',-14.6],['dark',-6.2],['red',2.4],['green',12],['white',23.5],['green',33.6],['red',45.2]]
 for(const [k,z] of list)put(k,27.5-d,z,27.5-d,60)
 for(const [k,x] of [['green',12.6],['white',3.2],['red',-5.2],['green',-13.2]] as const)put(k,x,60-d,-60,60-d)
 for(const [k,x] of [['red',-16],['green',-8.6],['white',.6],['dark',8.4]] as const)put(k,x,-35+d,60,-35+d)
 for(const [k,z] of [['green',50.6],['white',40.5],['yellow',31.4],['green',22.8],['red',12.4],['white',3.1],['green',-7.2],['dark',-17.6]] as const)put(k,-27.5+d,z,-27.5+d,-60)
 // The gate with its name, the wall behind the winners, the clocks on green posts.
 led.strip([[gate.x1,gate.z],[gate.x0,gate.z]],{y:gate.h-.94,h:.92,row:1,metres:12,from:.0,gain:.85})
 led.strip([[19.4,63.3],[12.9,63.3]],{y:1.5,h:2.1,row:1,metres:12*1.3,from:7*1.3,gain:.85})
 for(const [x,z,a] of clocks){const c=cos(a)*.36,q=sin(a)*.36;for(const e of [1,-1])led.strip([[x-c*e+sin(a)*.09*e,z+q*e+cos(a)*.09*e],[x+c*e+sin(a)*.09*e,z-q*e+cos(a)*.09*e]],{y:2.62,h:.72,row:1,metres:12*.72,from:6*.72,gain:1.1})}
 // The great screen in its green frame: a head with the name, two cheeks and a foot.
 const {x,y0,y1,z,w}=big,S=screen_
 led.strip([[x+w/2,z],[x-w/2,z]],{y:S.y+S.h/2+.4,h:y1-(S.y+S.h/2+.4),row:2,metres:w,gain:.5})
 led.strip([[x+w/2,z],[x-w/2,z]],{y:y0,h:S.y-S.h/2-.12-y0,row:5,gain:.5});led.strip([[x+w/2,z],[x-w/2,z]],{y:S.y+S.h/2+.12,h:.28,row:5,gain:.5})
 for(const k of [-1,1])led.strip(k<0?[[x+w/2,z],[x+S.w/2+.12,z]]:[[x-S.w/2-.12,z],[x-w/2,z]],{y:S.y-S.h/2-.12,h:S.h+.24,row:5,gain:.5})
 // Flags from the truss before the pale wall, one for each nation; those of the canton beside the screen; the white cloth and two of Switzerland at the far end.
 nations.forEach((_,i)=>{const a=-22.6+i*3.18+.18*sin(i*5.1),h=2.9;led.strip([[border-1.1,a],[border-1.1+.10*sin(i*3),a+2]],{y:10.45,h,row:3,metres:nations.length*2,from:i*2,gain:.045,hang:.16+.05*sin(i*7.1)})})
 for(const X of [9.9,-13.6])led.strip([[X,72.6],[X-3,72.6]],{y:10.4,h:3,row:4,metres:16*3/5,from:10*3/5,gain:.17,hang:.2})
 led.strip([[27.9,64.2],[23.2,64.2]],{y:7.9,h:6.7,row:4,metres:16,gain:.5,hang:.07})
 led.strip([[-6.6,-56.6],[-1.6,-56.6]],{y:9.6,h:6.7*5/4.7,row:4,metres:16*5/4.7,gain:.5,hang:.07})
 for(const X of [-13.2,3])led.strip([[X,-56.6],[X+2.7,-56.6]],{y:10.6,h:2.7,row:4,metres:16*2.7/4,from:5*2.7/4,gain:.3,hang:.2})
 s.sc.add(led.build(),lit_.mesh());if(!low)s.sc.add(glow.mesh())
 lit(s.sc,lights_.burning)
 const things=[...(s.floor.stands??[]).map(([a,q,k])=>({x:a,z:q,r:k,h:k>5?.2:1.9})),...feet.map(([x,z,r])=>({x,z,r,h:1.8})),...gateFirs.map(([x,z,h])=>({x,z,r:.24*h,h}))]
 return {
  things,step:q=>{led.tick(q[0]/120);ripple(q[0]/120)},
  screens:[{x:S.x,y:S.y,z:z-.04,yaw:PI,w:S.w,h:S.h},...cube],
  board:hallScreen({aspect:S.w/S.h,side:.2,bright:1.9,dark:'#0c3322',colour:'#c9a24a',title:'Grand Prix de Genève',crest}),
  show:{
   lamps:lights_.lamps,ground:1.8,ring:[25,44],
   key:{from:[9,42,6],power:3.1,colour:0xfffef9,shadow:1,soft:.09,ring:[27.6,35.2,60.2]},
   fill:{sky:0x33363c,ground:0x979a90,power:.62},mirror:.10,exposure:1.70,most:2.0,fog:{colour:0x2b2f36,density:.0040},black:.020
  }
 }
}}
// ---------------------------------------------------------------- the pieces
// Who works here. The men of the course wait in twos and threes with their backs to the grey wall, on the strip of grass
// at its foot; photographers kneel there too. The cameras stand behind the wall, one on each long side and one at an end.
function atWork(k:Work,G:Put[]):[number,number,number][]{
 const feet:[number,number,number][]=[],r=rand(1313)
 const wait=(x:number,z:number,yaw:number,n:number)=>{for(let i=0;i<n;i++){const d=(i-(n-1)/2)*(.62+.2*r()),a=x+d*cos(yaw),c=z-d*sin(yaw);k.person(a,0,c,false,yaw+.7*(r()-.5),'crew');feet.push([a,c,.34])}}
 wait(27.05,-19.4,-PI/2,3);wait(27.05,17.6,-PI/2,2);wait(27.05,39.4,-PI/2,3);wait(-27.05,19.6,PI/2,3);wait(-27.05,-14.8,PI/2,2);wait(-1.2,-34.55,0,3);wait(9.6,59.5,PI,2)
 for(const [x,z,yaw,seed] of [[27.0,3.2,-PI/2,3],[-26.9,36.4,PI/2,5],[13.6,-34.5,0,8]] as const){press(k,G,x,z,yaw,1,seed);feet.push([x,z,.5])}
 tv(k,G,28.45,30.2,-PI/2,4,{kind:'camera',alone:true});tv(k,G,28.45,-9.4,-PI/2-.2,7,{kind:'tripod',alone:true});tv(k,G,-6.6,-35.75,.1,9,{kind:'camera',alone:true})
 for(const [x,z,yaw] of [[27.58,11.2,-PI/2],[-27.58,3.8,PI/2],[-27.58,46.2,PI/2],[4.4,-35.08,0],[-10.2,60.08,PI]] as const)remote(k,x,z,yaw,rail+.01,x+z)
 speaker(k,G,28.3,-23.8,-PI/2-.4,1.7);cable(k,[[28.6,29.2],[28.7,20],[28.6,8],[28.65,-8.6]],{seed:4});return feet
}
// Clocks on green posts at the edge of the ring: x, z and which way they look.
const clocks:[number,number,number][]=[[19.0,59.55,PI],[-27.0,51.9,PI*.75],[26.9,-24.2,-PI*.75],[-19.4,59.55,PI]]
// The frame of the screen, and the picture in it.
const big={x:-3.7,y0:4.6,y1:16.2,z:69.6,w:17.9},screen_={x:-3.7,y:9.05,w:14.2,h:6.6}
// Quads that shine by themselves, a colour for every corner: rooms behind an opening that no lamp of the hall reaches.
function shining(){
 const p:number[]=[],c:number[]=[]
 return {quad:(q:readonly P3[],k:readonly P3[])=>{for(const i of [0,1,2,0,2,3]){p.push(...q[i]);c.push(...k[i%k.length])}},
  mesh:()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));m.name='Lit rooms';return m}}
}
type Shine=ReturnType<typeof shining>
// Where the horses come in: a grey portal as wide as a street with the name of the show in white letters, a curtain drawn to both sides,
// and behind it the white room with photographs on its walls through which they come from the warm-up (0036, 0055).
function gateway(b:Body,lit_:Shine,low:boolean){
 const x0=19.8,x1=25.5,z=60.02,h=5.0,w=.62,m=paint('canvas',0x8b8f94),seam=paint('render',0x43464a),dark=black(),cloth=paint('canvas',0xa3a8ae),foot=paint('steel',0x2b2d30)
 for(const x of [x0+w/2,x1-w/2]){b.slab(m,x,h/2-.5,z+.55,w,h-1,1.06);b.slab(foot,x,.03,z+.53,w+.10,.06,1.16);b.slab(seam,x,2.44,z+.018,w,.012,.006,'kbtlr')}
 b.slab(m,(x0+x1)/2,h-.48,z+.55,x1-x0,1,1.06);b.slab(foot,(x0+x1)/2,h+.03,z+.55,x1-x0+.06,.05,1.12)
 // It stands against a frame of truss, weighted with blocks, and two lamps on arms light its head.
 if(!low){for(const x of [x0+.35,x1-.35])truss(b,foot,[x,0,z+1.35],[x,h+.35,z+1.35],.32,{low,tube:.026});truss(b,foot,[x0,h+.20,z+1.35],[x1,h+.20,z+1.35],.32,{low,tube:.026})
  for(const x of [x0+1.5,x1-1.5]){b.bar(foot,[x,h+.05,z+.2],[x,h+.42,z-.75],.045,.045);b.slab(foot,x,h+.42,z-.80,.52,.12,.20);lit_.quad([[x-.23,h+.35,z-.88],[x+.23,h+.35,z-.88],[x+.23,h+.35,z-.72],[x-.23,h+.35,z-.72]],[[1.6,1.6,1.55]])}}
 // The curtain: gathered at the posts, a pelmet of it over the opening.
 hang(b,cloth,[x0+w+.012,z+.46],[x0+w+.80,z+.46],.03,h-1,{pitch:.13,deep:.15,seed:3});hang(b,cloth,[x1-w-.96,z+.46],[x1-w-.012,z+.46],.03,h-1,{pitch:.15,deep:.13,seed:8})
 // Behind the portal the way is as wide as the portal is outside, so that a groom has room beside a horse. Its walls are white cloth on
 // frames, brighter where a tube hangs before them, and they grow dim towards the warm-up.
 const back=z+1.08,end=z+17,H=4,n=low?3:8,k=(t:number,v:number):P3=>{const e=(.62-.34*t)*(.72+.28*v)*(1+.10*cos(t*n*2*PI));return [e,e*.985,e*.94]}
 for(let i=0;i<n;i++){const a=back+(end-back)*i/n,c=back+(end-back)*(i+1)/n,u=i/n,v=(i+1)/n
  for(const x of [x0,x1]){lit_.quad([[x,0,a],[x,0,c],[x,H,c],[x,H,a]],[k(u,0),k(v,0),k(v,1),k(u,1)]);if(!low)b.slab(foot,x+(x<22?.03:-.03),H/2,c,.03,H,.05)}
  lit_.quad([[x0,H,a],[x1,H,a],[x1,H,c],[x0,H,c]],[k(u,.2).map(q=>q*.55) as unknown as P3,k(v,.2).map(q=>q*.55) as unknown as P3]);lit_.quad([[x0,.012,a],[x1,.012,a],[x1,.012,c],[x0,.012,c]],[[.36-.2*u,.335-.19*u,.30-.17*u],[.36-.2*u,.335-.19*u,.30-.17*u],[.36-.2*v,.335-.19*v,.30-.17*v],[.36-.2*v,.335-.19*v,.30-.17*v]])
  if(i%2===0){const q=(a+c)/2;lit_.quad([[x0+1.6,H-.06,q-.07],[x1-1.6,H-.06,q-.07],[x1-1.6,H-.06,q+.07],[x0+1.6,H-.06,q+.07]],[[2.1,2.1,2.0]])}}
 lit_.quad([[x0,0,end],[x1,0,end],[x1,H,end],[x0,H,end]],[k(.8,0),k(.8,0),k(.7,1),k(.7,1)])
 // Where the hall's black curtain cuts the way off towards the warm-up, white cloth is drawn to one side of it under a pelmet; a groom
 // waits on the other.
 {const Z=z+10.35,fold=(u:number,v:number,y0:number,y1:number,e:number,seed:number)=>{const n=max(2,round(abs(v-u)/(low?.5:.11))),r=rand(seed);let x=u,o=.05,f=e;for(let i=0;i<n;i++){const X=u+(v-u)*(i+1)/n,O=i%2?.05+.03*r():-.05-.03*r(),F=e*(i%2?1:.66+.12*r());lit_.quad([[x,y0,Z+o],[X,y0,Z+O],[X,y1,Z+O],[x,y1,Z+o]],[[f*.7,f*.69,f*.66],[F*.7,F*.69,F*.66],[F,F*.985,F*.94],[f,f*.985,f*.94]]);x=X;o=O;f=F}}
  fold(x0,x0+.30,.03,3.2,.40,5);fold(x1-1.25,x1,.03,3.2,.42,6);fold(x0,x1,3.12,H,.44,7);lit_.quad([[x0+.25,3.10,Z-.06],[x1-1.1,3.10,Z-.06],[x1-1.1,3.14,Z-.06],[x0+.25,3.14,Z-.06]],[[.22,.215,.2]])}
 // The photographs on them: a lawn with its stands, the ring of another year, a horse's neck close to.
 const pic=(x:number,a:number,c:number,sky:P3,mid:P3,ground:P3)=>{const X=x+(x<22?.05:-.05),q=(y0:number,y1:number,u:P3,v:P3)=>lit_.quad([[X,y0,a],[X,y0,c],[X,y1,c],[X,y1,a]],[u,u,v,v]);b.slab(foot,x+(x<22?.03:-.03),1.95,(a+c)/2,.04,1.46,c-a+.08);q(1.25,1.80,ground,ground.map(v=>v*1.3) as unknown as P3);q(1.80,2.12,mid,mid.map(v=>v*.7) as unknown as P3);q(2.12,2.65,sky.map(v=>v*1.2) as unknown as P3,sky)}
 pic(x1,z+3.2,z+6.0,[.17,.23,.34],[.075,.07,.065],[.055,.095,.035]);pic(x1,z+7.4,z+9.8,[.05,.05,.07],[.22,.06,.045],[.42,.38,.31]);pic(x0,z+3.8,z+6.8,[.30,.33,.36],[.045,.075,.04],[.40,.34,.24]);pic(x0,z+8.2,z+10.6,[.10,.045,.03],[.20,.085,.04],[.055,.03,.02])
 for(const x of [x0,x1])b.leaf(dark,[x+(x<22?-.04:.04),0,back],[x+(x<22?-.04:.04),0,end],[x+(x<22?-.04:.04),H+.05,end],[x+(x<22?-.04:.04),H+.05,back])
 b.leaf(dark,[x0,H+.05,z+1],[x1,H+.05,z+1],[x1,H+.05,end],[x0,H+.05,end]);b.quad(paint('concrete',0x8b8780),[x0+w,.012,back],[x1-w,.012,back],[x1-w,.012,z-.1],[x0+w,.012,z-.1])
 // From the portal to the long stand the grey wall goes on, and over it hangs black cloth from a pipe, so that nobody sees the yard.
 {const A:P2=[x1,z+.3],B:P2=[29.2,z-1.5];b.leaf(grey(),[A[0],0,A[1]],[B[0],0,B[1]],[B[0],1.62,B[1]],[A[0],1.62,A[1]]);b.bar(foot,[A[0],1.64,A[1]],[B[0],1.64,B[1]],.10,.05,false);for(const t of [.33,.67])b.bar(seam,[A[0]+(B[0]-A[0])*t,0,A[1]+(B[1]-A[1])*t],[A[0]+(B[0]-A[0])*t,1.6,A[1]+(B[1]-A[1])*t],.014,.014,false)
  hang(b,paint('canvas',0x101114),[A[0],A[1]+.35],[B[0]+.1,B[1]+.35],.05,3.3,{pitch:.34,deep:.12,seed:12,low});b.pipe(foot,[[A[0],3.32,A[1]+.35],[B[0]+.1,3.32,B[1]+.35]],.03,5)}
 return {x0,x1,h,z}
}
// Beside the gate: the stage where the winners stand, and two shallow floors with tables behind it.
function stage(s:Stage,b:Body,lit_:Shine){
 const g=grey(),d=paint('timber',0x2a2b2e),r=rand(77),st=steel()
 b.slab(d,16.1,.5,62.0,7.2,1.0,3.6,'b');b.slab(d,16.1,.62,65.7,7.2,1.24,3.8,'b');b.slab(d,16.1,1.0,69.0,7.2,2.0,2.8,'b')
 for(const x of [12.5,19.75])b.leaf(g,[x,0,60.1],[x,0,70.4],[x,2.6,70.4],[x,1.6,60.1])
 for(const [y,z] of [[1.24,63.9],[2,67.7]] as const){for(const v of [1.02,.55])b.bar(st,[12.6,y+v,z],[19.6,y+v,z],.05,.05,false);for(let i=0;i<=4;i++)b.bar(st,[12.6+i*1.75,y,z],[12.6+i*1.75,y+1.02,z],.05,.05,false)}
 // A roof over the last floor, and a dark box behind.
 b.leaf(g,[12.5,4.5,67.6],[19.8,4.5,67.6],[19.8,4.5,70.6],[12.5,4.5,70.6]);b.leaf(black(),[12.5,1.9,70.5],[19.8,1.9,70.5],[19.8,4.5,70.5],[12.5,4.5,70.5]);b.bar(g,[12.5,4.5,67.6],[19.8,4.5,67.6],.12,.34)
 // In the evening its back wall is lit red from three cans on the floor, over which the lamps of the bar hang (0036).
 {const n=s.low?4:14,wall=(x:number,y:number):P3=>{let e=.10;for(const q of [13.8,16.1,18.4]){const d=(x-q)/(.42+.5*(y-1.9));e+=.95*Math.exp(-d*d)*Math.exp(-(y-1.9)*.42)}return [.21*e,.012*e,.008*e]};for(let i=0;i<n;i++)for(let j=0;j<3;j++){const x=(t:number)=>12.56+7.18*t/n,y=(t:number)=>1.95+2.5*t/3;lit_.quad([[x(i),y(j),70.42],[x(i+1),y(j),70.42],[x(i+1),y(j+1),70.42],[x(i),y(j+1),70.42]],[wall(x(i),y(j)),wall(x(i+1),y(j)),wall(x(i+1),y(j+1)),wall(x(i),y(j+1))])}
  for(let i=0;i<5;i++){const x=13.4+i*1.36,y=3.55+.12*(i%2);b.bar(st,[x,y+.1,69.3],[x,4.5,69.3],.012,.012,false);b.turn(paint('steel',0x191a1c),x,69.3,[[.15,y-.03],[.04,y+.12]],s.low?6:10);lit_.quad([[x-.10,y-.02,69.2],[x+.10,y-.02,69.2],[x+.10,y-.02,69.4],[x-.10,y-.02,69.4]],[[2.2,1.5,.75]])}}
 // The grey wall before them is made of boards two metres long, with a skirting and a rail of steel.
 for(let i=1;i<4;i++)b.slab(paint('render',0x34373c),12.6+i*1.79,1.3,60.115,.014,1.0,.006,'kbtlr')
 for(let i=0;i<30;i++){const k=i%3,y=k<1?1:k<2?1.24:2,z=k<1?62.4+.5*r():k<2?64.6+1.6*r():68.3+1*r();if(k<1&&i>9)continue;s.guests.push({x:12.9+6.5*r(),y,z,yaw:PI+.7*(r()-.5),size:1,width:1,kind:0,shirt:0,phase:r()*6.28,lean:0,shade:.75,row:0,seated:k>0&&r()<.75} as Stage['guests'][number])}
 // The frame of the screen stands on legs behind the riders.
 for(const x of [big.x-big.w/2+.4,big.x+big.w/2-.4,big.x])truss(b,st,[x,0,big.z+.9],[x,big.y1,big.z+.9],.5,{low:s.low,tube:.05})
 const e=paint('render',0x05301d);for(const x of [big.x-big.w/2,big.x+big.w/2])b.leaf(e,[x,big.y0,big.z],[x,big.y0,big.z+.7],[x,big.y1,big.z+.7],[x,big.y1,big.z]);b.leaf(e,[big.x-big.w/2,big.y0,big.z],[big.x+big.w/2,big.y0,big.z],[big.x+big.w/2,big.y0,big.z+.7],[big.x-big.w/2,big.y0,big.z+.7])
}
// Three corners of the ring have a balcony over them.
function corners(s:Stage,b:Body){
 const g=grey(),d=paint('timber',0x2c2d30),st=steel(),r=rand(431),glass=paint('glass',0x4a5560),cloth=paint('canvas',0xc3c6ca),dark=black()
 // A floor at a height over a line of the ground plan, with a parapet towards the ring and people at it.
 const balcony=(line:readonly P2[],back:readonly P2[],y:number,o:{h:number,skirt?:number,glass?:boolean,people:number,sit?:number})=>{
  for(let i=1;i<line.length;i++){
   const [a,c,e,f]=[line[i-1],line[i],back[i],back[i-1]]
   b.leaf(d,[a[0],y,a[1]],[c[0],y,c[1]],[e[0],y,e[1]],[f[0],y,f[1]])
   b.leaf(o.glass?glass:g,[a[0],y+(o.glass?.1:-.5),a[1]],[c[0],y+(o.glass?.1:-.5),c[1]],[c[0],y+o.h,c[1]],[a[0],y+o.h,a[1]]);if(o.glass)b.leaf(g,[a[0],y-.5,a[1]],[c[0],y-.5,c[1]],[c[0],y+.08,c[1]],[a[0],y+.08,a[1]])
   b.bar(st,[a[0],y+o.h,a[1]],[c[0],y+o.h,c[1]],.07,.05,false)
   if(o.skirt!==undefined)b.leaf(dark,[a[0],o.skirt,a[1]],[c[0],o.skirt,c[1]],[c[0],y-.5,c[1]],[a[0],y-.5,a[1]])
   const l=hypot(c[0]-a[0],c[1]-a[1]),n=round(l*o.people),yaw=Math.atan2(0-(a[0]+c[0])/2,12-(a[1]+c[1])/2)
   for(let k=0;k<n;k++){const t=(k+.5+.5*(r()-.5))/n,q=.10+.8*r()*r(),x=(a[0]+(c[0]-a[0])*t)*(1-q)+(f[0]+(e[0]-f[0])*t)*q,z=(a[1]+(c[1]-a[1])*t)*(1-q)+(f[1]+(e[1]-f[1])*t)*q;s.guests.push({x,y,z,yaw:yaw+.8*(r()-.5),size:1,width:1,kind:0,shirt:0,phase:r()*6.28,lean:0,shade:.7,row:0,seated:r()<(o.sit??.3)} as Stage['guests'][number])}
  }
  for(const p of [back[0],back.at(-1)!,line[0],line.at(-1)!])b.bar(st,[p[0],0,p[1]],[p[0],y,p[1]],.18,.18,false)
  // The parapet is made of boards as well, one joint to every metre and a half, under a rail with a groove for the lamps.
  if(!s.low&&!o.glass)for(const [A,B] of [...line.slice(1).map((q,i)=>[line[i],q] as const),[line.at(-1)!,back.at(-1)!],[line[0],back[0]]] as const){const L=hypot(B[0]-A[0],B[1]-A[1]),n=max(1,round(L/1.5)),j=paint('render',0x34373c);for(let i=0;i<=n;i++){const x=A[0]+(B[0]-A[0])*i/n,z=A[1]+(B[1]-A[1])*i/n;b.bar(j,[x,y-.5,z],[x,y+o.h-.04,z],.016,.016,false)}b.bar(j,[A[0],y-.06,A[1]],[B[0],y-.06,B[1]],.03,.02,false);b.bar(st,[A[0],y-.5,A[1]],[B[0],y-.5,B[1]],.10,.09,false)}
  // Its two ends are closed like its front, and one sees how thick the floor is.
  for(const [p,q] of [[line[0],back[0]],[line.at(-1)!,back.at(-1)!]]){b.leaf(o.glass?glass:g,[p[0],y+(o.glass?.1:-.5),p[1]],[q[0],y+(o.glass?.1:-.5),q[1]],[q[0],y+o.h,q[1]],[p[0],y+o.h,p[1]]);if(o.glass)b.leaf(g,[p[0],y-.5,p[1]],[q[0],y-.5,q[1]],[q[0],y+.08,q[1]],[p[0],y+.08,p[1]]);b.bar(st,[p[0],y+o.h,p[1]],[q[0],y+o.h,q[1]],.07,.05,false)}
 }
 // Over the second gate, at the end of the tables.
 const M:P2[]=[[-20.4,60.6],[-28.3,53.2]],N:P2[]=[[-24.2,66.4],[-34,57]]
 balcony(M,N,3.55,{h:1.05,people:2.6,sit:.5})
 {const [a,c]=M,p=(t:number,y:number,q=0):P3=>[a[0]+(c[0]-a[0])*t+.68*q,y,a[1]+(c[1]-a[1])*t-.73*q]
  // That gate stays shut: a pleated curtain between two posts.
  // Its portal stands a foot before the balcony: two broad posts and a head, in boards, on feet of steel (0010).
  {const F=new Face(b,(a[0]+c[0])/2,0,(a[1]+c[1])/2,Math.atan2(.68,-.73)),L=hypot(c[0]-a[0],c[1]-a[1])/2,i0=L*.74,j=paint('render',0x34373c),m=paint('canvas',0x747c86);for(const e of [-1,1]){const [u,v]=e<0?[-L,-i0]:[i0,L];F.box(m,u,v,0,3.02,.02,.42,'b');F.box(st,u-.05,v+.05,0,.06,.0,.50,'b');F.box(j,u,v,1.52,1.534,.42,.424,'k')}F.box(m,-L,L,3.02,3.72,.02,.42,'');for(let i=1;i<6;i++)F.box(j,-L+2*L*i/6-.007,-L+2*L*i/6+.007,3.04,3.70,.42,.424,'k');F.box(st,-L-.02,L+.02,3.72,3.76,.0,.46,'')}
  const q=p(.13,0,-.1),v=p(.87,0,-.1);hang(b,cloth,[q[0],q[2]],[v[0],v[2]],.02,3.02,{pitch:.24,deep:.08,low:s.low,seed:21})}
 // The bar between the far end and the long stand: a deck of glass behind a green clock.
 balcony([[19.9,-37.2],[29.4,-26.6]],[[27,-45.6],[36.6,-33.6]],3.7,{h:1.05,glass:true,people:3.1,sit:.15})
 // The corner towards the tables has none: people stand there on the floor of the hall, close behind the boards.
 for(let i=0;i<(s.low?60:150);i++){const t=-.04+1.06*r(),q=1.0+8.6*r()**1.7,k=.71;s.guests.push({x:-26.2+7.6*t-q*k,y:.5,z:-27.9-7.6*t-q*k,yaw:Math.atan2(30,38)+1.1*(r()-.5),size:1,width:1,kind:0,shirt:0,phase:r()*6.28,lean:0,shade:.72-.03*q,row:0,seated:false} as Stage['guests'][number])}
 // Who stands under them at the rail, a glass in the hand.
 for(const [x0,z0,x1,z1] of [[20.6,-34.6,28.2,-27]])for(let i=0;i<26;i++){const t=r(),q=1.3+2.6*r()*r();s.guests.push({x:x0+(x1-x0)*t+Math.sign(x0+x1)*q*.7,y:.5,z:z0+(z1-z0)*t-q*.7,yaw:Math.atan2(-(x0+x1)/2,40)+.8*(r()-.5),size:1,width:1,kind:0,shirt:0,phase:r()*6.28,lean:0,shade:.6,row:0,seated:false} as Stage['guests'][number])}
 for(const k of [1,-1]){const m=paint('concrete',0x34363a);b.leaf(m,[k*27.9,.5,-25.2],[k*18.4,.5,-35.6],[k*27,.5,-45.6],[k*36.8,.5,-33.4])}
 // The posts of the clocks.
 const green=paint('steel',0x0a4a2c);for(const [x,z,a] of clocks){b.slab(green,x,1.32,z,.09,2.64,.09);for(const e of [-1,1])b.bar(green,[x+cos(a)*.40*e,2.58,z-sin(a)*.40*e],[x+cos(a)*.40*e,3.4,z-sin(a)*.40*e],.05,.16);b.bar(green,[x-cos(a)*.42,3.38,z+sin(a)*.42],[x+cos(a)*.42,3.38,z-sin(a)*.42],.05,.18);b.bar(green,[x-cos(a)*.42,2.6,z+sin(a)*.42],[x+cos(a)*.42,2.6,z-sin(a)*.42],.05,.18)}
}
// Curtains all round, black and in folds, and the floor of the hall.
function shell(b:Body,low:boolean){
 const m=black(),{x0,x1,z0,z1}=room
 b.quad(paint('fibre',0x232427),[x0,-.05,z1],[x1,-.05,z1],[x1,-.05,z0],[x0,-.05,z0])
 const wall=(a:P2,c:P2,y0:number,y1:number)=>hang(b,m,a,c,y0,y1,{pitch:.85,deep:.15,low,steps:3})
 // The long stand runs through under the pale wall; its own curtain hangs behind the last row.
 wall([x1-2.6,-30],[x1-2.6,58],0,15);wall([x1-2.6,58],[border-6,60.6],0,15);wall([border-6,60.6],[border-8.4,66],0,17);wall([x1-2.6,-30],[border,-34],0,15);wall([border,-34],[border-3,z0],0,17)
 wall([border-3,z0],[x0,z0],0,16.5);wall([border-8.4,66],[23,z1],0,17.4);wall([23,z1],[-45,z1],0,17.4);wall([-45,z1],[x0,60],0,17);wall([x0,60],[x0,z0],0,16.5)
 // The pale wall over the opening, from the flags up to the roof.
 const pale=paint('canvas',0xa09a96),n=low?4:22;for(let i=0;i<n;i++){const a=-40+i*106/n,c=-40+(i+1)*106/n,q=1-.05*(i%3===1?1:0);b.hue=[q,q,q];b.leaf(pale,[border,under,a+.02],[border,under,c-.02],[border,deck,c-.02],[border,deck,a+.02]);b.hue=undefined}
 b.slab(paint('steel',0x55524e),border-.06,under-.12,13,.5,.3,106)
}
// The roof of the hall: a deck of ribbed steel on long lattice girders, every one 9.6 m from the next, with purlins
// on them, two great air ducts, and rows of white tubes that stay on during the show at half their light.
function roof(b:Body,low:boolean){
 const rib=paint('sheet',0x5f605e),s=paint('steel',0x4a4d4e),dim=paint('steel',0x42464a),{x0,x1,z0,z1}=room,Z=z0-6
 b.leaf(rib,[x0-4,deck,Z],[x1,deck,Z],[x1,deck,z1+4],[x0-4,deck,z1+4],[0,0,1])
 if(!low){const n=150,w=(x1-x0+4)/n;for(let i=0;i<n;i++){const x=x0-4+i*w;b.quad(rib,[x,deck-.02,Z],[x,deck-.02,z1+4],[x+w*.32,deck-.15,z1+4],[x+w*.32,deck-.15,Z],[0,0,1]);b.quad(rib,[x+w*.32,deck-.15,Z],[x+w*.32,deck-.15,z1+4],[x+w*.68,deck-.15,z1+4],[x+w*.68,deck-.15,Z],[0,0,1])}}
 for(let z=-53;z<z1+2;z+=9.6){
  const a=x0-2,e=border+17,t=.2;b.bar(s,[a,chord,z],[e,chord,z],t,.26,false);b.bar(s,[a,deck-.4,z],[e,deck-.4,z],t,.26,false)
  const n=round((e-a)/4.8);for(let i=0;i<n;i++){const u=a+(e-a)*i/n,v=a+(e-a)*(i+1)/n,m=(u+v)/2;b.bar(s,[u,chord,z],[m,deck-.4,z],.12,.12,false);b.bar(s,[m,deck-.4,z],[v,chord,z],.12,.12,false);if(!low)b.bar(s,[u,chord,z],[u,deck-.4,z],.10,.10,false)}
 }
 for(let x=x0+1.4;x<x1;x+=low?9.6:4.8)b.bar(dim,[x,deck-.28,Z],[x,deck-.28,z1+3],.12,.22,false)
 // Bracing in the plane of the lower chords, in every other bay.
 if(!low)for(let z=-53;z<z1-8;z+=19.2)for(let x=x0+2;x<border;x+=14.4)b.bar(dim,[x,chord+.1,z],[x+14.4,chord+.1,z+9.6],.07,.07,false)
 const tin=paint('zinc',0x7e827a);for(const [x,r] of [[-14.5,.82],[-41,.72],[19,.70],[3.4,.46],[-28.5,.40]] as const){b.pipe(tin,[[x,19.5,Z],[x,19.5,z1+3]],r,low?8:14);if(!low)for(let z=-46;z<z1;z+=9.6){b.pipe(tin,[[x+.6,19.4,z],[x+2.4,19.2,z],[x+2.7,17.6,z]],.17,7);b.turn(tin,x+2.7,z,[[.17,17.65],[.44,17.42],[.44,17.38]],10)}}
}
// The rows of the show: black trusses along the hall with a white bell every few metres, and the red ones for the
// public between them. What one sees and what gives light, both.
const rows=[25.6,18.2,11,3.8,-3.6,-10.8,-18,-25.8],high=15.4
function lights(b:Body,low:boolean,tube:(a:P3,c:P3)=>void){
 const t=paint('steel',0x141518),burning:Burning[]=[],lamps:LampOf[]=[],r=rand(5150)
 for(const [i,x] of rows.entries()){
  truss(b,t,[x,high,-40],[x,high,66],.5,{tube:.045,low,bay:1.1,three:true})
  if(!low)for(let z=-36;z<66;z+=9.6)b.bar(t,[x,high+.2,z],[x,chord,z],.02,.02,false)
  for(let j=0;j<24;j++){
   const z=-37.6+j*4.35+.7*(r()-.5)+(i%2)*1.7,X=x+.5*(r()-.5),aim:P3=[X*.86,0,z*.95+1],over=z>-36&&z<61
   burning.push({at:[X,high-.75,z],aim,size:.19*(.85+.4*r()),colour:[.93,.96,1],halo:1.5,power:(over?1.15:.8)*(.35+.95*r()*r()),disc:true})
   if(!low)b.turn(t,X,z,[[.05,high-.3],[.10,high-.42],[.24,high-.66],[.24,high-.72]],8);
   // Between the bells hang moving heads that are dark this evening, and lamps for the theatre nobody has turned on.
   if(!low&&r()<.62){const q=z+1.5+1.4*r();lampCase(b,t,[X,high-.62-.2*r(),q],[X+6*(r()-.5),0,q+7*(r()-.5)],.17+.07*r())}
   if(over&&j%2===i%2&&(i%2<1||i===rows.length-1))lamps.push({at:[X,high-.8,z],aim:[X*(i?.9:.72)*(i===rows.length-1?.8:1),0,z],power:1.4,beam:i&&i<rows.length-1?62:46,field:i&&i<rows.length-1?92:64,spill:.012,kelvin:6050,size:.7})
  }
 }
 // Along the pale wall hangs a last row of bare lamps, bright to all sides, and the wall has its light from them.
 for(let i=0;i<20;i++){const z=-31+i*4.6;burning.push({at:[30.4,high-1.35,z],size:.20,colour:[.97,.98,1],halo:2.4,power:1.25});if(!low)b.turn(t,30.4,z,[[.05,high-.3],[.14,high-.5],[.15,high-1.05]],7);if(i%3===1)lamps.push({at:[30.4,high-1.35,z],aim:[border,high+3.2,z],power:.21,beam:110,field:170,spill:0,kelvin:6050,size:.5})}
 truss(b,t,[30.4,high,-34],[30.4,high,60],.5,{tube:.045,low,bay:1.1,three:true})
 // The tubes of the hall, in long broken rows from wall to wall.
 if(!low)for(let z=-48;z<72;z+=9.6)for(let x=room.x0+3;x<border-2;x+=1.9)if(r()<.62)tube([x,chord-.2,z],[x+1.5,chord-.2,z])
 if(!low)for(const x of [-34.6,-20.8,-7.2,7.4,21.6])for(let z=-52;z<72;z+=1.9)if(r()<.86)tube([x,chord-.42,z],[x,chord-.42,z+1.5])
 const red:[number,number,number]=[1,.235,.275]
 const wash=(at:P3,aim:P3,power:number,tint=red,show=true,beam=40,field=70)=>{if(show)burning.push({at,aim,size:.16,colour:[1,.22,.08],halo:2.6,power:.8});lampCase(b,t,at,aim,.26);lamps.push({at,aim,power,beam,field,spill:field<60?0:.004,tint,size:.4})}
 // One row of lamps for the seats below and above the gangway, one with narrow beams for the last rows. Both are cut
 // off over the heads there: the curtain behind the flags and the pale wall stay without red.
 for(let i=0;i<8;i++)wash([27.4,high-.9,-20.8+i*10.1],[38.2,2.6,-20.8+i*10.1+(i%3-1)*.9],4.4,red,true,46,66)
 for(let i=0;i<10;i++)wash([27.6,high-.9,-22.4+i*8.3],[50.4,5.8,-22+i*8.2],6.2,red,i%2>0,20,30)
 for(const x of [-21,-10.5,0,10.5]){wash([x,high-.9,-37.2],[x*1.05,1.6,-41.5],2.2,[1,.90,.88],true,62,100);wash([x,high-.9,-50],[x,1.4,-39.5],2.6,[1,.95,.90],false,54,90)}
 for(const x of [-15,-4.5,6])wash([x,high-.9,59],[x,2.4,66],3.3)
 // Over the tables it is dim and warm, a third of the light of the ring, and the white cloths are as white as on photograph 0010.
 for(let i=0;i<8;i++)wash([-33.5,high-.6,-26+i*10.6],[-37.6,2.4,-26+i*10.6],1.75+i*.24,[1,.95,.92],false,62,100)
 // Loudspeakers in long curved rows.
 for(const [x,z,k] of [[4.8,29.3,1],[-.2,-1.3,-1],[-7.9,-21.4,-1],[17.4,10,1],[17.8,38,1],[-19,24,-1],[-19.4,47,-1],[17.2,-18,1]] as const)array(b,x,high+.3,z,k>0?PI/2:-PI/2,10,{low,end:.78,wide:1.3,high:.42,deep:.75})
 return {burning,lamps}
}
// Tubes of white light, a metre and a half each: they shine by themselves and light nothing.
function tubes(){
 const p:number[]=[],n:number[]=[],q_:number[]=[]
 return {add:(a:P3,c:P3)=>{
  // At half their light and less, and no two of them equally old.
  const w=(.20+.26*((p.length*.618)%1))*(p.length%7?1:.35);for(let i=0;i<6;i++)q_.push(w*.96,w,w*1.03);const l=hypot(c[0]-a[0],c[2]-a[2]),u=[(c[2]-a[2])/l*.035,-(c[0]-a[0])/l*.035],k=p.length/3;for(const [q,h] of [[a,0],[c,0]] as const)p.push(q[0]-u[0],q[1]+h,q[2]-u[1],q[0]+u[0],q[1]+h,q[2]+u[1],q[0],q[1]-.05,q[2]);n.push(k,k+3,k+5,k,k+5,k+2,k+2,k+5,k+4,k+2,k+4,k+1)},
  mesh:()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(q_,3));g.setIndex(n);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide}));m.name='Tubes of the hall';m.userData.whole=true;return m}}
}
// The small screens over the ring: four of them back to back, nearer to the gate than to the middle.
const hung={x:-5.7,z:6.7,y:11.8,w:4.7,h:2.35}
function cage(b:Body,low:boolean){
 const {x,z,y,w,h}=hung,k=paint('render',0x08090a),t=paint('steel',0x15171a),a=w/2+.06,p=(i:number,j:number,v:number):P3=>[x+i*a,v,z+j*a],c=[[-1,-1],[1,-1],[1,1],[-1,1]] as const
 for(const v of [y-h/2-.08,y+h/2+.08])b.leaf(k,p(-1,-1,v),p(1,-1,v),p(1,1,v),p(-1,1,v))
 c.forEach(([i,j],n)=>{const [u,v]=c[(n+1)%4];b.leaf(k,p(i*.985,j*.985,y-h/2-.08),p(u*.985,v*.985,y-h/2-.08),p(u*.985,v*.985,y+h/2+.08),p(i*.985,j*.985,y+h/2+.08));b.bar(t,p(i,j,y+h/2),p(i*.7,j*.7,high+.2),.03,.03,false)})
 truss(b,t,[x-3.4,high+.1,z],[x+3.4,high+.1,z],.42,{tube:.045,low})
 return ([[0,-1,PI],[0,1,0],[-1,0,-PI/2],[1,0,PI/2]] as const).map(([i,j,yaw])=>({x:x+i*(a+.01),y,z:z+j*(a+.01),yaw,w,h}))
}
// What the screen shows where there is no face: green and gold, the name of the town.
function crest(c:CanvasRenderingContext2D,w:number,h:number){c.fillStyle='#07502f';c.fillRect(0,0,w,h);c.fillStyle='#c9a24a';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${h*.2}px Besley,Georgia,serif`;c.fillText('GENÈVE',w/2,h*.46,w*.8);c.font=`600 ${h*.07}px 'Barlow Condensed',sans-serif`;c.fillText('GRAND PRIX 2026',w/2,h*.62,w*.8)}
