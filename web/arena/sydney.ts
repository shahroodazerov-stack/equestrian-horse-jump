// Sydney, gum trees and corrugated iron. A long veranda of tin with iron lace
// between its posts and a rising sun in every gable shelters the rows. A wind
// pump turns on the dry paddock beside the ring. Across the harbour the white
// shells of a hall; the town, the great arch of steel and the ferries are in web/skyline/sydney.ts.
import * as T from 'three'
import {group} from '../mesh'
import {plan as city} from '../skyline/sydney'
import type {Making} from '../tribunes'
import {ridge as hills,stand as far} from './behind'
import {bleacher,herd,loft,marquee_,onlookers,schooling,stall,tables} from './far-end'
import {lot,washed} from './lived'
import {lorries} from './lorries'
import {Body,type P3} from './body'
import {Face,bracket,gable,hip,membrane,plan,towers,turning,type Tier} from './joinery'
import {beneath,covered,pool,sash,shadeOf,swell,type Lift,type Shape} from './masonry'
import {P,begin,type Work} from './parts'
import type {Setting} from './places'
import {aired,ease,massif,mound,ripple,sandstone,skins,strand,wilds} from './sward'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,hypot,max,min,round,floor,sqrt}=Math
type M=T.Material
const tin=()=>[0xa9b1af,0x99a3a2,0xb4bab6,0x9fa8a5,0xb08d74].map(c=>paint('sheet',c)),rust=()=>[0xa4553a,0xb0603f,0x964b34].map(c=>paint('sheet',c)),cream=()=>paint('timber',0xf6eeda),post=()=>paint('timber',0x9a7450),lace=()=>paint('steel',0xf8f5ea),ochre=()=>paint('timber',0xd98f36),glass=()=>paint('glass',0x33424a),sand=()=>paint('stone',0xd9b98a)

// ---------------------------------------------------------------- iron
// Sheets lie side by side, each with its own age, two lengths to a slope.
function sheets(b:Body,at:(u:number,v:number)=>P3,n:number,m:number,cols:readonly M[],low:boolean,seed=1){
 for(let j=0;j<(low?1:2);j++)membrane(b,(u,v)=>{const s=sin(floor(u*n)*12.99+(j*3+floor(v*1.99))*78.2+seed)*437.5,q=s-floor(s);return cols[q>.90?cols.length-1:floor(q*(cols.length-1))]},(u,v)=>{const p=at(u,(j+v)/(low?1:2));return [p[0],p[1]+(j||low?0:.02),p[2]]},n,m,false,'v')
}
// Lace cast in iron: rings between two bars, leaves in the corners, drops below.
function frieze(b:Body,m:M,x0:number,x1:number,y:number,h:number,z:number,low:boolean){
 const n=max(1,round((x1-x0)/(low?1.2:.56))),w=(x1-x0)/n,R=min(w,h)*.40,k=low?6:10;for(const v of [y,y-h])b.slab(m,(x0+x1)/2,v,z,x1-x0,.07,.07,'',[1,0,0]);if(low){for(let i=0;i<n;i++)b.bar(m,[x0+i*w,y,z],[x0+(i+1)*w,y-h,z],.05,.09,false);return}
 for(let i=0;i<n;i++){const c=x0+(i+.5)*w,v=y-h/2,q=(r:number,a:number):P3=>[c+r*cos(a),v+r*sin(a),z];for(let j=0;j<k;j++){const a=2*PI*j/k,e=2*PI*(j+1)/k;b.bar(m,q(R,a),q(R,e),.035,.055,false)}for(const a of [.25,.75,1.25,1.75])b.bar(m,q(R*.25,a*PI),q(R*1.62,a*PI),.03,.06,false);b.bar(m,[c-w/2,y,z],[c-w/2,y-h,z],.03,.05,false);b.tri(m,[c-w*.3,y-h,z],[c,y-h-.26,z],[c+w*.3,y-h,z]);b.tri(m,[c+w*.3,y-h,z],[c,y-h-.26,z],[c-w*.3,y-h,z])}
}
// The sun comes up in the gable: rays of ochre timber.
function sunrise(f:Face,h:number,v:number,rise:number,low:boolean){const {b}=f,n=low?5:9,r=.24*h;for(let i=0;i<n;i++){const a=PI*(i+.5)/n,u=cos(a),w=sin(a),l=1/(abs(u)/(h*.80)+w/(rise*.80));b.bar(i%2?ochre():paint('timber',0xb5482c),f.at(u*r*1.15,v+.12+w*r*1.15,.09),f.at(u*l,v+.12+w*l,.09),.07,.17,false)}for(let i=0;i<10;i++){const a=PI*i/10,c=PI*(i+1)/10;b.tri(ochre(),f.at(0,v+.12,.12),f.at(r*cos(a),v+.12+r*sin(a),.12),f.at(r*cos(c),v+.12+r*sin(c),.12))}}
// A tank of curved iron on a stand of round timber.
function tank(b:Body,x:number,z:number,y:number,r:number,h:number,m:M,low:boolean){
 const n=low?10:22,L=paint('timber',0x6d5a47);if(y>1){for(const s of [-1,1])for(const t of [-1,1])b.pipe(L,[[x+s*r*.75,0,z+t*r*.75],[x+s*r*.75,y,z+t*r*.75]],.16,6);for(const s of [-1,1]){b.bar(L,[x-r*.75,.4,z+s*r*.75],[x+r*.75,y-.3,z+s*r*.75],.1,.14);b.bar(L,[x+s*r*.75,.4,z-r*.75],[x+s*r*.75,y-.3,z+r*.75],.1,.14)}}b.slab(L,x,y+.08,z,2.3*r,.18,2.3*r);b.turn(m,x,z,[[r,y+.16],[r,y+h],[r*.96,y+h+.05],[.3,y+h+.5],[0,y+h+.55]],n,[0,1,0]);if(!low)for(let i=1;i<6;i++)b.turn(P.zinc(),x,z,[[r+.01,y+.1+i*h/6],[r+.05,y+.14+i*h/6],[r+.01,y+.18+i*h/6]],n);b.pipe(P.zinc(),[[x+r*.8,y+.4,z+r*.7],[x+r*.95,y+.3,z+r*.95],[x+r*.95,.3,z+r*.95]],.06,5)
}

// ---------------------------------------------------------------- the veranda
const shape:Shape={eave:[8.9,-2.3],ridge:[13.8,-11.2],tail:[8.7,-19.4]},half0=57.75
function stand(m:Making){
 const low=m.low,L=half0+1.1,C=cream(),A=tin();return covered(m,{shape,tiles:A[0],lining:paint('timber',0xefe6cf),beam:post(),trim:C,wall:C,stone:paint('timber',0xa58a68),bays:12,seed:2601,front:-3.05,
  cover({b},a,c,d,e){const front=a[2]>e[2],u0=a[0],u1=c[0];sheets(b,(u,v)=>[u0+(u1-u0)*u,a[1]+(e[1]-a[1])*v+.05,a[2]+(e[2]-a[2])*v],low?24:78,1,A,low,front?3:7);b.quad(paint('timber',0xefe6cf),[u0,e[1]-.03,e[2]],[u1,e[1]-.03,e[2]],[u1,a[1]-.03,a[2]],[u0,a[1]-.03,a[2]],[0,0,1])
   // The bullnose: the sheet bends down over the front like the brim of a hat, in stripes of two colours.
   if(front){const N=66,q=(u:number,v:number):P3=>{const t=v*PI/2*.92;return [u0+(u1-u0)*u,a[1]+.05-1.0*(1-cos(t)),a[2]+1.35*sin(t)]};membrane(b,(u)=>floor(u*N)%2?A[2]:paint('sheet',0x3f6f8c),(u,v)=>q(u,1-v),N,low?2:6,false,'v');membrane(b,paint('sheet',0xe9e4d6),(u,v)=>{const p=q(1-u,1-v);return [p[0],p[1]-.04,p[2]]},low?22:66,low?2:4,false,'v');const w=q(0,1);b.slab(C,0,w[1]-.05,w[2],2*L,.16,.1,'',[1,0,0])}},
  post({b},x,top,z,i){const f=new Face(b,x,0,z);f.box(sand(),-.34,.34,0,.7,-.34,.34,'b');f.box(post(),-.17,.17,.7,top,-.17,.17,'tb');f.box(C,-.24,.24,2.3,2.5,-.24,.24);f.box(C,-.24,.24,6.0,6.2,-.24,.24);for(const s of [-1,1])if(i+s>=0&&i+s<=12)bracket(b,lace(),[x+s*.17,6.2,z],[x+s*1.75,top-.75,z],.06,low?4:9);if(i<12)frieze(b,lace(),x+.17,x+2*half0/12-.17,top-.02,.74,z,low)},
  back(k,inner,outer,half,top){inner.boards(C,-half,half,6.96,top+.4,0,low?.5:.2);outer.sheet(A[1],-half,0,half,top+.4,0,'v');for(let i=0;i<24;i++){const c=-half+(i+.5)*half/12;inner.box(post(),c-half/24-.07,c-half/24+.07,6.96,top+.4,0,.08,'ktb');if(i%3===1)continue;
   // Shutters propped open to let the breeze through.
   inner.box(paint('render',0x2a3338),c-1.05,c+1.05,7.75,8.75,.03,.05,'k');for(const s of [0,1]){const q=k.b;for(let j=0;j<(low?2:6);j++){const v=(j+.5)/(low?2:6);q.quad(paint('timber',0x3f6f8c),inner.at(c-1+s*1.05,8.75-v*.9,.08+v*.5),inner.at(c-.05+s*1.05,8.75-v*.9,.08+v*.5),inner.at(c-.05+s*1.05,8.75-v*.9+.13,.05+v*.5),inner.at(c-1+s*1.05,8.75-v*.9+.13,.05+v*.5))}}}},
  dress(k,f,half){
   const {b}=k;for(const [x,h,r] of [[-38.5,5.2,3.5],[0,7.4,5.0],[38.5,5.2,3.5]]){const g=new Face(b,x,0,-1.35),v=8.2;gable(g,{u0:-h,u1:h,v,rise:r,deep:8.6,over:.55,tiles:A[2],trim:C,wall:C,under:C,step:9});sunrise(g,h,v,r,low);g.box(C,-h-.3,h+.3,v-.28,v+.06,-.05,.16);b.bar(C,g.at(0,v+r-.6,.62),g.at(0,v+r+1.5,.62),.1,.1);b.turn(C,...((p:P3)=>[p[0],p[2]] as [number,number])(g.at(0,0,.62)),[[.0,v+r+.55],[.15,v+r+.7],[0,v+r+.9]],6);frieze(b,lace(),x-h,x+h,v-.3,.6,-1.3,low);for(const s of [-1,1])b.slab(post(),x+s*h,v-.5,-2.2,.2,.7,1.9)}
   // Ventilators turn the hot air out along the ridge.
   for(let i=0;i<9;i++){const x=-half+6+i*(2*half-12)/8;if(abs(x)<4)continue;b.turn(P.zinc(),x,-11.2,[[.34,13.6],[.34,14.5],[.62,14.6],[.68,15.0],[.5,15.35],[0,15.5]],low?6:12);for(let j=0;j<(low?0:10);j++){const a=j*PI/5;b.slab(paint('render',0x33393b),x+.64*sin(a),14.82,-11.2+.64*cos(a),.05,.3,.05,'tb')}}b.pipe(A[1],[[-L,13.93,-11.2],[L,13.93,-11.2]],.2,low?4:8)
   for(const s of [-1,1]){tank(b,s*(half+4.4),-16.2,2.6,2.0,3.6,s<0?rust()[0]:A[1],low);tank(b,s*(half+4.9),-10.6,.2,2.3,3.0,A[0],low)}
  }})
}

// ---------------------------------------------------------------- the paddock
const land_=(x:number,z:number)=>{const w=ripple(x*.045,z*.045)-.5,v=ripple(x*.2,z*.2)-.5,y=3.4*ease(51,74,x)*ease(150,116,x)*ease(76,52,z)*ease(-100,-78,z);return y<.02?-.4:y*(1+.5*w+.14*v)-.05}
// Twenty-four blades on a wheel, a tail that holds it to the wind.
function pump(root:T.Object3D,x:number,z:number,s:number,yaw:number,low:boolean){
 const b=new Body(),y=land_(x,z)-.2,S=P.zinc(),H=17,w=(t:number)=>2.5*(1-t)+.28,q=(i:number,t:number):P3=>[(i%3?1:-1)*w(t),H*t,(i<2?1:-1)*w(t)],N=low?4:7;for(let j=0;j<N;j++){const t0=1-(1-j/N)**1.0,t1=(j+1)/N;for(let i=0;i<4;i++){const c=(i+1)%4;b.bar(S,q(i,t0),q(i,t1),.15,.15,false);b.bar(S,q(i,t1),q(c,t1),.08,.08,false);b.bar(S,q(i,t0),q(c,t1),.05,.05,false);b.bar(S,q(c,t0),q(i,t1),.05,.05,false)}}
 for(let v=1;v<H-1;v+=.45)if(!low)b.bar(S,[-.22,v,w(v/H)+.05],[.22,v,w(v/H)+.05],.04,.04,false);b.slab(paint('timber',0x86684a),0,H-1.7,0,2.6,.12,2.6);b.pipe(P.dark(),[[0,.5,0],[0,H,0]],.06,5)
 const C=cos(yaw),D=sin(yaw),at=(u:number,v:number,o:number):P3=>[C*u+D*o,v,-D*u+C*o];b.slab(paint('steel',0x7b2f24),0,H+.5,0,.9,1,1.3);b.bar(S,at(0,H+.5,0),at(0,H+.7,-4.6),.12,.12);b.leaf(paint('steel',0xd9482f),at(0,H-.1,-3.4),at(0,H-.5,-6.6),at(0,H+2.2,-6.6),at(0,H+1.5,-3.4));b.leaf(paint('steel',0xf4eed9),at(.03,H+.35,-3.9),at(.03,H+.2,-6.2),at(.03,H+1.5,-6.2),at(.03,H+1.1,-3.9))
 const g=group(root,x,y,z);g.scale.setScalar(s);b.into(g);settle(g);g.name='Wind pump'
 const e=new Body(),R=3.9,n=low?12:24;for(let i=0;i<n;i++){const a=2*PI*i/n,d=2*PI/n*.42,p=(r:number,t:number,o:number):P3=>[r*cos(t),r*sin(t),o];e.leaf(i%6?S:paint('steel',0xd9482f),p(R*.36,a-d*.8,-.1),p(R,a-d,-.24),p(R,a+d,.24),p(R*.36,a+d*.8,.1));if(i%3===0)e.bar(S,p(.2,a,0),p(R*.98,a,.02),.06,.06,false)}for(const r of [.4,.86])for(let i=0;i<n;i++){const a=2*PI*i/n,c=2*PI*(i+1)/n;e.bar(S,[R*r*cos(a),R*r*sin(a),.06],[R*r*cos(c),R*r*sin(c),.06],.05,.05,false)}e.slab(paint('steel',0x7b2f24),0,0,.1,.5,.5,.6)
 const p=at(0,H+.5,1.1);turning(root,e,[x+s*p[0],y+s*p[1],z+s*p[2]],yaw,.8,'Wheel of the pump',o=>{settle(o,{cast:false})}).scale.setScalar(s)
 // Stock tank and trough at its foot.
 const t=new Body();tank(t,x+8,z+4,y+.1,3.2,2.2,rust()[1],low);t.slab(sand(),x-4.4,y+.5,z+3,1.3,.9,6);t.slab(paint('glass',0x4d6a70),x-4.4,y+.86,z+3,1,.1,5.6);const h=group(root);t.into(h);settle(h);h.name='Tank'
}
// Walls of honey stone in the shade of a veranda that goes all the way round.
function homestead(k:Work,x:number,z:number,yaw:number,low:boolean){
 const {b,r}=k,y=land_(x,z)-.2,f=new Face(b,x,y,z,yaw),w=15,d=11,R=rust(),C=cream(),S=sand();f.box(S,-w-3.6,w+3.6,-2.5,.5,-d-3.6,3.6,'b');f.box(S,-w,w,.5,4.6,-d,0,'bt');hip(f,{u0:-w-.4,u1:w+.4,o0:-d-.4,o1:.4,v:4.9,rise:4.6,tiles:R,trim:C,under:C,step:8})
 for(const [u0,u1,o,s] of [[-w-3.8,w+3.8,0,0],[-w-3.8,w+3.8,-d,2]] as number[][]){const g=s?new Face(b,...f.at(0,0,-d),yaw+PI):f,A=(u:number,v:number):P3=>g.at(u0+(u1-u0)*u,4.75-(v>.5?0:1.15*(1-v*2)**1.6*1)-.55*(1-v),3.9*(1-v)-.1);membrane(b,(u)=>R[floor(u*40)%3],A,low?12:40,low?2:5,false,'v');membrane(b,C,(u,v)=>{const p=A(1-u,v);return [p[0],p[1]-.06,p[2]]},8,3,false,'v');void o}
 for(const s of [-1,1]){const g=f.turned(s*w,0,-d/2,s*PI/2),A=(u:number,v:number):P3=>g.at((-d/2-.4)*(1-2*u)*(1+(1-v)*.62),4.75-1.15*max(0,1-v*2)**1.6-.55*(1-v),3.9*(1-v)-.1);membrane(b,u=>R[floor(u*20)%3],A,low?6:20,low?2:5,false,'v')}
 const n=9;for(let i=0;i<=n;i++){const u=-w-3.4+i*(2*w+6.8)/n;f.box(C,u-.09,u+.09,.5,3.1,3.3,3.48,'tb');if(i<n)for(const q of [0,1])b.bar(lace(),f.at(u+(q?(2*w+6.8)/n-.1:.1),2.4,3.4),f.at(u+(q?(2*w+6.8)/n-.8:.8),3.05,3.4),.05,.08,false)}f.balustrade(C,-w-3.4,-2,.5,3.4,.9,low,.2,4);f.balustrade(C,2,w+3.4,.5,3.4,.9,low,.2,4)
 for(let i=0;i<7;i++){const u=-w+2.2+i*4.27;if(i===3){f.box(paint('timber',0x3f6f8c),u-.8,u+.8,.5,3.2,0,.1,'k');continue}sash(f,u,1.2,1.2,2.2,0,C,glass(),low,2,2,.14);for(const s of [-1,1])f.box(paint('timber',0x3f6f8c),u+s*1.15-.3,u+s*1.15+.3,1.1,3.5,.02,.1,'k')}for(const u of [-9,9]){f.box(S,u-.7,u+.7,7,11.2,-d/2-.6,-d/2+.6,'b');f.box(C,u-.85,u+.85,10.8,11.1,-d/2-.75,-d/2+.75)}for(let i=0,c=low?4:16;i<c;i++)k.person(...f.at(-w+2*w*r(),.5,1+2*r()),r()<.3,yaw+(r()-.5))
}
// Split posts, three rails through them, grey with age.
function rails(b:Body,pts:[number,number][],low:boolean){const G=paint('timber',0x8d8577);for(let i=1;i<pts.length;i++){const [a,c]=[pts[i-1],pts[i]],l=hypot(c[0]-a[0],c[1]-a[1]),n=round(l/2.8);for(let j=0;j<=n;j++){const x=a[0]+(c[0]-a[0])*j/n,z=a[1]+(c[1]-a[1])*j/n,y=max(0,land_(x,z));b.slab(G,x,y+.65,z,.2,1.6,.16,'b');if(j<n){const X=a[0]+(c[0]-a[0])*(j+1)/n,Z=a[1]+(c[1]-a[1])*(j+1)/n,Y=max(0,land_(X,Z));for(const v of low?[1.1]:[.45,.85,1.22])b.bar(G,[x,y+v,z],[X,Y+v+.05*sin(j*5+v*9),Z],.07,.15,false)}}}}

// ---------------------------------------------------------------- the harbour
const cam=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
// A roof of shells: each is two leaves cut from one sphere that meet on a ridge
// and stand on two points. Glass closes the mouths.
function shells(root:T.Object3D,low:boolean){
 const b=new Body(),Z=paint('render',0xe3dac6),E=paint('concrete',0xd9d0bd),G=paint('glass',0x8a7c60),Q=paint('precast',0xb98d76),[x,z]=cam(6.4,440),f=new Face(b,x,0,z,.94)
 const shell=(u:number,o:number,H:number,w:number,s:number,back:number,lean:number)=>{const y0=15,n=low?6:14,m=low?6:12,ridge=(t:number):[number,number]=>{const a=t*PI/2*.98;return [y0+H*sin(a)**.86,o+s*(-back+(back+lean)*(1-cos(a))**.72)]},foot=(e:number)=>[u+e*w,y0,o+s*lean*.12] as const
  const P=(e:number,t:number,q:number):P3=>{const [y,d]=ridge(t),F=foot(e),k=sin(PI*q)*.17*H*(.5+.6*t),l=q*.982;return f.at(u+(F[0]-u)*l+e*k*.72,F[1]+(y-F[1])*(1-l)+k*.62,d+(F[2]-d)*l-s*k*.12)}
  // Tiles in lids that fan out from the foot between the ribs. Matt cream shows in the joints, the glaze takes the sun.
  const N=low?6:H>30?12:8,J=low?6:H>30?10:7,lid=(e:number,way:boolean)=>{const at=(t:number,q:number):P3=>{const p=P(e,min(1,max(0,t)),min(1,max(0,q))),o=f.way(e*.62,.74);return [p[0]+o[0]*.28,p[1]+o[1]*.28,p[2]+o[2]*.28]},j0=low?.015:.03,flat=(t:number)=>paint('fibre',t<.4?0xfffdf6:t<.8?0xfbf7ec:0xf5efe1)
   for(let i=0;i<N;i++)for(let j=0;j<J;j++){const a=(i+j0)/N,c=(i+1-j0)/N,h=(a+c)/2,q0=(j+.035)/J*.97,q1=(j+.965)/J*.97,V=low?0:.42/J,M=flat(lot([i,j,H+e*u])),g=.965+.055*lot([j,i,u])-.08*(q0>.75?(q0-.75)*4:0),put=(A:P3,B:P3,C:P3,D:P3)=>way?b.quad(M,B,A,D,C):b.quad(M,A,B,C,D);washed(b,[g,g*.995,g*.975],()=>{if(low)put(at(c,q0),at(a,q0),at(a,q1),at(c,q1));else{put(at(h,q0+V),at(a,q0),at(a,q1),at(h,q1+V));put(at(c,q0),at(h,q0+V),at(h,q1+V),at(c,q1))}})}}
  for(const e of [-1,1]){const way=e*s>0;lid(e,way);membrane(b,Z,(a,c)=>way?P(e,1-a,1-c):P(e,a,1-c),n,m,false,'v');membrane(b,E,(a,c)=>{const p=way?P(e,a,1-c):P(e,1-a,1-c);return [p[0],p[1]-.7,p[2]]},n,low?4:8,false,'v');for(let j=0;j<m;j++)b.bar(E,P(e,1,j/m),P(e,1,(j+1)/m),1.5,1.7,false)}
  // A leaf that ran to a point would have no normal there: it stops just short.
  // The glass hangs a little behind the lip, bent like a fan.
  for(let j=0;j<m;j++){const g=(e:number,q:number):P3=>{const p=P(e,.93,q),c=f.at(u,0,o);void c;return p},a=g(-1,j/m),c=g(-1,(j+1)/m),d=g(1,(j+1)/m),h=g(1,j/m);const t=.62+.75*lot([j,H,u]);washed(b,[t,t*.97,t*.9],()=>b.quad(G,...(s>0?[c,d,h,a]:[d,c,a,h]) as [P3,P3,P3,P3]));if(j&&j%2===0)b.bar(paint('zinc',0x9a7f55),a,h,.35,.35,false)}
  // The two leaves meet under a cap of plain tiles.
  for(let i=0;i<n;i++){const [a,c]=[i/n,(i+1)/n].map(t=>{const p=P(-1,t,1),q=P(1,t,1);return [(p[0]+q[0])/2,(p[1]+q[1])/2+.12,(p[2]+q[2])/2] as P3});b.bar(paint('fibre',0xefe8d6),a,c,1.5,.7,false)}
  for(const e of low?[.3,.68]:[.12,.26,.4,.55,.7,.86])b.pipe(paint('zinc',0x8a6f49),Array.from({length:m+1},(_,j)=>{const a=P(-1,.93,j/m),c=P(1,.93,j/m);return [a[0]+(c[0]-a[0])*e,a[1]+(c[1]-a[1])*e,a[2]+(c[2]-a[2])*e] as P3}),.17,3)}
 f.box(Q,-46,50,-4,9,-62,84,'b');f.box(Q,-40,44,9,15,-54,64,'b');f.box(E,-46.6,50.6,8.6,9.4,-62.6,84.6);for(let i=0;i<12;i++)f.box(Q,-38,42,9+i*.5,9.5+i*.5,-54-(12-i)*1.6,-54,'b');for(let i=0;i<18;i++)f.box(G,-46.3,-46,2,6.4,-56+i*7.6,-51+i*7.6,'r')
 for(const [u,k] of [[-20,1],[22,.86]]){shell(u,8,48*k,19*k,1,30*k,26*k);shell(u,34,37*k,16*k,1,21*k,20*k);shell(u,54,27*k,13*k,1,15*k,17*k);shell(u,-20,33*k,15*k,-1,20*k,18*k)}shell(-36,-44,15,8,-1,9,8);shell(-36,-36,12,7,1,8,7)
 far(root,b,'White shells',1.4,1.1)
}
// Whoever took the afternoon off to sail. The ferries and the boats under way are in web/skyline/sydney.ts.
function boats(root:T.Object3D,low:boolean){
 const b=new Body();for(let i=0;i<13;i++){const [x,z]=cam(1+i*4.4+2.6*sin(i*7),200+230*abs(sin(i*2.1+1))),h=9+5*abs(sin(i*2.3)),c=paint('canvas',[0xf4f0e4,0xe9e2d0,0xf7f4ec,0xc9523c,0xefe9da,0x4f86ad][i%6]),t=.9+.5*sin(i*3.7),q=(u:number,y:number,o=0):P3=>[x+u*cos(t)+(o+y*.10)*sin(t),y,z-u*sin(t)+(o+y*.10)*cos(t)],n=low?3:6
  for(const [w,y0,m] of [[.95,-.7,paint('steel',i%4===2?0x24405c:0xf1ede0)],[.6,.12,paint('timber',0xb79a6e)]] as [number,number,M][])for(let j=0;j<8;j++){const e=(k:number)=>{const a=k*PI/4+PI/8;return [3.9*cos(a)*(cos(a)>0?1.15:.95),w*sin(a)] as const},[a0,a1]=e(j),[c0,c1]=e(j+1);b.leaf(m,q(a0*.8,y0,a1*.6),q(c0*.8,y0,c1*.6),q(c0,y0+.85,c1),q(a0,y0+.85,a1));b.tri(m,q(0,y0+.8),q(a0,y0+.85,a1),q(c0,y0+.85,c1));b.tri(m,q(0,y0+.8),q(c0,y0+.85,c1),q(a0,y0+.85,a1))}
  b.pipe(P.zinc(),[q(.7,.3),q(.7,h)],.07,4);for(let j=0;j<n;j++){const a=j/n,e=(j+1)/n,g=.88+.14*sin(j*1.9+i);washed(b,[g,g,g],()=>{const B=(k:number)=>.5-3.6*(1-k)**.8,f=(k:number)=>.55*sin(PI*min(1,k*1.05));b.leaf(c,q(B(a),.9+(h-1.2)*a,f(a)),q(.6,.9+(h-1.2)*a),q(.6,.9+(h-1.2)*e),q(B(e),.9+(h-1.2)*e,f(e)));b.leaf(c,q(.9,.7+h*.72*a),q(.9+3.2*(1-a),.4+h*.74*a,f(a)*.7),q(.9+3.2*(1-e),.4+h*.74*e,f(e)*.7),q(.9,.7+h*.72*e))})}}
 far(root,b,'Boats in the harbour',1.2,1)
}

// ---------------------------------------------------------------- behind the gate
// The wool stores stand at the water. Over the cove lies a headland of yellow sandstone: caves that the
// salt has eaten, black tongues where rain comes over the edge, houses in rows above, gums where nobody could build.
const cove:Lift=[48,300,27],sea=swell(cove)
const front=(x:number)=>306+34*sin(x*.0105+1.2)+26*sin(x*.031)+34*(ripple(x*.045,3)-.5),gully=(x:number)=>ease(.45,.60,ripple(x*.0165+4,9)),crest=(x:number)=>(9+17*ripple(x*.0135,2)+9*ripple(x*.06,5))*(1-.90*gully(x))
// How high the ground is behind the edge, e metres from it.
const over=(x:number,e:number)=>sea(x,front(x))+crest(x)+(26+26*ripple(x*.006+1,e*.006)+7*ripple(x*.03,e*.03))*ease(-20,250,e)*(.55+.45*(1-gully(x)))
function headland(root:T.Object3D,low:boolean){
 const L=860,water=group(root);pool(water,{x0:-900,x1:900,z0:176,z1:420,y:.05,colour:0x2c5560,name:'Cove behind the gate',lift:cove});aired(water,2.4,1)
 const cliff=skins(root,sandstone(1.5,1.3,{bed:3.1,light:0xf0dfba,deep:0xb79a70}),[{nu:low?110:300,nv:low?7:18,P:(u,v)=>{const x=L-2*L*u,z=front(x),H=crest(x),y=sea(x,z)-2+(H+2)*v,cave=ease(.54,.74,ripple(x*.055+7,v*2.6+x*.004))*ease(0,.18,v)*ease(1,.80,v),bed=1.3*(ripple(3,y*.42+.4*sin(x*.03))-.5);return [x+3*(ripple(x*.21,v*3)-.5),y,z+(5.5*cave+bed-2.2*v*v+3.4*(1-v)**4*-1+2.6*(ripple(x*.12,v*1.7)-.5))]}}],'Sandstone cliffs');cliff.castShadow=false
 const top=skins(root,wilds(1.5,1.3,{rock:0xcaa676,rock2:0x94754e,wood:0x3d4f35,wood2:0x6f7c52,steep:.50,crown:6.5}),[{nu:low?90:240,nv:low?14:34,P:(u,v)=>{const x=-L+2*L*u,e=-2.2+290*(1-v)**1.6;return [x,over(x,max(0,e))+(e>40?3.5*ripple(x*.11,e*.11):0),front(x)+e]}}],'Bush on the headland');top.castShadow=false
 // On this side the land climbs with the water: a dry bank, steeper the farther it goes from the gate.
 const near=skins(root,strand({sand:0xb59a70,sand2:0x9f8059,grass:0x74803f,grass2:0xa9a263,cover:.80,rib:9}),[{nu:low?44:120,nv:low?6:14,P:(u,v)=>{const x=L-2*L*u,H=sea(x,178),run=10+1.55*H,z=184-(run+8)*(1-v),s=ease(0,.86,v);return [x,-1.6+(H+1.75+3.2*ease(110,240,abs(x+30)))*s*(1+.10*(ripple(x*.05,v*4)-.5))-1.5*ease(.86,1,v),z]}}],'Bank by the cove');near.castShadow=false
 // Rows of houses follow the streets along the slope, red tile and white walls, thickest where a tram once ran.
 const l:Tier[]=[],r=(i:number,k=0)=>{const s=sin(i*127.1+k*311.7)*43758.5453;return s-floor(s)};for(let i=0;i<(low?130:380);i++){const row=floor(6*r(i,1)**1.3),x=-520+1040*((i*.618034)%1)+8*r(i,2),e=22+row*25+7*r(i,3)+9*sin(x*.02),dense=ripple(x*.009+3,row*.7);if(dense<.36||gully(x)>.7)continue;const z=front(x)+e,b=over(x,e),flat=r(i,4)>.965,w=flat?5+2*r(i,5):3.6+2.2*r(i,5),d=flat?5:3.8+1.5*r(i,6),h=flat?9+5*r(i,7):3.4+2.6*floor(1.7*r(i,7)),t=PI+.22*cos(x*.02)+.16*(r(i,8)-.5),wall=[0xe9e0cc,0xdccfb4,0xd9bf98,0xefe9da,0xd2c3a4,0xc99a78][floor(6*r(i,9))]
  l.push({p:plan(x,z,w,d,4,t),b:b-3,h:b+h,glass:0x51606a,wall,way:3,storey:3,bay:2.6});if(!flat)l.push({p:plan(x,z,w*1.12,d*1.14,4,t),q:plan(x,z,w*.42,d*.16,4,t),b:b+h,h:b+h+2.5+1.1*r(i,10),glass:0,wall:[0xa9553c,0xb4623f,0x9b4b36,0xbb7048,0x7f6a5c][floor(5*r(i,11))],way:4})}
 towers(root,l,{murk:1.5,k:1.3,name:'Houses on the headland'})
 // At its foot: a pool that the sea fills twice a day, sheds in two colours, steps down through the rock, and the ferry at its pontoon.
 const b=new Body(),C=paint('concrete',0xe4ddcb),R=paint('sheet',0x8f3f30),W=paint('timber',0xefe8d8),G=paint('timber',0x2f6b5c),px=-142,pz=front(px)-16,y=sea(px,pz),q=(u:number,v:number,o:number):P3=>[px+u,y+v,pz+o]
 b.slab(C,px,y+.6,pz,46,4.4,17,'b');b.quad(paint('glass',0x3fa3a6),q(22,2.86,-7.6),q(-22,2.86,-7.6),q(-22,5.0,7.8),q(22,5.0,7.8));for(let i=1;i<(low?3:7);i++)b.bar(paint('steel',0x2c5f8c),q(-22,2.95+2.1*i/7,-7.6+15.4*i/7),q(22,2.95+2.1*i/7,-7.6+15.4*i/7),.22,.1,false)
 for(let i=0;i<(low?8:23);i++){const u=-22+i*2;b.bar(W,q(u,2.8,-8.3),q(u,3.9,-8.3),.09,.09,false)}for(const v of [3.35,3.9])b.bar(W,q(-22.4,v,-8.3),q(22.4,v,-8.3),.08,.08,false)
 for(let i=0;i<(low?5:11);i++){const u=-20+i*3.3;b.slab(i%2?G:W,px+u,y+6.6,pz+10.5,3.2,3.6,3.6);}b.slab(R,px-3.4,y+8.7,pz+10.2,38,.35,5.4);for(let i=0;i<(low?6:15);i++)b.slab(C,px+25+i*1.5,y+2.6+i*1.15,pz+6+i*.7,2,.7,2.4,'b')
 {const fx=-83,fz=222,w=sea(fx,fz),D=paint('steel',0x23513f),Y=paint('timber',0xecdcae),g=paint('glass',0x3b4a50),f=(u:number,v:number,o:number):P3=>[fx+u,w+v,fz+o],N=low?6:12,hull=(u:number)=>3.4*(1-abs(u/14.5)**3.2)**.7;for(let i=0;i<N;i++){const a=-14.5+29*i/N,c=-14.5+29*(i+1)/N;for(const s of [-1,1]){const A=f(a,-.8,s*hull(a)*.7),B=f(c,-.8,s*hull(c)*.7),E=f(c,2.4,s*hull(c)),F=f(a,2.4,s*hull(a));s<0?b.quad(D,A,F,E,B):b.quad(D,A,B,E,F)}}
  b.slab(D,fx,w+2.35,fz,26,.2,6.4);for(const [v,u,h] of [[3.9,11.5,2.7],[6.7,8.5,2.4]]){b.slab(Y,fx,w+v,fz,2*u,h,5.6);b.slab(g,fx,w+v+.25,fz,2*u-1.2,h*.42,5.7);b.slab(Y,fx,w+v+h/2+.12,fz,2*u+2.2,.22,6.6);if(!low)for(let i=0;i<9;i++)b.slab(Y,fx-u+1+i*(2*u-2)/8,w+v+.25,fz,.35,h*.44,5.75)}for(const s of [-1,1]){b.slab(Y,fx+s*8.6,w+8.7,fz,2.6,2.1,3.2);b.slab(g,fx+s*8.6,w+9,fz,2.7,.8,3.3)}b.turn(D,fx,fz,[[1.1,w+7.9],[1.0,w+11.6],[.95,w+12],[0,w+12]],low?7:14)
  const T_=paint('timber',0x8d7c62);b.slab(T_,fx+4,w+.9,fz-7.4,24,.4,5);for(let i=0;i<6;i++)b.pipe(T_,[[fx-7+i*4.4,w-2,fz-9.6],[fx-7+i*4.4,w+3.2+.5*sin(i*3),fz-9.6]],.24,5);b.slab(W,fx+5,w+2.6,fz-6.6,9,3,2.6);for(const s of [-1,1])b.leaf(R,[fx-.4,w+4.1,fz-6.6+s*2.2],[fx+10.4,w+4.1,fz-6.6+s*2.2],[fx+10.4,w+5.5,fz-6.6],[fx-.4,w+5.5,fz-6.6])}
 far(root,b,'Sea pool and ferry',1.3,1.1);hills(root,{name:'Gum forest',h:46,z:640,k:3,murk:1.7,low,wave:4.4,seed:53,cloth:['#8a8f5f','#9c9a62','#7c8455','#8c8450']})
}
// Gums stand along the edge as far as it carries them.
const lookouts=Array.from({length:62},(_,i)=>{const x=-440+14.4*i+12*sin(i*5.3),e=3+11*sin(i*2.7)**2+[0,38,0,74,12][i%5];return {kind:'olive' as const,x,z:front(x)+e,h:11+7*sin(i*3.1)**2,w:9+3*sin(i*1.7)**2,yaw:i*2.1,tint:.9+.2*sin(i*3)**2,up:over(x,e)-.4}})
function outback(root:T.Object3D,low:boolean){
 const b=new Body(),f=new Face(b,20,-1,150,PI+.1),I=tin(),R=rust(),w=42,d=26,D=paint('render',0x2c2623);f.box(paint('timber',0x7a5f45),-w,w,0,2,-d,0,'t');for(let i=0;i<30;i++)f.box((i*7)%5?I[i%4]:R[i%3],-w+i*w/15,-w+(i+1)*w/15,1.6,10.5,-.2,0,'k');for(const s of [-1,1])f.turned(s*w,0,-d/2,s*PI/2).box(I[1],-d/2,d/2,1.6,10.5,-.2,0,'k');for(let i=0;i<5;i++){const u=-32+i*16;f.box(D,u-2.6,u+2.6,2,8,0,.1,'k');for(const s of [-1,1])f.box(paint('timber',0x8c3f2c),u+s*4-1.3,u+s*4+1.3,1.9,8,.1,.25,'k')}
 const roof=(u0:number,u1:number,v:number,r:number,o0:number,o1:number,cols:M[])=>{const mid=(o0+o1)/2;for(const s of [-1,1])sheets(b,(u,q)=>{const x=s>0?u0+(u1-u0)*u:u1-(u1-u0)*u,o=s>0?o1:o0;return f.at(x,v+r*q,o+(mid-o)*q)},low?20:52,1,cols,true,s+v);for(const x of [u0+1.2,u1-1.2])b.tri(I[2],...(x>0?[f.at(x,v,o1),f.at(x,v,o0),f.at(x,v+r,mid)]:[f.at(x,v,o0),f.at(x,v,o1),f.at(x,v+r,mid)]) as [P3,P3,P3])};roof(-w-1.5,w+1.5,10.3,7.4,-d-1.5,1.8,[...I,...R]);f.box(I[0],-w*.8,w*.8,15,18.6,-d/2-3,-d/2+3,'b');roof(-w*.8-1,w*.8+1,18.4,3,-d/2-4.2,-d/2+4.2,[...R,I[4]])
 far(root,b,'Woolshed',1.3,1.2)
 headland(root,low)
}
// Between the rail and the sea wall: red sand to school on, a bar under old iron, a bank of planks, the rigs.
function harbourSide(k:Work,land:T.Group,m:Making){
 const {b,low}=k,I=tin(),R=rust(),T_=paint('timber',0x8a7157),y=1.15,O=paint('timber',0x6b5640)
 // The ground was made up with red sand behind old railway sleepers, so that from the ring one sees the horses and not only the heads.
 b.slab(paint('render',0xa8763f),2,y-.65,-80.6,72,1.3,24.4,'b',[1,0,0]);for(let i=0,n=low?14:30;i<n;i++)for(let j=0;j<3;j++){const t=.8+.4*lot([i,j,26]);washed(b,[t,t*.98,t*.95],()=>b.slab(O,-34+72*(i+.5)/n+.4*(j%2),.18+j*.36,-68.25-.05*j,72/n-.05,.33,.26,'b',[1,0,0]))}for(let i=0;i<5;i++)b.slab(O,-29+i*.02,.1+i*.23,-67.9+.02*i-i*.34+.9,3,.2,.4,'b')
 const ride=schooling(k,{x0:-24,x1:9,z0:-91.4,z1:-71.4,y,sand:0xbd7d49,edge:'pipe',poles:[[0xe8b653,0xf4efe2],[0x3a6b52,0xf4efe2]],gate:-2,seed:26})
 // The bar: bush poles, a lean-to of sheets that came off three other roofs.
 {const x0=13,x1=28,z0=-83,z1=-75,h0=y+3.1,h1=y+4.5;for(const x of [x0,x0+4.8,x0+10.2,x1])for(const z of [z0,z1])b.pipe(T_,[[x+.1*sin(x),y-.1,z],[x+.14*sin(x*3),z===z0?h0:h1,z]],.12,low?5:8,.09);for(const [z,h] of [[z0,h0],[z1,h1]])b.pipe(T_,[[x0-.5,h,z],[x1+.5,h+.06,z]],.1,6);const n=low?8:18;for(let i=0;i<n;i++){const u=x0-.8+i*(x1-x0+1.6)/n,w=(x1-x0+1.6)/n+.05,M=(i*7)%5<3?I[i%4]:R[i%3],l=.35*(((i*13)%7)/7);b.leaf(M,[u,h1+.42,z1+1.3+l*.6],[u+w,h1+.42,z1+1.3+l*.6],[u+w,h0+.02,z0-.8-l],[u,h0+.02,z0-.8-l],[0,0,1])}
  b.slab(paint('render',0x4a3626),(x0+x1)/2,y+1.5,z0+.1,x1-x0,3,.1,'b');b.slab(T_,(x0+x1)/2-1,y+.55,-79,11,1.1,.6,'b');b.slab(paint('timber',0xb98f5f),(x0+x1)/2-1,y+1.13,-78.9,11.3,.07,.9);for(let i=0;i<(low?4:15);i++)k.person(x0+1+13*k.r(),y,-73.4-4.2*k.r(),false,PI*(k.r()<.5?1:0)+(k.r()-.5));for(let i=0;i<4;i++)k.person(x0+2+3*i,y,-80.2,false,0)
  b.turn(I[1],x1+2.8,-81.5,[[1.35,0],[1.35,y+2.9],[1.4,y+2.95],[.2,y+3.5],[0,y+3.5]],low?9:18)}
 tables(k,[[14,-71],[18.4,-70.2],[23.6,-71.4],[28.2,-70],[32.4,-71.6]],y,[0xe9dcc0,0x3a6b52,0xc8653a],264);stall(k,-29.6,y,-75.4,.18,4.4,0xe8b653,0xf4efe2,0x9c7a55,263)
 bleacher(k,{x:45,y:0,z:-70.5,yaw:-.16,w:15,rows:7,plank:T_,tube:P.zinc(),full:.85,seed:265})
 loft(k,{x:-28,y,z:-82,yaw:.1,w:8.6,d:6,h:3.1,floor:T_,post:T_,front:[0xe9dcc0,0xd8c69c],shade:{c1:0xe9dcc0,c2:0xe9dcc0,rise:.8,wave:.12},seed:266,full:.7});onlookers(k,{x0:-30,x1:28,z:-64.6,y:0,full:.34});onlookers(k,{x0:-20,x1:12,z:-69.4,y,full:.3})
 for(const [x,z,s] of [[33.5,-89,1.1],[-14,-94.2,.0]])if(s)marquee_(b,x,y,z,7*s,3,4.6*s,0xf1ead8,low)
 lorries(land,m.site,low,[{make:'gooseneck',x:46,z:-86,yaw:.22,paint:0xe6e0d0,band:0x8a4a2a,open:true},{make:'trailer',x:-41,z:-86.5,yaw:-.4,paint:0x9aa3a0,band:0x3a6b52}]);herd(land,[...ride,{x:-31.6,y,z:-71.8,yaw:1.4,coat:.6,gait:'stand'},{x:11.2,y,z:-73,yaw:-1.9,coat:.25,gait:'stand'},{x:30.6,y,z:-75,yaw:-.7,coat:.85,gait:'stand'}]);k.person(-30.2,y,-71.2,false,-1.6);k.person(10,y,-72.4,false,1.2)
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,2621),{b,r}=k,low=m.low,land=group(m.sc);land.name='The harbour';shells(land,low);boats(land,low);outback(land,low)
 mound(land,strand({sand:0xb59a70,sand2:0x9f8059,grass:0x8f8f52,grass2:0xbfb072,cover:.66,rib:7}),{x0:49,x1:154,z0:-104,z1:80,nx:low?36:84,nz:low?60:120,h:land_,name:'Dry paddock'})
 massif(land,wilds(1.5,1.5,{rock:0xcaa273,rock2:0x8a6a4c,wood:0x3a4f33,wood2:0x6b7a4e,steep:.55,crown:7}),{x0:-900,x1:1100,z0:-960,z1:-690,nx:low?90:240,nz:low?14:34,h:(x,z)=>(16+34*ripple(x*.008+2,z*.008)+9*ripple(x*.04,z*.04))*ease(-700,-740,z)*ease(-955,-860,z)-3,name:'North shore'})
 pump(land,69,-22,1.32,-.75,low);homestead(k,92,-60,-1.05,low);rails(b,[[55,-60],[55,58]],low);rails(b,[[55,-60],[82,-82]],low)
 // A sea wall of cut sandstone, a jetty, bollards and lamps along the water.
 b.slab(sand(),8,.35,-94,176,.9,3,'b',[1,0,0]);b.slab(sand(),8,-1.2,-95.4,176,3,.6,'b',[1,0,0]);for(const x of [-26,42]){b.slab(paint('timber',0x9b8468),x,.55,-108,5,.3,26);for(let i=0;i<6;i++)for(const s of [-2.2,2.2])b.pipe(paint('timber',0x5f4d3c),[[x+s,-2,-98-i*4.6],[x+s,1.7,-98-i*4.6]],.22,6)}
 for(let i=0;i<9;i++){const x=-56+i*16;b.turn(P.dark(),x,-91.6,[[.24,.7],[.2,1.2],[.09,1.4],[.07,5.6],[.12,5.7]],low?6:10);b.turn(paint('glass',0xf4efe0),x,-91.6,[[.05,5.7],[.3,5.9],[.34,6.3],[.05,6.7]],low?6:10)}
 for(const [x,c] of [[-49,0],[-43.6,1]] as number[][])tank(b,x,-74,3.2,2.5,3.8,[rust()[0],tin()[0],tin()[1]][c],low);for(let i=0,c=low?18:84;i<c;i++){const s=i%2;k.person(s?-52+112*r():51+3*r(),0,s?-65-3*r():-54+104*r(),false,s?(r()-.5)*.8:-PI/2+(r()-.5))}
 harbourSide(k,land,m)
 const root=end();root.name='Paddock and harbour wall';return root
}
const gum=(x:number,z:number,h:number,i:number,w=.44)=>({kind:'olive' as const,x,z,h,w:h*w,yaw:i*2.1,tint:.95+.25*sin(i*3)**2,up:max(0,land_(x,z))})
export const sydney:Setting={
 roofs:{1:{build:stand,way:'white',open:shadeOf(shape),full:.84}},build,
 fair:{open:[false,false,true,false],clear:[70,34,30,70],halls:2,shops:2,lorries:6,cars:30,rows:[],cameras:[[51.8,68.5,0]]},
 land:{quay:-95.6,city,keep:(x,z)=>!(z<-60)&&!(x>46&&x<170&&z<84)&&!(x<-44&&x>-82&&abs(z)<70)&&!(z>112&&z<190&&abs(x-10)<110)&&!(z>168&&z<720&&abs(x)<900),
  plants:[...lookouts,...[[-70,-84,21],[-60,-88,18],[-36,-86,20],[-52,-84,16],[-80,-74,23],[-25.6,-93.4,15],[35.6,-92.6,19],[41,-94,14]].map(([x,z,h],i)=>gum(x,z,h,i)),...[[64,-68,20],[78,-44,22],[84,-26,21],[100,-34,24],[72,6,20],[86,14,23],[64,30,19],[80,40,22],[98,6,24],[106,-62,25],[112,-84,22],[96,-88,21],[120,-40,26],[68,52,20]].map(([x,z,h],i)=>gum(x,z,h,i+9))]}
}
