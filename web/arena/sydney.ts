// Sydney, gum trees and corrugated iron. A long veranda of tin with iron lace
// between its posts and a rising sun in every gable shelters the rows. A wind
// pump turns on the ochre paddock beside the ring. Across the harbour the great
// arch of steel between four pylons of stone, and the white shells of a hall.
import * as T from 'three'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {ridge as hills,stand as far} from './behind'
import {bleacher,herd,loft,marquee_,onlookers,schooling,stall,tables} from './far-end'
import {lot,washed} from './lived'
import {lorries} from './lorries'
import {Body,type P3} from './body'
import {Face,bracket,gable,hip,membrane,plan,towers,turning,type Tier} from './joinery'
import {beneath,covered,sash,shadeOf,type Shape} from './masonry'
import {P,begin,type Work} from './parts'
import type {Setting} from './places'
import {aired,ease,massif,mound,ripple,sandstone,strand,wilds} from './sward'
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
// The arch: two curved chords with a web between them, the road hung below.
function arch(root:T.Object3D,low:boolean){
 const b=new Body(),S=paint('steel',0x5f6d75),G=paint('stone',0xd6bf9c),A=cam(9.5,700),B=cam(41,660),L=hypot(B[0]-A[0],B[1]-A[1]),q=(t:number,y:number,o:number):P3=>[A[0]+(B[0]-A[0])*t-(B[1]-A[1])/L*o,y,A[1]+(B[1]-A[1])*t+(B[0]-A[0])/L*o],n=low?16:28,deck=39,lo=(t:number)=>10+84*4*t*(1-t),hi=(t:number)=>44+64*(4*t*(1-t))**.92
 for(const o of [-9,9])for(let i=0;i<n;i++){const s=i/n,t=(i+1)/n;b.bar(S,q(s,lo(s),o),q(t,lo(t),o),2.6,3.0,false);b.bar(S,q(s,hi(s),o),q(t,hi(t),o),2.4,2.6,false);b.bar(S,q(s,lo(s),o),q(s,hi(s),o),1.3,1.4,false);b.bar(S,i<n/2?q(s,hi(s),o):q(s,lo(s),o),i<n/2?q(t,lo(t),o):q(t,hi(t),o),1.2,1.2,false);if(lo(s)>deck+3)b.bar(S,q(s,lo(s),o),q(s,deck,o),.7,.7,false);else if(i)b.bar(S,q(s,lo(s),o),q(s,deck,o),1.1,1.1,false)}
 for(let i=0;i<=n;i++){const t=i/n;for(const y of [lo(t),hi(t)])b.bar(S,q(t,y,-9),q(t,y,9),1.1,1.1,false);if(i<n&&!low){b.bar(S,q(t,hi(t),-9),q((i+1)/n,hi((i+1)/n),9),.7,.7,false);b.bar(S,q(t,hi(t),9),q((i+1)/n,hi((i+1)/n),-9),.7,.7,false)}}
 b.bar(S,q(-.42,deck,0),q(1.4,deck,0),21,3.4);b.bar(paint('steel',0x8b979c),q(-.42,deck+2.4,0),q(1.4,deck+2.4,0),22,.7);for(let i=0;i<6;i++)for(const s of [-1,1]){const t=s<0?-.09-i*.065:1.09+i*.065;for(const o of [-7,7])b.bar(G,q(t,-3,o),q(t,deck-1,o),4,4)}
 // Four towers of granite in steps, a cornice under the crown of each.
 for(const t of [-.026,1.026])for(const o of [-15.5,15.5])for(const [w,y0,y1] of [[14,-4,deck-3],[11.4,deck-3,70],[12.6,70,72],[9.8,72,77]])b.bar(G,q(t,y0,o),q(t,y1,o),w,w);for(const t of [-.026,1.026])for(const o of [-15.5,15.5])for(const v of [50,60])b.bar(paint('render',0x5b5146),q(t,v,o+5.6),q(t,v+5,o+5.6),2.2,.8);for(const o of [-9,9]){b.bar(S,q(.5,hi(.5),o),q(.5,hi(.5)+15,o),.5,.5);const p=q(.5,hi(.5)+14.6,o),e=q(.53,hi(.5)+14.2,o);b.leaf(paint('canvas',o<0?0x27407a:0xb6402c),[p[0],p[1]-5.4,p[2]],[e[0],e[1]-5.4,e[2]],e,p)}
 far(root,b,'Arch of steel',1.6,1.05)
}
// A roof of shells: each is two leaves cut from one sphere that meet on a ridge
// and stand on two points. Glass closes the mouths.
function shells(root:T.Object3D,low:boolean){
 const b=new Body(),W=paint('render',0xfbf7ea),E=paint('concrete',0xd9d0bd),G=paint('glass',0x4a4238),Q=paint('stone',0xc79f86),[x,z]=cam(6.4,440),f=new Face(b,x,0,z,.94)
 const shell=(u:number,o:number,H:number,w:number,s:number,back:number,lean:number)=>{const y0=15,n=low?6:14,m=low?6:12,ridge=(t:number):[number,number]=>{const a=t*PI/2*.98;return [y0+H*sin(a)**.86,o+s*(-back+(back+lean)*(1-cos(a))**.72)]},foot=(e:number)=>[u+e*w,y0,o+s*lean*.12] as const
  const P=(e:number,t:number,q:number):P3=>{const [y,d]=ridge(t),F=foot(e),k=sin(PI*q)*.17*H*(.5+.6*t),l=q*.982;return f.at(u+(F[0]-u)*l+e*k*.72,F[1]+(y-F[1])*(1-l)+k*.62,d+(F[2]-d)*l-s*k*.12)}
  for(const e of [-1,1]){const way=e*s>0;membrane(b,W,(a,c)=>way?P(e,1-a,1-c):P(e,a,1-c),n,m,false,'v');membrane(b,E,(a,c)=>{const p=way?P(e,a,1-c):P(e,1-a,1-c);return [p[0],p[1]-.7,p[2]]},n,low?4:8,false,'v');for(let j=0;j<m;j++)b.bar(E,P(e,1,j/m),P(e,1,(j+1)/m),1.5,1.7,false)}
  // A leaf that ran to a point would have no normal there: it stops just short.
  // The glass hangs a little behind the lip, bent like a fan.
  for(let j=0;j<m;j++){const g=(e:number,q:number):P3=>{const p=P(e,.93,q),c=f.at(u,0,o);void c;return p},a=g(-1,j/m),c=g(-1,(j+1)/m),d=g(1,(j+1)/m),h=g(1,j/m);b.quad(G,...(s>0?[c,d,h,a]:[d,c,a,h]) as [P3,P3,P3,P3]);if(j&&j%2===0)b.bar(paint('zinc',0x9a7f55),a,h,.35,.35,false)}for(const e of low?[]:[-.5,0,.5])b.bar(paint('zinc',0x9a7f55),f.at(u+e*w*1.2,y0,o+s*lean*.1),f.at(u+e*w*.5,y0+H*.8*(1-abs(e)*.5),o+s*(lean*.80)),.5,.5,false)}
 f.box(Q,-46,50,-4,9,-62,84,'b');f.box(Q,-40,44,9,15,-54,64,'b');f.box(E,-46.6,50.6,8.6,9.4,-62.6,84.6);for(let i=0;i<12;i++)f.box(Q,-38,42,9+i*.5,9.5+i*.5,-54-(12-i)*1.6,-54,'b');for(let i=0;i<18;i++)f.box(G,-46.3,-46,2,6.4,-56+i*7.6,-51+i*7.6,'r')
 for(const [u,k] of [[-20,1],[22,.86]]){shell(u,8,48*k,19*k,1,30*k,26*k);shell(u,34,37*k,16*k,1,21*k,20*k);shell(u,54,27*k,13*k,1,15*k,17*k);shell(u,-20,33*k,15*k,-1,20*k,18*k)}shell(-36,-44,15,8,-1,9,8);shell(-36,-36,12,7,1,8,7)
 far(root,b,'White shells',1.4,1.1)
}
// Green and cream ferries, and whoever took the afternoon off to sail.
function boats(root:T.Object3D,low:boolean){
 const b=new Body(),W=paint('steel',0xf6eed6),G=paint('steel',0x1f5a42);for(const [deg,d,a] of [[17,300,.2],[29,430,-.35],[45,330,.5],[3,250,-.2]]){const [x,z]=cam(deg,d),f=new Face(b,x,-1,z,a),H=(m:M,v0:number,v1:number,l:number,w:number)=>{const n=low?6:14,q=(i:number,s:number,v:number):P3=>{const t=-1+2*i/n;return f.at(t*l,v,s*w*sqrt(max(0,1-t**4)))};for(let i=0;i<n;i++)for(const s of [-1,1]){const c=[q(i,s,v0),q(i+1,s,v0),q(i+1,s,v1),q(i,s,v1)] as P3[];b.leaf(m,c[0],c[1],c[2],c[3])}for(let i=0;i<n;i++)b.quad(W,q(i,1,v1),q(i+1,1,v1),q(i+1,-1,v1),q(i,-1,v1))};H(G,0,2.6,18,4.6);H(W,2.6,3.1,18.3,4.8);H(W,3.1,5.4,14.5,4);H(G,5.4,5.7,15.4,4.6);H(W,5.7,7.6,10,3.4);H(G,7.6,7.9,11,4);for(const s of [-1,1])f.box(glass(),-12,12,3.8,4.9,s*4.1-.1,s*4.1+.1);f.box(W,-2.6,2.6,7.9,10,-1.4,1.4,'b');b.turn(G,...((p:P3)=>[p[0],p[2]] as [number,number])(f.at(0,0,0)),[[1,9.6],[1,12.4]],8)}
 for(let i=0;i<17;i++){const [x,z]=cam(1+i*3.4+1.3*sin(i*7),210+300*abs(sin(i*2.1+1))),h=11+3*sin(i*2),c=paint('canvas',[0xffffff,0xfaf6ea,0xffffff,0xe8543c,0xffffff,0x3f8fc4][i%6]);b.bar(paint('steel',0xf4f1e6),[x-3.4,-.6,z],[x+3.6,-.6,z],1.7,.9);b.pipe(P.zinc(),[[x+.6,-.8,z],[x+.6,h,z]],.09,4);b.leaf(c,[x+.5,.7,z],[x-3.5,.8,z+.8],[x-1.8,h*.62,z+.5],[x+.5,h-.3,z]);b.leaf(c,[x+3.6,.3,z],[x+.9,.7,z+.5],[x+.85,h*.72,z+.15],[x+.8,h*.76,z])}
 far(root,b,'Boats in the harbour',1.2,1)
}
function city():Tier[]{const list:Tier[]=[],r=(i:number)=>{const s=sin(i*127.1+9)*43758.5453;return s-floor(s)};for(let i=0;i<34;i++){const left=i<15,deg=left?-14+14.5*(i/14)+r(i):43.5+16*((i-15)/18)+r(i),d=640+200*r(i+9),[x,z]=cam(deg,d),q=10+7*r(i+3),h=(left?64:36)+(left?96:42)*r(i+21);list.push({p:plan(x,z,q,q*.8,i%4?4:14,.4*r(i+5)),b:-2,h,glass:[0x6f93a3,0x86a3ad,0x5d8193][i%3],wall:[0xe9e2d3,0xd9c9ae,0xcfd6d8][i%3],way:([0,1,2,3] as const)[i%4],storey:4,bay:2.6,round:i%4===0});if(i%3===0)list.push({p:plan(x,z,q*.5,q*.45,4),b:h,h:h+9,glass:0,wall:0xd9d2c2,way:4})}
 {const [x,z]=cam(-3.2,600);list.push({p:plan(x,z,2.6,2.6,10),b:-2,h:140,glass:0,wall:0xd8c594,way:4,round:true},{p:plan(x,z,6,6,16),q:plan(x,z,12,12,16),b:134,h:142,glass:0x6f6a50,wall:0xd6a94a,way:1,round:true,storey:2.6},{p:plan(x,z,12,12,16),q:plan(x,z,8,8,16),b:142,h:153,glass:0x6f6a50,wall:0xd6a94a,way:1,round:true,storey:2.6},{p:plan(x,z,1.2,1.2,6),b:153,h:182,glass:0,wall:0xd8c594,way:4})}
 return list}

// ---------------------------------------------------------------- behind the gate
// The woolshed where the horses were once fed, silos, and the cliffs of the
// ranges, ochre in the low sun with gum forest on the shoulder.
function outback(root:T.Object3D,low:boolean){
 const b=new Body(),f=new Face(b,20,-1,150,PI+.1),I=tin(),R=rust(),w=42,d=26,D=paint('render',0x2c2623);f.box(paint('timber',0x7a5f45),-w,w,0,2,-d,0,'t');for(let i=0;i<30;i++)f.box((i*7)%5?I[i%4]:R[i%3],-w+i*w/15,-w+(i+1)*w/15,1.6,10.5,-.2,0,'k');for(const s of [-1,1])f.turned(s*w,0,-d/2,s*PI/2).box(I[1],-d/2,d/2,1.6,10.5,-.2,0,'k');for(let i=0;i<5;i++){const u=-32+i*16;f.box(D,u-2.6,u+2.6,2,8,0,.1,'k');for(const s of [-1,1])f.box(paint('timber',0x8c3f2c),u+s*4-1.3,u+s*4+1.3,1.9,8,.1,.25,'k')}
 const roof=(u0:number,u1:number,v:number,r:number,o0:number,o1:number,cols:M[])=>{const mid=(o0+o1)/2;for(const s of [-1,1])sheets(b,(u,q)=>{const x=s>0?u0+(u1-u0)*u:u1-(u1-u0)*u,o=s>0?o1:o0;return f.at(x,v+r*q,o+(mid-o)*q)},low?20:52,1,cols,true,s+v);for(const x of [u0+1.2,u1-1.2])b.tri(I[2],...(x>0?[f.at(x,v,o1),f.at(x,v,o0),f.at(x,v+r,mid)]:[f.at(x,v,o0),f.at(x,v,o1),f.at(x,v+r,mid)]) as [P3,P3,P3])};roof(-w-1.5,w+1.5,10.3,7.4,-d-1.5,1.8,[...I,...R]);f.box(I[0],-w*.8,w*.8,15,18.6,-d/2-3,-d/2+3,'b');roof(-w*.8-1,w*.8+1,18.4,3,-d/2-4.2,-d/2+4.2,[...R,I[4]])
 for(let i=0;i<4;i++){const p=f.at(-60-i*11,0,-10);b.turn(I[i%3],p[0],p[2],[[4.8,-2],[4.8,24],[4.9,24.2],[1,28],[0,28.4]],low?10:22);for(let v=3;v<24;v+=3)b.turn(P.zinc(),p[0],p[2],[[4.82,v],[4.92,v+.1],[4.82,v+.2]],low?8:18)}b.bar(P.zinc(),f.at(-56,30,-10),f.at(-98,30,-10),1.4,1.6);b.bar(P.zinc(),f.at(-54,0,-6),f.at(-56,30,-10),1.2,1.2)
 far(root,b,'Woolshed',1.3,1.2)
 const h=(x:number,z:number)=>{const a=ripple(x*.006+3,z*.006),c=ripple(x*.021,z*.021),e=ripple(x*.06,z*.06);return (62*ease(.34,.42,a+.14*(c-.5)+.05*(e-.5))+58*ease(.55,.60,a+.1*(c-.5)+.05*(e-.5))+14*c)*ease(540,640,z)*ease(1080,940,z)*ease(-980,-820,x)*ease(980,820,x)-3}
 massif(root,sandstone(1.5,2.6,{bed:7,light:0xdc9a5e,deep:0x9c5333}),{x0:-1000,x1:1000,z0:530,z1:1090,nx:low?90:230,nz:low?20:52,h,name:'Ranges behind'});hills(root,{name:'Gum forest',h:24,z:420,k:3,murk:1.5,low,wave:4.4,seed:53,cloth:['#b98f55','#c79d5c','#a5824c','#8c8450'],wood:['#5b6b48','#6b7a52','#4d5d40','#7d8a60'],trees:9000})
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
 const {k,end}=begin(m,()=>1,2621),{b,r}=k,low=m.low,land=group(m.sc);land.name='The harbour';arch(land,low);shells(land,low);boats(land,low);towers(land,city(),{murk:1.8,k:1.9,lit:0,name:'City across the water'});outback(land,low)
 mound(land,strand({sand:0xc8824a,sand2:0xb36a3a,grass:0xc7a75c,grass2:0xdcc27c,cover:.52,rib:7}),{x0:49,x1:154,z0:-104,z1:80,nx:low?36:84,nz:low?60:120,h:land_,name:'Ochre paddock'})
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
 land:{quay:-95.6,keep:(x,z)=>!(z<-60)&&!(x>46&&x<170&&z<84)&&!(x<-44&&x>-82&&abs(z)<70)&&!(z>112&&z<190&&abs(x-10)<110),
  plants:[...[[-70,-84,21],[-60,-88,18],[-36,-86,20],[-52,-84,16],[-80,-74,23],[-25.6,-93.4,15],[35.6,-92.6,19],[41,-94,14]].map(([x,z,h],i)=>gum(x,z,h,i)),...[[64,-68,20],[78,-44,22],[84,-26,21],[100,-34,24],[72,6,20],[86,14,23],[64,30,19],[80,40,22],[98,6,24],[106,-62,25],[112,-84,22],[96,-88,21],[120,-40,26],[68,52,20]].map(([x,z,h],i)=>gum(x,z,h,i+9))]}
}
