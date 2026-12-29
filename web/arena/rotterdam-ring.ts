// What stands round the sand of Rotterdam and on it: the boards with a strip of black net on top, the lane of artificial grass before
// the stand, the oval bed before the gate with its clipped balls on stems, the name of the town in nine trays of
// violet petunias, clocks on navy pyramids, the arch full of air that the riders come in under, a black off-road car among grasses.
import * as T from 'three'
import type {Course} from '../../content/courses'
import type {P3} from './body'
import {Face,dial} from './joinery'
import {petals} from './labaule-boxes'
import {clearance,type Things} from './labaule-ring'
import type {Cloths} from './rotterdam-cloth'
import {A,B,C,D,E,island,stand} from './rotterdam-plan'
import {hangs,tub} from './rotterdam-tents'
import type {Work} from './parts'
import {garden} from './real/hedge'
import {pagoda} from './real/tent'
import {vehicles} from './real/vehicles'
import {galv,black} from './real/tiers'
import type {Kit} from './rome-timber'
import {paint} from './surfaces'
import {nation} from './real/hung'

const {PI,abs,atan2,ceil,cos,floor,hypot,max,min,round,sin}=Math
type Q=readonly [number,number]
const navy=()=>paint('canvas',0x142a4a),bark=()=>paint('render',0x4a3826)
// A letter is a few strokes in a box .8 wide and 1 high. Every stroke is a tray of its own, as the nursery delivers them.
const glyph:Record<string,readonly (readonly Q[])[]>={
 R:[[[.06,0],[.06,1]],[[.06,.96],[.50,.96],[.70,.80],[.66,.58],[.48,.48],[.06,.48]],[[.36,.46],[.74,0]]],O:[[[.40,.0],[.12,.14],[.02,.5],[.12,.86],[.40,1],[.68,.86],[.78,.5],[.68,.14],[.40,.0]]],T:[[[0,.96],[.78,.96]],[[.39,.90],[.39,0]]],
 E:[[[.08,0],[.08,1]],[[.12,.96],[.70,.96]],[[.12,.50],[.60,.50]],[[.12,.04],[.70,.04]]],D:[[[.08,0],[.08,1]],[[.08,.96],[.46,.94],[.72,.74],[.78,.5],[.72,.26],[.46,.06],[.08,.04]]],A:[[[.0,0],[.38,1]],[[.42,1],[.80,0]],[[.20,.34],[.60,.34]]],M:[[[.02,0],[.14,1]],[[.14,.98],[.45,.30]],[[.45,.30],[.76,.98]],[[.76,1],[.90,0]]]}
const plum=new T.Color(.34,.13,.56),aubergine=new T.Color(.21,.07,.43)
function letters(k:Kit,things:Things,near:(x:number,z:number)=>number){
 const {b,l,r,low}=k,text='ROTTERDAM',pitch=1.30,S=1.18
 // They lie on a bow before the box of the guests of honour. When a course needs that place the crew carries them a few metres on.
 const P0:Q=[14.4,47.1],P1:Q=[16.6,43],P2:Q=[23.4,41.1],G:Q=[2*P1[0]-(P0[0]+P2[0])/2,2*P1[1]-(P0[1]+P2[1])/2],bow=(t:number):Q=>[(1-t)**2*P0[0]+2*t*(1-t)*G[0]+t*t*P2[0],(1-t)**2*P0[1]+2*t*(1-t)*G[1]+t*t*P2[1]]
 const dots:Q[]=[],N=240;for(let i=0;i<=N;i++)dots.push(bow(i/N));let at=[0];for(let i=1;i<=N;i++)at.push(at[i-1]+hypot(dots[i][0]-dots[i-1][0],dots[i][1]-dots[i-1][1]))
 const long=at[N],spot=(s:number):[Q,Q]=>{let i=1;while(i<N&&at[i]<s)i++;const d=at[i]-at[i-1]||1,a=dots[i-1],e=dots[i],q=(s-at[i-1])/d;return [[a[0]+(e[0]-a[0])*q,a[1]+(e[1]-a[1])*q],[(e[0]-a[0])/d,(e[1]-a[1])/d]]}
 const shifts:Q[]=[[0,0],[-1.2,1],[1.4,-1.2],[-3,2.4],[2.6,1.6],[-6,3.4],[-10,4.2],[-16,4.6],[-22,4.4],[-28,4.0],[4,-4],[-8,-4],[-14,-8]],score=(q:Q)=>{let m=99;for(let i=0;i<9;i++){const [p]=spot(long/2+(i-4)*pitch);m=min(m,near(p[0]+q[0],p[1]+q[1]))}return m},best=shifts.find(q=>score(q)>2.1)
 if(!best)return
 for(let i=0;i<9;i++){
  const [p,t]=spot(long/2+(i-4)*pitch),yaw=atan2(-t[1],t[0])+.03*(r()-.5),f=new Face(b,p[0]+best[0],0,p[1]+best[1],yaw),up=(v:number)=>.05+.40*v,Y=(u:number,v:number,h:number):P3=>f.at((u-.4)*S,up(v)*S+h,-(v-.5)*S*.96)
  things.push({x:p[0]+best[0],z:p[1]+best[1],r:.7,h:.55})
  for(const s of glyph[text[i]])for(let j=1;j<s.length;j++){
   const a=s[j-1],e=s[j],L=hypot(e[0]-a[0],e[1]-a[1])||1,n:Q=[-(e[1]-a[1])/L*.105,(e[0]-a[0])/L*.105],x:Q=[(e[0]-a[0])/L*.05,(e[1]-a[1])/L*.05],w=paint('fibre',0xf1f0ec)
   const c=[[a[0]-x[0]+n[0],a[1]-x[1]+n[1]],[a[0]-x[0]-n[0],a[1]-x[1]-n[1]],[e[0]+x[0]-n[0],e[1]+x[1]-n[1]],[e[0]+x[0]+n[0],e[1]+x[1]+n[1]]] as [Q,Q,Q,Q]
   for(let m=0;m<4;m++){const p=c[m],q=c[(m+1)%4];b.leaf(w,Y(...p,-.03),Y(...q,-.03),Y(...q,.12),Y(...p,.12))}b.leaf(bark(),Y(...c[0],.10),Y(...c[1],.10),Y(...c[2],.10),Y(...c[3],.10));b.leaf(w,Y(...c[0],-.02),Y(...c[1],-.02),Y(...c[2],-.02),Y(...c[3],-.02))
   // Legs under the upper end.
   if(!low)for(const q of [a,e])if(q[1]>.4){const g=Y(q[0],q[1],0);b.bar(w,[g[0],0,g[2]],g,.05,.05,false)}
   const m=max(1,round(L*S/(low?.30:.135)));for(let d=0;d<=m;d++){const q=d/m,g=Y(a[0]+(e[0]-a[0])*q+.03*(r()-.5),a[1]+(e[1]-a[1])*q+.03*(r()-.5),.15+.05*r()),c_=[aubergine,aubergine,plum,aubergine][floor(4*r())];l.dome('petunias',[g[0],g[1]+.01,g[2]],[.12,.09,.12],low?1:3,(low?.28:.165)*(.85+.3*r()),{from:.1,bloom:true,tints:[c_],shade:.7});if(r()<.85)l.card('geranium',g[0]+.1*(r()-.5),g[1]-.02,g[2]+.1*(r()-.5),.24,.24,{yaw:6.3*r(),pitch:-.7,ao:.62,sway:.1})}
  }
 }
}
// Box, clipped to a ball: short twigs that all point outwards. The gold ones are privet.
function shorn(k:Kit,x:number,y:number,z:number,R:number,gold:boolean|number=false){const {b,l,r,low}=k,small=min(1,R/.36),n=low?34:round(max(170,1500*R*R));b.turn(paint('render',gold?0x6b6a1e:0x1f3318),x,z,[[0,y-R*.82],[R*.58,y-R*.58],[R*.82,y],[R*.58,y+R*.58],[0,y+R*.82]],low?6:10);for(let i=0;i<n;i++){const s=1-2*(i+.5)/n,c=Math.sqrt(max(0,1-s*s)),a=i*2.39996+.3*r(),q=R*(.90+.07*r()),f=.86+.34*r();l.twig('boxT',x+q*c*cos(a),y+q*s,z+q*c*sin(a),[c*cos(a)+(r()-.5)*.7,s+.25+(r()-.5)*.5,c*sin(a)+(r()-.5)*.7],((low?.95:.52)+.2*r())*small,r()*PI,{ao:min(1,.62+.38*(s*.5+.5)),sway:.05,n:[c*cos(a),s*.9+.15,c*sin(a)],tint:typeof gold==='number'?new T.Color(f*(1+gold),f*(1+gold*.62),f*.55):gold?new T.Color(f*1.9,f*1.5,f*.35):new T.Color(f*.98,f,f*.8)})}}
// Two rings of black boxes, one on the other, white petunias along their edges and a crowd of clipped balls on stems on top. It stands beside the name of the town.
function planter(k:Kit,x:number,z:number,yaw:number){
 const {b,l,r,low}=k,f=new Face(b,x,0,z,yaw),M=9,wood=()=>paint('timber',[0x17191b,0x1d2022,0x131517][floor(3*r())])
 for(const [ru,rv,y0,y1,q0] of [[1.95,1.60,0,.40,.12],[1.24,1.0,.40,.78,.5]] as const){
  const P=(i:number,q:number,y:number)=>{const a=(i+q0)*2*PI/M;return f.at(ru*q*cos(a),y,rv*q*sin(a))}
  for(let i=0;i<M;i++){
   // Each box is a hand's breadth away from the next and stands a little askew.
   const o=1+.02*(r()-.5),g=.03;for(let j=0;j<(low?1:3);j++){const n=low?1:3,h=(y1-y0)/n,a=y0+h*j,e=a+h-.012;b.quad(wood(),P(i+1-g,o,a),P(i+g,o,a),P(i+g,o,e),P(i+1-g,o,e))}
   b.leaf(bark(),P(i+g,o,y1-.03),P(i+1-g,o,y1-.03),P(i+1-g,.6,y1-.03),P(i+g,.6,y1-.03));b.bar(wood(),P(i+g,o,y1),P(i+1-g,o,y1),.035,.03,false)
   for(let j=0,m=low?2:6;j<m;j++){const p=P(i+(j+.5+.3*(r()-.5))/m,o-.09,y1+.03);if(r()<.08)continue;l.dome('petunias',[p[0],p[1]-.02*r(),p[2]],[.15,.10,.15],low?2:8,(low?.24:.095)*(.8+.4*r()),{from:-.2,bloom:true,tints:[petals.white],shade:.7});l.tuft('geranium',p[0]+.06*(r()-.5),p[1]-.05,p[2]+.06*(r()-.5),.30,.20,low?1:3,{ao:.7})}
  }
 }
 // Box below, then the balls. The nurseryman's stock is never of one height.
 for(let i=0;i<(low?5:12);i++){const a=i*2.39996,q=.25+.6*((i*.41)%1),p=f.at(1.02*q*cos(a),.80,.82*q*sin(a));l.tuft('boxT',p[0],p[1]-.05,p[2],.55,.42+.18*r(),low?2:4,{ao:.6})}
 for(let i=0;i<13;i++){const a=i*2.39996+.5,q=Math.sqrt((i+.6)/13)*.98,p=f.at(1.16*q*cos(a),.76,.94*q*sin(a)),h=.30+.66*(1-q)+.42*((i*.37)%1),R=.165+.055*r(),d=.09*(r()-.5);b.pipe(paint('timber',0x6a5743),[p,[p[0]+d,p[1]+h,p[2]-d]],.02,low?3:5);shorn(k,p[0]+d,p[1]+h+R*.7,p[2]-d,R,.55)}
}
// A clock two metres high: a dial with a steel rim on a pyramid of navy cloth, the name down its side.
function clock(k:Kit,work:Work,cloth:Cloths,x:number,z:number,yaw:number){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),W=(v:number)=>.46-.23*v/1.22,m=navy();for(let i=0;i<4;i++){const g=f.turned(0,0,0,i*PI/2);b.quad(m,g.at(-W(0),0,W(0)),g.at(W(0),0,W(0)),g.at(W(1.22),1.22,W(1.22)),g.at(-W(1.22),1.22,W(1.22)));if(i%2===0)cloth.slice(g.at(-.34,.50,.40),g.at(.34,.50,.40),g.at(.31,.68,.365),g.at(-.31,.68,.365),'print',.02,.24)}
 b.pipe(galv(),[f.at(0,1.2,0),f.at(0,1.4,0)],.05,low?5:8);const y=1.86;b.pipe(paint('steel',0xc7cccd),[f.at(0,y,-.085),f.at(0,y,.085)],.54,low?12:28,.54,true);for(const s of [0,PI])dial(work,f.turned(0,y,0,s),0,0,.48,low,paint('steel',0xb8bebf),'#1c2127','#f4f5f3')
}
// Wheels, arches, a box with small windows: an off-road car as the sponsor of the vehicles parks it in every ring.
// The modelled one of the car file, with the sign of the show on both doors. Where that file is not there, it is put together from plates.
function car(k:Kit,cloth:Cloths,x:number,z:number,yaw:number,root:T.Object3D){
 if(vehicles(root,[{kind:'Offroad',x,z,yaw:yaw+PI/2,paint:0x0f1214,dust:.10}],k)){
  const f=new Face(k.b,x,0,z,yaw);for(const s of [-1,1]){const q=[f.at(-.72,.70,s*.868),f.at(.58,.70,s*.868),f.at(.58,1.09,s*.868),f.at(-.72,1.09,s*.868)] as const;s>0?cloth.quad(q[0],q[1],q[2],q[3],'car'):cloth.quad(q[1],q[0],q[3],q[2],'car')}
  return
 }
 const {b,low}=k,f=new Face(b,x,0,z,yaw),body=paint('fibre',0x111518),trim=paint('render',0x1a1d1f),pane=paint('glass',0x2a343a),n=low?10:20
 // Along u the nose is at the right. Half width at the sill and at the belt, height of the belt and of the bonnet.
 const W=.98,G=.80,floor_=.42,belt=1.16,roof=1.93,hood=1.17,U0=-2.18,U1=2.24,shell=(p:readonly Q[],w0:number,w1:number)=>{for(let i=0;i<p.length;i++){const a=p[i],e=p[(i+1)%p.length];b.quad(body,f.at(a[0],a[1],w0),f.at(a[0],a[1],-w0),f.at(e[0],e[1],-w1),f.at(e[0],e[1],w1),[0,0,1])}}
 for(const s of [-1,1]){
  // The flank with two arches cut out of it.
  const arch=(c:number):Q[]=>Array.from({length:9},(_,i)=>{const a=PI-PI*i/8;return [c+.53*cos(a),.43+.55*sin(a)]}),line:Q[]=[[U0,floor_+.1],...arch(-1.32),...arch(1.42),[U1-.06,floor_+.1],[U1,.80],[U1-.10,hood-.05]],top=(u:number)=>u>1.0?hood-.05-.03*(u-1):belt
  for(let i=1;i<line.length;i++){const a=line[i-1],e=line[i];if(e[0]-a[0]<.01)continue;const q:[P3,P3,P3,P3]=[f.at(a[0],a[1],s*W),f.at(e[0],e[1],s*W),f.at(e[0],top(e[0]),s*(W-.05)),f.at(a[0],top(a[0]),s*(W-.05))];s>0?b.quad(body,...q):b.quad(body,q[1],q[0],q[3],q[2])}
  // Dark plastic round the arches, sill, door joints, handles.
  for(const c of [-1.32,1.42]){const p=arch(c);for(let i=1;i<p.length;i++)b.bar(trim,f.at(p[i-1][0],p[i-1][1],s*(W+.01)),f.at(p[i][0],p[i][1],s*(W+.01)),.05,.07,false)
   b.pipe(paint('render',0x141516),[f.at(c,.41,s*(W-.27)),f.at(c,.41,s*(W+.0))],.405,n,.405,true);b.pipe(paint('steel',0x4a4f52),[f.at(c,.41,s*(W-.02)),f.at(c,.41,s*(W+.012))],.27,n,.25,true);if(!low)for(let i=0;i<5;i++){const a=i*2*PI/5+.3;b.bar(paint('steel',0xaab0b2),f.at(c+.05*cos(a),.41+.05*sin(a),s*(W+.02)),f.at(c+.24*cos(a),.41+.24*sin(a),s*(W+.02)),.06,.02,false)}}
  f.box(trim,-.80,.90,.36,.50,s>0?W-.06:-W-.02,s>0?W+.02:-W+.06,'');for(const u of low?[]:[-.42,.42])f.box(trim,u-.006,u+.006,.52,belt,s>0?W-.03:-W-.004,s>0?W+.004:-W+.03,'k');for(const u of low?[]:[-.30,.54])f.box(trim,u-.1,u+.08,1.02,1.06,s>0?W-.04:-W-.012,s>0?W+.012:-W+.04,'')
  // The house upon it leans in a little. Windows in four panes.
  const inn=(v:number)=>W-.05-(W-.05-G)*(v-belt)/(roof-belt),P=(u:number,v:number,o=0):P3=>f.at(u,v,s*(inn(v)+o)),face=(m:typeof body,q:[P3,P3,P3,P3])=>s>0?b.quad(m,...q):b.quad(m,q[1],q[0],q[3],q[2]);face(body,[P(U0+.04,belt),P(1.02,belt),P(.52,roof),P(U0+.12,roof)])
  for(const [a,e,d] of [[-2.02,-1.30,-.0],[-1.12,-.34,0],[-.24,.46,0]] as const)face(pane,[P(a,belt+.07,.012),P(e,belt+.07,.012),P(e+d,roof-.14,.012),P(a+.03,roof-.14,.012)]);face(pane,[P(.52,belt+.07,.012),P(.90,belt+.07,.012),P(.56,roof-.15,.012),P(.52,roof-.15,.012)])
  f.box(body,.86,1.02,belt+.05,belt+.26,s>0?W-.02:-W-.18,s>0?W+.18:-W+.02,'');f.box(trim,-2.0,.4,roof+.02,roof+.07,s>0?G-.16:-G+.10,s>0?G-.10:-G+.16,'')
  // The sign of the show on both doors.
  const cw=[f.at(-1.02*1,.60,s*(W+.018)),f.at(.78,.60,s*(W+.018)),f.at(.78,1.14,s*(W-.032)),f.at(-1.02,1.14,s*(W-.032))] as const;s>0?cloth.quad(cw[0],cw[1],cw[2],cw[3],'car'):cloth.quad(cw[1],cw[0],cw[3],cw[2],'car')
 }
 shell([[U1,.80],[U1-.10,hood-.05]],W,W-.05);b.quad(body,f.at(1.0,hood,W-.05),f.at(U1-.10,hood-.05,W-.05),f.at(U1-.10,hood-.05,-W+.05),f.at(1.0,hood,-W+.05),[0,0,1]);b.quad(pane,f.at(1.04,belt+.02,W-.10),f.at(1.04,belt+.02,-W+.10),f.at(.54,roof-.03,-G+.04),f.at(.54,roof-.03,G-.04))
 b.quad(body,f.at(U0+.12,roof,G),f.at(.52,roof,G),f.at(.52,roof,-G),f.at(U0+.12,roof,-G),[0,0,1]);b.quad(body,f.at(U0+.0,floor_+.1,-W),f.at(U0+.0,floor_+.1,W),f.at(U0+.04,belt,W-.05),f.at(U0+.04,belt,-W+.05));b.quad(body,f.at(U0+.04,belt,-W+.05),f.at(U0+.04,belt,W-.05),f.at(U0+.12,roof,G),f.at(U0+.12,roof,-G));b.quad(pane,f.at(U0+.05,belt+.1,-W+.2),f.at(U0+.05,belt+.1,W-.2),f.at(U0+.10,roof-.14,G-.12),f.at(U0+.10,roof-.14,-G+.12))
 b.quad(trim,f.at(U1+.005,.52,W-.02),f.at(U1+.005,.52,-W+.02),f.at(U1+.012,.80,-W+.02),f.at(U1+.012,.80,W-.02));for(const s of [-1,1]){b.pipe(paint('fibre',0xe9eef0),[f.at(U1-.04,.93,s*.72),f.at(U1+.0,.93,s*.72)],.10,low?6:12,.10,true);f.box(paint('fibre',0xa31f1c),U0-.02,U0+.02,.86,1.04,s*.86-.06,s*.86+.06,'')}f.box(trim,U1-.02,U1+.03,.84,1.02,-.55,.55,'')
 b.pipe(paint('render',0x141516),[f.at(U0-.26,1.10,.12),f.at(U0-.02,1.10,.12)],.40,n,.40,true);b.pipe(paint('steel',0x7f8587),[f.at(U0-.275,1.10,.12),f.at(U0-.25,1.10,.12)],.24,n,.24,true)
 f.box(trim,-2,2,.30,.46,-.8,.8,'t')
}
export function*ring(k:Kit,work:Work,cloth:Cloths,site:number,c:Course,low:boolean,root:T.Object3D):Generator<undefined,Things,undefined>{
 const {b,r,l,person}=k,things:Things=[],g=garden(site,low),near=clearance(c)
 // ---- boards: cloth on frames of two metres and a half with a black batten, and black net above it so that no foot shows below the tables
 const board=(p:Q,q:Q,what:string,u0:number,h=1.0,net=.30)=>{
  const L=hypot(q[0]-p[0],q[1]-p[1]),n=ceil(L/(low?5:2.5)),d:Q=[(q[0]-p[0])/L,(q[1]-p[1])/L],out:Q=[-d[1],d[0]],back=paint('fibre',0x23282b),mesh=paint('canvas',0x16191b);let shift=.05*(r()-.5)
  for(let i=0;i<n;i++){const s=L*i/n,e=L*(i+1)/n,k0=shift,k1=shift=.05*(r()-.5),H=h+.012*(r()-.5),P=(t:number,o:number,y:number):P3=>[p[0]+d[0]*t-out[0]*o,y,p[1]+d[1]*t-out[1]*o],a=P(s,k0,.02),z=P(e,k1,.02),X=P(s,k0+.03,H),Z=P(e,k1+.03,H)
   cloth.quad(a,z,Z,X,what,u0+s);b.quad(back,P(e,k1+.02,.0),P(s,k0+.02,.0),P(s,k0+.05,H),P(e,k1+.05,H));b.bar(back,P(s,k0+.05,H+.01),P(e,k1+.05,H+.01),.05,.05,false);b.bar(back,P(s,k0+.08,0),P(s,k0+.09,H+net),.045,.045,false)
   if(net){const w=.78+.4*r();b.hue=[w,w,w];b.leaf(mesh,P(s,k0+.09,H-.05),P(e,k1+.09,H-.05),P(e,k1+.10,H+net-.03*r()),P(s,k0+.10,H+net-.03*r()));b.hue=undefined}}
 }
 board([21.9,56.80],[-43.75,54.38],'stand',0,1.02,0);board([-43.75,54.38],[-48.7,51.46],'stand',13.6,1.02,0);board([-48.7,51.46],[B[0]+.05,B[1]-.05],'stand',19.5,1.02,0);board([B[0],B[1]],[C[0],C[1]+.1],'south',50,1.0,.12);board([C[0]+.1,C[1]],[D[0]-.1,D[1]],'south',0);board([D[0],D[1]+.1],[E[0],E[1]-.1],'west',0);board([E[0]-.1,E[1]],[34.2,60],'west',51.6);board([28.4,60],[22.0,57.0],'west',22.2,1.0,.1)
 // Grass out of a roll, a metre wide, before the boards of the stand. It is laid in lengths and lifts at the joints.
 {const lawn=paint('render',0x3f7a2c),n=low?6:22,x0=21.4,x1=-43.4;for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,e=x0+(x1-x0)*(i+1)/n,z=(x:number)=>54.38+(x+43.75)*.0369,k_=.86+.26*r();b.hue=[k_,k_,k_*.9];b.quad(lawn,[e,.022,z(e)-.98-.03*r()],[a,.022,z(a)-.98-.03*r()],[a,.026,z(a)-.03],[e,.026,z(e)-.03],[1,0,0])}b.hue=undefined
  // Plants the crew has parked there until the next class.
  for(const [x,w] of [[-38,'grass'],[-31.4,'pink'],[-20.8,'box'],[-9.6,'white'],[4.2,'grass'],[12.8,'violet'],[18.6,'box']] as const)if(near(x,54.4)>1.6)tub(k,x,0,54.0+(x+43.75)*.0369,.46+.3*r(),w,.42)}
 yield
 // On the east side a fence of brown planks stands behind the boards, and behind that the hedge of the terrace.
 {const m=()=>paint('timber',[0x6d4a31,0x7a5538,0x614330][floor(3*r())]),x=B[0]-.42;for(let z=49.6;z>10.6;z-=2.42){b.slab(m(),x,.66,z,.17,1.32,.17,'b');if(z-2.42>9.5)for(const y of [.62,1.12])b.slab(m(),x-.10,y+.01*(r()-.5),z-1.21,.05,.22,2.44,'')}
  g.hedge([-51.35,49.2],[-51.45,10.4],.72,1.06,{piece:low?13:6.5,tint:0xc9d3a4})}
 g.end(k.glass);yield
 // ---- the bed before the gate
 {
  const [x,z]=island,rx=4.7,rz=3.3,yaw=.62,f=new Face(b,x,0,z,yaw),at=(u:number,v:number,y=0):P3=>f.at(u*rx,y,v*rz),n=low?18:40;for(let i=0;i<n;i++){const a=i*2*PI/n,e=(i+1)*2*PI/n;b.tri(bark(),at(cos(e),sin(e),.03),at(cos(a),sin(a),.03),at(0,0,.30),[1,0,0]);b.bar(paint('timber',0x5b4632),at(cos(a)*1.02,sin(a)*1.02,.06),at(cos(e)*1.02,sin(e)*1.02,.06),.12,.08,false)}
  // Broad leaves all round, ferns behind them.
  for(let j=0;j<2;j++)for(let i=0,m=low?26:58;i<m;i++){const a=(i+j*.5+.3*r())*2*PI/m,q=.93-.13*j,p=at(cos(a)*q,sin(a)*q,.04);const w=.7+.5*r(),v=.50+.34*r();l.tuft((i+j)%4===1?'sedge':'fern',p[0]+.12*(r()-.5),p[1],p[2]+.12*(r()-.5),(low?.9:.74)*w,(low?.5:.40)*(.7+.6*r()),low?2:4,{ao:.8,tint:new T.Color(v,v*1.02,v*.86)})}
  // Balls of box on stems, no two at one height; gold privet low between them; a few small firs; hydrangeas.
  for(let i=0;i<11;i++){const a=i*2.4+.4,q=.18+.40*((i*.37)%1),p=at(cos(a)*q*1.35,sin(a)*q*1.1,.2),h=1.15+.75*r(),s=.36+.12*r();b.pipe(paint('timber',0x6a5743),[[p[0],p[1]-.1,p[2]],[p[0]+.04*(r()-.5),p[1]+h,p[2]+.04*(r()-.5)]],.026,low?3:5);shorn(k,p[0],p[1]+h+s*.55,p[2],s)}
  for(let i=0;i<(low?7:13);i++){const a=i*2.1+.9,q=.55+.2*r(),p=[...at(cos(a)*q,sin(a)*q,.12)] as [number,number,number],s=.36+.2*r();shorn(k,p[0],p[1]+s*.55,p[2],s*1.15,i%3===0)}
  for(let i=0;i<5;i++){const a=i*1.3+.2,q=.36+.2*r(),p=at(cos(a)*q,sin(a)*q,.18),h=.95+.8*r();for(let j=0,m=low?5:11;j<m;j++){const v=j/m;l.dome('firT',[p[0],p[1]+h*v,p[2]],[.42*(1-v)+.08,.14,.42*(1-v)+.08],low?3:7,.26*(1-.4*v),{from:-.3,shade:.6})}}
  // Petunias in drifts of one colour, as they come out of the trays.
  for(let i=0;i<(low?7:17);i++){const a=i*2*PI/(low?7:17)+.2*r(),c_=[petals.white,petals.violet,petals.white,plum,petals.violet][i%5],w=.55+.4*r();for(let e=0,m=low?1:3;e<m;e++){const p=at(cos(a+(e-1)*.09)*(.74-.05*(e%2)),sin(a+(e-1)*.09)*(.74-.05*(e%2)),.20);l.dome('petunias',[p[0],p[1]+.03*r(),p[2]],[.34*w,.15,.34*w],low?4:9,(low?.30:.17)*(.85+.3*r()),{from:.05,bloom:true,tints:[c_],shade:.65})}}
  things.push({x,z,r:5.2,h:1.8})
 }
 yield
 letters(k,things,near);yield
 {const p=([[25.7,39.9],[26.4,38.4],[24.2,37.8],[12.2,49.4],[27.2,36.6],[9.4,50.4]] as Q[]).find(([x,z])=>near(x,z)>2.6&&!things.some(t=>hypot(t.x-x,t.z-z)<t.r+2.0));if(p){planter(k,p[0],p[1],.35);things.push({x:p[0],z:p[1],r:2.0,h:1.9})}}
 yield
 const free=(x:number,z:number,m:number)=>near(x,z)>m&&!things.some(t=>hypot(t.x-x,t.z-z)<t.r+.9),spot=(list:readonly Q[],m:number)=>list.find(([x,z])=>free(x,z,m))
 // A clock on the sand among violet and white, as the timekeepers have it photographed.
 {const p=spot([[-10.1,20.5],[-8.4,22.4],[-12,17.6],[-41,18],[-44,42]],2.3);if(p){const [x,z]=p;clock(k,work,cloth,x,z,.22);for(let i=0;i<(low?5:10);i++){const a=i*2*PI/(low?5:10),e:[number,number,number]=[x+.86*cos(a),.12,z+.86*sin(a)];i%3===0?l.tuft('fern',e[0],.02,e[2],.7,.5,low?2:4):(l.dome('geranium',e,[.34,.18,.34],low?3:6,.22,{from:0,shade:.4}),l.dome('petunias',[e[0],.18,e[2]],[.36,.2,.36],low?3:9,.18,{from:-.1,bloom:true,tints:i%2?[petals.violet,petals.blue]:[petals.white],shade:.65}))}things.push({x,z,r:1.25,h:2.3})}}
 // The bed in the colours of the country: a raft of dark leaves cut in the wood, and on it, aslant, chrysanthemums as round as balls in red, white and blue.
 {const p=spot([[5.5,11.8],[3.6,14],[8,9.6],[-30,20],[12,20],[-24,30]],2.6);if(p){const [x,z]=p,f=new Face(b,x,0,z,.5),A=1.62,B_=.86,k0=new T.Color(.62,.52,.50)
  f.box(paint('render',0x232c17),-A*.96,A*.96,0,.10,-B_*.94,B_*.94,'b');for(let i=0,n=low?26:104;i<n;i++){const u=(2*((i*.618034)%1)-1)*A,q=(2*((i+.5)/n)-1)*B_,edge=max(abs(u)/A,abs(q)/B_),e=f.at(u,.02+.15*(1-edge**4),q),g=.8+.45*r();l.tuft('strap',e[0],e[1],e[2],(low?.66:.46)*(.85+.3*r()),.17+.11*r(),low?2:4,{tint:k0.clone().multiplyScalar(g)})}
  for(let i=0,n=low?16:58;i<n;i++){const u=-.72+1.44*((i*.618034)%1),q=-.44+.88*((i+.5)/n),k=u+q*.55;if(abs(k)>.78)continue;const e=f.at(u,.34+.06*r(),q),c=k<-.26?petals.blue:k<.24?petals.white:petals.red;l.dome('hydrangeas',[e[0],e[1],e[2]],[.095,.085,.095],low?2:5,low?.15:.115,{from:-.1,bloom:true,tints:[c],shade:.78})}
  things.push({x,z,r:1.9,h:.4})}}
 // The crate from the port, a palm-sized piece of the harbour under a head of grasses.
 {const p=spot([[-37,34.8],[-40,30],[-43.6,24],[-44,44]],2.2);if(p){const [x,z]=p,f=new Face(b,x,0,z,.9),w=.62;for(let i=0;i<4;i++){const q=f.turned(0,0,0,i*PI/2);cloth.quad(q.at(-w,.02,w),q.at(w,.02,w),q.at(w,1.02,w),q.at(-w,1.02,w),'crate')}b.quad(bark(),f.at(-w,1.0,w),f.at(w,1.0,w),f.at(w,1.0,-w),f.at(-w,1.0,-w));for(let i=0;i<(low?2:4);i++)l.tuft('feathergrass',x+.5*(r()-.5),.98,z+.5*(r()-.5),.9,.95,low?2:5);l.dome('petunias',[x,1.0,z],[.74,.24,.74],low?5:18,.18,{from:-.4,bloom:true,tints:[petals.violet,petals.white,petals.violet],shade:.65});things.push({x,z,r:1.1,h:1.6})}}
 // The black car, with pots of grass pushed up against its wheels.
 {const p=spot([[29.6,13.6],[31.5,16.5],[27.8,10.4],[38,20],[41,30],[-44,17]],3.5);if(p){const [x,z]=p,yaw=.34,f=new Face(b,x,0,z,yaw);car(k,cloth,x,z,yaw,root);for(const [u,o,w] of [[-2.0,1.45,'grass'],[-1.1,1.5,'grass'],[.15,1.42,'violet'],[1.3,1.5,'grass'],[2.1,1.38,'grass'],[2.75,.55,'pink'],[-2.9,.7,'box'],[-2.85,-.5,'grass'],[2.8,-.6,'grass'],[-1.4,-1.5,'grass'],[.3,-1.45,'violet'],[1.6,-1.5,'grass']] as const){const e=f.at(u,0,o);tub(k,e[0],0,e[2],w==='violet'?.95:.34,w,.32)}things.push({x,z,r:2.9,h:1.9})}}
 yield
 // ---- the gate: an arch full of air, a clock and grasses in sacks on one side, the flags of the nations leaning together on the other
 {
  const x=31.3,z=61.7,yaw=PI-.02,f=new Face(b,x,0,z,yaw),R=2.72,T=.44,V=1.9,m=navy(),n=low?12:28,pts:P3[]=[f.at(-R,0,0),f.at(-R,V*.5,0)];for(let i=0;i<=n;i++){const a=PI-PI*i/n;pts.push(f.at(R*cos(a),V+R*1.0*sin(a),0))}pts.push(f.at(R,V*.5,0),f.at(R,0,0));b.pipe(m,pts,T,low?7:14)
  // The names run round it, upright at its feet and level at the top.
  const strip=(a0:number,a1:number,s0:number,s1:number,o:number,flip:boolean)=>{const N=low?4:9,P=(q:number,R_:number):P3=>{const a=a0+(a1-a0)*q;return f.at(R_*cos(a),V+R_*sin(a),o)};for(let i=0;i<N;i++){const p=i/N,e=(i+1)/N;cloth.slice(P(p,R-.30),P(e,R-.30),P(e,R+.30),P(p,R+.30),'arch',s0+(s1-s0)*p,s0+(s1-s0)*e)}void flip}
  strip(PI*1.0,PI*.70,.0,.28,T+.012,false);strip(PI*.63,PI*.37,.36,.64,T+.012,false);strip(PI*.30,0,.72,1,T+.012,false)
  // Behind, where the riders wait, the same names, read from that side.
  strip(0,PI*.30,.0,.28,-T-.012,false);strip(PI*.37,PI*.63,.36,.64,-T-.012,false);strip(PI*.70,PI,.72,1,-T-.012,false)
  // It is sewn from short lengths, and at every seam the cloth draws in a little.
  if(!low)for(let i=1;i<12;i++){const a=PI*i/12,q=(d:number):P3=>f.at(R*cos(a+d),V+R*sin(a+d),0);b.pipe(paint('canvas',0x14243f),[q(-.006),q(.006)],T+.008,16)}
  // Ropes, sand bags and the fan that never stops.
  for(const s of [-1,1]){b.pipe(paint('canvas',0xd9d6c8),[f.at(s*2.4,V+1.6,-.1),f.at(s*4.0,.05,-1.9)],.010,3);
   // Bags of sand on its feet, two and one, each lying as it fell.
   for(const [u,v,o,t] of [[-.16,.10,-.60,.10],[.17,.10,-.66,-.22],[.02,.28,-.62,.34]] as const){const h=.26,c=cos(t)*h,e=sin(t)*h,k=.82+.3*r(),at=(q:number):P3=>f.at(s*R+u+c*q,v-.02*abs(q),o+e*q),bag=paint('canvas',0x7d7460),n=low?5:9;b.hue=[k,k,k*.96];b.pipe(bag,[at(-1),at(-.72)],.045,n,.10);b.pipe(bag,[at(-.72),at(.72)],.10,n);b.pipe(bag,[at(.72),at(1)],.10,n,.045);b.hue=undefined}}
  // The fan: a drum of yellow plastic on two feet with a grille on either side, a hose of the same cloth into the foot of the arch, and its cable.
  {const g=f.turned(-R-.22,0,-1.55,.5),y=paint('fibre',0xd39a1d),n=low?8:18,wire=paint('steel',0x9ba0a1),p=(u:number,v:number,o:number)=>g.at(u,v,o);b.pipe(y,[p(-.17,.33,0),p(.17,.33,0)],.27,n);b.pipe(y,[p(-.12,.33,0),p(.12,.33,0)],.285,n)
   for(const e of [-1,1]){b.pipe(black(),[p(e*.150,.33,0),p(e*.172,.33,0)],.27,n,.235,true);if(!low){for(const q of [.07,.13,.19])b.pipe(wire,[p(e*.176,.33,0),p(e*.180,.33,0)],q,14);for(let i=0;i<6;i++){const a=i*PI/6;b.pipe(wire,[p(e*.180,.33+.24*sin(a),.24*cos(a)),p(e*.180,.33-.24*sin(a),-.24*cos(a))],.006,3)}}}
   for(const u of [-.12,.12])g.box(black(),u-.03,u+.03,0,.08,-.25,.25,'b');b.pipe(black(),[p(0,.59,-.10),p(0,.70,-.08),p(0,.70,.08),p(0,.59,.10)],.018,low?3:6);b.pipe(m,[p(0,.42,.20),p(.02,.40,.55),f.at(-R-.02,.34,-.42)],.13,low?6:10,.15);b.pipe(black(),[p(-.1,.10,-.22),p(-.3,.015,-.7),p(-1.1,.015,-.9),p(-1.7,.015,-.3),p(-3.1,.015,-.5)],.011,3)}
  clock(k,work,cloth,27.7,60.55,PI-.35)
  for(const [u,w] of [[26.6,'grass'],[25.6,'grass'],[24.7,'violet'],[36.2,'grass'],[37.0,'white']] as const){const q=u<30?57+(u-22)*.4615+.75:60-(u-34.1)*1.18+.9;b.slab(paint('canvas',0xa88a5e),u,.26,q,.56,.52,.5,'b');l.tuft('sedge',u,.48,q,.95,1.15,low?3:7);if(w!=='grass')l.dome('petunias',[u,.52,q],[.42,.2,.4],low?4:10,.18,{from:-.3,bloom:true,tints:w==='violet'?[petals.violet]:[petals.white],shade:.65})}
  // Seven flags lean together in a rack until the ceremony, each on a white pole of its own.
  ['NED','BEL','GER','IRL','GBR','FRA','USA'].forEach((team,i)=>{const a=-.9+.3*i+.08*(r()-.5),x0=35.5+.42*sin(a),z0=60.9+.3*cos(a),h=2.35+.25*r(),lx=.55*sin(a),lz=.38*cos(a)-.2,top:P3=[x0+lx,h,z0+lz];b.pipe(paint('fibre',0xecebe6),[[x0,0,z0],top],.017,low?3:5);work.fly?.({at:[top[0]-lx*.03,h-.05,top[2]-lz*.03],w:.88,h:.58,team,dir:.9+.5*r(),force:.30+.12*r()})})
  // A field gate stands open against the boards, and a wall of white cloth waits for the interviews.
  const gate=new Face(b,34.3,0,60.7,-2.05),w=paint('timber',0x7b5a3c);for(const v of [.22,.52,.82,1.12])gate.box(w,.05,2.9,v-.05,v+.05,-.03,.03,'');for(const u of [.05,1.45,2.9])gate.box(w,u-.05,u+.05,.05,1.25,-.045,.045,'b');b.bar(w,gate.at(.1,.25,.05),gate.at(2.85,1.1,.05),.03,.09,false)
  const s=new Face(b,39.9,0,58.6,-2.42);cloth.quad(s.at(-1.6,.15,.03),s.at(1.6,.15,.03),s.at(1.6,2.25,.03),s.at(-1.6,2.25,.03),'wall');b.quad(paint('canvas',0xd8d9d6),s.at(1.6,.15,0),s.at(-1.6,.15,0),s.at(-1.6,2.25,0),s.at(1.6,2.25,0));for(const u of [-1.55,1.55])b.pipe(galv(),[s.at(u,0,-.02),s.at(u,2.27,-.02)],.022,low?3:5)
  // Stewards, grooms with a bucket, and whoever rides next and looks how the course is ridden.
  for(const [x,z,t] of [[27.0,62.6,PI-.2],[26.1,63.0,PI+.3],[35.9,62.7,PI+.4],[36.8,63.2,PI],[37.4,62.2,PI+.7],[28.2,64.8,.6],[34.9,65.4,PI-.4],[25.0,61.6,PI+.2],[38.6,60.4,PI+.6]] as const)person(x+.2*(r()-.5),0,z+.2*(r()-.5),false,t);for(const [x,z] of [[26.4,62.0],[36.2,63.9]] as const)b.turn(paint('fibre',x<30?0x2b4f8a:0x3a3b3c),x,z,[[.12,0],[.16,.28],[.15,.28],[.11,.03]],low?6:10)
 }
 yield
 // ---- along the edge: loudspeakers on poles, chairs of the stewards, a table with a computer
 for(const [x,z] of [[-49.4,14.6],[-20.6,2.6],[10.4,-4.6],[35.6,-8.2],[48.2,36.8],[-48.9,47.6]] as const)if(free(x,z,1.3)){b.turn(black(),x,z,[[.24,0],[.24,.03],[.03,.05],[.025,1.55]],low?5:9);b.slab(black(),x,1.75,z,.27,.42,.26,'')}
 for(const [x,z,t] of [[24.2,58.9,PI+.3],[-46.9,51.9,2.6],[47.9,43.4,-2.0]] as const)if(free(x,z,1.0)){const f=new Face(b,x,0,z,t),w=paint('timber',0xc08a4e);f.box(w,-.22,.22,.42,.46,-.2,.2,'');f.box(w,-.22,.22,.68,.86,-.22,-.19,'');if(!low)for(const s of [-1,1]){b.bar(w,f.at(s*.2,0,-.2),f.at(s*.2,.45,.18),.03,.03);b.bar(w,f.at(s*.2,0,.2),f.at(s*.2,.86,-.21),.03,.03)}person(x,0,z,true,t)}
 for(const [x,z,w] of [[-53.0,52.8,'flagG'],[45.4,48.6,'flagN'],[42.6,52.2,'flagD'],[24.8,59.2,'flagN']] as const)hangs(b,f=>work.fly?.(f),x,z,6.8+.3*r(),w,low)
 {const [x,z]=[44.8,54.6];pagoda(b,x,0,z,-1.9,4,{low,r,h:2.4,walls:'kl'})}
 return things
}
void stand;void A;void abs
