// What a rider sees over the tents on the way home: the old city of Aachen on its low hill,
// after photographs from the Lousberg. The eight sides of the emperor's chapel under a folded
// cap of slate, the tall glass choir on one side and the west tower on the other, the town
// hall with two helms that do not match, and the woods of the border behind.
import type {Building} from '../estate'
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {ridge,stand} from './behind'
import {Body,type P3} from './body'
import {Face,courses} from './joinery'
import {washed} from './lived'
import {paint} from './surfaces'

const {sin,cos,PI,abs,floor,max}=Math
const wall=()=>paint('stone',0x9d9482),trim=()=>paint('stone',0xbdb4a1),dark=()=>paint('render',0x2c3132),lead=()=>paint('zinc',0x7f8a8c),slates=()=>[0x4c545b,0x565e64,0x434b53].map(c=>paint('brick',c))
const spread=(n:number)=>abs(sin(n*12.9898)*43758.5453)%1
// The city climbs from the brook to the cathedral and down again.
const rise=(x:number,z:number)=>3+9*Math.exp(-(((x+6)/190)**2))*Math.min(1,max(0,(z-290)/90))
// A pointed window: dark glass between two mullions.
function lancet(f:Face,u:number,v:number,w:number,h:number,o:number,low:boolean){
 const {b}=f,D=dark(),n=low?2:5,q=(t:number)=>{const s=t<.5?-1:1,k=abs(2*t-1);return f.at(u+s*w/2*k,v+h-w*.95*k**1.7,o+.06)}
 f.box(D,u-w/2,u+w/2,v,v+h-w*.95,o,o+.06,'k');for(let i=0;i<2*n;i++)b.tri(D,f.at(u,v+h-w*.95,o+.06),q((i+1)/2/n),q(i/2/n),f.way(1,0))
 if(!low)for(const e of w>2.2?[-.17,.17]:[0])f.box(trim(),u+e*w-.09,u+e*w+.09,v,v+h-w*.3,o+.06,o+.24,'ktb')
}
// A small stone spike on a buttress, crocketed when one can see it.
const spike=(b:Body,p:P3,r:number,h:number)=>b.turn(trim(),p[0],p[2],[[r,p[1]],[r,p[1]+h*.32],[r*1.35,p[1]+h*.36],[r*.8,p[1]+h*.42],[.04,p[1]+h]],4,[0,1,0],undefined,PI/4,PI/4+2*PI)
// Gabled roof along u with its slates laid in courses.
function saddle(f:Face,u0:number,u1:number,o0:number,o1:number,v:number,up:number,low:boolean,hipped=0){
 const {b}=f,m=(o0+o1)/2,S=slates(),e=.7;courses(b,S,f.at(u0-e,v-.4,o1+e),f.at(u1+e,v-.4,o1+e),f.at(u1-hipped,v+up,m),f.at(u0+hipped*.3,v+up,m),low?3:1.3);courses(b,S,f.at(u1+e,v-.4,o0-e),f.at(u0-e,v-.4,o0-e),f.at(u0+hipped*.3,v+up,m),f.at(u1-hipped,v+up,m),low?3:1.3)
 for(const [u,s] of [[u0,-1],[u1,1]])b.tri(hipped?S[0]:wall(),f.at(u,v-.4,s<0?o0:o1),f.at(u,v-.4,s<0?o1:o0),f.at(u-s*(s>0?hipped:hipped*.3),v+up,m),f.way(s,0));b.bar(lead(),f.at(u0,v+up+.1,m),f.at(u1-hipped,v+up+.1,m),.4,.5)
}
function minster(root:Parameters<typeof stand>[0],low:boolean){
 const x=12,z=372,b=new Body(),f=new Face(b,x,rise(x,z)-1,z,PI+.34),W=wall(),S=trim(),L=lead(),D=dark(),y0=f.y,n=low?8:16
 // Sixteen sides round the eight: two storeys of the ninth century, patched in every one since.
 const flat=(sides:number,r:number,from:number,m:Parameters<Body['turn']>[0],v0:number,v1:number,tone:number)=>{for(let i=0;i<sides;i++){const a=from+(i+.5)*2*PI/sides,g=new Face(b,x+r*cos(PI/sides)*sin(a),y0,z+r*cos(PI/sides)*cos(a),a),h=r*sin(PI/sides),t=tone*(.9+.2*spread(i*3+r));washed(b,[t,t*.985,t*.95],()=>g.box(m,-h,h,v0,v1,-.6,0,'b'))}}
 const each=(sides:number,r:number,from:number,draw:(g:Face,h:number,i:number)=>void)=>{for(let i=0;i<sides;i++){const a=from+(i+.5)*2*PI/sides;draw(new Face(b,x+r*cos(PI/sides)*sin(a),y0,z+r*cos(PI/sides)*cos(a),a),r*sin(PI/sides),i)}}
 flat(16,18.6,0,W,0,20.5,1);each(16,18.6,0,(g,h,i)=>{g.box(S,-h,h,19.9,20.7,-.2,.5,'k');g.box(D,-1,1,12.4,16.6,0,.05,'k');if(i%5!==2)g.box(D,-.9,.9,3.6,7.4,0,.05,'k')});b.turn(slates()[1],x,z,[[19.1,y0+20.6],[11,y0+25]],16)
 flat(8,11.4,PI/8,W,20,36.5,1.04);each(8,11.4,PI/8,(g,h,i)=>{
  lancet(g,0,25.4,2.6,8.2,0,low);for(const e of [-1,1])g.box(S,e*h-.5,e*h+.5,22,36.5,-.2,.5,'b');g.box(S,-h,h,35.9,36.7,-.1,.7,'k')
  // A steep gable on every side, blind arches in it, no two mended with the same stone.
  const t=.92+.16*spread(i*7);washed(b,[t,t*.98,t*.94],()=>b.tri(W,g.at(-h,36.7,.1),g.at(h,36.7,.1),g.at(0,43.4,.1),g.way(1,0)));for(const e of [-1,1])b.bar(S,g.at(e*h,36.8,.25),g.at(0,43.6,.25),.5,.5);if(!low)for(const u of [-1.6,0,1.6])g.box(D,u-.4,u+.4,37.5,u?39.2:41,.1,.16,'k');spike(b,g.at(0,43.2,.1),.35,2.6)
 })
 // The cap: sixteen folds that swell and draw in, a lantern, a little helm.
 {const cap=[[11,36.5],[11.3,39],[10.7,42],[9.2,45.2],[7,48],[5,50.2],[3.7,52],[3,53.6]],R=slates(),N=16;for(let i=0;i<N;i++)for(let j=1;j<cap.length;j++){const a=PI/8+i*2*PI/N,c=a+2*PI/N,q=(k:number,t:number,o=0):P3=>[x+(cap[k][0]+o)*sin(t),y0+cap[k][1],z+(cap[k][0]+o)*cos(t)],m=(a+c)/2,v=.86+.26*spread(i*5+j);washed(b,[v,v,v*1.03],()=>{for(const [p,r,s,u] of [[a,m,0,.55],[m,c,.55,0]])b.quad(R[(i+j)%3],q(j-1,p,s),q(j-1,r,u),q(j,r,u*.7),q(j,p,s*.7),[cos(m),0,-sin(m)])})}
  b.turn(S,x,z,[[3.4,y0+53.4],[3.4,y0+54.2],[2.5,y0+54.4],[2.5,y0+58.2],[3.3,y0+58.4],[3.3,y0+58.9]],8);each(8,2.7,0,g=>g.box(D,-.5,.5,54.9,57.7,0,.06,'k'));b.turn(slates()[0],x,z,[[3.2,y0+58.9],[2.5,y0+60.2],[1.1,y0+61.8],[.4,y0+64.4],[.12,y0+67.4]],8);b.pipe(L,[[x,y0+67,z],[x,y0+70,z]],.12,4)}
 // The choir: more glass than wall, twenty-seven metres of it, under one steep roof.
 const u1=43,o=6.9,H=33;washed(b,[1.06,1.05,1.0],()=>f.box(W,14,u1,0,H,-o,o,'b'));for(const s of [1,-1]){const g=s>0?new Face(b,...f.at(0,0,o),f.yaw):new Face(b,...f.at(0,0,-o),f.yaw+PI),k=s
  for(let i=0;i<5;i++){const u=17.4+i*5.9;lancet(g,k*(u+2.9),5.4,3.7,25,0,low);g.box(W,k*u-.6,k*u+.6,0,H-2,-.1,2.1,'b');g.box(S,k*u-.75,k*u+.75,H-2,H-1.2,-.1,2.3);spike(b,g.at(k*u,H-1.4,1.4),.62,8.4)}g.box(S,k>0?14:-u1,k>0?u1:-14,H-.5,H+.5,-.2,.5);if(!low)for(let i=0;i<24;i++)g.box(S,k*(14.6+i*1.2)-.2,k*(14.6+i*1.2)+.2,H+.5,H+1.5,.1,.35,'b')}
 {const c=f.at(u1,0,0);for(let i=0;i<6;i++){const a=f.yaw+PI/2-PI/2+(i+.5)*PI/6,g=new Face(b,c[0]+o*cos(PI/12)*sin(a),y0,c[2]+o*cos(PI/12)*cos(a),a);g.box(W,-1.9,1.9,0,H,-.5,0,'b');lancet(g,0,5.4,2.5,25,0,low);g.box(W,-2.3,-1.5,0,H-2,-.1,1.7,'b');spike(b,g.at(-1.9,H-2,1),.55,8);g.box(S,-1.9,1.9,H-.5,H+.5,-.2,.5)}}
 saddle(f,13,u1+o,-o,o,H+.4,11.6,low,o);{const p=f.at(31,H+11.4,0);b.turn(L,p[0],p[2],[[1.2,p[1]-1.4],[1,p[1]+2.6],[1.3,p[1]+2.8],[.7,p[1]+5],[.06,p[1]+14]],8)}
 // Chapels between the choir and the eight sides, each with a roof of its own.
 for(const [u,q,w,h,t] of [[-6,16.5,6.2,17,9],[9.5,15,4.2,22,7.4]]){f.box(W,u-w,u+w,0,h,q-9,q+4,'b');for(const e of [-.5,.5])lancet(f,u+e*w,4,1.9,h-7,q+4,low);f.box(S,u-w-.3,u+w+.3,h-.5,h+.3,q-9,q+4.4);const T=f.turned(u,0,q,PI/2);saddle(T,-4,9,-w,w,h+.3,t,low)}
 // The porch between chapel and tower, and the tower the last century finished.
 f.box(W,-31,-15,0,26,-5.4,5.4,'b');saddle(f,-31,-14,-5.4,5.4,26,6.4,low);for(const e of [-26,-20])lancet(f,e,14,2,8,5.4,low)
 const U=-37.5,w=6.4,c=f.at(U,0,0);washed(b,[.94,.92,.88],()=>f.box(W,U-w,U+w,0,43,-w,w,'b'));for(let a=0;a<4;a++){const yaw=f.yaw+a*PI/2,g=new Face(b,c[0]+w*sin(yaw),y0,c[2]+w*cos(yaw),yaw);for(const v of [15,29,42.4])g.box(S,-w-.3,w+.3,v,v+.8,-.2,.5,'k');lancet(g,0,16.8,2.8,10,0,low);for(const e of [-1.9,1.9])lancet(g,e,31,2.1,10.4,0,low);for(const e of [-1,1]){g.box(W,e*w-1.1,e*w+1.1,0,38,-.3,1.5,'b');spike(b,g.at(e*(w-.2),37.5,.6),.8,e*a>0?13:14.5)}
  b.tri(W,g.at(-w*.72,43,-.2),g.at(w*.72,43,-.2),g.at(0,52,-1.4),g.way(1,0));for(const e of [-1,1])b.bar(S,g.at(e*w*.72,43,-.1),g.at(0,52.4,-1.3),.5,.5)}
 b.turn(W,c[0],c[2],[[5.3,y0+43],[5.1,y0+51.6],[5.6,y0+51.9],[5.6,y0+52.7]],8,[0,1,0],undefined,f.yaw+PI/8,f.yaw+PI/8+2*PI);for(let i=0;i<8;i++){const a=f.yaw+i*PI/4,g=new Face(b,c[0]+4.86*sin(a),y0,c[2]+4.86*cos(a),a);lancet(g,0,44.6,1.5,6.2,0,low);spike(b,new Face(b,c[0],y0,c[2],a+PI/8).at(0,52,5.2),.4,5.6)}
 b.turn(slates()[2],c[0],c[2],[[5.1,y0+52.6],[2.7,y0+63],[.14,y0+78.4]],8,[0,1,0],undefined,f.yaw+PI/8,f.yaw+PI/8+2*PI);b.pipe(L,[[c[0],y0+78,c[2]],[c[0],y0+82.4,c[2]]],.16,4);b.bar(L,f.at(U-1,80.8,0),f.at(U+1,80.8,0),.22,.22)
 void n;stand(root,b,'Imperial cathedral',3.2,1.7)
}
// Town hall: nine bays of windows between two towers. The round one is four hundred years older.
function rathaus(root:Parameters<typeof stand>[0],low:boolean){
 const x=-118,z=418,b=new Body(),f=new Face(b,x,rise(x,z)-1,z,PI-.24),W=wall(),S=trim(),D=dark(),y0=f.y,n=low?9:18
 f.box(W,-26,26,0,20,-17,0,'b');for(let i=0;i<9;i++){const u=-22.4+i*5.6;for(const [v,h] of [[2,3.6],[7.6,4.4],[13.8,4.6]]){f.box(S,u-1.65,u+1.65,v-.4,v+h+.4,0,.2,'k');f.box(D,u-1.25,u+1.25,v,v+h,.2,.26,'k');if(!low)f.box(S,u-.1,u+.1,v,v+h,.26,.38,'ktb')}if(i)f.box(S,u-3.1,u-2.5,0,19.4,0,.7,'kb')}
 for(const v of [6.4,12.8,19.4])f.box(S,-26.3,26.3,v,v+.6,-.2,.8,'k');saddle(f,-26,26,-17,0,20.2,15.4,low);for(let i=0;i<(low?4:7);i++){const u=-20+i*(low?13:6.6)+.8*sin(i*4);const v=23.4+(i%2)*4.6,o=-(v-20)*.55;f.box(W,u-1.1,u+1.1,v,v+2.1,o-2,o+.7,'b');f.box(D,u-.7,u+.7,v+.3,v+1.7,o+.7,o+.76,'k');b.tri(W,f.at(u-1.2,v+2.1,o+.7),f.at(u+1.2,v+2.1,o+.7),f.at(u,v+4,o+.7));b.quad(slates()[0],f.at(u-1.4,v+1.9,o+1),f.at(u,v+4.2,o+1),f.at(u,v+4.2,o-3),f.at(u-1.4,v+1.9,o-2.4));b.quad(slates()[0],f.at(u,v+4.2,o+1),f.at(u+1.4,v+1.9,o+1),f.at(u+1.4,v+1.9,o-2.4),f.at(u,v+4.2,o-3))}
 const [ax,,az]=f.at(30.6,0,-9);b.turn(W,ax,az,[[5.6,y0],[5.4,y0+33],[6,y0+33.3],[6,y0+34.4]],n);b.turn(slates()[1],ax,az,[[5.9,y0+34.4],[5.6,y0+37],[3.7,y0+40.4],[2.3,y0+42.6],[2.2,y0+46.4],[2.9,y0+47.6],[2.5,y0+50],[1,y0+52.6],[.3,y0+56],[.1,y0+60]],8)
 const T=f.turned(-31,0,-9,0);T.box(W,-5.2,5.2,0,37,-5.2,5.2,'b');for(let a=0;a<4;a++){const g=new Face(b,...T.at(0,0,0),f.yaw+a*PI/2);for(const v of [12,24,31])lancet(g,0,v,1.8,5,5.2,low);g.box(S,-5.6,5.6,36.4,37.4,4.8,5.7)}const [mx,,mz]=T.at(0,0,0);b.turn(slates()[0],mx,mz,[[6.2,y0+37.4],[5.6,y0+39.4],[3.2,y0+42.2],[2.5,y0+44],[2.5,y0+48],[3.3,y0+49],[2.8,y0+51.4],[1.2,y0+53.6],[.4,y0+56],[.1,y0+61.4]],8,[0,1,0],undefined,f.yaw+PI/8,f.yaw+PI/8+2*PI)
 // Two parish churches between the roofs. One lost its helm in the war and got a plain one.
 for(const [X,Z,h,plain] of [[116,396,58,0],[196,440,47,1],[-226,384,41,1]]){const g=new Face(b,X,rise(X,Z)-1,Z,PI+.5*sin(X)),q=g.y;g.box(W,-4,4,0,h*.55,-4,4,'b');for(let a=0;a<4;a++)for(const e of [-1.4,1.4])lancet(new Face(b,X,q,Z,g.yaw+a*PI/2),e,h*.36,1.3,h*.15,4,low);b.turn(slates()[plain],X,Z,plain?[[5.8,q+h*.55],[.1,q+h]]:[[5.4,q+h*.55],[3.8,q+h*.62],[1.5,q+h*.8],[.1,q+h*1.06]],plain?4:8,[0,1,0],undefined,g.yaw+PI/4,g.yaw+PI/4+2*PI);g.box(W,4,30,0,h*.26,-6,6,'b');saddle(g,4,30,-6,6,h*.26,8,low)}
 stand(root,b,'Town hall of the emperors',3.4,1.7)
}
// The roofs of the old city: narrow fronts, slate and now and then red tile, close to each other.
export const roofs:Building[]=Array.from({length:128},(_,i)=>{
 const row=i%6,x=-292+((i*.6180340)%1)*586,z=304+row*25+9*spread(i+3),w=7.5+7*spread(i+5)**1.6,d=9+4*spread(i+9),h=9+3.1*floor(3.4*spread(i+17)),a=(spread(i+6)-.5)*.5,c=cos(a),s=sin(a),near=Math.hypot(x-12,z-372)<56||Math.hypot((x+118)*.8,z-412)<34
 return {k:1,h:near?h*.62:h,b:0,y:rise(x,z)-3,r:spread(i+40)<.13?0:2,c:['#d9d2c2','#b9a48c','#c7b9a4','#9c6a55','#e3ddd0','#a8937c'][floor(6*spread(i+21))],rc:spread(i+31)<.24?'#8a5140':['#565d63','#4b5258','#62686b'][i%3],m:'',n:'',p:[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].flatMap(([p,q])=>[x+c*p+s*q,z-s*p+c*q])}
})
export function city(m:Making){
 const root=group(m.sc);root.name='Old city';minster(root,m.low);rathaus(root,m.low)
 ridge(root,{name:'Woods of the border',h:84,z:640,k:6,murk:2.2,low:m.low,wave:2.3,seed:57,cloth:['#5c7440','#6b8248','#4f6838','#7f8c50','#60703f']});return root
}
