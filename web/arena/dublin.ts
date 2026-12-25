// Dublin, in Ballsbridge. The old green stand is a row of nine iron vaults,
// each closed by a fanlight as over the doors of the city. At the far end the
// black and white hall with its clock, a brick terrace with painted doors, the
// tower of the church, two striped chimneys by the bay and the mountains.
import * as T from 'three'
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {liffey} from './behind'
import {Body,type P3} from './body'
import {Face,bracket,courses,dial,gable} from './joinery'
import {aerial,downpipe,lot,scaffold,stack} from './lived'
import {P,begin,flank,type Work} from './parts'
import type {Setting} from './places'
import {aired,ease,range} from './sward'
import {paint,settle,shelter} from './surfaces'

const {sin,cos,PI,abs,round,max,floor,sqrt}=Math
const iron=()=>paint('steel',0x1f5a43),deep=()=>paint('steel',0x123a2c),cream=()=>paint('timber',0xf0e8d2),gilt=()=>paint('zinc',0xd9ae52),black=()=>paint('steel',0x1b1e20),granite=()=>paint('stone',0xb4b2aa),slates=()=>[0x4b545b,0x525c63,0x434c53].map(c=>paint('stone',c))
const crest=6.96

// ---------------------------------------------------------------- the old stand
const bays=9,half=57.75,wide=2*half/bays,front=-2.9,rear=-18.4,spring=9.75,reach=wide/2-.24,rise=.74,parapet=15.5
const vault=(x:number)=>{const u=((x+half)%wide+wide)%wide-wide/2;return spring+rise*sqrt(max(0,reach*reach-u*u))}
const shade=()=>shelter([spring+1.4,front],[1.6,-3.3],rear,half,(x)=>vault(x)-.05)
function stand(m:Making){
 const low=m.low,{k,end}=begin(m,shade(),67),{b}=k,I=iron(),D=deep(),C=cream(),G=gilt(),f=new Face(b,0,0,front)
 const roofs=[0x4f7d69,0x477360,0x568570].map(c=>paint('sheet',c)),n=low?10:20
 for(let i=0;i<bays;i++){
  const c=-half+(i+.5)*wide,q=(t:number,r=reach,z=front):P3=>[c-r*cos(PI*t),spring+rise*r*sin(PI*t),z]
  // Ribbed green sheet outside, white boards on iron ribs inside.
  for(let j=0;j<n;j++){const s=j/n,t=(j+1)/n,l:P3=[sin(PI*(s+t)/2),rise*cos(PI*(s+t)/2),0];b.quad(roofs[(i+(j>>2))%3],q(s,reach+.2,front+.55),q(t,reach+.2,front+.55),q(t,reach+.2,rear),q(s,reach+.2,rear),l);b.quad(C,q(t,reach,front),q(s,reach,front),q(s,reach,rear),q(t,reach,rear),[0,0,1]);b.quad(I,q(s,reach-.02,front+.56),q(t,reach-.02,front+.56),q(t,reach+.22,front+.56),q(s,reach+.22,front+.56));b.quad(C,q(t,reach-.02,front),q(s,reach-.02,front),q(s,reach-.02,front+.56),q(t,reach-.02,front+.56),[0,0,1])}
  for(let z=-6;z>rear;z-=low?4.6:3.1)for(let j=0;j<n;j++)low?b.quad(I,q((j+1)/n,reach-.09,z+.06),q(j/n,reach-.09,z+.06),q(j/n,reach-.09,z-.06),q((j+1)/n,reach-.09,z-.06)):b.bar(I,q(j/n,reach-.09,z),q((j+1)/n,reach-.09,z),.1,.16,false)
  // They were releaded one after the other, whenever there was money: no two have the same bloom on the glass.
  {const t=.74+.34*lot([i,c,7]),g=.94+.1*lot([c,i,3]);k.b.hue=[t*g,t,t*(1.98-g)];fanlight(k,f,c,spring,reach-.1,low,i%2);k.b.hue=undefined}
  if(i%3===1)lantern(b,c,spring+rise*reach+.1,-10.4,low)
 }
 // The girder at the foot of the vaults: two rails, and rings of cast iron between.
 const y0=spring-.86;for(const [v,h,o] of [[spring-.12,.26,.17],[y0,.16,.12]])f.box(I,-half,half,v,v+h,-o,o,'');f.box(G,-half,half,spring-.02,spring+.03,.17,.19,'k')
 for(let i=0,c=round(2*half/(low?1.3:.62));i<c;i++){const u=-half+(i+.5)*2*half/c,r=low?.27:.27;if(low)for(let j=0;j<6;j++){const q=(t:number,R:number)=>f.at(u+R*cos(t*PI/3),y0+.45+R*sin(t*PI/3),0);b.quad(I,q(j,r-.04),q(j,r+.04),q(j+1,r+.04),q(j+1,r-.04))}else b.pipe(I,Array.from({length:11},(_,j)=>{const a=2*PI*j/10;return f.at(u+r*cos(a),y0+.45+r*sin(a),0)}),.035,4);if(!low)f.box(I,u-.31-.014,u-.31+.014,y0+.16,spring-.12,-.03,.03,'tb')}
 f.valance(C,-half,half,y0+.02,.13,low?1.4:.41,.46,low)
 // On Performance a bracket is its curve alone, cut from flat iron.
 const crook=(p:P3,q:P3,t:number,n:number)=>{if(!low){bracket(b,I,p,q,t,n);return}const at=(k:number,e:number):P3=>{const a=PI/2*k/4,c=1-cos(a);return [p[0]+(q[0]-p[0])*c,p[1]+(q[1]-p[1])*sin(a)-e*.09,p[2]+(q[2]-p[2])*c]};for(let k=0;k<4;k++)b.leaf(I,at(k,1),at(k+1,1),at(k+1,-1),at(k,-1))}
 for(let i=0;i<=bays;i++){
  const x=-half+i*wide,z=front-.1
  // A cast column: plinth, base, fluted shaft, two collars, a capital of leaves.
  b.slab(granite(),x,.25,z,.8,.5,.8,'b');b.turn(I,x,z,low?[[.34,.5],[.34,.72],[.2,1.05],[.135,8.1],[.2,8.25],[.15,8.4],[.36,9.0]]:[[.34,.5],[.34,.72],[.26,.86],[.2,1.05],[.19,2.6],[.23,2.66],[.23,2.8],[.17,2.9],[.135,8.1],[.2,8.18],[.2,8.3],[.15,8.38],[.17,8.5],[.34,8.86],[.36,9.0]],low?6:12);for(const [y,r] of [[2.73,.245],[8.24,.215]])b.turn(G,x,z,low?[[r,y-.035],[r,y+.035]]:[[r,y-.035],[r+.012,y],[r,y+.035]],low?6:12)
  if(!low)for(let j=0;j<8;j++){const a=2*PI*j/8;b.bar(D,[x+.165*sin(a),2.95,z+.165*cos(a)],[x+.135*sin(a),8.05,z+.135*cos(a)],.03,.03,false);b.leaf(I,[x+.17*sin(a-.3),8.5,z+.17*cos(a-.3)],[x+.17*sin(a+.3),8.5,z+.17*cos(a+.3)],[x+.42*sin(a+.18),8.9,z+.42*cos(a+.18)],[x+.42*sin(a-.18),8.9,z+.42*cos(a-.18)])}
  for(const s of [-1,1])if(i+s>=0&&i+s<=bays)crook([x,6.55,z],[x+s*2.5,y0+.02,z],.062,9)
  crook([x,6.9,z],[x,y0+.4,z-2.2],.055,7)
  // Valley gutter and the lattice under it, back to the wall. A second column stands in the aisle.
  b.slab(P.zinc(),x,spring+.05,(front+rear)/2,.52,.12,front-rear,'b');b.bar(I,[x,spring-.14,front],[x,spring-.14,rear],.16,.24);b.bar(I,[x,y0+.1,front],[x,y0+.1,rear],.14,.14)
  for(let j=0,c=low?6:12;j<c;j++){const a=front-(front-rear)*j/c,e=front-(front-rear)*(j+1)/c;b.bar(I,[x,j%2?y0+.1:spring-.14,a],[x,j%2?spring-.14:y0+.1,e],.05,.07,false)}
  const mz=-11.45,my=1.59+9*.386;b.turn(I,x,mz,[[.2,my],[.13,my+.3],[.11,y0-.35],[.24,y0+.05]],low?6:10)
  for(const s of low?[]:[-1,1])if(i+s>=0&&i+s<=bays)bracket(b,I,[x,y0-1.3,mz],[x+s*1.5,y0+.1,mz],.045,low?4:6);if(i<bays)b.bar(I,[x,y0+.1,mz],[x+wide,y0+.1,mz],.1,.16,false)
  // Flags of the gutter: a finial over every column.
  b.turn(I,x,front+.2,[[.16,spring+.1],[.1,spring+.6],[.2,spring+.75],[.05,spring+1.15]],low?6:10);b.turn(G,x,front+.2,[[0,spring+1.1],[.13,spring+1.22],[.13,spring+1.34],[0,spring+1.75]],low?6:10)
  b.pipe(P.zinc(),[[x+.3,spring-.1,z-.25],[x+.3,spring-.7,z-.25],[x+.24,8,z-.18],[x+.24,.4,z-.18]],.055,low?4:6)
  // A gas globe on either side of the column.
  if(i>0&&i<bays)for(const s of [-1,1]){const u=x+s*.85;if(low){b.bar(D,[x,6.25,z+.1],[u,6.1,z+.1],.05,.05,false);b.turn(paint('glass',0xf3efe0),u,z+.1,[[.07,5.55],[.22,5.8],[.05,6.06]],5);continue}b.pipe(D,[[x,6.1,z+.1],[x+s*.5,6.35,z+.1],[u,6.2,z+.1],[u,6.0,z+.1]],.025,4);b.turn(paint('glass',0xf3efe0),u,z+.1,[[.07,5.55],[.19,5.66],[.22,5.8],[.16,5.96]],10);b.turn(D,u,z+.1,[[.22,5.95],[.05,6.08]],10)}
 }
 // Back wall of brick: round windows light the walk behind the last row.
 const B=paint('brick',0x8d5140),S=granite(),w=new Face(b,0,0,rear),r=new Face(b,0,0,rear-.6,PI);b.slab(P.concrete(),0,crest-.13,(rear-15.2)/2,2*half,.26,-rear-15.2,'',[1,0,0])
 w.sheet(B,-half,crest,half,parapet);r.sheet(B,-half,0,half,parapet);b.slab(S,0,parapet+.12,rear-.3,2*half+.5,.24,1.1);r.box(S,-half,half,crest+.1,crest+.4,0,.12,'k');r.box(S,-half,half,0,.9,0,.14,'k')
 for(let i=0;i<bays*2;i++){const u=-half+(i+.5)*wide/2,v=crest+.95;if(low){
   // Glass in a frame and half a wheel of stone over it.
   for(const [q,y,ww,h,a] of [[w,v,.85,1.7,v+1.8],[r,1.6,.9,2.6,4.3],[r,v+.4,.85,1.9,0]] as [Face,number,number,number,number][]){q.box(C,u-ww-.09,u+ww+.09,y-.09,y+h+.09,0,.05,'klrtb');q.box(paint('glass',0x4d5f63),u-ww,u+ww,y,y+h,.05,.06,'klrtb');q.box(C,u-.04,u+.04,y,y+h,.06,.08,'klrtb')
    if(a)for(let j=0;j<5;j++){const P=(R:number,t:number,o:number)=>q.at(u-R*cos(PI*t/5),a+R*sin(PI*t/5),o);b.tri(paint('glass',0x26343c),q.at(u,a,.03),P(.92,j+1,.03),P(.92,j,.03));b.quad(S,P(.92,j,.08),P(.92,j+1,.08),P(1.22,j+1,.08),P(1.22,j,.08))}}
  }else{w.window(k,u,v,1.7,1.7,{frame:C,bars:[2,2]});w.fan(u,v+1.8,.92,{frame:C,stone:S,n:8});r.window(k,u,1.6,1.8,2.6,{frame:C,bars:[2,3]});r.fan(u,4.3,.98,{frame:C,stone:S,n:8});r.window(k,u,v+.4,1.7,1.9,{frame:C,bars:[2,2]})}
  if(i%2)r.box(B,u-wide/4-.4,u-wide/4+.4,0,parapet-.6,0,.3,'kb')}
 for(let i=0,c=low?14:56;i<c;i++)k.person((k.r()-.5)*2*(half-1),crest,-15.9-1.8*k.r(),false)
 for(const s of [-1,1]){flank(b,s*half,s,[[-3.25,2],[-3.7,2],[-15.4,crest+.7],[-15.41,crest]],rear-.6,B);b.bar(S,[s*(half+.05),2.05,-3.6],[s*(half+.05),crest+.8,-15.4],.5,.16);b.slab(B,s*(half+.1),(crest+parapet)/2,rear+.9,.6,parapet-crest,2.6)}
 return end()
}
// The fanlight of a Georgian door, twelve metres wide: a boss, petals, spokes
// with drops between them, and a rim of small round panes.
function fanlight(k:Work,f:Face,u:number,v:number,r:number,low:boolean,odd:number){
 const {b}=k,W=cream(),I=iron(),n=low?9:18,at=(R:number,t:number,o:number)=>f.at(u-R*cos(PI*t),v+.14+rise*R*sin(PI*t),o),l=f.way(0,1),z=-.06
 const panes=[0x4f7b78,0x416a68,0x5f8a84].map(c=>paint('glass',c)),dark=[0x1f4d3f,0x8a5426].map(c=>paint('glass',c))
 for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n;b.tri(dark[odd],f.at(u,v+.14,z),at(r*.17,c,z),at(r*.17,a,z),l);for(const [R,Q,j] of [[.17,.52,0],[.52,.84,1]] as const)b.quad(panes[(i+j)%3],at(r*R,a,z),at(r*R,c,z),at(r*Q,c,z),at(r*Q,a,z),l);b.quad(dark[(i+odd)%2],at(r*.84,a,z),at(r*.84,c,z),at(r,c,z),at(r,a,z),l)}
 // On Performance the bars are laid on the glass as flat laths: from the ring they look the same and cost a tenth.
 const lath=(m:T.Material,A:P3,B:P3,t:number)=>{const x=B[0]-A[0],y=B[1]-A[1],q=t/2/(Math.hypot(x,y)||1),o=(P:P3,e:number):P3=>[P[0]-e*y*q,P[1]+e*x*q,P[2]];b.quad(m,o(A,-1),o(B,-1),o(B,1),o(A,1))},bar=(m:T.Material,A:P3,B:P3,t:number,h:number)=>low?lath(m,A,B,t):b.bar(m,A,B,t,h,false),loop=(q:P3[])=>low?q.forEach((p,i)=>i&&lath(W,q[i-1],p,.07)):b.pipe(W,q,.034,4)
 const ring=(R:number,t:number,h:number,m=W)=>{const c=low?9:28;for(let i=0;i<c;i++)bar(m,at(R*r,i/c,0),at(R*r,(i+1)/c,0),t,h)}
 ring(.17,.1,.12);ring(.52,.09,.1);ring(.84,.1,.12);ring(1,.2,.22,I)
 const spokes=9;for(let i=1;i<spokes;i++)bar(W,at(r*.17,i/spokes,0),at(r*.84,i/spokes,0),.08,.1)
 // Petals between the spokes: each a loop drawn from the boss to the second ring.
 for(let i=0;i<spokes;i++){const c=(i+.5)/spokes,e=low?3:10;for(const s of [-1,1])loop(Array.from({length:e+1},(_,j)=>{const q=j/e;return at(r*(.2+.3*q),c+s*.5/spokes*.86*sin(PI*q**.8),.02)}))
  if(!low)loop(Array.from({length:e+1},(_,j)=>{const q=j/e;return at(r*(.83-.13*sin(PI*q)),(i+q)/spokes,.02)}))}
 for(let i=1,c=low?9:27;i<c;i++)bar(W,at(r*.85,i/c,0),at(r*.985,i/c,0),.055,.07)
 f.box(W,u-r,u+r,v+.06,v+.2,-.08,.08,'')
}
// A louvred ventilator on the crown of a vault, with a cap of green lead.
function lantern(b:Body,x:number,y:number,z:number,low:boolean){
 const C=cream(),I=iron(),s=1.05;b.slab(I,x,y+.15,z,2*s+.4,.5,3.4);for(const e of [-1,1])for(const t of [-1,1])b.slab(C,x+e*s,y+1.05,z+t*1.45,.16,1.3,.16,'tb');for(let i=0;i<(low?3:6);i++)b.slab(C,x,y+.55+i*(low?.36:.19),z,2*s-.06,.04,2.8,'');b.slab(paint('steel',0x26352f),x,y+1,z,2*s-.3,1.2,2.6,'tb')
 b.slab(C,x,y+1.75,z,2*s+.36,.14,3.3);const t=y+1.82,h=1.05,a=s+.3,d=1.75,M=paint('sheet',0x5d8d78);for(const e of [-1,1]){b.quad(M,...(e>0?[[x+a,t,z+d],[x+a,t,z-d],[x,t+h,z-d*.45],[x,t+h,z+d*.45]]:[[x-a,t,z-d],[x-a,t,z+d],[x,t+h,z+d*.45],[x,t+h,z-d*.45]]) as unknown as [P3,P3,P3,P3]);b.tri(M,...(e>0?[[x-a,t,z+d],[x+a,t,z+d],[x,t+h,z+d*.45]]:[[x+a,t,z-d],[x-a,t,z-d],[x,t+h,z-d*.45]]) as unknown as [P3,P3,P3])}
 b.pipe(gilt(),[[x,t+h,z],[x,t+h+.9,z]],.05,5,.01)
}

// ---------------------------------------------------------------- the far end
const doors=[0xc4302b,0x1d5ea8,0xe3b32c,0x2c7d50,0x6d2f70,0x15181c,0xd8692e],bricks=[0x8a5242,0x6d4136,0xa06a50,0x7d5140,0x945a46,0x5f3b33,0x8f6550]
// One brick house of the city: granite below, four floors of windows that grow
// smaller as they climb, a painted door between columns under its fanlight.
function georgian(k:Work,f:Face,u0:number,w:number,i:number,low:boolean){
 const {b}=k,B=i===3?paint('render',0xddd0ae):paint('brick',bricks[i%7]),dark=i===3?paint('render',0xa79a7e):paint('brick',new T.Color(bricks[i%7]).multiplyScalar(.72).getHex()),S=granite(),W=paint('timber',[0xf4f2ea,0xe6e0cc,0xf4f2ea,0xd9d6cb,0xf0ead8,0xf4f2ea,0xcfd4cf][i%7]),R=paint('render',[0xd6d0c0,0xc9c6bb,0xe2ddd0,0xbdb9ac,0xd6cdb6,0xcfc8b8,0xddd8cc][i%7]),n=w<7.8?2:3,low_=i===4,h=low_?11.75:14.6+[0,.5,-.35,.3,0,.75,-.2][i%7],D=10.5,u1=u0+w,g=1.5
 f.sheet(R,u0,0,u1,g+.1,.06,'u');f.sheet(B,u0,g,u1,h);f.box(S,u0,u1,g,g+.24,0,.14,'k');f.box(S,u0,u1,h-.16,h+.1,-.4,.18);const back=f.turned((u0+u1)/2,0,-D,PI);back.sheet(dark,-w/2,0,w/2,h-1)
 for(const [u,t] of [[u0,-PI/2],[u1,PI/2]])f.turned(u,0,-D/2,t).sheet(dark,-D/2,0,D/2,h)
 // Slates behind the parapet, the stack on the party wall with a row of pots.
 const s=slates(),a=(u:number,v:number,o:number)=>f.at(u,v,o);courses(b,s,a(u0,h-.6,-.5),a(u1,h-.6,-.5),a(u1,h+2.5,-D/2),a(u0,h+2.5,-D/2),low?.8:.42);courses(b,s,a(u1,h-.6,-D),a(u0,h-.6,-D),a(u0,h+2.5,-D/2),a(u1,h+2.5,-D/2),low?9:.8)
 stack(f,u1,h-1,-D/2,1.3,4.6+.9*sin(i*2.3),4.4,B,low?4:7,S)
 if(!low){if(i%2)downpipe(f,u1-.22,g-1.4,h-.2,.02);if(i%3===1)aerial(b,f.at(u0+w*.3,h+1.4,-D*.36),2.2,i)}
 // Not two of them were built by the same man: two windows wide or three, and one never got its attic.
 const c=w/n,floors=([[g+.85,2.35,1.3],[g+4.35,2.75,1.3],[g+8.15,low_?1.6:2.15,1.25],[g+11.1,1.3,1.2]] as [number,number,number][]).slice(0,low_?3:4),d=i%2?n-1:0
 for(const [j,[v,hh,ww]] of floors.entries())for(let q=0;q<n;q++){if(!j&&q===d)continue;const u=u0+(q+.5)*c;if(low)f.sheet(W,u-ww/2-.17,v-.02,u+ww/2+.17,v+hh+.17,.03);else f.box(W,u-ww/2-.17,u+ww/2+.17,v-.02,v+hh+.17,.0,.03,'k');f.window(k,u,v,ww,hh,{frame:W,bars:low?[2,2]:[3,j===3?2:4],out:.06,wide:.07,sill:false});f.box(S,u-ww/2-.2,u+ww/2+.2,v-.2,v-.05,0,.2,low?'klrb':'k');if(low)f.sheet(dark,u-ww/2-.22,v+hh+.16,u+ww/2+.22,v+hh+.46,.035);else for(let t=0;t<5;t++){const e=5,x=u-ww/2-.12+(ww+.24)*(t+.5)/e;f.box(dark,x-(ww+.24)/e/2+.02,x+(ww+.24)/e/2-.02,v+hh+.16,v+hh+.46,.0,.035,'k')}
  // Iron balcony on the floor of the drawing rooms.
  if(j===1&&i%3!==2){f.box(black(),u-ww/2-.35,u+ww/2+.35,v-.1,v-.03,.05,.7);f.balustrade(black(),u-ww/2-.33,u+ww/2+.33,v-.03,.66,.85,low,.12,2.1)}}
 // The door: granite steps, two columns, a painted leaf with brass, the fan above.
 const u=u0+(d+.5)*c,v=g;for(let q=0;q<7;q++)f.box(S,u-1.15,u+1.15,q*g/7,(q+1)*g/7,.1,.6+(6-q)*.34,'kb')
 f.box(paint('render',0x2b2a28),u-1.2,u+1.2,v,v+2.75,.0,.03,'k');f.box(paint('timber',doors[i%7]),u-.62,u+.62,v,v+2.5,.03,.12,'k');for(const [x0,x1,y0,y1] of [[-.48,-.08,.25,.95],[.08,.48,.25,.95],[-.48,-.08,1.15,2.2],[.08,.48,1.15,2.2]])f.box(paint('timber',new T.Color(doors[i%7]).multiplyScalar(.8).getHex()),u+x0,u+x1,v+y0,v+y1,.12,.14,'k');f.box(gilt(),u-.07,u+.07,v+1.0,v+1.12,.12,.19,'k');f.box(gilt(),u-.14,u+.14,v+1.3,v+1.37,.12,.16,'k')
 for(const e of [-1,1]){const p=f.at(u+e*.92,0,.22);b.turn(W,p[0],p[2],[[.17,p[1]+v],[.14,p[1]+v+.12],[.12,p[1]+v+2.45],[.18,p[1]+v+2.6]],low?6:10);f.box(paint('glass',0x4b5c62),u+e*.72-.07,u+e*.72+.07,v+.9,v+2.4,.03,.06,'k')}
 f.box(W,u-1.3,u+1.3,v+2.55,v+2.85,0,.42,'k');f.fan(u,v+2.85,1.12,{frame:W,stone:W,wide:.24,n:low?6:12,bars:7,out:.05})
 // Railings with spikes along the area.
 for(const [p,q] of [[u0+.1,u-1.2],[u+1.2,u1-.1]])if(q-p>.6)f.balustrade(black(),p,q,.0,2.6,1.25,low,.14,2.8)
}
// Black oak and white plaster: upright studs, a rail, braces in the corners.
function timbered(f:Face,u0:number,u1:number,v0:number,v1:number,low:boolean,top?:(u:number)=>number,gap=.86){
 const K=paint('timber',0x24211e),W=paint('render',0xf1ece0),n=round((u1-u0)/gap),roof=(u:number)=>top?max(v0,top(u)):v1
 for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,c=u0+(u1-u0)*(i+1)/n;f.b.quad(W,f.at(a,v0,0),f.at(c,v0,0),f.at(c,roof(c),0),f.at(a,roof(a),0),f.way(1,0))}
 for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;if(roof(u)>v0+.2)f.box(K,u-.09,u+.09,v0,roof(u),0,.07,'ktb')}
 f.box(K,u0,u1,v0-.05,v0+.22,0,.13,'k');if(!top)f.box(K,u0,u1,v1-.22,v1,0,.13,'k')
 if(!low)for(const s of [-1,1]){const e=s<0?u0:u1;if(!top)f.b.bar(K,f.at(e,v0+.3,.05),f.at(e-s*gap*2,v1-.3,.05),.05,.2,false)}
}
function hall(k:Work,f:Face,low:boolean){
 // Three jettied gables over an arcade of brick, the clock over the middle one.
 const {b}=k,K=paint('timber',0x24211e),B=paint('brick',0x8a4e3e),S=granite(),D=13,F=4.1,E=8.3,g=[[-16.5,-5.7],[-5.7,5.7],[5.7,16.5]]
 for(const [q,l] of [[f.turned(16.5,0,-D/2,PI/2),D/2],[f.turned(0,0,-D,PI),16.5],[f.turned(-16.5,0,-D/2,-PI/2),D/2]] as [Face,number][]){q.sheet(B,-l,0,l,F);if(low&&l>9){q.sheet(paint('render',0xf1ece0),-l,F,l,E);continue}timbered(q,-l,l,F,E,low);for(let i=0,n=round(l/1.8);i<n;i++)for(const v of [1.1,F+1.2])q.window(k,-l+(i+.5)*2*l/n,v,1.4,1.9,{frame:paint('timber',0xf1ece0),bars:[3,3]})}
 f.sheet(B,-16.5,0,16.5,F);f.box(S,-16.5,16.5,0,.7,0,.12,'k');f.box(K,-16.6,16.6,F-.3,F+.05,0,.75,'k')
 for(let i=0;i<9;i++){const u=-14.7+i*3.67;f.box(paint('timber',i%4===0?0x1f5a43:0x232a2c),u-1.05,u+1.05,.1,2.45,.02,.08,'k');f.window(k,u,.95,1.7,1.4,{frame:cream(),bars:[3,2],sill:false,out:.09});f.fan(u,2.45,1.05,{frame:cream(),stone:S,n:low?6:10,wide:.32});b.bar(K,f.at(u+1.83,F-1.3,.05),f.at(u+1.83,F-.2,.7),.16,.16)}
 for(const [i,[u0,u1]] of g.entries()){
  const mid=(u0+u1)/2,h=(u1-u0)/2,r=i===1?6.6:5.1,q=f.turned(mid,0,.7,0),slope=r/h;timbered(q,-h,h,F,E,low);timbered(q,-h,h,E,E+r,low,u=>E+r-abs(u)*slope-.1);if(!low)for(const s of [-1,1])b.bar(K,q.at(s*h*.62,E+.2,.04),q.at(s*h*.08,E+r*.62,.04),.05,.2,false)
  gable(q,{u0:-h,u1:h,v:E,rise:r,deep:D+.7,over:.55,tiles:slates(),trim:K,step:low?.8:.4,ridge:paint('brick',0x9a5843)})
  for(const e of [-1,1])q.window(k,e*h*.48,F+1.15,i===1?2.6:2.3,2.1,{frame:paint('timber',0xf1ece0),bars:[4,3],out:.06});q.window(k,0,F+1.15,1.6,2.1,{frame:paint('timber',0xf1ece0),bars:[3,3],out:.06});if(i!==1)q.window(k,0,E+.85,1.9,1.5,{frame:paint('timber',0xf1ece0),bars:[3,2],out:.06})
  b.bar(K,q.at(0,E+r-.2,.55),q.at(0,E+r+1.1,.55),.12,.12)
 }
 // Square turret of black boards. Its four dials are lit at dusk.
 const c=f.at(0,0,-3.2),y=E+4.4;for(let i=0;i<4;i++){const s=1.75,q=new Face(b,c[0]+s*sin(i*PI/2),y,c[2]+s*cos(i*PI/2),i*PI/2);timbered(q,-s,s,0,3.4,low,undefined,.7);q.box(K,-s-.3,s+.3,3.4,3.7,-.2,.35);q.box(K,-s+.0,s-.0,3.7,6.9,-.1,.0,'');for(const e of [-1,1])q.box(cream(),e*s*.93-.1,e*s*.93+.1,3.7,6.9,0,.08,'k');dial(k,q,0,5.3,1.42,low,cream(),'#15171a');q.box(K,-s-.5,s+.5,6.9,7.15,-.3,.55);q.box(cream(),-s-.45,s+.45,6.72,6.9,-.2,.4,'k')}
 const t=y+7.15;b.turn(slates()[0],c[0],c[2],[[3.2,t],[2.6,t+.5],[1.4,t+2.2],[.12,t+5.4],[0,t+5.5]],low?4:4,[0,1,0],undefined,PI/4,PI/4+2*PI);b.pipe(gilt(),[[c[0],t+5.3,c[2]],[c[0],t+7.4,c[2]]],.05,5,.02);for(const a of [0,PI/2])b.pipe(gilt(),[[c[0]-.7*cos(a),t+6.5,c[2]-.7*sin(a)],[c[0]+.7*cos(a),t+6.5,c[2]+.7*sin(a)]],.03,4);b.leaf(gilt(),[c[0]-.1,t+6.9,c[2]],[c[0]+.9,t+6.8,c[2]],[c[0]+.9,t+7.25,c[2]],[c[0]-.1,t+7.05,c[2]])
}
// A tower of calp limestone with battlements and four pinnacles, and its nave.
function church(b:Body,x:number,z:number,low:boolean){
 const S=paint('stone',0x8e8777),L=paint('stone',0xb9b2a0),s=4.6,H=36
 b.slab(S,x,H/2,z,2*s,H,2*s,'b');for(const i of [-1,1])for(const j of [-1,1]){for(const [h,w] of [[H-9,1.5],[H-20,2.2],[H-29,2.9]])b.slab(S,x+i*(s-.1),h/2,z+j*(s-.1),w,h,w,'b');const X=x+i*(s-.2),Z=z+j*(s-.2);b.slab(S,X,H+1.1,Z,1.5,3.4,1.5);b.turn(L,X,Z,[[1.0,H+2.8],[.12,H+7.4],[.3,H+7.6],[0,H+8]],4,[0,1,0],undefined,PI/4,PI/4+2*PI)}
 for(const y of [H-22,H-12,H-.3])b.slab(L,x,y,z,2*s+.5,.5,2*s+.5);for(let i=0;i<4;i++){const f=new Face(b,x+s*sin(i*PI/2),0,z+s*cos(i*PI/2),i*PI/2);for(let j=0;j<5;j++)f.box(S,-s+.95+j*1.9-.55,-s+.95+j*1.9+.55,H,H+1.9,-.5,.12)
  // Paired bell openings with pointed heads and louvres.
  for(const u of [-1.55,1.55]){const Q=paint('render',0x2f2e2b);f.box(L,u-1.15,u+1.15,H-10.4,H-3.9,0,.12,'k');f.box(Q,u-.8,u+.8,H-10,H-5.6,.12,.14,'k');b.tri(Q,f.at(u-.8,H-5.6,.14),f.at(u+.8,H-5.6,.14),f.at(u,H-4.1,.14));if(!low)for(let q=0;q<9;q++)f.box(L,u-.8,u+.8,H-9.8+q*.5,H-9.66+q*.5,.12,.24,'k')}
  f.box(L,-.9,.9,H-20,H-14,0,.1,'k');f.box(paint('render',0x2f2e2b),-.6,.6,H-19.6,H-14.6,.1,.12,'k')}
 const n=new Face(b,x+s,0,z+1,0);n.box(S,0,30,0,9,-7,7,'b');courses(b,slates(),n.at(-.3,9,7.4),n.at(30,9,7.4),n.at(30,17.5,0),n.at(-.3,17.5,0),1.1);courses(b,slates(),n.at(30,9,-7.4),n.at(-.3,9,-7.4),n.at(-.3,17.5,0),n.at(30,17.5,0),1.1);for(let i=0;i<6;i++){n.box(S,2.4+i*5,3.5+i*5,0,8,7,8.1,'kb');n.box(L,4.6+i*5,6.4+i*5,2.6,7.2,7,7.08,'k');n.box(paint('glass',0x3d4a50),4.85+i*5,6.15+i*5,2.8,7,7.08,7.1,'k')}
 const e=n.turned(30,0,0,PI/2);b.tri(S,e.at(-7,9),e.at(7,9),e.at(0,17.5))
}
// Red and white, two hundred metres tall, seen from everywhere in the city.
function chimneys(root:T.Group,low:boolean){
 const g=group(root),b=new Body(),R=paint('concrete',0xb84a3c),W=paint('concrete',0xe6e2d8),G=paint('concrete',0xb9b6ad),d=1000
 for(const [deg,h] of [[20.6,205],[23.4,205]]){const a=deg*PI/180,x=-30+d*sin(a),z=66-d*cos(a),r=(y:number)=>9.4-4.2*y/h,n=low?10:20;b.turn(G,x,z,[[r(0)+1,-4],[r(h*.42),h*.42]],n);for(let i=0;i<7;i++){const y0=h*(.42+.58*i/7),y1=h*(.42+.58*(i+1)/7);b.turn(i%2?W:R,x,z,[[r(y0),y0],[r(y1),y1]],n)}b.turn(paint('concrete',0x3a3836),x,z,[[r(h)+.5,h-2],[r(h)+.5,h],[0,h+.1]],n)}
 b.into(g);settle(g,{cast:false});aired(g,1.7,1.5);g.name='Twin chimneys'
}
function mountains(root:T.Object3D,low:boolean){
 const wave=(u:number)=>.42+.3*sin(u*6.3+.4)+.16*sin(u*14+1.2)+.06*sin(u*41)+.03*sin(u*83+1),cone=(u:number)=>max(0,1-abs(u-.47)/.045)
 range(root,{from:[-1150,-760],to:[1150,-800],deep:300,h:(u,v)=>{const R=(64+58*max(wave(u),cone(u)**.85*1.25))*ease(0,.1,u)*ease(1,.86,u);return R*(1-(1-v)**1.6)*(1-.12*sin(u*70+v*2)*(1-v)*v*1.8)},foot:-6,murk:2.2,k:6,low,name:'Dublin mountains',size:low?[1024,128]:[2048,256],paint(c,w,H){
  const r=(n=>()=>(n=n*16807%2147483647)/2147483647)(37),g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5b4a52');g.addColorStop(.42,'#665a4c');g.addColorStop(.6,'#5b6a3c');g.addColorStop(1,'#4f7032');c.fillStyle=g;c.fillRect(0,0,w,H)
  for(let i=0;i<90;i++){c.globalAlpha=.3;c.fillStyle=['#7a4f6a','#4a4034','#6d6350','#7d5a72'][floor(4*r())];c.beginPath();c.ellipse(r()*w,H*.42*r(),w*(.01+.03*r()),H*(.03+.07*r()),(r()-.5)*.5,0,7);c.fill()}
  // Small green fields behind dark hedges climb to the edge of the heather.
  for(let i=0;i<340;i++){const x=r()*w,y=H*(.55+.45*r()),a=w*(.006+.013*r()),e=H*(.04+.08*r());c.globalAlpha=.8;c.fillStyle=['#5c8038','#6f9142','#4c6f31','#86974e','#58773a'][floor(5*r())];c.beginPath();c.moveTo(x,y);c.lineTo(x+a,y+e*.12);c.lineTo(x+a*.95,y+e);c.lineTo(x-a*.06,y+e*.9);c.fill();c.globalAlpha=1;c.strokeStyle='#2f4422';c.lineWidth=1.1;c.stroke()}
  for(let i=0;i<34;i++){c.fillStyle='#2b3f2a';c.globalAlpha=.8;c.beginPath();c.ellipse(r()*w,H*(.42+.22*r()),w*(.006+.02*r()),H*(.03+.05*r()),0,0,7);c.fill()}c.globalAlpha=1}})
}
function build(m:Making){
 const at=new T.Object3D();at.position.set(45,0,0);at.rotation.y=3*PI/2;stand({...m,at,w:60,side:3})
 const {k,end}=begin(m,()=>1,211),{b,r}=k,low=m.low,land=group(m.sc);land.name='Ballsbridge'
 {const f=new Face(b,0,0,-90);let u=12;for(const [i,w] of [8.1,9.3,7.4,8.6,7.6,9.6,8.2].entries()){georgian(k,f,u,w,i,low);if(i===5)scaffold(f,u+.25,u+w-.25,13.2,.62,undefined,true);u+=w}}
 hall(k,new Face(b,-8.5,0,-84),low);church(b,16,-146,low)
 // The pavement in front: granite flags, a kerb, lamps with five globes, people.
 b.slab(paint('stone',0xa3a19a),24,.03,-83.4,98,.1,12.6,'b',[1,0,0]);b.slab(granite(),24,.08,-77,98,.18,.3,'b')
 for(let i=0,c=low?20:80;i<c;i++){const x=-24+92*r();k.person(x,.08,x<10?-78.5-3*r():-78-8*r(),false,(r()-.5)*2.4)}
 chimneys(land,low);mountains(land,low);liffey(land,low);const root=end();root.name='Brick streets';return root
}
const chestnut=(x:number,z:number,h:number,w=1)=>({kind:'olive' as const,x,z,h,w:h*.44*w,yaw:x*1.7,tint:.86+.2*sin(x+z)**2})
export const dublin:Setting={
 roofs:{3:{build:stand,way:'brick',open:shade,full:.82}},build,
 land:{keep:(x,z,h)=>!(z<-60&&z>-235&&x>-74&&x<92)&&!(z>195&&z<275&&x>-40&&x<90),plants:[chestnut(-34,-100,17),chestnut(-46,-92,15),chestnut(-60,-104,19,1.1),chestnut(-22,-112,16),chestnut(76,-86,17,1.1),chestnut(88,-104,18),chestnut(4,-104,15),chestnut(48,-118,20),chestnut(66,-122,21)]}
}
