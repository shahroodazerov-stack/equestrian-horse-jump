// Monaco. The ring lies on the quay itself: the great yachts moor stern to the
// left rail, dressed with flags. The stand opposite wears awnings of red and
// white between two pavilions with copper domes, houses in the colours of
// sorbet climb the slope behind it, the palace crowns the Rock ahead, and the
// pale cliffs of the corniche close the view. Behind the gate, the casino.
import * as T from 'three'
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {box,stand as far} from './behind'
import {boxes,herd,loft,onlookers,schooling,stall,tables} from './far-end'
import {cooler,downpipe,lot,shutters,stack,washed} from './lived'
import {Body,type P3} from './body'
import {Face,courses} from './joinery'
import {arches,ball,bell,column,covered,gold,mansard,parapet,pediment,sash,shadeOf,statue,urn,type Shape} from './masonry'
import {begin,type Work} from './parts'
import type {Setting} from './places'
import {aired,ease,massif,ripple,wilds} from './sward'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,round,max}=Math
const cream=()=>paint('render',0xefdcb8),stone=()=>paint('stone',0xf1e6cf),white=()=>paint('steel',0xf7f5ef),copper=()=>paint('sheet',0x6fa08c),red=()=>paint('canvas',0xc0202c),snow=()=>paint('canvas',0xf8f4ea),glass=()=>paint('glass',0x27343c),teak=()=>paint('timber',0xb4875a),slate=()=>paint('sheet',0x6d7479)

// ---------------------------------------------------------------- the stand
const shape:Shape={eave:[9.3,-1.5],ridge:[14.2,-12.4],tail:[12,-19.2]}
const bays=12
// Cloth in broad stripes, blown up a little between the masts.
function awning({b}:Work,a:P3,c:P3,d:P3,e:P3,low:boolean){
 const n=bays*(low?4:6),M=[red(),snow()],rows=low?2:4,q=(u:number,v:number):P3=>{const s=(i:number)=>(a[i]+(c[i]-a[i])*u)*(1-v)+(e[i]+(d[i]-e[i])*u)*v,w=abs(sin(PI*u*bays));return [s(0),s(1)+.12+.55*w*(.35+.65*sin(PI*v)),s(2)]}
 for(let i=0;i<n;i++)for(let j=0;j<rows;j++)b.leaf(M[i%2],q(i/n,j/rows),q((i+1)/n,j/rows),q((i+1)/n,(j+1)/rows),q(i/n,(j+1)/rows),[0,0,1])
}
// A corner pavilion of the Belle Epoque under a copper dome.
function pavilion(b:Body,x:number,z:number,w:number,y0:number,h:number,low:boolean){
 const S=stone(),C=cream(),G=gold(),top=y0+h
 for(let i=0;i<4;i++){const f=new Face(b,x+w*sin(i*PI/2),0,z+w*cos(i*PI/2),i*PI/2);arches(f,C,{u0:-w,u1:w,n:1,v0:y0,v1:y0+h*.48,w:w*.95,spring:y0+h*.29,deep:.5,glass:glass(),bars:white(),trim:S,low});arches(f,C,{u0:-w,u1:w,n:low?1:3,v0:y0+h*.48,v1:top,w:low?w:w*.42,spring:y0+h*.76,deep:.4,glass:glass(),bars:white(),trim:S,low});for(const e of [-1,1])f.box(S,e>0?w-.7:-w,e>0?w:.7-w,y0,top,0,.22,'kb');f.box(S,-w-.3,w+.3,y0+h*.46,y0+h*.5,0,.4,'k');f.box(S,-w-.5,w+.5,top-.5,top+.25,-.6,.7,'');f.box(S,-w-.2,w+.2,top-1.3,top-.5,0,.25,'k');parapet(f,S,-w,w,top+.25,.35,.95,low,2.4);if(!low){f.box(S,-w*.5,w*.5,y0+h*.5,y0+h*.52,.2,1.2,'k');parapet(new Face(b,...f.at(0,0,.9),f.yaw),paint('steel',0x3b4a44),-w*.5,w*.5,y0+h*.52,.2,.9,true,.5)}}
 for(const i of [-1,1])for(const j of [-1,1])urn(b,S,x+i*(w+.3),top+1.25,z+j*(w+.3),1.3,low)
 const r=w*.86;bell(b,copper(),x,z,[[r,top+.3],[r,top+1.6],[r*.98,top+2.6],[r*.86,top+4.2],[r*.62,top+5.7],[r*.34,top+6.7],[r*.3,top+7]],G,.2);b.turn(S,x,z,[[r*.34,top+6.9],[r*.3,top+7.2],[r*.28,top+8.8],[r*.4,top+9]],low?6:10);b.turn(copper(),x,z,[[r*.42,top+9],[r*.36,top+9.6],[r*.12,top+10.3],[.05,top+11]],low?6:10);b.turn(G,x,z,[[.1,top+10.8],[.32,top+11.2],[.06,top+11.6],[.04,top+13.4]],6)
 for(let i=0;i<4;i++){const f=new Face(b,x+r*sin(i*PI/2),0,z+r*cos(i*PI/2),i*PI/2);f.box(S,-1.1,1.1,top+1.2,top+3.4,-1.6,.25,'b');f.box(glass(),-.6,.6,top+1.6,top+3,.25,.3,'k');pediment(f,S,-1.2,1.2,top+3.4,.7,.3,1.6)}
}
function gallery(m:Making){
 const low=m.low,S=stone(),W=white(),G=gold();return covered(m,{shape,tiles:snow(),lining:snow(),beam:W,trim:paint('steel',0xaf2936),wall:cream(),stone:S,bays,seed:311,front:-3.05,cover:(k,a,b,c,d)=>awning(k,a,b,c,d,low),
  // Masts like a yacht's: white, tapered, a gilded ball on top, iron curls under the beam.
  post({b},x,top,z,i){const n=low?6:12;b.slab(S,x,.8,z,.85,1.6,.85,'b');b.turn(W,x,z,[[.3,1.6],[.3,1.75],[.2,2],[.17,3.4],[.15,top]],n);b.turn(G,x,z,[[.2,3.3],[.26,3.4],[.2,3.5]],n);b.turn(G,x,z,[[.2,top-.7],[.3,top-.5],[.16,top-.3]],n);for(const s of [-1,1])if(i+s>=0&&i+s<=bays){b.pipe(W,Array.from({length:low?4:8},(_,j)=>{const a=j/(low?3:7)*PI/2;return [x+s*(.15+1.7*(1-cos(a))),top-1.9+1.85*sin(a),z] as P3}),.06,4);if(!low)b.pipe(W,Array.from({length:10},(_,j)=>{const a=j*.62;return [x+s*(.62+.34*cos(a)*(1-j*.07)),top-.62+.34*sin(a)*(1-j*.07),z] as P3}),.03,4)}
   b.pipe(W,[[x,top,z+.1],[x,top+1.9,z+1.9]],.09,5,.05);b.turn(G,x,z+1.95,[[.02,top+1.75],[.16,top+1.92],[.02,top+2.1]],6)},
  back(k,inner,outer,half,top){arches(inner,cream(),{u0:-half,u1:half,n:bays,v0:6.96,v1:top+.3,w:3.4,spring:9.2,deep:.4,glass:glass(),bars:white(),trim:S,low});arches(outer,cream(),{u0:-half,u1:half,n:bays,v0:0,v1:7,w:4.6,spring:4,deep:.8,glass:glass(),bars:white(),trim:S,low});arches(outer,cream(),{u0:-half,u1:half,n:bays*2,v0:7,v1:top+.4,w:2,spring:10,deep:.5,glass:glass(),bars:white(),trim:S,low});outer.box(S,-half,half,6.8,7.3,0,.5,'k');outer.box(S,-half-.3,half+.3,top+.2,top+.9,-.5,.8,'');parapet(outer,S,-half,half,top+.9,.4,1,low,5);for(let i=0;i<=bays;i++){const [x,,z]=outer.at(-half+i*2*half/bays,0,.4);urn(k.b,S,x,top+1.95,z,1.2,low)}},
  dress({b,print},f,half){void print;
   // Scallops in turn red and white along the front, bound in gold.
   const n=bays*(low?4:10),w=2*(half+1.1)/n,M=[red(),snow()];for(let i=0;i<n;i++){const u=-half-1.1+i*w,v=9.42,z=-1.46,q=(a:number,h:number):P3=>f.at(u+a*w,v-h,z);b.leaf(M[i%2],q(0,.75),q(1,.75),q(1,0),q(0,0),[0,1,0]);b.leaf(M[i%2],q(.22,1.02),q(.78,1.02),q(1,.75),q(0,.75),[0,1,0])}b.pipe(G,[f.at(-half-1.1,9.44,-1.44),f.at(half+1.1,9.44,-1.44)],.05,4)
   for(const s of [-1,1])pavilion(b,s*(half+5),-13.4,4,0,15,low)}
 })
}

// ---------------------------------------------------------------- the yachts
type Ring=[number,number][]
const tints=[0xc0202c,0xf8f4ea,0x1f4f96,0xe8b93a,0x2f7d4f]
// Signal flags from bow to mast to stern.
function dressed(b:Body,p:P3,q:P3,sag:number,n:number){const F=tints.map(c=>paint('canvas',c)),P=(t:number):P3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-sag*4*t*(1-t),p[2]+(q[2]-p[2])*t],y=(a:P3,h:number):P3=>[a[0],a[1]-h,a[2]];b.pipe(white(),Array.from({length:7},(_,i)=>P(i/6)),.025,3);for(let i=0;i<n;i++){const a=P((i+.12)/n),c=P((i+.8)/n);b.leaf(F[(i*3)%5],y(a,.9),y(c,.75),c,a)}}
// A motor yacht with her stern at x0 and her bow out in the harbour.
function yacht(k:Work,x0:number,z:number,L:number,w:number,decks:number,hull:number,low:boolean,seed:number){
 const {b}=k,H=paint('steel',hull),W=white(),G=glass(),D=teak(),K=paint('steel',0x2a3136),Z=paint('zinc',0xd5d9da),n=low?9:20,N=low?3:6
 const wide=(t:number)=>w*(t<.5?.93+.14*t:max(.015,1-((t-.5)/.5)**2.5)),deck=(t:number)=>3.3+2.3*max(0,(t-.35)/.65)**1.7,skin=(t:number,v:number,s:number,o=0):P3=>{const y=-1.4+v*(deck(t)+1.4);return [x0-t*L*(.93+.07*v),y,z+s*(wide(t)*(.78+.22*v**.7)+o)]}
 for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n;for(const s of [-1,1]){const p=s>0?[c,a]:[a,c];for(const [v0,v1,m] of [[0,.16,K],[.16,.2,red()],[.2,.62,H],[.62,1,H]] as [number,number,T.Material][])b.quad(m,skin(p[0],v0,s),skin(p[1],v0,s),skin(p[1],v1,s),skin(p[0],v1,s),[1,0,0]);b.bar(W,skin(a,1,s),skin(c,1,s),.16,.22,false);if(a>.45)for(const h of [.5,.95])b.bar(Z,[skin(a,1,s)[0],deck(a)+h,skin(a,1,s)[2]],[skin(c,1,s)[0],deck(c)+h,skin(c,1,s)[2]],.05,.05,false);if(!low&&a>.45)b.bar(Z,skin(a,1,s),[skin(a,1,s)[0],deck(a)+.95,skin(a,1,s)[2]],.05,.05,false);if(a>.22&&a<.8&&i%5!==1)b.bar(G,skin(a+.006,.66,s,.02),skin(c-.006,.66,s,.02),.1,.8)}
  b.quad(D,skin(a,1,1),skin(a,1,-1),skin(c,1,-1),skin(c,1,1),[1,0,0]);b.quad(D,skin(c,1,1),skin(c,1,-1),skin(a,1,-1),skin(a,1,1),[1,0,0])}
 // The transom: garage door, two stairs, a platform of teak just over the water.
 const t=wide(0);b.quad(H,skin(0,0,1),skin(0,0,-1),skin(0,1,-1),skin(0,1,1),[0,0,1]);b.slab(D,x0+1.3,-.5,z,2.8,.3,2*t-.6);b.slab(W,x0+1.3,-.75,z,2.7,.24,2*t-.8);b.slab(W,x0+.06,1,z,.12,2,t*1.05,'k');b.slab(K,x0+.13,1,z,.03,1.8,t,'');b.slab(H,x0+.15,1,z,.05,1.7,t*.97);for(const s of [-1,1])for(let i=0;i<8;i++)b.slab(i%2?D:W,x0+1.9-i*.26,-.3+i*.44,z+s*(t-1),.36,.3,1.5)
 // Houses of the decks: white sill, one ribbon of dark glass, a roof that shades the terrace aft.
 const ring=(a:number,c:number,h:number,e:number):Ring=>{const r:Ring=[];for(let j=0;j<=N;j++){const g=j/N*PI/2;r.push([x0-L*(c-e+e*cos(g)),h*sin(g)])}r.push([x0-L*a,h]);return [...r,...r.map(([x,y]):[number,number]=>[x,-y]).reverse()]}
 const wall=(m:T.Material,p:Ring,q:Ring,y0:number,y1:number)=>p.forEach((a,i)=>{const j=(i+1)%p.length,c=p[j];if(a[0]!==c[0]||a[1]!==c[1])b.quad(m,[a[0],y0,z+a[1]],[c[0],y0,z+c[1]],[q[j][0],y1,z+q[j][1]],[q[i][0],y1,z+q[i][1]],[1,0,0])}),lid=(m:T.Material,p:Ring,y:number,up:boolean)=>{const o:P3=[(p[0][0]+p[N+1][0])/2,y,z];p.forEach((a,i)=>{const c=p[(i+1)%p.length],A:P3=[a[0],y,z+a[1]],C:P3=[c[0],y,z+c[1]];if(a[0]===c[0]&&a[1]===c[1])return;if(up)b.tri(m,o,A,C,[1,0,0]);else b.tri(m,o,C,A,[1,0,0])})}
 let y=3.2;for(let i=0;i<decks;i++){const a=.17+.05*i,c=.79-(decks>4?.075:.105)*i,h=w*(.86-.05*i),e=.13,p=ring(a,c,h,e),q=ring(a,c-.012,h-.1,e),r=ring(a,c-.04,h-.3,e),R=ring(a-.135+.03*i,c-.015,h+.42,e);wall(W,p,q,y,y+.85);wall(G,q,r,y+.85,y+2.45);wall(W,R,R,y+2.4,y+2.95);lid(W,R,y+2.4,false);lid(D,R,y+2.95,true);b.slab(paint('steel',hull===0xf7f5ef?0xb99b62:hull),x0-L*(a+.24),y+2.67,z,L*.5,.1,2*h+.9)
  for(let j=0,m=low?3:9;j<m;j++)for(const s of [-1,1]){const X=x0-L*(a+.03+(c-e-a-.05)*j/(m-1));b.bar(W,[X,y+.8,z+s*(h-.06)],[X-.5,y+2.5,z+s*(h-.24)],.22,.16)}
  // Posts, sofa and rail on the terrace.
  const X=x0-L*(a-.12+.03*i),v=y+2.95;for(const s of [-1,1]){b.bar(W,[X-.3,y,z+s*h*.86],[X-.9,y+2.5,z+s*h*.86],.4,.16);b.bar(Z,[X,v+1,z+s*(h+.36)],[x0-L*(c-.18),v+1,z+s*(h+.36)],.055,.055)}b.bar(Z,[X,v+1,z-h-.36],[X,v+1,z+h+.36],.055,.055);for(const g of low?[.5]:[.3,.65])b.bar(Z,[X,v+g,z-h-.36],[X,v+g,z+h+.36],.035,.035);for(let g=0;g<(low?2:6);g++)b.bar(Z,[X,v,z-h-.36+g*(2*h+.72)/(low?1:5)],[X,v+1,z-h-.36+g*(2*h+.72)/(low?1:5)],.05,.05);b.slab(paint('canvas',[0xe9dfc8,0xc0202c,0x1f3f66][seed%3]),x0-L*a+1.2,y+.45,z,1.4,.9,h*1.2,'b');b.slab(D,x0-L*a+3,y+.6,z,1.2,.1,h*.8);if(!low)for(const s of [-1,1])k.person(x0-L*a+3+s*.9,y+.02,z+s*h*.5,false,s*PI/2);y+=2.95}
 // The arch with its domes, the mast, the ensign, and the lines of flags.
 const X=x0-L*.44,h=w*.5;for(const s of [-1,1])b.bar(W,[X+2.4,y,z+s*h],[X-.4,y+2.7,z+s*h*.8],1.3,.3);b.slab(W,X-.6,y+2.8,z,2.4,.35,h*1.9);b.slab(W,X+3.4,y+2.5,z,7,.14,h*2.1);for(const s of [-1,1])b.turn(W,X-.6,z+s*h*.62,[[.5,y+2.9],[.86,y+3.4],[.9,y+3.9],[.6,y+4.5],[0,y+4.75]],low?6:12);b.pipe(K,[[X-.6,y+2.9,z],[X-1.1,y+9.4,z]],.24,6,.08);for(const [u,q] of [[4.6,2.6],[6,1.8],[7.4,1.1]])b.slab(K,X-.75-u*.05,y+u,z,.25,.16,q*2);b.slab(W,X-.3,y+5.3,z,.3,.2,2.7)
 const mast:P3=[X-1.1,y+9.3,z];dressed(b,mast,[x0-L*.985,deck(1)+1.2,z],2.2,low?9:22);dressed(b,mast,[x0+.2,5,z],1.6,low?7:17);b.pipe(paint('timber',0x8a5a34),[[x0-.2,3.2,z],[x0+1.4,7,z]],.06,5);b.leaf(red(),[x0+.8,5.6,z],[x0+.75,5.2,z+2.4],[x0+1.2,6.2,z+2.4],[x0+1.3,6.7,z]);b.leaf(snow(),[x0+.35,4.6,z],[x0+.3,4.2,z+2.4],[x0+.75,5.2,z+2.4],[x0+.8,5.6,z])
 // Gangway to the quay, and fenders down her side.
 b.bar(D,[x0-.2,3.2,z+t*.5],[-65.6,.5,z+t*.5],1,.12);for(const s of [-1,1])b.pipe(Z,[[x0-.2,4.2,z+t*.5+s*.5],[-65.6,1.5,z+t*.5+s*.5]],.03,4);for(let i=0;i<(low?2:5);i++)for(const s of [-1,1]){const p=skin(.1+i*.12,.5,s,.35);b.turn(paint('fibre',hull===0x18304f?0xf2efe6:0x1f3a5c),p[0],p[2],[[0,p[1]-.9],[.3,p[1]-.7],[.3,p[1]+.6],[0,p[1]+.8]],low?5:8)}
}
// A classic ketch: dark hull, varnish, two tall masts with the sails stowed on the booms.
function ketch(b:Body,x0:number,z:number,low:boolean){
 const L=44,w=4,H=paint('steel',0x14283f),D=teak(),V=paint('timber',0x8f5a30),K=paint('steel',0x23282a),n=low?8:18,q=(t:number,v:number,s:number):P3=>[x0-1.5-t*L*(.86+.14*v)+(1-v)*-3,-1.4+v*(2.9+1.5*t*t),z+s*w*max(.02,(1-abs(2*t-.86)**2.6*(t>.43?.72:.42)))*(.6+.4*v)]
 for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n;for(const s of [-1,1]){const p=s>0?[c,a]:[a,c];for(const [v0,v1,m] of [[0,.22,paint('steel',0x7a2622)],[.22,.27,gold()],[.27,1,H]] as [number,number,T.Material][])b.quad(m,q(p[0],v0,s),q(p[1],v0,s),q(p[1],v1,s),q(p[0],v1,s),[1,0,0]);b.bar(V,q(a,1,s),q(c,1,s),.16,.2,false)}b.quad(D,q(a,1,1),q(a,1,-1),q(c,1,-1),q(c,1,1),[1,0,0])}
 b.quad(H,q(0,0,1),q(0,0,-1),q(0,1,-1),q(0,1,1));b.slab(V,x0-17,2.2,z,12,1.2,3.4,'b');b.slab(V,x0-29,2.3,z,5,1,2.6,'b');b.bar(V,q(1,1,0),[x0-L-8,4.6,z],.3,.3)
 for(const [t,h] of [[.56,43],[.24,33]]){const x=x0-1.5-t*L;b.pipe(V,[[x,1,z],[x-.4,h,z]],.24,7,.1);b.pipe(V,[[x,3.8,z],[x+t*20+2,4.3,z]],.17,6);b.pipe(snow(),[[x+.4,4.3,z],[x+t*10,4.75,z],[x+t*20+1,4.5,z]],.42,7,.24);for(const u of [.4,.68]){b.bar(V,[x-.2,h*u,z-1.9],[x-.2,h*u,z+1.9],.14,.1)}for(const s of [-1,1]){b.pipe(K,[[x,1.6,z+s*w*.9],[x-.2,h*.4,z+s*1.9],[x-.2,h*.68,z+s*1.9],[x-.4,h*.97,z]],.03,3);b.pipe(K,[[x,1.6,z+s*w*.8],[x-.2,h*.4,z+s*1.9]],.03,3)}}
 const A:P3=[x0-26.5,42.8,z],B:P3=[x0-12.4,32.8,z];dressed(b,A,[x0-L-7.6,4.8,z],1,low?10:30);b.pipe(K,[A,B],.03,3);dressed(b,B,[x0-1.2,3,z],1,low?8:20);for(const u of [-31,-34])b.pipe(K,[[x0-26.7,36,z],[x0+u-8,3.6,z]],.035,3)
}
// The quay between rail and water: stone coping, bollards, lanterns, tubs of flowers and those who came by sea.
function quay(k:Work,low:boolean){
 const {b}=k,S=stone(),K=paint('steel',0x23302c);b.slab(S,-68.6,.02,2,1.3,.5,150,'b',[0,0,1]);b.slab(paint('stone',0xb7ab95),-69.2,-1.1,2,.3,2,150,'b')
 for(let z=-66;z<=70;z+=8.5)b.turn(K,-67.6,z,[[.34,.2],[.26,.35],[.22,.75],[.4,.95],[.36,1.1],[0,1.18]],low?6:10)
 for(let z=-54;z<=58;z+=16){b.turn(K,-65.2,z,[[.3,0],[.3,.3],[.13,.5],[.1,1.6],[.07,5]],low?5:9);for(const s of [-1,0,1]){b.pipe(K,[[-65.2,4.6,z],[-65.2,s?4.9:5.3,z+s*.7]],.04,4);ball(b,paint('glass',0xfff2d2),-65.2,s?5.15:5.75,z+s*.75,.25,low?5:8)}}
 for(const z of [39,20,0,-19.6,-48])b.slab(red(),-60,.03,z+2.4,11,.05,1.6,'b')
 for(let i=0,n=low?26:110;i<n;i++){const z=-56+112*k.r();k.person(-48.6-(i%3?1.6*k.r():14*k.r()),0,z,false,PI/2+(k.r()-.5)*(i%3?.5:4))}
}

// ---------------------------------------------------------------- the quay ahead
// Seven houses of the harbour front, none of one height: shops below, French windows with a
// step of iron, louvred shutters half of which are closed against the sun, a zinc attic or a flat roof.
const front=[[-83,15.5,5,0xf2dcb4,0x5f7f6b,1],[-67.2,12,4,0xe9b79c,0x8a9aa0,0],[-54,14,6,0xf7efdc,0x4d6d7a,2],[-39.6,11,4,0xeccb8d,0x6d7f5a,0],[34,16.5,6,0xf4e3c6,0x7a8f86,2],[49.6,12.5,5,0xe6a88f,0x55706a,1],[64,14,4,0xf6ead0,0x8b6d55,0]]
function immeuble(b:Body,x:number,z:number,w:number,floors:number,wall:number,blind:number,top:number,i:number,low:boolean){
 const f=new Face(b,x,1,z,.03*sin(i*4)),W=paint('render',wall),S=stone(),K=paint('steel',0x2c3431),B=paint('timber',blind),g=4.6,s=3.35,h=w/2,H=g+floors*s,D=12,n=round(w/2.9),a=w/n,r=(p:number,q=0)=>lot([i*3.1,p,q])
 f.box(W,-h,h,g,H,-D,0,'b');f.box(S,-h,h,-1,g-.35,-D,.06,'bk');f.box(S,-h-.1,h+.1,g-.35,g-.05,-.2,.34,'k');for(const e of [-1,1])for(let v=0;v<(low?0:floors*3);v++)f.box(S,e>0?h-.75-.2*(v%2):-h,e>0?h:.75+.2*(v%2)-h,g+v*s/3+.06,g+(v+1)*s/3-.06,0,.07,'k')
 for(let c=0;c<n;c++){const u=-h+(c+.5)*a
  // The shop: a dark room, its name on a board, and an awning wound out as far as somebody liked it.
  f.box(paint('timber',[0x24332f,0x4b2a26,0x2b3444,0x6d5a3c][floor_(r(c>>1,9)*4)]),u-a/2+.12,u+a/2-.12,0,3.7,.06,.13,'kb');f.box(glass(),u-a/2+.32,u+a/2-.32,.55,2.85,.13,.16,'k');if(r(c,8)<.35)f.box(paint('glass',0xf0c98c),u-a/2+.4,u+a/2-.4,2.2,2.75,.16,.17,'k')
  const out=[.35,1.9,2.5,1.2][floor_(r(c>>1,7)*4)],C=[red(),snow(),paint('canvas',0x2f5d6b),paint('canvas',0xd9b46a)][(i+(c>>1))%4],m=low?1:4;for(let e=0;e<m;e++){const u0=u-a/2+.1+e*(a-.2)/m,u1=u0+(a-.2)/m,Q=e%2&&(i+c)%3?snow():C,d=.5+.42*out;b.leaf(Q,f.at(u0,3.62-d,out),f.at(u1,3.62-d,out),f.at(u1,3.62,.16),f.at(u0,3.62,.16),f.way(0,0,1));b.leaf(Q,f.at(u0,3.36-d,out+.02),f.at(u1,3.36-d,out+.02),f.at(u1,3.62-d,out),f.at(u0,3.62-d,out))}
  for(let e=0;e<floors;e++){const v=g+e*s+.12,t=e===floors-1?1.95:2.45,z=1.15,q=.65+.6*r(c,e);f.box(S,u-z/2-.16,u+z/2+.16,v-.04,v+t+.2,0,.09,'k');washed(b,[q,q,q*1.04],()=>f.box(glass(),u-z/2,u+z/2,v,v+t,.09,.11,'k'));f.box(white(),u-.03,u+.03,v,v+t,.11,.14,'ktb');f.box(white(),u-z/2,u+z/2,v+t*.72,v+t*.72+.05,.11,.14,'klr')
   if(r(c,e+20)<.09)f.box(paint('glass',0xf3cd8c),u-z/2+.05,u+z/2-.05,v+.05,v+t-.1,.11,.115,'k')
   // Shut, ajar or folded back: everybody has another window in the sun.
   const y=r(c,e+30);if(y<.24)f.box(B,u-z/2,u+z/2,v,v+t,.12,.17,'k');else if(y<.34)f.box(B,u-z/2,u,v,v+t,.12,.17,'k');else if(y<.93)shutters(f,u,v,z,t,B,.1,!low)
   if(!low&&r(c,e+40)<.10)cooler(f,u+.95,v+.1,.02)
   const wide=e===1||e===floors-2&&top!==0;if(!wide&&r(c,e+50)<.8){f.box(S,u-.92,u+.92,v-.16,v-.04,0,.62,'k');const k=low?4:13;for(const y of [.12,.98])f.box(K,u-.9,u+.9,v+y,v+y+.035,.56,.60,'');for(let j=0;j<=k;j++)f.box(K,u-.9+j*1.8/k-.012,u-.9+j*1.8/k+.012,v,v+.98,.57,.59,'tb');if(r(c,e+60)<.36)f.box(paint('canvas',[0xc23b4a,0x5e8a45,0xd9799a][c%3]),u-.75,u+.6,v+.12,v+.42,.4,.72,'b')}
   if(r(c,e+70)<.13){const o=1.25,A=[red(),paint('canvas',0x3d6b74),snow()][c%3];b.leaf(A,f.at(u-.95,v+t-.55,o),f.at(u+.95,v+t-.55,o),f.at(u+.95,v+t+.15,.12),f.at(u-.95,v+t+.15,.12),f.way(0,0,1))}
   b.drip(f.yaw,f.at(u+.5,v-.18,0),.22+.2*r(c,e),1+1.4*r(e,c),.5)}}
 for(const e of [1,...top?[floors-2]:[]]){const v=g+e*s-.04,k=low?round(w):round(w/.16);f.box(S,-h+.3,h-.3,v-.14,v,0,.95,'k');for(const y of [.14,1.0])f.box(K,-h+.34,h-.34,v+y,v+y+.04,.86,.90,'');for(let j=0;j<=k;j++){const u=-h+.36+j*(w-.72)/k;f.box(K,u-.013,u+.013,v,v+1,.87,.89,'tb')}for(let j=0;j<n;j++)if(j)f.box(paint('sheet',0xb8c0bd),-h+j*a-.03,-h+j*a+.03,v,v+1.9,.1,.86,'')}
 f.box(S,-h-.35,h+.35,H-.3,H+.12,-.4,.62,'');if(top===2)mansard(f,{u0:-h,u1:h,o0:-D,o1:0,v:H+.1,up:3.1,set:1,rise:.8,tiles:[slate(),paint('sheet',0x78838a)],trim:paint('zinc',0xa9b2b4),step:low?1.6:.7});else if(top===1)parapet(f,S,-h,h,H+.12,.2,.95,low,3.1);else{const R=[0xb56a48,0xc27a55].map(c=>paint('brick',c));courses(b,R,f.at(-h-.4,H+.1,.6),f.at(h+.4,H+.1,.6),f.at(h+.4,H+2.3,-D/2),f.at(-h-.4,H+2.3,-D/2),low?1.4:.5,W);for(const e of [-1,1])b.tri(W,...(e>0?[f.at(h,H,0),f.at(h,H,-D),f.at(h,H+2.2,-D/2)]:[f.at(-h,H,-D),f.at(-h,H,0),f.at(-h,H+2.2,-D/2)]) as [P3,P3,P3])}
 if(top===2)for(let c=0;c<n-1;c++){const u=-h+(c+1)*a;f.box(S,u-.75,u+.75,H+.7,H+2.8,-1.5,.1,'k');f.box(glass(),u-.5,u+.5,H+.95,H+2.45,.1,.13,'k');f.box(white(),u-.025,u+.025,H+.95,H+2.45,.13,.16,'k')}
 stack(f,h*(.35+.3*r(1,1))*(i%2?1:-1),H+(top===2?3.2:.6),-D*.45,1.3,2.1,.7,W,3);if(!low)downpipe(f,(i%2?-1:1)*(h-.15),0,H-.4)
 if(top===1){const [px,py,pz]=f.at(-h*.3,H+.2,-3);b.pipe(white(),[[px,py,pz],[px,py+2.5,pz]],.03,5);for(let e=0;e<8;e++){const p=e*PI/4,q=(e+1)*PI/4;b.leaf(e%2?red():snow(),[px,py+2.7,pz],[px+1.9*cos(q),py+2.1,pz+1.9*sin(q)],[px+1.9*cos(p),py+2.1,pz+1.9*sin(p)],[px,py+2.7,pz])}}
}
const floor_=Math.floor
function harbourFront(k:Work,land:T.Object3D,low:boolean){
 const {b}=k;front.forEach(([x,w,floors,wall,blind,top],i)=>immeuble(b,x,-101-2.2*lot([i,1,2]),w,floors,wall,blind,top,i,low))
 const y=1.05;b.slab(paint('stone',0xd9cbb0),-4,y-.75,-84.6,172,1.5,34.8,'b',[1,0,0]);for(let i=0,n=low?16:44;i<n;i++){const t=.86+.22*lot([i,6,2]);washed(b,[t,t,t*.98],()=>b.slab(stone(),-90+172*(i+.5)/n,y-.02,-67.3,172/n-.03,.24,.7,'b',[1,0,0]))}for(const x of [-16,20])for(let e=0;e<5;e++)b.slab(stone(),x,y-.12-.2*e,-66.8+.32*e,4.2,.2,.36,'b');b.slab(stone(),-4,y+.1,-94.5,172,.3,.4,'b',[1,0,0])
 // The riders' side of the quay: a ring of sand laid over plates, boxes under canvas, a deck to be seen on.
 const ride=schooling(k,{x0:-33,x1:-3,z0:-88,z1:-70.5,y,sand:0xd9c6a2,edge:'white',poles:[[0xc0202c,0xf8f4ea],[0x1f3f66,0xf8f4ea]],gate:-12,seed:6}),home=boxes(k,{x:12,y,z:-89,yaw:-.03,n:7,cloth:0xf6f1e4,door:0x8a6844,trim:0xaf2936,seed:61})
 loft(k,{x:10,y,z:-71.5,yaw:.02,w:17,d:6.4,h:3.3,floor:teak(),post:white(),front:[0xf8f4ea,0xf1ead8],shade:{c1:0xc0202c,c2:0xf8f4ea,rise:.9},seed:62,full:.8})
 stall(k,-39.5,y,-73,.16,4.4,0xc0202c,0xf8f4ea,0xe9e0cc,63);stall(k,-45.6,y,-72.2,.1,3.6,0xf1e3bf,0xf8f4ea,0x4e6b5e,64);tables(k,[[-41.4,-69.6],[-37.2,-68.9],[-46.3,-69.4],[24,-70.4],[27.6,-69.2]],y,[0xf8f4ea,0xc0202c,0xf1e3bf],65)
 onlookers(k,{x0:-44,x1:24,z:-64.3,y:.05,full:.42});herd(land,[...ride,...home])
}

// ---------------------------------------------------------------- the Rock
// Six centuries on one ridge: keeps of the first fortress, the long house of the princes between
// them, tiled roofs and chimneys behind, ramparts that lean into the rock below.
function palace(root:T.Object3D,low:boolean){
 const g=group(root),b=new Body(),f=new Face(b,84,54,-318,-.57),C=paint('render',0xe9cd9c),C2=paint('render',0xddbb8a),O=paint('stone',0xb39d78),S=paint('stone',0xeadbbb),R=[0xb0654a,0xbf7655,0x9f5a42].map(c=>paint('brick',c)),N=glass(),K=paint('steel',0x2a3136)
 // Battlements on small arches: they overhang, and no two merlons have weathered alike.
 const teeth=(q:Face,u0:number,u1:number,v:number,o:number,m:T.Material=S,every=2.9)=>{const n=max(2,round((u1-u0)/every)),w=(u1-u0)/n;if(!low)for(let i=0,k=round((u1-u0)/1.35);i<k;i++){const u=u0+(i+.5)*(u1-u0)/k;q.box(m,u-.24,u+.24,v-2.4,v-1.2,o-.2,o+.62,'kt')}q.box(m,u0-.75,u1+.75,v-1.25,v+.1,o-1,o+.8,'');for(let i=0;i<n;i++){const r=lot([i,u0,v+q.yaw]);if(r<.06)continue;const t=.84+.26*r;b.hue=[t,t,t*.97];q.box(m,u0+(i+.16)*w,u0+(i+.78+.08*r)*w,v,v+1.6+.35*r,o+.05,o+.8,'b');b.hue=undefined}}
 const tower=(u:number,w:number,h:number,o:number,m:T.Material,foot=0)=>{const c=f.at(u,0,o-w);for(let i=0;i<4;i++){const q=new Face(b,c[0],f.y,c[2],f.yaw+i*PI/2),l=(v:number)=>w+(v<foot+7?(foot+7-v)*.12:0);b.quad(m,q.at(-l(foot),foot,l(foot)),q.at(l(foot),foot,l(foot)),q.at(w,foot+7,w),q.at(-w,foot+7,w),q.way(1,0));q.box(m,-w,w,foot+7,h,w-1,w,'kbt');teeth(q,-w,w,h,w,m===O?O:S);if(i===2)continue
   // Openings where a stair or a room asked for them.
   const k=round(h/8);for(let j=1;j<k;j++){const r=lot([u,j,i]),v=foot+4+j*(h-foot-10)/k+2.4*r;if(r<.24)continue;if(r<.52){q.box(N,(r-.4)*w*2-.28,(r-.4)*w*2+.28,v,v+2,w-.2,w+.13,'k');continue}for(const e of r>.8?[-.42,.36]:[(r-.66)*3])sash(q,e*w,v,1.6,3.1+.6*r,w,S,N,low,2,3,.42)}}
  b.quad(paint('concrete',0xa69a80),...([[-w,w],[w,w],[w,-w],[-w,-w]].map(([x,z])=>f.at(u+x,h-.1,o-w+z)) as [P3,P3,P3,P3]))}
 const wing=(u0:number,u1:number,h:number,o:number,deep:number,m:T.Material,rows:[number,number,number,number][],rise=4.2)=>{f.box(m,u0,u1,-4,h,o-deep,o,'b');f.box(S,u0,u1,h-.7,h,o-.3,o+.55,'k');courses(b,R,f.at(u0-.4,h,o+.9),f.at(u1+.4,h,o+.9),f.at(u1+.4,h+rise,o-deep/2),f.at(u0-.4,h+rise,o-deep/2),low?2.4:1.05);courses(b,R,f.at(u1+.4,h,o-deep-.6),f.at(u0-.4,h,o-deep-.6),f.at(u0-.4,h+rise,o-deep/2),f.at(u1+.4,h+rise,o-deep/2),2.4)
  for(const e of [u0,u1])b.tri(m,f.at(e,h,e===u0?o-deep:o),f.at(e,h,e===u0?o:o-deep),f.at(e,h+rise,o-deep/2));for(const [v,w,t,gap] of rows){const n=round((u1-u0)/gap);for(let i=0;i<n;i++){const r=lot([i,v,u0]);if(r<.09)continue;const u=u0+(i+.5)*(u1-u0)/n+.7*(r-.5);sash(f,u,v,w,t,o,S,N,low,2,3,.36);if(r>.3&&!low)shutters(f,u,v,w+.3,t,paint('timber',r>.62?0x6f8f86:0x7d8f7a),o+.12,false)}}
  for(let i=0;i<3;i++){const r=lot([i,u1,3]);stack(f,u0+(u1-u0)*(.14+.3*i+.12*r),h+1.4,o-deep*(.3+.3*r),1.3,3.8+1.6*r,1.1,m,2+(i%2),R[1])}}
 wing(-50,-18,27.5,-3,15,C,[[4,1.9,3.8,5.2],[12.4,1.9,4.2,5.2],[20.2,1.6,3,5.2]]);wing(-9,23,32,0,17,C2,[[25,1.8,3.6,4.7]],4.8);wing(30,45,22.5,-4,13,C,[[4.4,1.8,3.6,5],[12.6,1.8,3.8,5]],3.6);wing(-32,8,36,-22,12,C2,[[30,1.6,3.2,5.6]],4)
 // The gallery of the princes looks at the sea: a row of arches, painted behind.
 arches(new Face(b,...f.at(0,0,.15),f.yaw),S,{u0:-8.4,u1:22.4,n:8,v0:12.4,v1:22.6,w:2.7,spring:17.6,deep:1.1,glass:paint('render',0x8d5f45),trim:S,low});f.box(S,-8.8,22.8,11.4,12.4,0,.9,'k');for(let i=0;i<5;i++)sash(f,-5+i*6.1,3.6,2,4,0,S,N,low,2,3,.4)
 tower(-57,8.4,46,4,O,-6);tower(-13.5,5.6,38,3,O);tower(26.4,4.4,47,2.6,C);tower(54,9.6,54,5,C,-6)
 // The clock over the gate stands at ten past two.
 f.box(S,3.6,8.4,34.8,39.6,-1,.6,'kb');f.box(S,2.9,9.1,33.8,34.8,-1.4,1);for(let i=0;i<12;i++){const a=i*PI/6;f.box(K,6+1.9*sin(a)-.14,6+1.9*sin(a)+.14,37.2+1.9*cos(a)-.2,37.2+1.9*cos(a)+.2,.6,.85,'k')}b.bar(K,f.at(6,37.2,.9),f.at(7.3,37.9,.9),.24,.1);b.bar(K,f.at(6,37.2,.9),f.at(7,38.6,.9),.18,.1)
 // Ramparts under it, two of them, with a sentry box at the turn and ivy that nobody dares to cut.
 for(const [u0,u1,v0,v1,o0,o1] of [[-72,-20,-16,2.5,13,9],[-20,31,-18,.5,15.5,11],[31,70,-16,3.4,14,10]]){const n=low?2:9;for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,c=u0+(u1-u0)*(i+1)/n,t=.86+.2*lot([i,u0,1]),e=.86+.2*lot([i+1,u0,1]);b.tri(O,f.at(a,v0,o0),f.at(c,v0,o0),f.at(c,v1,o1),f.way(1,0),undefined,undefined,undefined,[[t*.72,t*.72,t*.68],[e*.72,e*.72,e*.68],[e,e,e*.97]]);b.tri(O,f.at(a,v0,o0),f.at(c,v1,o1),f.at(a,v1,o1),f.way(1,0),undefined,undefined,undefined,[[t*.72,t*.72,t*.68],[e,e,e*.97],[t,t,t*.97]])}f.box(S,u0,u1,v1,v1+.5,o1-1.2,o1+.4,'k');f.box(O,u0,u1,v1+.5,v1+1.5,o1-1,o1,'kb')}
 {const p=f.at(-20,0,11.4);b.turn(S,p[0],p[2],[[.3,p[1]-4],[1.5,p[1]-1],[1.5,p[1]+3.4],[1.9,p[1]+3.6],[.1,p[1]+5.8]],low?7:12)}
 b.pipe(white(),[f.at(54,54,-5),f.at(54,77,-5)],.26,6,.14);const n=low?3:8,q=(u:number,v:number):P3=>f.at(54+13*u,76.4-8.4*v-1.4*u*u+.5*sin(u*8)*u,-5+1.5*sin(u*7+.6)*u);for(let i=0;i<n;i++){const x=i/n,y=(i+1)/n,t=1-.2*sin(x*8);b.hue=[t,t,t];b.leaf(red(),q(x,.5),q(y,.5),q(y,0),q(x,0));b.leaf(snow(),q(x,1),q(y,1),q(y,.5),q(x,.5));b.hue=undefined}
 // The white cathedral among the roofs of the old town.
 const c=new Face(b,-118,54,-352,.1),W=paint('stone',0xf7f0e0);c.box(W,-9,9,0,24,-46,0,'b');pediment(c,W,-9,9,24,5,0,3);arches(new Face(b,...c.at(0,0,.1),c.yaw),W,{u0:-8,u1:8,n:3,v0:0,v1:12,w:3.4,spring:7,deep:.8,glass:N,trim:S,low});for(const s of [-1,1]){c.box(W,s*12-4.4,s*12+4.4,0,33,-9,1,'b');for(const e of [-1.5,1.5])c.box(paint('render',0x4a4238),s*12+e-.8,s*12+e+.8,24,30,1,1.3,'k');c.box(S,s*12-5,s*12+5,33,34,-9.6,1.6,'');const [x,y,z]=c.at(s*12,34,-4);b.turn(paint('sheet',0x8fa39a),x,z,[[4.4,y],[4,y+2.4],[2.6,y+4.6],[.3,y+6.4]],4,[0,1,0],undefined,PI/4,PI/4+2*PI)}
 b.into(g);settle(g,{cast:false});aired(g,1.25,1.2);g.name='Palace on the Rock'
}

// ---------------------------------------------------------------- the casino
function casino(root:T.Object3D,low:boolean){
 const b=new Body(),f=new Face(b,-18,6,158,PI),C=cream(),S=stone(),G=glass(),A=gold(),W=30,e=18
 f.box(C,-W,W,0,e,-24,-.6,'bk');arches(f,C,{u0:-W,u1:-9,n:4,v0:0,v1:9,w:3.2,spring:5,deep:.6,glass:G,bars:white(),trim:S,low});arches(f,C,{u0:9,u1:W,n:4,v0:0,v1:9,w:3.2,spring:5,deep:.6,glass:G,bars:white(),trim:S,low});f.sheet(C,-W,9,W,e);f.box(S,-W-.3,W+.3,8.7,9.4,0,.6,'k');f.box(S,-W-.5,W+.5,e-.6,e+.4,-24,.9,'');parapet(f,S,-W,W,e+.4,.5,1.3,low,5.2)
 for(let i=0;i<8;i++){const u=(i<4?-W:9)+(i%4+.5)*21/4;sash(f,u,10.6,2.2,4.6,0,S,G,low,2,4,.36);pediment(f,S,u-1.7,u+1.7,15.7,.8,.35,.3)}for(const s of [-1,1])for(let i=0;i<=4;i++)f.box(S,s*(9+i*21/4)-.4,s*(9+i*21/4)+.4,0,e-.6,0,.4,'kb')
 // The middle: three doors under an iron canopy, a clock between two reclining figures.
 f.box(C,-9,9,0,e+3,-8,1.4,'bk');arches(new Face(b,...f.at(0,0,2),f.yaw),C,{u0:-9,u1:9,n:3,v0:2,v1:21,w:4,spring:12,deep:.7,glass:G,bars:A,trim:S,low});for(const u of [-9,-3,3,9]){const [x,y,z]=f.at(u,0,2.8);column(b,S,x,y,z,17,.62,low)}f.box(S,-10,10,e-.9,e+.6,1,3.8,'');f.box(S,-9.4,9.4,e+3,e+3.8,-8,2.6,'');f.box(S,-3,3,e+3.8,e+8.6,-1,2,'b');f.box(paint('render',0xf6efdd),-1.6,1.6,e+4.6,e+7.8,2,2.12,'k');for(let i=0;i<12;i++){const a=i*PI/6;f.box(paint('steel',0x222a2c),1.3*sin(a)-.09,1.3*sin(a)+.09,e+6.2+1.3*cos(a)-.13,e+6.2+1.3*cos(a)+.13,2.12,2.2,'k')}b.bar(paint('steel',0x222a2c),f.at(0,e+6.2,2.2),f.at(.75,e+6.8,2.2),.12,.06);b.bar(paint('steel',0x222a2c),f.at(0,e+6.2,2.2),f.at(-.2,e+7.4,2.2),.09,.06);pediment(f,S,-3.4,3.4,e+8.6,1.6,2,3)
 for(const s of [-1,1]){const [x,y,z]=f.at(s*5.4,e+3.8,1.6);statue(b,paint('zinc',0x6fa08c),x,y,z,3.4,low,PI,s)}
 f.box(paint('steel',0x3f5a50),-8,8,5.6,5.9,2,7.6,'k');for(const s of [-1,1])b.pipe(paint('steel',0x3f5a50),[f.at(s*7.4,5.7,7.2),f.at(s*7.4,9.6,2.1)],.08,4);for(let i=0;i<6;i++)f.box(S,-11-i*.4,11+i*.4,-.36*(i+1),-.36*i,2,8+.45*(i+1),'kb')
 f.box(S,-W-2,W+2,-7,-.02,-25,1.9,'b')
 // Two towers with bell domes of copper, and a great roof between them.
 for(const s of [-1,1]){const [x,,z]=f.at(s*17,0,-5);pavilion(b,x,z,5,e+1.6,13,low)}mansard(f,{u0:-W+2,u1:W-2,o0:-23,o1:-7,v:e+.5,up:5.5,set:2.4,rise:1.6,tiles:[copper(),paint('sheet',0x7dab96)],trim:A,step:low?2:1});void slate
 far(root,b,'Casino',1,1.1)
}

// ---------------------------------------------------------------- the town
const spread=(n:number)=>abs(sin(n*12.9898)*43758.5453)%1
// Height of the slope under the houses, read off the survey every fifty metres.
// The houses higher up stand taller, so that each row looks over the one below.
const X=[60,100,150,200,250,300,350,400],slope:number[][]=[[7,13,35,32,13,14,22,24],[7,13,13,13,13,14,28,32],[5,5,10,17,18,20,32,41],[0,1,6,12,17,24,36,49],[0,1,5,10,16,27,41,55],[0,1,6,13,21,32,47,63],[0,1,7,18,27,40,56,74],[0,1,9,24,36,50,68,88],[2,6,13,34,48,62,81,100]]
const ground=(x:number,z:number)=>{const j=max(0,Math.min(7.999,(z+250)/50)),q=(r:number[])=>{let i=0;while(i<6&&X[i+1]<x)i++;const t=max(0,Math.min(1,(x-X[i])/(X[i+1]-X[i])));return r[i]+(r[i+1]-r[i])*t},a=Math.floor(j);return q(slope[a])*(1-j+a)+q(slope[a+1])*(j-a)}
const sorbet=['#f3d3a2','#eebb9f','#f6e6c4','#efc98d','#eeb0a0','#f6dccf','#e3a084','#f7ecd6','#f3cdb4','#ecd294']
const terraces=[88,116,146,180,218,262].flatMap((x,j)=>Array.from({length:22},(_,i)=>{
 const n=j*31+i,q=spread(n+2),w=11+6*spread(n+7),z=-196+i*13.6+5*(j%2),h=11+13*spread(n+4)*(q>.5?1:.6)+max(0,x-110)*.24+7*sin(z*.021+j*.9),y=ground(x,z)
 return q<.13?[]:[{...box(x+9*(spread(n)-.5),z,13+4*spread(n+5),w,h+4,sorbet[(n*7+j*3)%10],0,q>.36?2:0,q>.7?'#b8674a':'#c27a55'),y:y-4,k:1}]
}).flat())
function build(m:Making){
 const {k,end}=begin(m,()=>1,1301),low=m.low,land=group(m.sc);land.name='Port Hercule'
 yacht(k,-71.5,39,47,5.3,3,0xf7f5ef,low,1);yacht(k,-71.5,20,49,5.8,4,0x18304f,low,2);yacht(k,-71.5,0,47,5.5,3,0x8d9ca3,low,3);yacht(k,-71.5,-19.6,52,6.6,5,0xf7f5ef,low,4);ketch(k.b,-70.5,-34.4,low);yacht(k,-71.5,-48,50,6,4,0x18304f,low,5);quay(k,low);harbourFront(k,land,low)
 palace(land,low);casino(land,low)
 // The corniche: a headland of pale limestone that breaks off towards the sea on the left.
 const top=(x:number)=>(ease(-300,-70,x)*250+ease(-90,30,x)*95-75*ease(70,260,x)+130*ease(300,620,x)+46*(ripple(x*.011,3)-.5)+16*(ripple(x*.04,9)-.5))*ease(1500,1000,x),cliff=(x:number,z:number)=>{const s=(-600-z)/300+.34*(ripple(x*.016,z*.004)-.5)+.12*(ripple(x*.05,z*.02)-.5);return top(x)*(s<.5?.9*max(0,s):s<.62?.45+(s-.5)*3.75:.9+.1*Math.min(1,(s-.62)*3))*(1-.5*ease(1.2,2,s))+9*(ripple(x*.07,z*.07)-.5)-6}
 massif(land,wilds(1.9,2.1,{rock:0xcdbf9f,rock2:0xa89878,wood:0x3a4a2a,wood2:0x6c7544,steep:.5,crown:8}),{x0:-360,x1:1500,z0:-1040,z1:-590,nx:low?120:320,nz:low?22:64,h:cliff,name:'Corniche'})
 const root=end();root.name='Great yachts';return root
}
export const monaco:Setting={
 roofs:{3:{build:gallery,way:'stone',open:shadeOf(shape),full:.86}},build,
 fair:{open:[false,false,true,false],clear:[24,28,40,30]},
 land:{keep:(x,z,h)=>!(h>0&&z<-60&&z>-150&&x>-120&&x<92)&&!(z<-60&&z>-97&&abs(x)<92)&&!(x>62&&x<332&&z>-214&&z<102&&(h>0||z>-160))&&!(z>112&&z<200&&x>-80&&x<56)&&!(h>0&&z>100&&z<150&&abs(x)<70)&&!(h>34&&z>100&&z<440&&abs(x+10)<150),built:terraces,
  plants:[[-21,-93,8.5],[-1,-94.5,10],[24,-95,9],[-48,-93.5,8],[30,-76,7.5],[42,-93,9.5]].map(([x,z,h],i)=>({kind:'palm' as const,x,z,h,w:h*.4,yaw:i*2.3,tint:.9+.05*(i%4),up:1}))}
}
