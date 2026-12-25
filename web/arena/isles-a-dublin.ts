// Dublin. A humpbacked bridge of grey granite over a run of brown water: the hunt went over it for
// two hundred years, one coping stone lies in the iris, and a heron stands where the trout are.
// And the last of the banks this show was once ridden over, with a thorn on it nobody dares to cut.
import {iron,lamp,M,type Craft,type P2,type P3} from './fences-craft'
import {prism} from './fences-parts'
import {grow,limb} from './planters-trees'
import type {G} from './planters'
import {aged,blend,C,clip,facade,fallen,fine,noise,rough,soffit,step,stone,strap,tuftsAlong,weathered} from './isles-a-kit'
import type {Isle} from './isle'
import {manned} from './ring-life'
const {PI,sin,cos,abs,max,min,hypot,sqrt,atan2,round}=Math
const granite=[0x8f8f89,0x7c7d79,0x9b978b,0x86847a,0x74777a].map(c=>M('granite',c,{rough:.86,wear:.35})),mortar=M('pebble',0x5e5a4b,{rough:1,wear:0}),water=M('glaze',0x1d1a10,{rough:.03,wear:0}),post=iron(0x18211d,{rough:.42,wear:.45})
const mid=-.3,half=1.9,foot=.32,rise=1.58,ring=.38,ends=[-6.15,5.75]
const road=(x:number)=>.05+2.42*(abs(x-mid)>6?0:(1+cos(PI*(x-mid)/6))/2),top=(x:number)=>road(x)+.78+.02*sin(x*3.1)
// How far the ring of the arch reaches from the middle at a height.
const reach=(y:number)=>{const a=half+ring,b=rise+ring,q=(y-foot)/b;return q<0?a:q<1?a*sqrt(1-q*q):0}
// A bird that has not moved since the first class.
const heron=(k:Craft,x:number,y:number,z:number,ry:number)=>k.in(x,y,z,()=>{
 const grey=M('stone',0x7f8b96,{rough:.9,wear:0}),pale=M('stone',0xdcdcd6,{rough:.9,wear:0}),ink=M('stone',0x22262b,{rough:.7,wear:0}),bill=M('stone',0xb58a3a,{rough:.6,wear:0}),n=k.low?5:11
 for(const s of [-1,1])limb(k,M('stone',0x8a7a50,{rough:.8,wear:0}),[[.0,.62,s*.035],[-.03,.34,s*.04],[.01,.0,s*.045]],.011,.008,4)
 k.in(-.04,.74,0,()=>{k.ball(grey,0,0,0,[.25,.115,.105],n);k.ball(ink,-.20,-.02,0,[.13,.035,.07],n);k.ball(grey,-.27,-.03,0,[.12,.03,.05],n)},{rz:.52})
 limb(k,pale,[[.10,.84,0],[.20,.93,0],[.17,1.03,0],[.10,1.12,0],[.12,1.22,0],[.19,1.275,0]],.062,.028,k.low?4:8);k.ball(pale,.215,1.285,0,[.062,.034,.030],n);k.rod(bill,[.265,1.283,0],[.41,1.262,0],.014,.003,5)
 if(!k.low){strap(k,ink,[[.23,1.300,.020],[.15,1.302,.024],[.04,1.265,.0]],.008,4);strap(k,ink,[[.23,1.300,-.020],[.15,1.302,-.024],[.05,1.255,.0]],.008,4);for(let i=0;i<3;i++)k.rod(pale,[.15,.86,.02*(i-1)],[.13,.66-.03*i,.025*(i-1)],.010,.002,4)}
},{ry})
const bridge=(g:G)=>{
 const {k,l,r}=g;fine(g);const wet=(p:P3,n:P3):P3=>{const t=weathered({moss:.62,soot:.42,ochre:.14,foot:1.1,top:1.2})(p,n),d=1-.45*step(.55,.10,p[1])*step(2.9,1.9,abs(p[0]-mid)),lichen=step(.62,.74,noise(p[0]*5.1,p[1]*5.1,p[2]*5.1))*clip(n[1]+.35);return blend([t[0]*d,t[1]*d,t[2]*d],[1.28,1.25,1.05],.55*lichen)}
 aged(k,()=>{
  // Both faces: stones as the field gave them, laid in courses that lose each other.
  for(const s of [1,-1] as const){
   for(const [x0,x1,low] of [[ends[0],mid-half-.2,()=>-.05],[mid-half-.2,mid+half+.2,(x:number)=>max(-.05,foot+(rise+.2)*sqrt(max(0,1-((x-mid)/(half+.2))**2)))],[mid+half+.2,ends[1],()=>-.05]] as [number,number,(x:number)=>number][])facade(k,s,{x0,x1,low,high:top,z:()=>k.low?1.34:1.29,m:()=>k.low?granite[0]:mortar,cell:k.low?.32:.55})
   if(!k.low)for(let y=-.03,j=0;y<3.2;j++){const h=.24+.10*noise(j*3.7,s,1),R=reach(y+h*.5);let x=ends[0]+.02;while(x<ends[1]-.12){let w=.34+.52*noise(x*5.3,j*2.1,s*4);const inside=abs(x-mid)<R;if(inside){x=mid+R+.01;continue}if(x<mid-R&&x+w>mid-R-.12)w=mid-R-x;if(x+w>ends[1]-.15)w=ends[1]-x;const q=min(h,min(top(x+.03),top(x+w-.03))-y);if(w>.07&&q>.07)stone(k,granite[Math.floor(noise(x*7.7,j*3.3,s)*4.99)],x+w/2,y+q/2,s*(1.285+.022*noise(x*3,j,9)),w-.022,q-.020,.15,{b:.030,j:.022,rz:.03*(noise(x*2,j,5)-.5)});x+=w}y+=h}
   facade(k,-s as 1|-1,{x0:ends[0],x1:ends[1],low:road,high:top,z:()=>-1.0,m:()=>granite[1],cell:.45})
   // The ring: cut stones, each knows its place. The key was let in last and stands out a hand.
   const n=k.low?9:19;for(let i=0;i<n;i++){const a=PI*(i+.5)/n,key=i===(n-1)/2,dx=cos(a)*half,dy=sin(a)*rise,nx=cos(a)/half,ny=sin(a)/rise,m=hypot(nx,ny),len=PI/n*hypot(sin(a)*half,cos(a)*rise),q=ring*(key?1.34:i%2?1.06:.96);stone(k,granite[(i*3+(s>0?0:2))%4],mid+dx+nx/m*q/2,foot+dy+ny/m*q/2,s*(1.27+(key?.05:0)),len-.012,q,.30,{rz:atan2(ny,nx)-PI/2,b:.02,j:.012,seg:k.low?undefined:.16,seed:i*3+s})}
   for(const e of [-1,1])for(let i=0;i<2;i++)stone(k,granite[i*2],mid+e*(half+.20),-.05+.09+i*.18,s*1.27,.44,.17,.30,{b:.02,j:.012})
   // Flags at the height of the road, along the whole hump.
   for(let x=ends[0]+.9,i=0;x<ends[1]-.9;i++){const w=k.low?1.5:.40+.24*noise(i*1.7,s,3),u=x+w/2,a=atan2(road(u+.1)-road(u-.1),.2);stone(k,granite[(i*2)%3],u,road(u)-.01,s*1.325,w/cos(a)-.010,.12,.26,{rz:a,b:.025,j:.012});x+=w}
   // Slabs on their edge along the top. Two are gone.
   for(let x=ends[0]+.05,i=0;x<ends[1]-.05;i++){const w=k.low?.62:.14+.12*noise(i*1.9,s,7),u=x+w/2,h=.22+.10*noise(i*2.3,s,2);x+=w;if(s>0&&u>2.05&&u<2.52)continue;if(s>0&&abs(u-mid)<.24)continue;stone(k,granite[Math.floor(noise(i*5.1,s,4)*4.99)],u,top(u)+h/2-.03,s*1.165,w-.014,h,.45+.05*noise(i,s,8),{rz:atan2(top(u+.1)-top(u-.1),.2)+.10*(noise(i*3,s,1)-.5),b:.025,j:.018})}
   // A round post at every end keeps the wheels off. One has been hit.
   for(const [e,x] of ends.entries())k.in(x+(e?.18:-.18),0,s*1.16,()=>k.turn(granite[e?2:0],[[.33,-.05],[.33,.35],[.30,1.02],[.27,1.10],[.32,1.14],[.33,1.24],[.24,1.36],[.10,1.42],[0,1.43]],0,0,0,{n:k.low?7:18}),{rz:s>0&&e?-.075:.01})
  }
  // Under the arch it drips.
  const n=k.low?8:26,barrel=[[mid-half,-.05] as P2,...Array.from({length:n+1},(_,i)=>{const a=PI-PI*i/n;return [mid+half*cos(a),foot+rise*sin(a)] as P2}),[mid+half,-.05] as P2];soffit(k,granite[1],barrel,()=>1.28,()=>-1.28,k.low?1:9,.05)
  // The road, sunk in two ruts.
  k.skin(M('pebble',0x857c69,{rough:.95,wear:0}),k.low?14:64,k.low?2:9,(u,v)=>{const x=-6.7+13*u,z=1.02-2.04*v;return [x,road(x)+.01-.05*(Math.exp(-(((z-.55)/.18)**2))+Math.exp(-(((z+.55)/.18)**2)))*(abs(x-mid)<6?1:0)+.03*(noise(x*3,z*3,1)-.5),z]},{t:.001,back:false})
  // Boulders hold the pool. The two coping stones lie among them.
  const m=k.low?11:27;for(let i=0;i<m;i++){const a=2*PI*(i+.5)/m,x=mid+2.42*cos(a)*(1+.10*noise(i,1,1)),z=2.62*sin(a);if(abs(z)<1.45)continue;const q=.34+.32*noise(i*2.7,2,2);stone(k,granite[i%5],x,.08,z,q*1.25,.24+.16*noise(i*1.3,5,5),q*.85,{ry:-a+PI/2+.7*(noise(i,7,7)-.5),rz:.14*(noise(i,3,8)-.5),b:.07,j:.055,seg:k.low?undefined:.16})}
  stone(k,granite[2],2.12,.16,1.83,.20,.26,.46,{ry:.9,rz:1.2,b:.025,j:.02,seg:.2});stone(k,granite[0],2.55,.11,1.60,.22,.24,.47,{ry:-.4,rz:1.48,b:.025,j:.02,seg:.2})
  // The milestone, too worn to read, and warm on the south side.
  stone(k,granite[3],4.35,.23,1.86,.56,.50,.40,{ry:.10,b:.05,j:.03,seg:.14})
 },wet)
 // Brown as beer from the bog it comes from.
 k.skin(water,k.low?14:40,k.low?3:9,(u,v)=>{const a=u*2*PI,q=v,x=2.36*cos(a),z=2.56*sin(a);return [mid+x*q,.085+.006*sin(q*21+noise(x*q*2,z*q*2,1)*5),-z*q]},{t:.001,back:false})
 if(!k.low)for(let i=0;i<22;i++){const a=r()*6.3,q=.25+.9*r();k.ball(M('glaze',0xd8d2bc,{rough:.4,wear:0}),mid+.9+q*cos(a)*.6,.095,1.5+q*sin(a)*.35,[.012+.02*r(),.004,.012+.02*r()],5)}
 heron(k,mid+1.02,.05,2.06,.35)
 // The lamp on the crown. In winter it was the only one between two villages.
 {const b=top(mid)-.02;stone(k,granite[2],mid,b+.10,1.165,.46,.30,.52,{b:.03,j:.012,seg:.2});k.in(mid,b+.24,1.165,()=>{
  k.turn(post,[[.15,0],[.15,.05],[.09,.10],[.07,.30],[.09,.33],[.05,.38],[.042,1.18],[.075,1.21],[.075,1.24],[.04,1.27],[.036,1.36]],0,0,0,{n:k.low?6:14})
  if(!k.low){for(const s of [-1,1]){k.bar(post,Array.from({length:13},(_,i)=>{const t=i/12,a=-PI/2+s*0+PI*1.55*t,q=.13*(1-.55*t);return [s*(.17+q*cos(a)*1-.02),1.03+q*sin(a)] as P2}),0,.014,.016);k.rod(post,[s*.04,1.20,0],[s*.30,1.20,0],.012,.010,5);k.ball(post,s*.31,1.20,0,.022,6)}strap(k,post,[[0,.75,-.03],[0,.45,-.42],[0,-.12,-.40]],.014,5)}
  prism(k,post,[[.05,1.36],[.12,1.40],[.12,1.43]],6,0,0,0);prism(k,lamp(0xffd79a,1.25,{rough:.2}),[[.112,1.43],[.185,1.86]],6,0,0,0);prism(k,post,[[.225,1.86],[.22,1.90],[.13,2.03],[.07,2.06],[.07,2.12],[.10,2.14],[.02,2.22],[.03,2.27],[0,2.33]],6,0,0,0)
  for(let i=0;i<6;i++){const a=PI/6+i*PI/3;k.rod(post,[.124*cos(a),1.42,.124*sin(a)],[.202*cos(a),1.87,.202*sin(a)],.010,.010,4)}},{rz:.025})}
 // Yellow flag in the shallows, fern in every joint that weeps, grass between the ruts.
 const rim=(t:number,q=1):[number,number]=>{const a=t*2*PI,s=sin(a);return [mid+2.36*q*cos(a),(abs(s)<.60?(s<0?-1:1)*.60:s)*2.52*q]}
 const flags:[number,number,number][]=[[-1.9,1.92,1],[-2.35,1.62,.8],[1.35,2.32,1],[1.9,1.95,.9],[-1.2,2.42,.7],[-2.0,-1.9,1],[1.5,-2.2,1],[.2,-2.5,.8]]
 for(const [x,z,q] of flags)for(let i=0;i<(k.low?3:8);i++){const a=r()*6.3,d=.30*r()**.6*q,X=x+d*cos(a),Z=z+d*sin(a),h=(.62+.36*r())*q;l.tuft('strap',X,.04,Z,.44*q,h,3,{tint:C(0xe6f2d0)});if(i%2===0||k.low){const y=h+.10+.10*r();if(!k.low)k.rod(M('hedge',0x55702f,{wear:0}),[X,.1,Z],[X+.02,y,Z],.007,.005,4);for(let j=0;j<3;j++)l.card('floretC',X+.02+.035*cos(j*2.1),y+.02,Z+.035*sin(j*2.1),.14,.14,{yaw:j*2.1+.5,pitch:-.5,bloom:true,tint:C(0xf6cf1c),n:[0,.6,.5]})}}
 tuftsAlong(g,'reed',k.low?6:18,t=>{const [x,z]=rim(t,.97);return [x,z,.05]},.42,1.05,{gap:.44});tuftsAlong(g,'fern',k.low?8:30,t=>{const [x,z]=rim(t,1.06);return [x,z,.1]},.44,.40,{gap:.42});tuftsAlong(g,'grass',k.low?8:30,t=>{const [x,z]=rim(t,1.13);return [x,z]},.34,.30,{gap:.3})
 for(let i=0;i<(k.low?12:46);i++){const s=i%3?1:-1,x=ends[0]+.4+11*noise(i*3.7,s,3),y=.15+(road(x)+.4)*noise(i*2.9,s,6);if(abs(x-mid)<reach(y)+.05)continue;l.tuft('fern',x,y-.03,s*1.36,.22+.10*r(),.18+.10*r(),2)}
 for(const s of [1,-1]){tuftsAlong(g,'grass',k.low?12:46,t=>[ends[0]-.3+12.3*t,abs(ends[0]+12.3*t-mid)<2.3?s*2.7:s*(1.42+.30*noise(t*19,s,4))],.36,.36,{gap:.25});tuftsAlong(g,'daisies',k.low?3:12,t=>[ends[0]+3.2*t+(s>0?0:8.6),s*(1.7+.2*r())],.26,.24,{gap:.45})}
 tuftsAlong(g,'grass',k.low?8:42,t=>{const x=-6.3+12.2*t;return [x,.10*(noise(t*31,1,1)-.5),road(x)]},.22,.15,{gap:.3});if(!k.low)aged(k,()=>{const pad=M('moss',0x4a5a28,{rough:1,wear:0});for(let i=0;i<90;i++){const x=ends[0]+11.9*r(),s=r()<.5?1:-1;if(noise(x*1.1,s*3,2)<.42)continue;const up=r()<.6,y=up?top(x)+.20:road(x)+.09;if(!up&&abs(x-mid)>5)continue;k.ball(pad,x,y,s*(up?1.16+.18*(r()-.3):1.36),[.06+.10*r(),.035+.03*r(),.05+.06*r()],7)}},p=>{const a=.7+.7*noise(p[0]*7,p[1]*7,p[2]*7);return [a,a,a*.9]})
 fallen(g,'oldleaf',26,i=>{const a=r()*6.3;return i%2?[mid+1.9*r()*cos(a),.09,1.6+.7*r()]:[-3.6+2.2*cos(a),.0,1.9+.8*r()]},.10,[C(0xf0dc90),C(0xd8d890)])
}
// ---- the bank. `crest` is its back, `flank` how it falls to both sides.
const crest=(x:number)=>1.42*step(-4.55,-3.75,x)*step(1.75,1.15,x)*(1+.10*(noise(x*1.1,2,2)-.5))-.26*Math.exp(-(((x+.75)/.55)**2)),flank=(v:number)=>{const q=abs(2*v-1);return 1-step(.46,1,q)}
const bank=(g:G)=>{
 const {k,l,r}=g;fine(g)
 const earth=M('moss',0x5f7034,{rough:1,wear:0}),wood=M('oak',0x8f887a,{rough:.9,wear:.5}),field=[0x8d897c,0x77766e,0x9c9482,0x6c6d69].map(c=>M('stone',c,{rough:.92,wear:.3}))
 // Turf over earth. Where a hundred years of horses changed legs on top of it the soil is bare.
 aged(k,()=>k.skin(earth,k.low?16:60,k.low?8:26,(u,v)=>{const x=-4.6+6.4*u,q=2*v-1,y=crest(x)*flank(v)+.10*(noise(x*2.3,v*5,3)-.5)*flank(v);return [x,y-.03,-q*(1.42-.18*step(-3.4,-4.6,x)-.18*step(.8,1.8,x))+.12*(noise(x*1.7,v*3,8)-.5)]},{t:.001,back:false}),([x,y,z],n)=>{const a=rough(x*1.9,y*2.4,z*1.9),scar=max(Math.exp(-(((x+.75)/.62)**2))*step(.35,.62,a+.25),step(.60,.78,a+.18*(1-n[1])));return blend([.75+.5*a,.78+.5*a,.7+.4*a],[1.02,.62,.72],.85*scar)})
 // It is faced with what they dug out of the ditch.
 aged(k,()=>{for(const s of [1,-1])for(let j=0;j<(k.low?1:3);j++){let x=-4.15+.2*j;while(x<1.35-.15*j){const w=(k.low?1.0:.20)+.42*noise(x*5,j,s)**1.4,q=noise(x*3.3,j*5,s);if(!(abs(x+w/2+.75)<.45&&j===2)&&!(q<.20+.13*j&&!k.low))stone(k,field[Math.floor(noise(x*9,j,s*3)*3.99)],x+w/2,k.low?.30:.10+j*.215+.05*(q-.5),s*(1.36-.125*j+.07*(noise(x*2,j,2)-.5)),w-.02,k.low?.62:.16+.12*q,.28,{rx:-s*(.32+.25*q),ry:.3*(noise(x*4,j,6)-.5),rz:.22*(noise(x*3,j,1)-.5),b:.06,j:.05,seg:k.low?undefined:.2});x+=w}}
  // Two hewn posts, and what is left of the wall behind the second.
  stone(k,field[0],2.02,.86,0,.34,1.80,.30,{rz:.03,b:.05,j:.026,seg:.16});stone(k,field[2],4.62,.80,.02,.32,1.66,.34,{rz:-.05,b:.05,j:.026,seg:.16})
  for(let j=0;j<(k.low?3:7);j++){const h=k.low?.36:.165;let x=4.84;const end=5.95-.085*(k.low?j*2:j)-.12*noise(j,4,4);while(x<end){const w=(k.low?.5:.20)+.28*noise(x*5,j,3);for(const s of k.low?[0]:[-1,1])stone(k,field[Math.floor(noise(x*9,j,s*3+1)*3.99)],x+w/2,h*(j+.5)-.02,s*.13,w-.012,h-.008,k.low?.5:.25,{rz:.06*(noise(x*3,j,s)-.5),ry:.1*(noise(x*2,j,s)-.5),b:.035,j:.03});x+=w}}
  if(!k.low)for(let i=0;i<7;i++)stone(k,field[i%4],4.92+.14*i,1.22-.05*i*(i>3?1:.2),0,.11,.26,.42,{rz:.20+.1*noise(i,1,1),b:.03,j:.03});for(let i=0;i<(k.low?3:9);i++)stone(k,field[i%4],5.4+.75*noise(i*3,1,1),.07,(i%2?1:-1)*(.45+.35*noise(i*2,2,2)),.26,.17,.20,{ry:i,rz:.3*noise(i,2,1),b:.04,j:.04})
 },weathered({moss:.62,soot:.35,ochre:.18,foot:1.1}))
 // Five bars and a brace, mended with a sixth. It hangs on one hinge and a piece of blue rope.
 aged(k,()=>k.in(2.24,.0,.02,()=>{for(const [u,h] of [[.05,1.30],[2.10,1.18]])k.box(wood,u,h/2+.10,0,.085,h,.075);for(let i=0;i<5;i++)k.box(wood,1.07,.24+.225*i+.015*i*i*.3,0,2.12,i===4?.10:.085,.034,{rz:.006*(noise(i,2,2)-.5)});k.box(wood,1.05,.72,.034,2.18,.075,.026,{rz:.44});k.box(M('oak',0xb59a6a,{rough:.85,wear:.2}),1.25,.60,-.034,1.6,.08,.03,{rz:-.03});if(!k.low){for(const y of [.36,1.14]){k.box(M('rust'),.22,y,.036,.42,.045,.010);k.rod(M('rust'),[-.05,y-.05,.02],[-.05,y+.05,.02],.018,.018,6)}k.bar(M('canvas',0x3f6fa8),Array.from({length:10},(_,i)=>[2.24+.19*cos(i*.628),1.05+.05*sin(i*.628)] as P2),.02,.012,.012,true)}},{ry:-.30,rz:-.022}),([x,y,z])=>{const a=.75+.45*noise(x*3,y*14,z*3),m=step(.6,.8,noise(x*4,y*4,3))*.6;return blend([a,a,a],[.62,.78,.45],m)})
 // The wet side, with rushes, and the rail they used to stand off from.
 k.skin(water,k.low?8:26,2,(u,v)=>{const a=u*2*PI,q=v*(.80+.35*noise(cos(a)*2,sin(a)*2,4));return [-1.45+2.35*q*cos(a),.012,1.98-.30*q*sin(a)]},{t:.001,back:false})
 for(const x of [-3.0,.1])k.rod(wood,[x,-.05,2.40],[x+.02,.44,2.40],.055,.05,7);limb(k,wood,[[-3.35,.40,2.40],[-1.5,.375,2.41],[.45,.41,2.40]],.062,.050,k.low?5:9)
 tuftsAlong(g,'reed',k.low?6:26,t=>[-3.7+4.6*t,1.98+(t*13%1>.5?.30:-.26)],.34,.62,{gap:.36});tuftsAlong(g,'sedge',k.low?4:14,t=>[-3.9+5*t,2.2+.12*r()],.40,.36,{gap:.4})
 // It has not been mown since the last horse went over it.
 const on=(x:number,v:number):[number,number,number]=>{const q=2*v-1;return [x,-q*1.40,max(0,crest(x)*flank(v)-.03)]}
 for(const [name,n,s,h,lo,hi,skip,t] of [['grass',190,.34,.32,.12,.88,.30,0xffffff],['feathergrass',34,.42,.52,.30,.70,.45,0xf4e8c0],['parsley',26,.40,.66,.22,.80,.45,0xffffff],['fern',34,.42,.38,.06,.34,.42,0xffffff],['foxgloves',13,.30,.86,.16,.42,.40,0xd880b8],['daisies',22,.26,.24,.30,.70,.40,0xffffff]] as const)for(let i=0;i<(k.low?round(n*.22):n);i++){const x=-4.35+5.9*r(),v=lo+(hi-lo)*r();if(noise(x*2.1,v*6,n)<skip||abs(x+.75)<.42&&v>.25&&v<.75)continue;const p=on(x,v);l.tuft(name,p[0],p[2]-.04,p[1],s*(k.low?1.5:1)*(.8+.4*r()),h*(.7+.6*r()),3,{bloom:name==='foxgloves',tint:C(t)})}
 tuftsAlong(g,'grass',k.low?8:30,t=>[1.7+4.3*t,.28*(t*17%1>.5?1:-1)],.32,.34,{gap:.3});tuftsAlong(g,'fern',k.low?3:9,t=>[4.7+1.2*t,.42],.34,.32,{gap:.35})
 // The thorn. Rags are tied to it for a wish, and it leans from the west wind.
 k.in(0,0,0,()=>{const R=2.05,t=grow(g,[-2.95,1.15,-.35],2.55,R,{kind:'thorn',flat:.72});l.dome('oleanders',t.c,[t.R[0]*.86,t.R[1]*.90,t.R[2]*.86],k.low?90:520,k.low?.36:.17,{from:-.5,bloom:true,tints:[C(0xfffaf2),C(0xf6efe6),C(0xf8e4e2)],shade:.62})
  if(!k.low)for(let i=0;i<17;i++){const a=.2+2.9*i/16+.2*r(),q=R*(.40+.42*r()),y=t.c[1]-t.R[1]*sqrt(1-(q/R)**2)*.62,c=[0xb8443c,0xe8dcc0,0x3f6f9a,0xd8a83c,0x7a9a6a][i%5],X=-2.95+q*cos(a),Z=-.35+q*sin(a);k.skin(M('canvas',c,{wear:.3}),1,6,(u,v)=>[X+(u-.5)*.045*cos(a*3)+.05*sin(v*3+i)*v,y-v*(.26+.16*(i%3)),Z+(u-.5)*.045*sin(a*3)+.03*sin(v*4+i)],{t:.004})}})
 fallen(g,'floretA',50,()=>{const a=r()*6.3,q=2.2*r()**.7;const x=-2.95+q*cos(a),z=min(1.9,-.1+q*sin(a));return [x,abs(z)<1.3?max(.02,crest(x)*flank((1-z/1.4)/2)+.02):.02,z]},.05,[C(0xfffaf2)],true)
}
export const dublin:readonly Isle[]=[
 {name:'The bridge',feet:[[-5.0,0,2.3,3],[-2.0,0,3.1,4],[mid,0,3.2,6],[1.5,0,2.75,4],[4.6,0,2.3,3]],build:manned(bridge,[4.35,1.86,.15,6,0]),grown:[[-4.1,-2.1,14.2,12.5,'leaf2']]},
 {name:'The bank',feet:[[-2.95,.3,2.35,5.5],[-1.4,.4,2.3,3],[.65,.35,2.15,3],[2.4,.1,1.1,3],[4.9,0,1.35,3]],build:bank}
]
