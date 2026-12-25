// The floor for the prize-giving, between the great stair and the horses. While anybody
// rides it waits behind the far rail: the podium under its cover, the carpet as a roll. When
// the prizes are given it lies and stands in the ring, where no fence and no line of a
// course comes. Metres of the arena.
import * as T from 'three'
import {floorAt} from '../../content/small'
import {stops} from '../../content/circuit'
import {told} from '../people/crowd-mood'
import {onVenue} from '../venue/parts'
import {arc,Craft,craftMaterial,iron,lamp,M,painted,type Mat,type P2,type P3} from './fences-craft'
import {artwork,hasArt,pic} from './fences-paint'
import {pen,velvet} from './palais-gate'
import {Leaves} from './planters-leaves'
import {foliage,hortensia} from './planters-near'
import type {G} from './planters'
const {PI,sin,cos,min,max,abs}=Math
const site=5,rail=-floorAt(site).north-1
const red=velvet(0x7a1a28),dark=velvet(0x4a1019),thread=M('reed',0xb8924a,{rough:.7,wear:.1}),green=painted(0x23443a,{rough:.4,wear:.7}),steel=M('zinc',0xa7afb1,{rough:.36,metal:.8,wear:.5}),silver=M('zinc',0xe6e4dc,{rough:.13,metal:1,wear:.05}),brass=M('brass',0xb98d45,{rough:.3,metal:1,wear:.35}),black=iron(0x1c2022,{rough:.5,wear:.5}),rubber=M('rust',0x1a1918,{rough:.95,wear:.4}),linen=M('canvas',0xe9e3d3,{rough:.9,wear:.1,size:.4}),tape=M('canvas',0x1b1c1e,{rough:.45,wear:.3}),crystal=M('glaze',0xdfeaec,{rough:.05,metal:.35,wear:0}),opal=lamp(0xffe6bc,1.25)
const sides=(fn:(s:number)=>void)=>{fn(-1);fn(1)}

// Two breadths of carpet from the van, pushed together by hand. The seam and the front edge
// are taped, and where the podium was rolled over it a wave has stayed.
export const carpet={x0:-4.35,x1:4.25,z0:rail+.55,z1:rail+3.35}
function floor(k:Craft){
 const {x0,x1,z0,z1}=carpet,mid=z0+1.42,up=(x:number,z:number)=>{const a=x+1.9+.35*(z-mid),b=x-3.35-.2*(z-mid);return .020+.050*Math.exp(-((a/.13)**2))*max(0,min(1,(z-z0-.9)/.7))+.026*Math.exp(-((b/.16)**2))+.004*sin(x*2.7+z*1.3)}
 for(const [a,b,m] of [[z0,mid,red],[mid+.006,z1,velvet(0x761826)]] as const)k.skin(m,k.low?22:64,k.low?4:9,(u,v)=>{const x=x0+(x1-x0)*u+(a>z0?.05:0)+.012*sin(v*5),z=b-(b-a)*v+.010*sin(x*1.7);return [x,up(x,z)+(a>z0&&u<.02&&v<.12?.055:0),z]},{t:.012,scale:[x1-x0,b-a],shade:(u,v)=>.92+.10*sin(u*23+v*3)*sin(v*7)})
 // A border of gold thread along the ends.
 for(const x of [x0+.10,x1-.14])k.skin(thread,1,k.low?3:12,(u,v)=>{const X=x+.05*u,z=z1-.02-(z1-z0-.04)*v;return [X+(z>mid?.05:0),up(X,z)+.0075,z]},{t:.001,back:false,scale:[.05,2.8]})
 for(let i=0,n=k.low?5:11;i<n;i++){const w=(x1-x0)/n,x=x0+.05+w*(i+.5);if(i===7)continue;k.skin(tape,4,1,(u,v)=>{const X=x+(w*(i%4===2?.84:1.03))*(u-.5),z=z1+.035-.075*v+.008*sin(i*3)+.004*sin(u*9+i);return [X,v<.5?.006:up(X,z1-.03)+.008,z]},{t:.001,back:false,scale:[w,.07]})}
 for(let i=0,n=k.low?3:7;i<n;i++){const w=(x1-x0)/n,x=x0+w*(i+.5);k.skin(M('canvas',0x5a141e,{rough:.5,wear:.2}),4,1,(u,v)=>{const X=x+w*.99*(u-.5);return [X,up(X,mid)+.0078,mid+.03-.06*v+.006*sin(i*5+u*3)]},{t:.001,back:false,scale:[w,.06]})}
}

// ---------------------------------------------------------------- the podium
const figures:Record<number,P2[]>={
 1:[[.10,0],[.52,0],[.52,.06],[.40,.09],[.40,1],[.28,1],[.06,.86],[.06,.78],[.24,.83],[.24,.09],[.10,.06]],
 2:[...pen([...arc(.30,.72,.215,.235,PI*.97,-PI*.20,13),[.40,.42],[.27,.25],[.13,.10]],t=>.045+.050*Math.exp(-(((t-.42)/.2)**2))+.03*Math.exp(-((t/.07)**2))).slice(0,17),[.24,.17],[.50,.17],[.545,.25],[.59,.25],[.565,0],[.05,0],[.05,.075],...pen([...arc(.30,.72,.215,.235,PI*.97,-PI*.20,13),[.40,.42],[.27,.25],[.13,.10]],t=>.045+.050*Math.exp(-(((t-.42)/.2)**2))+.03*Math.exp(-((t/.07)**2))).slice(18)],
 3:pen([...arc(.29,.765,.195,.20,PI*.86,-PI*.42,10),[.30,.545],...arc(.28,.265,.225,.225,PI*.42,-PI*.88,12)],t=>.045+.036*Math.exp(-(((t-.27)/.12)**2))+.044*Math.exp(-(((t-.70)/.15)**2))+.028*(Math.exp(-((t/.06)**2))+Math.exp(-(((1-t)/.06)**2))))
}
// One block: a frame of battens under birch ply, a kick strip on rubber, carpet pulled over the
// top and stapled, a nose of aluminium screwed on where people step.
function block(k:Craft,x:number,z:number,w:number,d:number,h:number,n:number,ry:number){
 k.in(x,.024,z,()=>{
  k.box(M('oak',0x2a2622,{rough:.9}),0,.035,0,w-.08,.07,d-.08);sides(s=>{for(const e of [-1,1])k.box(rubber,s*(w/2-.09),.008,e*(d/2-.09),.07,.016,.07,{b:.003})})
  const y0=.055,y1=h-.018;for(const e of [-1,1])k.box(green,0,(y0+y1)/2,e*(d/2-.009),w,y1-y0,.018,{b:.003});sides(s=>k.box(painted(0x20403a,{rough:.45,wear:.8}),s*(w/2-.009),(y0+y1)/2,0,.018,y1-y0,d-.037,{b:.002}))
  k.box(M('oak',0xb98f5e,{rough:.8,wear:.5}),0,h-.010,0,w+.004,.018,d+.004,{b:.002})
  k.skin(red,k.low?3:10,k.low?3:8,(u,v)=>[(u-.5)*(w-.014),h+.007+.004*sin(u*8+n)*sin(v*6),(.5-v)*(d-.014)],{t:.010,scale:[w,d]})
  // The pull of the staples shows along the edge, and the corners were cut with a blunt knife.
  k.box(dark,0,h-.024,d/2+.004,w-.004,.055,.006,{b:.002});for(let i=0,m=k.low?0:9;i<m;i++)k.box(steel,(i-(m-1)/2)*w/m+.01*sin(i*7),h-.040+.004*sin(i*5),d/2+.0075,.014,.002,.002,{b:0,rz:.4*sin(i*3)})
  k.box(steel,0,h+.008,d/2-.012,w,.012,.050,{b:.003});for(let i=0;i<4;i++)k.turn(steel,[[.008,0],[.005,.003],[0,.0035]],(i-1.5)*w*.28,h+.0142,d/2-.014,{n:6})
  // Hand holes at the ends, dark inside, their paint gone at the rim.
  sides(s=>k.in(s*(w/2+.0008),min(.30,h*.62),0,()=>{k.cut(M('oak',0xa27c4e,{rough:.85}),[...arc(-.055,0,.028,.028,PI/2,PI*1.5,6),...arc(.055,0,.028,.028,-PI/2,PI/2,6)],0,.0012,{b:0});k.cut(M('rust',0x0c0b0a),[...arc(-.055,0,.020,.020,PI/2,PI*1.5,6),...arc(.055,0,.020,.020,-PI/2,PI/2,6)],.0012,.0012,{b:0})},{ry:s*PI/2}))
  const q=min(.30,h*.60),y=(y0+y1)/2-q/2-.008;k.in(-.30*q,y,d/2+.004,()=>k.cut(M('brass',0xc79c50,{rough:.32,metal:1,wear:.35}),figures[n].map(([a,b])=>[a*q,b*q] as P2),0,.010,{b:.002}))
 },{ry})
}
export const podium={x:-.55,z:rail+1.35}
const stand=(k:Craft)=>{const {x,z}=podium;block(k,x,z,1.06,.98,.58,1,.008);block(k,x-1.045,z+.012,1.0,.94,.38,2,-.014);block(k,x+1.052,z-.016,1.0,.94,.24,3,.022)}

// ---------------------------------------------------------------- the table
const cup=(k:Craft,x:number,z:number,s:number,y:number,ry:number)=>k.in(x,y,z,()=>{
 k.turn(M('oak',0x2a1710,{rough:.25,wear:.1}),[[.075,0],[.078,.008],[.066,.040],[0,.041]],0,0,0,{n:20});k.turn(silver,[[.052,.041],[.050,.055],[.018,.075],[.014,.105],[.022,.118],[.014,.130],[.040,.155],[.075,.205],[.088,.275],[.094,.305],[.100,.310],[.094,.312],[.082,.275],[.06,.21],[0,.18]],0,0,0,{n:24})
 sides(e=>k.bar(silver,[[e*.080,.285],[e*.125,.295],[e*.140,.250],[e*.115,.205],[e*.066,.190]],0,.010,.008))
},{s,ry})
// What the class is named after: a tall vessel cut in facets, on a foot of silver.
const great=(k:Craft,x:number,y:number,z:number)=>k.in(x,y,z,()=>{
 k.turn(M('oak',0x1f1410,{rough:.2,wear:.1}),[[.115,0],[.118,.010],[.105,.055],[0,.056]],0,0,0,{n:8});k.turn(silver,[[.078,.056],[.074,.075],[.030,.095],[.022,.120],[.034,.135],[.024,.150]],0,0,0,{n:22})
 for(const [m,p] of [[crystal,[[.024,.150],[.030,.165],[.016,.190],[.020,.215],[.060,.250],[.098,.330],[.108,.430],[.100,.520],[.112,.560]]],[M('glaze',0xf4fbfc,{rough:.03,metal:.5,wear:0}),[[.112,.560],[.106,.561],[.094,.520],[.100,.430],[.090,.335],[.050,.262],[0,.250]]]] as [Mat,P2[]][])k.turn(m,p,0,0,0,{n:k.low?8:12})
 for(let i=0,n=k.low?0:12;i<n;i++){const a=(i+.5)*2*PI/n;k.rod(crystal,[.062*cos(a),.255,.062*sin(a)],[.112*cos(a+.26),.430,.112*sin(a+.26)],.0035,.0035,4)}
},{ry:.2})
const rosette=(k:Craft,x:number,z:number,y:number,a:number,b:number,ry:number)=>k.in(x,y,z,()=>{const A=M('canvas',a,{rough:.6,wear:0}),B=M('canvas',b,{rough:.6,wear:0}),n=k.low?9:22;for(const [m,r0,r1,h] of [[A,.024,.062,.006],[B,.016,.043,.012]] as const)k.skin(m,n*2,1,(u,v)=>{const t=2*PI*u,r=r0+(r1-r0)*v;return [r*cos(t),h+.004*sin(t*n)*v,r*sin(t)]},{t:.001,scale:[.3,.05]});k.turn(brass,[[.022,.014],[.018,.019],[0,.020]],0,0,0,{n:14});for(const e of [-1,1])k.skin(e>0?A:B,2,5,(u,v)=>[.013*e+(u-.5)*.022+.022*e*v,.004+.003*sin(v*7+e),.045+.135*v],{t:.001,scale:[.03,.14]})},{ry})
function table(g:G){
 const {k,l,d}=g,W=1.92,D=.76,h=.765,x=2.62,z=rail+1.42;k.in(x,.022,z,()=>{
  // The cloth came folded in sixteen and still says so.
  const crease=(u:number,v:number)=>.0045*(Math.exp(-((sin(u*4*PI)/.10)**2))+Math.exp(-((sin(v*2*PI)/.10)**2)));k.skin(linen,k.low?4:36,k.low?2:16,(u,v)=>[(u-.5)*W,h+crease(u,v),(.5-v)*D],{t:.004,back:false,scale:[W,D],shade:(u,v)=>1-14*crease(u,v)})
  const P=2*(W+D),n=k.low?28:120,at=(t:number):[number,number,number,number]=>{let q=((t%1)+1)%1*P;for(const [len,ax,az,nx,nz,dx,dz] of [[W,-W/2,D/2,0,1,1,0],[D,W/2,D/2,1,0,0,-1],[W,W/2,-D/2,0,-1,-1,0],[D,-W/2,-D/2,-1,0,0,1]]){if(q<=len)return [ax+dx*q,az+dz*q,nx,nz];q-=len}return [-W/2,D/2,0,1]}
  k.skin(linen,n,k.low?2:6,(u,v)=>{const [px,pz,nx,nz]=at(u),q=u*P,corner=Math.exp(-((min(abs(((q+.001)%P)),abs(q-W),abs(q-W-D),abs(q-2*W-D),P-q)/.16)**2)),f=(1-v)*(.026*sin(q*9.5+1.4*sin(q*2.3))+.014*sin(q*21)+.075*corner);return [px+nx*(.004+f+.02*(1-v)),.012+(h-.012)*v+.010*sin(q*5)*(1-v),pz+nz*(.004+f+.02*(1-v))]},{t:.004,scale:[P,h],shade:(u,v)=>.82+.18*v+.05*sin(u*P*9.5+1.4*sin(u*P*2.3))})
  k.box(red,-.20,h+.030,.02,.84,.045,.46,{b:.018});great(k,-.34,h+.052,-.02);cup(k,.06,.03,.80,h+.052,.5);cup(k,.44,-.10,.64,h+.004,-.3)
  for(const [i,[a,b,X,Z]] of ([[0xb01c2a,0xe8c25a,.34,.22],[0x1f4a8c,0xf0eadc,.52,.19],[0xe9e4d6,0xb01c2a,.70,.24]] as const).entries())rosette(k,X,Z,h+.006,a,b,.2*(i-1)+.1)
  // The bottle that nobody opens near a horse.
  k.in(.76,h+.004,-.16,()=>{k.turn(silver,[[.075,0],[.078,.01],[.100,.19],[.108,.195],[.100,.198],[.092,.17]],0,0,0,{n:22});k.turn(M('glaze',0x9fb4b4,{rough:.2}),[[.092,.165],[0,.17]],0,0,0,{n:12});k.in(.02,.06,0,()=>{k.turn(M('glaze',0x1c3324,{rough:.10,wear:0}),[[.044,0],[.044,.14],[.018,.22],[.016,.25]],0,0,0,{n:16});k.turn(M('brass',0xd0a850,{rough:.45,metal:.9,wear:.2}),[[.0185,.21],[.019,.29],[.021,.30],[.019,.315],[0,.318]],0,0,0,{n:12})},{rz:-.30,rx:.1});k.skin(linen,5,5,(u,v)=>[-.112+.012*sin(u*7),.20-.17*(1-v)+(v>.85?.02:0),(u-.5)*.16],{t:.006})})
  k.box(M('plaster',0xf0ecdf,{wear:.1}),-.80,h+.010,.20,.148,.012,.21,{b:.001,ry:.35});k.box(M('oak',0x6a3a1c,{rough:.3}),-.74,h+.021,.20,.010,.009,.14,{b:.003,ry:-.5})
 },{ry:-.035})
 // Before the table, low, so that nobody has to look over it.
 const own=new Leaves(l.low,51,l.fine),q:G={...g,l:own};k.in(1.86,0,z+.62,()=>{k.box(M('wicker',0x7d6544,{rough:.95}),0,.13,0,.62,.22,.30,{b:.03});hortensia(q,[0,.25,0],[.30,.22,.17],d[0],{heads:6,age:.5});own.trail('ivy',0,.24,.03,.30,.14,.22,6,{arc:[-1.3,1.3]})},{ry:.12});l.take(own,new T.Matrix4().makeRotationY(.12).setPosition(1.86,.02,z+.62))
}

// ---------------------------------------------------------------- flowers and light
// One tall arrangement on an iron column: a line that rises to the left, weight low on the
// right, wine where one looks last. No ball.
const C=(r:number,g:number,b:number)=>new T.Color(r,g,b),white=C(.98,.95,.84),cream=C(1.0,.86,.60),blush=C(.98,.60,.50),wine=C(.26,.016,.040),euca=C(.80,1.0,.92),deep=C(.60,.72,.46)
function bouquet(g:G,x:number,z:number){
 const {k,l,r}=g,h=1.02,twig=(name:'oliveT'|'bayT'|'birchT',a:number,up:number,s:number,o:object)=>l.twig(name,x+.05*sin(a),h+.24,z+.05*cos(a),[sin(a)*(1-up),up,cos(a)*(1-up)*.7],s,r()*3,{sway:.18,ao:.62+.38*up,...o})
 k.in(x,.022,z,()=>{for(let i=0;i<3;i++){const a=i*2.094+.5;k.rod(black,[.24*cos(a),.012,.24*sin(a)],[.05*cos(a),.30,.05*sin(a)],.012,.011,6);k.ball(black,.25*cos(a),.018,.25*sin(a),.020,7)}k.rod(black,[0,.28,0],[0,h-.03,0],.017,.015,8);k.ball(brass,0,.60,0,.034,10);k.turn(black,[[.13,h-.03],[.14,h-.02],[.13,h-.008],[0,h-.008]],0,0,0,{n:16});k.turn(M('stone',0xc9c0aa,{rough:.8,wear:.5}),[[.09,h-.008],[.095,h+.02],[.07,h+.05],[.10,h+.10],[.165,h+.19],[.175,h+.225],[.155,h+.225],[.14,h+.18]],0,0,0,{n:22})})
 for(let i=0,n=l.low?8:26;i<n;i++){const a=i*2.4+.5*r(),q=r();twig(i%5===2?'bayT':'oliveT',a,.12+.62*q*q+(sin(a)<0?.22:0),.72+.5*r()+(sin(a)<0?.28:0),{tint:i%5===2?deep:euca,sag:.30*(1-q)})}
 for(let i=0,n=l.low?3:8;i<n;i++)twig('birchT',-1.2+1.0*r(),.66+.26*r(),1.15+.55*r(),{tint:C(1.15,.90,.60),wide:.8})
 foliage(l,[x+.08,h+.24,z+.03],[.30,.20,.26],l.low?8:22,.13,{tint:deep,from:-.4})
 for(const [u,v,w,s,q] of [[.20,.12,.13,.100,0],[-.03,.20,.17,.088,1],[.28,.02,-.03,.080,0],[-.20,.11,.09,.092,0],[.10,.33,.03,.078,1],[-.13,.36,.05,.072,0],[.06,.05,.20,.084,2]] as const)l.mophead(x+u,h+.24+v,z+w,s,[u*3,.6+v,w*3+.3],q===2?[blush,cream]:q?[cream,white]:[white,cream],.35+.35*r())
 for(let i=0,n=l.low?6:19;i<n;i++){const a=i*2.4,q=.14+.20*r(),y=h+.28+.36*r()-(sin(a)>0?.12:0);l.knob('rhodos',x+q*sin(a)+.02,y,z+q*.8*cos(a)+.05,.036+.016*r(),[sin(a),.55,cos(a)+.3],{tint:[wine,blush,wine,cream,wine][i%5],ao:.95})}
 for(let i=0,n=l.low?2:6;i<n;i++)l.tuft('foxgloves',x-.16-.10*r(),h+.34,z+.06*(r()-.5),.20,.62+.34*r(),2,{bloom:true,tint:[white,blush,cream][i%3],sway:.4});l.trail('ivy',x+.05,h+.22,z+.04,.17,.15,.42,l.low?3:7,{arc:[-.9,1.9],tint:deep})
}
// A pair of lamps from the store of the hall. They were never quite the same height again.
const light=(k:Craft,x:number,z:number,h:number,ry:number)=>k.in(x,.01,z,()=>{
 k.turn(black,[[.19,0],[.20,.025],[.17,.045],[.10,.075],[.055,.14],[.045,.20]],0,0,0,{n:20});k.turn(M('brass',0xa9823f,{rough:.38,metal:1,wear:.5}),[[.046,.20],[.052,.215],[.030,.24],[.024,.50],[.032,.52],[.022,.55],[.019,h-.62],[.034,h-.58],[.022,h-.54],[.018,h-.40]],0,0,0,{n:16})
 for(const [i,a] of [0,2.2,4.1].entries())k.in(0,h-.42,0,()=>{k.bar(M('brass',0xa9823f,{rough:.38,metal:1,wear:.5}),[[0,-.10],[.09,-.13],[.17,-.07],[.19,.02],[.19,.06]],0,.014,0);k.turn(brass,[[.018,.05],[.044,.065],[.050,.085]],.19,0,0,{n:12});k.ball(i===1&&ry<0?lamp(0xf0e8d6,.35):opal,.19,.165,0,.090,k.low?8:16)},{ry:a});k.turn(brass,[[.022,0],[.028,.02],[.010,.05],[0,.075]],0,h-.40,0,{n:10})
},{ry})
const lead=(k:Craft,p:P3[],r=.007)=>{for(let i=1;i<p.length;i++)k.rod(rubber,p[i-1],p[i],r,r,5)}
export function laid(g:G){
 const {k}=g;floor(k);stand(k);table(g);bouquet(g,-3.35,rail+1.18)
 light(k,-4.95,rail+1.02,2.22,.3);light(k,4.86,rail+.95,2.16,-.8)
 lead(k,[[-4.95,.02,rail+.86],[-5.05,.012,rail+.5],[-4.9,.012,rail+.1],[-4.95,.012,rail-.4]]);lead(k,[[4.86,.02,rail+.80],[4.70,.012,rail+.45],[4.92,.012,rail+.05],[4.85,.012,rail-.4]]);for(const [x,z] of [[-5.0,rail+.38],[4.76,rail+.40]])k.box(tape,x,.022,z,.24,.006,.07,{b:0,ry:.2})
 // The poster of the week on an easel, a little too near the lamp.
 k.in(-5.75,.01,rail+1.35,()=>{const w=M('oak',0x8a6238,{rough:.5,wear:.6});sides(s=>k.rod(w,[s*.30,0,.10],[s*.05,1.72,-.06],.015,.013,6));k.rod(w,[0,0,-.55],[0,1.68,-.07],.014,.012,6);k.box(w,0,.58,.075,.66,.030,.055,{b:.005});k.in(0,1.04,.045,()=>{k.box(black,0,0,-.010,.62,.90,.020,{b:.004});k.face(M('paint',0xffffff,{art:pic(site,'ride'),rough:.35,wear:.1}),0,0,.0008,.58,.86)},{rx:-.10})},{ry:.42})
}
// While it waits: blocks nested under a removal blanket with two straps, the roll beside them.
export function waiting(k:Craft,x:number,z:number){
 k.in(x,0,z,()=>{
  k.box(M('oak',0x8a7050,{rough:.9,wear:.7}),0,.15,0,2.30,.035,1.02);for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){k.turn(rubber,[[0,-.022],[.055,-.020],[.060,0],[.055,.020],[0,.022]],a*1.0,.062,b*.40,{n:12,rx:PI/2,ry:.6*a*b});k.box(steel,a*1.0,.120,b*.40,.10,.012,.09)}
  const blanket=M('canvas',0x4b5058,{rough:.98,wear:.6}),W=1.10,D=.50,top=(u:number,v:number)=>u<.36?.60:u<.70?.80:.46;k.skin(blanket,k.low?14:36,k.low?10:22,(u,v)=>{const a=(u-.5)*2*(W+.42),b=(v-.5)*2*(D+.40),px=max(-W,min(W,a)),pz=max(-D,min(D,b)),over=max(0,abs(a)-W)+max(0,abs(b)-D),t=(px/W+1)/2,h=.17+T.MathUtils.lerp(top(t-.04,0),top(t+.04,0),.5),y=max(.10,h-over*1.5),f=over*(.10*sin(a*7+b*3)+.05*sin(b*13));return [px+Math.sign(a)*(abs(a)>W?.035+f:0),y+.014*sin(a*5)*sin(b*6),-(pz+Math.sign(b)*(abs(b)>D?.035+f:0))]},{t:.012,scale:[3,1.8]})
  for(const u of [-.55,.40]){const h=.17+top((u/W+1)/2,0)+.028;k.bar(M('canvas',0xc2622a,{rough:.7,wear:.4}),[[D+.10,.14],[D+.085,h-.08],[D-.02,h],[-D+.02,h],[-D-.085,h-.08],[-D-.10,.14]].map(p=>p as P2),0,.004,.045)}
 },{ry:.06})
 // The strap is a flat bar, so its plane is turned across the load.
 k.in(x-2.2,.21,z+.18,()=>{const m=red;for(let i=0;i<3;i++)k.turn(i%2?dark:m,[[0,-1.32+.01*i],[.205-.030*i,-1.32+.01*i],[.205-.030*i,1.32-.012*i],[0,1.32-.012*i]],0,0,0,{n:20,rz:PI/2});k.skin(m,10,3,(u,v)=>[(u-.5)*2.6,-.19+.012*sin(u*5),.05+.34*v],{t:.012});for(const u of [-.7,.62])k.turn(tape,[[.209,-.03],[.209,.03]],u,0,0,{n:18,rz:PI/2})},{ry:.12})
}
const built=(k:Craft,l:Leaves|undefined,low:boolean,name:string)=>{const o=new T.Group();o.name=name;const m=k.build(craftMaterial(site,low,!!stops[site].sand,hasArt(site)?()=>artwork(site,low):undefined));m.name=name;o.add(m);if(l?.idx.length)o.add(l.build());return o}
onVenue('prize floor',({scene,course,low})=>{
 if(course.circuit?.site!==site||course.home||course.mode!==0&&course.mode!==3)return
 const k=new Craft(low,611,low?.35:.9),l=new Leaves(low,613,low?.4:.8),w=new Craft(low,617,low?.35:.6),white_=[white,cream]
 laid({k,l,size:'bed',site,paint:[0x23443a,0xf3f0e4,0xc9a24f],d:[white_,[blush,cream]],r:k.r} as unknown as G);waiting(w,9.0,rail-1.25)
 const set=built(k,l,low,'Prize floor'),pack=built(w,undefined,low,'Prize floor, packed');set.visible=false;scene.add(set,pack)
 // It takes a moment behind the bars of the cut. Nothing is made then, only shown.
 return {update(s){const on=told.scene(s)?.what==='prizes';if(on!==set.visible){set.visible=on;pack.visible=!on}},dispose(){for(const o of [set,pack]){scene.remove(o);o.traverse(m=>{if(m instanceof T.Mesh)m.geometry.dispose()})}}}
})
