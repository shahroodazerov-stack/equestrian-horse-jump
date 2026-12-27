// Shanghai. A corner of a scholar's garden: a pavilion on its rock, a bridge that turns because
// evil spirits cannot, a stone from the lake that one sees the sky through, and a pine that has
// been told for a hundred years to grow over the water.
// In the far half a round door in a white wall. Behind it bamboo, before it the bicycles of the grooms.
import * as T from 'three'
import {gilt,iron,M,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {bicycle,curve} from './gate-things'
import type {Isle} from './isle'
import {facade,fallen,soffit,stone,tuftsAlong} from './isles-a-kit'
import {aged,blend,C,cane,clump,dice,fine,netted,noise,pond,rock,rough,step} from './isles-d-kit'
import type {G} from './planters'
import {limb,pad} from './planters-trees'
import {manned} from './ring-life'
import type {Prop} from './ring-props'
const {PI,sin,cos,abs,min,max,hypot,sqrt}=Math
const red=M('paint',0xa8301f,{rough:.45,wear:.9}),bare=M('wood',0x9a7a58,{wear:.5}),tile=M('clay',0x5b5f5f,{rough:.85,wear:.4}),slab=M('granite',0x9d9b94,{wear:.4}),bank=M('sandstone',0x8d877a,{rough:.9,wear:0,size:1.8}),lake=M('coral',0x9da09c,{rough:.85,wear:0,size:1.5}),lime=M('plaster',0xe9e6da,{rough:.95,wear:.5}),brickg=M('brick',0x7d7f7d,{rough:.95,wear:.3})
// ---- a lamp of oiled silk ----
// Brightest where the flame is and a little below it, dark at its caps. `lit` says how much oil is left.
export const silk=(k:Craft,x:number,y:number,z:number,s:number,lit:number)=>{
 const n=k.low?6:12,band:P2[]=k.low?[[.10,-.215],[.225,-.09],[.225,.09],[.10,.215]]:[[.10,-.215],[.165,-.165],[.208,-.105],[.230,-.045],[.234,.015],[.222,.08],[.190,.14],[.150,.185],[.10,.215]]
 // The heart is amber a hand below the middle; from there it falls off to the red of the silk.
 aged(k,()=>k.turn(M('canvas',0xffffff,{glow:1,wear:0,rough:.7}),band.map(([q,h])=>[q*s,h*s] as P2),x,y,z,{n}),([,h])=>{const t=(h-y)/s,f=Math.exp(-(((t+.045)/.085)**2)),e=Math.exp(-(((t+.03)/.15)**2)),g=.35+.65*lit;return blend(blend([.13,.012,.008],[.62*g,.075*g,.022*g],e),[1.28*g,.56*g,.16*g],f*min(1,.35+.6*lit))})
 if(!k.low)for(let i=0;i<8;i++){const a=i*2*PI/8;limb(k,M('wood',0x3a1410,{wear:0}),band.map(([q,h])=>[x+q*s*1.012*cos(a),y+h*s,z+q*s*1.012*sin(a)] as P3),.0035*s,.0035*s,3)}
 for(const e of [-1,1])k.turn(gilt({rough:.45}),[[.105*s,-.02*s],[.115*s,0],[.105*s,.025*s]],x,y+e*.225*s,z,{n:k.low?6:12});k.rod(M('canvas',0xb8892e,{wear:0}),[x,y-.25*s,z],[x+.01,y-.50*s,z],.016*s,.026*s,k.low?4:7)
}
// A pole with lamps for the ring. No two burn alike, and one has gone out.
export const silkPole=(h:number,n=3):Prop=>({k})=>{
 const m=M('paint',0x2b2624,{rough:.4,wear:.6});k.box(M('granite',0x8f8c86),0,.10,0,.42,.20,.42,{b:.02});k.rod(m,[0,.1,0],[.02,h,0],.045,.035,k.low?6:9);if(n>1)k.box(m,.02,h-.12,0,1.5,.06,.06,{rz:.015});k.box(red,.02,h+.02,0,.22,.05,.22)
 for(let i=0;i<n;i++){const x=n===1?.02:(i/(n-1)-.5)*1.3,s=.92+.16*((i*.618+h)%1),y=h-.62-.13*(i%2)-.05*sin(i*4+h);k.rod(m,[x,h-.12,0],[x,y+.24*s,0],.006,.006,4);silk(k,x,y,0,s,[1.15,.55,.9][(i+Math.round(h*10))%3])}
}
const mossy=(o:{moss?:number,dark?:number}={})=>(p:P3,n:P3):P3=>{const [x,y,z]=p,a=rough(x*1.5,y*1.1,z*1.5),s=noise(x*4+n[0],y*.4,z*4+n[2]),k=.76+.44*a;return blend(blend([k,k,k],[.36,.36,.35],(o.dark??.6)*step(.52,.74,s*.8+a*.2)*(1-max(0,n[1])*.6)),[.50,.66,.26],(o.moss??.7)*step(.50,.76,a*.4+.32*max(0,n[1])+.40*Math.exp(-max(0,y-.1)*1.8)+.10*noise(x*6,y*6,z*6)))}
const px=-3.65,pz=-.30,py=.82,W=1.22
const roof=(k:Craft)=>{
 // Four slopes that hang like cloth; the corners are lifted so that the rain leaves far from the feet.
 const y0=py+2.58,H=2.05,E=2.08,at=(s:number,u:number,v:number):P3=>{const c=abs(u)**4*(1-v)**2.4,w=(E*(1-v)+.10*v)*(1+.11*c),y=y0+H*(.30*v+.70*v**2.0)+.72*c-.05*sin(v*PI),a=w*u,q=[[a,w],[w,-a],[-a,-w],[-w,a]][s];return [px+q[0],y,pz+q[1]]}
 aged(k,()=>{for(let s=0;s<4;s++){
  k.skin(tile,k.low?4:14,k.low?3:8,(u,v)=>at(s,u*2-1,v),{t:.05,back:M('wood',0x5a2a1e,{wear:.3}),scale:[3.4,2.6]})
  // Rows of half pipes. Three have slipped down and lie on the next row.
  if(!k.low)for(let i=0;i<13;i++){const x=(i-6)/6.35;limb(k,tile,[0,.12,.28,.46,.66,.86].filter(t=>1-t>abs(x)*.0+.02).map(t=>{const e=x/(1-t*.0);const p=at(s,abs(e)>1?Math.sign(e):e,s===0&&i===8?max(0,t-.05):t);return [p[0],p[1]+.045,p[2]] as P3}),.052,.026,4);const p=at(s,x,0);k.in(p[0],p[1]+.03,p[2],()=>k.turn(tile,[[0,-.012],[.058,-.012],[.058,.012],[0,.014]],0,0,0,{n:6,rx:PI/2}),{ry:s*PI/2})}
  const hip=[0,.08,.18,.32,.5,.72,.95].map(v=>{const p=at(s,1,v);return [p[0],p[1]+.09,p[2]] as P3}),tip=hip[0],d:P3=[tip[0]-px,0,tip[2]-pz];limb(k,tile,[[tip[0]+d[0]*.10,tip[1]+.30,tip[2]+d[2]*.10],[tip[0]+d[0]*.05,tip[1]+.09,tip[2]+d[2]*.05],...hip],.045,.10,k.low?4:7)
 }
 k.turn(tile,[[.24,y0+H-.12],[.26,y0+H+.02],[.14,y0+H+.10],[.10,y0+H+.18],[.20,y0+H+.32],[.215,y0+H+.42],[.13,y0+H+.55],[.07,y0+H+.60],[.105,y0+H+.70],[.03,y0+H+.86],[0,y0+H+.98]],px,0,pz,{n:k.low?7:16})},mossy({moss:.75,dark:.5}))
}
const worn=(p:P3,n:P3):P3=>{const [x,y,z]=p,h=y-py,a=noise(x*7,y*2.2,z*7),k=.80+.30*rough(x*2,y,z*2),t=step(.42,.62,a*.6+.45*Math.exp(-(((h-.85)/.32)**2))+.25*Math.exp(-max(0,h)*7));void n;return blend([k,k,k],[1.45,3.1,3.6],t*.75)}
const spike=(k:Craft)=>{
 // The stone: a blade that stands on its thin end, as the taste of the Song wanted it.
 const cx=2.55,cz=-1.55,holes=[[.10,1.15,.05,.30,.40],[-.30,1.95,0,.26,.46],[.42,2.35,.1,.30,.34],[-.05,3.05,0,.36,.46],[.52,3.55,.0,.24,.34],[-.50,3.85,0,.22,.30],[.10,4.35,0,.24,.26]] as const
 const d=(X:number,y:number,Z:number)=>{const x=X-cx-.26*sin(y*1.25+.5)-.05*y,z=Z-cz-.14*sin(y*1.7),w=.62+.18*y+.20*sin(y*1.9+1)-.62*step(3.9,5.4,y),q=.42+.05*sin(y*2.6);let s=(hypot(x/w,z/q)-1)*.42;s+=.20*(noise(X*2.3,y*1.7,Z*2.3+3)-.5)+.09*(noise(X*5.2,y*4.1,Z*5.2)-.5);s=max(s,y-5.15-.35*noise(X*2,3,Z*2));for(const [a,b,,r,h] of holes)s=max(s,(1-hypot((x-a)/r,(y-b)/h))*.30+.07*(noise(X*4+9,y*4,Z*4)-.5));return s}
 aged(k,()=>netted(k,lake,[cx-1.7,-.1,cz-.95],[cx+1.9,5.7,cz+.95],k.low?.38:.15,d,p=>[(Math.atan2(p[0]-cx,p[2]-cz)*.62+p[0]*.3)/1.5,p[1]/1.5]),(p,n)=>{const c=d(p[0]+n[0]*.30,p[1]+n[1]*.30,p[2]+n[2]*.30),hollow=step(.28,.0,c),m=mossy({moss:.45,dark:.55})(p,n);return blend(m,[.34,.35,.34],.75*hollow)})
}
const water=(a:number)=>1+.13*sin(a*2+.6)+.08*sin(a*3+2)+.04*sin(a*5)
const garden=(g:G)=>{
 const {k,l,r}=g;fine(g,.85);const ox=.55,oz=.12,A=5.35,B=2.35
 pond(k,ox,.13,oz,a=>A*water(a)*.985,B/A,0x1c2b27,k.low?18:54)
 // Yellow stone laid in courses along the water, larger where the bank turns.
 aged(k,()=>{const n=k.low?15:42;for(let i=0;i<n;i++){const a=2*PI*(i+.35*(dice(i,1)-.5))/n,q=water(a),s=.24+.30*dice(i,2)**1.5,x=ox+A*q*cos(a),z=oz+B*q*sin(a);if(hypot(x-px,z-pz)<1.5)continue;rock(k,bank,{p:[x,-.12,z],r:[s*1.45*(k.low?1.5:1),s*1.05+.10,s*.95],seed:i*1.7+3,ry:-a+PI/2+.6*(dice(i,3)-.5),square:.42,peel:.05},k.low?14:11,k.low?8:6,1.2);if(!k.low&&i%4===0)rock(k,bank,{p:[x+.25*cos(a+1),.10,z+.2*sin(a+1)],r:[s*.8,s*.7,s*.6],seed:i*2.3+31,ry:i,square:.42},9,5,1.2)}
  // The rock under the pavilion goes down into the water.
  for(const [x,z,a,h,b,i] of [[-.95,.95,.85,.92,.62,1],[.05,1.25,.72,.80,.50,2],[1.10,.85,.80,.95,.62,3],[1.25,-.35,.62,.98,.75,4],[-1.45,-.25,.72,.95,.85,5],[-.6,-1.2,.95,.85,.62,6],[.75,-1.15,.75,.92,.60,7]] as const)rock(k,bank,{p:[px+x,-.18,pz+z],r:[a,h*1.02,b],seed:i*5.1,ry:i*.9,square:.40,peel:.06,flute:.06},k.low?23:20,k.low?13:11,1.5)},mossy({moss:.75}))
 spike(k)
 // ---- the pavilion ----
 aged(k,()=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)k.box(slab,px+(i-1.5)*.72,py-.06,pz+(j-1.5)*.72,.71,.14,.71,{b:.012,ry:.01*sin(i*3+j),rx:.008*sin(j*5+i)})},mossy({moss:.35,dark:.3}))
 aged(k,()=>{
  for(const x of [-1,1])for(const z of [-1,1]){k.turn(slab,[[.20,py],[.21,py+.06],[.15,py+.14]],px+x*W,0,pz+z*W,{n:k.low?6:12})}
 },mossy({moss:.4}))
 aged(k,()=>{
  for(const x of [-1,1])for(const z of [-1,1])k.rod(red,[px+x*W,py+.12,pz+z*W],[px+x*W*.985,py+2.72,pz+z*W*.985],.098,.088,k.low?6:12)
  for(let s=0;s<4;s++)k.in(px,py,pz,()=>{
   k.box(red,0,2.60,W,2*W+.42,.16,.10,{b:.012});k.box(red,0,2.36,W,2*W,.07,.07);if(k.low)return
   // Lattice under the beam, all square, as a carpenter thinks of ice.
   for(let i=0;i<9;i++){const x=(i-4)*.252;if(s===1&&i===6)continue;k.box(red,x,2.46,W,.022,.17,.022);if(i<8&&(i+s)%2)k.box(red,x+.126,2.46,W,.25,.020,.022)}
   for(const e of [-1,1]){k.bar(red,[[e*(W-.09),1.98],[e*(W-.13),2.18],[e*(W-.25),2.30],[e*(W-.42),2.33]],W,.032,.030);k.beam(red,[e*(W-.09),2.12],[e*(W-.28),2.33],W,.022,.022)}
   for(let i=0;i<9;i++)k.in((i-4)*.40,2.72,W+.42,()=>k.box(red,0,.02,0,.05,.06,1.05,{b:.004}),{rx:.12})
  },{ry:s*PI/2})
  // A bench runs round three sides, with a back that leans out over the water.
  for(const s of [0,1,3])k.in(px,py,pz,()=>{k.box(red,0,.44,W-.06,2*W-.18,.055,.36,{b:.008});k.box(red,0,.24,W-.05,2*W-.18,.05,.05);for(const x of [-.75,0,.75])k.box(red,x,.21,W-.08,.06,.42,.22,{b:.006});if(s===3&&k.low)return
   k.in(0,.46,W+.10,()=>{k.box(red,0,.44,0,2*W-.1,.05,.055,{b:.010});for(let i=0,n=k.low?5:13;i<n;i++){if(s===0&&i===9)continue;k.bar(i===4&&s===0?bare:red,[[(i-(n-1)/2)*(2*W-.3)/(n-1),0],[(i-(n-1)/2)*(2*W-.3)/(n-1)+.0,.44]],0,.026,.030)}},{rx:.26})},{ry:s*PI/2})
 },worn)
 roof(k)
 // Under the eaves somebody has lit one lamp. The other wants oil.
 for(const [x,z,s,q] of [[1.72,1.72,1.25,1.2],[-1.72,1.72,1.15,.45]] as const){k.rod(iron(0x24201e),[px+x,py+3.0,pz+z],[px+x,py+2.42,pz+z],.006,.006,4);silk(k,px+x,py+2.12,pz+z,s,q)}
 k.turn(M('paint',0x7a2418,{wear:.7}),[[.30,.60],[.32,.64],[.30,.66],[0,.665]],px+.05,py,pz-.15,{n:16});k.turn(M('paint',0x7a2418,{wear:.7}),[[.05,0],[.045,.60]],px+.05,py,pz-.15,{n:8});if(!k.low){k.turn(M('glaze',0xdfe6e2,{rough:.12,wear:0}),[[.055,0],[.085,.05],[.075,.11],[.03,.125],[0,.13]],px+.06,py+.665,pz-.16,{n:12});for(let i=0;i<3;i++)k.turn(M('glaze',0xdfe6e2,{rough:.12,wear:0}),[[.018,0],[.034,.035]],px-.12+.10*i,py+.665,pz-.02+.04*sin(i*3),{n:9})}
 // ---- the bridge ----
 const way:P2[]=[[-2.55,.95],[-1.05,1.72],[.55,.78],[2.05,1.42],[3.55,2.12]],yb=.50;aged(k,()=>{for(let i=1;i<way.length;i++){const [a,b]=way[i-1],[c,d]=way[i],L=hypot(c-a,d-b),ry=Math.atan2(-(d-b),c-a);k.in((a+c)/2,yb+.012*(i%2)-(i===4?.12:0),(b+d)/2,()=>{for(const e of [-1,1])stone(k,slab,0,0,e*.27,L+.40,.13,.52,{b:.02,j:.02,seg:k.low?undefined:.4,rx:e===1&&i===2?.025:0});for(const e of [-1,1])for(const u of [-.36,.36])stone(k,slab,u*L,.16,e*.46,.12,.24,.12,{b:.02,j:.01});for(const e of [-1,1])if(!(i===3&&e>0))stone(k,slab,0,.30,e*.46,L*.94,.09,.14,{b:.02,j:.015,seg:k.low?undefined:.35})},{ry,rz:i===4?-.045:0});stone(k,slab,a,.18,b,.26,.62,.60,{ry:ry*.5,b:.03,j:.03})}
  if(!k.low)stone(k,slab,2.62,.10,2.35,1.25,.10,.14,{ry:-.5,rz:.02,b:.02,j:.015})},mossy({moss:.55}))
 // ---- the pine ----
 const bark=M('bark',0x6a5646,{wear:0}),stem=curve([[5.55,-.05,.55],[5.45,.85,.35],[4.95,1.75,.65],[4.15,2.35,.75],[3.55,2.95,.40],[2.85,3.05,.75],[2.10,2.75,1.15],[1.55,2.50,1.35]] as P3[],4);limb(k,bark,k.low?stem.filter((_,i)=>i%3===0):stem,.20,.045,k.low?5:10,{roots:.7,dark:.2})
 for(const [i,[j,x,y,z,q]] of ([[7,5.55,2.35,1.25,.62],[9,4.75,2.75,-.10,.58],[13,4.15,3.15,1.35,.66],[17,3.20,3.75,-.05,.60],[20,2.75,3.55,1.35,.52],[24,2.00,3.10,.55,.50],[27,1.10,2.42,1.65,.62],[12,4.70,3.45,.70,.55],[16,3.75,4.10,.55,.46]] as const).entries()){const a=stem[min(j,stem.length-1)];limb(k,bark,[a,[(a[0]*1.2+x*.8)/2,(a[1]+y)/2+.10*sin(i*2),(a[2]*1.2+z*.8)/2],[x,y-.05,z]],.055,.02,k.low?3:6,{dark:.4});if(!k.low||i%2===0||i===3)pad({k,l,r},x,y,z,q*(k.low?1.25:1),q*.34,q*(.72+.2*dice(i,1))*(k.low?1.25:1));if(!k.low)pad({k,l,r},x+.35*cos(i*2.1),y-.10+.16*dice(i,2),z+.32*sin(i*2.1),q*.55,q*.24,q*.45)}
 // It leans on a crutch that is wound with straw where it touches.
 for(const [a,b] of [[2.28,1.05],[2.62,.45]] as const)k.rod(M('plaster',0x9a8c56,{rough:.5,wear:.2}),[a,.0,b+.25],[2.52,2.96,.86],.040,.034,k.low?4:7);k.rod(M('reed',0xb79a62,{rough:1,wear:0}),[2.64,3.01,.83],[2.36,2.88,.98],.105,.10,k.low?5:9)
 // ---- on the water ----
 const stalk=M('plaster',0x6f8248,{rough:.6,wear:0}),lots=[[-.95,.55,15],[2.95,.55,11],[-.15,-1.35,12]] as const;for(const [q,[x,z,n]] of lots.entries())for(let i=0,m=k.low?ceil_(n*.5):n+8;i<m;i++){const a=i*2.4+q,d=.82*sqrt((i+.4)/m),u=x+d*1.25*cos(a),w=z+d*.80*sin(a),up=i%3?.35+.55*dice(i,q+7):0,s=(.40+.26*dice(i,q+8))*(k.low?1.25:1),old=dice(i,q+9)<.18;if(up&&!k.low)k.rod(stalk,[u-.05*cos(a),.05,w],[u,.13+up,w],.008,.006,4)
  // Late in the summer the oldest leaves have turned over and gone brown at the rim.
  l.card('pad',u,.145+up+.002*i,w,s,s,{pitch:-PI/2+(up?.35*(dice(i,q+10)-.5)+(old?.9:0):0),yaw:a,sway:up?.35:.02,ao:.75+.25*dice(i,1),tint:old?C(0xd2a860):C([0xc4d8a4,0xa8c490,0xd4dca0][i%3]),n:[.2*cos(a),1,.2*sin(a)]})
  if(i%5===2){const y=.35+up+.32*dice(i,q);k.rod(stalk,[u+.1,.05,w+.06],[u+.12,y,w+.05],.007,.006,4);if(i%2)l.tuft('lotus',u+.12,y-.03,w+.05,.30,.26,k.low?2:3,{bloom:true,tint:C([0xe9a6b8,0xf4e2df][(i+q)%2]),sway:.3});else k.turn(M('plaster',0x7d8a4c,{rough:.8,wear:0}),[[.010,y],[.052,y+.065],[.050,y+.075],[0,y+.072]],u+.12,0,w+.05,{n:k.low?5:9})}}
 if(!k.low)for(let i=0;i<7;i++){const a=i*2.2,x=1.15+.75*cos(a)*dice(i,1),z=.25+.45*sin(a);k.ball(M('glaze',[0xd2571f,0xe8d8c4,0xc7421c][i%3],{rough:.10,wear:0}),x,.128,z,[.15,.014,.040],8)}
 // ---- what grows on the bank ----
 tuftsAlong(g,'strap',k.low?7:22,t=>{const a=t*2*PI;return [ox+A*1.04*water(a)*cos(a),oz+B*1.05*water(a)*sin(a)]},.52,.40,{tint:C(0xb4cc94),gap:.42});tuftsAlong(g,'fern',k.low?5:20,t=>{const a=t*2*PI+.3;return [ox+A*1.02*water(a)*cos(a),oz+B*1.03*water(a)*sin(a)]},.42,.32,{tint:C(0xa8c888),gap:.45});tuftsAlong(g,'reed',k.low?3:9,t=>[4.35+.9*t,-1.15-.2*sin(t*9)],.55,1.15,{gap:.2});tuftsAlong(g,'grass',k.low?6:26,t=>{const a=t*2*PI+1;return [ox+A*1.09*water(a)*cos(a),oz+B*1.12*water(a)*sin(a)]},.28,.22,{tint:C(0xc2cf96),gap:.4})
 for(let i=0;i<(k.low?4:9);i++)cane(g,.35+.9*dice(i,61)+.12*i,-1.95-.25*dice(i,62),3.2+1.9*dice(i,63),.022+.008*dice(i,64),{yaw:-.2+1.2*(dice(i,65)-.5),bow:.10+.16*dice(i,66),c:[0x7f9048,0x9a9450,0x6d8040][i%3],leaves:15,seed:i})
 fallen(g,'pineT',18,()=>[1.5+4*r(),.14,-.6+2*r()],.16,[C(0xb58a50)])
}
const ceil_=Math.ceil
// ---- the round door ----
const dx=-1.05,dr=1.22,dy=1.34,wx=2.75,wy=1.72,X0=-4.85,X1=4.95,ridge=(x:number)=>2.95+.34*sin(x*.62+.35)-.05*sin(x*1.9),th=.17
const inRound=(x:number)=>sqrt(max(0,dr*dr-(x-dx)**2)),win=(x:number)=>.62*sqrt(max(0,1-((x-wx)/.62)**2))
// Under every gap between two tiles the rain has drawn a line, and at the foot it has come up again.
const rained=(p:P3,n:P3):P3=>{const [x,y,z]=p,t=ridge(x)-y,c=Math.floor(x/.215),a=rough(x*1.4,y*1.4,z*2),long=.35+1.5*dice(c,3)**2,line_=Math.exp(-((((((x/.215)%1)+1)%1-.5)/.23)**2))*step(long,long*.25,t),foot=Math.exp(-max(0,y)*2.6),k=.90+.14*a;void n
 let q:P3=[k,k,k];q=blend(q,[.42,.43,.41],.72*line_*(.55+.6*dice(c,5))+.30*step(.28,.02,t));q=blend(q,[.60,.60,.56],.75*step(.56,.76,a*.6+.40*foot));return blend(q,[.46,.56,.32],.8*step(.62,.9,.5*foot+.5*noise(x*3,y*3,z*5)))}
const door=(g:G)=>{
 const {k,l,r}=g;fine(g,.85)
 const off=(x:number,y:number)=>noise(x*.9+7,y*1.1,3)*.62+noise(x*3.4,y*3.4,8)*.38+.30*Math.exp(-max(0,y)*2.4)-.05>.66,z=(s:number)=>(x:number,y:number)=>th+.012*(noise(x*1.2,y*1.2,s)-.5)-(off(x+s*9,y)?.018:0),mat=(s:number)=>(x:number,y:number):Mat=>off(x+s*9,y)?brickg:lime
 aged(k,()=>{for(const s of [1,-1] as const){const F=(x0:number,x1:number,low:(x:number)=>number,high:(x:number)=>number)=>facade(k,s,{x0,x1,low,high,z:z(s),m:mat(s),cell:.15,rise:.17})
   F(X0,dx-dr,()=>-.05,ridge);F(dx-dr,dx+dr,x=>dy+inRound(x),ridge);F(dx-dr,dx+dr,()=>-.05,x=>max(.0,dy-inRound(x)));F(dx+dr,wx-.62,()=>-.05,ridge);F(wx-.62,wx+.62,x=>wy+win(x),ridge);F(wx-.62,wx+.62,()=>-.05,x=>wy-win(x));F(wx+.62,X1,()=>-.05,ridge)}
  for(const [x,s] of [[X0,-1],[X1,1]] as const){const e:P2[]=Array.from({length:k.low?3:12},(_,i)=>[x,ridge(x)*i/(k.low?2:11)]);soffit(k,lime,s>0?e:e.reverse(),()=>th,()=>-th,1)}
 },rained)
 // The rim of the door is ground brick, dark and smooth where hands have gone round it.
 aged(k,()=>{const n=k.low?16:36;for(let i=0;i<n;i++){const a=2*PI*(i+.5)/n,y=dy+dr*sin(a);if(y<.10)continue;k.box(M('granite',i%5?0x6f7170:0x7d7e7a,{wear:.5,rough:.6}),dx+(dr+.02)*cos(a),dy+(dr+.02)*sin(a),0,.15,2*PI*dr/n*(k.low?1.05:.975),2*th+.09,{rz:a,b:.008})}for(let i=0,m=k.low?12:20;i<m;i++){const a=2*PI*(i+.5)/m;k.box(M('granite',0x747673,{wear:.4}),wx+.64*cos(a),wy+.64*sin(a),0,.075,2*PI*.64/m,2*th+.05,{rz:a,b:.004})}
  stone(k,slab,dx,.075,.05,1.55,.15,1.05,{b:.03,j:.02,seg:k.low?undefined:.2});stone(k,slab,dx+.1,.05,.95,1.25,.10,.55,{b:.03,j:.02,ry:.04})},p=>{const a=.78+.4*rough(p[0]*2,p[1]*2,p[2]*2);return [a,a,a]})
 // Tracery like cracked ice. Two sticks are missing.
 k.in(wx,wy,0,()=>{const m=M('clay',0x55585a,{rough:.8,wear:.3}),R=.60,p:[P2,P2][]=[[[-.58,.12],[.10,.34]],[[.10,.34],[.40,.44]],[[.10,.34],[-.05,.60]],[[-.20,.245],[-.36,.47]],[[-.44,.165],[-.22,-.20]],[[-.22,-.20],[.20,-.06]],[[.20,-.06],[.10,.34]],[[.20,-.06],[.58,.10]],[[-.22,-.20],[-.10,-.59]],[[-.22,-.20],[-.55,-.24]],[[.20,-.06],[.34,-.48]],[[.27,-.27],[-.14,-.42]]];for(const [i,[a,b]] of p.entries()){if(i===7||k.low&&i%3===2)continue;k.beam(m,a,b,0,.040,.07,.004)}void R})
 // Coping: grey tiles laid across, bedded in lime, a ridge that somebody mended with the wrong ones.
 aged(k,()=>{const s_=k.low?.44:.215;for(let x=X0-.05;x<X1+.05;x+=s_){const y=ridge(x)+.16,i=Math.round(x/s_);for(const e of [1,-1]){if(i===13&&e>0)continue;const d=dice(i,e+3);k.in(x,y,0,()=>k.skin(tile,k.low?2:4,1,(u,v)=>{const a=(u-.5)*PI*.92;return [s_*.50*sin(a),.055*cos(a)-.205*v-.02,e*(.03+.30*v+.03*(d-.5))]},{t:.012,scale:[.3,.3]}),{rz:Math.atan((ridge(x+.1)-ridge(x-.1))/.2)});if(!k.low&&i!==7)k.box(tile,x+s_/2,y-.27,e*.325,.13,.10,.016,{b:.004,rx:-e*.12})}}
  const p=Array.from({length:k.low?14:46},(_,i)=>{const x=X0-.1+(X1-X0+.2)*i/(k.low?13:45);return [x,ridge(x)+.215,0] as P3});limb(k,tile,p,.062,.062,k.low?4:7);if(!k.low)for(let i=0;i<9;i++)k.box(M('brick',0xa8563c,{wear:.4}),1.15+i*.11,ridge(1.15+i*.11)+.255,0,.095,.07,.17,{rz:.05*sin(i*4),b:.006})
  for(const [x,e] of [[X0-.1,-1],[X1+.1,1]] as const)limb(k,tile,[[x,ridge(x)+.20,0],[x+e*.14,ridge(x)+.26,0],[x+e*.24,ridge(x)+.44,0]],.07,.028,k.low?4:7)},mossy({moss:.6,dark:.5}))
 // ---- the bamboo ----
 const n=k.low?12:34;for(let i=0;i<n;i++){const u=dice(i,71),x=-4.1+8.1*((i*.618+.13)%1),q=-.70-.95*u-(abs(x)>3.2?-.25:0),h=6.0+3.4*dice(i,72)-.35*abs(x-1)*.6;cane(g,x,q,h,.030+.022*dice(i,73),{yaw:(dice(i,74)<.62?0:PI)+1.5*(dice(i,75)-.5),bow:.04+.11*dice(i,76)**1.5,c:[0x6f8a3c,0x8d9a48,0x5f7d38,0xa89f58,0x7d9244][i%5],leaves:k.low?10:24,seed:i*3+1,dead:i%17===11})}
 for(let i=0;i<(k.low?2:7);i++)k.turn(M('reed',0x8a6f48,{rough:.9,wear:0}),[[.055,0],[.050,.25+.1*i%.3],[.0,.55+.12*(i%4)]],-3.6+7.2*dice(i,77),0,-.6-.9*dice(i,78),{n:7})
 // ---- what leans against it ----
 moved_(g,3.72,0,.42,()=>bicycle(0x2a4a3a,0x8a6a42)(g),{ry:.06,rx:-.13});if(!k.low)moved_(g,1.12,0,.52,()=>bicycle(0x8a2a20,undefined)(g),{ry:PI-.10,rx:.15})
 k.in(-3.35,1.05,.30,()=>{const m=M('canvas',0xb23a24,{rough:.7,wear:.3}),w=M('plaster',0xb89a62,{rough:.6,wear:.2});k.rod(w,[0,-.95,0],[0,.10,0],.014,.012,6);k.turn(m,[[.02,.08],[.055,-.10],[.075,-.50],[.03,-.72]],0,0,0,{n:k.low?6:14})},{rx:-.20,rz:.12})
 k.turn(M('plaster',0xb8332a,{rough:.4,wear:.7}),[[.13,0],[.18,.24],[.19,.25],[.19,.265],[.17,.26],[.13,.02],[0,.02]],-2.72,0,.62,{n:k.low?7:16});k.rod(M('oak',0xb08a5a,{wear:.6}),[-4.25,.05,.55],[-4.05,1.62,.24],.013,.012,5);k.turn(M('reed',0xc2a35e,{rough:1,wear:0}),[[.02,.34],[.05,.30],[.13,.0],[.0,.0]],-4.27,.0,.57,{n:7})
 silk(k,dx+dr+.46,2.18,th+.30,1.05,1.1);k.bar(iron(0x2a2523),[[dx+dr+.46,2.44],[dx+dr+.46,2.60]],th+.30,.012,0);k.rod(iron(0x2a2523),[dx+dr+.46,2.60,th],[dx+dr+.46,2.60,th+.34],.012,.010,5)
 // Moss, fern, and the leaves that never stop coming down.
 tuftsAlong(g,'fern',k.low?6:24,t=>[X0+.2+(X1-X0-.4)*t,(sin(t*61)>0?.26:-.28)],.42,.32,{tint:C(0xa8c888),gap:.40});tuftsAlong(g,'grass',k.low?8:34,t=>[X0+(X1-X0)*t,.27+.10*sin(t*50)],.26,.22,{tint:C(0xc2cf96),gap:.45});tuftsAlong(g,'strap',k.low?4:13,t=>[-4.6+9*t,-1.0-.8*((t*7)%1)],.6,.5,{tint:C(0xa8c090),gap:.3});for(const [i,[x,z,s]] of ([[-4.25,.70,.55],[4.45,.75,.50],[-.1,-.85,.6]] as const).entries())clump(g,x,0,z,s,7,i+81,{tint:C(0xd8e4b8)})
 const was=l.casts;l.casts=false;for(let i=0,m=l.low?16:90;i<m;i++)l.face('oliveT',-4.6+9.2*r(),.014,(r()<.5?.3+1.7*r():-1.9*r()),[.3*(r()-.5),1,.3*(r()-.5)],.10+.08*r(),6.3*r(),{sway:0,tint:new T.Color(1.5,1.25,.55).multiplyScalar(.6+.6*r()),n:[0,1,0]});l.casts=was
}
const moved_=({k,l}:G,x:number,y:number,z:number,fn:()=>void,o:{rx?:number,ry?:number,rz?:number}={})=>{const a=l.pos.length;k.in(x,y,z,fn,o);const q=new T.Quaternion().setFromEuler(new T.Euler(o.rx??0,o.ry??0,o.rz??0,'YXZ')),v=new T.Vector3();for(let i=a;i<l.pos.length;i+=3){v.set(l.pos[i],l.pos[i+1],l.pos[i+2]).applyQuaternion(q);l.pos[i]=v.x+x;l.pos[i+1]=v.y+y;l.pos[i+2]=v.z+z}}
export const shanghai:readonly Isle[]=[
 {name:'The garden on the water',feet:[[-3.7,0,3.3,6.6],[0,0,3.4,5.4],[3.7,0,3.3,5.4]],build:manned(garden,[px+.25,pz+W-.12,PI+.2,24,py+.02])},
 {name:'The round door',out:true,feet:[[-3.0,0,2.3,5],[0,0,2.5,6],[3.0,0,2.3,5]],build:manned(door,[-1.9,1.35,.5,2],[.35,1.55,-.6,21])}
]
