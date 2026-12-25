// Things to ride towards. Between two fences lies a quarter of a minute at a
// gallop, so every stretch has one thing of its own to look at: a gate to ride
// through, a fallen oak beside the line, a temple on the hill. Each stands once.
import * as T from 'three'
import {rand} from '../mesh'
import {inWater,riverOf} from '../../content/country'
import {wingTrees} from './landmarks'
import {Kit,L,houseMaterial,lathe,roof,type C,type P} from '../wild-houses'
import {noise,type Relief} from '../wild-relief'
import {board,hedge,round_,soft,sweep} from './wings'
import {tau,turned,limb,fern,lime,pale,oak,fresh,grey,white,iron,brick,dark,straw,gold,yew,ivy,type Lay,type Build,type Mark,type Place} from './place-kit'
import {kentucky,flathead} from './places-america'
import {highlands,castelli} from './places-europe'
import {cherry,deodoro} from './places-far'
import {flutter} from './banners'
import {breath} from './wind'
import {showground} from './showground'

const {sin,cos,PI,abs,hypot,max,min,round}=Math

// An oak that came down in some winter, its root plate standing like a wall.
const fallenOak:Build=({k,low,q,at})=>{
 const n=low?9:16,bark:C=[.125,.100,.074],p=(x:number,h:number,z:number):P=>[x,at(x,z)+h,z];limb(k,[p(-5.2,1.15,.1),p(-3.6,.98,.05),p(-1.8,.86,0),p(0,.80,-.05),p(1.8,.86,.1),p(3.4,1.02,.3)],1.02,.62,n,bark)
 for(const [a,b,c,r,e] of [[p(3.2,1.0,.25),p(4.8,1.9,1.3),p(6.6,2.6,1.9),.42,.16],[p(3.3,1.0,.2),p(5.0,1.2,-.9),p(7.0,.8,-1.8),.45,.14],[p(1.6,1.1,0),p(2.5,2.7,-.5),p(2.9,4.3,-.3),.30,.11],[p(-.6,1.2,0),p(-.4,2.2,.7),p(-.2,2.9,1.3),.26,.16],[p(4.7,1.8,1.2),p(5.6,3.1,1.0),p(6.1,4.1,.4),.22,.05],[p(5.0,1.2,-.9),p(6.2,2.3,-1.0),p(7.2,3.0,-.6),.21,.05]] as const){const m:P=[(a[0]+b[0])/2+.1,(a[1]+b[1])/2-.12,(a[2]+b[2])/2+.1],w:P=[(b[0]+c[0])/2-.1,(b[1]+c[1])/2+.16,(b[2]+c[2])/2];limb(k,[a,m,b,w,c],r,e,max(6,n>>1),bark);if(!low)for(let i=0;i<5;i++){const s=.3+.7*q(),o:P=[b[0]+(c[0]-b[0])*s,b[1]+(c[1]-b[1])*s,b[2]+(c[2]-b[2])*s];k.beam(o,[o[0]+.9*(q()-.3),o[1]+1.1*q(),o[2]+1.1*(q()-.5)],.045,L.boards,bark)}}
 // Roots with the soil still in them.
 const m=low?14:26;for(let i=0;i<m;i++){const a=i/m*tau+.2*q(),r=1.55+.75*q(),b=(i+1)/m*tau,e:P=[-5.75+.35*q(),1.45+r*.86*sin(a),.1+r*cos(a)],f:P=[-5.72,1.45+1.65*sin(b)*.86,.1+1.65*cos(b)];k.tri([-5.35,1.2,.1],[-5.75,1.45+1.65*.86*sin(a),.1+1.65*cos(a)],f,L.thatch,[.115,.075,.045],[0,0],[1,0],[1,1],.7+.6*q());k.tri([-5.2,1.2,.1],f,[-5.75,1.45+1.65*.86*sin(a),.1+1.65*cos(a)],L.thatch,[.10,.065,.04],[0,0],[1,0],[1,1]);limb(k,[[-5.2,1.2+.4*sin(a),.1+.4*cos(a)],[-5.5,1.35+r*.5*sin(a),.1+r*.55*cos(a)],e,[e[0]-.35*q(),e[1]+.3*sin(a)*q(),e[2]+.4*cos(a)*q()]],.15,.03,5,[.16,.12,.085])}
 for(let i=0;i<(low?0:22);i++){const x=-4.4+7*q();k.tuft(x,at(x,0)+1.72-.08*abs(x)+.05*q(),(q()-.5)*.8,.15,[.075,.105,.022],i*1.7,.5)}
}
// Iron railings as they run round every English park, painted and patched.
const railing=(o:Lay,x0:number,z0:number,x1:number,z1:number)=>{const {k,at}=o,l=hypot(x1-x0,z1-z0),n=max(1,round(l/2.3));let a:P|undefined;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n,y=at(x,z),b:P=[x,y,z];k.box(x,y+.55,z,.055,1.45,.055,L.plain,iron);if(a)for(const h of [.22,.45,.70,.95,1.20])k.beam([a[0],a[1]+h,a[2]],[x,y+h,z],h>1?.040:.022,L.plain,iron);a=b}}
// Two lodge piers with the gates laid back, and the park fence on both sides. The track runs through.
const parkGate:Build=o=>{
 const {k,low,at}=o,n=low?10:18;for(const e of [-1,1]){
  const x=e*7.6,y=at(x,0);k.box(x,y+.0,0,1.45,1.0,1.45,L.stucco,lime);k.box(x,y+2.05,0,1.14,3.2,1.14,L.rubble,lime);for(const a of [-1,1])for(const b of [-1,1])for(let j=0;j<7;j++)k.box(x+a*.46,y+.72+.44*j,b*.46,j%2?.36:.52,.40,j%2?.52:.36,L.stucco,lime,0,1.06);k.box(x,y+3.72,0,1.40,.18,1.40,L.stucco,lime,0,1.1);k.box(x,y+3.88,0,1.62,.16,1.62,L.stucco,lime,0,1.12);k.box(x,y+4.05,0,1.1,.2,1.1,L.stucco,lime)
  // A stone pineapple, the old sign of welcome.
  turned(k,x,0,[[.36,y+4.12],[.16,y+4.24],[.16,y+4.34],[.36,y+4.52],[.46,y+4.82],[.40,y+5.12],[.20,y+5.34],[.05,y+5.40]],n,L.rubble,pale);for(let i=0;i<9;i++){const a=i*2.4,r=.05+.02*i;k.beam([x+r*cos(a),y+5.32,r*sin(a)],[x+(.10+.022*i)*cos(a)*1.7,y+5.62+.04*(9-i),(.10+.022*i)*sin(a)*1.7],.06,L.plain,pale)}
  // The leaf of the gate stands open along the ride.
  const g=(u:number,h:number):P=>[e*(6.95-.12*u),at(e*6.9,-u)+h,-.25-u];for(const h of [.18,.62,1.50])k.beam(g(0,h),g(3.3,h),.05,L.plain,iron);for(let i=0;i<=22;i++){const u=i*.15,t=1.62+.62*max(0,1-u/3.3)**1.5;k.beam(g(u,.18),g(u,t),i%22?.024:.07,L.plain,iron);if(i%22)k.beam(g(u,t),g(u,t+.10),.045,L.plain,gold)}for(let i=0;i<12;i++){const u=i*.275;k.beam(g(u,1.50+.62*max(0,1-u/3.3)**1.5),g(u+.275,1.50+.62*max(0,1-(u+.275)/3.3)**1.5),.05,L.plain,iron)}for(let i=0;i<11;i++){const u=.15+i*.3,c=g(u,.40);for(let j=0;j<8;j++){const a=j/8*tau,b=(j+1)/8*tau;k.beam([c[0],c[1]+.16*sin(a),c[2]+.13*cos(a)],[c[0],c[1]+.16*sin(b),c[2]+.13*cos(b)],.018,L.plain,iron)}}
  const w=e*8.3;for(let i=0;i<5;i++){const x1=w+e*i*1.0,h=1.75-.12*i;k.box(x1+e*.5,at(x1,0)+h/2-.2,-.03*i*i,1.04,h+.4,.55,L.rubble,lime);k.box(x1+e*.5,at(x1,0)+h+.06,-.03*i*i,1.06,.13,.68,L.stucco,lime,0,1.1)}railing(o,e*13.2,-.5,e*38,-5)
 }
}
// A round temple of the Ionic kind with a lead dome. It wants a hill and the sky behind it.
const temple:Build=({k,low})=>{
 const n=low?16:32,s:C=[.64,.60,.50];for(let i=0;i<4;i++)turned(k,0,0,[[5.7-.42*i,-2.2+.34*i],[5.7-.42*i,.34*(i+1)-.02],[5.2-.42*i,.34*(i+1)]],n,L.stucco,s,.8);for(let i=0;i<10;i++){const a=(i+.5)/10*tau,x=3.85*sin(a),z=3.85*cos(a);turned(k,x,z,[[.50,1.36],[.50,1.50],[.40,1.62],[.385,1.9],[.375,3.6],[.325,6.15],[.44,6.34]],low?8:14,L.stucco,s);k.box(x,6.42,z,.98,.18,.98,L.stucco,s,a);for(const e of [-1,1])round_(k,x+e*.40*cos(a),6.26,z-e*.40*sin(a),.15,.15,.15,L.stucco,s,8,6)}
 turned(k,0,0,[[3.45,6.50],[4.35,6.50],[4.35,6.95],[4.42,6.98],[4.42,7.42],[4.80,7.52],[4.86,7.76],[4.2,7.80],[4.05,8.05],[3.95,8.15]],n,L.stucco,s,.7);turned(k,0,0,[[3.95,8.15],[3.78,8.95],[3.25,9.85],[2.35,10.62],[1.2,11.05],[.40,11.16],[.36,11.5],[.10,11.7],[.03,12.6]],n,L.plain,[.20,.225,.22],.3);turned(k,0,0,[[2.6,1.36],[2.6,6.5]],n,L.stucco,[s[0]*.72,s[1]*.70,s[2]*.66]);k.box(0,2.9,2.58,1.3,3.0,.25,L.plain,[.03,.03,.032]);for(let i=0;i<40;i++){const a=i/40*tau;k.box(4.62*sin(a),7.46,4.62*cos(a),.22,.16,.3,L.stucco,s,a,.9)}
}
// A tall stone needle with a gilded star: the eye finds it from half a mile away.
const obelisk:Build=({k})=>{const s:C=[.55,.49,.37];for(const [w,y0,y1] of [[5.2,-2,.5],[4.2,.5,.95],[2.9,.95,3.4],[3.3,3.4,3.75],[2.5,3.75,4.2]] as const)k.box(0,(y0+y1)/2,0,w,y1-y0,w,L.stucco,s);for(let i=0;i<9;i++){const a=(1.95-.105*i)/2,b=(1.95-.105*(i+1))/2,y=4.2+i*1.45;for(let j=0;j<4;j++){const c=j*PI/2+PI/4,d=c+PI/2,p=(r:number,t:number,h:number):P=>[r*1.414*sin(t),h,r*1.414*cos(t)];k.face(p(a,c,y),p(a,d,y),p(b,d,y+1.44),p(b,c,y+1.44),L.stucco,s,.93+.1*((i*3+j)%2),[i*.7+j,y])}}for(let j=0;j<4;j++){const c=j*PI/2+PI/4,d=c+PI/2,r=.50*1.414;k.tri([r*sin(c),17.25,r*cos(c)],[r*sin(d),17.25,r*cos(d)],[0,18.4,0],L.stucco,s,[0,0],[1,0],[.5,1])}round_(k,0,18.75,0,.30,.30,.30,L.plain,gold,12,8);for(let i=0;i<6;i++){const a=i/6*tau;k.tri([.12*cos(a+1.57),18.75+.12*sin(a+1.57),0],[-.12*cos(a+1.57),18.75-.12*sin(a+1.57),0],[.75*cos(a),18.75+.75*sin(a),0],L.plain,gold)}for(const a of [0,1.57,3.14,4.71]){k.box(1.46*sin(a),2.2,1.46*cos(a),1.5,1.5,.05,L.stucco,[.44,.39,.29],a)}}
// What is left of a priory: the west wall with its great window, and stumps of the nave.
const priory:Build=({k,low,q,at})=>{
 const s:C=[.40,.355,.27],n=low?8:14,w=2.35,y0=3.0,h=4.0,y=(x:number)=>at(x,0),bar=(x:number,b:number,c:number,d=1.0,z=0,e=1.5)=>{const g=at(x,z);k.box(x,g+(c-1)/2,z,d,c+1+b*0,e,L.rubble,s,0,.82+.3*q())}
 // The pointed window: two arcs that meet at the top.
 const e=(i:number):[number,number]=>{const u=abs(i)/n,a=u*PI/3;return [Math.sign(i)*(2*w*cos(a)-w),y0+h+2*w*sin(a)]},base=y(0);for(let i=-n;i<n;i++){const [x0,b0]=e(i||.0001),[x1,b1]=e(i+1||-.0001),t=(x:number)=>12.6-.10*x*x-.5*noise(x*1.9+4,2);if(i===-1||i===0){}for(const f of [-1,1]){const A:P=[x0,base+b0,f*.75],B:P=[x1,base+b1,f*.75],c:P=[x1,base+t(x1),f*.75],d:P=[x0,base+t(x0),f*.75];if(f>0)k.face(A,B,c,d,L.rubble,s);else k.face(B,A,d,c,L.rubble,s)}k.face([x0,base+b0,-.75],[x1,base+b1,-.75],[x1,base+b1,.75],[x0,base+b0,.75],L.stucco,s,.8);k.face([x0,base+t(x0),.75],[x1,base+t(x1),.75],[x1,base+t(x1),-.75],[x0,base+t(x0),-.75],L.rubble,s);k.beam([x0*.96,base+b0-.08,.78],[x1*.96,base+b1-.08,.78],.28,L.stucco,lime)}
 k.box(0,base+1.2,0,2*w,3.6,1.5,L.rubble,s);k.box(0,base+3.02,0,2*w+.3,.16,1.8,L.stucco,lime);for(const x of [-.8,.8]){k.beam([x,base+3,.1],[x,base+8.5,.1],.17,L.stucco,lime);k.beam([x,base+8.4,.1],[x*.1,base+9.7,.1],.15,L.stucco,lime);k.beam([x,base+8.4,.1],[x*2.0,base+9.2,.1],.15,L.stucco,lime)}
 for(const a of [-1,1]){for(let i=0;i<4;i++){const x=a*(w+.62+i*1.22),t=[11.9,9.6,5.6,3.2][i]-(a>0?i*.7:0);k.box(x,base+t/2-.8,0,1.26,t+1.6,1.5,L.rubble,s,0,.9+.2*q())}for(const [z,t] of [[.95,8.4],[1.5,5.2],[2.0,2.6]] as const)k.box(a*(w+1.2),base+t/2-.8,z,1.15,t+1.6,.7,L.rubble,s,0,1.02)}
 // Two rows of broken pillars behind.
 for(let i=0;i<4;i++)for(const a of [-1,1]){const x=a*3.6,z=-4.2-i*4.1,t=[4.4,2.2,5.4,1.2][(i+(a>0?2:0))%4],g=at(x,z);turned(k,x,z,[[.95,g-.8],[.95,g+.35],[.66,g+.55],[.62,g+t],[.1,g+t+.12]],low?8:12,L.rubble,s);if(t>4)k.box(x,g+t+.14,z,1.5,.3,1.5,L.stucco,lime,.1)}for(let i=0;i<(low?8:22);i++){const x=(q()-.5)*15,z=-1-15*q(),b=.3+.5*q();k.box(x,at(x,z)+b*.25,z,b*1.5,b,b,L.rubble,s,q()*6,.8+.3*q())}
 for(let i=0;i<(low?14:52);i++){const a=q()<.5?-1:1,x=a*(w+.6+3.2*q()*q()),t=1+8*q()*(1-abs(x)/8);k.tuft(x,base+t,.82+.1*q(),.42+.34*q(),ivy,i*1.3,.9)}
}
// A dome of brick in a bank, where the ice from the lake was kept until August.
const iceHouse:Build=({k,low,q,at})=>{
 const n=low?14:26,y=at(0,-2.6);turned(k,0,-2.6,[[3.7,y-.9],[3.72,y+.5],[3.45,y+1.6],[2.75,y+2.7],[1.65,y+3.45],[.5,y+3.75],[.05,y+3.8]],n,L.plain,[.27,.115,.070],.3);const m=low?8:14,z0=2.3,arc=(i:number,r:number):[number,number]=>{const a=i/m*PI;return [-r*cos(a),1.35+r*sin(a)]},g=at(0,z0);for(let i=0;i<m;i++){const [a,b]=arc(i,.85),[c,d]=arc(i+1,.85),[e,f]=arc(i,1.38),[h,j]=arc(i+1,1.38);k.face([a,g+b,z0+.03],[c,g+d,z0+.03],[h,g+j,z0+.03],[e,g+f,z0+.03],L.plain,i%2?brick:[.27,.095,.055],1.1);k.face([a,g+b,z0],[c,g+d,z0],[c,g+d,z0-1.6],[a,g+b,z0-1.6],L.plain,brick,.45);k.face([e,g+f,z0],[h,g+j,z0],[h,g+j,z0-3],[e,g+f,z0-3],L.plain,brick,.9)}for(const e of [-1,1]){k.box(e*1.12,g+.5,z0-1.45,.54,1.75,3.0,L.plain,brick);for(let i=0;i<5;i++){const x=e*(1.75+i*.62),h=2.15-.36*i;k.box(x,at(x,z0)+h/2-.3,z0-.15+.20*i,.66,h+.6,.5,L.plain,[.30,.115,.065]);k.box(x,at(x,z0)+h+.06,z0-.15+.20*i,.70,.13,.62,L.stucco,lime)}}k.box(0,g+1.1,z0-1.55,1.7,2.4,.08,L.boards,[.075,.10,.075]);for(let i=0;i<5;i++)k.beam([-.62+i*.31,g+.1,z0-1.48],[-.62+i*.31,g+2.05,z0-1.48],.05,L.plain,iron)
 for(let i=0;i<(low?24:88);i++){const a=q()*tau,b=q()**.7,r=3.72*Math.sqrt(1-b*b*.98),x=r*sin(a),z=-2.6+r*cos(a);if(z>.2&&abs(x)<1.5&&b<.75)continue;k.tuft(x*1.01,y+.2+3.55*b,z*1.01,.50+.38*q(),q()<.18?[.30,.075,.030]:ivy,i*1.7,.75)}for(let i=0;i<(low?4:12);i++){const a=q()*tau,x=4.4*sin(a),z=-2.6+4.6*cos(a);if(z<1.4)fern(k,x,at(x,z)-.05,z,.8+.4*q(),[.28,.17,.05],q)}
}
// White tents, bunting and a tall flag: the show itself, seen from the far side of the park.
const tents:Build=({k,low,q,at})=>{
 const cloth:C=[.70,.69,.66],tent=(x:number,z:number,w:number,d:number,h:number,turn:number)=>{const c=cos(turn),s=sin(turn),y=at(x,z),p=(a:number,b:number,e:number):P=>[x+a*c+b*s,y+e,z-a*s+b*c],n=max(1,round(w/5));for(let i=0;i<n;i++){const x0=-w/2+w*i/n,x1=-w/2+w*(i+1)/n,m=(x0+x1)/2,e=h*.58;for(const f of [-1,1]){const A=p(x0,f*d/2,-.6),B=p(x1,f*d/2,-.6),D=p(x0,f*d/2,e),E=p(x1,f*d/2,e),t=p(m,0,h*1.32);k.face(...(f>0?[A,B,E,D]:[B,A,D,E]) as [P,P,P,P],L.plain,cloth,.96+.05*(i%2));k.tri(D,E,t,L.plain,cloth,[0,0],[1,0],[.5,1])}for(const f of [-1,1]){const a=p(f<0?x0:x1,-d/2,e),b=p(f<0?x0:x1,d/2,e),t=p(m,0,h*1.32);k.tri(a,b,t,L.plain,cloth,[0,0],[1,0],[.5,1],.92)}k.beam(p(m,0,h*1.30),p(m,0,h*1.30+1.3),.07,L.plain,white);const ink=([[.40,.012,.018],[.03,.08,.26],[.50,.34,.05]] as const)[(i+abs(round(x)))%3];k.tri(p(m,0,h*1.30+1.3),p(m,0,h*1.30+.75),p(m+1.15,.1,h*1.30+1.0),L.plain,ink);k.tri(p(m,0,h*1.30+.75),p(m,0,h*1.30+1.3),p(m+1.15,.1,h*1.30+1.0),L.plain,ink)}for(const f of [-1,1])k.face(p(f*w/2,-d/2,-.6),p(f*w/2,d/2,-.6),p(f*w/2,d/2,h*.58),p(f*w/2,-d/2,h*.58),L.plain,cloth,.9)}
 tent(0,0,20,9,4.4,.08);tent(-19,3,10,8,3.8,-.12);tent(18,4,10,8,3.8,.16);for(let i=0;i<5;i++)tent(-22+i*10.5,13+1.5*(i%2),4.6,4.6,3.2,.3*(q()-.5));{const y=at(4,8);k.beam([4,y-.5,8],[4,y+16,8],.20,L.plain,white);round_(k,4,y+16.2,8,.22,.22,.22,L.plain,gold,10,7);const red:C=[.40,.012,.018],w=5.4,h=3.0;for(let i=0;i<8;i++){const a=i/8,b=(i+1)/8,z=(u:number)=>8+.42*sin(u*7.2)*u,p=(u:number,v:number):P=>[4+.12+u*w,y+15.7-v*h-.3*u*u,z(u)];const cross=(u0:number,u1:number,v0:number,v1:number,c:C)=>{k.face(p(u0,v1),p(u1,v1),p(u1,v0),p(u0,v0),L.plain,c)};if(i===2)cross(a,b,0,1,red);else{cross(a,b,0,.38,[.70,.69,.66]);cross(a,b,.38,.62,red);cross(a,b,.62,1,[.70,.69,.66])}}}
 for(let i=0;i<(low?10:30);i++){const x=-24+48*i/29,z=8.6,y=at(x,z)+3.4-1.0*sin(((i*3/29)%1)*PI),c=([[.40,.012,.018],[.70,.69,.66],[.03,.08,.26],[.55,.38,.05]] as C[])[i%4];k.tri([x-.32,y,z],[x+.32,y,z],[x,y-.62,z],L.plain,c);k.tri([x+.32,y,z],[x-.32,y,z],[x,y-.62,z],L.plain,c)}
}
// A line of laid hedge with a hurdle gate thrown open where the track goes through.
const hedgeline:Build=o=>{
 const {k,low,q,at}=o,t:C=[.105,.110,.030];for(const e of [-1,1]){for(let i=0;i<9;i++){const x=e*(9.6+i*3.05),z=.9*sin(i*.7+e),a=at(x-1.5,z),b=at(x+1.5,z),y=min(a,b);hedge(k,x,y-.45,z,3.2,2.0+.35*noise(i*1.3,e*3+5)+abs(a-b)*.5,1.25,[t[0]*(.8+.7*noise(i*.9,e)),t[1]*(.9+.2*q()),t[2]],true,.06*sin(i));if(!low)for(let j=0;j<4;j++){const u=x-1.3+2.6*q();k.tuft(u,y+1.75+.25*q(),z+.3*(q()-.5),.22+.18*q(),j%3?[.30,.085,.022]:[.12,.13,.03],i*7+j,1.1)}}
  const x=e*7.7,y=at(x,0);k.box(x,y+.75,0,.26,2.3,.26,L.boards,oak);k.box(x,y+1.95,0,.32,.10,.32,L.boards,oak);const g=(u:number,h:number):P=>[e*(7.55-.18*u),at(e*7.3,u)+h,.2+u];for(const h of [.28,.55,.82,1.09,1.36])k.beam(g(0,h),g(3.4,h),.10,L.boards,grey,.035);for(const u of [.05,1.7,3.35])k.beam(g(u,.18),g(u,1.48),.10,L.boards,grey,.05);k.beam(g(.1,.3),g(3.3,1.34),.08,L.boards,grey,.04)}
}
// The biggest oak of the park has a seat built right round it. The tree itself comes from the woods.
const seat:Build=({k,low,at})=>{const n=low?8:12,y=at(0,0)+.02;for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau,m=(a+b)/2,p=(r:number,h:number,w:number):P=>[r*sin(w),y+h,r*cos(w)];if(abs(m-0)<.3)continue;for(let j=0;j<4;j++){const r=1.62+j*.145;k.face(p(r,.50,a),p(r+.12,.50,a),p(r+.12,.50,b),p(r,.50,b),L.boards,white);k.face(p(r+.12,.45,a),p(r+.12,.45,b),p(r+.12,.50,b),p(r+.12,.50,a),L.boards,white,.8)}for(let j=0;j<4;j++){const h=.66+j*.15;k.beam(p(1.50-.05*j,h,a),p(1.50-.05*j,h,b),.10,L.boards,white,.03)}k.beam(p(2.14,-.1,a),p(2.14,.48,a),.08,L.boards,white);k.beam(p(1.62,-.1,a),p(1.36,1.24,a),.08,L.boards,white);k.beam(p(1.5,.45,a),p(2.18,.45,a),.07,L.boards,white)}}
// Timber cart of the forester with three great stems, standing where he left it.
const timberCart:Build=({k,low,q,at})=>{const n=low?10:16,y=at(0,0),red:C=[.42,.085,.03];for(const [x,r] of [[-2.3,.62],[2.3,.80]] as const)for(const e of [-1,1]){const g=at(x,e*1.05),m=max(14,round(r*20));for(let i=0;i<m;i++){const a=i/m*tau,b=(i+1)/m*tau,p=(s:number,w:number,d:number):P=>[x+s*cos(w),g+r+s*sin(w),e*(1.05+d)];for(const d of [.05,-.05])k.face(p(r-.10,a,d),p(r,a,d),p(r,b,d),p(r-.10,b,d),L.boards,red);k.face(p(r,a,.055),p(r,a,-.055),p(r,b,-.055),p(r,b,.055),L.plain,iron);k.face(p(r-.10,a,-.05),p(r-.10,a,.05),p(r-.10,b,.05),p(r-.10,b,-.05),L.boards,red,.6)}for(let i=0;i<10;i++){const a=i/10*tau;k.beam([x+.1*cos(a),g+r+.1*sin(a),e*1.05],[x+(r-.06)*cos(a),g+r+(r-.06)*sin(a),e*1.05],.065,L.boards,red)}k.box(x,g+r,e*1.05,.22,.22,.36,L.boards,dark)}for(const x of [-2.3,2.3]){k.box(x,y+1.05,0,.24,.26,2.0,L.boards,oak);for(const e of [-1,1])k.beam([x,y+1.1,e*.92],[x,y+2.35,e*1.06],.12,L.boards,oak)}k.beam([-2.6,y+.78,0],[4.9,y+.42,0],.18,L.boards,oak)
 for(const [h,z,r] of [[1.62,-.50,.46],[1.62,.48,.43],[2.38,0,.40]] as const)limb(k,[[-4.6,y+h,z],[-1.5,y+h+.03,z+.05],[1.6,y+h-.02,z-.03],[4.3,y+h+.04,z]],r,r*.82,n,[.155,.115,.080],.05);for(const x of [-1.2,1.4])for(let i=0;i<7;i++){const a=(i-.6)/7*PI*1.15,b=(i+.4)/7*PI*1.15,p=(w:number):P=>[x,y+1.72+1.13*sin(w)*.95,-1.02*cos(w)];k.beam(p(a),p(b),.045,L.plain,iron)}for(let i=0;i<9;i++){const x=6+2.6*q(),z=(q()-.5)*4;k.box(x,at(x,z)+.08,z,.6*q()+.3,.14,.16,L.boards,fresh,q()*3)}void straw}
// A bow-topped waggon of travelling folk, a kettle over the ashes and washing on the line.
const vardo:Build=({k,low,q,at})=>{const y=at(0,0),n=low?8:14,green:C=[.045,.145,.075],yellow:C=[.60,.40,.055],red:C=[.42,.035,.022];k.box(0,y+1.12,0,3.5,.14,1.5,L.boards,red);for(const e of [-1,1]){k.box(0,y+1.55,e*.80,3.5,.72,.08,L.siding,green);k.box(0,y+1.93,e*.86,3.7,.08,.12,L.boards,yellow);for(let i=0;i<7;i++)k.box(-1.6+i*.53,y+1.55,e*.85,.05,.7,.05,L.boards,yellow)}
 const p=(i:number,x:number):P=>{const a=(i/n)*(PI+.5)-.25;return [x,y+2.28+1.02*sin(a),-1.02*cos(a)]};for(let i=0;i<n;i++){k.face(p(i,-2.0),p(i,2.0),p(i+1,2.0),p(i+1,-2.0),L.plain,[.44,.43,.31],.94+.1*(i%2));for(const x of [-2.02,-.67,.67,2.02])k.beam(p(i,x),p(i+1,x),.07,L.boards,yellow);for(const x of [-1.72,1.72])k.tri([x,y+2.2,0],p(i,x),p(i+1,x),L.siding,green)}k.box(1.76,y+2.05,0,.06,1.55,.68,L.boards,red);k.box(1.80,y+2.4,0,.03,.55,.42,L.glass,[.9,.3,0]);k.box(-1.76,y+2.3,0,.06,.6,.62,L.glass,[.6,.3,0]);k.box(2.15,y+1.1,0,.75,.08,1.3,L.boards,yellow);for(const e of [-1,1])k.beam([2.4,y+1.0,e*.5],[4.6,y+.35,e*.45],.08,L.boards,yellow);k.box(.5,y+3.55,.45,.12,.75,.12,L.plain,iron)
 for(const [x,r] of [[-1.15,.72],[1.3,.52]] as const)for(const e of [-1,1]){const g=at(x,e*.95),m=20;for(let i=0;i<m;i++){const a=i/m*tau,b=(i+1)/m*tau,w=(s:number,t:number,d:number):P=>[x+s*cos(t),g+r+s*sin(t),e*(.98+d)];for(const d of [.045,-.045])k.face(w(r-.09,a,d),w(r,a,d),w(r,b,d),w(r-.09,b,d),L.boards,yellow);k.face(w(r,a,.05),w(r,a,-.05),w(r,b,-.05),w(r,b,.05),L.plain,iron)}for(let i=0;i<12;i++){const a=i/12*tau;k.beam([x,g+r,e*.98],[x+(r-.05)*cos(a),g+r+(r-.05)*sin(a),e*.98],.05,L.boards,i%2?red:yellow)}}
 const f=at(4.3,3.2);for(let i=0;i<3;i++){const a=i/3*tau;k.beam([4.3+.75*cos(a),f,3.2+.75*sin(a)],[4.3,f+1.65,3.2],.05,L.boards,grey)}round_(k,4.3,f+.62,3.2,.21,.19,.21,L.plain,[.03,.03,.03],10,7);k.beam([4.3,f+.8,3.2],[4.3,f+1.6,3.2],.015,L.plain,iron);for(let i=0;i<7;i++){const a=i*.9;k.beam([4.3,f+.10,3.2],[4.3+.42*cos(a),f+.03,3.2+.42*sin(a)],.09,L.boards,[.05,.04,.035])}k.beam([-2.1,y+2.5,1.0],[-6.4,at(-6.4,2.2)+2.2,2.2],.02,L.plain,white);k.beam([-6.4,at(-6.4,2.2)-.2,2.2],[-6.4,at(-6.4,2.2)+2.3,2.2],.09,L.boards,grey);for(let i=0;i<5;i++){const u=.14+.16*i,x=-2.1-4.3*u,z=1+1.2*u,h=y+2.5-.35*sin(u*PI)-.2*u,c=([[.62,.60,.55],[.45,.045,.04],[.12,.20,.38],[.62,.60,.55],[.55,.38,.08]] as C[])[i];k.face([x-.28,h-.72,z],[x+.28,h-.70,z+.06],[x+.28,h,z],[x-.28,h,z],L.plain,c)}void q}
// A row of round ricks under thatch, as they stood at every farm before the baler came.
const ricks:Build=({k,low,at})=>{const n=low?12:22;for(const [x,z,s] of [[-6.4,.4,1],[-1.4,-.7,1.16],[4.0,.3,.94],[8.6,-1.2,.8]] as const){const y=at(x,z);turned(k,x,z,([[1.75,.4],[2.1,1.7],[2.22,2.6]] as const).map(([a,b])=>[a*s,y+b*s] as [number,number]),n,L.thatch,straw,.3);const f=k.p.length/3;lathe(k,x,z,([[2.55,2.42],[2.46,2.66],[1.75,3.7],[.85,4.75],[.16,5.35],[.06,5.75]] as const).map(([a,b])=>[a*s,y+b*s] as [number,number]),n,L.thatch,[.36,.27,.145]);soft(k,f,.5);for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau,r=1.78*s,h=y+3.62*s;k.beam([x+r*sin(a),h,z+r*cos(a)],[x+r*sin(b),h+(i%2?.12:-.12)*s,z+r*cos(b)],.045,L.boards,dark)}k.box(x,y+.32,z,3.5*s,.14,3.5*s,L.boards,grey);for(const a of [-1,1])for(const b of [-1,1])turned(k,x+a*1.2*s,z+b*1.2*s,[[.20,at(x+a*1.2*s,z+b*1.2*s)-.3],[.12,y+.14],[.32,y+.18],[.28,y+.28],[.03,y+.29]],10,L.stucco,lime)}
 const l=at(1.6,2.1);for(const e of [-1,1])k.beam([1.4+e*.26,l,2.6],[1.4+e*.22,l+4.2,.7],.07,L.boards,fresh);for(let i=1;i<12;i++)k.beam([1.14,l+i*.35,2.6-i*.158],[1.66,l+i*.35,2.6-i*.158],.045,L.boards,fresh)}
// The cricket pavilion with its clock and the white sight screen: the last thing before home.
const pavilion:Build=({k,low,at})=>{const y=at(0,0)+.25,t:C=[.64,.63,.58],tile:C=[.33,.125,.06];k.box(0,y-.2,0,14.5,1.1,8.6,L.plain,brick);k.box(0,y+1.95,-1.1,13.2,3.2,5.6,L.siding,t);roof(k,{w:13.2,d:5.6,y:y+3.5,pitch:38,eave:.5,gable:.45,thick:.13,l:L.tile,t:tile,edge:white,turned:true,dz:-1.1,ends:{l:L.siding,t}});k.face([-7.2,y+2.75,4.25],[7.2,y+2.75,4.25],[7.2,y+3.75,1.5],[-7.2,y+3.75,1.5],L.tile,tile);k.box(0,y+2.72,4.15,14.4,.18,.14,L.boards,white);for(let i=0;i<=8;i++){const x=-7+14*i/8;k.box(x,y+1.55,4.05,.15,2.4,.15,L.boards,white);for(const e of [-1,1])if(abs(x+e*.5)<7.2)k.beam([x,y+2.2,4.05],[x+e*.5,y+2.68,4.05],.08,L.boards,white)}for(let i=0;i<8;i++)if(i!==3&&i!==4){const a=-7+14*i/8;for(const h of [.55,1.25])k.beam([a,y+h,4.05],[a+1.75,y+h,4.05],.06,L.boards,white);for(let j=1;j<(low?4:10);j++)k.box(a+1.75*j/(low?4:10),y+.9,4.05,.04,.7,.04,L.boards,white)}
 for(let i=0;i<6;i++){const x=-5.5+2.2*i;if(i===2||i===3){k.box(x+(i===2?.45:-.45)*0,y+1.55,1.74,1.1,2.4,.06,L.boards,[.07,.17,.12]);k.box(x,y+1.9,1.78,.7,1.2,.04,L.glass,[.4,.3,0])}else{k.box(x,y+1.85,1.74,1.5,1.4,.06,L.plain,white);k.box(x,y+1.85,1.78,1.32,1.22,.04,L.glass,[.4,.6,0]);k.box(x,y+1.85,1.81,.05,1.22,.04,L.plain,white)}}
 // The clock turret on the ridge.
 const r=y+3.5+2.8*Math.tan(38*PI/180);k.box(0,r+.75,-1.1,1.7,2.3,1.7,L.siding,t);k.box(0,r+1.95,-1.1,2.1,.14,2.1,L.boards,white);for(let i=0;i<4;i++){const a=i*PI/2+PI/4,b=a+PI/2,e=1.45;k.tri([e*sin(a),r+2.0,-1.1+e*cos(a)],[e*sin(b),r+2.0,-1.1+e*cos(b)],[0,r+3.5,-1.1],L.tile,tile,[0,0],[2,0],[1,1.8])}k.beam([0,r+3.4,-1.1],[0,r+4.6,-1.1],.06,L.plain,iron);k.box(.25,r+4.3,-1.1,.8,.28,.03,L.plain,gold);for(let i=0;i<20;i++){const a=i/20*tau,b=(i+1)/20*tau;k.tri([0,r+.95,-.22],[.62*cos(a),r+.95+.62*sin(a),-.22],[.62*cos(b),r+.95+.62*sin(b),-.22],L.plain,[.68,.67,.62])}for(let i=0;i<12;i++){const a=i/12*tau;k.box(.50*cos(a),r+.95+.50*sin(a),-.20,.05,.05,.02,L.plain,iron)}k.beam([0,r+.95,-.19],[.12,r+1.40,-.19],.035,L.plain,iron);k.beam([0,r+.95,-.19],[-.30,r+1.08,-.19],.045,L.plain,iron)
 const x=-15,g=at(x,2);k.box(x,g+2.3,2,5.2,3.9,.08,L.boards,[.68,.67,.63]);for(const a of [-2.2,0,2.2]){k.box(x+a,g+1.9,1.9,.12,4.6,.12,L.boards,white);k.beam([x+a,g+2.8,1.9],[x+a,g+.1,.5],.10,L.boards,white)}
}
// A boat drawn up under a roof of reed at the edge of the lake.
const boathouse:Build=({k,low,q,at})=>{const y=max(at(0,0),at(0,-4))+.35,w=5.2,d=8,t:C=[.18,.125,.075];for(const a of [-1,1])for(let i=0;i<4;i++)k.box(a*w/2,y+.3,-d/2+d*i/3,.30,5.2,.30,L.boards,t);for(const a of [-1,1])k.box(a*(w/2+.02),y+1.6,0,.10,2.2,d,L.siding,t);k.box(0,y+1.6,-d/2,w,2.2,.10,L.siding,t);const f=k.p.length/3;roof(k,{w,d,y:y+2.7,pitch:48,eave:.75,gable:.7,thick:.38,l:L.thatch,t:[.32,.25,.145],edge:[.24,.18,.10],ends:{l:L.siding,t}});void f;k.box(0,y+3.9,d/2+.06,1.1,1.1,.06,L.boards,white);k.box(0,y+3.9,d/2+.09,.9,.9,.05,L.glass,[.5,.3,0]);k.box(0,y+.22,d/2+3.2,2.0,.12,6.4,L.boards,grey);for(let i=0;i<4;i++)for(const a of [-1,1])k.box(a*.92,y-.5,d/2+.6+i*1.8,.16,2.6,.16,L.boards,grey);k.beam([-.9,y+1.15,d/2+.4],[-.9,y+1.15,d/2+6.1],.03,L.thatch,fresh)
 for(let i=0;i<(low?20:70);i++){const x=(q()<.5?-1:1)*(2.2+4.5*q()),z=d/2-1+6*q(),h=1.3+.9*q(),g=at(x,z)-.1;k.beam([x,g,z],[x+.3*(q()-.5),g+h,z+.3*(q()-.5)],.030,L.plain,q()<.6?[.17,.19,.055]:[.34,.26,.12]);if(i%3===0)k.box(x,g+h*.95,z,.06,.24,.06,L.plain,[.12,.06,.03])}
}
// Signs for walkers at the crossing of two rides.
const signpost:Build=({k,at})=>{const y=at(0,0);k.box(0,y+1.55,0,.17,3.7,.17,L.boards,white);round_(k,0,y+3.48,0,.13,.13,.13,L.boards,white,8,6);for(const [a,h] of [[.4,3.05],[2.7,2.75],[-1.2,2.45]] as const){const o=new Kit();board(o,[[.1,-.11],[1.15,-.11],[1.32,0],[1.15,.11],[.1,.11]],.045,L.boards,white);board(o,[[.22,-.035],[1.02,-.035],[1.02,.035],[.22,.035]],.055,L.plain,[.03,.03,.03]);for(let i=0;i<o.p.length;i+=3){k.p.push(o.p[i]*cos(a)+o.p[i+2]*sin(a),y+h+o.p[i+1],-o.p[i]*sin(a)+o.p[i+2]*cos(a));k.n.push(o.n[i]*cos(a)+o.n[i+2]*sin(a),o.n[i+1],-o.n[i]*sin(a)+o.n[i+2]*cos(a))}k.m.push(...o.m);k.c.push(...o.c)}k.box(1.5,at(1.5,.8)+.30,.8,.55,.9,.28,L.stucco,lime,.2);k.box(1.5,at(1.5,.8)+.76,.8,.50,.12,.24,L.stucco,lime,.2)}
// A round tower of stone where eight hundred doves used to live, tiles on its hat and a lantern on top.
const doveTower:Build=({k,low,q})=>{const n=low?12:24,s:C=[.42,.355,.24],t:C=[.31,.125,.06];turned(k,0,0,[[3.35,-1.5],[3.25,.3],[3.05,6.2]],n,L.rubble,s,.3);for(const y of [3.2,6.15])turned(k,0,0,[[3.12,y-.12],[3.36,y-.08],[3.36,y+.08],[3.1,y+.12]],n,L.stucco,lime,.7);const f=k.p.length/3;lathe(k,0,0,[[3.75,6.05],[3.7,6.25],[.82,9.15]],n,L.tile,t);soft(k,f,.5);turned(k,0,0,[[.62,9.0],[.62,10.0]],8,L.boards,white,.9);for(let i=0;i<8;i++){const a=(i+.5)/8*tau;k.box(.60*sin(a),9.6,.60*cos(a),.30,.5,.05,L.plain,[.02,.02,.022],a)}lathe(k,0,0,[[1.0,9.98],[.05,11.0]],8,L.tile,t);round_(k,0,11.15,0,.13,.16,.13,L.plain,gold,8,6);k.box(0,1.15,3.18,1.25,2.5,.3,L.boards,[.10,.15,.11]);k.box(0,2.5,3.2,1.7,.28,.4,L.stucco,lime);for(const [a,y] of [[-.7,4.5],[.7,4.5],[0,5.0],[2.2,4.6]] as const){k.box(3.12*sin(a),y,3.12*cos(a),.62,.85,.25,L.stucco,lime,a);k.box(3.2*sin(a),y,3.2*cos(a),.38,.6,.2,L.plain,[.02,.02,.022],a)}for(let i=0;i<(low?0:26);i++){const a=2.4+1.3*q(),y=.4+5.4*q()*q();k.tuft(3.15*sin(a),y,3.15*cos(a),.45+.3*q(),i%5?ivy:[.33,.06,.025],i*1.3,.9)}}
// A tower that was built as a ruin, for the view from the breakfast room. Ivy has taken one side of it.
const folly:Build=({k,low,q,at})=>{const s:C=[.36,.315,.235],h=13.5,w=5.4,n=low?6:11;for(const e of [-1,1])for(const f of [-1,1])turned(k,e*w/2,f*w/2,[[.95,-1.5],[.88,h+1.4-(e>0&&f>0?3.4:0)]],low?8:12,L.rubble,s,.3);for(let j=0;j<4;j++){const a=j*PI/2,x=w/2*sin(a),z=w/2*cos(a);if(j===0){for(const e of [-1,1])k.box(e*1.75,h/2-.6,w/2,1.9,h+1.2,.9,L.rubble,s);k.box(0,h-2.1,w/2,1.7,4.2,.9,L.rubble,s);k.box(0,5.6,w/2,1.7,1.4,.9,L.rubble,s)}else k.box(x,h/2-.6,z,w,h+1.2,.9,L.rubble,s,a)
  for(let i=0;i<3;i++){const u=(i-1)*1.35;if(j===1&&i>0)continue;k.box(x+u*cos(a),h+.42,z-u*sin(a),.72,.9,.7,L.stucco,s,a)}}
 for(const [y,b] of [[2.35,2.5],[8.0,2.0]] as const)for(let i=0;i<n;i++){const u=(i:number)=>{const v=i/n*2-1;return [.92*v,y+b*.45*(1-abs(v)**1.7)+(y<3?.0:.1)]},[x0,y0]=u(i),[x1,y1]=u(i+1);k.beam([x0,y0,w/2+.47],[x1,y1,w/2+.47],.24,L.stucco,lime)}
 k.box(0,1.1,w/2+.40,1.7,3.6,.06,L.plain,[.018,.018,.018]);k.box(0,8.0,w/2+.30,1.5,2.4,.06,L.plain,[.030,.032,.036]);k.box(0,8.0,w/2+.36,.12,2.4,.08,L.stucco,lime);k.box(0,10.2,w/2+.05,w,.22,1.05,L.stucco,lime);for(let i=0;i<(low?14:60);i++){const u=q(),y=.5+11*q()*(.35+.65*u);k.tuft(-w/2-.55*q()+(u<.5?0:1.1*q()),y,w/2+.5*q()-(u<.5?3*q():0),.50+.45*q(),q()<.22?[.36,.065,.025]:ivy,i*1.7,.9)}for(let i=0;i<(low?4:14);i++){const a=q()*tau,r=4.4+3*q(),x=r*cos(a),z=r*sin(a),b=.35+.5*q();k.box(x,at(x,z)+b*.2,z,b*1.4,b,b,L.rubble,s,q()*6,.8+.3*q())}}
// A tall column with a stag on it, set where two rides meet.
const column:Build=({k,low})=>{const n=low?12:22,s:C=[.58,.53,.42];for(const [w,y0,y1] of [[3.6,-1.5,.35],[2.9,.35,.75],[2.0,.75,2.7],[2.35,2.7,2.95]] as const)k.box(0,(y0+y1)/2,0,w,y1-y0,w,L.stucco,s);turned(k,0,0,[[.92,2.95],[.92,3.15],[.74,3.3],[.72,4.2],[.66,8.6],[.60,11.2],[.86,11.55]],n,L.stucco,s,.3);k.box(0,11.72,0,1.95,.34,1.95,L.stucco,s);k.box(0,12.0,0,1.5,.24,1.0,L.stucco,s);const o=new Kit(),d=.34,b:C=[.075,.105,.080];sweep(o,[[-1.0,1.30],[-.55,1.36],[.1,1.30],[.62,1.38],[.86,1.80],[.98,2.18],[1.34,2.10]],[[.14,.14],[.32,.24],[.29,.23],[.34,.24],[.19,.15],[.15,.12],[.05,.05]],low?8:12,L.plain,b,3);for(const [x,z] of [[-.75,.12],[-.62,-.12],[.52,.12],[.70,-.12]] as const)o.beam([x,1.25,z],[x+.05,0,z],.12,L.plain,b);for(const e of [-1,1]){o.beam([.95,2.25,e*.06],[.72,2.85,e*.30],.06,L.plain,b);o.beam([.72,2.85,e*.30],[1.0,3.35,e*.42],.05,L.plain,b);o.beam([.84,2.55,e*.2],[1.25,2.85,e*.30],.045,L.plain,b);o.beam([.76,2.95,e*.33],[.50,3.30,e*.45],.045,L.plain,b)}void d;for(let i=0;i<o.p.length;i+=3)o.p[i+1]+=12.1;k.p.push(...o.p);k.n.push(...o.n);k.m.push(...o.m);k.c.push(...o.c)}
// The village pound: a ring of dry stone round one old apple tree, its gate off the hinge.
const pound:Build=({k,low,q,at})=>{const n=low?16:30,s:C=[.215,.195,.148];for(let i=0;i<n;i++){const a=(i+.5)/n*tau;if(abs(a-tau)<.16||a<.16)continue;const x=5*sin(a),z=5*cos(a),y=at(x,z),h=1.35-.5*Number(i>n*.55&&i<n*.63);k.box(x,y+h/2-.25,z,10/n*PI*1.03,h+.5,.52,L.rubble,s,a,.9+.2*q());if(!low)for(let j=0;j<3;j++)k.box(x+(j-1)*.34*cos(a),y+h+.12,z-(j-1)*.34*sin(a),.25,.26+.08*q(),.46,L.stucco,s,a+.1*(q()-.5),.8+.5*q())}for(const e of [-1,1])k.box(e*.95,at(e*.95,4.9)+.75,4.9,.24,1.9,.24,L.boards,oak);const g=at(0,5.4);for(const h of [.3,.62,.94,1.26])k.beam([.9,g+h,5.0],[-.3,g+h-.16,6.6],.09,L.boards,grey,.035);k.beam([.7,g+.3,5.2],[-.2,g+1.1,6.5],.07,L.boards,grey,.035)}
// —— The Norfolk coast ——
const wet:C=[.105,.088,.066],weed:C=[.045,.055,.020],tar:C=[.028,.026,.025],flintC:C=[.235,.232,.222],pan:C=[.36,.135,.060],orange:C=[.66,.17,.02],sea:C=[.05,.17,.28]
// Timbers run out from the ride into the sea and hold the sand. Weed grows as high as the tide comes.
const groyne:Build=({k,low,q,at})=>{for(let x=-6.8,i=0;x>-47;x-=1.95,i++){const y=at(x,0),top=1.45-.022*(-x-6.8)+.22*q(),lean=(q()-.5)*.12;k.beam([x,y-.8,0],[x+lean,top,lean],.30,L.boards,wet);k.beam([x+.02,y-.5,.02],[x+lean*.3,min(top-.3,.42),.02],.325,L.thatch,weed);if(i%(low?2:1)===0)for(let j=0;j<4;j++){const h=.05+j*.33;if(h+.3>top||j>1&&q()<.22)continue;k.box(x-.97,h,.20,1.96,.27,.09,L.boards,j?wet:weed,0,.8+.4*q())}}
 for(let i=0;i<(low?4:14);i++){const x=-8-22*q(),z=.9+1.2*q(),b=.2+.3*q(),y=at(x,z);// Worn round and dark with weed: a square block shines through the shallows like a sheet of paper.
  turned(k,x,z,[[b*.80,y-.12],[b*.84,y+b*.10],[b*.60,y+b*.34],[b*.10,y+b*(.38+.14*q())]],7,L.rubble,[.075,.074,.055],.95)}}
// The ribs of a coasting ship that came ashore in a January gale. Only the sea knows her name.
const wreck:Build=({k,low,at})=>{const n=low?6:10,c:C=[.085,.068,.050];limb(k,[[-7.6,at(-7.6,0)+.1,0],[-4,at(-4,0)-.05,0],[0,at(0,0)-.1,0],[4,at(4,0)+.05,0],[6.6,at(6.6,0)+.9,0],[7.9,at(7.9,0)+3.1,0],[8.3,at(8.3,0)+4.3,.05]],.30,.18,n,c,.10)
 for(let i=0;i<12;i++){const x=-6.4+i*1.12,w=2.35*Math.sqrt(max(.06,1-((x+.4)/8)**2)),y=at(x,0);for(const e of [-1,1]){const h=([1.2,2.1,.7,2.9,3.2,1.6,3.4,2.6,.9,3.1,3.6,3.3][i])*(e>0?1:([.6,.9,1.3,.5,1,.7,.35,1.1,1.4,.8,.9,1][i]));const p=(u:number):P=>[x+.12*u,y-.15+h*u**1.5,e*w*sin(min(1,u*.62+.12)*PI/2)*(1+.10*u)];limb(k,[[x,y-.2,e*.1],p(.35),p(.7),p(1)],.155,.085,max(5,n>>1),c,.14)}}
 for(const [a,b,h,e] of [[3,7,1.35,1],[8,11,1.7,1],[6,10,1.1,-1]] as const)for(let j=0;j<2;j++){const x0=-6.4+a*1.12,x1=-6.4+b*1.12;k.beam([x0,at(x0,0)+h-.32*j,e*2.18],[x1,at(x1,0)+h+.12-.32*j,e*2.02],.09,L.boards,c,.28)}for(let i=0;i<3;i++)limb(k,[[-9-i*1.4,at(-9,2)+.02,2.2+i*.7],[-7.6-i*1.4,at(-8,2.6)+.10,2.7+i*.5]],.13,.10,5,c)}
// Three crab boats drawn up above the tide, double ended and broad, with their pots, floats and a winch.
const crabBoats:Build=({k,low,q,at})=>{
 const boat=(X:number,Z:number,turn:number,heel:number,c:C,top:C)=>{const o=new Kit(),n=low?8:14,m=low?4:6,l=5.6;const v=(i:number,j:number,f:number):P=>{const u=2*i/n-1,w=1.02*(1-abs(u)**2.6),t=j/m;return [u*l/2*(1+.05*t),.10+(.82+.34*u*u)*t**1.15+f*.03,w*sin(t*1.5)**.7*(1-f*.05)]};for(const s of [1,-1])for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(const f of [0,1]){const g=[v(i,j,f),v(i+1,j,f),v(i+1,j+1,f),v(i,j+1,f)].map(([a,b,d])=>[a,b,d*s] as P) as [P,P,P,P];if((s>0)===(f===0))o.face(g[0],g[1],g[2],g[3],f?L.boards:L.siding,f?fresh:j>m-2?top:c,f?.7:.85+.2*(j%2));else o.face(g[1],g[0],g[3],g[2],f?L.boards:L.siding,f?fresh:j>m-2?top:c,f?.7:.85+.2*(j%2))}
  for(const s of [1,-1])for(let i=0;i<n;i++){const a=v(i,m,0),b=v(i+1,m,0);o.beam([a[0],a[1],a[2]*s],[b[0],b[1],b[2]*s],.09,L.boards,oak)}for(const u of [-.45,.05,.5])o.box(u*l/2,.72,0,.30,.05,1.75*(1-abs(u)**2.6),L.boards,fresh);o.beam([-l/2+.1,.05,0],[l/2-.1,.05,0],.12,L.boards,dark);o.beam([.5,.4,0],[.62,3.6,.05],.10,L.boards,fresh);o.beam([-1.8,.95,.2],[1.9,1.12,.35],.07,L.boards,fresh);o.box(-1.5,.78,0,.8,.55,.6,L.boards,grey)
  const cs=cos(turn),sn=sin(turn),e=cos(heel),f=sin(heel),y=at(X,Z);for(let i=0;i<o.p.length;i+=3){const r=(x:number,h:number,z:number):P=>{const H=h*e-z*f,D=h*f+z*e;return [x*cs+D*sn,H,-x*sn+D*cs]},[a,b,c]=r(o.p[i],o.p[i+1],o.p[i+2]),[d,g,h]=r(o.n[i],o.n[i+1],o.n[i+2]);k.p.push(X+a,y+b,Z+c);k.n.push(d,g,h)}k.m.push(...o.m);k.c.push(...o.c)}
 boat(-3.4,.2,.5,.10,white,sea);boat(1.9,-1.0,.35,-.12,[.42,.045,.025],white);boat(6.6,.8,.7,.14,[.05,.21,.17],white)
 for(let i=0;i<(low?4:11);i++){const x=-1.2+(i%4)*.92+(i>7?.4:0),z=3.4+.1*sin(i*3),y=at(x,z)+.48*(i>>2)*.92;if(i>=8&&i%4>1)continue;k.box(x,y+.05,z,.78,.06,.52,L.boards,oak);for(const e of [-.34,0,.34])for(let j=0;j<4;j++){const a=j/4*PI,b=(j+1)/4*PI;k.beam([x+e,y+.08+.36*sin(a),z+.25*cos(a)],[x+e,y+.08+.36*sin(b),z+.25*cos(b)],.03,L.boards,oak)}k.box(x,y+.24,z,.66,.26,.36,L.wicker,[.05,.10,.10])}
 for(let i=0;i<(low?3:7);i++)round_(k,4.0+.42*(i%3)+.2*q(),at(4.2,3)+.18+.28*(i>2?1:0)*(i<6?1:0),3+.35*(i%2),.20,.22,.20,L.plain,i%3?orange:[.62,.46,.04],low?6:9,6);k.box(-6.8,at(-6.8,1)+.45,1,1.1,.9,.8,L.plain,[.16,.20,.18]);k.beam([-6.4,at(-6.8,1)+.55,1.0],[-4.4,at(-4.4,.6)+.5,.6],.035,L.plain,iron)}
// The beacon: an iron basket on a tarred pole, to be lit when the ships are seen.
const beacon:Build=({k,low,q,at})=>{const n=low?8:12,y=at(0,0);turned(k,0,0,[[.21,y-1],[.19,y+3],[.14,y+7.3]],n,L.boards,tar);for(const a of [.6,2.7,4.8])k.beam([1.5*sin(a),at(1.5*sin(a),1.5*cos(a))-.2,1.5*cos(a)],[0,y+2.3,0],.17,L.boards,tar);for(let i=0;i<9;i++)for(const e of [-1,1])k.box(e*.22,y+1.6+i*.55,.02,.22,.035,.035,L.plain,iron);for(const [r,h] of [[.24,7.3],[.52,7.85],[.62,8.5]] as const)for(let i=0;i<10;i++){const a=i/10*tau,b=(i+1)/10*tau;k.beam([r*sin(a),y+h,r*cos(a)],[r*sin(b),y+h,r*cos(b)],.055,L.plain,iron)}for(let i=0;i<10;i++){const a=i/10*tau,p=(r:number,h:number):P=>[r*sin(a),y+h,r*cos(a)];k.beam(p(.12,7.25),p(.52,7.85),.045,L.plain,iron);k.beam(p(.52,7.85),p(.66,8.85),.045,L.plain,iron)}for(let i=0;i<14;i++){const a=q()*tau,r=.4*q();k.beam([r*sin(a),y+7.6,r*cos(a)],[.45*sin(a+2),y+8.6+.6*q(),.45*cos(a+2)],.09,L.boards,oak)}for(let i=0;i<(low?10:26);i++){const a=i*2.4,r=.5+1.15*Math.sqrt(i/26),b=.42-.12*r/1.6;round_(k,r*sin(a),at(r*sin(a),r*cos(a))+.12+.35*(1.7-r)*.6,r*cos(a),b,b*.62,b*.8,L.rubble,[.22,.215,.20],7,5)}}
// A hide on stilts at the edge of the marsh, dark inside, with a ramp up from the back.
const hide:Build=({k,low,q,at})=>{const y=max(at(-2,1.2),at(2,1.2),at(0,-1))+1.35,t:C=[.155,.118,.080];for(const x of [-2.1,0,2.1])for(const z of [-1.2,1.2])k.box(x,(y+at(x,z)-.5)/2,z,.20,y-at(x,z)+.5,.20,L.boards,t);k.box(0,y+.06,0,4.7,.14,2.9,L.boards,t);k.box(0,y+.58,1.32,4.5,.92,.08,L.siding,t);k.box(0,y+1.95,1.32,4.5,.62,.08,L.siding,t);k.box(0,y+1.32,1.20,4.4,.62,.05,L.plain,[.010,.010,.011]);for(const x of [-2.2,-.75,.75,2.2])k.box(x,y+1.3,1.34,.12,.66,.10,L.boards,t,0,1.2);for(const e of [-1,1])k.box(e*2.22,y+1.2,0,.08,2.2,2.7,L.siding,t);k.box(0,y+1.2,-1.32,4.5,2.2,.08,L.siding,t);k.box(0,y+1.02,1.52,4.5,.06,.42,L.boards,grey);k.face([-2.75,y+2.25,1.95],[2.75,y+2.25,1.95],[2.75,y+2.85,-1.75],[-2.75,y+2.85,-1.75],L.thatch,[.26,.21,.13]);k.face([-2.75,y+2.12,-1.75],[2.75,y+2.12,-1.75],[2.75,y+2.12,1.95],[-2.75,y+2.12,1.95],L.boards,dark,.5);k.box(0,y+2.19,1.93,5.5,.16,.08,L.boards,t);for(let i=0;i<7;i++)k.box(-2.8-.62*i,y-.02-.19*i,-.7,.62,.07,1.1,L.boards,grey);k.beam([-2.6,y+1.0,-.2],[-6.8,y-.35,-.2],.08,L.boards,t);for(let i=0;i<4;i++)k.box(-2.9-1.2*i,y+.25-.37*i,-.2,.09,1.7,.09,L.boards,t)
 for(let i=0;i<(low?26:120);i++){const x=-5+10*q(),z=2+2.8*q(),h=1.2+1.0*q(),g=at(x,z)-.1,a=(q()-.5)*.5;k.beam([x,g,z],[x+a,g+h,z+.3*(q()-.5)],.026,L.plain,q()<.55?[.20,.20,.07]:[.36,.28,.14]);if(i%2===0)k.beam([x+a,g+h,z],[x+a*1.3,g+h+.26,z],.06,L.plain,[.20,.135,.08])}}
// The mark at the end of the bar: three legs and a red cage, for boats that come home in the dark.
const seaMark:Build=({k,low,at})=>{const y=at(0,0),t=6.4;for(let i=0;i<3;i++){const a=i/3*tau;k.beam([2.2*sin(a),y-1,2.2*cos(a)],[.35*sin(a),t,.35*cos(a)],.26,L.boards,wet);const b=a+tau/3;for(const h of [1.5,3.7]){const u=(h-y+1)/(t-y+1),r=2.2-1.85*u;k.beam([r*sin(a),h,r*cos(a)],[r*sin(b),h,r*cos(b)],.12,L.boards,wet)}}k.beam([0,t-.4,0],[0,t+2.9,0],.14,L.plain,white);const n=low?6:10;for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;for(const [r0,h0,r1,h1] of [[.75,t+.9,.75,t+2.3]] as const)k.face([r0*sin(a),h0,r0*cos(a)],[r0*sin(b),h0,r0*cos(b)],[r1*sin(b),h1,r1*cos(b)],[r1*sin(a),h1,r1*cos(a)],L.plain,[.52,.030,.018]);k.tri([.75*sin(a),t+2.3,.75*cos(a)],[.75*sin(b),t+2.3,.75*cos(b)],[0,t+2.75,0],L.plain,[.52,.030,.018])}k.box(0,t+.2,0,1.2,.12,1.2,L.boards,wet)}
// Chestnut paling on both sides of the way through the dunes. Sand has drifted against it.
const paling:Build=({k,low,q,at})=>{for(const e of [-1,1]){let old:P|undefined;for(let i=0;i<(low?34:92);i++){const z=-15+30*i/(low?33:91),x=e*(6.6+.5*sin(z*.3+e)+.012*z*z),y=at(x,z),h=1.0+.12*q(),a=(q()-.5)*.10;k.beam([x,y-.2,z],[x+a+.05*sin(z),y+h,z+a],.055,L.boards,[.30,.255,.19]);if(old&&i%3===0){for(const w of [.35,.82])k.beam([old[0],old[1]+w,old[2]],[x,y+w,z],.018,L.plain,iron);old=[x,y,z]}else if(!old)old=[x,y,z];if(i%(low?6:15)===0)k.box(x+e*.06,y+.55,z,.12,1.7,.12,L.boards,oak)}}}
// A church with a round tower of flint, older than the sea wall. Sailors steer by it.
const church:Build=({k,low,q})=>{const n=low?12:22;turned(k,0,0,[[3.2,-3],[3.05,.6],[2.75,14.2]],n,L.stone,flintC,.3);for(const y of [5.2,10.4,14.1])turned(k,0,0,[[2.85+.02*(14-y),y-.14],[3.10+.02*(14-y),y-.10],[3.10+.02*(14-y),y+.10],[2.8,y+.14]],n,L.stucco,lime,.7);turned(k,0,0,[[2.98,14.1],[2.98,14.9],[2.6,14.9],[2.6,14.2]],n,L.stone,flintC,.7);for(let i=0;i<8;i++){const a=(i+.5)/8*tau;k.box(2.8*sin(a),15.2,2.8*cos(a),1.1,.75,.42,L.stone,flintC,a);k.box(2.8*sin(a),15.62,2.8*cos(a),1.2,.12,.52,L.stucco,lime,a)}for(let i=0;i<4;i++){const a=i*PI/2+.0;k.box(2.86*sin(a),12.2,2.86*cos(a),1.25,2.3,.22,L.stucco,lime,a);k.box(2.93*sin(a),12.1,2.93*cos(a),.78,1.8,.2,L.plain,[.02,.02,.022],a);k.box(2.98*sin(a),6.9,2.98*cos(a),.32,1.3,.2,L.plain,[.02,.02,.022],a)}
 const nave=(x:number,w:number,d:number,h:number)=>{k.box(x,h/2-1.5,0,w,h+3,d,L.stone,flintC);roof(k,{w,d,y:h,pitch:51,eave:.35,gable:.15,thick:.16,l:L.tile,t:pan,edge:lime,turned:true,dx:x,ends:{l:L.stone,t:flintC}})};nave(10.6,16.5,8.2,5.6);nave(23.2,9,6.4,4.6);for(const e of [-1,1]){for(let i=0;i<4;i++){const x=4.8+3.9*i;k.box(x,3.2,e*4.12,1.7,3.0,.16,L.stucco,lime);k.box(x,3.1,e*4.2,1.25,2.5,.10,L.glass,[.35,.5,0]);k.box(x+1.95,2.2,e*4.4,.6,4.6,.75,L.stone,flintC)}k.box(23,2.7,e*3.22,1.3,2.4,.16,L.stucco,lime);k.box(23,2.65,e*3.3,.9,2.0,.1,L.glass,[.35,.5,0])}k.box(7.2,1.5,5.3,3,3.6,2.6,L.stone,flintC);roof(k,{w:3,d:2.6,y:3.3,pitch:50,eave:.3,gable:.2,thick:.14,l:L.tile,t:pan,edge:lime,dx:7.2,dz:5.3,ends:{l:L.stone,t:flintC}});k.box(7.2,1.2,6.62,1.3,2.4,.1,L.boards,[.09,.07,.05]);for(let i=0;i<(low?5:16);i++){const x=-2+26*q(),z=8+5*q();k.box(x,.15,z,.6,1.15,.16,L.stucco,[.34,.32,.27],(q()-.5)*.5,.8+.3*q())}}
// A terrace of coastguard cottages, whitewashed, with a watch room and a flagstaff at the end.
const coastguard:Build=({k,low})=>{const w=5.4,n=5,h=5.0,t:C=[.66,.65,.60],slate:C=[.095,.10,.11];k.box(0,h/2-1.6,0,w*n,h+3.2,6.4,L.stucco,t);k.box(0,.1,0,w*n+.1,.9,6.5,L.plain,tar);roof(k,{w:w*n,d:6.4,y:h,pitch:40,eave:.32,gable:.1,thick:.14,l:L.shingle,t:slate,edge:white,turned:true,ends:{l:L.stucco,t}});for(let i=0;i<=n;i++){const x=(i-n/2)*w;k.box(x+(i?i===n?-.5:0:.5),h+3.1,0,1.2,2.6,.75,L.plain,brick);for(const e of [-.3,.3])k.box(x+(i?i===n?-.5:0:.5)+e,h+4.6,0,.26,.45,.26,L.plain,[.36,.15,.07])}for(let i=0;i<n;i++){const x=(i-n/2+.5)*w;for(const [a,y,b,c] of [[-1.2,1.6,1.15,1.25],[-1.2,4.0,1.05,1.05],[1.25,4.0,1.05,1.05]] as const){k.box(x+a,y,3.24,b+.24,c+.24,.08,L.plain,[.07,.10,.12]);k.box(x+a,y,3.29,b,c,.05,L.glass,[.45,.5,0]);k.box(x+a,y,3.33,.06,c,.04,L.plain,white);k.box(x+a,y,3.33,b,.06,.04,L.plain,white)}k.box(x+1.25,1.15,3.25,1.05,2.25,.10,L.boards,sea);k.box(x+1.25,2.42,3.5,1.5,.10,.6,L.shingle,slate)}
 const X=w*n/2+2.6;k.box(X,2.2,0,5.0,10.4,5.2,L.stucco,t);k.box(X,6.35,0,5.3,1.7,5.5,L.plain,[.06,.08,.09]);for(let i=0;i<4;i++)for(let j=-1;j<2;j++){const a=i*PI/2;k.box(X+2.78*sin(a)+j*1.6*cos(a),6.35,2.78*cos(a)-j*1.6*sin(a),1.35,1.25,.05,L.glass,[.55,.5,0],a)}k.box(X,7.36,0,5.9,.22,6.1,L.plain,white);lathe(k,X,0,[[4.1,7.45],[.15,9.3]],4,L.shingle,slate,PI/4);turned(k,X+5.5,2,[[.16,-1],[.13,8],[.08,14.5]],low?6:9,L.plain,white);k.beam([X+3.2,10.6,2],[X+7.8,10.6,2],.12,L.plain,white);k.beam([X+3.3,10.6,2],[X+5.5,13.6,2],.03,L.plain,white);k.beam([X+7.7,10.6,2],[X+5.5,13.6,2],.03,L.plain,white);const c:C[]=[[.50,.03,.02],[.05,.12,.33],[.60,.45,.05],[.66,.65,.60]];for(let i=0;i<6;i++){const u=i/6,e=i%2?1:-1,x=X+5.5+e*(1.9-.55*(i>>1)*1.1),y=10.0-1.1*(i>>1);k.face([x-.45,y-.65,2.02],[x+.45,y-.62,2.1],[x+.45,y,2.1],[x-.45,y,2.02],L.plain,c[(i*3)%4],1+.1*u)}for(let i=0;i<(low?10:24);i++)k.box(-w*n/2+.6*i*(low?2.4:1),.5,7.5,.10,1.1,.05,L.boards,white);for(const y of [.35,.8])k.box(-w*n/2+7,y,7.46,14.6,.08,.05,L.boards,white)}
// Two gateposts and a gate thrown back where the track leaves the pinewood.
const pineGate:Build=({k,low,q,at})=>{for(const e of [-1,1]){const x=e*7.3,y=at(x,0);turned(k,x,0,[[.26,y-.6],[.23,y+2.1],[.05,y+2.22]],low?7:11,L.boards,[.24,.17,.11]);const g=(u:number,h:number):P=>[e*(7.1-.15*u),at(e*6.9,u)+h,.2+u];for(const h of [.3,.58,.86,1.14,1.42])k.beam(g(0,h),g(3.5,h),.11,L.boards,[.40,.36,.29],.04);for(const u of [.05,1.75,3.45])k.beam(g(u,.18),g(u,1.55),.11,L.boards,[.40,.36,.29],.05);k.beam(g(.1,.32),g(3.4,1.40),.09,L.boards,[.40,.36,.29],.04);for(let i=0;i<8;i++){const a=x+e*(1.1+1.9*i),b=at(a,.1*i);k.box(a,b+.6,-.12*i,.15,1.75,.15,L.boards,[.27,.225,.17],q());if(i)for(const h of [.45,.95])k.beam([a-e*1.9,at(a-e*1.9,0)+h,-.12*(i-1)],[a,b+h,-.12*i],.08,L.boards,[.34,.29,.22],.12)}}}
// Reed from the marsh, cut in winter and stood up to dry.
const reedStooks:Build=({k,low,q,at})=>{for(const [x,z,s] of [[-3.4,.4,1],[-1.2,-.8,1.12],[1.3,.2,1.05],[3.6,-.5,.92],[.2,2.2,.86],[5.6,1.0,1]] as const){const y=at(x,z),f=k.p.length/3;lathe(k,x,z,([[1.0,-.15],[.66,1.0],[.36,1.72],[.62,2.5],[.75,2.85]] as const).map(([a,b])=>[a*s,y+b*s] as [number,number]),low?9:15,L.thatch,[.42,.335,.18]);soft(k,f,.4);turned(k,x,z,[[.40*s,y+1.62*s],[.43*s,y+1.72*s],[.40*s,y+1.82*s]],low?9:15,L.thatch,[.24,.17,.08]);for(let i=0;i<(low?8:36);i++){const a=q()*tau,r=(.35+.4*q())*s;k.beam([x+r*sin(a),y+2.6*s,z+r*cos(a)],[x+r*1.35*sin(a),y+(3.0+.35*q())*s,z+r*1.35*cos(a)],.045,L.plain,[.20,.135,.085])}}}
void yew

// Where each stands: metres along the track, metres to the right of it (left is
// negative), turned from the ride, and how much room the woods leave it.
// A window with a pointed head in a wall that looks towards 'turn'.
function lancet(k:Kit,x:number,y:number,z:number,turn:number,a:number,h:number,bars:number,low:boolean,glass:C=[.020,.024,.030]){
 const o=new Kit(),n=low?3:7,head=(w:number,e:number)=>{const p:[number,number][]=[[-w/2,-h/2-e],[w/2,-h/2-e],[w/2,h/2-w*.5]];for(let i=1;i<=2*n;i++){const u=i/n-1,b=(1-abs(u))*PI/2.6;p.push([-Math.sign(u||1)*(u===0?0:w/2-(w*.9)*(1-cos(b))*1.02)*(abs(u)<1e-6?0:1),h/2-w*.5+w*.98*sin(b)*(u===0?1.02:1)])}return p}
 board(o,head(a+.44,.14),.16,L.stucco,lime);board(o,head(a,0),.26,L.plain,glass);for(let i=1;i<bars;i++)o.box(-a/2+a*i/bars,-.06,.14,.11,h*.92,.10,L.stucco,lime);if(bars>1)o.box(0,h*.16,.14,a*.96,.10,.10,L.stucco,lime);o.box(0,-h/2-.12,.14,a+.6,.16,.30,L.stucco,lime)
 const c=cos(turn),e=sin(turn);for(let i=0;i<o.p.length;i+=3){k.p.push(x+o.p[i]*c+o.p[i+2]*e,y+o.p[i+1],z-o.p[i]*e+o.p[i+2]*c);k.n.push(o.n[i]*c+o.n[i+2]*e,o.n[i+1],-o.n[i]*e+o.n[i+2]*c)}k.m.push(...o.m);k.c.push(...o.c)
}
// The parish church: a tower of pale stone with louvres, a clock and a gilded cock, a long nave under stone slates.
const parishBuild:Build=({k,low})=>{
 const s:C=[.45,.385,.265],lead:C=[.17,.175,.18],slate:C=[.225,.200,.155],w=6.6,h=19.5,z=13.2,ends={l:L.rubble,t:s}
 // Nave, aisles, chancel and porch.
 for(const [x,y0,y1,b,d,e] of [[0,-3,8.4,8.2,20,0],[-6,-3,4.3,4.2,18.6,0],[6,-3,4.3,4.2,18.6,0],[0,-3,6.0,6.8,10,-14.6]] as const)k.box(x,(y0+y1)/2,e,b,y1-y0,d,L.rubble,s)
 roof(k,{w:8.2,d:20,y:8.4,pitch:42,eave:.35,gable:.20,thick:.22,l:L.shingle,t:slate,edge:[.20,.17,.12],ends});roof(k,{w:6.8,d:10,y:6.0,pitch:46,eave:.35,gable:.20,thick:.22,l:L.shingle,t:slate,edge:[.20,.17,.12],dz:-14.6,ends});roof(k,{w:3.4,d:3.6,y:3.1,pitch:46,eave:.30,gable:.25,thick:.18,l:L.shingle,t:slate,edge:[.20,.17,.12],turned:true,dx:9.4,dz:3.4,ends});k.box(9.4,.6,3.4,3.6,5.0,3.4,L.rubble,s)
 lancet(k,11.22,1.5,3.4,PI/2,1.5,2.7,1,low,[.05,.032,.02])
 for(const a of [-1,1]){k.face(...(a>0?[[8.35,4.2,9.4],[8.35,4.2,-9.4],[4.0,6.2,-9.4],[4.0,6.2,9.4]]:[[-8.35,4.2,-9.4],[-8.35,4.2,9.4],[-4.0,6.2,9.4],[-4.0,6.2,-9.4]]) as [P,P,P,P],L.shingle,slate);for(const e of [-9.3,9.3])k.tri(...((a*e>0?[[a*4.0,4.2,e],[a*8.1,4.2,e],[a*4.0,6.1,e]]:[[a*8.1,4.2,e],[a*4.0,4.2,e],[a*4.0,6.1,e]]) as [P,P,P]),L.rubble,s,[0,0],[4,0],[0,2])
  for(let i=0;i<4;i++){const e=-7+i*4.6;if(!(a>0&&i>1&&i<3))lancet(k,a*8.12,2.1,e,a*PI/2,1.5,2.6,2,low);lancet(k,a*4.12,7.35,e,a*PI/2,1.1,1.35,1,low);k.box(a*8.45,1.0,e+2.3,.9,5.0,.62,L.stucco,s);k.box(a*8.30,3.7,e+2.3,.55,.9,.58,L.stucco,s,0,1.1)}
  for(const e of [-11.5,-16.4])lancet(k,a*3.42,3.4,e,a*PI/2,1.0,2.9,1,low);k.box(a*4.3,8.62,0,.3,.40,20.3,L.stucco,lime);for(let i=0;i<(low?0:14);i++)k.box(a*4.3,9.0,-9.6+i*1.48,.30,.45,.78,L.stucco,s)}
 lancet(k,0,3.7,-19.62,PI,3.0,4.6,3,low)
 // The tower stands at the west end, its corners stepped.
 k.box(0,h/2-2,z,w,h+4,w,L.rubble,s);k.box(0,.3,z,w+.7,1.2,w+.7,L.stucco,s,0,.95);for(const y of [5.6,11.0,h-.15])k.box(0,y,z,w+.42,.24,w+.42,L.stucco,lime);for(const a of [-1,1])for(const b of [-1,1]){for(const [e,t] of [[.72,5.4],[.48,10.7],[.26,16.4]] as const){k.box(a*(w/2-.42),t/2-1,z+b*(w/2+e/2),.95,t+2,e,L.stucco,s,0,1.04);k.box(a*(w/2+e/2),t/2-1,z+b*(w/2-.42),e,t+2,.95,L.stucco,s,0,1.04)}
  k.box(a*w/2,h+.95,z+b*w/2,.72,2.3,.72,L.stucco,s,0,1.05);turned(k,a*w/2,z+b*w/2,[[.44,h+2.05],[.34,h+2.2],[.03,h+3.7]],low?4:8,L.stucco,lime)}
 for(let j=0;j<4;j++){const a=j*PI/2,X=sin(a),Z=cos(a),p=(u:number,o:number)=>[X*(w/2+o)+Z*u,z+Z*(w/2+o)-X*u] as const;k.box(...((q)=>[q[0],h+.42,q[1]] as const)(p(0,-.12)),w,.80,.32,L.stucco,s,a);for(let i=-2;i<3;i++){const q=p(i*1.12,-.12);k.box(q[0],h+1.12,q[1],.64,.70,.34,L.stucco,s,a,1.04)}
  // Bells behind louvres, two windows a side.
  for(const u of [-1.12,1.12]){const q=p(u,.02);lancet(k,q[0],14.4,q[1],a,1.25,4.0,1,low,[.035,.030,.024]);if(!low)for(let i=0;i<8;i++){const e=p(u,.18);k.box(e[0],12.75+i*.40,e[1],1.1,.07,.16,L.boards,[.22,.18,.13],a)}}
  if(j!==2){const n=low?10:26,q=p(0,.13);for(const [r,o,t] of [[1.18,.0,gold],[1.06,.04,[.014,.018,.035]]] as const)for(let i=0;i<n;i++){const e=i/n*tau,f=(i+1)/n*tau,g=(b:number):P=>[q[0]+Z*r*cos(b)+X*o,9.3+r*sin(b),q[1]-X*r*cos(b)+Z*o];k.tri(g(0).map((_,m)=>[q[0]+X*o,9.3,q[1]+Z*o][m]) as P,g(e),g(f),L.plain,t)}
   for(const [b,l] of [[.9,.84],[2.5,.56]] as const)k.beam([q[0]+X*.09,9.3,q[1]+Z*.09],[q[0]+Z*l*cos(b)+X*.09,9.3+l*sin(b),q[1]-X*l*cos(b)+Z*.09],.09,L.plain,gold);if(!low)for(let i=0;i<12;i++){const e=i/12*tau;k.beam([q[0]+Z*.84*cos(e)+X*.08,9.3+.84*sin(e),q[1]-X*.84*cos(e)+Z*.08],[q[0]+Z*.99*cos(e)+X*.08,9.3+.99*sin(e),q[1]-X*.99*cos(e)+Z*.08],.06,L.plain,gold)}}}
 lancet(k,0,1.75,z+w/2+.06,0,2.0,3.6,1,low,[.075,.045,.026])
 // A short spike of lead with the cock on it.
 turned(k,0,z,[[2.6,h+.1],[2.3,h+.7],[.05,h+5.6]],low?6:8,L.stucco,lead,.9);k.beam([0,h+5.4,z],[0,h+7.6,z],.08,L.plain,iron);board_(k,z,h+7.35)
}
const board_=(k:Kit,z:number,y:number)=>{const o=new Kit();board(o,[[-.62,.10],[-.20,-.16],[.22,-.14],[.42,.12],[.66,.06],[.54,.30],[.34,.42],[.22,.18],[-.12,.14],[-.42,.52]],.05,L.plain,gold);for(let i=0;i<o.p.length;i+=3){k.p.push(o.p[i],y+o.p[i+1],z+o.p[i+2])}k.n.push(...o.n);k.m.push(...o.m);k.c.push(...o.c)}
export function parish(root:T.Object3D,r:Relief,x:number,v:number,low:boolean){
 let b=r.c.route[0],e=1e9;for(const p of r.c.route){const d=hypot(p[0]-x,p[1]-v);if(d<e){e=d;b=p}}
 const face=Math.atan2(b[0]-x,-(b[1]-v))+.55,cs=cos(face),sn=sin(face),k=new Kit();k.far=low;parishBuild({k,low,q:rand(5),at:()=>0,water:0,wide:0});const y0=min(...[[0,0],[0,14],[0,-16],[7,0],[-7,0]].map(([a,b])=>r.height(x+a*cs+b*sn,-(-v-a*sn+b*cs))))+.25
 for(let i=0;i<k.p.length;i+=3){const a=k.p[i],b=k.p[i+2],e=k.n[i],f=k.n[i+2];k.p[i]=x+a*cs+b*sn;k.p[i+1]+=y0;k.p[i+2]=-v-a*sn+b*cs;k.n[i]=e*cs+f*sn;k.n[i+2]=-e*sn+f*cs}
 const g=k.geometry(),o=new T.Mesh(g,houseMaterial(.25));o.name='Park · Parish church';o.castShadow=o.receiveShadow=true;g.computeBoundingSphere();o.userData.far=low?700:1100;root.add(o)
}
export type {Mark}
export const marks:Record<string,readonly Mark[]>={autumn:[
 {name:'Seat round the great oak',at:58,side:14.5,room:6,build:seat,tree:23,tall:2},
 {name:'Fallen oak',at:158,side:-12.5,turn:.22,room:9,build:fallenOak,tall:4},
 {name:'Park gate',at:272,side:0,room:0,build:parkGate,gate:7.0,tall:5},
 {name:'Temple',at:446,side:-118,room:26,build:temple,far:900,tall:12,look:true},
 {name:'Ice house',at:528,side:-19,turn:.5,room:9,build:iceHouse,tall:4},
 {name:'Waggon of travelling folk',at:646,side:-16,turn:.7,room:9,build:vardo,tall:3.5},
 {name:'Dove tower',at:792,side:-20,room:9,build:doveTower,far:600,tall:11},
 {name:'Boathouse',at:893,side:-36,turn:.35,room:10,build:boathouse,far:600,tall:7},
 {name:'Timber cart',at:958,side:-14,turn:.35,room:8,build:timberCart,tall:3},
 {name:'Signpost',at:1056,side:7.6,turn:.3,room:3,build:signpost,tall:3.5},
 {name:'Hedge with a gap',at:1165,side:0,room:0,build:hedgeline,gate:7.0,tall:2.5},
 {name:'Obelisk',at:1350,side:-120,room:16,build:obelisk,far:1100,tall:19,look:true},
 {name:'Tent village',at:1462,side:-96,room:34,build:tents,far:900,tall:16,look:true},
 {name:'Avenue gate',at:1668,side:0,room:0,build:parkGate,gate:7.0,tall:5},
 {name:'Priory',at:1722,side:62,room:22,build:priory,far:700,tall:13,look:true},
 {name:'Round ricks',at:2196,side:25,turn:-.35,room:14,build:ricks,tall:6},
 {name:'Pound',at:2312,side:-15,room:8,build:pound,tree:8,tall:2},
 {name:'Folly',at:2560,side:80,room:16,build:folly,far:900,tall:16,look:true},
 {name:'Column with a stag',at:2722,side:-38,room:9,build:column,far:800,tall:16},
 {name:'Cricket pavilion',at:3062,side:46,room:20,build:pavilion,far:600,tall:8,look:true},
 {name:'Cars and tents',at:560,side:-92,room:24,build:showground('autumn'),far:900,tall:6,look:true}
],shore:[
 {name:'Pinewood gate',at:148,side:0,room:0,build:pineGate,gate:7.0,tall:3},
 {name:'Coastguard cottages',at:262,side:78,room:22,build:coastguard,far:900,tall:12,look:true},
 {name:'Beacon',at:298,side:12.5,room:5,build:beacon,far:700,tall:9},
 {name:'Crab boats',at:412,side:17,turn:.25,room:9,build:crabBoats,tall:4},
 {name:'Groyne',at:522,side:0,room:0,build:groyne,gate:6,tall:2},
 {name:'Wreck',at:618,side:-15,turn:.9,room:9,build:wreck,tall:4},
 {name:'Mark on the bar',at:872,side:-34,room:4,build:seaMark,far:800,tall:9},
 {name:'Paling in the dunes',at:1228,side:0,room:0,build:paling,gate:6,tall:1.5},
 {name:'Round tower church',at:1385,side:-105,room:24,build:church,far:1000,tall:16,look:true},
 {name:'Reed stooks',at:1492,side:14,room:7,build:reedStooks,tall:3},
 {name:'Bird hide',at:1758,side:15,turn:-.2,room:7,build:hide,tall:4},
 {name:'Cars and tents',at:1010,side:92,room:24,build:showground('shore'),far:900,tall:6,look:true}
]}
type Spot={x:number,v:number,r:number}
// Along the route: where, and which way it runs there.
export function along(route:readonly (readonly number[])[],s:number){let i=1;for(;i<route.length-1;i++){const w=hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]);if(s<=w)break;s-=w}const a=route[i-1],b=route[i],w=hypot(b[0]-a[0],b[1]-a[1])||1,e=route[min(route.length-1,i+6)],f=route[max(0,i-7)],g=hypot(e[0]-f[0],e[1]-f[1])||1;return {x:a[0]+(b[0]-a[0])*min(1,s/w),v:a[1]+(b[1]-a[1])*min(1,s/w),d:[(e[0]-f[0])/g,(e[1]-f[1])/g] as const}}
// The six landscapes whose courses are still being built: the places say in which part of the ride they
// stand, and the course says where that is today.
export const places:Record<string,readonly Place[]>={bluegrass:kentucky,alps:flathead,heather:highlands,lavender:castelli,blossom:cherry,jungle:deodoro}
// The show itself, on what ground the places leave (showground.ts). It is no destination: it is what lies behind.
const shows:Record<string,Place>=Object.fromEntries(([['bluegrass',.30],['alps',.27],['heather',.27],['lavender',.28],['blossom',.29],['jungle',.30]] as const).map(([land,part])=>[land,{name:'Cars and tents',part,rough:true,off:[62,120],room:24,build:showground(land),tall:6,far:900} as Place]))
export type Stood={mark:Mark|Place,x:number,v:number,face:number,s:number}
// Metres along the ride at every point of the route, and where its fences stand.
function measured(r:Relief){
 const R=r.c.route,m=[0];for(let i=1;i<R.length;i++)m.push(m[i-1]+hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]))
 const jumps=r.c.g.filter(g=>g.k).map(g=>{let k=0,best=1e9;for(let i=0;i<R.length;i++){const e=(R[i][0]-g.p[0])**2+(R[i][1]-g.p[1])**2;if(e<best){best=e;k=i}}return m[k]})
 return {total:m[m.length-1],m,jumps,free:(s:number)=>jumps.reduce((n,j)=>min(n,abs(j-s)),1e9)}
}
const levelAt=(r:Relief,x:number,v:number)=>r.level[min(r.h.length-1,max(0,round((-v-r.z0)/2.5)*r.nx+round((x-r.x0)/2.5)))]
// Looks for the ground that suits a place: dry, level, sixty metres of riding away from every fence, clear of
// everything that stands already, and where a rider sees it coming ahead of him, not when he is abreast of it.
export function standOf(r:Relief,p:Place,keep:readonly Spot[],w=measured(r)):Stood|undefined{
 const {c}=r,room=p.room*(p.size??1),q=rand(round(p.part*997)+p.name.length*131+7),want=p.part*w.total,turn=p.turn??0,face=(x:number,v:number,e:{x:number,v:number})=>Math.atan2(e.x-x,-(e.v-v))
 if(p.ford){
  const {f,r:river,l}=riverOf(c)!,[which,along_]=p.ford,sg=which?1:-1,cross=sg*f.half;void l
  for(let i=0;i<14;i++){
   const s=cross+along_+Math.sign(along_)*3*i,mid=river.centre(s),wide=river.wide(s);let t=mid,turned_=0;if(p.bank!==undefined){const far=which?-1:1;t=mid+far*(wide+p.bank)}
   const [x,v]=f.at(s,t);if(r.near(x,v)<room+7||keep.some(k=>hypot(k.x-x,k.v-v)<k.r+room*.4))continue
   // The rider comes down to the ford and has it ahead of him.
   let k=0,best=1e9;const [a,b]=f.at(cross,0);c.route.forEach((o,i)=>{const e=(o[0]-a)**2+(o[1]-b)**2;if(e<best){best=e;k=i}});const eye=along(c.route,max(0,w.m[k]-78))
   if(p.across){const e=-Math.sign(along_)||1;turned_=Math.atan2(e*f.e[0],-e*f.e[1])}
   else if(p.bank===undefined)turned_=face(x,v,eye)
   else{const [m,n]=f.at(s,mid);turned_=Math.atan2(m-x,-(n-v))+(p.flow?-PI/2:0)}
   return {mark:p,x,v,face:turned_+turn,s:w.m[k]}
  }return
 }
 if(p.gate){
  let best=-1e9,at=-1;for(let s=max(60,want-150);s<min(w.total-40,want+150);s+=3){const o=along(c.route,s),a=along(c.route,s-22),b=along(c.route,s+22),bend=1-(a.d[0]*b.d[0]+a.d[1]*b.d[1]),y=r.height(o.x,o.v);let rough=0,wet=0;for(const e of [-1,1])for(const m of [7.5,14,24]){const x=o.x+o.d[1]*e*m,v=o.v-o.d[0]*e*m,h=r.height(x,v);rough=max(rough,abs(h-y)/(m*.12+1));if(h<levelAt(r,x,v)+.4)wet=1;if(m>7.5&&r.near(x,v)<m-2.5)wet+=.3}
   const g=-max(0,66-w.free(s))*.16-bend*22-rough*1.3-wet*9-abs(s-want)*.006;if(g>best){best=g;at=s}}
  if(at<0)return;const o=along(c.route,at);return {mark:p,x:o.x,v:o.v,face:Math.atan2(-o.d[0],o.d[1]),s:at}
 }
 const [o0,o1]=p.off??[12,30],eyes=p.great?[280,220,160,110,70]:[125,95,68];let best=-1e9,found:Stood|undefined
 for(let i=0;i<(p.great?2600:1700);i++){
  const reach=p.great?190:85,s=max(60,min(w.total-30,want+(q()*2-1)*reach)),side=q()<.5?-1:1,off=o0+(o1-o0)*q()**1.4,o=along(c.route,s),x=o.x+o.d[1]*side*off,v=o.v-o.d[0]*side*off,free=w.free(s)
  const d=r.near(x,v);if(d<max(o0*.86,room*.82+6.6)||free<44&&d<44||keep.some(k=>hypot(k.x-x,k.v-v)<k.r+room*.72))continue
  const y=r.height(x,v);let lo=y,hi=y,wet=false;for(const m of [.45,.85])for(let j=0;j<8;j++){const a=j*PI/4,X=x+cos(a)*room*m,V=v+sin(a)*room*m,h=r.height(X,V);lo=min(lo,h);hi=max(hi,h);if(h<levelAt(r,X,V)+.45)wet=true}if(wet||hi-lo>(p.great||p.rough?6.5:3.4))continue
  // What the rider sees of it on the way: ahead, a little to one side, no hill between.
  let seen=0;for(const back of eyes){const e=along(c.route,max(0,s-back)),eye=r.height(e.x,e.v)+2.6,dx=x-e.x,dv=v-e.v,l=hypot(dx,dv),a=abs(Math.atan2(dx*e.d[1]-dv*e.d[0],dx*e.d[0]+dv*e.d[1]));let hid=0;for(let j=1;j<9;j++)hid=max(hid,r.height(e.x+dx*j/9,e.v+dv*j/9)-(eye+(y+1-eye)*j/9));seen+=(a>.66?0:1-max(0,a-.34)*1.6-max(0,.09-a)*5)*max(0,1-hid*.35);void l}
  const e=along(c.route,max(0,s-(p.great?170:85))),g=seen*(p.great?2.2:3)/eyes.length*3-(hi-lo)*(p.great?.55:.95)-max(0,62-free)*.09-abs(s-want)/reach*.8+(p.great?min(9,y-r.height(e.x,e.v))*.30-hypot(x-e.x,v-e.v)*.004:-off*.03)
  if(g>best){best=g;found={mark:p,x,v,face:face(x,v,e)+turn*(side>0?-1:1),s}}
 }
 return found
}
// Paths that lead from the ride to a door. The ground is told that people walk there (wild.ts).
// Who stands where today, for the tests and for whoever takes a picture.
export const stood=new WeakMap<Relief,readonly Stood[]>()
export const footpaths=new WeakMap<Relief,{x:number,v:number}[][]>()
export function park(root:T.Object3D,r:Relief,keep:Spot[],solid:{x:number,z:number,w:number,h:number}[],trees:{kind:'olive'|'pine'|'cypress'|'palm'|'scrub',x:number,v:number,h:number,name?:string}[],low:boolean){
 const {c}=r;let skin:T.Material|undefined;const placed:Stood[]=[]
 // `y0` is the height of the ground at the place. The mesh stands on it, so that rain and splash find the foot of its walls.
 // From afar a plainer build of the same place is drawn, the one that Performance always has.
 const raise=(m:Mark|Place,x:number,v:number,face:number,q:()=>number,again?:()=>number)=>{
  const z_=(m as Place).size??1,cs=cos(face),sn=sin(face),y0=r.height(x,v),rv=riverOf(c)!,[s]=rv.f.local(x,v),world=(a:number,b:number)=>[x+(a*cs+b*sn)*z_,v+(a*sn-b*cs)*z_] as const
  const made=(low:boolean,q:()=>number)=>{
  const k=new Kit();k.far=low;m.build({k,low,q,at:(a,b)=>(r.height(...world(a,b))-y0)/z_,water:rv.l.strand?0:(rv.r.level(s)-y0)/z_,wide:rv.l.strand?0:rv.r.wide(s)/z_})
  for(let i=0;i<k.p.length;i+=3){const a=k.p[i]*z_,b=k.p[i+2]*z_,e=k.n[i],f=k.n[i+2];k.p[i]=x+a*cs+b*sn;k.p[i+1]*=z_;k.p[i+2]=-v-a*sn+b*cs;k.n[i]=e*cs+f*sn;k.n[i+2]=-e*sn+f*cs}
  const g=k.geometry(),mesh=new T.Mesh(g,skin??=houseMaterial(.25));mesh.position.y=y0;mesh.name='Park · '+m.name;mesh.castShadow=mesh.receiveShadow=true;g.computeBoundingSphere();mesh.userData.far=m.far??420;root.add(mesh);return mesh}
  const fine=made(low,q);if(low)fine.userData.far*=.6;else if(again){const far=made(true,again),near=125+2*m.tall*z_;far.name+=' · afar';far.castShadow=false;far.userData.instead=fine;fine.userData.far=Math.min(near,far.userData.far)}
  if(m.room){keep.push({x,v,r:m.room*z_});solid.push({x,z:-v,w:m.room*z_*.8,h:m.tall*z_*.6})}
  return {world,y0,z_}
 }
 const flank=(o:{x:number,v:number,d:readonly [number,number]})=>{for(const e of [-1,1])for(let a=8;a<40;a+=5)keep.push({x:o.x+o.d[1]*e*a,v:o.v-o.d[0]*e*a,r:4.5})}
 // Between the ride and a place the woods stay open, so that it can be seen for longer than a moment.
 const open=(x:number,v:number,from:{x:number,v:number},great:boolean)=>{for(let i=1;i<(great?9:7);i++)keep.push({x:x+(from.x-x)*i/10,v:v+(from.v-v)*i/10,r:great?9+i*.6:7})}
 for(const m of marks[c.land!]??[]){
  const o=along(c.route,m.at),q=rand(round(m.at)*7+13);let x=o.x+o.d[1]*m.side,v=o.v-o.d[0]*m.side
  // A destination looks for the best rise near its place: high, dry, away from every other thing.
  if(m.look){
   // It has to be seen: ahead and to one side of a rider a hundred metres before, on a rise, with no hill between.
   const e0=along(c.route,max(0,m.at-100)),eye=r.height(e0.x,e0.v)+2.6,head=Math.atan2(e0.d[0],e0.d[1]);let best=-1e9,bx=x,bv=v
   for(let i=0;i<900;i++){
    const side=Math.sign(m.side)*(i<600?1:-1),a=head+side*(.14+.34*q()),l=max(95,abs(m.side)+30)*(.85+.75*q()),u=e0.x+l*sin(a),w=e0.v+l*cos(a);if(r.near(u,w)<m.room+11||inWater(c,u,w)||keep.some(k=>hypot(k.x-u,k.v-w)<k.r+m.room*.6))continue
    const ys=[0,1,2,3].map(j=>r.height(u+cos(j*PI/2)*m.room*.45,w+sin(j*PI/2)*m.room*.45)),fall=max(...ys)-min(...ys),y=r.height(u,w);let hid=0;for(let j=1;j<10;j++)hid=max(hid,r.height(e0.x+(u-e0.x)*j/10,e0.v+(w-e0.v)*j/10)-(eye+(y+1.2-eye)*j/10))
    const g=y*.7-fall*1.4-hid*6-l*.02-Number(i>=600)*4;if(g>best){best=g;bx=u;bv=w}
   }x=bx;v=bv}
  // It faces the rider who is still seventy metres away, or stands across the ride.
  const from=along(c.route,max(0,m.at-(m.look?100:70))),face=m.gate?Math.atan2(-o.d[0],o.d[1]):Math.atan2(from.x-x,-(from.v-v))+(m.turn??0);raise(m,x,v,face,q);placed.push({mark:m,x,v,face,s:m.at})
  if(m.gate)flank(o);if(m.tree)trees.push({kind:'olive',x,v,h:m.tree});if(!m.gate)open(x,v,from,!!m.look)
 }
 for(const t of wingTrees(r)){trees.push({kind:t.name.startsWith('cypress')?'cypress':t.name.startsWith('palm')?'palm':'olive',x:t.x,v:t.v,h:t.h,name:t.name});keep.push({x:t.x,v:t.v,r:2.4})}
 const list=places[c.land!];if(!list)return placed
 // The great ones choose first, then what belongs to the water, then the rest in the order of the ride.
 const w=measured(r),paths:{x:number,v:number}[][]=[],rank=(p:Place)=>p.rough?4:p.great?0:p.ford?1:p.gate?2:3
 for(const p of [...list,shows[c.land!]].sort((a,b)=>rank(a)-rank(b)||a.part-b.part)){
  const at=standOf(r,p,keep,w);if(!at)continue
  const {x,v,face,s}=at,seed=round(p.part*7919)+p.name.length*37+3,{world,y0,z_}=raise(p,x,v,face,rand(seed),rand(seed));placed.push(at)
  if(p.gate){flank(along(c.route,s));continue}
  for(const [name,a,b,h] of (typeof p.trees==='function'?p.trees(riverOf(c)!.r.wide(riverOf(c)!.f.local(x,v)[0])/z_):p.trees)??[]){const [X,V]=world(a,b);if(r.near(X,V)>8.5&&r.height(X,V)>levelAt(r,X,V)+.4){trees.push({kind:name.startsWith('cypress')?'cypress':'olive',x:X,v:V,h,name});keep.push({x:X,v:V,r:2})}}
  if(p.ford)for(const back of [35,75,115])open(x,v,along(c.route,max(0,s-back)),false);else for(const back of p.great?[70,120,170,225]:[70,105])open(x,v,along(c.route,max(0,s-back)),!!p.great)
  if(p.path){
   // It leaves the ride a little before the place and comes to the door in one easy curve.
   const [X,V]=world(...p.path),[dx,dv]=world(p.path[0],p.path[1]+1);let k=0,best=1e9;c.route.forEach((o,i)=>{const e=abs(hypot(o[0]-X,o[1]-V));const m=w.m[i],g=e+(m>s?8:0)+max(0,20-w.free(m))*2;if(g<best){best=g;k=i}});const a=c.route[k],l=hypot(a[0]-X,a[1]-V),o=along(c.route,w.m[k]),n=max(4,round(l/1.2)),line:{x:number,v:number}[]=[]
   for(let i=0;i<=n;i++){const u=i/n,z=1-u,c1=[X+(dx-X)*l*.38,V+(dv-V)*l*.38],c2=[a[0]-o.d[0]*l*.28+(X-a[0])*.30,a[1]-o.d[1]*l*.28+(V-a[1])*.30],f=(j:0|1)=>z**3*[X,V][j]+3*z*z*u*c1[j]+3*z*u*u*c2[j]+u**3*a[j],y=.7*(noise(i*.21+p.part*50,3)-.5);line.push({x:f(0)+y,v:f(1)-y})}
   if(l<130){paths.push(line);for(let i=2;i<line.length;i+=3)keep.push({x:line[i].x,v:line[i].v,r:2.2})}
  }
  if(p.smoke&&!low){const [X,V]=world(p.smoke[0],p.smoke[2]);smoke(root,X,y0+p.smoke[1]*z_,-V,p.name)}
 }
 footpaths.set(r,paths);stood.set(r,placed);return placed
}
// Smoke over a chimney: a dozen soft clouds that rise, open out and lean with the wind.
function smoke(root:T.Object3D,x:number,y:number,z:number,name:string){
 const n=18,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('own',new T.InstancedBufferAttribute(new Float32Array(Array.from({length:n},(_,i)=>i/n)),1));g.instanceCount=n;g.boundingSphere=new T.Sphere(new T.Vector3(x,y+6,z),14)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{clock:flutter,breath,from:{value:new T.Vector3(x,y,z)}},vertexShader:`attribute float own;uniform float clock;uniform vec4 breath;uniform vec3 from;varying vec2 p_;varying vec2 a_;
  void main(){float u=fract(own+clock*.058),s=fract(own*7.31)*6.28;vec3 c=from+vec3(0.,u*7.2+.3*u*(1.-u),0.);float lean=u*u*4.6+.9*u;c.xz+=breath.xy*lean+.40*u*vec2(sin(s+clock*.5+u*5.),cos(s*1.7+clock*.4+u*4.));
   vec4 v=viewMatrix*vec4(c,1.);float r=.20+1.55*pow(u,.82),t=s+clock*.12*(own>.5?1.:-1.);v.xy+=r*mat2(cos(t),-sin(t),sin(t),cos(t))*position.xy;gl_Position=projectionMatrix*v;p_=position.xy;a_=vec2(u,s);}`,
  fragmentShader:`varying vec2 p_;varying vec2 a_;float h_(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1.,0.)),f.x),mix(h_(i+vec2(0.,1.)),h_(i+1.),f.x),f.y);}
  void main(){float r=length(p_),k=n_(p_*1.7+a_.y)*.62+n_(p_*3.9+a_.y*3.)*.38,a=smoothstep(1.,.10,r+.75*(k-.45))*smoothstep(0.,.07,a_.x)*(1.-smoothstep(.35,1.,a_.x))*.34;if(a<.004)discard;gl_FragColor=vec4(vec3(.50,.53,.57)*(.80+.35*k),a);
  #include <colorspace_fragment>
  }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Smoke · '+name;o.renderOrder=7;o.userData.far=420;root.add(o)
}
// Every fence stands in a clearing. No trunk within twelve metres of the line a horse takes over the last
// sixty, and room for the wings, so that no leaf hangs over what they are there to show. The woods add
// two metres for a row of trees and four for a wood (wild.ts).
export function clearings(r:Relief):Spot[]{
 const {c}=r,out:Spot[]=[],R=c.route
 for(const g of c.g){
  if(!g.k)continue
  let k=0,best=1e9;for(let i=0;i<R.length;i++){const e=hypot(R[i][0]-g.p[0],R[i][1]-g.p[1]);if(e<best){best=e;k=i}}
  let run=0,from=R[k];for(let i=k;i>=0&&run<66;i--){if(i<k)run+=hypot(R[i][0]-R[i+1][0],R[i][1]-R[i+1][1]);from=R[i];if(out.length&&i<k&&hypot(out.at(-1)!.x-R[i][0],out.at(-1)!.v-R[i][1])<3.4)continue;out.push({x:R[i][0],v:R[i][1],r:run<16?18-run*.2:max(10.6,14.8-(run-16)*.13)})}
  for(const e of [5,11])out.push({x:g.p[0]+g.d[0]*e,v:g.p[1]+g.d[1]*e,r:16-e*.3})
  // On a bend the wood stands back from the straight line as well, so that the fence is seen a hundred metres before it.
  let far=0,j=k;while(j>0&&far<108){far+=hypot(R[j][0]-R[j-1][0],R[j][1]-R[j-1][1]);j--}const hx=g.p[0]-R[j][0],hv=g.p[1]-R[j][1],hl=hypot(hx,hv)||1;for(let e=12;e<hl-20;e+=9)out.push({x:R[j][0]+hx/hl*e,v:R[j][1]+hv/hl*e,r:8.5})
  // And a gap in the trees beyond it, as the rider looks: wings against the sky, not against a crown as tall as they are.
  const fx=g.p[0]-from[0],fv=g.p[1]-from[1],fl=hypot(fx,fv)||1;for(const e of [24,38,54,72])out.push({x:g.p[0]+fx/fl*e,v:g.p[1]+fv/fl*e,r:10+e*.07})
 }
 return out
}
