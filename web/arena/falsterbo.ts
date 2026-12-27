// Falsterbo, on the last spit of sand before the Baltic. A white lighthouse
// with two red bands stands on the dune at the end of the ring, bathing huts
// run along the crest, each in its own colour. A low red stand with white
// trim carries a roof of living turf. Far out the long bridge, sails and
// windmills in the sea; behind the gate a post mill on the heath.
import * as T from 'three'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {ridge as hills,stand as far} from './behind'
import {Body,type P3} from './body'
import {Face,bracket,courses,gable,turning} from './joinery'
import {washed} from './lived'
import {ball,beneath,covered,pool,sash,shadeOf,swell,type Lift,type Shape} from './masonry'
import {P,begin,fence,type Work} from './parts'
import type {Setting} from './places'
import {aired,ease,mound,ripple,strand,turfed} from './sward'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,hypot,max,min,round,floor}=Math
const falu=()=>paint('timber',0xa23a2a),white=()=>paint('timber',0xf7f4ea),tar=()=>paint('timber',0x3a3d40),glass=()=>paint('glass',0x3b4b54),clay=()=>[0xb0573c,0xbb6345,0xa34e35].map(c=>paint('brick',c)),stone=()=>paint('stone',0xb3aea2)

// ---------------------------------------------------------------- the stand
const shape:Shape={eave:[9.0,-1.8],ridge:[13.4,-11],tail:[8.8,-19.6]},half0=57.75
function stand(m:Making){
 const low=m.low,W=white(),R=falu(),L=half0+1.1,u=beneath(shape),root=covered(m,{shape,tiles:tar(),lining:W,beam:paint('timber',0xe9e2d0),trim:W,wall:R,stone:paint('timber',0xb9a78c),bays:11,seed:1801,front:-3.05,
  // Planks, birch bark, then turf. A log pinned along the eave holds it back.
  cover({b},a,c,d,e){b.quad(paint('timber',0xefe8d6),e,d,c,a,[1,0,0]);const up=(p:P3,y:number):P3=>[p[0],p[1]+y,p[2]];b.quad(paint('timber',0x5c4a38),up(a,0),up(c,0),up(c,.24),up(a,.24));b.bar(W,up(a,-.06),up(c,-.06),.08,.34);b.bar(paint('timber',0x8a7355),up(a,.36),up(c,.36),.2,.2)},
  post({b},x,top,z,i){const f=new Face(b,x,0,z);f.box(stone(),-.3,.3,0,.4,-.3,.3,'b');f.box(W,-.15,.15,.4,top,-.15,.15,'tb');f.box(W,-.22,.22,2.5,2.66,-.22,.22);f.box(W,-.24,.24,top-.3,top,-.24,.24);for(const s of [-1,1])if(i+s>=0&&i+s<=11)bracket(b,W,[x,6.7,z],[x+s*1.9,top+.03,z],.06,low?4:8);bracket(b,W,[x,6.7,z],[x,top+.05,z-1.8],.05,low?4:6)},
  back(k,inner,outer,half,top){inner.boards(R,-half,half,6.96,top+.3,0,low?.5:.19);outer.boards(R,-half,half,0,top+.3,0,low?.6:.24);for(let i=0;i<=22;i++)for(const q of [inner,outer])q.box(W,-half+i*half/11-.08,-half+i*half/11+.08,q===inner?6.96:0,top+.3,0,.07,'ktb');for(let i=0;i<22;i++){const c=-half+(i+.5)*half/11;if(i%3!==1)inner.window(k,c,7.6,1.9,.95,{frame:W,bars:[4,1],sill:false,out:.05});outer.window(k,c,i%2?1.1:4.9,1.7,1.5,{frame:W,bars:[3,2]})}},
  dress(k,f,half){
   const {b}=k;f.valance(W,-half,half,8.86,-1.86,.52,.36,low)
   // A veranda with small panes in the middle, two gables beside it.
   for(const [x,h,r] of [[-31.5,4.6,3.7],[0,6.2,4.8],[31.5,4.6,3.7]]){const g=new Face(b,x,0,-2.1),v=8.75;gable(g,{u0:-h,u1:h,v,rise:r,deep:8.2,over:.6,tiles:tar(),trim:W,wall:R,under:W,step:.8});const n=x?3:5;for(let i=0;i<n;i++){const c=(i-(n-1)/2)*1.35,H=max(.7,min(1.7,r*(1-abs(c)/h)-.95));g.window(k,c,v+.5,1.05,H,{frame:W,bars:[2,2],sill:false,out:.05})}g.box(W,-h,h,v-.12,v+.14,0,.1,'k');b.bar(W,g.at(0,v+r-.2,.75),g.at(0,v+r+1.1,.75),.1,.1);b.turn(paint('zinc',0xc9a357),...((p:P3)=>[p[0],p[2]] as [number,number])(g.at(0,0,.75)),[[0,v+r+1],[.13,v+r+1.15],[0,v+r+1.3]],8)}
   // Lamps of a harbour, and life buoys on the pillars.
   for(let i=1;i<11;i++){const x=-half+i*2*half/11;if(i%2){for(let j=0,n=low?8:16;j<n;j++){const q=(a:number):P3=>[x+.36*cos(a),5.2+.36*sin(a),-2.82];b.pipe(paint('steel',j*4/n%1<.5?0xe8e4d8:0xd2452e),[q(2*PI*j/n),q(2*PI*(j+1)/n)],.085,low?4:6)}}}
  }})
 // The turf itself: a skin that lies soft over the planks, long at the ridge.
 const nx=low?40:120,nz=low?6:16,p:number[]=[],ix:number[]=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=-L+2*L*i/nx,t=j/nz,z=shape.eave[1]-.1+(shape.tail[1]-shape.eave[1]+.2)*t,e=min(1,min(t,1-t)*12,min(i,nx-i)/1.5),y=u(z)+.2+.2*e+.16*ripple(x*.7,z*.8)*e+.1*ripple(x*2.1,z*2)*e;p.push(x,y,z);if(i&&j){const a=j*(nx+1)+i;ix.push(a-nx-2,a-nx-1,a-1,a-nx-1,a,a-1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const e=new T.Mesh(g,turfed('skane',{wild:.75,bare:0x8c7f4e}));e.name='Roof of turf';e.castShadow=e.receiveShadow=true;root.add(e)
 const T0=new Body();tufts(T0,low?160:900,(r)=>{const x=(r()-.5)*2*(L-.4),q=r(),z=q<.4?shape.ridge[1]+(r()-.5)*.8:q<.7?shape.eave[1]-.3:shape.eave[1]-9*r();return [x,u(z)+.42,z]},.55,7);const h=group(root);T0.into(h);settle(h,{cast:false});h.name='Grass on the roof'
 return root
}
// Blades in bunches, bleached at their tips.
function tufts(b:Body,n:number,at:(r:()=>number)=>P3|undefined,h:number,seed:number,c=[0x8f9a5c,0xb6ad72,0x7c8d52]){
 let s=seed;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<8;i++)r();const m=c.map(x=>paint('canvas',x));for(let i=0;i<n;i++){const o=at(r);if(!o)continue;for(let j=0;j<7;j++){const a=6.283*r(),l=h*(.6+.8*r()),q=.25+.5*r(),w=.045,k=m[floor(r()*3)],e:P3=[o[0]+l*q*cos(a),o[1]+l,o[2]+l*q*sin(a)],A:P3=[o[0]-w*sin(a),o[1]-.1,o[2]+w*cos(a)],B:P3=[o[0]+w*sin(a),o[1]-.1,o[2]-w*cos(a)];b.tri(k,A,B,e,[0,1,0]);b.tri(k,B,A,e,[0,1,0])}}
}

// ---------------------------------------------------------------- dunes
// The wind has blown the crest away in three places. There the saddle looks out over the water.
const low_=(v:number,a:number,b:number)=>ease(a-6,a+3,v)*ease(b+6,b-3,v)
const hollow=(x:number,z:number)=>1-.84*max(low_(x,15,45),low_(x,68,82))*ease(-62,-68,z),hollowE=(z:number)=>1-.8*low_(z,-22,22)
const dune=(x:number,z:number)=>{const w=ripple(x*.09+3,z*.09)-.5,v=ripple(x*.31,z*.31+7)-.5,a=4.4*hollow(x,z)*ease(-65,-77,z)*ease(-110,-95,z)*ease(-66,-50,x)*ease(104,86,x),b=3.1*hollowE(z)*ease(52,62,x)*ease(88,76,x)*ease(70,52,z)*ease(-92,-72,z),c=3.6*ease(26,10,hypot(x+17,(z+96)*1.1)),y=max(a,b)+c;return y<.02?-.4:y*(1+.5*w+.22*v)-.05}
// Linseed paint after some summers of salt and sun: more chalk in it than colour. The last is new wood.
const hues=[0xe8e4d6,0x8fa7b0,0xa8574a,0xd9c48a,0xe9e6da,0x7e9486,0xd8aea2,0x9a9486,0x5f7f93,0xe4dfcf,0xb9674f,0xc7cfc8,0xcdb98c,0xe6e2d4,0x86a2a6,0xb0aa9b,0xd2ad76]
// A hut no wider than its two doors, its gable to the ring, a step of sleepers before it.
function hut(b:Body,x:number,z:number,yaw:number,i:number,low:boolean,s=1){
 const y=dune(x,z),f=new Face(b,x,y,z,yaw),m=paint('timber',hues[i%hues.length]),W=white(),w=1.75*s,h=(3.0+.35*sin(i*2.3))*s,d=3.6*s,r=(1.35+.2*sin(i*1.7))*s,V=hues[i%hues.length]>=0xe00000?paint('timber',[0x5b7f94,0xa1503f,0x6d8a7a][i%3]):W
 f.box(paint('timber',0x7a6a54),-w,w,-1.6,.28*s,-d,.9*s,'b');for(const k of [1,2,3])f.turned(k===1?w:k===3?-w:0,.28*s,k===2?-d:-d/2,k*PI/2).boards(m,k===2?-w:-d/2,k===2?w:d/2,0,h,0,low?.8:.26)
 const g=new Face(b,...f.at(0,.28*s,0),yaw),half=w,top=(u:number)=>h+r*(1-abs(u)/half);g.boards(m,-w,w,0,h,0,low?.8:.2);gable(g,{u0:-w,u1:w,v:h,rise:r,deep:d,over:.26*s,tiles:i%3?tar():m,trim:W,wall:m,under:W,step:.9});for(const q of [-1,1])g.box(W,q*w-.08*s,q*w+.08*s,0,h,-.02,.07,'kb');void top
 // Doors in planks; every third hut has them in stripes.
 const D=.62*w;if(i%3===0){for(let j=0;j<6;j++)g.box(j%2?W:V===W?m:V,-D+j*D/3,-D+(j+1)*D/3,.05,2.1*s,.05,.11,'k')}else for(const q of [-1,1]){g.box(V,q*D/2-D/2+.02,q*D/2+D/2-.02,.05,2.1*s,.04,.1,'k');b.bar(i%2?m:V,g.at(q*D/2-D/2+.1,.3,.12),g.at(q*D/2+D/2-.1,1.9*s,.12),.03,.13)}g.box(W,-D-.09,D+.09,2.1*s,2.22*s,.02,.14,'k');b.turn(paint('steel',i%2?0xd2452e:0xf4f1e6),...((p:P3)=>[p[0],p[2]] as [number,number])(g.at(0,0,.1)),[[.02,g.y+h+.12],[.24*s,g.y+h+.3],[.02,g.y+h+.52*s]],low?6:12)
}

// ---------------------------------------------------------------- lighthouse
function light(root:T.Object3D,low:boolean){
 const b=new Body(),x=-17,z=-97,y=dune(x,z)-.6,W=paint('render',0xfbf8ef),R=paint('render',0xc63a2c),K=paint('steel',0x23282b),n=low?16:36,H=33,r=(v:number)=>5.0-1.75*v/H-.55*sin(PI*min(1,v/H))*.5,at=(v:number)=>y+v
 b.turn(stone(),x,z,[[6.6,at(-2)],[6.6,at(1)],[6.2,at(1.2)],[5.3,at(1.2)]],n);const S=low?10:22;for(let i=0;i<S;i++){const v0=1.2+(H-1.2)*i/S,v1=1.2+(H-1.2)*(i+1)/S,q=(v0+v1)/2/H;b.turn(q>.30&&q<.48||q>.68&&q<.86?R:W,x,z,[[r(v0),at(v0)],[r(v1),at(v1)]],n)}
 // Windows climb with the stair; a door under a small pediment.
 for(let i=0;i<7;i++){const v=5.5+i*3.9,a=-.55+i*.42,f=new Face(b,x+r(v+.8)*sin(a),0,z+r(v+.8)*cos(a),a);f.box(W,-.75,.75,at(v-.25),at(v+2.0),-.5,.14,'k');f.box(glass(),-.45,.45,at(v),at(v+1.6),.14,.17,'k');f.box(W,-.04,.04,at(v),at(v+1.6),.17,.21,'k');f.box(W,-.45,.45,at(v+.8),at(v+.88),.17,.21,'k')}
 {const a=.35,f=new Face(b,x+4.95*sin(a),0,z+4.95*cos(a),a);f.box(W,-1.3,1.3,at(1),at(4.6),-.6,.3,'k');f.box(paint('timber',0x2c5a86),-.8,.8,at(1.2),at(3.9),.3,.36,'k');b.tri(W,f.at(-1.6,at(4.6),.34),f.at(1.6,at(4.6),.34),f.at(0,at(5.6),.34))}
 // The gallery on brackets, the lantern with its bars and the great lens, a cap with a vane.
 b.turn(W,x,z,[[r(H),at(H)],[3.7,at(H+.7)],[4.9,at(H+1.3)],[4.9,at(H+1.6)],[0,at(H+1.62)]],n);for(let i=0;i<16;i++){const a=2*PI*i/16;b.bar(W,[x+3.2*sin(a),at(H-.9),z+3.2*cos(a)],[x+4.6*sin(a),at(H+1.2),z+4.6*cos(a)],.18,.3,false)}
 const q=low?16:32,G=(a:number,v:number):P3=>[x+4.75*sin(a),at(v),z+4.75*cos(a)];for(let i=0;i<q;i++){const a=2*PI*i/q,c=2*PI*(i+1)/q;b.pipe(K,[G(a,H+1.6),G(a,H+2.8)],.05,4);for(const v of [2.1,2.45,2.82])b.bar(K,G(a,H+v),G(c,H+v),.07,.07,false)}
 b.turn(W,x,z,[[2.7,at(H+1.6)],[2.7,at(H+2.7)],[2.9,at(H+2.8)]],n);b.turn(paint('glass',0x9fc0c8),x,z,[[2.55,at(H+2.8)],[2.55,at(H+5.9)]],low?10:20);for(let i=0;i<10;i++){const a=2*PI*i/10;b.pipe(K,[[x+2.6*sin(a),at(H+2.8),z+2.6*cos(a)],[x+2.6*sin(a),at(H+5.9),z+2.6*cos(a)]],.07,4)}b.pipe(K,Array.from({length:21},(_,i)=>{const a=i*PI/10;return [x+2.62*sin(a),at(H+4.3),z+2.62*cos(a)] as P3}),.06,4);b.turn(paint('glass',0xfff0c8),x,z,[[.3,at(H+3)],[1.3,at(H+3.6)],[1.5,at(H+4.4)],[1.3,at(H+5.2)],[.3,at(H+5.8)]],10)
 b.turn(R,x,z,[[3.2,at(H+5.8)],[3.2,at(H+6.1)],[2.7,at(H+6.9)],[1.7,at(H+7.9)],[.5,at(H+8.5)],[.35,at(H+9)]],n);ball(b,paint('zinc',0xd2a84e),x,at(H+9.3),z,.45,8);b.pipe(K,[[x,at(H+9),z],[x,at(H+12),z]],.06,4);b.bar(K,[x-.8,at(H+11.2),z],[x+1.1,at(H+11.2),z],.05,.3)
 // The keeper's house: yellow brick, white windows, red pantiles.
 const f=new Face(b,x+17,dune(x+17,z+4)-.5,z+3,-.06),B=paint('brick',0xd6b277),T0=clay(),w=10,d=8;f.box(stone(),-w-.2,w+.2,-1.6,.6,-d-.2,.2,'b');f.box(B,-w,w,.6,4.6,-d,0,'bt');f.box(white(),-w-.2,w+.2,4.3,4.6,-d-.2,.25);for(let i=0;i<6;i++){const u=-w+1.9+i*3.25;if(i===3){f.box(white(),u-.85,u+.85,.6,3.7,0,.12,'k');f.box(paint('timber',0x2c5a86),-.6+u,.6+u,.7,3.3,.12,.18,'k')}else sash(f,u,1.6,1.25,1.9,0,white(),glass(),low,2,3,.14)}
 const e=(u:number,o:number,v:number)=>f.at(u,v,o);courses(b,T0,e(-w-.5,.7,4.3),e(w+.5,.7,4.3),e(w+.5,-d/2,9.2),e(-w-.5,-d/2,9.2),low?1.2:.42,white());courses(b,T0,e(w+.5,-d-.7,4.3),e(-w-.5,-d-.7,4.3),e(-w-.5,-d/2,9.2),e(w+.5,-d/2,9.2),low?1.2:.6);for(const s of [-1,1]){b.tri(B,...(s>0?[e(w,0,4.6),e(w,-d,4.6),e(w,-d/2,9)]:[e(-w,-d,4.6),e(-w,0,4.6),e(-w,-d/2,9)]) as [P3,P3,P3]);for(const o of [.7,-d-.7])b.bar(white(),e(s*(w+.52),o,4.25),e(s*(w+.52),-d/2,9.2),.08,.3);f.box(B,s*5.6-.6,s*5.6+.6,7.6,10.8,-d/2-.5,-d/2+.5,'b');f.box(white(),s*5.6-.7,s*5.6+.7,10.5,10.8,-d/2-.6,-d/2+.6)}for(const u of [-5,0,5]){const g=new Face(b,...e(u,-1.4,5.6),f.yaw);gable(g,{u0:-1.2,u1:1.2,v:1.4,rise:1,deep:2.6,over:.2,tiles:T0,trim:white(),wall:white(),step:.5});g.box(white(),-1.2,1.2,0,1.4,-1,0,'b');g.box(glass(),-.7,.7,.2,1.2,0,.04,'k');g.box(white(),-.03,.03,.2,1.2,.04,.07,'k')}
 const g=group(root);b.into(g);settle(g);g.name='Lighthouse'
}

// ---------------------------------------------------------------- the sea
const cam=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
const strand_:Lift=[185,1100,37],swellAt=swell(strand_)
function strait(root:T.Object3D,low:boolean){
 // The Sound, grey green under this sky, from the light round to the heath.
 const sound=group(root);for(const [i,[x0,x1,z0,z1]] of [[-420,1600,-1500,-113],[109,1600,-113,420]].entries())pool(sound,{x0,x1,z0,z1,y:.05,colour:0x3c5a60,name:'The Sound '+i,lift:strand_});aired(sound,5,1)
 // The bridge: a long ramp on piers, four masts that carry the middle on fans of cable.
 const b=new Body(),C=paint('concrete',0x808c94),D=paint('steel',0x3f4b53),A=cam(6,1300),B=cam(59,640),L=hypot(B[0]-A[0],B[1]-A[1]),at=(t:number,y:number,o=0):P3=>{const x=A[0]+(B[0]-A[0])*t-(B[1]-A[1])/L*o,z=A[1]+(B[1]-A[1])*t+(B[0]-A[0])/L*o;return [x,y+swellAt(x,z),z]},deck=(t:number)=>9+26*ease(.12,.5,t)*ease(1.02,.62,t),n=low?20:44;for(let i=0;i<n;i++){const s=i/n,t=(i+1)/n;b.bar(C,at(s,deck(s)+2.6),at(t,deck(t)+2.6),9,1.7,false);b.bar(D,at(s,deck(s)),at(t,deck(t)),6,2.6,false);const c=(s+t)/2;if(c<.46||c>.68)b.bar(C,at(s,-3),at(s,deck(s)-1),5,3,false)}
 for(const t of [.505,.625])for(const o of [-8,8]){const H=138;b.bar(C,at(t,-3,o),at(t,H,o*.8),5.6,5.6);if(o>0){b.bar(C,at(t,deck(t)-3,-8),at(t,deck(t)-3,8),3,3);}for(const s of [-1,1])for(let i=1;i<=9;i++)b.bar(paint('steel',0x79858c),at(t,H-4-i*8.6,o*.8),at(t+s*i*.0063,deck(t)+3.6,o*.7),.55,.55,false)}
 far(root,b,'The long bridge',1.5,1.1)
 // A field of windmills in the water, and the boats of the harbour.
 const m=new Body(),W=paint('steel',0xf4f5f2);for(let i=0;i<13;i++){const [x,z]=cam(5.5+i*1.55+.5*sin(i*3),980+70*(i%3)),y0=swellAt(x,z),h=58+y0,a=i*1.7;m.turn(W,x,z,[[1.5,y0-1],[.8,h]],low?5:8);m.slab(W,x,h+.6,z+.4,1.6,1.7,4.6);for(let j=0;j<3;j++){const q=a+j*2.0944;m.bar(W,[x,h+.6,z+3],[x+25*cos(q),h+.6+25*sin(q),z+3],.5,1.5)}}
 for(let i=0;i<15;i++){const [x,z]=cam(6+i*3.4+1.5*sin(i*5),260+230*abs(sin(i*2.7))),h=11+3*sin(i),c=paint('canvas',[0xffffff,0xf6f2e6,0xffffff,0xe9573f,0x3f8fc4][i%5]),t=.25*sin(i*3);const y0=swellAt(x,z);m.bar(W,[x-3.6,y0-.2,z],[x+3.8,y0-.2,z+t],1.9,1);m.pipe(P.zinc(),[[x+.6,y0-.5,z],[x+.6,y0+h,z]],.09,4);m.leaf(c,[x+.5,y0+1.1,z],[x-3.6,y0+1.2,z+.8],[x-1.8,y0+h*.62,z+.5],[x+.5,y0+h-.3,z]);m.leaf(c,[x+3.7,y0+.6,z],[x+.9,y0+1.1,z+.5],[x+.85,y0+h*.72,z+.15],[x+.8,y0+h*.76,z])}
 far(root,m,'Sails',1.3,1)
}
// Behind the gate a mill of tarred shingles on its post, four sails of lath
// that turn, and the stepped gables of the brick church.
function heath(root:T.Object3D,low:boolean){
 const b=new Body(),x=16,z=150,y=9,S=paint('timber',0x74513a),K=paint('timber',0x3f3730),W=white(),f=new Face(b,x,y,z,PI+.16);b.turn(stone(),x,z,[[9,-3],[8.4,5],[7.4,7]],low?10:20);for(let i=0;i<4;i++){const a=i*PI/2+.5;b.bar(K,[x+7*sin(a),7,z+7*cos(a)],[x,y+4,z],.7,.7)}f.box(K,-.7,.7,-3,6,-.7,.7)
 const w=4.6,d=5.8,h=15;for(let i=0;i<4;i++){const [A,D]=i%2?[d,w]:[w,d];new Face(b,f.x,f.y+3,f.z,f.yaw+i*PI/2).boards(S,-A,A,0,h,D,low?1.4:.5)}for(const s of [-1,1])for(const o of [-1,1])f.box(W,s*w-.18,s*w+.18,3,3+h,o*d-.18,o*d+.18)
 gable(new Face(b,...f.at(0,3+h,d),f.yaw),{u0:-w,u1:w,v:0,rise:5,deep:2*d,over:.6,tiles:K,trim:W,wall:S,under:K,step:1});for(const v of [6,11])f.window({glass:new T.Group(),rooms:new T.Group()} as unknown as Work,0,v,1.6,1.8,{frame:W});f.box(glass(),-.8,.8,6,7.8,d,d+.1,'k');f.box(glass(),-.8,.8,11,12.8,d,d+.1,'k')
 const Q=paint('brick',0xa65a42),X=-78,Z=230;b.slab(Q,X,14,Z,11,34,11,'b');b.slab(Q,X+18,6,Z,26,18,11,'b');const T0=clay(),g=new Face(b,X+5,15,Z,PI);courses(b,T0,[X+31.5,14.8,Z-6],[X+5,14.8,Z-6],[X+5,23,Z],[X+31.5,23,Z],1.4);courses(b,T0,[X+5,14.8,Z+6],[X+31.5,14.8,Z+6],[X+31.5,23,Z],[X+5,23,Z],1.4);for(const s of [-1,1])for(let i=0;i<5;i++)b.slab(Q,X,31+i*1.9,Z+s*5,11-2.2*i,1.9,1.2,'b');courses(b,T0,[X-5.6,31,Z-5],[X-5.6,31,Z+5],[X,39,Z+5],[X,39,Z-5],1.4);courses(b,T0,[X+5.6,31,Z+5],[X+5.6,31,Z-5],[X,39,Z-5],[X,39,Z+5],1.4);for(const v of [18,25])for(const u of [-2,2])b.slab(paint('render',0x2f3236),X+u,v,Z-5.55,1.5,4,.2);void g
 for(let i=0;i<9;i++){const u=-46+i*17+3*sin(i*3),q=new Face(b,u,-1,196+6*sin(i*2),PI+.1*sin(i)),c=[0xf4f1e6,0xe7c987,0xf4f1e6,0xd9785a,0xf4f1e6][i%5],l=6.4;q.box(paint('render',c),-l,l,0,4.6,-7,0,'b');courses(b,T0,q.at(-l-.4,4.4,.6),q.at(l+.4,4.4,.6),q.at(l+.4,9.4,-3.5),q.at(-l-.4,9.4,-3.5),1);courses(b,T0,q.at(l+.4,4.4,-7.6),q.at(-l-.4,4.4,-7.6),q.at(-l-.4,9.4,-3.5),q.at(l+.4,9.4,-3.5),1);for(const s of [-1,1])b.tri(paint('render',c),...(s>0?[q.at(l,4.6,0),q.at(l,4.6,-7),q.at(l,9,-3.5)]:[q.at(-l,4.6,-7),q.at(-l,4.6,0),q.at(-l,9,-3.5)]) as [P3,P3,P3]);for(let j=-1;j<2;j++)q.box(glass(),j*3.8-.7,j*3.8+.7,1.4,3.3,0,.08,'k');q.box(Q,2,3.2,7,11,-4,-3)}
 far(root,b,'Mill and church',1.2,1.2)
 const s=new Body();for(let i=0;i<4;i++){const c=cos(i*PI/2),e=sin(i*PI/2),q=(u:number,v:number,o=0):P3=>[u*c-v*e,u*e+v*c,o];s.bar(W,q(0,0),q(13.6,0),.34,.34);s.bar(W,q(3,2.4),q(13.6,2.4),.12,.12);for(let j=0;j<=(low?6:14);j++)s.bar(W,q(3+j*10.6/(low?6:14),0),q(3+j*10.6/(low?6:14),2.4),.1,.1,false);if(i%2===0)s.leaf(paint('canvas',0xefe6cf),q(3.2,.1,-.06),q(13.4,.1,-.06),q(13.4,2.3,-.06),q(3.2,2.3,-.06))}s.bar(K,[0,0,-1.6],[0,0,.6],.8,.8)
 const p=f.at(0,15.4,d+1.5);turning(root,s,p,f.yaw,.42,'Sails of the mill',g2=>{settle(g2,{cast:false})})
 hills(root,{name:'Heath',h:17,z:470,k:4,murk:1.8,low,wave:.7,seed:39,cloth:['#7f8050','#8f8a5a','#85607a','#9a915f','#6f7a48']})
}
// A lifeboat on its trailer, oars and all.
function lifeboat(b:Body,x:number,z:number,yaw:number,low:boolean){
 const f=new Face(b,x,dune(x,z)+.1,z,yaw),W=paint('steel',0xf7f4ea),O=paint('steel',0xe8662e),n=low?8:16,rim=(t:number,v:number):[number,number]=>{const u=-1+2*t;return [u*4.4*(1+.08*v),1.35*(1-abs(u)**2.6)*(.35+.65*v)]};for(let i=0;i<n;i++)for(const s of [-1,1])for(const [m,v0,v1] of [[W,0,.62],[O,.62,1]] as [T.Material,number,number][]){const q=(t:number,v:number)=>{const [u,o]=rim(t,v);return f.at(u,1.1+1.5*v+.5*abs(-1+2*t)**3*v,s*o)};const c:P3[]=[q(i/n,v0),q((i+1)/n,v0),q((i+1)/n,v1),q(i/n,v1)];b.leaf(m,c[0],c[1],c[2],c[3])}for(const u of [-2.4,-.8,.8,2.4])f.box(paint('timber',0xb58a58),u-.16,u+.16,2.25,2.32,-1.15,1.15);b.bar(paint('timber',0xb58a58),f.at(-2.6,2.5,-.4),f.at(2.8,2.5,-.5),.09,.06);for(const u of [-1.4,1.4])for(const s of [-1,1]){const p=f.at(u,.55,s*1.1);b.turn(paint('fibre',0x26282a),p[0],p[2],[[.02,p[1]-.1],[.5,p[1]-.1],[.5,p[1]+.1],[.02,p[1]+.1]],8)}f.box(paint('zinc',0x9aa2a4),-3.4,4.8,.75,.95,-.5,.5)
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,1811),{b,r}=k,low=m.low,land=group(m.sc);land.name='The dune';light(land,low);strait(land,low);heath(land,low)
 mound(land,strand({sand:0xe9d9b4,sand2:0xdcc79a,grass:0x8b9558,grass2:0xb7ab6c,cover:.40,high:.022}),{x0:-68,x1:106,z0:-112,z1:72,nx:low?58:116,nz:low?62:124,h:dune,name:'Dunes'})
 // Every family built its own, where the dune was dry that year. One stands in new wood and waits for its paint.
 const k0=[.90,.97,.84,1,.93,.8];for(const [i,[x,z,t,q]] of ([[48.6,-80.4,-.20,1.78],[54.9,-78.1,-.05,1.52],[61.4,-81.2,-.16,1.94],[67.2,-78.6,.06,1.46],[87.2,-79.4,-.30,1.72],[93.6,-76.4,-.42,1.5],[66.2,-55.4,-1.5,1.62],[68,-46.9,-1.66,1.84],[66.4,-38.6,-1.44,1.42],[67.4,-29.7,-1.6,1.7],[66.6,31.4,-1.62,1.58],[68.3,40.4,-1.5,1.8]] as number[][]).entries()){const k=k0[i%6];washed(b,[k,k*.99,k*.96],()=>hut(b,x,z,t,i===2?16:i,low,q))}
 for(const [i,x] of [-58,-52.6,-47.4].entries())hut(b,x,-79.5+1.3*sin(i*4),.1-.13*i,i+12,low,1.22+.2*sin(i*5+1));lifeboat(b,-34,-79,.25,low)
 const g=new Body();tufts(g,low?260:1500,q=>{const side=q()<.62,x=side?-60+158*q():55+30*q(),z=side?-67-34*q():-64+120*q(),y=dune(x,z);return y<.5?undefined:[x,y,z]},1.15,11);const h=group(land);g.into(h);settle(h,{cast:false});h.name='Lyme grass'
 // A path of planks between ropes, up to the light. Those who came early sit on the sand.
 for(let i=0;i<12;i++){const z=-66-i*1.9;b.slab(paint('timber',0xb7a27e),-13.5-i*.18,dune(-13.5,z)+.1,z,2.6,.1,1.7,'b')}for(const s of [-1.7,1.7])for(let i=0;i<7;i++){const z=-66-i*3.4,x=-13.5-i*.3+s;b.pipe(paint('timber',0x8d7a5e),[[x,dune(x,z)-.4,z],[x,dune(x,z)+1.1,z]],.07,5);if(i)b.pipe(paint('fibre',0xe9e2cd),[[x+.3,dune(x,z+3.4)+1,z+3.4],[x+.15,dune(x,z+1.7)+.7,z+1.7],[x,dune(x,z)+1,z]],.03,4)}
 for(let i=0,c=low?26:130;i<c;i++){const s=i%3,x=s<2?-46+122*r():55.4+5*r(),z=s<2?-67-8*r():-52+92*r();if(abs(x+13.5)<2.4&&s<2)continue;k.person(x,dune(x,z)-.04,z,i%3>0,s<2?(r()-.5)*.6:-PI/2+(r()-.5)*.6)}
 fence(b,[60,.0,-64.4],[76,.0,-64.4],.01,'tube',true);const root=end();root.name='Bathing huts';return root
}
const pine=(x:number,z:number,h:number,i:number,w=.5)=>({kind:'pine' as const,x,z,h,w:h*w,yaw:i*2.1,tint:.8+.25*sin(i*3)**2,up:max(0,dune(x,z))})
export const falsterbo:Setting={
 roofs:{1:{build:stand,way:'white',open:shadeOf(shape),full:.84}},build,
 fair:{open:[false,false,true,false],clear:[70,30,30,52],halls:3,shops:3,lorries:6,cars:20,rows:[],cameras:[[51.8,68.5,0]]},
 land:{quay:-113,keep:(x,z,h)=>!(z<-60)&&!(x>46&&z<70&&x<420)&&!(x<-44&&x>-70&&abs(z)<66)&&!(z>120&&z<250&&abs(x)<110)&&!(h>0&&z>66&&z<260&&abs(x)<130),
  plants:[...[[-66,-88,13],[-60,-96,14],[-54,-90,12],[-47,-98,14],[-41,-92,11],[-34,-99,12],[-72,-98,15],[-80,-90,14],[-88,-80,15],[-38,-104,11]].map(([x,z,h],i)=>pine(x,z,h,i)),...[[92,-62,13],[96,-40,14],[90,-16,12],[98,8,15],[93,30,13],[102,46,14],[104,-72,12]].map(([x,z,h],i)=>pine(x,z,h,i+12))]}
}
