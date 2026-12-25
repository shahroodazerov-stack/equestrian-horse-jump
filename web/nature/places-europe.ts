// Places to ride towards in the Highlands and in the Alban hills.
import {L,roof,walls,pane,door,chimney,type C,type P} from '../wild-houses'
import {noise} from '../wild-relief'
import {round_} from './wings'
import {tau,lime,oak,fresh,grey,white,iron,dark,ivy,moss,turned,tone,mix3,put,limb,log,fern,blades,panel,arched,oldWall,stone,wheel,cask,lying,hull,type Build,type Place} from './place-kit'

const {sin,cos,PI,abs,max,min,round,sqrt}=Math
const schist:C=[.215,.205,.182],granite:C=[.285,.275,.255],lichen:C=[.34,.335,.235],peat:C=[.055,.036,.024],reed:C=[.285,.235,.150],tufa:C=[.40,.315,.205],roman:C=[.37,.205,.125],tile:C=[.40,.195,.105],ochre:C=[.56,.345,.155],vine:C=[.095,.155,.030]

// The arch by which the drovers took their cattle over the burn. No parapet: it would have caught the panniers.
const packBridge:Build=({k,low,q,at,wide,water})=>{
 const a=min(6.6,wide*.80),l=wide+4.5,rise=a*.74,up=water+.25,deck=2.5,top=(x:number)=>up+rise+.72-1.9*(abs(x)/l)**1.6*(rise*.42),n=low?8:18,m=low?10:22
 for(const e of [-1,1]){const z=e*deck/2;for(let i=0;i<m;i++){const x0=-l+2*l*i/m,x1=-l+2*l*(i+1)/m;if(abs((x0+x1)/2)<a)continue;panel(k,[x0,water-1.6,z],[x1,water-1.6,z],[x1,top(x1),z],[x0,top(x0),z],L.rubble,schist,.82+.34*noise(i*1.3,e+2))}
  for(let i=0;i<n;i++){const p=(j:number,r:number):P=>{const u=j/n*PI;return [-(a+r)*cos(u),up-.3+(rise+r+.3)*sin(u),z]},A=p(i,0),B=p(i+1,0),c=p(i+1,.52),d=p(i,.52);k.face([A[0],A[1],z+e*.05],[B[0],B[1],z+e*.05],[c[0],c[1],z+e*.05],[d[0],d[1],z+e*.05],L.stucco,granite,.70+.50*noise(i*3.7,e*2+5));panel(k,[A[0],A[1],z],[B[0],B[1],z],[B[0],top(B[0]),z],[A[0],top(A[0]),z],L.rubble,schist,.80+.3*noise(i*1.7,e))}
  // Slabs on edge along both sides of the way, tilted by two hundred winters.
  for(let i=0;i<(low?12:34);i++){const x=-l+2*l*(i+.5)/(low?12:34);k.box(x,top(x)+.09+.05*q(),z*.93,2*l/(low?12:34)*.94,.26+.12*q(),.34,L.stucco,tone(schist,.9+.5*q()),.12*(q()-.5))}}
 for(let i=0;i<n;i++){const u=i/n*PI,v=(i+1)/n*PI,p=(w:number,z:number):P=>[-a*cos(w),up-.3+(rise+.3)*sin(w),z];panel(k,p(u,-deck/2),p(v,-deck/2),p(v,deck/2),p(u,deck/2),L.rubble,schist,.50,true)}
 for(let i=0;i<m;i++){const x0=-l+2*l*i/m,x1=-l+2*l*(i+1)/m;panel(k,[x0,top(x0),deck/2],[x1,top(x1),deck/2],[x1,top(x1),-deck/2],[x0,top(x0),-deck/2],L.rubble,mix3(schist,[.12,.14,.05],.35),1.1,true)}
 for(const e of [-1,1])for(let i=0;i<(low?5:15);i++){const x=e*(a+.2+4.6*q()),z=(q()-.5)*7,g=at(x,z),s=.7+1.3*q();stone(k,x,g-.25,z,s,s*(.45+.3*q()),s*.85,mix3(schist,granite,q()),i*2.3+e,q()*6)}
 for(let i=0;i<(low?0:40);i++){const x=(q()-.5)*2*l,e=q()<.5?-1:1;if(q()<.5)k.tuft(x,top(x)-.15-.5*q(),e*(deck/2+.05),.20+.16*q(),i%3?[.10,.12,.03]:[.22,.10,.19],i*1.7,.8);else blades(k,x,top(x)+.1,e*deck*.42,.35,[.14,.16,.045],q,6)}
 for(let i=0;i<(low?0:7);i++)fern(k,(i%2?1:-1)*(a+.6+2*q()),up+.2+.8*q(),deck/2+.3+.4*q(),.5,[.10,.15,.035],q,8)
}
// What the lairds left when they built the white castle: a tower house with its floors gone and one corner down.
const ruinedTower:Build=({k,low,q,at})=>{
 const W=8.6,D=7.4,t=1.35,H=14.5,s:C=[.265,.245,.205],y0=min(at(-5,4),at(5,4),at(-5,-4),at(5,-4),0)-1,n=low?6:16
 // Every wall ends in its own broken line; the front right corner came down in 1746.
 const line=(f:number)=>(x:number)=>{const u=f===0?x/W+.5:f===1?1-(x/D+.5):f===2?.5-x/W:x/D+.5,v=f===0?1-.62*max(0,(u-.52)/.48)**.8:f===1?.38+.55*u:f===2?1-.12*u:1-.06*u;return H*v+.95*(noise(x*1.35+f*7,f*3.3)-.5)*(f===2?1:1.7)}
 const side=(f:number,w:number,o:{c:number,a:number,spring:number,rise:number})=>put(k,0,0,0,f*PI/2,1,e=>{const z=(f%2?W:D)/2-t/2,g=line(f);
  // Straight joints become a ragged silhouette when the wall is cut into strips.
  const strip=(x0:number,x1:number,b0:(x:number)=>number)=>{const m=max(1,round((x1-x0)/(low?1.6:.55)));for(let i=0;i<m;i++){const a=x0+(x1-x0)*i/m,b=x0+(x1-x0)*(i+1)/m,j=.90+.22*noise(i*.9+f*5,x0),y1=g((a+b)/2);for(const r of [1,-1])panel(e,[a,b0(a),z+r*t/2],[b,b0(b),z+r*t/2],[b,y1,z+r*t/2],[a,y1,z+r*t/2],L.rubble,s,r>0?j:.62);panel(e,[a,y1,z+t/2],[b,y1,z+t/2],[b,y1,z-t/2],[a,y1,z-t/2],L.rubble,mix3(s,moss,.3),1,true);const y2=g((a+b)/2+(b-a));if(abs(y2-y1)>.05)panel(e,[b,min(y1,y2),z+t/2],[b,min(y1,y2),z-t/2],[b,max(y1,y2),z-t/2],[b,max(y1,y2),z+t/2],L.rubble,s,.9)}}
  const {c,a,spring,rise}=o;strip(-w/2,c-a,()=>y0);strip(c+a,w/2,()=>y0);strip(c-a,c+a,x=>spring+rise*sqrt(max(0,1-((x-c)/a)**2)));for(const r of [-1,1])panel(e,[c+r*a,y0,z+t/2],[c+r*a,y0,z-t/2],[c+r*a,spring,z-t/2],[c+r*a,spring,z+t/2],L.rubble,s,.6);for(let i=0;i<n;i++){const u=i/n*PI,v=(i+1)/n*PI,p=(x:number,r:number):P=>[c-(a+r)*cos(x),spring+(rise+r)*sin(x),z+t/2+.05];e.face(p(u,0),p(v,0),p(v,.38),p(u,.38),L.stucco,granite,.75+.4*noise(i*3,f+2))}
  // Windows that were doors to the sky already when the roof was on.
  for(const [x,y,ww,hh] of (f===0?[[-1.9,6.0,.85,1.5],[1.0,5.4,.85,1.4],[-1.6,10.2,.75,1.3]]:f===1?[[.8,4.6,.7,1.3],[1.6,8.0,.6,1.1]]:f===3?[[-1,5.4,.7,1.3],[.9,9.6,.7,1.2],[-1.2,2.4,.16,1.0]]:[[0,6,.8,1.4],[1.8,10.4,.7,1.2]]) as [number,number,number,number][]){if(y+hh>g(x)-.4)continue;e.box(x,y,z+t/2+.005,ww,hh,.04,L.plain,[.018,.019,.021]);for(const r of [-1,1])e.box(x+r*(ww/2+.12),y,z+t/2+.04,.25,hh+.3,.12,L.stucco,granite);e.box(x,y+hh/2+.14,z+t/2+.05,ww+.62,.28,.14,L.stucco,granite);e.box(x,y-hh/2-.10,z+t/2+.07,ww+.5,.18,.2,L.stucco,granite)}
  // Corbels of the wall walk.
  for(let i=0;i<(low?4:13);i++){const x=-w/2+.4+(w-.8)*i/(low?3:12);if(g(x)>12.6)e.box(x,12.25,z+t/2+.22,.30,.42,.5,L.stucco,granite)}
  for(const [y,r] of [[1.15,.16]] as const)e.box(0,y-.9,z+t/2+r/2,w+.3,.4,r,L.stucco,granite)})
 side(0,W,{c:.4,a:.80,spring:1.7,rise:.8});side(1,D,{c:-1.2,a:.5,spring:8.4,rise:.5});side(2,W,{c:0,a:.6,spring:1.2,rise:.5});side(3,D,{c:1,a:.4,spring:1.0,rise:.3});k.box(0,1.2,0,W-2.8,3.4,D-2.8,L.plain,[.03,.028,.025]);
 // The stair turret stands higher than anything else.
 turned(k,-W/2-.1,-D/2+.4,[[1.55,y0],[1.5,8],[1.52,13.4],[1.78,13.9],[1.78,15.3]],low?8:16,L.rubble,s,.3);for(let i=0;i<8;i++){const a=i/8*tau;k.box(-W/2-.1+1.62*sin(a),15.6,-D/2+.4+1.62*cos(a),.62,.8,.42,L.rubble,s,a)}turned(k,-W/2-.1,-D/2+.4,[[1.35,15.3],[1.0,16.6],[.45,17.5],[.05,17.9]],low?6:12,L.rubble,s,.3);for(const [a,y] of [[-.9,4],[-.5,8],[-1.1,11.5]] as const)k.box(-W/2-.1+1.52*sin(a),y,-D/2+.4+1.52*cos(a),.2,.9,.1,L.plain,[.02,.02,.022],a)
 // What fell, and the wall of the yard that used to keep the cattle in.
 for(let i=0;i<(low?10:44);i++){const r=q()**.6*5.4,a=(q()-.35)*2.0,x=W/2-.6+r*cos(a),z=D/2-.6+r*sin(a),b=.95-.10*r+.4*q();stone(k,x,at(x,z)-.18,z,b*1.2,b*.75,b,tone(s,.8+.5*q()),i*1.9,q()*6,0,low?5:6)}
 const o={k,low,q,at,water:0,wide:0};oldWall(o,-9.5,7.8,-2.2,9.6,u=>1.5-.9*u+.35*noise(u*9,2),.75,L.rubble,s);oldWall(o,-W/2-1,-2,-9.5,7.8,u=>2.0-.4*u+.4*noise(u*9,5),.75,L.rubble,s);oldWall(o,3.0,10.0,8.4,8.4,u=>.75+.5*noise(u*7,8)-.3*u,.75,L.rubble,s)
 for(let i=0;i<(low?0:90);i++){const u=q(),y=.4+12.2*q()*(1-.45*u);k.tuft(-W/2+.2+3.2*u*q(),y,D/2+.06+.08*q(),.28+.36*q(),i%9?ivy:[.16,.10,.03],i*1.3,.8)}for(let i=0;i<(low?0:26);i++){const a=q()*tau,x=(W/2+.4)*cos(a),z=(D/2+.5)*sin(a);blades(k,x*1.05,at(x,z)-.05,z*1.05,.6,[.13,.15,.045],q,7)}
}
// Eleven stones on a level place above the loch. Nobody knows what for.
const stoneCircle:Build=({k,low,q,at})=>{
 const m=11,R=8.4;for(let i=0;i<m;i++){const a=(i+.35*(q()-.5))/m*tau+.2,x=R*sin(a),z=R*cos(a),g=at(x,z),h=1.9+1.7*noise(i*2.7,3)+(i===5||i===6?.9:0),t=mix3(granite,lichen,.55*q());if(i===3){stone(k,x+.5,g-.15,z,1.3,.72,3.0,t,i*2.9+4,a+.5,0,low?6:9);continue}stone(k,x,g-.35,z,1.05+.55*noise(i*1.9,8),h+.35,.50+.18*q(),t,i*2.9+3,a+.25*(q()-.5),(q()-.5)*.16,low?6:9);
  // Lichen in rosettes, and grass that the sheep cannot reach.
  if(!low){for(let j=0;j<4;j++)blades(k,x+.6*(q()-.5),g-.03,z+.6*(q()-.5),.36+.2*q(),[.15,.165,.05],q,6)}}
 stone(k,0,at(0,0)-.2,0,2.3,.55,1.5,granite,31,.4,0,low?6:10);for(let i=0;i<(low?0:10);i++){const a=q()*tau,r=R+(q()-.5)*3;k.tuft(r*sin(a),at(r*sin(a),r*cos(a))+.14,r*cos(a),.30,[.27,.085,.21],i*1.7,.7)}
}
// A house of two walls with earth between them, rounded against the wind; the thatch is held down by ropes and stones.
const blackhouse:Build=({k,low,q,at})=>{
 const l=11.4,w=6.0,h=1.75,rr=1.5,n=low?5:10,s:C=[.225,.215,.19],per:(readonly [number,number])[]=[];for(const [cx,cz,a0] of [[l/2-rr,w/2-rr,0],[-l/2+rr,w/2-rr,3],[-l/2+rr,-w/2+rr,2],[l/2-rr,-w/2+rr,1]] as const)for(let i=0;i<=n/ (low?2:2);i++){const a=(a0===0?0:a0===3?-PI/2:a0===2?-PI:PI/2)+(1-i/(n/2))*PI/2;per.push([cx+rr*sin(a),cz+rr*cos(a)])}
 // Walls: lean in, a shelf of turf along the top.
 const N=per.length,f=(i:number,r:number,y:number):P=>{const [x,z]=per[(i+N)%N];return [x*(1+r/l*2),y,z*(1+r/w*2)]};let run=0;for(let i=0;i<N;i++){const A=f(i,.16,-1),B=f(i+1,.16,-1),c=f(i+1,0,h),d=f(i,0,h),L_=Math.hypot(B[0]-A[0],B[2]-A[2]),front=A[2]>w/2-.2&&B[2]>w/2-.2;
  if(front&&L_>3){const cut=[-1.0,.05],z=(y:number)=>w/2*(1+.32*(h-y)/(h+1)/w),seg=(x0:number,x1:number)=>{const m=max(1,round((x1-x0)/1.4));for(let j=0;j<m;j++){const a=x0+(x1-x0)*j/m,b=x0+(x1-x0)*(j+1)/m;panel(k,[a,-1,z(-1)],[b,-1,z(-1)],[b,h,z(h)],[a,h,z(h)],L.rubble,s,.85+.3*noise(j*1.7+x0,3))}},x0=min(A[0],B[0]),x1=max(A[0],B[0]);seg(x0,cut[0]);seg(cut[1],x1);k.box(-.48,.72,w/2-.32,.98,1.75,.07,L.boards,[.055,.085,.10]);for(const e of [cut[0],cut[1]])k.box(e,.6,w/2-.15,.09,2.2,.5,L.rubble,s,0,.6);k.box(-.48,1.66,w/2-.02,1.5,.20,.5,L.stucco,granite);for(const x of [2.5,-3.2]){k.box(x,1.02,w/2+.015,.62,.66,.05,L.glass,[.2,.62,0]);k.box(x,1.02,w/2+.05,.05,.66,.05,L.boards,white);k.box(x,1.40,w/2+.02,1.0,.14,.2,L.stucco,granite);k.box(x,.66,w/2+.04,.9,.10,.2,L.stucco,granite)}}
  else k.face(A,B,c,d,L.rubble,s,.85+.3*noise(i*1.9,2),[run,0]);run+=L_;k.face(f(i,0,h),f(i+1,0,h),f(i+1,-.55,h+.05),f(i,-.55,h+.05),L.thatch,[.12,.14,.045])}
 // The roof is one rounded back without an edge.
 const rows=low?4:8,y=(v:number)=>h+.02+2.35*sin(min(1,v)*PI/2)**.92,sh=(v:number)=>1-v**2.0*.995,g=(i:number,j:number,o=0):P=>{const v=j/rows,[x,z]=per[(i+N)%N],e=sh(v),lx=l*.5-w*.36,X=x*.955,Z=z*.93,cx=max(-lx,min(lx,X));return [cx+(X-cx)*e*(1+o),y(v)+.05*noise(X*2+v*4,Z*2)+o,Z*e*(1+o)]};const per2:number[]=[];for(let i=0;i<N;i++)per2.push(i)
 for(const i of per2){const [x0,z0]=per[i],[x1,z1]=per[(i+1)%N],m=abs(x1-x0)>3?(low?3:8):1;for(let q_=0;q_<m;q_++)for(let j=0;j<rows;j++){const mixp=(u:number,jj:number):P=>{const a=g(i,jj),b=g(i+1,jj);return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+.06*noise((a[0]+(b[0]-a[0])*u)*1.3,jj+z0),a[2]+(b[2]-a[2])*u]};k.face(mixp(q_/m,j),mixp((q_+1)/m,j),mixp((q_+1)/m,j+1),mixp(q_/m,j+1),L.thatch,mix3(reed,moss,.30*noise(q_*1.3+i,j*1.1)),.80+.25*j/rows,[q_*1.2+i,j*.5])}void z1}
 for(let i=0;i<(low?5:11);i++){const x=-l*.40+l*.80*i/(low?4:10);for(const e of [-1,1]){let old:P|undefined;const m=low?4:8;for(let j=0;j<=m;j++){const v=j/m*.985,p:P=[x,y(v)+.09,e*w/2*.93*sh(v)];if(old)k.beam(old,p,.035,L.thatch,[.40,.31,.17]);old=p}const yy=h-.18-.12*q();k.beam([x,y(0)+.09,e*w/2*.93],[x,yy+.1,e*(w/2+.06)],.03,L.thatch,[.40,.31,.17]);stone(k,x,yy-.16,e*(w/2+.12),.30,.26,.24,granite,i*1.7+e,i,0,5)}}
 // The peat stack with its herring-bone ends, a creel, a bench.
 const X=l/2+2.6,Z=.8,gg=at(X,Z);for(let j=0;j<(low?4:9);j++)for(let i=0;i<(low?5:11);i++)for(const e of [-1,1]){const w_=1-.45*(j/9)**2,zz=Z-1.9*w_+3.8*w_*(i+.5)/(low?5:11);k.box(X+e*.42*w_,gg+.08+j*(low?.36:.165),zz,.72*w_,low?.34:.15,3.8*w_/(low?5:11)*.92,L.thatch,tone(peat,.75+.7*q()),e*.35+.2*(q()-.5))}
 for(let i=0;i<(low?0:9);i++){const a=q()*tau,r=1.4+.7*q();k.box(X+r*sin(a),at(X+r*sin(a),Z+r*cos(a))+.06,Z+r*cos(a)*1.4,.34,.13,.16,L.thatch,peat,q()*6)}k.box(1.2,.42,w/2+.62,1.7,.07,.40,L.boards,grey);for(const e of [-.65,.65])stone(k,1.2+e,-.12,w/2+.62,.35,.52,.36,granite,e*9+20,0,0,5)
 for(let i=0;i<(low?0:30);i++){const x=(q()-.5)*l*1.05,e=q()<.5?-1:1;blades(k,x,at(x,e*w/2)-.05,e*(w/2+.32),.45,[.14,.16,.045],q,6)}for(let i=0;i<(low?0:16);i++){const x=(q()-.5)*l*.9;blades(k,x,h+.05,w/2-.12,.24,[.15,.17,.05],q,5)}
}
// A rowing boat of larch, drawn up out of the reach of the loch, the oars laid across.
const lochBoat:Build=({k,low,q,at})=>{
 put(k,0,at(0,0)+.05,0,.35,1,o=>{hull(o,5.2,1.65,.62,.30,[.42,.41,.36],[.235,.155,.085],[.055,.15,.16],low,{stern:.62,strakes:7});for(const x of [-1.7,-.2,1.25])o.box(x,.45,0,.26,.05,1.36+(x<-1?-.25:x>1?-.25:.12),L.boards,fresh);o.box(-2.42,.55,0,.07,.62,1.0,L.boards,[.055,.15,.16]);for(const e of [-1,1]){for(const x of [-.75])o.box(x,.72,e*.80,.10,.12,.05,L.plain,iron);limb(o,[[-1.9,.56,e*.34],[0,.60,e*.30],[1.5,.66,e*.22]],.030,.026,low?4:6,fresh,.02);o.box(-2.15,.55,e*.35,.72,.03,.17,L.boards,fresh)}if(!low)for(let i=0;i<14;i++){const x=-2.0+4.0*i/13;o.box(x,.13,0,.035,.03,.95*(1-(x/2.8)**2),L.boards,fresh)}
  for(let i=0;i<(low?0:5);i++){const a=i/5*tau;o.beam([2.0+.15*cos(a),.36,.15*sin(a)],[2.0+.15*cos(a+1.3),.36,.15*sin(a+1.3)],.035,L.thatch,[.42,.33,.18])}},.10)
 const x=3.7,z=-1.9,g=at(x,z);log(k,[x,g-.6,z],[x+.05,g+.95,z],.11,low?6:9,[.17,.14,.105]);turned(k,x+.04,z,[[.14,g+.70],[.15,g+.74],[.14,g+.78]],low?6:9,L.plain,iron);k.beam([2.35,at(2.3,-.8)+.62,-.72],[3.1,g+.32,-1.4],.028,L.thatch,[.42,.33,.18]);k.beam([3.1,g+.32,-1.4],[x,g+.74,z],.028,L.thatch,[.42,.33,.18]);for(const e of [-1.2,1.0])log(k,[e-.1,at(e,-.6)+.02,-1.1],[e+.3,at(e,.9)+.02,1.2],.09,low?5:7,[.17,.14,.105])
 // Shingle, graded as the waves have left it.
 for(let i=0;i<(low?14:90);i++){const u=q(),a=(q()-.5)*13,b=-2.8+6.6*u,s=.12+.40*q()*q();stone(k,a,at(a,b)-s*.22,b,s*1.3,s*.6,s,mix3(schist,granite,q()),i*1.9,q()*6,0,5)}for(let i=0;i<(low?0:12);i++){const a=(q()-.5)*11,b=-3.4-1.6*q();blades(k,a,at(a,b)-.05,b,.7,[.13,.16,.05],q,9)}
}
// The cairn where the path goes over. Whoever passes adds a stone.
const cairn:Build=({k,low,q,at})=>{
 // Flat stones laid by hands that were cold: wide ones low down, none like the next, no course level.
 const m=low?8:17,H=2.9;for(let j=0;j<m;j++){const v=j/m,r=1.24*(1-v**1.15*.80)+.05*(q()-.5);let a=q()*tau;const end=a+tau;while(a<end){const s=(low?.62:.30)+(low?.2:.46)*q()*q(),w=s*(1.15+.5*q()),h=(H/m)*(.95+.75*q());a+=w*.5/max(.2,r);if(a-end>-.2*w/max(.2,r)&&r>.4)break;stone(k,(r-.17)*sin(a),v*H-.07+.07*(q()-.5),(r-.17)*cos(a),w,h,.42+.22*q(),mix3(schist,mix3(granite,lichen,.6*q()),.3+.4*q()),a*3.7+j*3.1,a+.35*(q()-.5),.25*(q()-.5),q()<.5?6:7);a+=w*.47/max(.2,r)}}turned(k,0,0,[[1.0,-.2],[.94,H*.3],[.62,H*.7],[.24,H*.98],[.02,H]],7,L.rubble,tone(schist,.40));stone(k,0,H-.05,0,.34,.78,.24,lichen,7,.4,.05,6)
 for(let i=0;i<(low?4:20);i++){const a=q()*tau,r=1.4+1.1*q();stone(k,r*sin(a),at(r*sin(a),r*cos(a))-.07,r*cos(a),.35+.3*q(),.22+.2*q(),.30+.2*q(),mix3(schist,granite,q()),i*2.7,q()*6,0,5)}for(let i=0;i<(low?0:9);i++){const a=q()*tau,r=1.5+1.2*q();k.tuft(r*sin(a),at(r*sin(a),r*cos(a))+.13,r*cos(a),.27,[.27,.085,.21],i*1.7,.7)}
}
// Round fold of dry stone, a rowan by its gap.
const fank:Build=({k,low,q,at})=>{const n=low?14:26;for(let i=1;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau,r=5.6,h=1.35-.45*max(0,noise(i*.7,3)-.62)*3,p=(w:number,o:number,y:number):P=>[(r+o)*sin(w),at((r+o)*sin(w),(r+o)*cos(w))+y,(r+o)*cos(w)];if(i===1)k.face(p(a,.36,-.4),p(a,-.36,-.4),p(a,-.24,h),p(a,.24,h),L.rubble,schist);if(i===n-1)continue;for(const e of [1,-1])k.face(p(a,e*.36,-.4),p(b,e*.36,-.4),p(b,e*.24,h),p(a,e*.24,h),L.rubble,schist,.85+.3*noise(i*1.3,e),[i*1.3,0]);for(let j=0;j<(low?1:3);j++){const w=a+(b-a)*(j+.5)/(low?1:3);const c=p(w,0,h);stone(k,c[0],c[1]-.06,c[2],.40+.12*q(),.26+.12*q(),.52,mix3(schist,granite,q()),i*3+j,w+PI/2,0,5)}}
 for(const e of [-.06,.20]){const x=5.6*sin(e),z=5.6*cos(e),g=at(x,z);log(k,[x,g-.4,z],[x,g+1.55,z],.09,low?5:8,grey)}const x=5.6*sin(-.06),z=5.6*cos(-.06),g=at(x,z);for(const h of [.3,.62,.94,1.24])k.beam([x,g+h,z],[x-1.1,g+h,z+1.7],.06,L.boards,grey,.12);k.beam([x-.1,g+.3,z+.1],[x-1.05,g+1.2,z+1.65],.05,L.boards,grey,.10)}

// ---------------------------------------------------------------- The Alban hills

// The water of Rome came this way. Seven arches still stand, the rest lies in the grass.
const aqueduct:Build=({k,low,q,at})=>{
 const n=7,p=6.1,a=2.05,y0=-1.6,H=13.6,d=2.5,s=roman,first=-(n-1)/2*p,broken=(x:number)=>{const u=x-(first-p/2),v=(first+(n-1)*p+p/2)-x,e=min(u/4.4+.12,v/8.5+.05,1);return e>=1?H+1.7:2.6+(H-1.0)*max(0,e)**.62+1.5*(noise(x*1.7,3.1)-.5)}
 for(let i=0;i<n;i++){const c=first+i*p,g=min(at(c-p/2,0),at(c+p/2,0),0),fallen=i===n-1,line=(x:number)=>max(g+1.2,broken(x));
  if(fallen){arched(k,{x0:c-p/2,x1:c-a,c:c-p/2,a:.001,spring:g,rise:0,foot:g+y0,top:line,z:0,d,l:L.rubble,t:s,n:1,ends:true});continue}
  arched(k,{x0:c-p/2,x1:c+p/2,c,a,spring:H-4.3,rise:a,foot:g+y0,top:x=>max(line(x),H-4.3+a+.35),z:0,d,l:L.rubble,t:s,ring:[.33,.145,.085],n:low?7:14})
  // Bonding tiles through the piers, and the ledges where the centring stood.
  if(!low)for(const x of [c-p/2,...(i===n-2?[c+p/2]:[])])for(let y=1.4;y<H-4;y+=1.75)k.box(x,g+y,0,p-2*a+.05,.10,d+.05,L.plain,[.30,.115,.065],0,.8+.4*noise(x,y));for(const x of [c-a-.22,c+a+.22])k.box(x,H-4.36,0,.75,.26,d+.36,L.stucco,lime)}
 // The channel on top, its lid gone in places.
 for(let i=0;i<(low?8:26);i++){const w=(n-2.4)*p/(low?8:26),x=first-p/2+4.6+w*(i+.5);if(broken(x)<H+1)continue;for(const e of [-1,1])k.box(x,H+1.7+.42,e*.86,w,.86,.42,L.rubble,s,0,.8+.3*q());if(noise(i*1.9,6)>.40)k.box(x,H+2.62,0,w*.98,.20,2.35,L.stucco,lime,0,.75+.4*q())}k.box(first+(n-3)*p/2,H-.55,0,(n-2.6)*p,.30,d+.5,L.stucco,lime)
 for(let i=0;i<(low?7:30);i++){const x=first+(n-1)*p-1+(q()*9-1),z=(q()-.5)*8,b=.7+1.5*q()*q();stone(k,x,at(x,z)-.3,z,b*1.4,b*.85,b,tone(s,.7+.6*q()),i*1.9,q()*6,0,low?5:7)}{const x=first+(n-1)*p+5.6,z=1.8;put(k,x,at(x,z)-.5,z,.5,1,o=>arched(o,{x0:-2.2,x1:2.0,c:0,a:1.2,spring:.1,rise:1.2,foot:-.2,top:u=>2.1+.5*noise(u*2,1),z:0,d:1.7,l:L.rubble,t:s,n:low?5:9,ends:true}),.35)}
 for(let i=0;i<(low?0:70);i++){const x=first-p/2+((n-1)*p+p/2-a-.3)*q(),y=broken(x);k.tuft(x,y+(q()<.4?.1:-3*q()*q()),(q()<.5?-1:1)*d/2*q()**.3,.30+.4*q(),i%6===3?[.55,.42,.10]:[.085,.125,.032],i*1.7,.8)}
}
// Drum of a Roman lady's tomb: travertine below, the core bare where the blocks were carted off, a garden on its crown.
const tomb:Build=({k,low,q,at})=>{
 const R=5.6,n=low?16:40,b=3.4,h=9.4,s:C=[.52,.455,.335],core:C=[.33,.27,.19];k.box(0,b/2-.8,0,13.2,b+1.6,13.2,L.rubble,core);for(let i=0;i<4;i++)put(k,0,0,0,i*PI/2,1,o=>{for(let j=0;j<(low?3:7);j++)for(let r=0;r<3;r++){if(noise(j*2.1+i*5,r*1.7)<.36)continue;const w=13.4/(low?3:7);o.box(-6.7+w*(j+.5),.35+r*1.15,6.66,w*.98,1.12,.26,L.stucco,s,0,.80+.35*noise(j*3,r*2+i))}});k.box(0,b+.05,0,13.9,.30,13.9,L.stucco,s)
 turned(k,0,0,[[R+.35,b],[R+.35,b+.55],[R,b+.75],[R,h-1.7]],n,L.stucco,s,.25);const m=low?16:40;
 for(let i=0;i<m;i++){const a=i/m*tau,e=(i+1)/m*tau,A=(w:number,r:number,y:number):P=>[r*sin(w),y,r*cos(w)];for(let j=0;j<4;j++)if(!low)k.box((R+.01)*sin((a+e)/2+(j%2)*.08),b+1.35+j*1.1,(R+.01)*cos((a+e)/2+(j%2)*.08),.035,1.02,.05,L.plain,tone(s,.42),a);
  // Frieze with garlands and the heads of oxen, the cornice above it.
  if(!low){const w=(a+e)/2;if(i%4===0){k.box((R+.10)*sin(w),h-1.12,(R+.10)*cos(w),.44,.60,.22,L.stucco,tone(s,1.12),w);for(const f of [-1,1])k.beam(A(w+f*.03,R+.14,h-.86),A(w+f*.075,R+.16,h-.62),.08,L.stucco,s)}else{const u=(i%4)/4,v=(i%4+1)/4,y=(t:number)=>h-.85-.55*sin(t*PI);k.beam(A(a,R+.10,y(u)),A(e,R+.10,y(v)),.17,L.stucco,tone(s,1.05))}}}
 turned(k,0,0,[[R,h-1.7],[R+.14,h-1.66],[R+.14,h-1.52],[R+.02,h-1.48],[R+.02,h-.42],[R+.30,h-.30],[R+.38,h-.05],[R+.38,h+.06],[R-.5,h+.10]],n,L.stucco,s,.35)
 // Merlons of brick from the days when barons lived on it. Half of them have gone.
 for(let i=0;i<(low?9:18);i++){const a=(i+.5)/(low?9:18)*tau,t=.6+1.5*noise(i*2.3,5);if(noise(i*1.7,9)<.35)continue;k.box((R-.12)*sin(a),h+t/2,(R-.12)*cos(a),1.05,t,.55,L.rubble,[.33,.165,.095],a,.8+.4*q())}turned(k,0,0,[[R-.5,h+.1],[R*.6,h+.9],[R*.3,h+1.5],[.05,h+1.7]],low?8:16,L.thatch,[.17,.155,.055],.1)
 k.box(0,b+1.5,R+.1,1.9,2.9,.5,L.stucco,tone(s,1.05));k.box(0,b+1.3,R+.36,1.15,2.3,.05,L.plain,[.015,.014,.013]);k.box(0,b+3.15,R+.18,2.6,.4,.7,L.stucco,s);k.box(-1.4,b-.8,6.9,2.9,1.3,.12,L.stucco,[.58,.53,.42]);if(!low)for(let i=0;i<4;i++)for(let j=0;j<9;j++)if(q()<.85)k.box(-2.6+j*.29,b-.42-i*.25,6.97,.17*q()+.06,.13,.01,L.plain,[.20,.10,.055])
 for(let i=0;i<(low?0:80);i++){const a=q()*tau,r=(R-.6)*sqrt(q());if(i%3)k.tuft(r*sin(a),h+.35+1.3*(1-r/R),r*cos(a),.40+.45*q(),i%7?[.075,.115,.030]:[.60,.45,.06],i*1.3,.8);else k.tuft((R+.2)*sin(a),h+.1-1.1*q(),(R+.2)*cos(a),.28+.2*q(),[.085,.125,.032],i*1.9,1)}
 for(let i=0;i<(low?4:16);i++){const a=q()*tau,r=8.6+2.6*q(),x=r*sin(a),z=r*cos(a),b_=.6+.8*q();k.box(x,at(x,z)+b_*.15,z,b_*1.5,b_*.8,b_,L.stucco,s,q()*6,.8+.3*q())}
}
// The farm, plastered in the colour of its own earth, and the tower in the middle where the doves live.
const casale:Build=({k,low,q,at})=>{
 const w=15.5,d=8.4,h=6.0,z=d/2,s=ochre,y0=min(at(-8,4),at(8,4),0)-1.2,lime_:C=[.52,.47,.37],shut:C=[.085,.135,.105],g={shut,frame:[.50,.47,.40] as C,sill:lime_,surround:lime_};walls(k,w,d,y0,h,L.stucco,s);const o={pitch:18,eave:.55,gable:.25,thick:.16,l:L.tile,t:tile,edge:[.34,.19,.11] as C,turned:true};roof(k,{...o,w,d,y:h,ends:{l:L.stucco,t:s}})
 // Where the plaster has fallen the stone looks out.
 for(const [x,y,a,b,f] of [[-6.6,.9,1.6,1.7,1],[6.3,4.9,1.4,1.0,1],[2.4,.45,2.2,.8,1]] as const)for(let i=0;i<(low?3:9);i++){const t=i/(low?3:9)*tau,t2=(i+1)/(low?3:9)*tau,r=(v:number)=>.38+.26*noise(cos(v)*2+x,sin(v)*2);k.tri([x,y,z+.012*f],[x+a*r(t)*cos(t),y+b*r(t)*sin(t),z+.012],[x+a*r(t2)*cos(t2),y+b*r(t2)*sin(t2),z+.012],L.rubble,tufa,[x,y],[x+a*r(t)*cos(t),y+b*r(t)*sin(t)],[x+a*r(t2)*cos(t2),y+b*r(t2)*sin(t2)])}
 // The tower: rows of holes under a ledge of tiles, white round them so that the birds find home.
 const T=4.6,H=11.6;walls(k,T,T,h-.5,H,L.stucco,s,[0,1,2,3],.6,-.8);for(let i=0;i<4;i++){const a=i*PI/2+PI/4,b=a+PI/2,r=(T/2+.5)*1.414;k.tri([.6+r*sin(a),H-.1,-.8+r*cos(a)],[.6+r*sin(b),H-.1,-.8+r*cos(b)],[.6,H+1.55,-.8],L.tile,tile,[0,0],[5.6,0],[2.8,3]);k.face([.6+r*sin(b),H-.12,-.8+r*cos(b)],[.6+r*sin(a),H-.12,-.8+r*cos(a)],[.6+r*.8*sin(a),H-.12,-.8+r*.8*cos(a)],[.6+r*.8*sin(b),H-.12,-.8+r*.8*cos(b)],L.boards,dark)}round_(k,.6,H+1.68,-.8,.16,.22,.16,L.plain,[.40,.19,.10],8,6)
 for(const f of [0,1,3])put(k,.6,0,-.8,f*PI/2,1,e=>{const Z=T/2;e.box(0,9.75,Z+.01,T-.5,2.1,.05,L.stucco,[.62,.585,.49]);for(let r=0;r<3;r++){e.box(0,8.98+r*.62,Z+.12,T-.4,.06,.28,L.tile,tile);for(let i=0;i<(low?4:7);i++){const x=-1.65+3.3*i/(low?3:6);e.box(x,9.25+r*.62,Z+.04,.20,.26,.03,L.plain,[.02,.018,.016]);if(!low)e.tri([x-.10,9.38+r*.62,Z+.056],[x+.10,9.38+r*.62,Z+.056],[x,9.48+r*.62,Z+.056],L.plain,[.02,.018,.016])}}e.box(0,8.0,Z+.02,.72,1.0,.06,L.plain,[.03,.028,.025]);for(const u of [-.62,.62])e.box(u,8.0,Z+.05,.5,1.05,.06,L.slats,shut)});
 for(const [x,y,z_] of [[-.8,9.06,1.72],[.4,9.68,1.74],[1.9,9.06,1.72],[-4,h+.42,3.9],[5.2,h+.42,3.9],[-4.5,h+.42,3.9],[.6,10.3,1.74]] as const)if(!low){round_(k,x,y+.13,z_,.15,.10,.09,L.plain,[.62,.61,.58],8,6);round_(k,x+.12,y+.25,z_,.055,.055,.05,L.plain,[.60,.59,.56],6,5);k.tri([x-.12,y+.12,z_-.05],[x-.12,y+.12,z_+.05],[x-.34,y+.07,z_],L.plain,[.55,.54,.52])}
 for(const u of [-.40,-.22,.28,.42]){pane(k,w,d,0,u*w,h-1.4,.95,1.35,g)}for(const u of [-.40,.42])pane(k,w,d,0,u*w,1.6,1.0,1.5,{...g,box:[.62,.05,.04]});door(k,w,d,0,.26*w,0,1.35,2.35,shut,lime_)
 // An arch under the outside stair, as on every farm of the Castelli.
 for(let i=0;i<(low?6:12);i++){const m=low?6:12,x=-5.0+4.6*i/m,y=3.05*(i+1)/m;k.box(x+4.6/m/2,(y+y0)/2,z+.75,4.6/m,y-y0,1.4,L.stucco,s,0,.96);k.box(x+4.6/m/2,y+.03,z+.77,4.6/m+.04,.08,1.5,L.stucco,lime_)}k.box(.55,1.45,z+.75,1.9,3.2,1.4,L.stucco,s);k.box(.55,3.1,z+.77,2.0,.10,1.5,L.stucco,lime_);k.box(.55,1.05,z+1.46,1.15,2.1,.04,L.plain,[.018,.016,.014]);round_(k,.55,2.1,z+1.44,.575,.5,.04,L.plain,[.018,.016,.014],low?8:14,6);door(k,w,d,0,.75,3.12,1.1,2.1,shut,lime_);k.beam([-5,1.05,z+1.40],[-.4,4.1,z+1.40],.05,L.plain,iron);k.beam([-.4,4.1,z+1.40],[1.5,4.1,z+1.40],.05,L.plain,iron);for(let i=0;i<(low?4:13);i++){const u=i/(low?3:12),x=-5+6.5*u,y=x<-.4?3.05*(x+5)/4.6:3.05;k.beam([x,y,z+1.40],[x,y+1.05,z+1.40],.028,L.plain,iron)}
 for(let i=0;i<(low?0:5);i++)turned(k,-4.4+i*.95,z+1.72,[[.10,at(-4,z+1.7)-.05],[.20,.26],[.22,.34],[.17,.34]],9,L.plain,[.42,.20,.11]),k.tuft(-4.4+i*.95,.58,z+1.72,.26,([[.62,.06,.05],vine,[.62,.22,.30]] as C[])[i%3],i*2.1,1);for(const s_ of [-1,1])chimney(k,s_*w*.36,-1.2,h+.6,h+2.7,.8,.6,L.stucco,s)
 for(let i=0;i<(low?0:52);i++){const u=q(),x=w/2-.2-2.2*u*q(),y=.2+5.2*q();k.tuft(x,y,z+.10,.30+.22*q(),i%5===2?[.42,.13,.42]:vine,i*1.7,.9)}
}
// A well of travertine, its rim cut by the rope of three hundred years.
const well:Build=({k,low,q,at})=>{
 const n=low?10:22,s:C=[.50,.445,.335];for(let i=0;i<2;i++)turned(k,0,0,[[2.5-.55*i,-.7+.18*i],[2.5-.55*i,.18*(i+1)],[1.9-.55*i,.18*(i+1)+.005]],8,L.stucco,s,.9);turned(k,0,0,[[1.02,.36],[1.06,.50],[.95,.60],[.93,1.12],[1.10,1.22],[1.12,1.36],[1.02,1.42],[.70,1.42],[.68,.9]],n,L.stucco,s,.4);for(let i=0;i<8;i++){const a=(i+.5)/8*tau;k.box(.95*sin(a),.86,.95*cos(a),.40,.42,.08,L.stucco,tone(s,1.12),a)}k.box(0,.95,0,1.2,.03,1.2,L.plain,[.012,.013,.014])
 // Wrought iron over it, with a wheel for the rope.
 const e=(i:number):P=>{const a=i/(low?8:14)*PI;return [-1.0*cos(a),2.55+.82*sin(a),0]};for(const x of [-1,1]){k.beam([x,1.35,0],[x,2.58,0],.07,L.plain,iron);k.beam([x,2.2,0],[x*.72,2.6,0],.035,L.plain,iron)}for(let i=0;i<(low?8:14);i++)k.beam(e(i),e(i+1),.06,L.plain,iron);k.beam([0,3.36,0],[0,3.85,0],.05,L.plain,iron);for(const a of [-1,1])k.beam([0,3.62,0],[a*.24,3.78,0],.035,L.plain,iron);wheel(k,0,2.78,0,.27,[.05,.05,.05],{spokes:5,thick:.06,low});k.beam([0,3.36,0],[0,3.0,0],.03,L.plain,iron);k.beam([.27,2.78,0],[.30,1.62,.15],.022,L.thatch,fresh);put(k,.40,1.42,.42,.4,1,o=>{turned(o,0,0,[[.12,0],[.17,.30],[.155,.30],[.11,.05]],low?8:14,L.planks,oak);for(const y of [.06,.24])turned(o,0,0,[[.137+.1*y,y-.015],[.140+.1*y,y+.015]],low?8:14,L.plain,iron);o.beam([-.17,.29,0],[0,.46,0],.018,L.plain,iron);o.beam([.17,.29,0],[0,.46,0],.018,L.plain,iron)})
 // Trough for the animals, jars, a fig that found the damp.
 k.box(2.9,at(2.9,.6)+.35,.6,1.0,.72,2.3,L.stucco,s,.2);k.box(2.9,at(2.9,.6)+.70,.6,.74,.04,2.0,L.glass,[0,.2,0],.2);for(const [x,z,e_] of [[-2.2,1.2,1],[-2.75,.5,.8]] as const){const g=at(x,z);turned(k,x,z,([[.16,0],[.34,.30],[.40,.62],[.30,.92],[.17,1.05],[.17,1.14],[.23,1.18],[.12,1.16]] as const).map(([a,b])=>[a*e_,g+b*e_] as [number,number]),low?8:16,L.plain,[.42,.20,.115],.4)}
 for(let i=0;i<(low?0:18);i++){const a=2.2+2.0*q(),r=2.5+.4*q();blades(k,r*sin(a),at(r*sin(a),r*cos(a))-.04,r*cos(a),.5,[.30,.25,.10],q,7)}for(let i=0;i<(low?0:12);i++){const a=.8+.5*q();k.tuft(2.75*sin(i*1.7),at(2.7*sin(i*1.7),2.7*cos(i*1.7))+.18,2.75*cos(i*1.7),.24,i%3?vine:[.55,.05,.04],i*2.3+a,.9)}
}
// Lunch under the vines: pillars of tufa, beams of chestnut, the table that never leaves the shade.
const pergola:Build=({k,low,q,at})=>{
 const w=9.6,d=4.4,h=2.75,n=low?4:5;for(let i=0;i<n;i++)for(const e of [-1,1]){const x=-w/2+w*i/(n-1),z=e*d/2,g=at(x,z);k.box(x,g+.05,z,.66,.5,.66,L.stucco,lime);k.box(x,(g+h)/2,z,.48,h-g,.48,L.rubble,tufa,0,.85+.3*q());k.box(x,h+.03,z,.66,.12,.66,L.stucco,lime);if(e>0&&i<n-1&&i!==1)k.box(x+w/(n-1)/2,g+.30,z,w/(n-1)-.5,.62,.34,L.rubble,tufa),k.box(x+w/(n-1)/2,g+.65,z,w/(n-1)-.45,.09,.44,L.stucco,lime);if(!low){const m=4;let o:P=[x+.28,g,z+.28];for(let j=1;j<=m;j++){const p:P=[x+.30*cos(j*1.7),g+(h-g)*j/m,z+.30*sin(j*1.7+.5)];k.beam(o,p,.075-.008*j,L.boards,[.155,.105,.07]);o=p}}}
 for(const e of [-1,1])log(k,[-w/2-.5,h+.18,e*d/2],[w/2+.5,h+.18,e*d/2],.10,low?5:8,[.21,.15,.10]);for(let i=0;i<(low?7:15);i++){const x=-w/2-.2+(w+.4)*i/(low?6:14);log(k,[x,h+.34,-d/2-.6],[x+.1*(q()-.5),h+.34,d/2+.6],.058,low?4:6,[.23,.165,.11])}
 // Leaves in three layers with light between, grapes where they are ripe.
 const leaf=(x:number,y:number,z:number,s:number,t:C)=>{const a=q()*tau,b=.6*(q()-.5),c=cos(a)*s,e=sin(a)*s,u:P=[c,b*s,e],v:P=[-e,.5*b*s-.12*s,c],p=(i:number,j:number):P=>[x+u[0]*i+v[0]*j,y+u[1]*i+v[1]*j,z+u[2]*i+v[2]*j];k.tri(p(0,-.9),p(.75,-.35),p(.55,.62),L.plain,t);k.tri(p(0,-.9),p(.55,.62),p(0,1),L.plain,t,[0,0],[1,0],[1,1],1.08);k.tri(p(0,-.9),p(0,1),p(-.55,.62),L.plain,t,[0,0],[1,0],[1,1],.95);k.tri(p(0,-.9),p(-.55,.62),p(-.75,-.35),L.plain,t)}
 for(let i=0;i<(low?90:1450);i++){const rim=i%3===0,x=rim&&i%2?(q()<.5?-1:1)*(w/2+.2+.5*q()):(q()-.5)*(w+1.4),z=rim&&i%2===0?(q()<.5?-1:1)*(d/2+.2+.5*q()):(q()-.5)*(d+1.5),edge=abs(z)>d/2||abs(x)>w/2,y=h+.40+.30*q()-(edge?1.15*q()*q()*(.4+noise(x*1.3,z*1.3+5)):0);if(noise(x*.9+3,z*.9)<.26)continue;const s=(low?.30:.20)*(.75+.6*q());leaf(x,y,z,s,mix3(mix3([.085,.155,.026],[.17,.22,.04],q()),[.42,.20,.03],q()<.10?.8:0))}
 for(let i=0;i<(low?0:22);i++){const x=(q()-.5)*w,z=(q()-.3)*d*.9,y=h+.18,dark_=q()<.6;for(let j=0;j<8;j++){const v=j/8,r=.085*(1-v*.8);round_(k,x+r*cos(j*2.4),y-.05-.26*v,z+r*sin(j*2.4),.042,.042,.042,L.plain,dark_?[.055,.025,.085]:[.24,.27,.06],5,4)}}
 const g=at(0,0);k.box(0,g+.77,0,4.4,.07,1.05,L.boards,[.30,.21,.13]);for(const x of [-1.8,1.8]){k.box(x,g+.38,0,.12,.76,.85,L.boards,oak)}for(const e of [-1,1]){k.box(0,g+.46,e*.95,4.0,.06,.34,L.boards,oak);for(const x of [-1.7,1.7])k.box(x,g+.22,e*.95,.09,.44,.28,L.boards,oak)}k.face([-1.5,g+.812,.53],[1.5,g+.812,.53],[1.5,g+.812,-.53],[-1.5,g+.812,-.53],L.plain,[.60,.58,.52]);for(let i=0;i<8;i++){const x=(p:number)=>-1.5+3*p/8;if(i%2)k.face([x(i),g+.814,.53],[x(i+1),g+.814,.53],[x(i+1),g+.814,-.53],[x(i),g+.814,-.53],L.plain,[.42,.05,.04])}for(const e of [1])k.face([-1.5,g+.56,.55],[1.5,g+.56,.55],[1.5,g+.812,.53],[-1.5,g+.812,.53],L.plain,[.55,.50,.45],.9+.0*e)
 turned(k,.3,0,[[.09,g+.81],[.12,g+.92],[.07,g+1.10],[.09,g+1.17]],low?6:12,L.plain,[.45,.22,.12],.3);turned(k,-.6,.1,[[.05,g+.81],[.05,g+1.0],[.02,g+1.07],[.02,g+1.16]],low?5:10,L.plain,[.03,.05,.02],.3);round_(k,.95,g+.88,-.05,.19,.08,.12,L.plain,[.46,.27,.12],low?6:10,5);cask(k,-w/2+.9,at(-w/2+.9,-1.2),-1.2,.40,.95,low?9:16);cask(k,-w/2+1.8,at(-w/2+1.8,-1.4),-1.4,.36,.85,low?9:16)
}
// The cart that brings the new wine down to Frascati, its shafts resting on a trestle.
export const wineCart:Build=({k,low,q,at})=>{
 const g=at(0,0),R=.82,y=g+R+.22,t:C=[.30,.21,.13],blue:C=[.055,.16,.26],red:C=[.45,.05,.03];for(const e of [-1,1]){wheel(k,-.2,at(-.2,e)+R,e*.96,R,red,{spokes:12,low});k.beam([-2.0,y,e*.62],[4.3,y-.18,e*.46],.12,L.boards,blue,.16);for(let i=0;i<7;i++)k.beam([-1.9+i*.6,y+.05,e*.68],[-1.95+i*.61,y+.52,e*.86],.06,L.boards,red);k.beam([-2.1,y+.52,e*.87],[1.95,y+.52,e*.87],.08,L.boards,blue);k.beam([-2.1,y+.30,e*.79],[1.85,y+.30,e*.79],.045,L.boards,[.60,.45,.12])}k.box(0-.05,y+.08,0,4.0,.07,1.3,L.boards,t);k.box(-.2,g+R,0,.13,.13,1.9,L.boards,iron)
 for(const [x,z] of [[-1.35,-.36],[-1.35,.36],[-.25,-.36],[-.25,.36],[.85,-.36],[.85,.36]] as const)put(k,x,y+.12,z,PI/2,1,o=>lying(o,0,0,0,.35,.95,low?9:16,[.33,.22,.12]));for(const x of [-.80,.30])put(k,x,y+.72,0,PI/2,1,o=>lying(o,0,0,0,.35,.95,low?9:16,[.30,.20,.11]));for(const x of [-1.5,-.4,.7])k.beam([x,y+.5,.88],[x+.3,y+1.20,.1],.03,L.thatch,fresh);
 k.beam([3.6,y-.14,-.5],[3.6,y-.14,.5],.09,L.boards,t);for(const e of [-1,1])k.beam([3.7,at(3.7,e*.6)-.05,e*.62],[3.55,y-.2,e*.2],.08,L.boards,t);
 // The yoke, a demijohn in its wicker, a basket of the first grapes.
 k.beam([4.2,y+.02,-.95],[4.2,y+.02,.95],.13,L.boards,oak);for(const e of [-1,1])for(let i=0;i<5;i++){const a=i/5*PI,b=(i+1)/5*PI;k.beam([4.2,y-.02-.36*sin(a),e*.55+.20*cos(a)],[4.2,y-.02-.36*sin(b),e*.55+.20*cos(b)],.035,L.boards,t)}const x=1.5,z=1.9,h=at(x,z);turned(k,x,z,[[.22,h],[.30,h+.18],[.30,h+.34],[.16,h+.5]],low?8:14,L.wicker,[.42,.30,.15],.3);turned(k,x,z,[[.16,h+.5],[.06,h+.62],[.055,h+.78],[.075,h+.80]],low?6:12,L.plain,[.05,.11,.05],.3);turned(k,.7,2.15,[[.20,at(.7,2.15)],[.28,at(.7,2.15)+.26],[.25,at(.7,2.15)+.26]],low?8:14,L.wicker,[.40,.29,.15]);for(let i=0;i<(low?0:16);i++)round_(k,.7+.17*cos(i*2.4)*sqrt(i/16),at(.7,2.15)+.30+.03*q(),2.15+.17*sin(i*2.4)*sqrt(i/16),.055,.055,.055,L.plain,i%3?[.055,.025,.085]:[.26,.28,.06],5,4)
 for(let i=0;i<(low?0:22);i++){const x=(q()-.5)*5,z=(q()<.5?-1:1)*(.9+.4*q());blades(k,x,at(x,z)-.04,z,.5,[.36,.30,.12],q,7)}
}
export const highlands:readonly Place[]=[
 {name:'Cairn',size:1.45,part:.335,off:[9.5,14],room:4,build:cairn,tall:3.5},
 {name:'Stone circle',size:1.3,part:.16,off:[21,40],room:12,build:stoneCircle,tall:4,far:600},
 {name:'Drovers’ bridge',part:0,ford:[0,44],across:true,room:12,build:packBridge,tall:4,far:600},
 {name:'Ruined tower',size:1.2,part:.36,great:true,off:[62,135],room:16,build:ruinedTower,tall:18,far:1200,path:[1,11]},
 {name:'Fold of dry stone',size:1.2,part:.505,off:[15,24],room:8,build:fank,tall:2,trees:[['birch1',-6.6,-2.8,9.5]]},
 {name:'Croft with peat smoke',size:1.25,part:.64,off:[24,42],room:12,build:blackhouse,tall:5,far:700,turn:.4,path:[-.5,6],smoke:[1.9,4.05,0]},
 {name:'Boat on the shingle',size:1.5,part:0,ford:[1,-36],bank:4.6,room:7,build:lochBoat,tall:1.5},
 {name:'Second cairn',size:1.45,part:.90,off:[9.5,15],room:4,build:cairn,tall:3.5}
]
export const castelli:readonly Place[]=[
 {name:'Pergola',size:1.3,part:.050,off:[14,24],room:8,build:pergola,tall:4,turn:.3},
 {name:'Tomb with pines',size:1.15,part:.165,off:[34,66],room:14,build:tomb,tall:12,far:900,turn:.3,trees:[['stone2',-12,-4,15],['stone2',10.5,-9,16.5],['stone3',-7.5,-12,12.5]],path:[0,9]},
 {name:'Well',size:1.5,part:.375,off:[10.5,17],room:5,build:well,tall:4,trees:[['cypress2',-3.8,-4.4,12.5]]},
 {name:'Aqueduct',part:.52,great:true,off:[72,150],room:27,build:aqueduct,tall:17,far:1300,turn:.30},
 {name:'Farm with the dovecote',size:1.2,part:.665,off:[36,66],room:15,build:casale,tall:13,far:900,turn:.35,path:[4,8],trees:[['cypress2',-10.5,1.5,14],['cypress2',-12.6,3.4,12.5],['cypress3',11,2,12]]},
 {name:'Cart with barrels',size:1.5,part:.90,off:[10.5,17],room:6,build:wineCart,tall:2.6,turn:.6}
]
