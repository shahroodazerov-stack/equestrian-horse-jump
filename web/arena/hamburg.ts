// Hamburg, the derby park above the Elbe. Behind the far rail lies the great
// bank with its white rails and a bronze horse on top; beside it the clubhouse,
// white timbers and red brick under a deep roof of reed, two carved horse heads
// crossed on every gable. Oaks close the park, and over them stand the copper
// spire of the city and the cranes of the harbour.
import * as T from 'three'
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {hedgerow} from '../village'
import {ridge,stand as far} from './behind'
import {Body,type P3} from './body'
import {Face,bracket,dial} from './joinery'
import {ball,column,covered,gold,parapet,sash,shadeOf,statue,steed,type Shape} from './masonry'
import {washed} from './lived'
import {begin,dice,fence,type Work} from './parts'
import type {Setting} from './places'
import {aired,ease,mound} from './sward'
import {Plan,pasture,type Growth} from './pasture'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,floor,round,max,min,hypot}=Math
const brick=()=>paint('brick',0x95493a),clinker=()=>paint('brick',0x7a3d33),beam=()=>paint('timber',0xf1eee4),green=()=>paint('timber',0x24513f),stone=()=>paint('stone',0xb9b2a3),reeds=()=>[0x75664f,0x716149,0x796a53,0x6e6049].map(c=>paint('timber',c)),cut=()=>paint('timber',0x4f4331),glass=()=>paint('glass',0x2a363c)
const mid=(a:P3,c:P3,t:number):P3=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t]
// Reed laid half a metre thick, combed down the slope, soft at the eave. Corners as in courses().
function thatch(b:Body,a:P3,c:P3,d:P3,e:P3,low:boolean,lining?:T.Material){
 const R=reeds(),L=hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]),H=hypot(e[0]-a[0],e[1]-a[1],e[2]-a[2]),n=max(1,round(L/(low?6:2.1))),m=low?2:5,up:P3=[(e[0]-a[0])/H,(e[1]-a[1])/H,(e[2]-a[2])/H],u:P3=[(c[0]-a[0])/L,(c[1]-a[1])/L,(c[2]-a[2])/L],N:P3=[u[1]*up[2]-u[2]*up[1],u[2]*up[0]-u[0]*up[2],u[0]*up[1]-u[1]*up[0]],off=(p:P3,k:number):P3=>[p[0]+N[0]*k,p[1]+N[1]*k,p[2]+N[2]*k],lift=(t:number)=>.42-.24*(1-min(1,t*7))**2
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const s=(j/m)**1.5,t=((j+1)/m)**1.5,q=(x:number,v:number)=>off(mid(mid(a,c,x),mid(e,d,x),v),lift(v)+(low?0:.05*sin(x*L*1.3+v*9)));b.quad(R[(i*7+j*3+n)%4],q(i/n,s),q((i+1)/n,s),q((i+1)/n,t),q(i/n,t),up)}
 b.quad(cut(),off(a,-.04),off(c,-.04),off(c,.18),off(a,.18),up);for(const [p,q,s] of [[a,e,1],[c,d,-1]] as [P3,P3,number][])b.quad(cut(),...(s>0?[off(q,-.04),off(p,-.04),off(p,.18),off(q,.42)]:[off(p,-.04),off(q,-.04),off(q,.42),off(p,.18)]) as [P3,P3,P3,P3],up);if(lining)b.quad(lining,off(e,-.04),off(d,-.04),off(c,-.04),off(a,-.04),u)
}
// A cap of heather pinned with oak along the ridge.
function cap(b:Body,a:P3,c:P3,low:boolean){const L=hypot(c[0]-a[0],c[2]-a[2]),n=round(L/(low?4:1.3));b.bar(paint('timber',0x4c3b2c),[a[0],a[1]+.42,a[2]],[c[0],c[1]+.42,c[2]],1.25,.42);const dx=(c[0]-a[0])/L,dz=(c[2]-a[2])/L;for(let i=0;i<=n;i++){const p=mid(a,c,i/n);for(const s of [-1,1])b.bar(cut(),[p[0],p[1]+.95,p[2]],[p[0]-dz*s*.95+dx*.0,p[1]+.05,p[2]+dx*s*.95],.09,.09,false)}}
// Two boards that cross over the gable end in the heads of horses.
function heads(b:Body,f:Face,u:number,v:number,o:number,s:number,m=beam()){for(const e of [-1,1]){const p=(x:number,y:number)=>f.at(u+e*x*s,v+y*s,o+e*.05);b.bar(m,p(-.7,-1),p(.55,.75),.09*s,.36*s);b.bar(m,p(.45,.6),p(.72,1.25),.09*s,.42*s);b.bar(m,p(.62,1.3),p(1.32,1.0),.09*s,.27*s);b.bar(m,p(.72,1.35),p(.7,1.68),.07*s,.12*s)}}
// White beams with brick between them, laid in a new pattern in every panel.
function framed(f:Face,u0:number,u1:number,v0:number,v1:number,low:boolean,top?:(u:number)=>number,gap=1.18){
 const W=beam(),B=[brick(),clinker(),paint('brick',0xa75743)],n=max(1,round((u1-u0)/gap)),roof=(u:number)=>top?max(v0,top(u)):v1,peak=top?roof((u0+u1)/2):v1,m=max(1,round((peak-v0)/1.35)),h=(peak-v0)/m
 for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,c=u0+(u1-u0)*(i+1)/n;for(let j=0;j<m;j++){const y=v0+j*h,Y=y+h,q=(u:number,v:number)=>f.at(u,min(v,roof(u)),0);if(max(roof(a),roof(c))<=y)continue;f.b.quad(B[(i*5+j*3+(i>>1))%3],q(a,y),q(c,y),q(c,Y),q(a,Y),(i+j)%3?f.way(1,0):f.way(0,1))}}
 for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;if(roof(u)>v0+.2)f.box(W,u-.1,u+.1,v0,roof(u),0,.09,'ktb')}
 for(let j=0;j<=m;j++){const v=v0+j*h;let a=u0,c=u1;if(top){const c0=(u0+u1)/2;let g=c0;if(roof(c0)<v)continue;for(let k=0,p=u0;k<12;k++){const t=(p+g)/2;if(roof(t)>=v)g=t;else p=t}a=roof(u0)>=v?u0:g;c=u1-(a-u0)}if(c-a>.3)f.box(W,a,c,v-(j===m?.22:.1),v+(j===m?0:.1),0,.11,'k')}
 if(!low&&!top)for(const s of [-1,1]){const e=s<0?u0:u1,g=(u1-u0)/n;f.b.bar(W,f.at(e,v0+.2,.05),f.at(e-s*g*2,v0+h*min(2,m)-.1,.05),.05,.2,false)}
}
// A gable that looks at the ring from under its own reed. foot is how far its lower
// edge runs back: under a great roof it ends where the two meet.
function gable(k:Work,f:Face,h:number,v:number,rise:number,deep:number,low:boolean,o=.8,foot=deep,under=beam()){
 const {b}=k,s=rise/h,e=v-o*s*.8;framed(f,-h,h,v,v+rise,low,u=>v+rise-abs(u)*s-.12);thatch(b,f.at(-h-o,e,-foot),f.at(-h-o,e,o),f.at(0,v+rise,o),f.at(0,v+rise,-deep),low,under);thatch(b,f.at(h+o,e,o),f.at(h+o,e,-foot),f.at(0,v+rise,-deep),f.at(0,v+rise,o),low,under);cap(b,f.at(0,v+rise,o+.1),f.at(0,v+rise,-deep),low)
 for(const q of [-1,1])b.bar(beam(),f.at(q*(h+o),e-.02,o+.05),f.at(0,v+rise+.05,o+.05),.09,.42);heads(b,f,0,v+rise+.6,o+.16,1.15)
}

// ---------------------------------------------------------------- the rows
const shape:Shape={eave:[9.5,-2.2],ridge:[15.4,-10.8],tail:[9.4,-19.4]}
function stand(m:Making){
 const low=m.low,W=beam(),B=brick();return covered(m,{shape,tiles:cut(),lining:W,beam:paint('timber',0x6b4e36),trim:W,wall:B,stone:stone(),bays:11,seed:231,front:-3.05,
  cover({b},a,c,d,e){thatch(b,a,c,d,e,low,paint('timber',0xb59b72))},
  post({b},x,top,z,i){const f=new Face(b,x,0,z);f.box(B,-.55,.55,0,2.3,-.5,.42,'b');f.box(stone(),-.66,.66,2.3,2.48,-.6,.54);f.box(W,-.17,.17,2.48,top,-.17,.17,'tb');f.box(green(),-.21,.21,2.48,2.9,-.21,.21,'tb');for(const s of [-1,1])if(i+s>=0&&i+s<=11){bracket(b,W,[x,6.4,z],[x+s*2.3,top+.04,z],.085,low?4:8)}bracket(b,W,[x,6.4,z],[x,top+.05,z-2.2],.07,low?4:6)},
  back(k,inner,outer,half,top){framed(inner,-half,half,6.96,top,low,undefined,1.75);for(let i=0;i<11;i++)inner.window(k,-half+(i+.5)*10.5,7.7,2.2,1.4,{frame:W,bars:[4,2],sill:false,out:.12});outer.sheet(B,-half,0,half,4.2);framed(outer,-half,half,4.2,top,low,undefined,1.75);for(let i=0;i<22;i++){if(i%5===2){outer.box(green(),-half+(i+.5)*5.25-1.3,-half+(i+.5)*5.25+1.3,.1,3,.02,.1,'k')}else outer.window(k,-half+(i+.5)*5.25,1.1,1.8,1.7,{frame:W,bars:[4,3]});outer.window(k,-half+(i+.5)*5.25,5.4,1.8,1.5,{frame:W,bars:[4,3],out:.12})}},
  dress(k,f,half){
   const {b}=k;f.valance(W,-half,half,9.3,-2.35,.6,.42,low);cap(b,[-half-1.2,15.4,-10.8],[half+1.2,15.4,-10.8],low)
   for(const [x,h,r] of [[-36.75,5,5.2],[0,7,7],[36.75,5,5.2]]){const g=new Face(b,x,0,-2.35);gable(k,g,h,9.1,r,x?7.3:8.6,low,.8,0,paint('timber',0xb59b72));if(x)g.window(k,0,10.2,1.7,1.6,{frame:W,bars:[4,3],out:.14,clear:true});else{dial(k,new Face(b,x,0,-2.2),0,12.6,1.3,low,beam(),'#12352a');for(const s of [-1,1])g.window(k,s*3.6,9.9,1.5,1.3,{frame:W,bars:[3,2],out:.14,clear:true})}}
   for(const s of [-1,1])heads(b,new Face(b,s*(half+1.25),0,-10.8,s*PI/2),0,16.1,.1,1.2)
   for(let i=0;i<10;i++){const x=-half+(i+1)*10.5;if(i%2)continue;b.pipe(paint('steel',0x1d2422),[[x,8.4,-2.8],[x,7.9,-2.8]],.03,4);b.turn(paint('glass',0xffe7b4),x,-2.8,[[.12,7.2],[.26,7.35],[.26,7.8],[.1,7.95]],6)}
  }})
}

// ---------------------------------------------------------------- the clubhouse
function club(k:Work,low:boolean){
 const {b,r}=k,W=beam(),B=brick(),S=stone(),f=new Face(b,-27,.6,-84),L=25,D=13,H=5.4,R=9.6
 f.box(S,-L-3,L+3,-.7,0,-D-.5,7,'b');for(const [q,l] of [[f,L],[f.turned(L,0,-D/2,PI/2),D/2],[f.turned(-L,0,-D/2,-PI/2),D/2],[f.turned(0,0,-D,PI),L]] as [Face,number][]){framed(q,-l,l,.5,H,low);q.box(S,-l,l,0,.5,-.1,.14,'k');const n=round(l*2/3.4);for(let i=0;i<n;i++){const u=-l+(i+.5)*2*l/n;if(q===f&&abs(u)<8)continue;q.window(k,u,1.5,1.9,1.9,{frame:W,bars:[4,3],out:.13});for(const s of [-1,1])q.box(green(),u+s*1.42-.42,u+s*1.42+.42,1.4,3.5,.1,.16,'k')}}
 const o=1.2,e=H-.6;thatch(b,f.at(-L-o,e,o),f.at(L+o,e,o),f.at(L+o,H+R,-D/2),f.at(-L-o,H+R,-D/2),low,W);thatch(b,f.at(L+o,e,-D-o),f.at(-L-o,e,-D-o),f.at(-L-o,H+R,-D/2),f.at(L+o,H+R,-D/2),low,W);cap(b,f.at(-L-o,H+R,-D/2),f.at(L+o,H+R,-D/2),low)
 for(const s of [-1,1]){const g=f.turned(s*L,0,-D/2,s*PI/2);framed(g,-D/2,D/2,H,H+R,low,u=>H+R-abs(u)*R/(D/2+.6)-.3);heads(b,g,0,H+R+.6,o+.1,1.3);b.bar(W,g.at(-D/2-o,e,o),g.at(0,H+R,o),.1,.42);b.bar(W,g.at(D/2+o,e,o),g.at(0,H+R,o),.1,.42);for(const u of [-2.2,2.2])g.window(k,u,H+1,1.6,1.7,{frame:W,bars:[4,3],out:.13})}
 // The great door under its gable, high enough for a loaded hay cart.
 const g=new Face(b,...f.at(0,0,2.6));for(const s of [-1,1]){framed(g,s>0?2.6:-7.6,s>0?7.6:-2.6,.5,H,low);g.window(k,s*5.1,1.5,2.4,2.1,{frame:W,bars:[5,3],out:.13});const q=g.turned(s*7.6,0,-1.3,s*PI/2);framed(q,-1.3,1.3,.5,H,true)}g.box(S,-7.6,7.6,0,.5,-.1,.14,'k');gable(k,g,7.6,H,8.8,9,low,1);g.box(W,-2.7,2.7,4.5,5.4,-.1,.2,'k');g.box(W,-2.7,-2.3,.3,4.6,-.1,.2,'k');g.box(W,2.3,2.7,.3,4.6,-.1,.2,'k');for(const s of [-1,1]){g.box(green(),s*1.14-1.12,s*1.14+1.12,.3,4.5,.02,.1,'k');for(const [v,h] of [[.7,1.5],[2.5,1.7]])g.box(paint('timber',0x2f6a52),s*1.14-.8,s*1.14+.8,v,v+h,.1,.13,'k')}for(const u of [-3.3,-1.1,1.1,3.3])g.window(k,u,H+1.2,1.5,1.8,{frame:W,bars:[3,3],out:.13});g.window(k,0,H+4.4,1.6,1.4,{frame:W,bars:[3,2],out:.13})
 for(const u of [-14,14]){const p=f.at(u,0,-D/2);b.slab(clinker(),p[0],H+R+.9,p[2],1.8,4,1.5,'b');b.slab(S,p[0],H+R+3,p[2],2.1,.25,1.8)}
 // Dormers like half-shut eyes in the reed.
 for(const u of [-19,-12.4,12.4,19]){const q=new Face(b,...f.at(u,0,.2)),v=H+1.9,n=low?5:9;for(let i=0;i<n;i++){const x=(t:number)=>-2.7+5.4*t,y=(t:number)=>v+1.7*sin(PI*t)**1.3;const a=i/n,c=(i+1)/n;b.quad(cut(),q.at(x(a),y(a),-1.6),q.at(x(c),y(c),-1.6),q.at(x(c),y(c)+.4,-1.5),q.at(x(a),y(a)+.4,-1.5));b.quad(reeds()[i%4],q.at(x(a),y(a)+.4,-1.5),q.at(x(c),y(c)+.4,-1.5),q.at(x(c),v+2.6,-5.2),q.at(x(a),v+2.6,-5.2),q.way(0,.6,-1))}q.box(glass(),-1.5,1.5,v,v+1.35,-2.2,-1.8,'k');for(const s of [-1.5,-.5,.5,1.5])q.box(W,s-.06,s+.06,v,v+1.35,-1.8,-1.72,'k');q.box(W,-1.6,1.6,v-.1,v+.02,-2,-1.6,'k')}
 f.balustrade(W,-L-3,-3.4,0,6.8,.95,low,.2,3);f.balustrade(W,3.4,L+3,0,6.8,.95,low,.2,3);for(let i=0;i<3;i++)f.box(S,-3.4,3.4,-.6,-.15-i*.15,6.9+i*.36,7.3+i*.36,'kb')
 for(let i=0,n=low?14:60;i<n;i++){const u=(r()-.5)*2*(L+2);k.person(...f.at(u,0,3.4+3.1*r()),false,(r()-.5)*2)}
}

// ---------------------------------------------------------------- the bank
const x0=6,x1=64,top=10.4
const turf:Growth={high:[.135,.148,.054],grazed:[.092,.134,.040],cut:[.112,.156,.048],hay:[.2,.19,.1],bare:[.225,.180,.125],flowers:.25,flower:[.42,.41,.36]}
// Tipped up by carts in 1920 and ridden ever since: a long way up on the left, short and steep on
// the right, a ledge across the face where the best places are.
const bankAt=(x:number,z:number)=>{
 const l=.55*ease(x0,x0+22,x)+.45*ease(x0+3,x0+15,x),r=.80*ease(x1,x1-9.5,x)+.20*ease(x1-5,x1-23,x),t=(-66.8-1.1*sin(x*.17+.6)-z)/10,f=z>-79.5?ease(0,1,t)+.055*sin(ease(.1,.95,t)*2*PI):1,g=ease(-101,-90,z)
 return top*l*r*Math.max(0,f)*g+(.16*sin(x*.52+z*.21)+.11*sin(x*1.13-z*.77+1)+.24*sin(x*.19+2.1)*ease(.3,.8,t))*ease(.4,2.5,top*l*r*f*g)*ease(30.5,33,abs(x-35)+(z>-79?33:28.6))
}
// Mown up and down with the machine on a rope, left long at both ends. Horses wear the ramps and
// the top, people the ledge, and children the shortest way to the champion.
function wear(low:boolean){
 const p=new Plan({x0:x0-1,x1:x1+1,z0:-102,z1:-66.5,h:bankAt,low,seed:71}),r=p.r
 p.field([[x0,-66],[x0+15,-66],[x0+11,-80],[x0+3,-90],[x0,-90]],.12);p.field([[x1-8,-66],[x1+1,-66],[x1+1,-100],[x1-5,-90]],.05)
 p.field([[x0+16,-66.5],[x1-9,-66.5],[x1-12,-78.6],[x0+13,-78.6]],.62,{angle:88,gap:2.3});p.field([[x0+9,-79],[x1-13,-79],[x1-13,-88.4],[x0+9,-88.4]],.8)
 for(let i=0;i<5;i++)p.tread([[x0-1,-83+1.1*i],[x0+13,-83.4+.7*i],[x0+22,-84+.5*i]],.55,.5+.3*r());p.tread([[x0+4,-83.6],[x0+20,-83.5],[31,-85.6],[44,-85],[x1-13,-83.4],[x1-3,-82.8]],1.7,.62)
 p.tread([[x0+17,-67.2],[x0+20,-70],[x0+19,-73],[x0+23,-76],[33,-79.4]],.5,.9);p.tread([[x1-10,-67],[x1-14,-71.2],[x1-12.6,-75],[x1-17,-78.4],[37,-79.6]],.45,.7);p.tread([[x0+14,-72.2],[27,-72.6],[36,-72.1],[47,-72.8],[x1-10,-72.2]],.8,.42)
 for(const [x,z,R,d] of [[35,-79.8,2.4,.8],[x0+20,-72.6,1.6,.7],[27.5,-72.4,1.3,.55],[45,-72.6,1.9,.7],[x1-13,-72,1.2,.6],[x0+18,-67.4,1.8,.8],[x1-10,-67.3,1.5,.75]])p.worn(x,z,R,d);for(let i=0;i<9;i++)p.worn(x0+16+32*r(),-70.8-2.6*r(),.6+.5*r(),.35+.3*r())
 return p
}
function bank(k:Work,land:T.Group,low:boolean){
 const {b,r}=k,W=beam();mound(land,pasture(wear(low),turf,[-60,54],1,1),{x0:x0-1,x1:x1+1,z0:-102,z1:-66.5,nx:low?34:80,nz:low?24:54,h:(x,z)=>bankAt(x,z)-.06,name:'The great bank'})
 // White rails along the crest and down both ramps.
 const rail=(pts:[number,number][],o=1.25)=>{for(let i=0;i<pts.length;i++){const [x,z]=pts[i],y=bankAt(x,z);b.slab(W,x,y+o/2-.2,z,.17,o+.4,.17,'b');if(!i)continue;const [X,Z]=pts[i-1],Y=bankAt(X,Z);for(const v of [.42,.8,o-.06])b.bar(W,[X,Y+v,Z],[x,y+v,z],.07,.16,false)}},line=(z:number,n:number):[number,number][]=>Array.from({length:n+1},(_,i)=>[x0+1+(x1-x0-2)*i/n,z]);rail(line(-78.2,low?14:26));rail(line(-89,low?14:26))
 // The champion in bronze on a block of granite, flowers at its foot.
 const x=35,z=-82,y=bankAt(x,z),Z=paint('zinc',0xa8803f);b.slab(stone(),x,y+.9,z,3.4,1.9,2,'b');steed(b,Z,x-.2,y+1.8,z,PI/2-.5,2.9,low);statue(b,Z,x,y+5.7,z,3.4,low,PI/2-.5,1)
 for(let i=0;i<(low?16:58);i++){const s=i%2,x=s?x0+5+9*r():x1-14+9*r(),z=-70-5*r();k.person(x,bankAt(x,z)-.05,z,i%3===0,(r()-.5)*.8)}for(let i=0;i<(low?8:34);i++){const x=x0+14+(x1-x0-28)*r();if(abs(x-35)<3)continue;k.person(x,bankAt(x,-81)-.02,-79.4-3*r(),false,(r()-.5)*.8)}
}
// ---------------------------------------------------------------- the city
function harbour(root:T.Object3D,low:boolean){
 const g=group(root),b=new Body(),C=paint('sheet',0x7f9f8f),B=paint('brick',0x84564a),S=paint('stone',0xcfc6b0),n=low?10:20,at=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)],[x,z]=at(10,440)
 b.slab(B,x,34,z,19,68,19,'b');for(const y of [22,45,66])b.slab(S,x,y,z,21,1.5,21);for(let i=0;i<4;i++){const f=new Face(b,x+9.6*sin(i*PI/2),0,z+9.6*cos(i*PI/2),i*PI/2),N=low?12:22;for(let j=0;j<N;j++){const a=2*PI*j/N,e=2*PI*(j+1)/N;b.tri(paint('render',0x20292b),f.at(0,56,.5),f.at(5.4*cos(a),56+5.4*sin(a),.5),f.at(5.4*cos(e),56+5.4*sin(e),.5));b.bar(gold(),f.at(5.5*cos(a),56+5.5*sin(a),.7),f.at(5.5*cos(e),56+5.5*sin(e),.7),.7,.5,false)}b.bar(gold(),f.at(0,56,1),f.at(0,60.6,1),.6,.3);b.bar(gold(),f.at(0,56,1),f.at(3,57.4,1),.7,.3)}
 b.turn(C,x,z,[[10,68],[9.4,72],[7,73],[7,74]],n);for(let i=0;i<12;i++){const a=i*PI/6;b.pipe(C,[[x+7.6*sin(a),73,z+7.6*cos(a)],[x+7.6*sin(a),89,z+7.6*cos(a)]],.85,5)}b.turn(paint('sheet',0x3f5f53),x,z,[[4.4,73],[4.4,89]],n);b.turn(C,x,z,[[8.6,88.6],[9.2,90],[9,91.4],[8.4,95],[6.4,99.4],[4,102],[3.2,103],[3.2,109],[3.9,109.6],[2.6,112],[1.2,115],[.5,124],[.15,133],[0,133.2]],n);ball(b,gold(),x,132,z,1.1,8)
 b.into(g);settle(g,{cast:false});aired(g,3.6,1.9);g.name='Tower by the harbour'
 // The bridges at the container quay. Salt and sun have taken the shipping line's colours down,
 // and no two do the same: one waits for a ship with its boom up, two work, one is being mended.
 const t=group(root),c=new Body(),place=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
 for(const [deg,d,colour,yaw,boom,trolley,size] of [[18.2,352,0x4d6f92,.42,1.27,-14,1],[22.6,336,0xa9502f,.30,.05,31,.94],[29.4,362,0x55748f,.16,.04,14,1.07],[34.8,338,0x8d9a95,.05,.62,-20,.9]])crane(c,...place(deg,d),yaw,colour,boom,trolley,size,low)
 const hue=[0x8f4438,0x40597a,0xb0854f,0x51715b,0xb4b0a4,0x67414a,0x7a8790].map(c=>paint('sheet',c)),lot=dice(77)
 for(let i=0;i<(low?26:64);i++){const [X,Z]=place(15.5+21*((i*.618)%1),312+15*(i%3)),h=2+floor(5.4*lot());for(let j=0;j<h;j++){const v=.82+.3*lot();washed(c,[v,v,v*1.02],()=>c.slab(hue[floor(lot()*7)],X+.5*(lot()-.5),9+j*3,Z,lot()<.2?6.1:12.6,2.8,3,'b'))}}
 c.into(t);settle(t,{cast:false});aired(t,11,1.9);t.name='Harbour'
}
// A bridge over a ship: two rails apart, girders as long as a street, the house of the winches at
// the back, stays from the peak, and a man in a glass cab under the trolley.
function crane(b:Body,X:number,Z:number,yaw:number,colour:number,boom:number,trolley:number,size:number,low:boolean){
 const m=paint('steel',colour),K=paint('steel',0x3b4347),W=paint('steel',0xc9c6bb),f=new Face(b,X,0,Z,yaw),w=11.5,q=9,H=43*size,top=66*size
 for(const o of [-q,q]){
  for(const u of [-w,w]){b.bar(m,f.at(u,1.5,o),f.at(u*.96,H,o*.92),1.5,1.9);f.box(K,u-1.6,u+1.6,0,1.6,o-3.4,o+3.4)}
  f.box(m,-w,w,14.4,16.2,o-.8,o+.8);b.bar(m,f.at(-w,H-2,o*.92),f.at(w,16.4,o),.55,.55);b.bar(m,f.at(-w*.96,H,o*.92),f.at(w*.96,H,o*.92),1.3,1.6)
  // The peak: two legs that lean together, and the long back stay.
  b.bar(m,f.at(w*.96,H,o*.92),f.at(w*.5,top,o*.4),1,1.1);b.bar(m,f.at(-w*.96,H,o*.92),f.at(w*.5,top,o*.4),.7,.7);b.bar(m,f.at(w*.5,top,o*.4),f.at(-w-19,H+1.5,o*.36),.34,.34)
 }
 for(const u of [-w,w]){f.box(m,u-.8,u+.8,3.2,5,-q,q);f.box(m,u-.9,u+.9,H-1.4,H+.8,-q,q)}f.box(m,w*.5-.6,w*.5+.6,top-.6,top+.8,-q*.4,q*.4)
 // Girders behind the hinge, and the boom before it, both of two box beams with a lattice of ties between.
 const h=w+3,L=49*size,cx=cos(boom),sx=sin(boom),on=(s:number,v:number,o:number)=>s<h?f.at(s,H-1.4+v,o):f.at(h+(s-h)*cx-v*sx,H-1.4+(s-h)*sx+v*cx,o)
 for(const o of [-3.1,3.1]){b.bar(m,on(-w-21,0,o),on(h,0,o),1,2.3);b.bar(m,on(h,0,o),on(h+L,0,o),.9,2.1);for(const v of low?[2.2]:[1.7,2.2]){b.bar(W,on(-w-21,v,o*1.35),on(h,v,o*1.35),.09,.09,false);b.bar(W,on(h,v,o*1.35),on(h+L,v,o*1.35),.09,.09,false)}
  for(const s of [.46,.93])b.bar(m,f.at(w*.5,top,o*.6),on(h+L*s,1,o),boom>.9?.24:.36,.36)}
 for(let i=0,n=low?5:12;i<=n;i++){const s=-w-21+(h+L+w+21)*i/n;b.bar(m,on(s,0,-3.1),on(s,0,3.1),.6,.7);if(!low&&i<n&&i%2)b.bar(m,on(s,0,-3.1),on(s+(h+L+w+21)/n,0,3.1),.3,.3)}
 // The machine house is painted when the budget allows it.
 f.box(W,-w-17,-w-4,H+1,H+6.6,-4.2,4.2);f.box(K,-w-17.3,-w-3.7,H+6.6,H+7,-4.5,4.5);if(!low)for(let i=0;i<4;i++)f.box(K,-w-15.6+i*3.1,-w-14.1+i*3.1,H+3.4,H+4.8,4.2,4.26,'k')
 // Stairs up the back leg, flight by flight.
 if(!low)for(let i=0;i<9;i++){const y=3+i*(H-5)/9,Y=3+(i+1)*(H-5)/9,s=i%2?1:-1;b.bar(W,f.at(-w-1.6,y,-q-1.4*s),f.at(-w-1.6,Y,-q+1.4*s),.5,.22,false);f.box(W,-w-2.1,-w-.8,Y-.1,Y,-q-2,-q+2)}
 // Trolley, cab, four falls of rope, and what hangs on them.
 if(boom<.5){const p=trolley,y=H-3.4+(p>h?(p-h)*sx:0),box_=paint('sheet',trolley>20?0xa9804c:0x51715b),down=trolley>20?19:9;f.box(K,p-2.6,p+2.6,y,y+1.3,-3.6,3.6);f.box(W,p-5.4,p-3,y-2.8,y,1,3.6);f.box(glass(),p-3.02,p-2.94,y-2.5,y-.4,1.2,3.4);for(const u of [-1.4,1.4])for(const o of [-3,3])b.bar(K,f.at(p+u,y,o),f.at(p+u,y-down,o),.13,.13);f.box(paint('steel',0xb99a3a),p-1.2,p+1.2,y-down-.8,y-down,-5.9,5.9);f.box(box_,p-1.25,p+1.25,y-down-3.6,y-down-.8,-6.1,6.1)}
}
// Behind the gate the park falls to the river. A ship as long as a street goes
// down to the sea behind the trees, past white houses and a small lighthouse.
function elbe(root:T.Object3D,low:boolean){
 const b=new Body(),H=paint('steel',0x1f3a5c),R=paint('steel',0x9c3328),W=paint('steel',0xf1eee4),z=268,f=new Face(b,30,4,z,PI+.05),L=150,hue=[0x9a4638,0x40597a,0xb58a50,0x51715b,0xbdb8ab,0x67414a,0x6a8496].map(c=>paint('sheet',c));f.box(R,-L,L-10,-3,6,-22,22,'b');f.box(H,-L,L,6,19,-22,22,'b');b.quad(H,f.at(L,6,22),f.at(L+17,19,0),f.at(L+17,21,0),f.at(L,19,22));b.quad(H,f.at(L+17,19,0),f.at(L,6,-22),f.at(L,19,-22),f.at(L+17,21,0));b.tri(H,f.at(L,19,22),f.at(L+17,21,0),f.at(L,19,-22));f.box(W,-L,L,19,19.7,-22.2,22.2)
 for(let i=0;i<20;i++){const u=-L+8+i*14.4;if(i===5||i===6||i===15)continue;const t=5+round(2.6*sin(i*1.9)**2)+(i>7&&i<15?1:0);for(let j=0;j<t;j++)for(const o of low?[20]:[20,17])f.box(hue[(i*5+j*3+(o>18?0:2))%7],u,u+13.4,19.7+j*3.05,22.6+j*3.05,o-(o>18?2.6:36),o,'b')}
 f.box(W,-66,-52,19,58,-20,20,'b');for(let v=26;v<56;v+=4.4)f.box(glass(),-65,-53,v,v+1.8,20,20.4,'k');f.box(glass(),-65.5,-52.5,58,61,-19,19,'b');f.box(W,-68,-50,61,62.4,-24,24);b.pipe(W,[f.at(-59,62,0),f.at(-59,76,0)],.5,5);f.box(W,58,66,19,52,-16,16,'b');f.box(R,59,65,52,60,-7,7,'b')
 const t=paint('render',0xe9e4d6),c=paint('render',0xb83a2f),X=-66,Z=176;for(let i=0;i<5;i++){const r=(v:number)=>4-1.4*v/30;b.turn(i%2?t:c,X,Z,[[r(i*6),i*6],[r(i*6+6),i*6+6]],low?10:18)}b.turn(paint('steel',0x222a2c),X,Z,[[3.5,30],[3.5,30.6],[2,30.7]],12);b.turn(glass(),X,Z,[[1.9,30.7],[1.9,34]],10);b.turn(c,X,Z,[[2.6,34],[1.8,35.6],[.2,37.4],[0,38.6]],12)
 far(root,b,'Ship on the river',1.5,1.3);ridge(root,{name:'Far bank',h:26,z:660,low,wave:1.4,seed:91,cloth:['#6a7d42','#7a8a4c','#5b7038']})
}
// The white house of a merchant on the right, four columns under a balcony.
function villa(k:Work,low:boolean){
 const {b}=k,W=paint('render',0xf2eee2),S=paint('stone',0xe3dcc9),f=new Face(b,86,1,-40,-PI/2),L=14,H=12.6,D=20;f.box(S,-L-1,L+1,-1.4,0,-D,2,'b');f.box(W,-L,L,0,H,-D,0,'b');for(const v of [5.4,H-1.5])f.box(S,-L-.2,L+.2,v,v+.45,-D-.2,.25);f.box(S,-L-.8,L+.8,H-.3,H+.3,-D-.8,.8);parapet(f,S,-L,L,H+.3,.3,1.1,low,4.6)
 for(let i=0;i<7;i++){const u=-L+(i+.5)*2*L/7;for(const [v,h] of [[1.2,3.2],[6.6,3.1]]){if(v<2&&i===3){f.box(green(),u-.9,u+.9,.1,3.9,.05,.12,'k');continue}f.window(k,u,v,1.6,h,{frame:beam(),bars:[2,4]})}}for(const u of [-6,-2,2,6]){const p=f.at(u,0,3.4);column(b,W,...p,5.4,.42,low)}f.box(S,-7,7,5.4,6,0,4.1);parapet(f,W,-6.8,6.8,6,3.8,1,low,3.4);for(let i=0;i<5;i++)f.box(S,-7-i*.3,7+i*.3,-.2-i*.24,-i*.24,0,4.2+i*.4,'kb')
 const e=f.turned(L,0,-D/2,PI/2);for(let i=0;i<4;i++)for(const v of [1.2,6.6])sash(e,-7.5+i*5,v,1.6,3.1,0,S,glass(),low,2,4)
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,1117),{b,r}=k,low=m.low,land=group(m.sc);land.name='Derby park';club(k,low);bank(k,land,low);villa(k,low);harbour(land,low);elbe(land,low)
 const hedges:number[][]=[[-55,-67.4,-31,-67.4,0,1,1.1],[-23,-67.4,2,-67.4,0,1,1.1],[66,-56,66,-24,0,1.6,1.4],[66,-14,66,30,0,1.6,1.4]];hedgerow(land,hedges,low);for(let i=0;i<9;i++){const x=-52+i*6.6;if(abs(x+27)<5)continue;b.slab(brick(),x,.4,-69.6,1.5,.8,1.5,'b');ball(b,paint('render',0x3a5a30),x,1.4,-69.6,.8,low?6:9)}
 fence(b,[60,.0,-68],[78,.0,-68],1,'tube',low);for(let i=0,n=low?20:84;i<n;i++)k.person(-43+86*r(),.02,-62.2-1.3*r(),false,(r()-.5)*.6)
 for(let i=0,n=low?10:46;i<n;i++)k.person(60+10*r(),.02,-52+92*r(),false,-PI/2+(r()-.5)*3)
 const root=end();root.name='Bank and clubhouse';void column;return root
}
const oak=(x:number,z:number,h:number,w=.62)=>({kind:'olive' as const,x,z,h,w:h*w,yaw:x*2+z,tint:.78+.24*sin(x+z*2)**2})
export const hamburg:Setting={
 roofs:{1:{build:stand,way:'brick',open:shadeOf(shape),full:.82}},build,
 fair:{open:[false,false,true,false],clear:[66,26,30,40],lorries:4,cars:20,rows:[]},
 land:{keep:(x,z,h)=>!(z<-60&&z>-112&&x>-66&&x<86)&&!(x>58&&x<112&&z>-60&&z<48)&&!(h>0&&z<-60&&z>-240&&abs(x)<130)&&!(z>112&&z<300&&abs(x)<150),
  plants:[...[[-66,-90,21],[-74,-106,24],[-58,-116,23],[-36,-118,25],[-14,-114,22],[6,-120,24],[30,-126,17],[54,-126,18],[76,-108,24],[90,-92,22],[104,-108,25],[-86,-128,26],[-4,-138,26],[44,-140,25],[84,-134,26]].map(([x,z,h])=>oak(x,z,h)),oak(78,-72,20),oak(76,-8,21),oak(82,12,23),oak(78,36,21),oak(96,24,24),oak(104,-66,23),oak(-84,-46,22),oak(-88,-20,24),oak(-84,8,21),oak(-90,34,24)]}
}
