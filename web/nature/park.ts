// Things to ride towards. Between two fences lies a quarter of a minute at a
// gallop, so every stretch has one thing of its own to look at: a gate to ride
// through, a fallen oak beside the line, a temple on the hill. Each stands once.
import * as T from 'three'
import {rand} from '../mesh'
import {inWater} from '../../content/country'
import {Kit,L,houseMaterial,lathe,roof,type C,type P} from '../wild-houses'
import {noise,type Relief} from '../wild-relief'
import {board,hedge,round_,soft,sweep} from './wings'

const {sin,cos,PI,abs,hypot,max,min,round}=Math,tau=2*PI
const lime:C=[.52,.445,.315],pale:C=[.60,.55,.44],oak:C=[.30,.205,.115],fresh:C=[.43,.30,.155],grey:C=[.27,.235,.19],white:C=[.66,.65,.60],iron:C=[.035,.036,.038],brick:C=[.33,.125,.070],dark:C=[.10,.070,.045],straw:C=[.47,.335,.120],gold:C=[.56,.40,.11],yew:C=[.030,.062,.018],ivy:C=[.045,.085,.022]
// Height of the ground at a place of the thing itself, against the point it stands on.
type Lay={k:Kit,low:boolean,q:()=>number,at:(x:number,z:number)=>number}
type Build=(o:Lay)=>void
const turned=(k:Kit,x:number,z:number,rows:readonly (readonly [number,number])[],n:number,l:number,t:C,edge=.62)=>{const from=k.p.length/3;lathe(k,x,z,rows,n,l,t);soft(k,from,edge)}
// A limb in space, thick at one end. It ends in a point or a broken stump.
function limb(k:Kit,p:readonly P[],r0:number,r1:number,n:number,t:C,rough=.12){
 const from=k.p.length/3,ring:P[][]=[];let s:P=[1,0,0]
 for(let i=0;i<p.length;i++){
  const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=hypot(...d)||1,x=d.map(v=>v/w),e=s[0]*x[0]+s[1]*x[1]+s[2]*x[2];if(!i&&abs(x[0])>.8)s=[0,0,1]
  const o=i||abs(x[0])<=.8?[s[0]-e*x[0],s[1]-e*x[1],s[2]-e*x[2]]:[-x[2]*x[0],-x[2]*x[1],1-x[2]*x[2]],m=hypot(...o)||1;s=o.map(v=>v/m) as P;const u=[x[1]*s[2]-x[2]*s[1],x[2]*s[0]-x[0]*s[2],x[0]*s[1]-x[1]*s[0]],r=r0+(r1-r0)*i/(p.length-1)
  ring.push(Array.from({length:n+1},(_,j)=>{const a=j/n*tau,q=r*(1+rough*2*(noise(cos(a)*1.7+i*.6+p[0][0],sin(a)*1.7+i*.35)-.5));return [p[i][0]+q*(s[0]*cos(a)+u[0]*sin(a)),p[i][1]+q*(s[1]*cos(a)+u[1]*sin(a)),p[i][2]+q*(s[2]*cos(a)+u[2]*sin(a))] as P}))
 }
 for(let i=0;i+1<ring.length;i++)for(let j=0;j<n;j++)k.face(ring[i][j],ring[i][j+1],ring[i+1][j+1],ring[i+1][j],L.boards,t,.8+.4*noise(i*1.3,j*.8),[i*.5,j*.2]);const e=ring.at(-1)!,c=p.at(-1)!;for(let j=0;j<n;j++)k.tri(c,e[j],e[j+1],L.cut,[t[0]*1.7,t[1]*1.6,t[2]*1.4],[0,0],[.1,0],[.1,.1]);soft(k,from,.35)
}
const fern=(k:Kit,x:number,y:number,z:number,s:number,t:C,q:()=>number,n=9)=>{for(let i=0;i<n;i++){const a=i/n*tau+q(),r=s*(.7+.5*q()),h=s*(.55+.35*q()),w=s*.17,ca=cos(a),sa=sin(a),p=(u:number,o:number):P=>[x+r*u*ca-o*sa,y+h*sin(u*2.3)*1.1,z+r*u*sa+o*ca];for(let j=0;j<3;j++){const u=j/3,v=(j+1)/3,e=w*sin((u*.9+.1)*PI),f=j===2?.01:w*sin((v*.9+.1)*PI);k.face(p(u,-e),p(u,e),p(v,f),p(v,-f),L.plain,t,.75+.5*q())}}}

// An oak that came down in some winter, its root plate standing like a wall.
const fallenOak:Build=({k,low,q,at})=>{
 const n=low?9:16,bark:C=[.21,.175,.135],p=(x:number,h:number,z:number):P=>[x,at(x,z)+h,z];limb(k,[p(-5.2,1.15,.1),p(-3.6,.98,.05),p(-1.8,.86,0),p(0,.80,-.05),p(1.8,.86,.1),p(3.4,1.02,.3)],1.02,.62,n,bark)
 for(const [a,b,c,r,e] of [[p(3.2,1.0,.25),p(4.8,1.9,1.3),p(6.6,2.6,1.9),.42,.16],[p(3.3,1.0,.2),p(5.0,1.2,-.9),p(7.0,.8,-1.8),.45,.14],[p(1.6,1.1,0),p(2.5,2.7,-.5),p(2.9,4.3,-.3),.30,.11],[p(-.6,1.2,0),p(-.4,2.2,.7),p(-.2,2.9,1.3),.26,.16],[p(4.7,1.8,1.2),p(5.6,3.1,1.0),p(6.1,4.1,.4),.22,.05],[p(5.0,1.2,-.9),p(6.2,2.3,-1.0),p(7.2,3.0,-.6),.21,.05]] as const){const m:P=[(a[0]+b[0])/2+.1,(a[1]+b[1])/2-.12,(a[2]+b[2])/2+.1],w:P=[(b[0]+c[0])/2-.1,(b[1]+c[1])/2+.16,(b[2]+c[2])/2];limb(k,[a,m,b,w,c],r,e,max(6,n>>1),bark);if(!low)for(let i=0;i<5;i++){const s=.3+.7*q(),o:P=[b[0]+(c[0]-b[0])*s,b[1]+(c[1]-b[1])*s,b[2]+(c[2]-b[2])*s];k.beam(o,[o[0]+.9*(q()-.3),o[1]+1.1*q(),o[2]+1.1*(q()-.5)],.045,L.boards,bark)}}
 // Roots with the soil still in them.
 const m=low?14:26;for(let i=0;i<m;i++){const a=i/m*tau+.2*q(),r=1.55+.75*q(),b=(i+1)/m*tau,e:P=[-5.75+.35*q(),1.45+r*.86*sin(a),.1+r*cos(a)],f:P=[-5.72,1.45+1.65*sin(b)*.86,.1+1.65*cos(b)];k.tri([-5.35,1.2,.1],[-5.75,1.45+1.65*.86*sin(a),.1+1.65*cos(a)],f,L.thatch,[.115,.075,.045],[0,0],[1,0],[1,1],.7+.6*q());k.tri([-5.2,1.2,.1],f,[-5.75,1.45+1.65*.86*sin(a),.1+1.65*cos(a)],L.thatch,[.10,.065,.04],[0,0],[1,0],[1,1]);limb(k,[[-5.2,1.2+.4*sin(a),.1+.4*cos(a)],[-5.5,1.35+r*.5*sin(a),.1+r*.55*cos(a)],e,[e[0]-.35*q(),e[1]+.3*sin(a)*q(),e[2]+.4*cos(a)*q()]],.15,.03,5,[.16,.12,.085])}
 for(let i=0;i<(low?5:16);i++){const x=-5+10*q(),z=(q()<.5?-1:1)*(1.3+1.2*q());fern(k,x,at(x,z)-.05,z,.75+.4*q(),[.33,.155,.045],q)}for(let i=0;i<(low?0:22);i++){const x=-4.4+7*q();k.tuft(x,at(x,0)+1.72-.08*abs(x)+.05*q(),(q()-.5)*.8,.15,[.075,.105,.022],i*1.7,.5)}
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
void yew

// Where each stands: metres along the track, metres to the right of it (left is
// negative), turned from the ride, and how much room the woods leave it.
export type Mark={name:string,at:number,side:number,turn?:number,room:number,build:Build,gate?:number,tree?:number,far?:number,tall:number,look?:boolean}
export const marks:Record<string,readonly Mark[]>={autumn:[
 {name:'Seat round the great oak',at:58,side:14.5,room:6,build:seat,tree:23,tall:2},
 {name:'Fallen oak',at:158,side:-10.5,turn:.22,room:9,build:fallenOak,tall:4},
 {name:'Park gate',at:272,side:0,room:0,build:parkGate,gate:7.0,tall:5},
 {name:'Temple',at:402,side:-118,room:26,build:temple,far:900,tall:12,look:true},
 {name:'Ice house',at:528,side:17,turn:-.5,room:9,build:iceHouse,tall:4},
 {name:'Waggon of travelling folk',at:646,side:-16,turn:.7,room:9,build:vardo,tall:3.5},
 {name:'Boathouse',at:800,side:-42,turn:1.0,room:10,build:boathouse,tall:7},
 {name:'Timber cart',at:958,side:-14,turn:.35,room:8,build:timberCart,tall:3},
 {name:'Signpost',at:1056,side:7.6,turn:.3,room:3,build:signpost,tall:3.5},
 {name:'Hedge with a gap',at:1165,side:0,room:0,build:hedgeline,gate:7.0,tall:2.5},
 {name:'Obelisk',at:1300,side:-150,room:16,build:obelisk,far:1100,tall:19,look:true},
 {name:'Tent village',at:1462,side:-96,room:34,build:tents,far:900,tall:16,look:true},
 {name:'Priory',at:1722,side:62,room:22,build:priory,far:700,tall:13,look:true},
 {name:'Round ricks',at:2205,side:24,turn:-.35,room:14,build:ricks,tall:6},
 {name:'Cricket pavilion',at:3062,side:46,room:20,build:pavilion,far:600,tall:8,look:true}
]}
type Spot={x:number,v:number,r:number}
// Along the route: where, and which way it runs there.
export function along(route:readonly (readonly number[])[],s:number){let i=1;for(;i<route.length-1;i++){const w=hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]);if(s<=w)break;s-=w}const a=route[i-1],b=route[i],w=hypot(b[0]-a[0],b[1]-a[1])||1,e=route[min(route.length-1,i+6)],f=route[max(0,i-7)],g=hypot(e[0]-f[0],e[1]-f[1])||1;return {x:a[0]+(b[0]-a[0])*min(1,s/w),v:a[1]+(b[1]-a[1])*min(1,s/w),d:[(e[0]-f[0])/g,(e[1]-f[1])/g] as const}}
export function park(root:T.Object3D,r:Relief,keep:Spot[],solid:{x:number,z:number,w:number,h:number}[],trees:{kind:'olive'|'pine'|'cypress'|'palm'|'scrub',x:number,v:number,h:number}[],low:boolean){
 const {c}=r,list=marks[c.land!]??[];let skin:T.Material|undefined;const placed:{mark:Mark,x:number,v:number}[]=[]
 for(const m of list){
  const o=along(c.route,m.at),q=rand(round(m.at)*7+13);let x=o.x+o.d[1]*m.side,v=o.v-o.d[0]*m.side
  // A destination looks for the best rise near its place: high, dry, away from every other thing.
  if(m.look){let best=-1e9,bx=x,bv=v;for(let i=0;i<500;i++){const a=q()*tau,e=38*Math.sqrt(q()),u=x+e*cos(a),w=v+e*sin(a);if(r.near(u,w)<m.room+9||inWater(c,u,w)||keep.some(k=>hypot(k.x-u,k.v-w)<k.r+m.room*.6))continue;const ys=[0,1,2,3].map(j=>r.height(u+cos(j*PI/2)*m.room*.45,w+sin(j*PI/2)*m.room*.45)),fall=max(...ys)-min(...ys),g=r.height(u,w)*.9-fall*1.5-e*.03;if(g>best){best=g;bx=u;bv=w}}x=bx;v=bv}
  // It faces the rider who is still seventy metres away, or stands across the ride.
  const from=along(c.route,max(0,m.at-70)),face=m.gate?Math.atan2(-o.d[0],o.d[1]):Math.atan2(from.x-x,-(from.v-v))+(m.turn??0),cs=cos(face),sn=sin(face),y0=r.height(x,v),k=new Kit();k.far=low
  m.build({k,low,q,at:(a,b)=>r.height(x+a*cs+b*sn,-(-v-a*sn+b*cs))-y0})
  for(let i=0;i<k.p.length;i+=3){const a=k.p[i],b=k.p[i+2],e=k.n[i],f=k.n[i+2];k.p[i]=x+a*cs+b*sn;k.p[i+1]+=y0;k.p[i+2]=-v-a*sn+b*cs;k.n[i]=e*cs+f*sn;k.n[i+2]=-e*sn+f*cs}
  const g=k.geometry(),mesh=new T.Mesh(g,skin??=houseMaterial(.25));mesh.name='Park · '+m.name;mesh.castShadow=mesh.receiveShadow=true;g.computeBoundingSphere();mesh.userData.far=(m.far??420)*(low?.6:1);root.add(mesh);placed.push({mark:m,x,v})
  if(m.room){keep.push({x,v,r:m.room});solid.push({x,z:-v,w:m.room*.8,h:m.tall*.6})}
  if(m.gate)for(const e of [-1,1])for(let a=8;a<40;a+=5)keep.push({x:o.x+o.d[1]*e*a,v:o.v-o.d[0]*e*a,r:4.5})
  if(m.tree)trees.push({kind:'olive',x,v,h:m.tree})
  // Between the ride and a far destination the woods stay open, so that it can be seen for longer than a moment.
  if(m.look)for(let i=2;i<9;i++)keep.push({x:x+(from.x-x)*i/10,v:v+(from.v-v)*i/10,r:8+i*.6})
 }
 return placed
}
// Every fence stands in a clearing. No trunk within twelve metres of the line a horse takes over the last
// sixty, and room for the wings, so that no leaf hangs over what they are there to show. The woods add
// two metres for a row of trees and four for a wood (wild.ts).
export function clearings(r:Relief):Spot[]{
 const {c}=r,out:Spot[]=[],R=c.route
 for(const g of c.g){
  if(!g.k)continue
  let k=0,best=1e9;for(let i=0;i<R.length;i++){const e=hypot(R[i][0]-g.p[0],R[i][1]-g.p[1]);if(e<best){best=e;k=i}}
  let run=0;for(let i=k;i>=0&&run<66;i--){if(i<k)run+=hypot(R[i][0]-R[i+1][0],R[i][1]-R[i+1][1]);if(out.length&&i<k&&hypot(out.at(-1)!.x-R[i][0],out.at(-1)!.v-R[i][1])<3.4)continue;out.push({x:R[i][0],v:R[i][1],r:run<16?18-run*.2:max(10.6,14.8-(run-16)*.13)})}
  for(const e of [5,11])out.push({x:g.p[0]+g.d[0]*e,v:g.p[1]+g.d[1]*e,r:16-e*.3})
 }
 return out
}
