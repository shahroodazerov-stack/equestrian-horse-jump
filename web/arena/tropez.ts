// Saint-Tropez on a day of mistral. A club on the sand: the rows lie under
// seven great hats of reed on white posts. At the end of the ring the harbour,
// houses in ochre and rose shoulder to shoulder, the bell tower in yellow and
// burnt earth over them, fishing boats with slanted yards in front. On the
// right the old racing yachts carry everything they have, below the citadel.
import * as T from 'three'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {ridge as hills,stand as far} from './behind'
import {Body,type P3} from './body'
import {Face,courses,hip,membrane} from './joinery'
import {lived,shutters as leaves,stack,downpipe,wire,dish} from './lived'
import {arches,ball,dice,parapet,pool,sash,swag} from './masonry'
import {P,begin,flank,type Work} from './parts'
import type {Setting} from './places'
import {ease,massif,mound,ripple,strand,wilds} from './sward'
import {paint,settle,shelter} from './surfaces'

const {sin,cos,PI,abs,exp,hypot,max,min,round,floor}=Math
type M=T.Material
const white=()=>paint('timber',0xfaf8f0),reeds=()=>[0xc4a670,0xb7985f,0xcdb380,0xac8e58].map(c=>paint('fibre',c)),wood=()=>paint('timber',0xb08a5c),stone=()=>paint('stone',0xdccdae),clay=()=>[0xbb7450,0xc58260,0xac6746,0xc98c6a].map(c=>paint('brick',c)),glass=()=>paint('glass',0x34464e),linen=()=>paint('canvas',0xfcfaf2),iron=()=>paint('steel',0x3c5a58),teak=()=>paint('timber',0xa9713f)
const cam=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
const spot=(p:P3):[number,number]=>[p[0],p[2]]

// ---------------------------------------------------------------- hats of reed
// Rings of reed laid one over the other from the eave up, each with a loose fringe.
function hat(b:Body,cx:number,cz:number,hw:number,hd:number,eave:number,rise:number,low:boolean,seed:number){
 const r=dice(seed),N=low?6:13,R=reeds(),Y=(t:number)=>eave+rise*(.78*t+.22*t**2.6),q=(t:number)=>1-t*.965,n=low?1:5
 for(let j=0;j<N;j++){const t=j/N,e=(j+1.12)/N,T1=min(1,e);for(let s=0;s<4;s++){const [w,d,A,B]=s%2?[hd,hw,cos(s*PI/2),sin(s*PI/2)]:[hw,hd,cos(s*PI/2),sin(s*PI/2)],at=(u:number,t:number,o:number):P3=>{const x=u*w*q(t),z=d*q(t);return [cx+x*A+z*B,Y(t)+o,cz-x*B+z*A]}
  for(let a=0;a<n;a++){const u0=-1+2*a/n,u1=-1+2*(a+1)/n,m=R[floor(r()*4)],l:P3=[B,.4,A];b.quad(m,at(u0,t,.2),at(u1,t,.2),at(u1,T1,.05),at(u0,T1,.05),l);b.quad(m,at(u0,t,-.02),at(u1,t,-.02),at(u1,t,.2),at(u0,t,.2),l)}
  if(!low){const k=round(2*w*q(t)/(j?.5:.24));for(let a=0;a<k;a++){const u=-1+2*(a+r()*.8)/k,h=(j?.12:.34)*(.4+r()),o=.1+.12*r(),p=at(u,t,o),g=.05+.04*r();b.leaf(R[a%4],[p[0]-A*g+B*.1,p[1]-h,p[2]+B*g+A*.1],[p[0]+A*g+B*.1,p[1]-h,p[2]-B*g+A*.1],[p[0]+A*g,p[1],p[2]-B*g],[p[0]-A*g,p[1],p[2]+B*g],[0,1,0])}}}}
 b.turn(R[1],cx,cz,[[.9,Y(.93)],[.55,Y(1)+.25],[.7,Y(1)+.45],[.2,Y(1)+1.3],[.02,Y(1)+1.7]],low?6:10)
}
const bay=16.5,mz=-10.6,hw=bay/2+.12,hd=9.4,eaves=8.5,high=8.2
const under=(x:number,z:number)=>{const c=-57.75+(floor(min(6.999,max(0,(x+57.75)/bay)))+.5)*bay,t=1-max(abs(x-c)/hw,abs(z-mz)/hd);return eaves+high*max(0,t)*.86-.12}
const shade=(half:number)=>shelter([eaves,-1.4],[1.6,-3.3],-18.2,half,under)
function stand(m:Making){
 const half=57.75,low=m.low,{k,end}=begin(m,shade(half),2801),{b}=k,W=white(),L=linen(),B=wood(),R=reeds()
 for(let i=0;i<7;i++){const c=-half+(i+.5)*bay;hat(b,c,mz,hw,hd,eaves,high,low,97+i*31)
  // The lining: a mat of split cane, poles that meet under the point.
  for(let s=0;s<4;s++){const [w,d]=s%2?[hd,hw]:[hw,hd],A=cos(s*PI/2),C=sin(s*PI/2),at=(u:number,t:number,o=0):P3=>{const q=1-t*.965,x=u*w*q,z=d*q;return [c+x*A+z*C,eaves-.06+high*(.78*t+.22*t**2.6)+o,mz-x*C+z*A]};membrane(b,(_u,v)=>R[floor(v*9)%2?2:0],(u,v)=>at(1-2*u,v),2,low?3:9,false,'v');for(const u of low?[0,1]:[-.6,-.2,.2,.6,1])b.pipe(B,[at(u,0,-.1),at(u,.45,-.1),at(u,.96,-.1)],.085,low?4:6)}
  // Lanterns under each point, three heights.
  for(const [dx,y,z,s] of [[0,10.8,mz+1,.55],[-1.5,9.9,mz+3.6,.4],[1.7,9.4,mz+4.4,.42]]){b.pipe(iron(),[[c+dx,y+s,z],[c+dx,under(c+dx,z)-.05,z]],.02,3);b.turn(paint('fibre',0xe7cf98),c+dx,z,[[.12*s,y-s],[.8*s,y-.55*s],[1*s,y],[.8*s,y+.55*s],[.2*s,y+s]],low?6:12)}}
 for(let i=0;i<=14;i++){const x=min(half-.2,max(-half+.2,-half+i*bay/2)),main=i%2===0,z=-2.3;b.turn(W,x,z,[[.27,0],[.27,.2],[.17,.3],[.15,eaves-.4],[.24,eaves-.2]],low?7:12);b.pipe(W,[[x,6.9,z],[x,eaves+.1,z-1.7]],.07,5);for(const s of [-1,1])if(i+s>=0&&i+s<=14)b.pipe(W,[[x,7.0,z],[x+s*1.6,eaves-.12,z]],.07,5);b.slab(W,x,(5.06+under(x,-11.45))/2,-11.45,.2,under(x,-11.45)-5.06,.2,'tb');b.turn(W,x,-18.2,[[.16,0],[.16,eaves]],6)
  // Linen, tied back with rope.
  if(main||!low)for(const s of i===0?[1]:i===14?[-1]:[-1,1]){const n=low?3:7;for(let j=0;j<n;j++){const y=(t:number)=>eaves-.25-t*6.2,wd=(t:number)=>.22+1.35*abs(t-.62)**1.15,t0=j/n,t1=(j+1)/n,f=low?2:5;for(let e=0;e<f;e++){const p=(a:number,t:number):P3=>[x+s*(.12+wd(t)*a),y(t),z+.1+.09*sin(a*14)];b.leaf(L,p(e/f,t1),p((e+1)/f,t1),p((e+1)/f,t0),p(e/f,t0),[0,1,0])}}b.pipe(paint('fibre',0xd9c79a),[[x+s*.05,4.42,z+.22],[x+s*.42,4.38,z+.26],[x+s*.5,4.42,z]],.05,4)}
  if(i<14)swag(b,L,paint('canvas',0x2f7fae),[x,eaves-.2,z+.08],[min(half-.2,x+bay/2),eaves-.2,z+.08],.55,.5,low)}
 b.slab(W,0,eaves-.12,-2.3,2*half,.22,.16,'',[1,0,0]);b.slab(P.concrete(),0,6.83,-16.75,2*half,.26,2.9,'',[1,0,0])
 // A wall of ochre lime behind the last row, blue shutters, bougainvillea over the top.
 const f=new Face(b,0,0,-18.05),o=new Face(b,0,0,-18.45,PI),O=paint('render',0xe6bd84),S=paint('timber',0x5f9ab0);f.sheet(O,-half,6.96,half,eaves+.4);o.sheet(O,-half,0,half,eaves+.4);for(let i=0;i<24;i++){const u=-half+(i+.5)*half/12;o.box(S,u-.75,u+.75,1.2,3.4,0,.1,'k');if(i%2)f.box(S,u-.9,u+.9,7.2,8.5,0,.08,'k')}for(let i=0,n=low?30:190;i<n;i++){const u=-half+2*half*k.r(),c=.5+.5*sin(u*.6);if(k.r()>c)continue;ball(b,paint('canvas',[0xc42f7a,0xd9489a,0xb32a6b,0x4f7a3f][i%4]),u,eaves-.9*k.r()+.3,-17.95+.25*k.r(),.16+.2*k.r(),low?4:6)}
 for(const s of [-1,1])flank(b,s*half,s,[[-3.25,2],[-3.7,2],[-15.4,7.5],[-15.41,6.96]],-18.4,W);for(let i=0,c=low?14:56;i<c;i++)k.person((k.r()-.5)*2*(half-2),6.96,-15.8-1.4*k.r(),false)
 return end()
}

// ---------------------------------------------------------------- the harbour front
const walls=[0xe3ac62,0xd98f70,0xeccb8c,0xc9704e,0xf0dcb8,0xe0a08a,0xe8b872,0xd77f5e,0xf2d9a6],shutters=[0x6f9fae,0x5d7f62,0x9fb4b0,0x7d6a8c,0x3f6f8a,0x8aa57f]
function maison(b:Body,x:number,z:number,yaw:number,w:number,floors:number,i:number,low:boolean){
 const f=new Face(b,x,.4,z,yaw),W=paint('render',walls[(i*4)%9]),S=paint('timber',shutters[(i*5)%6]),C=stone(),R=clay(),g=4.4,s=3.4,h=w/2,H=g+floors*s,D=11,n=w>9?3:2;f.box(W,-h,h,-1,H,-D,0,'b');f.box(paint('render',new T.Color(walls[(i*4)%9]).multiplyScalar(.86).getHex()),-h,h,-1,g-.3,0,.04,'k');f.box(C,-h,h,g-.3,g-.1,0,.14,'k')
 for(let a=0;a<n;a++){const u=-h+(a+.5)*w/n;if(i%2)f.box(paint('timber',0x5a4636),u-1.35,u+1.35,0,3.1,.04,.09,'k');else arches(new Face(b,...f.at(u,0,.1),yaw),W,{u0:-w/n/2,u1:w/n/2,n:1,v0:0,v1:g-.3,w:2.6,spring:2.2,deep:.3,glass:glass(),low})
  for(let e=0;e<floors;e++){const v=g+e*s+.5,t=e===floors-1?1.6:2.2;f.box(C,u-.78,u+.78,v-.14,v+t+.12,0,.05,'k');{const q=.6+.9*spread(i*31+a*7+e*3);b.hue=[q,q,q*1.04]}f.box(glass(),u-.6,u+.6,v,v+t,.05,.07,'k');b.hue=undefined;f.box(C,u-.03,u+.03,v,v+t,.07,.1,'ktb');lived(f,u,v,1.2,t,.07);leaves(f,u,v,1.3,t,S,.05,!low);if(!low&&(i+e+a)%3===0){f.box(iron(),u-.8,u+.8,v+.75,v+.8,.3,.34,'');for(let q=0;q<7;q++)f.box(iron(),u-.78+q*.26-.015,u-.78+q*.26+.015,v-.1,v+.77,.3,.33,'tb');f.box(paint('canvas',0x5d8a4a),u-.7,u+.7,v-.05,v+.22,.12,.32,'k')}}}
 // Awnings over the cafés, red and blue and plain.
 const A=[0xc23a30,0x2f6fa0,0xf3ead2,0xe0a13c][i%4],m=low?4:round(w/.7);for(let a=0;a<m;a++){const u0=-h+.3+a*(w-.6)/m,u1=u0+(w-.6)/m,c=a%2&&i%3?linen():paint('canvas',A);b.leaf(c,f.at(u0,2.7,2.9),f.at(u1,2.7,2.9),f.at(u1,3.7,.1),f.at(u0,3.7,.1),f.way(0,.3,1));b.leaf(c,f.at(u0,2.42,2.92),f.at(u1,2.42,2.92),f.at(u1,2.7,2.9),f.at(u0,2.7,2.9))}
 // Two rows of tiles set in mortar under the eave, as everywhere in Provence.
 for(let e=0;e<2;e++)f.box(R[e],-h-.1-e*.14,h+.1+e*.14,H-.36+e*.18,H-.2+e*.18,-D-.1,.16+e*.2,'k');const t=H+1.9;courses(b,R,f.at(-h-.25,H,.62),f.at(h+.25,H,.62),f.at(h+.25,t,-D/2),f.at(-h-.25,t,-D/2),low?1.4:.5,W);courses(b,R,f.at(h+.25,H,-D-.6),f.at(-h-.25,H,-D-.6),f.at(-h-.25,t,-D/2),f.at(h+.25,t,-D/2),1.4);for(const q of [-1,1])b.tri(W,...(q>0?[f.at(h,H,0),f.at(h,H,-D),f.at(h,t-.1,-D/2)]:[f.at(-h,H,-D),f.at(-h,H,0),f.at(-h,t-.1,-D/2)]) as [P3,P3,P3]);stack(f,(i%2?1:-1)*h*(.3+.3*spread(i)),t-f.y-1.2+.4,-D*(.32+.2*spread(i+3)),.7+.4*spread(i+5),2+1.1*spread(i+8),.75,W,1+i%3,R[1]);
 if(!low){if(i%3)downpipe(f,(i%2?-1:1)*(h-.2),-.3,H-.4,.02,i%4===1?paint('steel',0x8a5a3a):paint('zinc',0x9aa5a3));if(i%4===2)dish(f,h*.72,H-1.2,.02,spread(i+2));if(i%3===1)wire(b,f.at(-h,g+s*1.6,.12),f.at(h,g+s*1.75,.12),.18,.012)}
}
// The bell tower: yellow, with corners and frames the colour of burnt earth, an iron cage for its bell.
function campanile(b:Body,x:number,z:number,s:number,low:boolean){
 const f=new Face(b,x,0,z,.1),Y=paint('render',0xe9b44e),E=paint('render',0xb9583a),C=paint('stone',0xf0dfb8),I=paint('steel',0x3f7a80),box=(m:M,w:number,v0:number,v1:number,sk='')=>f.box(m,-w*s,w*s,v0*s,v1*s,-w*s,w*s,sk);box(Y,3.7,-1,19,'b');box(C,4.2,19,19.5);box(E,4.0,19.5,20.1);box(Y,3.35,20.1,28.4,'b');box(C,3.8,28.4,28.9);box(E,3.6,28.9,29.4)
 for(let i=0;i<4;i++){const g=new Face(b,f.x,0,f.z,f.yaw+i*PI/2);for(const q of [-1,1]){g.box(E,(q*3.35-.42)*s,(q*3.35+.42)*s,0,19*s,3.6*s,3.86*s,'kb');g.box(E,(q*3.0-.38)*s,(q*3.0+.38)*s,20.1*s,28.4*s,3.2*s,3.5*s,'kb')}for(const v of [6.4,12.6])g.box(E,-3.8*s,3.8*s,v*s,(v+.4)*s,3.6*s,3.9*s,'k');for(const v of [2.6,8.6])sash(g,0,v*s,1.1*s,2.3*s,3.7*s,E,glass(),low,2,3,.24*s);g.box(paint('render',0xf7f0dc),-1.7*s,1.7*s,14.0*s,17.6*s,3.7*s,3.86*s,'k');const p=(R:number,a:number,o:number)=>g.at(R*s*cos(a),15.8*s+R*s*sin(a),o*s),n=low?10:24;for(let j=0;j<n;j++){const a=2*PI*j/n,c=2*PI*(j+1)/n;b.quad(E,p(1.35,a,3.9),p(1.6,a,3.9),p(1.6,c,3.9),p(1.35,c,3.9))}for(let j=0;j<12;j++){const a=j*PI/6;b.bar(iron(),p(1.0,a,3.9),p(1.28,a,3.9),.12*s,.05)}b.bar(iron(),p(0,0,3.92),p(.95,2.0,3.92),.14*s,.05);b.bar(iron(),p(0,0,3.92),p(.7,.2,3.92),.18*s,.05)
  arches(new Face(b,...g.at(0,20.1*s,3.36*s),g.yaw),Y,{u0:-2.6*s,u1:2.6*s,n:1,v0:0,v1:8.3*s,w:2.3*s,spring:4.6*s,deep:.5*s,trim:E,glass:paint('render',0x4a3b33),low});parapet(new Face(b,g.x,0,g.z,g.yaw),C,-3.6*s,3.6*s,29.4*s,3.35*s,1.1*s,low,3.4*s)}
 const n=8,ring=(r:number,v:number)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*PI/4;return [x+r*s*sin(a),v*s,z+r*s*cos(a)] as P3});b.turn(Y,x,z,[[2.3*s,29.4*s],[2.3*s,33*s],[2.7*s,33.3*s],[2.7*s,33.8*s],[0,34*s]],8);const rows:[number,number][]=[[2.2,33.8],[2.2,36.6],[1.9,38.2],[1.2,39.6],[.3,40.6]];for(let i=0;i<n;i++)b.pipe(I,rows.map(([r,v])=>ring(r,v)[i]),.11*s,low?4:6);for(const [r,v] of rows)for(let i=0;i<n;i++)b.bar(I,ring(r,v)[i],ring(r,v)[(i+1)%n],.12*s,.12*s,false);b.turn(paint('zinc',0x8a7a4e),x,z,[[1.15*s,34.6*s],[1.0*s,35.1*s],[.7*s,36.2*s],[.3*s,36.8*s],[0,36.9*s]],low?8:14);b.pipe(I,[[x,36.8*s,z],[x,44*s,z]],.09*s,5);b.leaf(I,[x,42.6*s,z],[x+1.7*s,42.8*s,z],[x+1.7*s,43.5*s,z],[x,43.7*s,z])
}
// ---------------------------------------------------------------- boats
// A hull from stem to stern, open or decked. l is half its length.
function hull(b:Body,f:Face,l:number,w:number,h:number,rise:number,side:M,line:M,deck:M,low:boolean,over=.12){
 const n=low?7:15,W=(t:number)=>w*(1-abs(2*t-1)**2.6)**.75+.03,Y=(t:number)=>h+rise*(2*t-1)**2,U=(t:number,v:number)=>(-l+2*l*t)*(1-over*(1-v));for(let i=0;i<n;i++){const t=i/n,q=(i+1)/n;for(const s of [-1,1])for(const [v0,v1,m] of [[0,.8,side],[.8,1,line]] as [number,number,M][]){const p=(e:number,v:number)=>f.at(U(e,v),v*Y(e),s*W(e)*(.35+.65*v**.55));s>0?b.quad(m,p(t,v0),p(q,v0),p(q,v1),p(t,v1)):b.quad(m,p(q,v0),p(t,v0),p(t,v1),p(q,v1))}b.quad(deck,f.at(U(t,1),Y(t)*.9,W(t)*.96),f.at(U(q,1),Y(q)*.9,W(q)*.96),f.at(U(q,1),Y(q)*.9,-W(q)*.96),f.at(U(t,1),Y(t)*.9,-W(t)*.96))}
}
function pointu(b:Body,x:number,z:number,yaw:number,i:number,low:boolean){
 const f=new Face(b,x,.15,z,yaw),c=[0x2f7fae,0xf7f3e6,0x3f8f6a,0xc9402f,0xf7f3e6,0xe3ab3a][i%6],l=[0xf7f3e6,0xc9402f,0xf0c04a,0xf7f3e6,0x2f6fa0,0x2f5f7f][i%6];hull(b,f,4.1,1.35,1.25,.75,paint('timber',c),paint('timber',l),teak(),low);f.box(paint('timber',l),-2.4,-.4,1.1,2.3,-.75,.75,'b');f.box(glass(),-2.0,-.8,1.5,2.05,.75,.78,'k');b.pipe(teak(),[f.at(.7,1,0),f.at(.9,6.2,0)],.09,5,.06);b.pipe(teak(),[f.at(-3.2,3.0,.1),f.at(1.0,6.1,.12),f.at(3.9,8.9,.1)],.07,5,.045);if(i%3===0){const s=paint('canvas',i%2?0xc9573a:0xf6efda);b.leaf(s,f.at(-3.1,2.9,.15),f.at(2.2,2.2,.6),f.at(3.8,8.7,.12),f.at(.9,5.9,.12))}else b.pipe(linen(),[f.at(-3.0,3.0,.1),f.at(1.0,5.95,.12),f.at(3.6,8.5,.1)],.17,5)
}
// A gaff cutter or schooner of the golden age under full sail, leaning to the wind.
function racer(b:Body,x:number,z:number,yaw:number,s:number,i:number,low:boolean){
 const F=new Face(b,x,-.4,z,yaw),lean=.13,f={at:(u:number,v:number,o=0)=>F.at(u*s,(v-abs(o)*lean*.1)*s,(o+v*lean)*s)},H=paint('steel',[0xfbf9f2,0x16283f,0x2f4d3f][i%3]),C=paint('canvas',[0xfdfaf0,0xf4ead0,0xfdfaf0][i%3]),C2=paint('canvas',[0xf3efe2,0xe8dcbd,0xf1ecdd][i%3]),n=low?3:8,two=i%2===0
 {const g=new Face(b,x,-.4,z,yaw);hull(b,g,17*s,2.5*s,2.1*s,1.3*s,H,paint('zinc',0xd0a24a),teak(),low,.3);g.box(teak(),-6*s,3*s,2*s,2.9*s,-1*s,1*s,'b')}
 b.pipe(teak(),[f.at(15,3.2),f.at(23,4.6)],.16*s,5,.08*s);const mast=(u:number,h:number)=>b.pipe(teak(),[f.at(u,2),f.at(u-.6,h)],.22*s,6,.09*s),sail=(p:[number,number,number][],belly:number)=>{const at=(a:number,c:number)=>{const q=(k:number)=>(p[0][k]*(1-a)+p[1][k]*a)*(1-c)+(p[3][k]*(1-a)+p[2][k]*a)*c;return f.at(q(0),q(1),q(2)+belly*sin(PI*a)*sin(PI*(.15+.75*c)))};for(let a=0;a<n;a++)for(let c=0;c<n;c++)b.leaf(c%2?C2:C,at(a/n,c/n),at((a+1)/n,c/n),at((a+1)/n,(c+1)/n),at(a/n,(c+1)/n),[0,1,0])}
 const m1=two?-4:2,h1=31;mast(m1,h1);b.pipe(teak(),[f.at(m1-.2,4.2,.1),f.at(m1-14,4.6,.8)],.15*s,5);b.pipe(teak(),[f.at(m1-.4,19.6,.1),f.at(m1-9.6,26.4,1.0)],.12*s,5);sail([[m1-13.8,4.8,.8],[m1-.3,4.5,.1],[m1-.6,19.4,.1],[m1-9.4,26,1]],1.7);sail([[m1-9,26.3,1],[m1-.6,20.4,.1],[m1-.7,30.6,0],[m1-1.4,30,.1]],.6)
 if(two){mast(7,27);b.pipe(teak(),[f.at(6.8,4.2,.1),f.at(-2.6,4.6,.7)],.13*s,5);sail([[-2.4,4.8,.7],[6.7,4.5,.1],[6.5,18,.1],[.2,23.4,.9]],1.3)}
 const top=two?26:h1-3,u=two?6.6:1.6;for(const [a,c] of [[22.6,1],[18.6,.86],[14.4,.68]])sail([[u+1.4,5,1.2],[a,4.4-(22.6-a)*.12,0],[u+.2,top*c,0],[u+.1,top*c-.4,0]],1.2)
}
// ---------------------------------------------------------------- shore, citadel, vines
const sands=(x:number,z:number)=>{const e=ease(46.8,52,x)*ease(-76,-68,z)*ease(118,96,z),n=ripple(x*.12,z*.12)-.5;return (.34*e+(.5*ease(52,62,x)*ease(78,68,x)+.3*n)*e)*ease(83,75,x)-.9*ease(74,86,x)-.12}
const fort=cam(27.5,330)
const hill=(x:number,z:number)=>{const n=ripple(x*.018+3,z*.018),q=ripple(x*.06,z*.06),g=(cx:number,cz:number,rx:number,rz:number,h:number,p=2.3)=>h*exp(-(hypot((x-cx)/rx,(z-cz)/rz)**p));return max(g(fort[0],fort[1],88,70,44,2.6),g(fort[0]-120,fort[1]-20,110,70,24),g(-90,-260,120,70,22),g(fort[0]+150,fort[1]-40,120,80,30))*(.85+.3*n)+4*(q-.5)-3.4}
function citadel(root:T.Object3D,low:boolean){
 const b=new Body(),[x,z]=fort,y=hill(x,z)-5,S=paint('stone',0xcdb48c),D=paint('stone',0xb79c74),n=6,p=(i:number,r:number):[number,number]=>[x+r*sin((i+.5)*PI/3),z+r*cos((i+.5)*PI/3)];for(const [r,h,e] of [[34,7,2.6],[15,17,1.2]])for(let i=0;i<n;i++){const A=p(i,r+e),B=p(i+1,r+e),a=p(i,r),c=p(i+1,r);b.quad(S,[A[0],y-10,A[1]],[B[0],y-10,B[1]],[c[0],y+h,c[1]],[a[0],y+h,a[1]]);const N=round(hypot(c[0]-a[0],c[1]-a[1])/3);for(let j=0;j<N;j++){const t=(j+.5)/N,q=new Face(b,a[0]+(c[0]-a[0])*t,y+h,a[1]+(c[1]-a[1])*t,(i+1)*PI/3);q.box(S,-1,1,0,1.6,-1,0,'b');if(r<20&&j%2===0)q.box(glass(),-.5,.5,-7,-4.6,.5,.75,'k')}b.bar(D,[a[0],y+h-1.6,a[1]],[c[0],y+h-1.6,c[1]],.6,.5)}for(let i=0;i<6;i++){const [X,Z]=p(i,i%2?15:35),h=i%2?20:9,r=i%2?4.6:2.6;b.turn(S,X,Z,[[r*1.15,y-8],[r,y+h],[r*1.1,y+h+.3],[r*1.1,y+h+1.8],[r*.8,y+h+1.8],[0,y+h+1]],low?9:18)}b.turn(D,x,z,[[11,y+16.4],[0,y+18]],6);b.pipe(P.white(),[[x,y+17,z],[x,y+33,z]],.18,5);for(const [i,c] of [0x25408f,0xf7f5ee,0xc8323a].entries())b.leaf(paint('canvas',c),[x+i*2.2,y+28,z],[x+2.2+i*2.2,y+28,z],[x+2.2+i*2.2,y+32.6,z],[x+i*2.2,y+32.6,z])
 // Vines in rows on the slope below, and the white tomb-pale houses of the fishermen by the water.
 const V=[0x5d7a35,0x6f8a3c,0x4f6b30].map(c=>paint('canvas',c));for(let j=0;j<22;j++)for(let i=0;i<(low?8:22);i++){const X=x-150+i*(low?21:7.6),Z=z+62+j*4.2-(X-x)*.1,Y=hill(X,Z);if(Y<1||hypot(X-x,Z-z)<42)continue;b.slab(V[(i+j)%3],X,Y+.8,Z,low?20:7.3,1.7,1.5,'b')}
 far(root,b,'Citadel',1,1)
}
function beach(k:Work,low:boolean){
 const {b,r}=k,L=linen(),B=teak(),R=reeds();for(let i=0;i<13;i++)for(const [x,o] of [[58.5,0],[66.4,4]]){const X=x+.6*sin(i*3),Z=-56+i*8.6+o,h=3.1;b.pipe(B,[[X,0,Z],[X,h+.6,Z]],.07,5);for(let j=0;j<(low?3:6);j++){const t=j/(low?3:6),q=(j+1.15)/(low?3:6),w=1.9;b.turn(R[(i+j)%4],X,Z,[[w*(1-t)+.03,h-.75+1.5*t+.09],[w*(1-min(.98,q))+.03,h-.75+1.5*min(.98,q)+.03]],low?8:16);b.turn(R[(i+j+1)%4],X,Z,[[w*(1-t),h-.86+1.5*t],[w*(1-t)+.03,h-.75+1.5*t+.09]],low?8:16)}
  for(const s of [-1,1]){const f=new Face(b,X+s*.2,.36,Z+s*1.15,-PI/2+.1*sin(i+s));f.box(B,-.36,.36,.18,.26,-1.2,.8);f.box(i%3?L:paint('canvas',0x2f7fae),-.34,.34,.26,.36,-1.18,.78,'b');b.quad(i%3?L:paint('canvas',0x2f7fae),f.at(-.34,.3,-1.0),f.at(.34,.3,-1.0),f.at(.34,.95,-1.6),f.at(-.34,.95,-1.6));b.quad(B,f.at(.34,.3,-1.04),f.at(-.34,.3,-1.04),f.at(-.34,.95,-1.64),f.at(.34,.95,-1.64));for(const e of [-.3,.3])f.box(B,e-.03,e+.03,0,.2,.6,.7,'tb');if((i*5+s)%4===0)k.person(X+s*.2,.5,Z+s*1.15,true,-PI/2)}}
 // The bathing jetty: planks on posts, a ladder, a rail of rope.
 for(let i=0,n=low?24:84;i<n;i++)b.slab(paint('timber',0xc6a87c),70+i*46/n,.95,-22,46/n-.05,.09,3.4,'b',[0,0,1]);for(let i=0;i<10;i++)for(const s of [-1,1]){const x=71+i*4.9;b.turn(paint('timber',0x9c8262),x,-22+s*1.6,[[.13,-1],[.13,1.9],[.02,2]],low?5:8);if(i<9)b.pipe(paint('fibre',0xe5d6b0),[[x,1.75,-22+s*1.6],[x+2.4,1.5,-22+s*1.6],[x+4.9,1.75,-22+s*1.6]],.03,4)}hat(b,117,-22,4.2,4.2,3.6,2.6,low,911);for(const s of [-1,1])for(const e of [-1,1])b.turn(white(),117+s*3.6,-22+e*3.6,[[.1,0],[.1,3.7]],6);b.slab(paint('timber',0xc6a87c),117,.95,-22,8.6,.1,8.6)
 // Hedges of cane along the rail, white jars with bougainvillea.
 for(let i=0;i<10;i++){const z=-54+i*11.6,x=50.6;b.turn(paint('render',0xf6f1e4),x,z,[[.3,0],[.52,.5],[.56,.8],[.4,1.1],[.48,1.2],[.4,1.2],[0,1.1]],low?8:14);for(let j=0;j<(low?6:22);j++){const a=j*2.4,q=.12+.5*r();ball(b,paint('canvas',[0xc42f7a,0xd9489a,0x4f7a3f,0xb32a6b][j%4]),x+q*cos(a),1.3+.8*r(),z+q*sin(a),.13+.12*r(),low?4:6)}}
 for(let i=0,c=low?16:70;i<c;i++)k.person(52+13*r(),.36,-56+112*r(),false,-PI/2+(r()-.5)*2.4)
}
// Behind the gate the bastide of a vineyard, umbrella pines, rows of vines up the hill.
function bastide(root:T.Object3D,low:boolean){
 const b=new Body(),f=new Face(b,0,16,178,PI-.05),W=paint('render',0xeac391),S=stone(),R=clay(),B=paint('timber',0x7fa6ae);f.box(paint('stone',0xc9b48e),-54,54,-20,0,-26,12,'b');parapet(f,S,-54,54,0,11.6,1.1,low,6);for(const [u0,u1,h,o] of [[-19,19,16,0],[-37,-19,10.5,-2],[19,37,10.5,-2]]){f.box(W,u0,u1,0,h,-17,o,'b');f.box(S,u0-.3,u1+.3,h-.5,h+.1,-17.3,o+.5);hip(f,{u0:u0-.9,u1:u1+.9,o0:-17.9,o1:o+.9,v:h+.1,rise:(u1-u0)*.13+1.4,tiles:R,trim:S,step:low?1.4:.55});const n=round((u1-u0)/5);for(let i=0;i<n;i++)for(let e=0;e<(h>12?3:2);e++){const u=u0+(i+.5)*(u1-u0)/n,v=[1.2,6.2,11.4][e],t=[3,3,2][e];if(!e&&!o&&i===(n>>1))continue;sash(f,u,v,1.4,t,o,S,glass(),low,2,4,.18);leaves(f,u,v,1.7,t,B,o+.09,!low)}}arches(new Face(b,...f.at(2.6,0,.2),f.yaw),S,{u0:-2.2,u1:2.2,n:1,v0:0,v1:5,w:2.4,spring:3,deep:.4,glass:paint('timber',0x5f8a94),low})
 // An iron bell on the roof ridge and a dovecote at the end of the wall.
 const p=f.at(0,16,-8.5);for(const s of [-1,1])b.pipe(iron(),[[p[0]+s*1.1,p[1]+5,p[2]],[p[0]+s*1.1,p[1]+9,p[2]],[p[0],p[1]+11,p[2]]],.12,5);b.turn(paint('zinc',0x8a7a4e),p[0],p[2],[[.8,p[1]+6.8],[.5,p[1]+8.2],[.1,p[1]+8.8]],10);const q=f.at(-47,0,-4);b.turn(W,q[0],q[2],[[4.2,14],[4.2,29],[4.6,29.3],[4.6,29.9]],low?10:20);b.turn(R[0],q[0],q[2],[[5,29.8],[.2,34]],low?10:20)
 far(root,b,'Bastide',1,1.05);const vines=(low?0:1);void vines;hills(root,{name:'Hills of vines',h:88,z:430,k:4,murk:1.5,low,wave:2.2,seed:37,cloth:['#6d7f3c','#7f8f48','#5f7236','#a39a5c','#8c9a4a'],wood:['#2c4627','#385230','#253d20','#476034'],trees:7800})
}
const spread=(i:number)=>{const s=sin(i*127.1+15)*43758.5453;return s-floor(s)}
function build(m:Making){
 const {k,end}=begin(m,()=>1,2811),{b}=k,low=m.low,land=group(m.sc);land.name='Saint-Tropez'
 // The basin, its quay of pale stone, the boats that go out at night.
 pool(land,{x0:-84,x1:400,z0:-101,z1:-74,y:.12,colour:0x1c6480,name:'Harbour'});pool(land,{x0:76,x1:620,z0:-420,z1:150,y:.1,colour:0x17607f,name:'Bay'}).position.y=0;const S=stone();b.slab(S,-6,.2,-73.6,152,.8,1,'b',[1,0,0]);b.slab(S,-18,.2,-101.4,136,.9,1.2,'b',[1,0,0]);b.slab(paint('stone',0xcfc2a4),-18,.3,-106,136,.5,9,'b',[1,0,0])
 for(let i=0;i<13;i++)pointu(b,-72+i*8.7+1.2*sin(i*3),-79.5-9*(i%2),PI/2+.25*sin(i*2)-(i%2?.2:0),i,low);for(let i=0;i<18;i++)b.turn(paint('steel',0x2c3f49),-70+i*7,-73.6,[[.2,.6],[.16,.95],[.26,1.05],[.05,1.15]],low?5:8)
 for(let i=0,c=low?12:60;i<c;i++)k.person(-70+108*k.r(),.55,-104-2*k.r(),false,(k.r()-.5)*2);beach(k,low)
 const h=new Body();let x=-79;const ws=[9.6,7.4,10.4,8,9.8,7.2,8.6,10.6,7.6,9.4,8.2,10.2,7.4];ws.forEach((w,i)=>{maison(h,x+w/2,-109-1.6*sin(i*1.9),.03*sin(i*2.7),w,[3,4,3,5,4,3,4,3,5,4,3,4,3][i],i,low);x+=w+.05});ws.slice(0,11).forEach((w,i)=>maison(h,-70+i*10.6,-128-4*sin(i),.04*sin(i),w,[5,4,5,4,6,5,4,5,4,5,4][i],i+5,low));campanile(h,1.5,-121,1.12,low);const e=group(land);h.into(e);settle(e);e.name='Harbour front and bell tower'
 const q=new Body();([[41,185,-.45,1.2,0],[33.6,225,-.75,1.05,1],[50,205,-.65,1.05,2],[29.8,300,-.3,1,2],[37,330,-.85,1,0],[56,280,-1.2,1,1]] as [number,number,number,number,number][]).forEach(([a,d,y,s,i])=>racer(q,...cam(a,d),y,s,i,low));for(let i=0;i<14;i++){const [X,Z]=cam(24+i*2.9,390+150*spread(i)),h=12+5*spread(i+4);q.bar(P.white(),[X-3.4,.2,Z],[X+3.8,.2,Z],1.7,1);q.leaf(linen(),[X+.5,1,Z],[X-3.7,1.1,Z+.9],[X-1.8,h*.62,Z+.6],[X+.8,h,Z]);q.leaf(linen(),[X+3.8,.6,Z],[X+.9,1,Z+.7],[X+1,h*.7,Z+.2],[X+.95,h*.76,Z])}far(land,q,'Old racers',.7,1)
 mound(land,strand({sand:0xf1e0b8,sand2:0xe6d0a0,grass:0x8c9452,grass2:0xb5a86c,cover:.04,rib:15}),{x0:46,x1:90,z0:-76,z1:118,nx:low?24:48,nz:low?50:110,h:sands,name:'Sand'})
 massif(land,wilds(1.1,1,{rock:0xc3a57c,rock2:0x937453,wood:0x2f4d28,wood2:0x6d8442,steep:.42,crown:2.6}),{x0:-250,x1:420,z0:-330,z1:-140,nx:low?80:190,nz:low?26:60,h:hill,name:'Hill of the citadel'});citadel(land,low)
 // The Maures: old worn mountains, dark with cork oak and chestnut.
 massif(land,wilds(1.7,3,{rock:0x9a8468,wood:0x24401f,wood2:0x4d6a35,steep:.36,crown:5}),{x0:-900,x1:1500,z0:-1080,z1:-640,nx:low?100:250,nz:low?20:48,h:(x,z)=>{const n=ripple(x*.0042+2,z*.0042),q=ripple(x*.014,z*.014),t=(-660-z)/400;return (70+92*n+34*(q-.5)+50*exp(-(((x-40)/260)**2)))*max(0,1-abs(2*t-1)**2.2)-6},name:'The Maures'});bastide(land,low)
 const root=end();root.name='Beach club';return root
}
const pine=(x:number,z:number,h:number,i:number,w=.74)=>({kind:'pine' as const,x,z,h,w:h*w,yaw:i*2.1,tint:.86+.24*spread(i)})
export const ramatuelle:Setting={
 roofs:{1:{build:stand,way:'white',open:shade,full:.86}},build,
 fair:{open:[false,false,true,false],clear:[70,34,30,90],halls:2,shops:2,rows:[],cameras:[[51.8,68.5,0]]},
 land:{keep:(x,z)=>!(z<-60&&z>-640&&x>-300&&x<640)&&!(x>46&&x<640&&z<150)&&!(z>90&&z<240&&abs(x)<76),mark:()=>undefined,
  plants:[...[[-64,-72,14],[-76,-84,16],[-86,-104,17],[42,-106,15],[52,-112,17],[34,-128,18]].map(([x,z,h],i)=>pine(x,z,h,i)),...[-9,6,-46].map((x,i)=>({kind:'palm' as const,x,z:-104,h:13+2*i,w:5,yaw:i*2,tint:1})),...[-62,-48,48,60].map((x,i)=>pine(x,152+7*i,18,i+30)),...[-30,30].map((x,i)=>({kind:'cypress' as const,x,z:158,h:17,w:3.6,yaw:i,tint:.9}))]}
}
