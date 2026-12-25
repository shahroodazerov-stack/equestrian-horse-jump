// London, on the South Grounds. The long brick hospital of the old soldiers
// stands right ahead: stone corners, white sashes, the portico under its
// lantern, two wings that hold the court. The rows on the left sit behind
// paired white columns under slate, with a clock and a lantern of their own.
// Over the roofs rise plane trees, the four slim chimneys and the great dome.
import * as T from 'three'
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {hedgerow} from '../village'
import {box,ridge,stand as far} from './behind'
import {Body,type P3} from './body'
import {Face,dial,hip} from './joinery'
import {loft,tables} from './far-end'
import {creeper,lot,marquee,washed} from './lived'
import {arches,ball,column,covered,gold,parapet,pediment,sash,shadeOf,statue,urn,type Shape} from './masonry'
import {P,begin,type Work} from './parts'
import type {Setting} from './places'
import {aired,ease,ripple} from './sward'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,round,max,min}=Math
const brick=()=>paint('brick',0x7e4f42),warm=()=>paint('brick',0x8a5039),stone=()=>paint('stone',0xcfc6b1),white=()=>paint('timber',0xe9e5d8),lead=()=>paint('zinc',0x7c8587),glass=()=>paint('glass',0x27343b),slates=()=>[0x4b4e52,0x55544f,0x444a4d,0x595a50].map(c=>paint('stone',c)),black=()=>paint('steel',0x1c1f21)
// Three hundred years of coal smoke: the brick comes from many kilns, was mended in patches and
// is dark under the eaves, the stone is pale only where the rain reaches it.
const smoked=(top:number)=>(u:number,v:number):P3=>{const n=ripple(u*.23+7,v*.31+3),m=ripple(u*.9+31,v*.7),k=(.70+.42*n+.16*m)*(1-.30*ease(top-3.4,top,v))*(1-.18*ease(1.6,0,v));return [k*(1.02+.08*m),k,k*(.94+.10*n)]}
// A wall in squares of three metres, each corner as it has aged.
function aged(f:Face,m:T.Material,u0:number,v0:number,u1:number,v1:number,low:boolean){
 if(low){f.sheet(m,u0,v0,u1,v1);return}
 const {b}=f,tone=smoked(v1),nu=max(1,round((u1-u0)/2.9)),nv=max(2,round((v1-v0)/2.4)),l=f.way(1,0),z=f.way(0,0,1);b.wall(m,f.yaw,f.at(u0,v0),f.at(u1,v0),f.y+v0,f.y+v1,l)
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const [a,c]=[i,i+1].map(q=>u0+(u1-u0)*q/nu),[d,e]=[j,j+1].map(q=>v0+(v1-v0)*q/nv),A=f.at(a,d),B=f.at(c,d),C=f.at(c,e),D=f.at(a,e),[x,y,t,q]=[tone(a,d),tone(c,d),tone(c,e),tone(a,e)];b.tri(m,A,B,C,l,z,z,z,[x,y,t]);b.tri(m,A,C,D,l,z,z,z,[x,t,q])}
}
const dim=(b:Body,k:number,draw:()=>void)=>washed(b,[k,k*.985,k*.95],draw)

// An eight-sided lantern: arches between posts, a bell of lead, a gilded ball.
function lantern(b:Body,x:number,y:number,z:number,s:number,low:boolean){
 const W=stone(),L=lead(),n=8,o=PI/8,t=o+2*PI;b.turn(W,x,z,[[2.7,0],[2.7,.9],[2.9,1],[2.9,1.25],[2.45,1.3]].map(([r,v])=>[r*s,y+v*s]),n,[1,0,0],undefined,o,t);b.turn(paint('render',0x3b4348),x,z,[[1.75*s,y+1.25*s],[1.75*s,y+5.6*s]],n,[0,1,0],undefined,o,t)
 for(let i=0;i<n;i++){const a=i*PI/4+o,q=(r:number,v:number):P3=>[x+r*s*sin(a),y+v*s,z+r*s*cos(a)];column(b,W,...q(2.25,1.25),4.4*s,.2*s,true);const f=new Face(b,x+2.05*s*sin(i*PI/4),y,z+2.05*s*cos(i*PI/4),i*PI/4);f.box(W,-.85*s,.85*s,4.7*s,5.6*s,-.1,.08,'k');f.box(W,-.75*s,.75*s,1.25*s,2.1*s,-.1,.05,'k')}
 b.turn(W,x,z,[[2.5,5.55],[2.85,5.7],[2.85,6],[2.5,6.05]].map(([r,v])=>[r*s,y+v*s]),n,[1,0,0],undefined,o,t);b.turn(L,x,z,[[2.6,6.05],[2.5,6.6],[2.1,7.5],[1.4,8.3],[.75,8.75],[.6,9],[.6,9.9],[.85,10],[.5,10.6],[.12,11.2],[.1,11.8]].map(([r,v])=>[r*s,y+v*s]),low?n:16);ball(b,gold(),x,y+12*s,z,.32*s,low?6:10);b.pipe(gold(),[[x,y+12.2*s,z],[x,y+13.8*s,z]],.05*s,4);b.leaf(gold(),[x,y+13.2*s,z],[x+1.1*s,y+13.15*s,z],[x+1.1*s,y+13.55*s,z],[x,y+13.45*s,z])
}
// Corner stones, long and short in turn.
const quoins=(f:Face,u0:number,u1:number,v0:number,v1:number,low:boolean)=>{const n=low?1:round((v1-v0)/.95),S=stone();for(const [u,s] of [[u0,1],[u1,-1]])for(let i=0;i<n;i++){const w=low?.9:i%2?1.35:.85,a=v0+i*(v1-v0)/n;dim(f.b,.66+.42*lot([u,a,s])*(1-.3*i/n),()=>f.box(S,s>0?u:u-w,s>0?u+w:u,a+.02,a+(v1-v0)/n-.02,0,.09,'k'))}}
// White cornice on a row of blocks.
function cornice(f:Face,m:T.Material,u0:number,u1:number,v:number,low:boolean,s=1){f.box(m,u0,u1,v-.75*s,v-.45*s,0,.18*s,'k');f.box(m,u0-.3*s,u1+.3*s,v-.12*s,v+.18*s,-.3,.95*s,'');const n=round((u1-u0)/(low?2.6:.85)/s);for(let i=0;i<=n;i++){const u=u0+.2+i*(u1-u0-.4)/n;f.box(m,u-.13*s,u+.13*s,v-.45*s,v-.12*s,0,.75*s,'kt')}}
function stack(b:Body,f:Face,u:number,o:number,v0:number,v1:number,low:boolean){const B=warm(),t=lot([u,v1,o]);for(const [a,c,k] of [[0,.45,.92],[.45,.78,.76],[.78,1,.55]])dim(b,k*(.86+.24*t),()=>f.box(B,u-1.5,u+1.5,v0+(v1-v0)*a,v0+(v1-v0)*c,o-.75,o+.75,'bt'));dim(b,.62,()=>{f.box(stone(),u-1.7,u+1.7,v1-.9,v1-.6,o-.95,o+.95);f.box(B,u-1.62,u+1.62,v1-.3,v1,o-.87,o+.87)});for(let i=0;i<4;i++){if(lot([u,i,v1])<.13)continue;const p=f.at(u-1.1+i*.73,v1,o);const h=.8+.45*lot([i,u,o]);b.turn(paint('brick',i%2?0xa8734e:0x8f5c42),p[0],p[2],[[.24,p[1]],[.17,p[1]+h],[.22,p[1]+h+.1]],low?5:8)}}
function dormer(b:Body,f:Face,u:number,v:number,o:number,low:boolean,w=1.5){f.box(white(),u-w/2-.2,u+w/2+.2,v,v+2.1,o-3,o,'b');f.box(glass(),u-w/2,u+w/2,v+.25,v+1.85,o,o+.04,'k');if(!low){f.box(white(),u-.04,u+.04,v+.25,v+1.85,o+.04,o+.08,'k');for(const q of [.65,1.05,1.45])f.box(white(),u-w/2,u+w/2,v+q-.03,v+q+.03,o+.04,o+.08,'k')}const P_=(x:number,y:number,z:number)=>f.at(u+x,v+y,o+z),e=w/2+.4;b.tri(white(),P_(-e,2.1,.1),P_(e,2.1,.1),P_(0,3,.1));b.quad(lead(),P_(-e,2.05,-3),P_(-e,2.05,.25),P_(0,3.1,.25),P_(0,3.1,-3));b.quad(lead(),P_(e,2.05,.25),P_(e,2.05,-3),P_(0,3.1,-3),P_(0,3.1,.25))}

// ---------------------------------------------------------------- the rows
const shape:Shape={eave:[9.9,-2.4],ridge:[14,-11],tail:[10.2,-19.4]}
function stand(m:Making){
 const low=m.low,W=white(),S=stone(),B=brick();return covered(m,{shape,tiles:slates(),lining:W,beam:paint('timber',0xe9e4d6),trim:W,wall:B,stone:S,bays:11,seed:191,step:.42,front:-3.1,
  post({b},x,top,z){b.slab(B,x,1.1,z,1.7,2.2,.8,'b');b.slab(S,x,2.26,z,1.95,.16,1);for(const s of [-1,1])column(b,W,x+s*.46,2.34,z,top-2.34,.2,low)},
  back(k,inner,outer,half,top){inner.sheet(B,-half,6.96,half,top);inner.box(S,-half,half,7,7.35,0,.08,'k');for(let i=0;i<22;i++){const u=-half+(i+.5)*5.25;inner.window(k,u,7.7,1.5,1.7,{bars:[3,4],sill:false});if(i%2)inner.box(S,u-2.95,u-2.3,6.96,top,0,.14,'k')}
   arches(outer,B,{u0:-half,u1:half,n:22,v0:0,v1:6.4,w:2.7,spring:3.6,deep:.45,glass:glass(),bars:W,trim:S,low});outer.sheet(B,-half,6.4,half,top+.2);outer.box(S,-half,half,6.3,6.6,0,.16,'k');for(let i=0;i<22;i++)outer.window(k,-half+(i+.5)*5.25,7.2,1.4,1.9,{bars:[3,4]});cornice(outer,W,-half,half,top+.1,low)},
  dress(k,f,half){
   const {b}=k,e=new Face(b,0,0,-2.55);cornice(e,W,-half,half,9.72,low,.75);
   for(const s of [-1,1])for(let i=1;i<6;i++){if(i===5)continue;dormer(b,f,s*(8+i*10.4),11.05,-5.1,low,1.5)}
   // The middle bay steps out under a pediment, and the clock tells the time to the whole ring.
   pediment(e,W,-6.2,6.2,9.95,3.5,.55,9,slates()[0]);dial(k,e,0,11.35,1.02,low,gold(),'#14213d');for(const s of [-1,1])urn(b,S,s*6.4,10.4,-2.2,1,low)
   for(const s of [-1,1])stack(b,new Face(b,s*half*.98,0,-14),0,0,10,16,low)
   b.slab(S,0,13.6,-11,4.6,1.6,4.6);lantern(b,0,14.2,-11,.62,low)
  }})
}

// ---------------------------------------------------------------- the long gallery
// Over the rows on the right an orangery of the same brick: tall arched windows,
// a walk of white columns level with the last row, slate and dormers, a clock over the gate.
function orangery(m:Making){
 const {k,end}=begin(m,()=>1,923),{b}=k,low=m.low,f=new Face(b,0,6.4,-21.7,0),B=brick(),S=stone(),W=white(),R=slates(),L=50,D=11,H=8.6;f.box(B,-L-6,L+6,-6.6,.3,-D-2,5.2,'b');{const g=new Face(b,0,0,-15.75);arches(g,B,{u0:-L-6,u1:L+6,n:22,v0:.5,v1:6.7,w:2.9,spring:3.9,deep:.6,glass:glass(),bars:W,trim:S,low});g.box(S,-L-6,L+6,-.3,.5,-.7,.15,'b');for(let i=0;i<=22;i+=2){const u=-L-6+i*(2*L+12)/22;g.box(S,max(-L-6,u-.45),min(L+6,u+.45),.5,6.7,0,.14,'k')}}f.box(S,-L-6.1,L+6.1,.3,.6,-D-2.1,6,'')
 for(const s of [-1,1]){const u0=s>0?6.5:-L+5,u1=s>0?L-5:-6.5;arches(f,B,{u0,u1,n:9,v0:.6,v1:H,w:2.5,spring:5.2,deep:.5,glass:glass(),bars:W,trim:warm(),low});cornice(f,W,u0,u1,H+.7,low,.8);f.box(B,u0,u1,H-.05,H+.7,-1,0,'b');for(let i=0;i<=9;i++){const u=u0+i*(u1-u0)/9;f.box(S,u-.32,u+.32,.6,H,0,.16,'k')}
  // The walk: pairs of columns under a flat roof of lead, a rail of stone on it.
  f.box(S,u0,u1,4.6,5.1,3.2,4.6);b.quad(W,f.at(u0,4.6,.1),f.at(u1,4.6,.1),f.at(u1,4.6,3.2),f.at(u0,4.6,3.2),[1,0,0]);f.box(lead(),u0,u1,5.1,5.2,.1,4.75);for(let i=0;i<=9;i++){const u=u0+i*(u1-u0)/9;for(const q of low?[0]:[-.36,.36]){const p=f.at(min(u1-.3,max(u0+.3,u+q)),0,4);column(b,W,p[0],7,p[2],4,.2,low)}}
  hip(f,{u0:u0-.6,u1:u1+.6,o0:-D-.6,o1:.8,v:H+.85,rise:4.6,tiles:R,trim:lead(),step:low?1.6:.5});for(let i=0;i<4;i++)dormer(b,f,u0+(i+1)*(u1-u0)/5,H+1.5,-1.1,low,1.4);for(const q of [.12,.88])stack(b,f,u0+(u1-u0)*q,-D*.5,H+2,H+8,low)
  // A house of two floors closes each end.
  const g=new Face(b,...f.at(s*L,0,1.2),f.yaw);g.box(B,-5.6,5.6,0,12.4,-D-2,0,'b');quoins(g,-5.6,5.6,.6,12,low);for(const u of [-3,0,3]){g.window(k,u,7.6,1.4,2.5,{bars:[3,4]});if(u)g.window(k,u,2,1.4,3,{bars:[3,4]})}g.box(S,-1.3,1.3,.6,4.6,0,.2,'k');g.box(black(),-.85,.85,.6,3.7,.2,.26,'k');g.box(S,-5.7,5.7,6.2,6.5,0,.2,'k');cornice(g,W,-5.6,5.6,12.5,low,.9);hip(g,{u0:-6.4,u1:6.4,o0:-D-2.8,o1:.8,v:12.65,rise:4.2,tiles:R,trim:lead(),step:low?1.6:.5});stack(b,g,-3.4,-D*.55,14,19.4,low)}
 // The gate in the middle: a stone arch, a clock, a lantern.
 {const g=new Face(b,...f.at(0,0,1.4),f.yaw);arches(g,S,{u0:-6.5,u1:6.5,n:1,v0:.6,v1:10.6,w:5,spring:5.4,deep:1.2,glass:paint('render',0x2a2f33),trim:S,low});g.box(B,-6.5,6.5,.6,10.6,-D-2,-1.3,'k');g.box(S,-6.5,6.5,9.4,10.6,-1.4,.1);for(const s of [-1,1])for(const u of [4.1,5.5]){const p=g.at(s*u,0,.7);column(b,W,p[0],7,p[2],8.2,.38,low)}g.box(S,-6.8,6.8,8.8,9.5,0,1.3);pediment(g,S,-6.8,6.8,10.6,3,1.2,D,R[0]);dial(k,new Face(b,...g.at(0,0,1.25),g.yaw),0,11.9,.95,low,gold(),'#14213d');const p=g.at(0,0,-4.6);b.slab(S,p[0],20,p[2],4.8,3,4.8);lantern(b,p[0],21.4,p[2],.66,low)}
 // Chairs and lemon trees in tubs along the walk.
 const r=k.r;for(let i=0;i<18;i++){const u=-L+7+i*(2*L-14)/17;if(abs(u)<6.4)continue;const p=f.at(u,0,5.2);b.turn(W,p[0],p[2],[[.5,7],[.62,7.7],[.55,7.72]],4);b.turn(paint('timber',0x6b5236),p[0],p[2],[[.06,7.7],[.05,8.6]],5);ball(b,paint('canvas',0x3c6236),p[0],9.15,p[2],.72,low?6:10);for(let j=0;j<(low?0:7);j++){const a=j*2.4;ball(b,paint('canvas',0xf0c53c),p[0]+.66*cos(a),8.9+.09*j,p[2]+.66*sin(a),.09,4)}}
 for(let i=0,n=low?22:96;i<n;i++){const u=(r()-.5)*2*(L-6),o=.8+4.8*r();k.person(...f.at(u,.6,o),false,(r()-.5)*(o>4?.9:3.4))}
 const root=end();root.name='Orangery';return root
}

// ---------------------------------------------------------------- the hospital
function hospital(k:Work,low:boolean){
 const {b}=k,B=brick(),S=stone(),W=white(),G=glass(),Z=-101,f=new Face(b,0,0,Z),H=13.2,D=15
 // Hall and chapel on either side of the portico: tall arched windows, brick red round their heads.
 for(const s of [-1,1]){const u0=s>0?11:-47,u1=u0+36;arches(f,B,{u0,u1,n:6,v0:4.7,v1:H,w:2.5,spring:9.2,deep:.5,glass:G,bars:W,trim:warm(),low,tone:low?undefined:smoked(H)});aged(f,B,u0,0,u1,4.7,low);
  // A dark day: in the hall the tables are laid under lamps, in the chapel somebody practises.
  for(let i=0;i<6;i++)if(lot([i,s,3])<.55){const c=u0+(i+.5)*6;washed(b,[1.05,.80,.46],()=>f.sheet(paint('render',0xf2e2bd),c-1.2,4.8+(i%2)*1.4,c+1.2,9.1,-.47));washed(b,[.86,.58,.30],()=>f.sheet(paint('render',0xf2e2bd),c-1.05,9.1,c+1.05,9.9,-.47))}
  // The colonnade where the old men sit out of the rain.
  f.box(S,s*29-18,s*29+18,4.3,5,-.1,3.9);f.box(lead(),s*29-18.2,s*29+18.2,5,5.12,-.1,4.1);parapet(f,S,s*29-18,s*29+18,5.05,3.6,.9,low,4.5,.5);for(let i=0;i<=12;i++){const u=s*29-17.3+i*34.6/12;for(const q of low?[0]:[-.36,.36]){const p=f.at(u+q,0,3.4);column(b,S,p[0],.2,p[2],4.1,.21,low)}if(i<12)f.window(k,u+1.44,1.1,1.3,2.5,{bars:[3,4],sill:false})}f.box(paint('concrete',0xb7ab95),s*29-18.4,s*29+18.4,0,.2,0,4.4)}
 // Portico: four columns as high as the house.
 aged(f,B,-11,0,11,H+1,low);for(const u of [-6.3,0,6.3]){const w=u?2.2:3;f.box(S,u-w/2-.4,u+w/2+.4,.8,u?6.4:7.4,0,.12,'k');f.box(u?G:paint('timber',0x2a3b33),u-w/2,u+w/2,1,u?6:7,.12,.16,'k');if(u)for(const q of [2,3,4,5])f.box(W,u-1.1,u+1.1,q-.04,q+.04,.16,.2,'k');f.window(k,u,8.6,1.9,2.9,{bars:[3,5]})}for(let i=0;i<5;i++)f.box(S,-11.4-i*.35,11.4+i*.35,i*.2,.2+i*.2,0,8-i*.45+1,'b')
 for(const u of [-9.2,-3.3,3.3,9.2]){const p=f.at(u,1,6.4);dim(b,.80+.16*lot([u,2,1]),()=>column(b,S,...p,H-.4,.92,low))}f.box(S,-11.3,11.3,H+.6,H+2.4,-1,7.5);dim(b,.72,()=>cornice(new Face(b,0,0,Z+7.5),S,-11.3,11.3,H+2.5,low,.9));dim(b,.86,()=>pediment(f,S,-11.5,11.5,H+2.8,4.6,7.6,16,slates()[0]))
 for(const s of [-1,1]){const q=f.turned(s*11.2,0,3.5,s*PI/2);q.box(S,-3.6,3.6,H+.6,H+2.4,0,.1,'k')}
 // Octagon and lantern.
 f.box(B,-7.2,7.2,H+3,H+8.4,-13,-1.2,'b');for(const s of [-1,1])for(const z of [-13,-1.2])f.box(S,s*7.2-.5,s*7.2+.5,H+3,H+8.4,z-.5,z+.5,'b');f.box(S,-7.9,7.9,H+8.3,H+8.9,-13.7,-.5);const c:P3=[0,H+8.9,Z-7.1];b.turn(B,c[0],c[2],[[6.6,c[1]],[6.6,c[1]+3.6]],8,[1,0,0],undefined,PI/8,PI/8+2*PI);b.turn(S,c[0],c[2],[[6.7,c[1]+3.5],[7.1,c[1]+3.7],[7.1,c[1]+4.1],[6.5,c[1]+4.2]],8,[1,0,0],undefined,PI/8,PI/8+2*PI);for(let i=0;i<8;i++){const q=new Face(b,c[0]+6.1*sin(i*PI/4),c[1],c[2]+6.1*cos(i*PI/4),i*PI/4);sash(q,0,.7,1.4,2.2,0,S,G,low,3,4)}{const y0=c[1]+4.2;b.turn(paint('sheet',0x7f9c93),c[0],c[2],[[6.4,y0],[6.25,y0+.9],[5.9,y0+1.9],[5.45,y0+2.8],[4.9,y0+3.5],[3.9,y0+4.4]],low?8:32,[0,1,0],low?undefined:(a,y)=>{const n=ripple(a*5+9,y*.35),r=ripple(a*16,2),k=(.62+.5*n)*(1-.35*ease(.55,.9,r)*ease(y0+4.4,y0+.6,y)),brown=.5*ease(.62,.85,ripple(a*9+40,y*.5));return [k*(.20+.10*brown),k*(.305-.09*brown),k*(.255-.12*brown)]})}lantern(b,c[0],c[1]+8.4,c[2],1.28,low)
 // Slate over the long range, and the stacks.
 for(const s of [-1,1]){const u0=s>0?11:-64,u1=u0+53;hip(f,{u0:u0-.8,u1:u1+.8,o0:-D-.8,o1:.8,v:H+.2,rise:6.6,tiles:slates(),trim:lead(),step:low?1.4:.7});cornice(f,W,s>0?11:-47,s>0?47:-11,H,low);for(let i=0;i<5;i++)dormer(b,f,s*(15.5+i*7),H+1.4,-1.1,low,1.5);for(const u of [13.8,33,49])stack(b,f,s*u,-D/2,H+2,H+11,low);const back=new Face(b,s*37.5,0,Z-D,PI);back.sheet(B,-26.5,0,26.5,H)
  // Between the hall and the wing: three floors of sashes.
  aged(f,B,s>0?47:-64,0,s>0?64:-47,H,low);cornice(f,W,s>0?47:-64,s>0?64:-47,H,low);f.box(S,s>0?47:-64,s>0?64:-47,4.5,4.8,0,.12,'k');for(let i=0;i<4;i++)for(const [v,h] of [[1,2.6],[5.5,2.6],[9.3,2.3]])f.window(k,s*(49.4+i*4.1),v,1.4,h,{bars:[3,4],sill:false})
  creeper(f,s>0?47.4:-63.6,s>0?63.4:-49,.1,s>0?11.6:7.6,s>0?4.1:9.7,(u,v)=>{const a=((abs(u)-49.4+2.05)%4.1+4.1)%4.1-2.05,open=[[1,2.6],[5.5,2.6],[9.3,2.3]].some(([q,h])=>v>q-.25&&v<q+h+.1);return !(abs(a)<.8&&open)})
  wing(k,s,low)}
 // The founder in gilded bronze in the middle of his court.
 dim(b,.74,()=>{b.slab(S,0,.9,-82,4,1.8,4,'b');b.slab(S,0,2.6,-82,2.4,1.8,2.4);b.slab(S,0,3.6,-82,3,.3,3)});statue(b,paint('zinc',0x857043),0,3.75,-82,4.2,low,.2,1)
}
function wing(k:Work,s:number,low:boolean){
 const {b}=k,B=brick(),S=stone(),W=white(),x=s*72,z0=-77,w=8.5,H=13.2,L=20,f=new Face(b,x,0,z0),bays:[number,number][]=[[1,2.7],[5.5,2.7],[9.3,2.3]]
 for(const [q,l,n] of [[f,w,5],[f.turned(w,0,-L,PI/2),L,10],[f.turned(-w,0,-L,-PI/2),L,10],[f.turned(0,0,-2*L,PI),w,0]] as [Face,number,number][]){aged(q,B,-l,0,l,H,low);if(!n)continue;quoins(q,-l,l,.6,H-.8,low);cornice(q,W,-l,l,H,low);q.box(S,-l,l,0,.6,0,.14,'k');q.box(S,-l,l,4.5,4.8,0,.12,'k');for(let i=0;i<n;i++)for(const [j,[v,h]] of bays.entries()){const u=-l+(i+.5)*2*l/n;if(!j&&i===n>>1){q.box(S,u-1.2,u+1.2,.2,4.3,0,.24,'k');q.box(paint('timber',0x24372f),u-.75,u+.75,.2,3.2,.24,.3,'k');q.box(glass(),u-.75,u+.75,3.3,3.9,.24,.28,'k');continue}q.window(k,u,v,1.35,h,{bars:[3,4],sill:false});q.box(warm(),u-.95,u+.95,v+h+.1,v+h+.5,0,.05,'k')}}
 hip(f,{u0:-w-.8,u1:w+.8,o0:-2*L-.8,o1:.8,v:H+.2,rise:7,tiles:slates(),trim:lead(),step:low?1.4:.6});for(const u of [-4.2,4.2])dormer(b,f,u,H+1.5,-1.2,low);const e=f.turned(-s*w,0,-L,-s*PI/2);for(let i=0;i<4;i++)dormer(b,e,-13.5+i*9,H+1.5,-1.2,low);for(const o of [-9,-22,-34])stack(b,f,0,o,H+4,H+12.4,low)
}
// ---------------------------------------------------------------- far off
function skyline(root:T.Object3D,low:boolean){
 // The great dome of the city, a church with a white steeple.
 const g=group(root),b=new Body(),S=paint('stone',0xcfc8b6),L=paint('sheet',0x7f8d95),deg=41*PI/180,d=520,x=-30+d*sin(deg),z=66-d*cos(deg),n=low?14:28;b.slab(S,x,16,z,74,32,40,'b');b.turn(S,x,z,[[18,30],[18,36],[19.4,37],[19.4,39],[16,39],[16,55],[19,56],[19,58],[15.4,58.5],[15.4,65]],n);for(let i=0;i<(low?14:24);i++){const a=2*PI*i/(low?14:24);b.pipe(S,[[x+18*sin(a),39,z+18*cos(a)],[x+18*sin(a),55.6,z+18*cos(a)]],.85,5)}
 b.turn(L,x,z,Array.from({length:9},(_,i)=>{const a=PI/2*i/9;return [15.2*cos(a),65+18*sin(a)]}),n);b.turn(S,x,z,[[3.2,82],[3.4,84],[2.4,84.5],[2.4,92],[3,92.6],[1.6,95],[.3,99]],10);ball(b,gold(),x,100,z,1.3,8);b.bar(gold(),[x,101,z],[x,106,z],.5,.5);b.bar(gold(),[x-1.6,104,z],[x+1.6,104,z],.5,.5)
 const X=-30+330*sin(.17),Q=66-330*cos(.17);b.slab(S,X,16,Q,9,32,9,'b');b.slab(S,X,33,Q,10.4,1,10.4);b.turn(S,X,Q,[[3.9,33],[3.9,42],[4.4,42.4],[3.1,43],[3,49],[3.4,49.4],[2.2,50],[.1,68]],8);b.slab(paint('stone',0x8b8474),X+16,8,Q,24,16,13,'b')
 b.into(g);settle(g,{cast:false});aired(g,1.9,2.1);g.name='Dome and steeple'
}
// Behind the gate runs the river, and over it the bridge of the garden parties,
// painted like a cake: four towers of cast iron, rods and strings of lamps.
function river(root:T.Object3D,low:boolean){
 const b=new Body(),C=paint('steel',0xf1e8d3),R=paint('steel',0xd99a8c),G=paint('steel',0x7ea795),z=196,Y=13,f=new Face(b,-14,0,z,PI-.1),half=9;f.box(C,-150,150,Y,Y+1.5,-half,half);for(const o of [-half,half]){f.box(G,-150,150,Y+1.5,Y+2.7,o-.12,o+.12,'');f.box(R,-150,150,Y+.2,Y+1,o-.3,o+.3)}
 for(const u of [-62,62])for(const o of [-half-1.2,half+1.2]){const p=f.at(u,0,o);b.turn(paint('stone',0xa89f8c),p[0],p[2],[[4.4,-3],[4,Y]],low?8:14);b.turn(C,p[0],p[2],[[2.3,Y],[2.1,Y+3],[2.5,Y+3.3],[1.7,Y+4],[1.6,Y+17],[2.3,Y+17.5],[2.3,Y+18.4],[1.4,Y+18.8],[1.4,Y+21.5],[1.9,Y+21.8],[.1,Y+27]],low?6:8);b.turn(R,p[0],p[2],[[1.75,Y+9],[1.95,Y+9.2],[1.95,Y+10],[1.75,Y+10.2]],8);ball(b,gold(),p[0],Y+27.3,p[2],.5,6)
  for(let i=1;i<=(low?4:7);i++)for(const s of [-1,1]){const q=s*i*(low?14:8.2);b.bar(C,f.at(u,Y+18,o*.93),f.at(u+q,Y+2.6,o*.93),.2,.24,false)}}
 for(const u of [-62,62]){f.box(C,u-1.4,u+1.4,Y+14.5,Y+17,-half,half);for(let i=0;i<5;i++)f.box(R,u-1.5,u+1.5,Y+14.9,Y+16.6,-7+i*3.5-.7,-7+i*3.5+.7)}
 const lamp=paint('glass',0xfff2cf);for(const o of [half])for(const [a,c] of [[-150,-62],[-62,62],[62,150]])for(let i=0;i<(low?10:26);i++){const t=i/(low?10:26),u=a+(c-a)*t,m=abs(a)>100?t:abs(c)>100?1-t:max(1-2*t,2*t-1);const v=Y+4+14*m*m;const p=f.at(u,v,o);ball(b,lamp,...p,.3,5)}
 far(root,b,'Bridge of lamps',1.4,1.4);ridge(root,{name:'Surrey hills',h:46,low,wave:1.9,seed:47,z:620,cloth:['#6b7a45','#7b8650','#8d8b56','#5f7040']})
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,907),{b,r}=k,low=m.low,land=group(m.sc);land.name='Royal hospital';hospital(k,low);skyline(land,low);river(land,low)
 // The court: gravel, clipped squares, roses, lamp posts with warm globes, benches.
 b.slab(paint('concrete',0xc9b48d),0,.03,-81,126,.06,33,'b');const hedges:number[][]=[];for(const s of [-1,1]){for(const x of [12,34]){hedges.push([s*x,-73,s*(x+17),-73,0,.8,.8],[s*x,-88,s*(x+17),-88,0,.8,.8],[s*x,-73,s*x,-88,0,.8,.8],[s*(x+17),-73,s*(x+17),-88,0,.8,.8])}}hedgerow(land,hedges,low)
 for(let i=0;i<8;i++){const x=-56+i*16,z=-69.5;b.turn(black(),x,z,[[.26,0],[.2,.4],[.1,.7],[.07,3.3],[.12,3.4],[.05,3.55]],low?6:10);b.turn(paint('glass',0xffe9b8),x,z,[[.1,3.5],[.3,3.7],[.34,3.95],[.22,4.2],[.08,4.3]],low?6:10);b.turn(black(),x,z,[[.25,4.2],[.05,4.5],[.02,4.7]],6);b.slab(paint('timber',0x5b6b52),x+7,.48,z-.6,2.2,.08,.55);b.slab(paint('timber',0x5b6b52),x+7,.85,z-.9,2.2,.45,.06);for(const s of [-.9,.9])b.slab(black(),x+7+s,.24,z-.6,.08,.48,.5,'b')}
 for(let i=0,n=low?24:96;i<n;i++){const s=r();if(i%2)k.person(-26+70*s,.02,-62.2-1.1*r(),false,(r()-.5)*.5);else k.person(-50+100*s,.06,-66-16*r(),false,(r()-.5)*5)}
 // A tent of old canvas on one side of the court, a stand of the regiment's own on the other.
 marquee(b,42.6,.06,-80.4,.03,15,7.5,2.7,2.5,0xefe9da,0x8d2430);loft(k,{x:-17.5,y:.06,z:-76.4,yaw:.04,w:11.5,d:5.4,h:3.2,floor:paint('timber',0x8a6d4c),post:P.white(),front:[0x23385a,0xe9e2cf],shade:{c1:0xe9e2cf,c2:0x23385a,rise:.8},seed:91,full:.75});tables(k,[[14.6,-79.4],[19.8,-82],[25.4,-78.2]],.06,[0xe9e2cf,0x23385a],92)
 b.pipe(P.white(),[[0,19,-94.6],[0,30,-94.6]],.09,6);const root=end();root.name='Court of the hospital';void cos;return root
}
const plane=(x:number,z:number,h:number)=>({kind:'olive' as const,x,z,h,w:h*.52,yaw:x+z,tint:.86+.2*sin(x*3+z)**2})
export const london:Setting={
 roofs:{1:{build:stand,way:'brick',open:shadeOf(shape),full:.82},3:{build:orangery,way:'brick',open:shadeOf(shape),full:.8}},build,
 fair:{open:[false,false,true,false],clear:[140,26,30,50],rows:[]},
 land:{keep:(x,z,h)=>!(z<-60&&z>-175&&abs(x)<130)&&!(x<-60&&x>-215&&abs(z)<150)&&!(z>195&&z<268&&abs(x+14)<165&&h>0)&&!(z>100&&z<=195&&abs(x)<95&&h>0)&&!(x>44&&x<88&&abs(z)<66&&h>0),built:Array.from({length:13},(_,i)=>({...box(142+6*sin(i*2.1)+(i%2)*3,-150+i*15.4,17,15,[19,17.5,21,18,20][i%5],['#8a5a4a','#e9e2d2','#7d5044','#96604c','#efe9db'][i%5],0,2,'#565d65'),k:1})),
  mark:m=>m.k==='hospital'?undefined:{...m,x:206,z:-452,yaw:-.42},
  plants:[plane(-27.5,-90.5,14),plane(20.5,-91,11.5),plane(31,-85.5,16.5),plane(55.5,-82,13),plane(-88,-84,22),plane(-98,-104,25),plane(96,-66,25),plane(112,-52,23),plane(118,-86,26),plane(104,-34,22),plane(112,-10,24),plane(94,-82,23),plane(104,-100,26),plane(98,-122,24),plane(-60,-138,25),plane(-36,-136,23),plane(34,-138,24),plane(58,-140,26),plane(80,-142,23),plane(-82,-134,22),plane(-84,-40,22),plane(-86,-12,24),plane(-83,18,21),plane(-88,44,23)]}
}
