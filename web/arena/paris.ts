// Paris, in the great nave. At the far end two flights of iron curl down from
// the gallery to the sand around a tall blue vase. Opal globes burn along the
// gallery and hang in the vault, and through the glass stands the tower.
import * as T from 'three'
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {Body,type P3} from './body'
import {begin,type Work} from './parts'
import type {Setting} from './places'
import {aired} from './sward'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,round,max,floor}=Math
const green=()=>paint('steel',0x5f8470),deep=()=>paint('steel',0x36544a),gilt=()=>paint('zinc',0xd3ab58),stone=()=>paint('stone',0xddd2b6),opal=()=>paint('glass',0xf7f1e0)
const gallery=10.45,face=-76.95

// ---------------------------------------------------------------- the stair
// Middle line of the right-hand flight in plan, from the landing to the sand.
const plan=new T.CatmullRomCurve3([[3.3,-75.2],[5.7,-74.9],[8.0,-73.0],[8.7,-70.2],[7.9,-67.3],[5.9,-65.2],[4.1,-63.9]].map(([x,z])=>new T.Vector3(x,0,z)),false,'catmullrom',.5)
type Rung={x:number,z:number,y:number,nx:number,nz:number}
function rungs(n:number,s:number):Rung[]{return Array.from({length:n+1},(_,i)=>{const t=i/n,p=plan.getPointAt(t),d=plan.getTangentAt(t);return {x:s*p.x,z:p.z,y:gallery-(gallery-.12)*t,nx:s*-d.z,nz:d.x}})}
function stair(k:Work,low:boolean){
 const {b}=k,G=green(),D=deep(),O=gilt(),S=stone(),w=1.45
 for(const s of [-1,1]){
  const n=low?30:60,q=rungs(n,s),P=(i:number,o:number,y=0):P3=>[q[i].x+q[i].nx*o,q[i].y+y,q[i].z+q[i].nz*o]
  for(let i=0;i<n;i++){
   // Treads of oak on cast risers pierced like lace.
   const A=P(i,-w),B=P(i,w),C=P(i+1,w),E=P(i+1,-w),y=q[i+1].y,U=(p:P3,v:number):P3=>[p[0],v,p[2]],tread=[U(A,y),U(B,y),U(C,y),U(E,y)] as P3[],under=tread.map(p=>U(p,y-.06));const up=s>0?tread:[...tread].reverse(),dn=s>0?[...under].reverse():under;b.quad(paint('timber',0x9a7750),up[3],up[2],up[1],up[0]);b.quad(D,dn[3],dn[2],dn[1],dn[0]);b.leaf(D,U(A,y),U(B,y),U(B,q[i].y-.05),U(A,q[i].y-.05))
   for(const o of [-w,w]){const a=P(i,o),c=P(i+1,o);b.bar(G,[a[0],a[1]-.16,a[2]],[c[0],c[1]-.16,c[2]],.09,.52,false);b.bar(O,[a[0],a[1]+.09,a[2]],[c[0],c[1]+.09,c[2]],.13,.05,false);b.pipe(D,[[a[0],a[1]+1.12,a[2]],[c[0],c[1]+1.12,c[2]]],.055,low?4:6);b.pipe(G,[[a[0],a[1]+.3,a[2]],[c[0],c[1]+.3,c[2]]],.03,4)
    // The balustrade grows like a plant: a stem, a leaf on either side of it, a bud.
    if(i%2===0){b.pipe(G,[[a[0],a[1]+.1,a[2]],[a[0],a[1]+1.1,a[2]]],.026,4);if(i+2<=n){const e=P(i+2,o),L=(t:number,v:number):P3=>[a[0]+(e[0]-a[0])*t,a[1]+(e[1]-a[1])*t+v,a[2]+(e[2]-a[2])*t];b.pipe(G,[L(0,.34),L(.22,.5),L(.55,.72),L(.84,.82),L(.9,.98),L(.66,1.02),L(.58,.88)],.026,low?3:5,.014);if(!low){b.pipe(G,[L(1,.34),L(.8,.42),L(.62,.36),L(.6,.5),L(.72,.54)],.02,4,.012);b.turn(O,L(.5,0)[0],L(.5,0)[2],[[0,L(.5,.66)[1]],[.055,L(.5,.72)[1]],[0,L(.5,.8)[1]]],5)}}}}
  }
  // Newel at the foot: a lamp stem with three opal globes.
  for(const o of [-w,w]){const a=P(n,o);newel(b,a[0],0,a[2]+.15,low)}
  // Columns of three stems carry the turn, with branches that open under the flight.
  for(const t of [.3,.58]){const i=round(t*n),c=q[i],h=c.y-.45;b.turn(S,c.x,c.z,[[.62,0],[.62,.35],[.46,.5],[.46,.62]],low?8:16);for(let j=0;j<3;j++){const a=j*2*PI/3+t;b.pipe(G,[[c.x+.24*cos(a),.6,c.z+.24*sin(a)],[c.x+.15*cos(a),h*.4,c.z+.15*sin(a)],[c.x+.18*cos(a),h*.72,c.z+.18*sin(a)],[c.x+.55*cos(a),h*.92,c.z+.55*sin(a)],[c.x+1.15*cos(a),h,c.z+1.15*sin(a)]],.1,low?5:8,.06)}for(const y of [.72,h*.4,h*.7])b.turn(O,c.x,c.z,[[.3,y-.05],[.34,y],[.3,y+.05]],low?8:14)}
 }
 // The landing before the gallery, on four columns, its front bowed out.
 const n=low?10:22,front=(t:number):P3=>[-4.7+9.4*t,gallery,-73.75+.55*sin(PI*t)];for(let i=0;i<n;i++){const a=front(i/n),c=front((i+1)/n);b.quad(paint('timber',0x9a7750),[a[0],gallery,a[2]],[c[0],gallery,c[2]],[c[0],gallery,face-.3],[a[0],gallery,face-.3]);b.quad(D,[c[0],gallery-.3,c[2]],[a[0],gallery-.3,a[2]],[a[0],gallery-.3,face-.3],[c[0],gallery-.3,face-.3]);b.quad(G,[a[0],gallery-.5,a[2]],[c[0],gallery-.5,c[2]],[c[0],gallery+.05,c[2]],[a[0],gallery+.05,a[2]]);b.bar(O,[a[0],gallery+.02,a[2]+.03],[c[0],gallery+.02,c[2]+.03],.1,.07,false)}
 const m=low?8:16,r0=.22,r1=.78;for(let i=0;i<=m;i++){const a=front(r0+(r1-r0)*i/m);b.pipe(G,[[a[0],gallery,a[2]],[a[0],gallery+1.1,a[2]]],.026,4);if(i<m){const c=front(r0+(r1-r0)*(i+1)/m),L=(t:number,v:number):P3=>[a[0]+(c[0]-a[0])*t,gallery+v,a[2]+(c[2]-a[2])*t];b.pipe(D,[L(0,1.12),L(1,1.12)],.055,5);b.pipe(G,[L(0,.25),L(1,.25)],.03,4);for(const e of [0,1])b.pipe(G,[L(e,.3),L(e?.75:.25,.5),L(e?.6:.4,.8),L(e?.85:.15,.98)],.024,low?3:5,.014);b.turn(O,L(.5,0)[0],L(.5,0)[2],[[0,gallery+.72],[.07,gallery+.82],[0,gallery+.98]],5)}}
 for(const x of [-4.1,-1.9,1.9,4.1]){const z=-74.4;b.turn(S,x,z,[[.5,0],[.5,.4],[.36,.55]],low?8:14);b.turn(G,x,z,[[.24,.55],[.17,1.2],[.14,7.8],[.2,8.1],[.17,8.3],[.42,gallery-.3]],low?8:14);for(const y of [1.1,8.05])b.turn(O,x,z,[[.2,y-.05],[.25,y],[.2,y+.05]],low?8:14);for(const s of [-1,1])b.pipe(G,[[x,7.6,z],[x+s*.3,8.7,z],[x+s*.75,9.4,z],[x+s*1.05,gallery-.45,z]],.06,low?4:6,.035)}
 // An arch of iron vines between the inner columns frames the way to the stables.
 b.pipe(G,Array.from({length:low?9:19},(_,i)=>{const a=PI*i/(low?8:18);return [-1.75*cos(a),6.2+1.9*sin(a),-74.4] as P3}),.08,low?4:7)
}
function newel(b:Body,x:number,y:number,z:number,low:boolean){
 const D=deep(),O=gilt();b.turn(stone(),x,z,[[.34,y],[.34,y+.3],[.26,y+.36],[.26,y+.42]],low?8:12);b.turn(D,x,z,[[.2,y+.42],[.13,y+.7],[.08,y+1.2],[.07,y+3],[.12,y+3.1],[.05,y+3.4]],low?6:10);b.turn(O,x,z,[[.1,y+1.2],[.15,y+1.27],[.1,y+1.34]],low?6:10);for(let i=0;i<3;i++){const a=i*2*PI/3+.5,u=x+.42*cos(a),v=z+.42*sin(a);b.pipe(D,[[x,y+2.7,z],[x+.25*cos(a),y+2.75,z+.25*sin(a)],[u,y+3.05,v]],.026,4);globe(b,u,y+3.25,v,.19,low)}globe(b,x,y+3.66,z,.24,low)
}
const globe=(b:Body,x:number,y:number,z:number,r:number,low:boolean)=>{const n=low?4:7;b.turn(opal(),x,z,Array.from({length:n+1},(_,i)=>{const a=-PI/2+PI*i/n;return [max(0,r*cos(a)),y+r*sin(a)]}),low?7:12)}
// Porcelain as tall as two people, deep blue with bands of gold, on a plinth, in a bed of ferns and white hydrangeas.
function vase(b:Body,r:()=>number,low:boolean){
 const z=-69.4,B=paint('steel',0x1c3f86),W=paint('render',0xf6f2e8),O=gilt(),n=low?14:28;b.slab(stone(),0,.45,z,2.4,.9,2.4,'b');b.slab(stone(),0,.98,z,2.7,.16,2.7);b.slab(stone(),0,1.55,z,1.7,1,1.7,'b')
 const Y=2.05,row=(p:number[][])=>p.map(([q,h])=>[q,Y+h]);b.turn(O,0,z,row([[.62,0],[.62,.12],[.36,.3],[.3,.46]]),n);b.turn(B,0,z,row([[.3,.46],[.62,.8],[1.05,1.5],[1.22,2.2]]),n);b.turn(W,0,z,row([[1.22,2.2],[1.24,2.6],[1.18,3.1]]),n);b.turn(B,0,z,row([[1.18,3.1],[.9,3.6],[.52,3.95],[.44,4.4],[.5,4.8]]),n);b.turn(O,0,z,row([[.5,4.8],[.74,5.05],[.76,5.12],[.6,5.12],[.42,4.7]]),n);for(const [q,h] of [[1.235,2.2],[1.2,3.1],[.47,4.1],[.68,.9]])b.turn(O,0,z,row([[q,h-.05],[q+.05,h],[q,h+.05]]),n)
 for(const s of [-1,1])b.pipe(O,[[s*1.0,Y+3.45,z],[s*1.5,Y+3.7,z],[s*1.55,Y+4.3,z],[s*1.0,Y+4.6,z],[s*.5,Y+4.35,z]],.07,low?5:8)
 const leaf=[0x35582f,0x43693a,0x2c4a29].map(c=>paint('fibre',c)),bloom=[0xf4f1e6,0xe9e6d6,0xcfd9ea].map(c=>paint('fibre',c));for(let i=0,c=low?70:330;i<c;i++){const a=r()*2*PI,q=1.7+2.6*r(),x=q*cos(a)*1.1,Z=z+q*sin(a)*.95,h=.5+.6*r()*(1.2-q/5),t=r()*6.3,l=.35+.35*r();if(Z>-63.9)continue;b.leaf(leaf[i%3],[x-.09*sin(t),.1,Z+.09*cos(t)],[x+.09*sin(t),.1,Z-.09*cos(t)],[x+l*cos(t)+.05*sin(t),h,Z+l*sin(t)-.05*cos(t)],[x+l*cos(t)-.05*sin(t),h,Z+l*sin(t)+.05*cos(t)]);if(i%4===0)b.turn(bloom[i%3],x,Z,[[0,h-.08],[.17,h+.03],[.15,h+.16],[0,h+.24]],low?5:8)}
}

// ---------------------------------------------------------------- lamps, silk
function gallerylamps(b:Body,low:boolean){
 // One bracket with a pair of globes on every pier, as the arcade places them.
 for(const [side,half,n] of [[0,63,14],[1,78,18],[2,63,14],[3,78,18]]){const d=side%2?63:78,a=side*PI/2,at=(u:number,y:number,o:number):P3=>[-(d-o)*sin(a)+u*cos(a),y,-(d-o)*cos(a)-u*sin(a)];for(let j=1;j<n;j++){const u=-half+j*2*half/n;if(!side&&abs(u)<6)continue;b.pipe(deep(),[at(u,12.7,.75),at(u,12.55,1.3),at(u,12.85,1.6)],.045,low?4:6);b.pipe(deep(),[at(u-.5,13.05,1.6),at(u-.3,12.8,1.6),at(u+.3,12.8,1.6),at(u+.5,13.05,1.6)],.03,4);for(const s of [-.5,.5]){const p=at(u+s,13.3,1.6);globe(b,...p,.27,low)}}}
 // Great paper lanterns float under the vault.
 for(const [x,y,z,r] of [[-24,20.5,-40,1.7],[25,22.5,-46,2.1],[-29,23,-6,2],[30,20.8,-2,1.6],[-23,21.5,34,1.7],[27,23.5,36,2],[-6,26,-58,1.5],[9,24.5,52,1.5]]){const n=low?6:10;b.turn(paint('canvas',0xfbf6e8),x,z,Array.from({length:n+1},(_,i)=>{const a=-PI/2+PI*i/n;return [max(0,r*cos(a)),y+r*.94*sin(a)]}),low?12:24);if(!low)for(let i=1;i<n;i++){const a=-PI/2+PI*i/n;b.turn(paint('timber',0xcdbf9f),x,z,[[r*cos(a)+.012,y+r*.94*sin(a)-.018],[r*cos(a)+.012,y+r*.94*sin(a)+.018]],24)}b.pipe(paint('steel',0x3b463f),[[x,y+r*.9,z],[x,18+18*Math.sqrt(1-(x/68)**2)-.5,z]],.02,4)}
}
function silk(b:Body,x:number,low:boolean){
 // Three lengths of silk from the girder to the rail, moved by the draught of the nave.
 const n=low?6:16,m=low?6:12,w=4.6,top=17.1,h=6.6,z=(u:number,v:number)=>face+1.55+.16*sin(u*9+v*2+x)*(.3+v)+.1*sin(v*5+u*3);for(let i=0;i<m;i++)for(let j=0;j<n;j++){const P=(a:number,c:number):P3=>[x-w/2+w*a,top-h*c,z(a,c)];b.leaf(paint('canvas',[0x22438f,0xf3efe4,0xc0292f][floor(3*i/m)]),P(i/m,(j+1)/n),P((i+1)/m,(j+1)/n),P((i+1)/m,j/n),P(i/m,j/n),[0,1,0])}b.pipe(gilt(),[[x-w/2-.25,top+.05,face+1.55],[x+w/2+.25,top+.05,face+1.55]],.07,6)
}

// ---------------------------------------------------------------- the tower
// Iron lattice, drawn from its proportions: four legs that lean together in
// the curve of the wind, three platforms, an arch between the feet.
function tower(root:T.Group,low:boolean){
 const g=group(root),b=new Body(),M=paint('steel',0x5d5040),S=.58,[X,Z]=[(-30+900*sin(22.6*PI/180)),66-900*cos(22.6*PI/180)],yaw=.5,H=300,half=(y:number)=>y<57?62.5-29*(y/57)**.9:y<115?33.5-14.5*((y-57)/58)**.92:max(2.4,19*Math.exp(-(y-115)/70)-.2),leg=(y:number)=>y<57?12.8-3*y/57:y<=115?9.6-3.6*(y-57)/58:0
 const at=(x:number,y:number,z:number):P3=>[X+S*(x*cos(yaw)+z*sin(yaw)),S*y,Z+S*(-x*sin(yaw)+z*cos(yaw))],bar=(a:P3,c:P3,t:number)=>b.bar(M,a,c,t*S,t*S,false)
 const levels=[0,10,20,30,39,48,57,67,77,87,97,106,115];for(let i=1;i<levels.length;i++){const y=levels[i-1],Y=levels[i];for(const s of [-1,1])for(const t of [-1,1]){const c=(v:number,a:number,e:number):P3=>at(s*(half(v)-a*leg(v)*2),v,t*(half(v)-e*leg(v)*2));for(const [a,e] of [[0,0],[1,0],[0,1],[1,1]])bar(c(y,a,e),c(Y,a,e),2.4);for(const [p,q] of [[[0,0],[1,0]],[[0,0],[0,1]],[[1,1],[1,0]],[[1,1],[0,1]]]){bar(c(y,p[0],p[1]),c(Y,q[0],q[1]),1.1);bar(c(y,q[0],q[1]),c(Y,p[0],p[1]),1.1);bar(c(Y,p[0],p[1]),c(Y,q[0],q[1]),1.2)}}}
 for(let i=0,n=low?12:22;i<n;i++){const y=115+(H-24-115)*(i/n)**.96,Y=115+(H-24-115)*((i+1)/n)**.96;for(let q=0;q<4;q++){const c=(v:number,e:number):P3=>{const r=half(v),a=(q+e)*PI/2+PI/4;return at(r*1.414*sin(a),v,r*1.414*cos(a))};bar(c(y,0),c(Y,0),2.6);bar(c(y,0),c(Y,1),1.1);bar(c(y,1),c(Y,0),1.1);bar(c(Y,0),c(Y,1),1.1);bar(c(y,.5),c(Y,.5),1)}}
 for(const [y,o,h] of [[57,4,7],[115,3,5.5],[H-24,3.2,7]]){const r=(half(y)+o);for(let q=0;q<4;q++){const c=(e:number,v:number):P3=>{const a=q*PI/2,u=(e*2-1)*r;return at(u*cos(a)+r*sin(a),v,-u*sin(a)+r*cos(a))};b.leaf(M,c(0,y-h*.4),c(1,y-h*.4),c(1,y+h*.6),c(0,y+h*.6))}}
 for(let q=0;q<4;q++)for(let i=0,n=low?8:16;i<n;i++){const a=q*PI/2,p=(j:number,k:number):P3=>{const t=PI*j/n,u=-(37+k)*cos(t),v=8+(33+k)*sin(t),r=half(v)-1;return at(u*cos(a)+r*sin(a),v,-u*sin(a)+r*cos(a))};bar(p(i,0),p(i+1,0),1.8);bar(p(i,4.5),p(i+1,4.5),1.4);bar(p(i,0),p(i+1,4.5),.9)}
 b.turn(M,X,Z,[[4.2*S,(H-22)*S],[4.2*S,(H-12)*S],[2.6*S,(H-8)*S],[1.4*S,H*S],[.9*S,(H+22)*S],[.1*S,(H+30)*S]],8);b.into(g);settle(g,{cast:false});aired(g,1.3,1.2);g.name='Iron tower'
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,131),{b,r}=k,low=m.low;stair(k,low);vase(b,r,low);gallerylamps(b,low);for(const x of [-9.0,9.0])silk(b,x,low);tower(group(m.sc),low)
 // Guests on the landing and down both flights.
 for(let i=0,n=low?4:11;i<n;i++)k.person(-3.6+7.2*r(),gallery+.02,-74.5-1.6*r(),false,(r()-.5));for(const s of [-1,1]){const q=rungs(40,s);for(let i=0,n=low?4:9;i<n;i++){const p=q[4+floor(33*r())],o=(r()<.5?-1:1)*(.5+.5*r());k.person(p.x+p.nx*o,p.y+.02,p.z+p.nz*o,false,s*-.5*r())}}
 const root=end();root.name='Iron stair';return root
}
export const paris:Setting={build}
