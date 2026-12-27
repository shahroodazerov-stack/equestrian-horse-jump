// Wellington. A banyan that was as thick as an arm when the polo club put a white fence round
// it. The fence is still there, on both sides of the trunk and once through it.
// In the far half what is left of the club: a wall of coquina, half its gate, the board with
// the winners, and two egrets who think that the fountain is theirs.
import * as T from 'three'
import {arc,gilt,iron,M,painted,pantiles,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {curve,line,loft,rope} from './gate-things'
import type {Isle} from './isle'
import {climbing,fallen,stone,tuftsAlong} from './isles-a-kit'
import {year} from './isles-b-ground'
import {aged,blend,C,clip,clump,dice,fine,noise,pond,rough,step} from './isles-d-kit'
import type {G} from './planters'
import {limb} from './planters-trees'
import {manned} from './ring-life'
const {PI,sin,cos,abs,min,max,hypot,sqrt}=Math
const skin=M('wood',0x958c7e,{wear:0,rough:.95,size:1.7}),white=painted(0xefece0,{wear:.95,rough:.6}),coral=M('coral',0xd9c8a4,{wear:.4,rough:.95}),oak=M('wood',0x9c8260,{wear:.6})
// ---- the banyan ----
// Old bark is pale where rain has washed it, dark in the folds, green on the side of the moss.
const hide=([x,y,z]:P3,n:P3):P3=>{const a=rough(x*2.2,y*.7,z*2.2),b=noise(x*7+n[0],y*1.2,z*7+n[2]),k=.74+.46*a;return blend(blend([k,k,k*.98],[.50,.62,.34],.75*step(.50,.76,a*.4+b*.2+.26*clip(-n[2]+.2*n[1])+.35*Math.exp(-max(0,y)*1.6))),[.40,.37,.34],.7*step(.58,.80,b))}
type Bough={p:P3[],r:number,e:number}
// A bough leaves at five metres, sinks under its weight, and rises again to the light.
const boughs:Bough[]=([[-.5,.35,-3.9,1.35,4.7,.46],[.35,.5,3.6,1.9,4.9,.44],[.1,.2,-1.7,2.7,5.3,.34],[.4,.3,1.3,2.9,5.5,.32],[-.4,-.3,-3.2,-2.0,5.2,.40],[.5,-.3,3.5,-1.7,5.0,.38],[0,-.4,.4,-2.9,5.6,.33],[-.2,.2,-5.4,.1,5.6,.30],[.4,0,5.5,.3,5.7,.30]] as const).map(([a,b,c,d,y,r],i)=>({r,e:r*.12,p:curve([[a,2.6,b],[a+(c-a)*.22,3.9+.2*sin(i),b+(d-b)*.22],[a+(c-a)*.55,4.55+.25*sin(i*2),b+(d-b)*.50],[c*.94,y-.25,d*.94+.12*sin(i*3)],[c*1.10,y+1.2,d*1.12],[c*1.17+.3*sin(i*2),y+3.3,d*1.22+.3*cos(i)]] as P3[],4)}))
const along=(b:Bough,t:number):{p:P3,r:number}=>{const q=clip(t)*.8*(b.p.length-1),i=min(b.p.length-2,Math.floor(q)),u=q-i,A=b.p[i],B=b.p[i+1];return {p:[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,A[2]+(B[2]-A[2])*u],r:b.r+(b.e-b.r)*t*.8}}
// Where the wood that came down has become trunks of its own: x, z, thickness, bough, how far along.
const props:readonly (readonly [number,number,number,number,number])[]=[[-3.15,1.28,.20,0,.66],[-3.55,1.05,.13,0,.72],[-4.45,.30,.17,7,.72],[-2.35,1.05,.11,0,.52],[2.95,1.62,.23,1,.68],[3.35,1.30,.12,1,.74],[4.55,.25,.18,8,.72],[-2.65,-1.70,.19,4,.70],[-2.2,-1.35,.10,4,.60],[2.85,-1.45,.21,5,.68],[2.35,-1.05,.12,5,.55],[.32,-2.35,.16,6,.70],[-1.40,2.10,.13,2,.68],[1.05,2.25,.10,3,.70]]
const banyan=(g:G)=>{
 const {k,l,r}=g;fine(g,.95)
 aged(k,()=>{
  // Not one trunk but thirty that have grown into each other. Every one has its own foot.
  const N=k.low?9:26;for(let i=0;i<N;i++){const a=i*2.39996+.5,q=.18+.98*sqrt(i/N)*(1+.35*cos(a*2)),x=q*1.22*cos(a),z=q*.80*sin(a),R=(k.low?.42:.22)+.17*dice(i,1)-.05*i/N,sp=1.35+.35*dice(i,2),h=2.7+1.7*dice(i,3),tw=.5*(dice(i,4)-.5);limb(k,skin,[[x*sp*1.12,-.08,z*sp*1.12],[x*sp*.96,.42,z*sp*.96],[x*(1.02+.1*sin(i)),1.25,z*1.02],[(x+tw*.3)*.94,2.05+.2*sin(i*2),z*.94],[(x+tw*.6)*.90,h,z*.86]],R,R*.80,k.low?5:9,{roots:.85})}
  k.ball(skin,0,3.05,0,[1.05,1.25,.78],k.low?7:12);k.ball(skin,.05,1.7,0,[1.05,1.9,.76],k.low?6:10)
  for(const b of boughs)limb(k,skin,k.low?b.p.filter((_,i)=>i%4===0).slice(0,5):b.p,b.r,b.e,k.low?5:10,{dark:k.low?.8:.45})
  // Side boughs, up into the crown.
  if(!k.low)for(const [i,b] of boughs.entries())for(let j=0;j<4;j++){const {p,r:R}=along(b,.40+.15*j),a=i*1.3+j*2.4;limb(k,skin,[p,[p[0]+.5*cos(a),p[1]+.7,p[2]+.4*sin(a)],[p[0]+1.0*cos(a),p[1]+1.7+.4*sin(j),p[2]+.8*sin(a)],[p[0]+1.5*cos(a+.3),p[1]+3.0+.5*sin(j),p[2]+1.2*sin(a+.3)]],R*.42,.012,5,{dark:.4})}
  // Roots over the ground, long ones, that go round what they cannot move.
  for(let i=0,n=k.low?7:17;i<n;i++){const a=i*2*PI/n+.3*sin(i*3),L=1.5+1.4*dice(i,5),w=.35*sin(i*4),P=(t:number,h:number):P3=>[(1.15+L*t)*1.25*cos(a+w*t*t)*1.0,h,(.80+L*t*.78)*sin(a+w*t*t)];limb(k,skin,[P(0,.42),P(.25,.17),P(.55,.06),P(.8,.01),P(1,-.06)],.17+.05*dice(i,6),.045,k.low?4:7)}
  // Air roots that have arrived, thin at the top and stout where they stand.
  for(const [i,[x,z,R,b,t]] of props.entries()){if(k.low&&R<.12)continue;const {p}=along(boughs[b],t),s=k.low?1:R>.15?4:2;for(let j=0;j<s;j++){const a=j*2.3+i,o=j?R*.95:0;limb(k,skin,[[x+o*1.7*cos(a),-.06,z+o*1.7*sin(a)],[x+o*cos(a),.5,z+o*sin(a)],[x+o*.8*cos(a+1.2)+.05*sin(i),1.8,z+o*.8*sin(a+1.2)],[x*.5+p[0]*.5+o*.6*cos(a+2),3.1,z*.5+p[2]*.5+o*.6*sin(a+2)],[p[0]+.03*cos(a),p[1]+.04,p[2]+.03*sin(a)]],j?R*.55:R,R*.42,k.low?5:8,{roots:.9})}}
 },hide)
 // Others are still on their way: a beard of strings, brown at the tips, no two of one length.
 const string=M('bark',0x8a6f52,{wear:0});for(let i=0,n=k.low?16:120;i<n;i++){const b=boughs[i%boughs.length],t=.34+.52*((i*.618)%1),{p,r:R}=along(b,t),L=min(p[1]-.5,.5+3.0*dice(i,8)**1.6),x=p[0]+R*.7*(dice(i,9)-.5),z=p[2]+R*1.4*(dice(i,10)-.5);if(hypot(x/1.5,z)<1)continue;limb(k,string,[[x,p[1]-R*.6,z],[x+.04*sin(i),p[1]-L*.5,z+.03*cos(i)],[x+.06*sin(i*2),p[1]-R*.6-L,z+.05*cos(i*3)]],.006+.012*dice(i,11),.003,3)}
 // Fern that looks dead in May and green the morning after rain lies along the top of the boughs.
 const wet=[0x9dbd70,0xb9b86a,0x86a85c,0xa58a58].map(C);for(let i=0,n=l.low?22:150;i<n;i++){const b=boughs[i%boughs.length],t=.10+.72*((i*.618)%1),{p,r:R}=along(b,t),a=(dice(i,12)-.5)*2.2,q=boughs[i%boughs.length].p[4],y=Math.atan2(q[0],q[2])+PI/2,s=.20+.14*dice(i,13);l.frond('fern',p[0]+sin(y)*sin(a)*R*.95,p[1]+cos(a)*R*.95,p[2]+cos(y)*sin(a)*R*.95,s*(l.low?1.6:1),s*.55*(l.low?1.6:1),y+(sin(a)<0?PI:0)+(dice(i,14)-.5)*1.4,.9-abs(a)*.5,1.5,{ao:.7+.3*dice(i,15),tint:wet[i%4]})}
 // Spanish moss: neither moss nor Spanish. It hangs in veils where the air stands still.
 const veil=[[2.0,1.0,3.3],[1.65,.84,2.8],[2.3,1.12,3.5]].map(c=>new T.Color(...c as [number,number,number]));for(let i=0,n=l.low?16:88;i<n;i++){const b=boughs[(i*5)%boughs.length],t=.42+.50*dice(i,16),{p,r:R}=along(b,t),L=.55+1.15*dice(i,17),m=l.low?1:3;for(let j=0;j<m;j++)l.frond('feather',p[0]+.16*(dice(i*3+j,18)-.5),p[1]-R*.5+.06,p[2]+.16*(dice(i*3+j,19)-.5),L*(.75+.4*dice(i+j,20)),.26+.12*dice(i,j+21),j*1.05+i,-1.30,.28,{ao:.7+.3*dice(i+j,22),sway:.9,tint:veil[(i+j)%3],dull:.2})}
 // ---- the fence ----
 // It stood square in 1951. The tree has pushed out the front, taken one rail into itself and let another fall.
 const rail=(a:P3,b:P3,h=.125)=>{const L=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);k.box(white,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,L,h,.032,{ry:Math.atan2(-(b[2]-a[2]),b[0]-a[0]),rz:Math.asin((b[1]-a[1])/L),b:.006})}
 const posts:[number,number,number,number][]=[[-4.35,2.05,.03,-.02],[-2.15,2.62,-.09,.05],[.05,2.78,-.16,.02],[2.25,2.72,-.07,-.05],[4.45,1.95,.02,.06],[-5.3,-.35,.02,.03],[5.35,-.45,-.03,-.02],[-3.9,-2.25,.05,.0],[3.75,-2.25,.04,.03]]
 for(const [x,z,rx,rz] of posts)k.in(x,0,z,()=>{k.box(white,0,.66,0,.125,1.36,.125,{b:.010});k.box(white,0,1.36,0,.165,.04,.165,{b:.008});if(!k.low)k.ball(white,0,1.42,0,.055,9)},{rx,rz,ry:.12*sin(x*3)})
 const at=(i:number,h:number):P3=>{const [x,z,rx,rz]=posts[i];return [x-h*rz,h,z+h*rx+.075]};for(const h of [.42,.78,1.12]){rail(at(0,h),at(1,h+.01));if(h!==.78)rail(at(1,h),at(2,h-.02));if(h!==1.12)rail(at(2,h),at(3,h+.015));rail(at(3,h),at(4,h));rail(at(0,h),at(5,h));rail(at(4,h),at(6,h));if(h<1)rail(at(5,h),at(7,h));if(h!==.42)rail(at(6,h),at(8,h))}
 rail([.35,.05,3.02],[2.35,.09,2.55]);rail([-1.95,.04,2.98],[-.6,1.02,2.60])
 // One rail goes into the bark and comes out on the other side, two hands lower.
 rail([-2.9,1.16,.95],[-.95,1.10,.82]);rail([.95,1.02,.86],[2.5,.97,1.05]);aged(k,()=>{for(const [x,y,z,s] of [[-1.02,1.10,.83,1],[1.00,1.02,.86,-1]] as const)for(let i=0;i<(k.low?1:7);i++){const a=i*.9;k.ball(skin,x+.03*sin(i*2),y+(k.low?0:.115*sin(a)),z+(k.low?0:.09*cos(a)),k.low?[.16,.17,.15]:[.12+.02*sin(i*3),.075,.075],k.low?6:9)}},hide)
 // What people have left with it.
 k.in(-2.08,1.03,2.80,()=>{k.box(painted(0x1f4a3a,{wear:.9}),0,0,0,.62,.30,.018,{b:.004});year(k,painted(0xe9dfc0,{wear:.5}),'EST 1951',0,-.03,.011,.088,.13);for(const x of [-.27,.27])k.ball(iron(0x7a5a40),x,.11,.012,.011,6)},{rz:-.055,ry:.06})
 const strap=M('canvas',0x7a2a26,{wear:.5});line(k,strap,curve([[2.18,1.40,2.62],[2.32,1.36,2.80],[2.40,.95,2.86],[2.28,.55,2.86],[2.15,.92,2.84],[2.10,1.36,2.74]],4),.013,5);k.turn(gilt({rough:.4}),[[.028,0],[.034,.03],[.02,.05]],2.28,.50,2.86,{n:8})
 k.in(3.3,1.18,2.42,()=>{for(const [u,c] of [[0,0x1b2d4a],[.018,0xe9e4d6]] as const)k.skin(M('canvas',c,{rough:.95,wear:.2}),k.low?3:8,k.low?4:12,(a,b)=>{const t=(b-.5)*2,y=t<0?-.40*abs(t)**1.0:-.52*t,z=(t<0?-1:1)*(.045+.04*abs(t))+(t>0?u:-u);return [(a-.5)*.62+.02*sin(b*7),y+.02-(.03*sin(a*PI)),z]},{t:.012,scale:[.6,.9]})},{ry:-.33,rz:-.02})
 // A tin tub with ice for whoever has finished, and the folding chair of the man who watches the fence.
 k.turn(M('zinc',0xb9bfbd,{rough:.45,metal:.7,wear:.6}),[[.24,0],[.25,.02],[.30,.30],[.315,.31],[.315,.33],[.295,.32],[.285,.24]],-3.25,0,2.55,{n:20});if(!k.low){for(let i=0;i<14;i++)k.box(M('glaze',0xdfe9ea,{rough:.08,wear:0}),-3.25+.2*(dice(i,1)-.5)*1.8,.27+.04*dice(i,2),2.55+.2*(dice(i,3)-.5)*1.8,.07,.06,.06,{ry:i,rx:i*2,b:.01});for(let i=0;i<4;i++)k.turn(M('glaze',[0x3f6b3a,0xb8452f][i%2],{rough:.15,wear:0}),[[.03,0],[.032,.13],[.013,.18],[.014,.23],[0,.232]],-3.30+.09*i,.28,2.50+.05*sin(i*3),{n:8,rx:.25*sin(i),rz:.3*cos(i*2)})}
 // Shade has made its own ground: roots, brown leaves, small figs.
 aged(k,()=>k.skin(M('soil',0x8d7a5e,{rough:.95,wear:0}),k.low?18:48,k.low?2:5,(u,v)=>{const a=u*2*PI,e=1+.10*sin(a*3+1)+.06*sin(a*7);return [5.75*v*e*cos(a),.018*(1-v)+.004,2.95*v*e*sin(a)]},{t:.001,back:false,scale:[14,3]}),([x,,z])=>{const d=hypot(x/5.75,z/2.95),p=noise(x*2,1,z*2);return blend([.62+.3*p,.60+.3*p,.56+.28*p],[1.55,1.62,1.75],step(.55,1.0,d+.2*(p-.5)))})
 fallen(g,'bigleaf',120,()=>{const a=r()*6.3,q=sqrt(r());return [5.7*q*cos(a),.022,2.9*q*sin(a)]},.13,[0x8a6a3a,0xa98a45,0x6d5a30,0x7f8a45].map(C));tuftsAlong(g,'grass',k.low?10:46,a=>{const [x,z]=posts[Math.floor(a*9)%9];return [x+.35*(r()-.5),z+.3*(r()-.5)]},.28,.30,{tint:C(0xc7d08a),gap:.2});tuftsAlong(g,'strap',k.low?4:12,a=>[-4.6+9.2*a,-1.9-.5*sin(a*9)],.6,.5,{tint:C(0xb0c890),gap:.3})
}
// ---- the old gate ----
const L0=-5.35,L1=5.35,gx=1.15,gw=1.02,thick=.46
// The top runs level, climbs in two curves over the gate, and has lost a yard at the far end.
const crown=(x:number)=>2.55+1.25*step(1.95,.95,abs(x-gx))+.42*step(.72,.1,abs(x-gx))-1.15*step(4.25,5.2,x)*(.8+.4*noise(Math.floor(x*3.1),2,5))-.0*x
const coquina=(p:P3,n:P3):P3=>{const [x,y,z]=p,a=rough(x*1.2,y,z*1.2),s=noise(x*5.2+n[0],y*.35,z*4),t=crown(x)-y,k=.82+.30*a;return blend(blend(blend([k,k,k],[.40,.39,.35],.8*step(.50,.74,s*.7+a*.2)*step(2.0,.1,t)),[.46,.52,.30],.8*step(.55,.80,a*.45+.5*Math.exp(-max(0,y)*2.2)+.15*clip(-n[2]))),[1.12,.94,.74],.5*step(.6,.8,noise(x*1.1+3,y*1.3,2)))}
const board:readonly (readonly [string,number])[]=[['WINNERS OF THE CUP',.074],['1938 HALVORSEN',.062],['1947 DE LA CROIX',.062],['1955 HALVORSEN',.062],['1962 OKONKWO',.062],['1971 VASCONCELOS',.062],['1980 LINDQVIST',.062],['1994 HARGROVE',.062]]
const egret=(k:Craft,x:number,y:number,z:number,ry:number,s:number,asleep=false)=>k.in(x,y,z,()=>{
 const w=M('plaster',0xf4f3ec,{rough:.8,wear:0}),leg=M('plaster',0x23262a,{rough:.6,wear:0}),n=k.low?6:12
 for(const e of [-.035,.04])line(k,leg,[[e,0,e>0?.05:0],[e*.9,.21,e>0?.02:.02],[e*.7,.40,0]],.0085,5);for(const e of [-.035,.04])for(const a of [-.5,0,.5,PI])k.rod(leg,[e,.006,e>0?.05:0],[e+.07*sin(a),.006,(e>0?.05:0)+.07*cos(a)],.005,.003,3)
 loft(k,w,[[0,.36,-.30,.012,.006],[0,.40,-.20,.045,.030],[0,.455,-.04,.082,.092],[0,.50,.10,.062,.075],[0,.55,.165,.034,.040]],n);for(const e of [-1,1])loft(k,w,[[e*.02,.37,-.31,.008,.012],[e*.055,.43,-.12,.022,.066],[e*.066,.485,.06,.018,.050],[e*.045,.51,.13,.006,.015]],k.low?5:8)
 const neck:P3[]=asleep?[[0,.55,.16],[0,.60,.13],[0,.64,.08],[0,.655,.10]]:[[0,.54,.155],[0,.60,.215],[0,.67,.18],[0,.74,.135],[0,.82,.145],[0,.875,.185]];const c=curve(neck,4),h=c[c.length-1];limb(k,w,c,.032,.017,k.low?5:9);k.ball(w,h[0],h[1]+.008,h[2]+.03,[.024,.026,.048],9);k.rod(M('plaster',0xd9a02a,{rough:.4,wear:0}),[0,h[1]+.004,h[2]+.065],[0,h[1]-.012,h[2]+.185],.0095,.002,6)
 for(const e of [-1,1])k.ball(leg,e*.020,h[1]+.016,h[2]+.052,.005,5);if(!k.low)for(let i=0;i<6;i++)limb(k,w,[[.02*(i-2.5)*.5,.46,-.18],[.03*(i-2.5)*.6,.41,-.33],[.04*(i-2.5)*.6,.33,-.42-.02*(i%3)]],.007,.002,4)
},{ry,s})
const court=(g:G)=>{
 const {k,l,r}=g;fine(g,.8)
 // Blocks sawn out of a beach that turned to stone. Shells still look out of them.
 aged(k,()=>{const h=.42;for(let j=0;j<10;j++){const y=j*h;let x=L0+(j%2)*-.35;while(x<L1){const w=(.72+.42*dice(j*17+Math.floor(x*3),3))*(y>2.3&&x>-1.2&&x<3?.45:1)*(k.low?2:1),a=max(L0,x),b=min(L1,x+w);x+=w;const cut:[number,number][]=y<2.32?[[a,min(b,gx-gw)],[max(a,gx+gw),b]]:[[a,b]];for(const [p,q] of cut){if(q-p<.10)continue;const u=(p+q)/2,top=min(y+h,crown(u));if(top-y<.10)continue;if(y>=2.1&&y<2.9&&abs(u-gx)<gw+.05&&y+h/2<2.33+sqrt(max(0,.30-(u-gx)**2*.27)))continue;stone(k,coral,u,(y+top)/2,.012*(dice(j,u*3)-.5),q-p-.014,top-y-.012,thick+.02*(dice(j*3,u)-.5),{b:.022,j:.022,seg:k.low?undefined:.30})}}}
  // The arch over the gate, wedges with one that has dropped.
  const n=k.low?7:13;for(let i=0;i<n;i++){const a=PI*(.06+.88*(i+.5)/n),R=1.10;stone(k,coral,gx+R*cos(a),2.12+.86*sin(a)-(i===4?.05:0),0,.40,PI*R/n*.96,thick+.10,{rz:a,b:.02,j:.02,seg:k.low?undefined:.2})}
  // A cope of the same stone, worn round, with gaps.
  for(let x=L0;x<4.15;){const near_=x>-1.1&&x<2.95,w=near_?(k.low?.42:.26):.62+.25*dice(x*9,1),u=x+w/2,a=Math.atan((crown(u+.1)-crown(u-.1))/.2);if(near_||dice(x*9,2)>.10)stone(k,coral,u,crown(u)+.03,0,w/max(.55,cos(a))-.012,.12,thick+.16,{rz:a,b:.03,j:.025,seg:k.low||near_?undefined:.22});x+=w}
  for(const [x,z,a,w] of [[4.65,.62,.4,.55],[5.0,.95,1.1,.42],[4.25,-.75,.2,.6]] as const)stone(k,coral,x,.17,z,w,.34,.42,{ry:a,rz:.12,b:.04,j:.04,seg:k.low?undefined:.2})
  // The fountain: a niche with a shell, a spout, a basin that was a trough for the ponies.
  const fx=-2.95;for(const s of [-1,1])stone(k,coral,fx+s*1.05,1.15,thick/2+.10,.34,2.3,.26,{b:.03,j:.02,seg:k.low?undefined:.3});stone(k,coral,fx,2.36,thick/2+.12,2.6,.22,.34,{b:.04,j:.02,seg:k.low?undefined:.3})
  stone(k,coral,fx,.07,1.40,2.85,.14,.80,{b:.04,j:.03,seg:k.low?undefined:.3});for(const [x,z,w,d,h] of [[fx-.86,1.62,.80,.20,.62],[fx+.02,1.63,.92,.21,.62],[fx+.88,1.62,.78,.20,.62],[fx-1.18,1.02,.20,1.02,.62],[fx+1.18,1.02,.20,1.02,.62]] as const)stone(k,coral,x,h/2,z,w,h,d,{b:.05,j:.03,seg:k.low?undefined:.25});stone(k,coral,fx,.66,1.62,2.75,.09,.34,{b:.04,j:.02,seg:k.low?undefined:.25})
 },coquina)
 const fx=-2.95;aged(k,()=>{const m=M('coral',0xe2d3b2,{rough:.9,wear:.2}),n=k.low?7:13;for(let i=0;i<n;i++){const a=PI*(i+.5)/n;k.skin(m,k.low?1:4,k.low?2:7,(u,v)=>{const t=a+(.5-u)*PI/n,q=.12+.70*v,b=.10*sin(PI*u)*v;return [fx+q*cos(t),1.36+q*.92*sin(t),thick/2+.03+.24*v*v*.9+b]},{t:.012,scale:[.3,.7]})}k.ball(m,fx,1.36,thick/2+.14,[.17,.13,.15],10)},coquina)
 k.rod(M('zinc',0x4f7566,{rough:.6,metal:.3}),[fx,1.30,thick/2+.1],[fx,1.27,thick/2+.40],.030,.026,8);limb(k,M('glaze',0xd3dedd,{rough:.04,wear:0}),Array.from({length:k.low?4:10},(_,i)=>{const t=i/(k.low?3:9)*.42;return [fx+.004*sin(i*3),1.27-.1*t-4.9*t*t*.86,thick/2+.40+.85*t] as P3}),.020,.014,k.low?4:7)
 pond(k,fx,.52,1.02,a=>min(1.09/max(.001,abs(cos(a))),.52/max(.001,abs(sin(a)))),1,0x2a4038,k.low?12:36);if(!k.low)for(let i=0;i<3;i++)k.turn(M('glaze',0x9fb3ad,{rough:.05,wear:0}),[[.10+.13*i,.523],[.115+.13*i,.529],[.13+.13*i,.523]],fx,0,1.0,{n:26});for(let i=0;i<5;i++)l.card('pad',fx-.75+.34*((i*.618)%1),.53,.8+.5*((i*.37)%1),.24,.24,{pitch:-PI/2,yaw:i*2,sway:0,n:[0,1,0]})
 // Two mallets and a year, cut before anybody knew how the club would end.
 if(!k.low){const m=M('coral',0x8f7c5c,{rough:1,wear:0});for(const s of [-1,1]){k.beam(m,[fx-s*.26,.20],[fx+s*.20,.52],1.742,.022,.014);k.beam(m,[fx+s*.20-.055,.545],[fx+s*.20+.055,.505],1.742,.045,.016)}year(k,m,'19',fx-.36,.32,1.742,.12);year(k,m,'34',fx+.38,.32,1.742,.12)}
 // One leaf of the gate hangs in its strap, the other leans where somebody put it ten years ago.
 const leaf=(open:number)=>{const n=5;for(let i=0;i<n;i++){const u=(i+.5)*.98/n,h=2.12+.18*sin(PI*(.1+.38*(i+.5)/n));k.box(M('wood',[0x7f8f7c,0x74866f,0x889884][i%3],{wear:.95,rough:.85}),u,h/2+.05,0,.98/n-.008,h,.045,{b:.005,rz:.003*sin(i*5)})}for(const y of [.42,1.72])k.box(oak,.49,y,-.05,.96,.13,.05,{b:.008});k.beam(oak,[.06,.5],[.92,1.64],-.05,.12,.04);for(const y of [.42,1.72]){k.box(iron(0x5a3c2a,{rough:.9,wear:.7}),.32,y,.030,.60,.055,.012);if(!k.low)for(let i=0;i<4;i++)k.ball(iron(0x4a3226,{rough:.9}),.10+i*.15,y,.040,.016,6)}void open}
 k.in(gx-gw+.02,0,.12,()=>leaf(1),{ry:-1.02,rz:.012});k.in(gx+gw+.10,.02,thick/2+.42,()=>k.in(0,0,0,()=>leaf(0),{rx:-.13,rz:-.02}),{ry:.04})
 k.turn(iron(0x4a3226,{rough:.9}),[[.055,-.008],[.066,0],[.055,.008],[.044,0],[.055,-.008]],gx-gw+.45,1.15,.86,{n:12,rx:1.2})
 // The names of the winners. Gold leaf lasts forty years; after that one has to know them.
 k.in(-.86,0,thick/2+.02,()=>{k.box(M('wood',0x4a3526,{wear:.5}),0,1.50,.03,1.34,1.36,.05,{b:.01});k.box(painted(0x20352b,{wear:.8,rough:.7}),0,1.50,.058,1.22,1.24,.012);const y0=1.98,row=.148;for(const [i,[t,s]] of board.entries()){let u=0;const words=[...t].map((c,j)=>i>0&&dice(i*31+j,7)<(i<3?.16:.05)?' ':c).join('');void u;year(k,i<4?M('brass',0xb08a48,{rough:.55,metal:.6,wear:.7}):gilt({rough:.35}),words,0,y0-i*row,.068,s,.15)}if(k.low)for(let i=0;i<7;i++)k.box(M('brass',0xb79150,{rough:.5,metal:.5}),.02*sin(i*4),y0+.03-i*row,.068,.72+.2*sin(i*3),.045,.006)
  k.in(0,2.26,.05,()=>{for(const s of [-1,1])k.box(M('wood',0x5a4330,{wear:.6}),s*.36,.06,.02,.80,.07,.20,{rz:-s*.22,b:.008})})})
 // Cloths of today's horses dry over the wall, whichever way they were thrown.
 for(const [x,c,b,w,ry] of [[-1.95,0x6d1f2a,0xe9e2cf,.70,.02],[3.36,0xf0ede2,0x24466f,.80,-.03],[4.02,0x2d5a45,0xd9b24a,.62,.05]] as const){const y=crown(x)+.115;k.in(x,y,0,()=>k.skin(M('canvas',c,{rough:.95,wear:.15}),k.low?3:10,k.low?5:16,(u,v)=>{const t=(v-.5)*2,s=t<0?-1:1,q=abs(t),d=max(0,q-.42),y=q<.42?-.03*(q/.42)**2:-.03-.86*d,z=q<.42?s*.33*(q/.42):s*(.335+.03*sin(u*9+x)*d);return [(u-.5)*w+.02*sin(v*9),y+.012*sin(u*7),z]},{t:.014,scale:[w,1.3]}),{ry});if(!k.low)k.in(x,y,0,()=>{for(const e of [-1,1])k.skin(M('canvas',b,{rough:.9,wear:.1}),2,10,(u,v)=>{const d=v*.58;return [e*(w/2-.02)+(u-.5)*.035,-.03-.86*d-.0,.350+.03*sin((e>0?1:0)*9+x)*d]},{t:.004,back:false});k.skin(M('canvas',b,{rough:.9,wear:.1}),10,2,(u,v)=>[(u-.5)*w*.98,-.515+(v-.5)*.035,.352+.03*sin(u*9+x)*.56],{t:.004,back:false})},{ry})}
 // Lamps of the club, in glass that wasps have moved into.
 for(const s of [-1,1])k.in(gx+(s>0?1.52:-1.22),s>0?2.05:2.02,thick/2,()=>{const m=iron(0x2a2d2b,{rough:.6,wear:.8});k.bar(m,arc(0,0,.02,.02,0,1,2),0,.02,.02);k.rod(m,[0,.12,0],[0,.18,.24],.012,.012,6);k.turn(M('glaze',s>0?0xffd18a:0xb9b29a,{rough:.3,glow:s>0?1.1:0,wear:0}),[[.055,-.16],[.085,.10],[0,.10]],0,0,.24,{n:6});k.turn(m,[[.10,.10],[.05,.18],[.012,.22],[0,.25]],0,0,.24,{n:6});k.turn(m,[[.06,-.17],[.02,-.20],[0,-.24]],0,0,.24,{n:6})})
 egret(k,-1.78,.705,1.60,2.4,1.15);egret(k,-3.35,crown(-3.35)+.09,0,.5,1.10,true)
 // Bougainvillea has the left end, and has had it for a long time.
 const vine=M('bark',0x8d7a62,{wear:0});if(!k.low)for(const [a,b] of [[-4.95,-4.5],[-4.8,-5.1],[-5.05,-4.0]] as const)limb(k,vine,[[a,0,.5],[a+.1,.9,.34],[(a+b)/2,1.8,.32],[b,2.75,.2]],.045,.016,6,{roots:.5})
 const on=(a:number,b:number):{p:P3,n:P3}|undefined=>{const x=-5.35+2.0*a**1.2,y=.75+2.25*b,t=noise(x*1.5,y*1.3,3);if(t<.30+.34*a||x>-4.15&&y<2.05)return;return b>.90?{p:[x,crown(x)+.14,(b*37%1-.5)*.7],n:[0,1,.2]}:{p:[x,min(y,crown(x)+.1),thick/2+.10+.22*t],n:[(x+4.4)*.3,.25,1]}}
 climbing(g,'vine',330,.24,on,[0xd9e8b0,0xbcd090].map(C));const was=l.casts;l.casts=false;for(let i=0,n=l.low?40:260;i<n;i++){const q=on(dice(i,41),dice(i,42));if(!q)continue;const {p,n:m}=q;l.card('bracts',p[0]+m[0]*.16,p[1]+m[1]*.14,p[2]+m[2]*.16,.20,.20,{yaw:Math.atan2(m[0],m[2])+(dice(i,43)-.5),pitch:-.3+.6*dice(i,44),roll:i,bloom:true,tint:C([0xc22a72,0xd8468a,0xa92260][i%3]),sway:.15,ao:.75+.25*dice(i,45),n:[m[0]*.7,m[1]*.7+.3,m[2]*.7]})}l.casts=was
 fallen(g,'floretA',60,()=>[-4.35+1.9*(r()-.5),.014,.8+1.1*r()],.055,[0xc22a72,0xb96a92].map(C),true)
 // Paving of old tennis court, grass in every joint.
 aged(k,()=>{for(let i=0,n=k.low?10:34;i<n;i++){const c=i%5,x=gx-1.25+.62*c+.10*(dice(i,53)-.5)+(Math.floor(i/5)%2)*.22,z=.58+.36*Math.floor(i/5)+.05*(dice(i,54)-.5),w=.56+.05*dice(i,51);if(dice(i,55)<.16||x>gx+1.75)continue;;stone(k,M('coral',0xcdbb98,{wear:.5,rough:.95}),x,.012+.004*(i%3),z,w,.05,.33,{ry:.08*(dice(i,52)-.5),b:.012,j:.02})}},coquina)
 tuftsAlong(g,'grass',k.low?14:60,a=>[-5.4+10.8*a,(sin(a*77)>0?thick/2+.12:-thick/2-.10)+.12*r()],.30,.28,{tint:C(0xc7d08a),gap:.35});tuftsAlong(g,'grass',k.low?5:22,a=>[gx-1.6+3.2*a,.5+1.8*((a*7.3)%1)],.20,.13,{tint:C(0xc7d08a),gap:.25});for(const [i,[x,z,s,n]] of ([[4.55,-.95,.95,9],[-4.9,-.9,.9,8],[-1.3,-.95,.75,7],[3.2,1.0,.55,6],[2.6,-.9,.8,8]] as const).entries())clump(g,x,0,z,s,n,i+61,{tint:C(0xe8f0c8)});tuftsAlong(g,'croton',k.low?4:11,a=>[2.55+2.2*a,1.0+.35*sin(a*20)],.55,.45,{gap:.2})
}
void pantiles;void (0 as unknown as P2);void (0 as unknown as Mat);void rope
export const wellington:readonly Isle[]=[
 {name:'The banyan in the fence',feet:[[-2.8,0,3.4,9],[0,0,3.6,9],[2.8,0,3.4,9]],build:manned(banyan,[-.95,3.08,2.95,13],[3.55,2.72,2.5,9]),grown:[[0,0,13.2,17,'leaf2']]},
 {name:'The gate of the polo club',out:true,feet:[[-3.3,0,2.6,4],[0,0,3.0,5],[3.3,0,2.6,4]],build:manned(court,[-.05,1.95,2.9,7]),grown:[[-3.9,-1.35,9.4,6.2,'palm1'],[4.45,-.55,11.4,7,'palm1']]}
]
