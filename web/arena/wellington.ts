// Wellington, winter sun and royal palms. Two rows of pale trunks lead from the
// end of the ring to the clubhouse: arcades, barrel tiles, a bell tower. On the
// left a white stand with green shutters and lanterns on its roof, on the right
// a loggia for the owners. Jets play on the lagoon round a small white temple.
import * as T from 'three'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {stand as far} from './behind'
import {Body,along,type P3} from './body'
import {Face,courses,dial,gable,hip,plan,towers,type Tier} from './joinery'
import {lot,shutters,washed} from './lived'
import {arches,ball,beneath,column,covered,kerb,parapet,pool,sash,shadeOf,type Shape} from './masonry'
import {P,begin,type Work} from './parts'
import type {Setting} from './places'
import {aired,ease,range} from './sward'
import {barrels,climber,coat,crown,grille,patch,shell,weathered} from './stucco'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,max,min,round,floor,sqrt}=Math
type M=T.Material
const white=()=>paint('timber',0xfaf8f0),green=()=>paint('timber',0x1f5c46),leafy=()=>paint('sheet',0x4b7a63),stucco=()=>paint('render',0xf6e9d0),chalk=()=>paint('render',0xfcf8ec),coral=()=>paint('stone',0xe2cfab),shade=()=>paint('render',0x4a4038),glass=()=>paint('glass',0x2f4146),clays=()=>[0xc06a43,0xcb774d,0xb35c39,0xc4714a].map(c=>paint('brick',c)),iron=()=>paint('steel',0x22302b)
// A pineapple, the sign of a house that likes guests.
function pineapple(b:Body,m:M,x:number,y:number,z:number,s:number,low:boolean){b.turn(m,x,z,[[.5,0],[.5,.14],[.18,.24],[.2,.5],[.42,.72],[.5,1.05],[.42,1.4],[.2,1.62]].map(([r,h])=>[r*s,y+h*s]),low?6:10);for(let i=0;i<(low?4:9);i++){const a=i*2.4,l=(.75-.05*i)*s;b.pipe(green(),[[x,y+1.55*s,z],[x+.16*s*sin(a),y+1.55*s+l*.6,z+.16*s*cos(a)],[x+.34*s*sin(a),y+1.55*s+l,z+.34*s*cos(a)]],.07*s,3,.01)}}

// ---------------------------------------------------------------- the stand
const shape:Shape={eave:[9.2,-1.9],ridge:[13.7,-11],tail:[9.0,-19.4]},half0=57.75
const u0_=beneath(shape)
function seams(b:Body,a:P3,c:P3,d:P3,e:P3,m:M,gap:number){b.quad(m,a,c,d,e,[0,e[1]-a[1],e[2]-a[2]]);const n=round(Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2])/gap);for(let i=0;i<=n;i++){const p=along(a,c,i/n),q=along(e,d,i/n),t=.05;b.bar(m,[p[0],p[1]+t,p[2]],[q[0],q[1]+t,q[2]],.05,.1,false)}}
// Eight sides of louvres under a green bell, light at night.
function cupola(b:Body,x:number,y:number,z:number,s:number,low:boolean){
 const W=white(),n=8,q=(r:number[][])=>r.map(([a,v])=>[a*s,y+v*s]);b.slab(W,x,y+.4*s,z,3.4*s,1.9*s,3.4*s,'b');b.slab(W,x,y+1.42*s,z,3.8*s,.16*s,3.8*s);b.turn(W,x,z,q([[1.5,1.5],[1.5,2.1],[1.36,2.16],[1.36,4.5],[1.78,4.6],[1.78,4.85],[1.6,4.9]]),n);for(let i=0;i<n;i++){const a=(i+.5)*PI/4,f=new Face(b,x+1.27*s*sin(a),y,z+1.27*s*cos(a),a);f.box(paint('glass',0xf3ddb0),-.36*s,.36*s,2.35*s,4.15*s,0,.05,'k');if(!low){f.box(W,-.03*s,.03*s,2.35*s,4.15*s,.05,.1,'k');f.box(W,-.36*s,.36*s,3.5*s,3.58*s,.05,.1,'k')}}b.turn(leafy(),x,z,q([[1.72,4.9],[1.5,5.3],[1.15,5.7],[.55,6.4],[.3,6.9],[.28,7.0]]),n);pineapple(b,paint('zinc',0xd6ab4c),x,y+6.9*s,z,.62*s,low)
}
function stand(m:Making){
 const low=m.low,L=half0+1.1,W=white(),G=leafy(),S=green(),lining=paint('timber',0xc4dedb);return covered(m,{shape,tiles:G,lining,beam:W,trim:W,wall:W,stone:coral(),bays:9,seed:1901,front:-3.05,
  cover({b},a,c,d,e){seams(b,a,c,d,e,G,low?2.4:.62);const dn=(p:P3):P3=>[p[0],p[1]-.05,p[2]];b.quad(lining,dn(e),dn(d),dn(c),dn(a),[1,0,0])},
  post({b},x,top,z){const f=new Face(b,x,0,z);f.box(coral(),-.5,.5,0,.9,-.5,.42,'b');f.box(coral(),-.58,.58,.9,1.05,-.58,.5);f.box(W,-.3,.3,1.05,top-.4,-.3,.3,'tb');for(const s of [-1,1])f.box(W,s*.2-.05,s*.2+.05,1.5,top-.9,.3,.34,'k');for(const [v,o] of [[1.05,.42],[top-.72,.4],[top-.36,.52]])f.box(W,-o,o,v,v+.22,-o,o)},
  back(k,inner,outer,half,top){const B=paint('timber',0xf3efe2);inner.boards(B,-half,half,6.96,top+.4,0,low?.5:.2);outer.boards(B,-half,half,0,top+.4,0,low?.6:.24);for(let i=0;i<18;i++){const c=-half+(i+.5)*half/9;for(const [f,v,h] of [[inner,7.5,1.35],[outer,1.3,2.2],[outer,5.4,1.9]] as [Face,number,number][]){f.window(k,c,v,1.5,h,{frame:W,bars:[2,3],sill:f===outer,out:.05});for(const s of [-1,1]){f.box(S,c+s*1.32-.46,c+s*1.32+.46,v-.06,v+h+.06,.03,.1,'k');if(!low)for(let j=0;j<9;j++)f.box(paint('timber',0x2f7358),c+s*1.32-.37,c+s*1.32+.37,v+.06+j*h/9.4,v+.12+j*h/9.4,.1,.13,'k')}}}},
  dress(k,f,half){
   const {b}=k,n=9,w=2*half/n,top=u0_(-3.05)-.42,N=low?6:14;
   // Flat arches of white boards between the pillars, a keystone in each.
   for(let i=0;i<n;i++){const x0=-half+i*w+.3,x1=-half+(i+1)*w-.3,y=(t:number)=>top-.25-1.35*(1-sqrt(max(0,1-abs(2*t-1)**2.6)));for(let j=0;j<N;j++){const a=j/N,c=(j+1)/N,X=(t:number)=>x0+(x1-x0)*t;for(const [z,s] of [[-2.9,1],[-3.2,-1]]){const q:P3[]=[[X(a),y(a),z],[X(c),y(c),z],[X(c),top+.1,z],[X(a),top+.1,z]];b.quad(W,...(s>0?q:[q[1],q[0],q[3],q[2]]) as [P3,P3,P3,P3])}b.quad(W,[X(a),y(a),-3.2],[X(c),y(c),-3.2],[X(c),y(c),-2.9],[X(a),y(a),-2.9]);b.bar(W,[X(a),y(a)+.04,-2.86],[X(c),y(c)+.04,-2.86],.08,.12,false)}b.slab(W,(x0+x1)/2,top-.12,-2.86,.44,.62,.16,'k')}
   // Dentils under the eave, a rail of crossed laths on the edge of the roof over the middle.
   for(let i=0,c=low?70:210;i<c;i++)b.slab(W,-half+(i+.5)*2*half/c,8.98,-2.08,.24,.16,.2,'k');b.slab(W,0,9.12,-1.98,2*L,.24,.16,'',[1,0,0])
   // A pediment with a fan of louvres and a clock, two pavilions with hipped roofs at the ends.
   {const g=new Face(b,0,0,-1.95),v=8.9;gable(g,{u0:-8.6,u1:8.6,v,rise:5.3,deep:9,over:.7,tiles:G,trim:W,wall:W,under:W,step:9});g.box(W,-9.2,9.2,v-.2,v+.18,-.2,.35);dial(k,g,0,v+2.1,1.25,low,W,'#1f5c46');for(const s of [-1,1])for(let j=0;j<(low?3:7);j++)g.box(S,s*(3.9-.0*j)-1.6+j*.17*1,s*3.9+1.6-j*.17,v+.6+j*.24,v+.72+j*.24,0,.06,'k')}
   for(const s of [-1,1]){const g=new Face(b,s*(half-7.6),0,-8.6),v=12.6;g.box(W,-7,7,9.6,v,-6.2,6.2,'b');g.box(W,-7.5,7.5,v-.3,v+.1,-6.7,6.7);hip(g,{u0:-7.7,u1:7.7,o0:-6.9,o1:6.9,v:v+.1,rise:4.4,tiles:G,trim:W,step:9});for(const u of [-4.5,-1.5,1.5,4.5]){g.window(k,u,10.5,1.3,1.5,{frame:W,bars:[2,3],out:6.25,sill:false})}for(const u of [-6,-3,0,3,6])g.box(S,u-.42,u+.42,10.4,12.1,6.2,6.28,'k');pineapple(b,paint('zinc',0xd6ab4c),...g.at(0,v+4.5,0),1.1,low)}
   for(const x of [-26,26])cupola(b,x,13.4,-11,1.15,low);cupola(b,0,14.2,-11,1.4,low)
   // Fans turn slowly under the ceiling; baskets of ferns hang in the arches.
   for(let i=0;i<9;i++){const x=-half+(i+.5)*w;b.pipe(iron(),[[x,top-.25,-3.05],[x,top-1.0,-3.05]],.02,3);b.turn(paint('canvas',0x3f7a3c),x,-3.05,[[.05,top-1.75],[.55,top-1.5],[.62,top-1.2],[.3,top-.95],[.05,top-.9]],low?6:11);b.turn(paint('timber',0x8a6a48),x,-3.05,[[.05,top-1.8],[.34,top-1.7],[.4,top-1.4]],low?6:10)}
  }})
}

// ---------------------------------------------------------------- houses of stucco
type Block={u0:number,u1:number,v0:number,v1:number,o:number,deep:number,n:number,low:boolean,floors:number[],h?:number,w?:number,wall?:M,sides?:boolean}
function block(f:Face,o:Block){
 const W=o.wall??stucco(),{low}=o;shell(f,W,o.u0,o.u1,o.v0,o.v1,o.o-o.deep,o.o,o.u0*.7+o.v0+f.x,low,o.sides===false?'lrk':'k');f.box(coral(),o.u0-.25,o.u1+.25,o.v1-.45,o.v1,o.o-o.deep-.25,o.o+.25);const g=new Face(f.b,...f.at(0,0,o.o),f.yaw),w=o.w??1.5,h=o.h??2.5;for(let i=0;i<o.n;i++){const c=o.u0+(i+.5)*(o.u1-o.u0)/o.n;for(const v of o.floors){sash(g,c,v,w,h,0,coral(),glass(),low,2,3,.16);if(low)for(const s of [-1,1]){const q=lot([c,v,s]),t=.74+.46*q,x=c+s*(w/2+.62);washed(f.b,[t,t,t],()=>g.box(green(),x-.42,x+.42,v-.05,v+h+.05,.02,.12,'k'))}else shutters(g,c,v-.05,w+.34,h+.1,green())}}
 if(o.sides!==false)for(const s of [-1,1]){const q=f.turned(s>0?o.u1:o.u0,0,o.o-o.deep/2,s*PI/2),n=max(1,round(o.deep/5));for(let i=0;i<n;i++)for(const v of o.floors)sash(q,-o.deep/2+(i+.5)*o.deep/n,v,w,h,0,coral(),glass(),low,2,3,.16)}
}
// The bell tower: a plain shaft, a loggia of three arches, an open belfry, a cap of tiles.
function campanile(f:Face,w:number,v0:number,s:number,low:boolean){
 const {b}=f,W=stucco(),t=clays(),y=(v:number)=>v0+v*s;shell(f,W,-w,w,v0-2,y(9),-w,w,3.1,low);shell(f,W,-w,w,y(9),y(19),-w,w,5.7,low);
 for(const v of [9,18.4])f.box(coral(),-w-.3,w+.3,y(v),y(v+.7),-w-.3,w+.3)
 for(let i=0;i<4;i++){const g=new Face(b,...f.at(0,0,0),f.yaw+i*PI/2),q=new Face(b,...g.at(0,0,w),g.yaw);sash(q,0,y(11.5),1.4,3.4,0,coral(),glass(),low,2,3,.25);
  // A balcony of iron before the tall window, slits that climb with the stair, corners of coral stone, bare spots.
  if(i<2){q.box(coral(),-1.7,1.7,y(11.5)-.3,y(11.5)-.08,0,1.1,'k');for(const e of [-1.2,1.2])q.box(coral(),e-.14,e+.14,y(11.5)-1,y(11.5)-.3,0,.7,'k');for(const v of [.12,1])b.pipe(iron(),[q.at(-1.6,y(11.5)+v,.05),q.at(-1.6,y(11.5)+v,1),q.at(1.6,y(11.5)+v,1),q.at(1.6,y(11.5)+v,.05)],.035,low?3:4);for(let j=0,c=low?6:15;j<=c;j++)q.box(iron(),-1.6+3.2*j/c-.015,-1.6+3.2*j/c+.015,y(11.5)+.1,y(11.5)+1,.985,1.015,'tb')}
  for(const [u,v] of [[-w*.42,3.2],[w*.1,6.4],[w*.48,15.6]]){q.box(coral(),u-.42,u+.42,y(v)-.2,y(v)+1.9,0,.07,'k');q.box(shade(),u-.2,u+.2,y(v),y(v)+1.65,.07,.09,'k')}
  for(let j=0,v=y(9)-7.4;v<y(18.2);j++,v+=.86){if(v>y(8.6)&&v<y(9.7))continue;for(const e of [-1,1]){const l=(j+(e>0?1:0))%2?1.15:.66,t=.88+.2*lot([i,j,e]);washed(b,[t,t*.99,t*.96],()=>q.box(coral(),e<0?-w-.05:w-l,e<0?-w+l:w+.05,v+.02,v+.82,-.1,.06,'k'))}}
  if(!low)for(const [u,v,r,s] of [[-1.6,y(4.6),1.1,.3+i*.13],[2.2,y(13.4),.8,.61+i*.07],[-2.6,y(16.7),.55,.12+i*.21]])patch(q,u*(i%2?1:-.8),v+i*.7,r,s);
  arches(q,W,{u0:-w,u1:w,n:3,v0:y(19.1),v1:y(24.6),w:w*.46,spring:y(22.4),deep:.8,trim:coral(),low,tone:weathered(i*3+2,y(19.1),y(24.6),1.2,.7)});q.box(coral(),-w-.35,w+.35,y(24.4),y(25),-.6,.4);const k=w*.72,e=new Face(b,...g.at(0,0,k),g.yaw);arches(e,W,{u0:-k,u1:k,n:1,v0:y(25.6),v1:y(31),w:k*1.05,spring:y(28.6),deep:.7,trim:coral(),low,tone:weathered(i*5+1,y(25.6),y(31),1.2,.8)});e.box(coral(),-k-.4,k+.4,y(30.7),y(31.3),-.6,.45)}
 f.box(shade(),-w+1,w-1,y(19),y(24.4),-w+1.2,w-1.2,'tb');crown(f,{u0:-w-.5,u1:w+.5,o0:-w-.5,o1:w+.5,v:y(25),rise:1.1*s,tiles:t,trim:coral(),step:.5},low);const k=w*.72;crown(f,{u0:-k-.7,u1:k+.7,o0:-k-.7,o1:k+.7,v:y(31.3),rise:4.2*s,tiles:t,trim:coral(),step:.5},low);const p=f.at(0,0,0);b.turn(paint('zinc',0xa98544),p[0],p[2],[[1.1,y(27)],[.85,y(27.6)],[.7,y(28.8)],[.2,y(29.2)]],low?8:14);ball(b,paint('zinc',0xd6ab4c),p[0],y(35.9),p[2],.4,8);b.pipe(iron(),[[p[0],y(36),p[2]],[p[0],y(39),p[2]]],.08,4);b.bar(paint('zinc',0xd6ab4c),[p[0]-1,y(38),p[2]],[p[0]+1.2,y(38),p[2]],.06,.5)
}
function clubhouse(root:T.Object3D,low:boolean){
 const b=new Body(),f=new Face(b,-19,.6,-126,0),W=stucco(),t=clays(),st=low?1.2:.46;
 // A terrace of coral stone with a stair as wide as the avenue.
 f.box(coral(),-52,52,-2,1.2,-26,12,'b');for(let i=0;i<6;i++)f.box(coral(),-9-i*.5,9+i*.5,-.4,1.0-i*.2,12,12.5+i*.5,'kb');for(const s of [-1,1])parapet(f,coral(),s>0?9.6:-52,s>0?52:-9.6,1.2,11.6,1.05,low,4.4,.5)
 // The middle: seven high arches, a row of shuttered windows, wide eaves.
 arches(f,W,{u0:-19,u1:19,n:7,v0:1.2,v1:9.2,w:3.9,spring:5.6,deep:1.0,trim:coral(),low,tone:weathered(4,1.2,9.2)});
 // Behind them a cool gallery: ochre to the height of a hand, French windows under fans of glass, beams of cypress.
 const hall=(u0:number,u1:number,n:number,v1:number,o:number,s:number)=>{coat(f,paint('render',0xd8b27a),u0,u1,1.2,v1,(u,v)=>{const t=.78+.12*sin(u*.8+s)*sin(v*.9+u*.2)-.18*max(0,v-v1+1.6);return v<2.6?[t*.62,t*.55,t*.52]:[t,t*.97,t*.92]},low,o);const w=(u1-u0)/n;for(let i=0;i<n;i++){const u=u0+(i+.5)*w,g=new Face(b,...f.at(u,0,o),f.yaw),q=lot([i,s,4]);g.box(white(),-1.25,1.25,1.2,4.7,0,.1,'kb');if(s===1&&i===3)for(const e of [-1,1])g.box(green(),e*.55-.5,e*.55+.5,1.25,4.5,.1,.18,'kb');else{for(const e of [-1,1])g.box(glass(),e*.56-.46,e*.56+.46,2.0,4.5,.1,.13,'kb');if(!low)for(const v of [2.8,3.6])g.box(white(),-1.05,1.05,v,v+.06,.13,.16,'k')}
   for(let j=0;j<(low?3:6);j++){const N=low?3:6,A=PI*j/N,C=PI*(j+1)/N;b.tri(paint('glass',q<.5?0xffe2a8:0x5a6f70),g.at(0,4.8,.08),g.at(1.15*cos(A),4.8+1.05*sin(A),.08),g.at(1.15*cos(C),4.8+1.05*sin(C),.08));if(!low)b.bar(white(),g.at(0,4.8,.1),g.at(1.2*cos(A),4.8+1.1*sin(A),.1),.05,.05,false)}
   if(!low&&q>.3){const x=u+w*.5*(q>.65?1:-1)*.95,p=f.at(x,0,o+1.1);b.turn(paint('brick',0xa9603f),p[0],p[2],[[.3,f.y+1.2],[.44,f.y+1.8],[.36,f.y+1.9]],8);for(let j=0;j<9;j++){const a=j*2.4,l=.9+.5*lot([j,i,s]);b.pipe(paint('canvas',j%3?0x3f6a34:0x58823f),[[p[0],f.y+1.9,p[2]],[p[0]+l*.4*sin(a),f.y+2.7+l*.5,p[2]+l*.4*cos(a)],[p[0]+l*sin(a),f.y+2.5+l*.3,p[2]+l*cos(a)]],.05,3,.02)}}}}
 hall(-19,19,7,8.7,-6.8,1);if(!low)for(let u=-18;u<19;u+=1.9)f.box(paint('timber',0x5b3d28),u-.13,u+.13,8.3,8.62,-6.8,-1,'kt');
 for(let i=0;i<7;i++){const u=-19+(i+.5)*38/7;b.turn(paint('glass',0xffe2a8),...((p:P3)=>[p[0],p[2]] as [number,number])(f.at(u,0,-3)),[[.1,f.y+6.4],[.4,f.y+6.7],[.3,f.y+7.5],[.05,f.y+7.7]],6)}b.quad(chalk(),f.at(-19,8.6,-7),f.at(19,8.6,-7),f.at(19,8.6,-.9),f.at(-19,8.6,-.9))
 for(let i=0;i<=7;i++){const p=f.at(-19+i*38/7,0,.55);column(b,coral(),p[0],f.y+1.2,p[2],4.5,.34,low)}f.box(coral(),-19.4,19.4,9.0,9.5,-.4,.35);block(f,{u0:-19,u1:19,v0:9.4,v1:14.6,o:0,deep:20,n:9,low,floors:[10.6],h:2.6,w:1.5});for(let i=0,n=low?20:54;i<n;i++){const u=-20.2+i*40.4/(n-1);b.bar(paint('timber',0x6b4a32),f.at(u,14.5,-.2),f.at(u,14.4,1.5),.12,.2)}crown(f,{u0:-20.8,u1:20.8,o0:-21.6,o1:1.7,v:14.7,rise:6.2,tiles:t,trim:coral(),under:paint('timber',0x8a6648),step:st},low)
 // Wings of one floor with arcades of their own, a square pavilion at each end.
 for(const s of [-1,1]){const a=s>0?19:-41,c=a+22;arches(new Face(b,...f.at(0,0,-3)),W,{u0:a,u1:c,n:5,v0:1.2,v1:7.6,w:3,spring:4.6,deep:.9,trim:coral(),low,tone:weathered(s>0?7:9,1.2,7.6)});hall(a,c,5,7.4,-8.8,s>0?2:3);
  // One side is under bougainvillea up to the tiles, on the other it has only just begun.
  climber(new Face(b,...f.at(0,0,-3)),s<0?-33.8:37.2,s<0?-27.4:40.6,1.2,s<0?8.6:6.8,s<0?11:17,(u,v)=>{const e=((u-a)%4.4+4.4)%4.4-2.2;return abs(e)>1.35||v>4.6+sqrt(max(0,2.2-e*e))-.25});if(!low)for(const [u,v,r,q] of [[a+4.4,3,.6,.31],[a+13.4,6.7,.75,.73]])patch(new Face(b,...f.at(0,0,-3)),u,v,r,q+s*.05);f.box(coral(),a,c,7.4,7.9,-20,-2.7);courses(b,t,f.at(a-.3,7.9,-1.8),f.at(c+.3,7.9,-1.8),f.at(c+.3,11.4,-11),f.at(a-.3,11.4,-11),low?st:2.2,W);if(!low)barrels(b,t,f.at(a-.3,7.95,-1.75),f.at(c+.3,7.95,-1.75),f.at(c+.3,11.46,-11),f.at(a-.3,11.46,-11));courses(b,t,f.at(c+.3,7.9,-20.4),f.at(a-.3,7.9,-20.4),f.at(a-.3,11.4,-11),f.at(c+.3,11.4,-11),1.2);
  const g=new Face(b,...f.at(s*46,0,0));block(g,{u0:-5.4,u1:5.4,v0:1.2,v1:11.8,o:1.6,deep:13,n:1,low,floors:[7.6],h:2.4,w:1.6});arches(new Face(b,...g.at(0,0,1.7)),chalk(),{u0:-5.4,u1:5.4,n:1,v0:1.2,v1:6.8,w:3.4,spring:4.2,deep:.1,trim:coral(),glass:glass(),bars:white(),low,tone:weathered(s*3+8,1.2,11.8)});grille(new Face(b,...g.at(0,0,1.72)),0,1.7,2.9,2.5,low);if(!low){patch(new Face(b,...g.at(0,0,1.6)),s*3.6,8.9,.8,.4+s*.2);patch(new Face(b,...g.at(0,0,1.72)),-s*4,3.4,.65,.7+s*.1)}
  crown(g,{u0:-6.5,u1:6.5,o0:-12.5,o1:2.7,v:11.8,rise:4,tiles:t,trim:coral(),step:st},low)}
 campanile(new Face(b,...f.at(27,0,-15)),4.6,0,1.16,low);for(const u of [-12,9]){shell(f,W,u-1,u+1,17,22.6,-13,-11,u,low);f.box(coral(),u-1.3,u+1.3,22.2,22.8,-13.3,-10.7)}
 // Built at one size and set down larger, so that it holds the end of the ring.
 const g=group(root);g.scale.setScalar(1.3);g.position.set(5.7,0,60.3);b.into(g);settle(g,{open:(x,y,z,_nx,_ny,nz)=>z<-126.9&&y<9.8&&y>1.6&&z>-133.5&&abs(x+19)<19?.42:nz<-.5?.6:1});g.name='Clubhouse'
}
// A white loggia along the right rail, tables in its shade.
function loggia(k:Work,low:boolean){
 const {b,r}=k,f=new Face(b,55.5,0,-4,-PI/2),W=chalk(),t=clays(),S=coral(),L=52,n=low?16:20;f.box(S,-L-1,L+1,-.2,.75,-9,1.8,'b');for(let i=0;i<3;i++)f.box(S,-L-1,L+1,-.2,.55-i*.2,1.8,2.2+i*.4,'kb');arches(f,W,{u0:-L,u1:L,n,v0:.75,v1:6.0,w:3.7,spring:3.6,rise:.9,deep:.7,trim:S,low,tone:weathered(12,.75,6,.8,1.1)});coat(f,paint('render',0xc99d6c),-L,L,.75,6,(u,v)=>{const q=.9+.1*sin(u*.7)*sin(v*1.3+u*.21)-.2*max(0,v-4.8);return v<1.9?[q*.55,q*.5,q*.5]:[q,q*.98,q*.94]},low,-8.3);b.quad(paint('timber',0xc4dedb),f.at(-L,5.9,-8.4),f.at(L,5.9,-8.4),f.at(L,5.9,-.6),f.at(-L,5.9,-.6),[1,0,0]);f.box(S,-L-.2,L+.2,5.9,6.4,-9,.3);const e=(u:number,o:number,v:number)=>f.at(u,v,o),st=low?1.2:.44;courses(b,t,e(-L-.6,1.3,6.2),e(L+.6,1.3,6.2),e(L+.6,-4.2,9.0),e(-L-.6,-4.2,9.0),low?st:2,white());if(!low)barrels(b,t,e(-L-.6,1.38,6.25),e(L+.6,1.38,6.25),e(L+.6,-4.2,9.07),e(-L-.6,-4.2,9.07),.42,.6);courses(b,t,e(L+.6,-9.6,6.2),e(-L-.6,-9.6,6.2),e(-L-.6,-4.2,9.0),e(L+.6,-4.2,9.0),1.2)
 for(let i=0;i<n;i++){const u=-L+(i+.5)*2*L/n;if(i%2===0){f.box(green(),u-1.1,u+1.1,.8,3.9,-8.3,-8.2,'k')}else f.box(glass(),u-1.1,u+1.1,1.2,3.9,-8.3,-8.2,'k');if(!low){parapet(f,W,u-1.8,u+1.8,.75,-.35,.85,low,9,.34);const p=f.at(u,0,-3.4);b.turn(paint('canvas',0xffffff),p[0],p[2],[[.95,.85],[.78,1.5],[.74,1.56],[0,1.57]],12);b.turn(paint('canvas',[0xe2553f,0xf0b43c,0xe87aa0][i%3]),p[0],p[2],[[.05,1.55],[.22,1.75],[.16,1.95],[0,2]],7)}}
 for(let i=0,c=low?20:86;i<c;i++){const u=-L+2+(2*L-4)*r(),o=-1.1-5.6*r();k.person(...f.at(u,.75,o),false,-PI/2+(r()-.5)*(o>-2?1:4))}
 // Three pavilions stand above the long roof.
 for(const u of [-L,0,L]){const g=new Face(b,...f.at(u,0,-3.4),f.yaw),w=u?4.4:6;const h=u?9.4:11.2,T1=weathered(u*.3+5,.75,h,1);shell(g,W,-w,w,0,h,-5.4,4.4,u+3,low,'f');coat(g,W,-w,w,6.2,h,T1,low,4.45);const q=new Face(b,...g.at(0,0,4.45),g.yaw);arches(q,W,{u0:-w,u1:w,n:u?1:3,v0:.75,v1:6.2,w:u?4:2.9,spring:3.6,deep:.35,trim:S,glass:glass(),bars:white(),low,tone:T1});
  if(u)grille(q,0,1.2,3.6,2.3,low);if(!low)for(const [x,v,r,c] of [[-w+1,2.2,.5,.2],[w-.9,5.6,.62,.66]])patch(q,x,v,r,c+u*.003);if(u>=0)climber(q,u?-w-.3:w-1.9,u?-w+2.4:w+.4,.75,h-.6,u+21,(x,v)=>v<h-3.4||abs(abs(x)-(u?2:4))>.95);for(const x of u?[-2,2]:[-4,0,4]){sash(q,x,h-3.2,1.2,1.9,.02,S,glass(),low,2,3,.14);if(low)for(const s of [-1,1])q.box(green(),x+s*1-.32,x+s*1+.32,h-3.3,h-1.2,.02,.12,'k');else shutters(q,x,h-3.3,1.46,2.1,green())}g.box(S,-w-.3,w+.3,h-.4,h,-5.7,4.7);crown(g,{u0:-w-.9,u1:w+.9,o0:-6.3,o1:5.3,v:h,rise:u?3.2:4,tiles:t,trim:S,step:st},low);pineapple(b,S,...g.at(0,h+(u?3.2:4),-.5),1.1,low)}
 for(const [u,a] of [[-33.8,27],[13,31],[38.8,29]])climber(f,u,u+4.6,.75,6.1,a,(x,v)=>{const e=((x+L)%(2*L/n)+2*L/n)%(2*L/n)-L/n;return abs(e)>1.62||v>3.6+.9*sqrt(max(0,3.42-e*e))-.2})
}

// ---------------------------------------------------------------- the lagoon
// Water thrown up in beads: a column on the way up, a veil falling back.
type Jet=[x:number,z:number,h:number,w:number]
function jets(root:T.Object3D,list:Jet[],level:number,light:number){
 const g=new T.InstancedBufferGeometry(),a=new Float32Array(list.flat());g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('jet',new T.InstancedBufferAttribute(a,4));g.instanceCount=list.length;const time={value:0},m=new T.ShaderMaterial({name:'Jets',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time,light:{value:light}},
  vertexShader:`attribute vec4 jet;uniform float time;varying vec3 on;varying float tall;void main(){float s=dot(jet.xy,vec2(.31,.17));tall=jet.z*(.93+.07*sin(time*1.3+s));vec3 p=vec3(jet.x,${level.toFixed(2)},jet.y);vec2 to=normalize(cameraPosition.xz-p.xz);p.xz+=vec2(to.y,-to.x)*position.x*jet.w;p.y+=position.y*tall;on=vec3(position.xy,s);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 on;varying float tall;uniform float time,light;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
   void main(){float x=abs(on.x),y=on.y,s=on.z,rim=sqrt(max(0.,1.-y)),up=exp(-pow(x/(.06+.09*y),2.))*smoothstep(1.,.82,y)*(.7+.5*n(vec2(on.x*8.+s,y*tall-time*6.))),fall=smoothstep(.12+.8*rim,.05,x)*smoothstep(1.,.8,y)*smoothstep(.35,.8,n(vec2(on.x*9.+s*3.,y*tall*1.2+time*5.))*.6+n(vec2(on.x*21.-s,y*tall*2.8+time*7.))*.45),mist=exp(-x*x*3.)*exp(-y*8.)*.6,a=clamp(up+fall*.6+mist,0.,.93);if(a<.012)discard;gl_FragColor=vec4(vec3(.97,.985,1.)*light*(.8+.3*up),a);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`});m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Jets';o.frustumCulled=false;o.renderOrder=3;o.userData.noShadow=true;o.onBeforeRender=()=>{time.value=performance.now()/1000%3600};root.add(o)
}
function lagoon(root:T.Object3D,k:Work,m:Making){
 const {b}=k,low=m.low,S=coral(),[x0,x1,z0,z1]=[54,124,-122,-74];pool(root,{x0,x1,z0,z1,y:.42,colour:0x21484a,name:'Lagoon'});kerb(b,S,x0,x1,z0,z1,.62,1.1);jets(root,[[76,-88,19,4.6],[60,-85,11,2.6],[67,-81,11,2.6],[86,-81,11,2.6],[95,-85,11,2.6],[104,-92,11,2.6],[60,-102,9,2.2],[112,-98,9,2.2]],.42,m.night?.8:1.25)
 // A round temple on its island, eight columns under a green dome.
 const x=79,z=-107,n=low?12:28;b.turn(S,x,z,[[8.6,-.5],[8.6,.9],[8.1,1.1],[7.4,1.1],[7.4,1.5],[0,1.52]],n);for(let i=0;i<8;i++){const a=(i+.5)*PI/4;column(b,chalk(),x+5.4*sin(a),1.5,z+5.4*cos(a),6.6,.42,low)}b.turn(chalk(),x,z,[[5.9,8.1],[6.2,8.2],[6.2,9.1],[6.6,9.3],[6.6,9.7],[5.8,9.8],[4.8,8.4]],n);b.turn(leafy(),x,z,Array.from({length:9},(_,i)=>{const t=i/8*1.45;return [5.9*cos(t),9.8+5*sin(t)]}),n);pineapple(b,paint('zinc',0xd6ab4c),x,14.5,z,1.5,low)
}
const cam=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
function country(root:T.Object3D,low:boolean){
 // The water tower every town here puts its name on, hotels by the sea, and pine woods between.
 const b=new Body(),[x,z]=cam(43,430),W=paint('steel',0xeaf0ee),T0=paint('steel',0x3f8f7a),n=low?16:36;b.turn(W,x,z,[[7,-3],[4.2,5],[3.2,14],[3.2,34],[5,40],[10,45],[13.4,51]],n);b.turn(T0,x,z,[[13.4,51],[14,55],[13.4,59]],n);b.turn(W,x,z,[[13.4,59],[11,64],[6,68],[1.4,69.6],[1.2,71],[0,71.2]],n);far(root,b,'Water tower',1.6,1.4)
 const l:Tier[]=[];for(const [d,q,w,h,c] of [[-12,900,17,64,0xf4e6cf],[-9,960,14,92,0xf7efe0],[31,980,16,70,0xf3dcc8],[34.5,900,15,98,0xf7f0e2],[38,1000,19,82,0xe9eee8],[50,940,16,74,0xf4e6cf],[54,900,14,104,0xf7efe0],[57,980,18,66,0xf0d6c0]]){const [X,Z]=cam(d,q);l.push({p:plan(X,Z,w,w*.7,14),b:-2,h,glass:0x6f9da6,wall:c,way:1,round:true,storey:3.4},{p:plan(X,Z,w*.5,w*.35,8),b:h,h:h+7,glass:0,wall:0xc97a55,way:4,round:true})}towers(root,l,{murk:2,k:2.6,name:'Hotels by the sea'})
 range(root,{from:[-1000,-640],to:[1000,-640],deep:160,foot:-6,murk:1.8,k:3.4,low,name:'Pine woods',size:low?[1024,64]:[2048,128],h:(u,v)=>(13+9*abs(sin(u*37))+5*sin(u*91+1)+4*sin(u*211))*(1-(1-v)**2),paint(c,w,h){c.fillStyle='#4d6638';c.fillRect(0,0,w,h);let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<4200;i++){c.fillStyle=['#36502c','#5d7740','#2d4526','#6d8449','#48632f'][floor(5*r())];c.beginPath();c.ellipse(r()*w,r()*h,3+7*r(),4+9*r(),0,0,7);c.fill()}}})
}
// Behind the gate the grand hotel of the coast, twin belvederes over its arcades.
function breakers(root:T.Object3D,low:boolean){
 const b=new Body(),f=new Face(b,24,0,190,PI+.12),W=paint('render',0xf4dfc0),t=clays(),st=low?2:1;f.box(coral(),-76,76,-4,1.5,-34,14,'b');block(f,{u0:-30,u1:30,v0:1.5,v1:27,o:0,deep:24,n:13,low:true,floors:[10.6,15.4,20.6],h:2.8,w:1.6,wall:W,sides:false});arches(new Face(b,...f.at(0,0,4),f.yaw),W,{u0:-30,u1:30,n:11,v0:1.5,v1:9,w:3.9,spring:5.4,deep:1,trim:coral(),glass:shade(),low});f.box(coral(),-30.5,30.5,9,9.7,-1,4.4);hip(f,{u0:-31.4,u1:31.4,o0:-25.4,o1:1.4,v:27,rise:7,tiles:t,trim:coral(),step:st})
 for(const s of [-1,1]){const g=new Face(b,...f.at(s*37,0,-6),f.yaw);g.box(W,-8,8,0,34,-8,8,'b');for(const v of [10,16,22])for(const u of [-4,0,4])sash(g,u,v,1.7,3,8,coral(),glass(),true);g.box(coral(),-8.5,8.5,33.4,34.4,-8.5,8.5);for(let i=0;i<4;i++){const q=new Face(b,...g.at(0,0,0),g.yaw+i*PI/2),e=new Face(b,...q.at(0,0,7.4),q.yaw);arches(e,W,{u0:-7.4,u1:7.4,n:3,v0:34.4,v1:43,w:3.4,spring:39.4,deep:1,trim:coral(),low});e.box(coral(),-7.9,7.9,42.6,43.6,-.8,.5)}g.box(shade(),-5.4,5.4,34.4,42.8,-5.4,5.4,'tb');hip(g,{u0:-8.8,u1:8.8,o0:-8.8,o1:8.8,v:43.6,rise:6.4,tiles:t,trim:coral(),step:st});const p=g.at(0,0,0);b.pipe(iron(),[[p[0],49.6,p[2]],[p[0],58,p[2]]],.14,4);b.leaf(paint('canvas',s>0?0x1f5c46:0xf4efe2),[p[0],54,p[2]],[p[0]-6,54.3,p[2]+.5],[p[0]-6,57.5,p[2]+.5],[p[0],57.6,p[2]])
  block(f,{u0:s>0?45:-75,u1:s>0?75:-45,v0:1.5,v1:18,o:-4,deep:20,n:7,low:true,floors:[4,8.8,13.4],h:2.7,w:1.6,wall:W,sides:false});hip(f,{u0:s>0?44:-76,u1:s>0?76:-44,o0:-25,o1:-2.6,v:18,rise:5.4,tiles:t,trim:coral(),step:st})}
 far(root,b,'Grand hotel',1.4,1.2)
 range(root,{from:[1000,520],to:[-1000,520],deep:140,foot:-6,murk:1.8,k:3.4,low,name:'Woods behind',size:low?[1024,64]:[2048,128],h:(u,v)=>(15+8*abs(sin(u*33))+5*sin(u*87+1)+3*sin(u*201))*(1-(1-v)**2),paint(c,w,h){c.fillStyle='#4d6638';c.fillRect(0,0,w,h);let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<4200;i++){c.fillStyle=['#36502c','#5d7740','#2d4526','#6d8449','#48632f'][floor(5*r())];c.beginPath();c.ellipse(r()*w,r()*h,3+7*r(),4+9*r(),0,0,7);c.fill()}}}).frustumCulled=true
}
function build(m:Making){
 const {k,end}=begin(m,(x,y,z)=>x>56&&x<64.4&&y<6&&abs(z+4)<52.2?.34:1,1931),{b,r}=k,low=m.low,land=group(m.sc);land.name='Palm avenue';clubhouse(land,low);loggia(k,low);lagoon(land,k,m);country(land,low);breakers(land,low)
 // The avenue: crushed shell between kerbs, urns of hibiscus, a low wall with gate piers to the ring.
 const S=coral();b.slab(paint('stone',0xf0e6d0),-19,.05,-75,9,.12,19,'b',[0,0,1]);for(const s of [-1,1])b.slab(S,-19+s*4.7,.12,-75,.4,.3,19,'b',[0,0,1])
 for(const [a,c] of [[-60,-30],[-8,20]]){const f=new Face(b,0,0,-66);f.box(chalk(),a,c,0,.9,-.3,.3,'b');f.box(S,a-.1,c+.1,.9,1.1,-.42,.42);for(let u=a;u<=c+.1;u+=(c-a)/4){f.box(chalk(),u-.5,u+.5,0,1.5,-.5,.5,'b');f.box(S,u-.62,u+.62,1.5,1.7,-.62,.62);b.turn(paint('canvas',0x3f7a3c),u,-66,[[.2,1.7],[.75,1.95],[.8,2.4],[.4,2.8],[0,2.9]],low?6:10)}}
 for(const s of [-1,1]){const x=-19+s*9.4,f=new Face(b,x,0,-66);f.box(chalk(),-1,1,0,5,-1,1,'b');f.box(S,-1.3,1.3,4.8,5.3,-1.3,1.3);for(const e of [-1,1])f.box(green(),e*.0-.55,e*.0+.55,1.6,3.8,1,1.06,'k');pineapple(b,S,x,5.3,-66,1.7,low)}
 for(let i=0,c=low?14:64;i<c;i++){const s=i%2?1:-1;k.person(i<c/2?-19+(r()-.5)*7:-56+74*r(),.1,i<c/2?-68-14*r():-63.4-1.2*r(),false,i<c/2?(r()<.5?PI:0)+(r()-.5)*.6:(r()-.5)*.8);void s}
 const root=end();root.name='Loggia';return root
}
const palm=(x:number,z:number,h:number,i:number)=>({kind:'palm' as const,x,z,h,w:h*.27,yaw:i*2.4,tint:.95+.22*abs(sin(i*7))})
export const wellington:Setting={
 roofs:{1:{build:stand,way:'white',open:shadeOf(shape),full:.82}},build,
 fair:{open:[false,false,true,false],clear:[70,34,30,40],halls:3,shops:2,lorries:6,cars:30,rows:[],cameras:[[51.8,68.5,0]]},
 land:{keep:(x,z,h)=>!(z<-60&&z>-152&&x>-100&&x<136)&&!(h&&z<-60&&z>-420)&&!(x>44&&x<96&&abs(z)<72)&&!(x<-44&&x>-84&&abs(z)<70)&&!(z>120&&z<236&&abs(x-20)<110),
  plants:[...[[-32,-69],[-6,-69],[-32,-78],[-6,-78],[-58,-76],[20,-76],[-79,-80],[41,-80]].map(([x,z],i)=>palm(x,z,(i<4?25:21)+.8*sin(i*3.3),i)),...Array.from({length:12},(_,i)=>palm(69.5+1.2*sin(i*2),-56+i*10,19.5+2.5*abs(sin(i*2.1)),i+20)),...Array.from({length:7},(_,i)=>palm(-71-1.5*sin(i*3),-58+i*19,20.5+2*abs(sin(i*1.7)),i+40)),...[[56,-127],[66,-128],[80,-127],[98,-126],[116,-126],[129,-100],[129,-80],[-96,-90],[-98,-112],[104,-70],[86,-69]].map(([x,z],i)=>palm(x,z,17+4*abs(sin(i*2.7)),i+60))]}
}
