// Falsterbo. A fisherman's hut of tarred boards on a low bank of sand: nets drying on poles as tall as a
// mast, floats of cork and glass, eel traps, and the boat keel up on trestles, half tarred. In the far half
// the stage of the bird watchers, who count what flies south, and the board with what came by today.
import {M,painted,type P2,type P3} from './fences-craft'
import {bicycle,dog} from './gate-things'
import type {Isle} from './isle'
import {aged,blend,C,noise,rough,step,strap,tuftsAlong} from './isles-a-kit'
import {ease,thicket,year} from './isles-b-ground'
import {clinker,coil,net,slack} from './isles-c-kit'
import {limb} from './planters-trees'
import {manned} from './ring-life'
import type {G} from './planters'
const {PI,sin,cos,min,max,abs,round,hypot,floor,ceil}=Math
const line=M('wicker',0x9c8660,{rough:1}),pale=M('oak',0xb9ad96,{wear:.8}),bolt=M('rust',0x5a3a28,{wear:.8}),white=painted(0xe6e2d4,{wear:.75})

// Blown sand that the grass holds. The wind comes from the left, so the lee is steep and bare.
const bank=(x:number,z:number,a=6.75,b=2.75,H=.42)=>{const t=1-(x/a)**2-(z/b)**2;return H*ease(0,.62,t)+.09*ease(0,.3,t)*(noise(x*1.1,3,z*1.4)-.3)}
const sand=({k}:G,a:number,b:number,H:number,wet:(x:number,z:number)=>number)=>aged(k,()=>k.skin(M('stone',0xb9a581,{rough:1,wear:0}),k.low?20:60,k.low?4:13,(u,v)=>{const t=2*PI*u,e=1+.05*sin(t*5+1)+.03*sin(t*9),x=a*v*e*cos(t),z=b*v*e*sin(t);return [x,bank(x,z,a,b,H)+.012-.05*step(.93,1,v),z]},{scale:[9,3]}),([x,,z])=>{const n=rough(x*1.6,2,z*1.6),t=.84+.26*n,w=wet(x,z);return blend([t,t*.99,t*.97],[.46,.42,.37],w)})

const hut=(g:G)=>{
 const {k,l,r}=g,X0=-2.75,X1=1.55,Z0=-1.72,Z1=.92,E=2.42,R=4.05,mid=(Z0+Z1)/2,F=.30,low=k.low,tar=[0x231d19,0x2b2420,0x1d1917,0x352c25].map(c=>M('wood',c,{rough:.55,wear:.75})),dry=M('oak',0x6d6255,{wear:.9}),red=painted(0x9c3a2c,{wear:.9}),dark=M('wood',0x0d0c0b,{rough:1,wear:0})
 sand(g,6.75,2.75,.42,(x,z)=>.85*step(.9,.2,hypot(x-4.6,(z-.6)*1.3))*noise(x*4,1,z*4)+.35*step(.5,0,hypot(max(0,abs(x+.6)-2.2),z-.95)))
 // Black boards that were tarred every second spring. The foot is bleached by sand, the sun side has gone brown.
 const old=([x,y,z]:P3,n:P3):P3=>{const a=noise(x*7,y*.35,z*7),b=rough(x*1.1,y*1.1,z*1.1),t=.72+.55*a,f=step(1.15,.25,y+.4*(b-.5));let q:P3=[t,t*.98,t*.95];q=blend(q,[2.9,2.6,2.25],.42*step(.50,.82,b*.6+a*.4+.12*max(0,n[2])));return blend(q,[4.2,3.9,3.4],.34*f)}
 const boards=(x0:number,x1:number,y1:(x:number)=>number,skip:(x:number)=>readonly P2[],seed:number)=>{const w=low?.62:.168,n=round((x1-x0)/w),q=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+(i+.5)*q,top=y1(x),m=i===(seed*7)%n&&!low?dry:tar[floor(4*noise(i*3.3,seed,2))%4];let run:P2[]=[[F-.18-.05*noise(i,seed,4),top]];for(const [a,b] of skip(x))run=run.flatMap(([u,v])=>[[u,min(v,a)],[max(u,b),v]] as P2[]).filter(p=>p[1]-p[0]>.05)
  for(const [a,b] of run){k.box(m,x,(a+b)/2,.006*(noise(i,1,seed)-.5),q-.006,b-a,.026,{b:0});if(!low&&i&&noise(i*5,seed,7)>.04)k.box(tar[(i+seed)%4],x-q/2,(a+b)/2,.024,.046,b-a,.020,{b:0,rz:.004*(r()-.5)})}}}
 const door:P2=[-.62,.32],win:P2=[-2.22,-1.36]
 aged(k,()=>{
  k.in(0,0,Z1,()=>boards(X0,X1,()=>E,x=>x>door[0]&&x<door[1]?[[F-1,F+1.86]]:x>win[0]&&x<win[1]?[[F+.82,F+1.55]]:[],1))
  k.in(0,0,Z0,()=>boards(-X1,-X0,()=>E,()=>[],2),{ry:PI})
  for(const [x,s] of [[X0,-1],[X1,1]])k.in(x,0,mid,()=>boards(-(Z1-Z0)/2,(Z1-Z0)/2,z=>E+(R-E)*(1-abs(z)/((Z1-Z0)/2)),y=>s>0&&abs(y)<.24?[[E+.38,E+.92]]:[],s+4),{ry:s*PI/2})
 },old)
 k.box(dark,(X0+X1)/2,F+1.05,mid,X1-X0-.14,2.0,Z1-Z0-.42,{b:0});k.box(dark,X1-.06,E+.65,mid,.04,.6,.5,{b:0})
 for(const x of [X0,X1])for(const z of [Z0,Z1])k.box(red,x,(F+E)/2,z,.12,E-F+.12,.12)
 for(const [x,s] of [[X0,-1],[X1,1]])for(const e of [-1,1])k.in(x+s*.20,0,mid,()=>k.beam(red,[0,R+.12],[e*((Z1-Z0)/2+.32),E-.26],0,.17,.035),{ry:s*PI/2})
 // The roof: boards and battens under tar and paper, moss on the side that never dries, three new ones.
 for(const s of [1,-1]){const L=X1-X0+.52,h=(Z1-Z0)/2+.34,rise=(R-E)*h/((Z1-Z0)/2);aged(k,()=>{const n=low?5:22;for(let i=0;i<n;i++){const x=X0-.26+(i+.5)*L/n,m=!low&&s>0&&i>14&&i<18?M('oak',0x86694a,{wear:.4}):tar[floor(4*noise(i*2.1,s,9))%4],e=.05*noise(i*7,s,1);k.in(x,0,mid,()=>k.beam(m,[.02,R+.09],[h+e,R+.09-rise*(h+e)/h],0,.028,L/n-.004),{ry:-s*PI/2});if(!low&&noise(i,s,3)>.12)k.in(x-L/n/2,0,mid,()=>k.beam(tar[i%4],[.02,R+.125],[h+.01,R+.125-rise],0,.022,.05),{ry:-s*PI/2})}},([x,y,z],n)=>old([x,y+2,z],n))}

 aged(k,()=>{for(const s of [-1,1])k.in((X0+X1)/2,R+.13,mid+s*.07,()=>k.box(tar[1],0,0,0,X1-X0+.56,.026,.19),{rx:s*.62})},([x,y,z],n)=>old([x,y+2,z],n))
 // Moss and yellow lichen on the seaward half, a stove pipe with its hat askew, a cod of tin that shows the wind.
 if(!low)for(let i=0;i<34;i++){const x=X0-.1+4.2*noise(i*3.1,2,1),q=.15+1.35*noise(i*7.7,5,2);k.in(x,R+.115-(R-E)/((Z1-Z0)/2)*q,mid+q,()=>k.ball(M('hedge',i%4?0x5f6a35:0xb09a3e,{rough:1,wear:0}),0,0,0,[.05+.05*noise(i,1,1),.012,.04+.05*noise(i,2,1)],6),{rx:.89})}
 k.rod(bolt,[-1.75,R-.55,mid-.45],[-1.75,R+.62,mid-.45],.075,.075,low?6:12);k.in(-1.75,R+.70,mid-.45,()=>k.turn(bolt,[[0,.10],[.14,.02],[.145,0],[0,.01]],0,0,0,{n:low?6:12}),{rz:.14})
 k.rod(bolt,[X1+.1,R+.1,mid],[X1+.12,R+1.35,mid],.016,.012,5);k.in(X1+.12,R+1.28,mid,()=>k.skin(M('zinc',0x8a8d86,{rough:.6,metal:.5,wear:.9}),low?6:14,2,(u,v)=>{const x=-.42+.84*u,h=.115*sin(PI*min(1,u*1.22))**.8+(u>.82?.11*(u-.82)/.18:0)+.004;return [x,h*(2*v-1),.004]},{t:.008}),{ry:.6})
 // The door stands open on a hook. Red once, and red again where the hand goes.
 k.box(pale,-.15,F-.02,Z1+.06,1.10,.09,.26);for(const x of door)k.box(white,x+(x<0?-.05:.05),F+.93,Z1+.045,.10,1.98,.05);k.box(white,-.15,F+1.93,Z1+.045,1.16,.12,.05)
 k.in(door[0]-.02,F+.06,Z1+.07,()=>{aged(k,()=>{const n=low?1:5;for(let i=0;i<n;i++)k.box(M('paint',[0x4d7f86,0x457680,0x568890][i%3],{rough:.65,wear:1}),(i+.5)*.90/n,.90,0,.90/n-.005,1.78,.030)},([x,y],n)=>{const a=.78+.4*noise(x*8,y*.6,1);return blend([a,a,a],[1.6,1.45,1.25],.5*step(.4,.0,y)*(n[2]?1:.4))});for(const y of [.32,1.46]){k.box(M('paint',0x457680,{wear:1}),.45,y,-.03,.86,.12,.03);k.box(bolt,.22,y,.021,.46,.042,.010)}k.beam(M('paint',0x457680,{wear:1}),[.06,.40],[.82,1.40],-.03,.10,.028)},{ry:-2.22})
 // A window of four panes, salt on the glass, a row of glass balls on the sill inside.
 {const c=(win[0]+win[1])/2,y=F+1.185;k.box(M('glaze',0x35424a,{rough:.22,wear:.5}),c,y,Z1-.03,.86,.74,.02);for(const x of win)k.box(white,x,y,Z1+.035,.085,.92,.05);for(const v of [-1,1])k.box(white,c,y+v*.40,Z1+.04,1.02,.085,.06);k.box(white,c,y,Z1+.0,.035,.74,.03);k.box(white,c,y+.04,Z1+.0,.86,.035,.03);k.box(white,X1+.02,E+.65,mid,.05,.70,.62);k.box(M('glaze',0x35424a,{rough:.2,wear:.4}),X1+.04,E+.65,mid,.03,.52,.44)}
 k.in(.78,F+1.62,Z1+.06,()=>{k.box(white,0,0,0,.40,.30,.025);year(k,painted(0x23262a,{wear:.5}),'27',0,-.09,.02,.18)},{rz:-.05})
 // Floats: green glass in its net, cork on a line. They hang where the nails are.
 const glass=(x:number,y:number,z:number,q:number,c:number)=>{k.ball(M('glaze',c,{rough:.08,wear:0}),x,y,z,q,low?6:12);if(low)return;for(const [a,b] of [[0,0],[1.05,0],[2.1,0],[0,PI/2]] as const)strap(k,line,Array.from({length:13},(_,i)=>{const t=i*PI/6,p=(q+.006)*cos(t),v=(q+.006)*sin(t);return b?[x+p,y,z+v]:[x+p*cos(a),y+v,z+p*sin(a)]}),.005,3)}
 for(const [x,y,q,c] of [[1.12,1.88,.135,0x5f8f78],[1.30,1.62,.15,0x4f8272],[1.05,1.52,.115,0x7fa796],[1.24,1.32,.125,0x6a7f3f],[1.02,1.24,.10,0x5f8f78]] as const){glass(x,F+y-.2,Z1+.16,q,c)}slack(k,line,[1.18,F+2.02,Z1+.03],[1.16,F+1.25,Z1+.22],.0,.010,3)
 const corks=(a:P3,b:P3,drop:number,n:number,dye:number)=>{slack(k,line,a,b,drop,.010,12);for(let i=0;i<(low?ceil(n*.4):n);i++){const t=(i+.5)/n,p:P3=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*drop*t*(1-t),a[2]+(b[2]-a[2])*t],s=Math.atan2(b[1]-a[1]-4*drop*(1-2*t),hypot(b[0]-a[0],b[2]-a[2]));k.in(...p,()=>k.turn(M('wicker',i%5===2?dye:[0xa9835a,0x9a744c,0xb58f66][i%3],{rough:1,wear:.3}),[[0,-.035],[.05,-.035],[.056,-.02],[.056,.02],[.05,.035],[0,.035]],0,0,0,{n:low?5:9,rz:PI/2+s*(b[0]>a[0]?1:-1)}),{ry:-Math.atan2(b[2]-a[2],b[0]-a[0])})}}
 corks([-2.5,F+1.98,Z1+.07],[-1.02,F+2.02,Z1+.07],.20,9,0xb5482f);corks([X1+.07,E-.05,-1.45],[X1+.07,E-.10,.72],.34,13,0xb5482f)
 // Behind the hut, out of the lee: poles with the nets of this week. The wind has them.
 const Z=-1.18,poles:readonly [number,number,number][]=[[2.32,5.9,.06],[4.05,6.15,-.07],[5.78,5.7,.10]]
 for(const [x,h,q] of poles)limb(k,M('oak',0x8d8372,{wear:.8}),[[x-q,-.1,Z+.05],[x-q*.4,h*.5,Z],[x+q,h,Z-.04]],.062,.040,low?5:9);limb(k,M('oak',0x9a8f7c,{wear:.8}),[[1.98,5.38,Z+.06],[4.1,5.52,Z+.02],[6.15,5.28,Z+.05]],.045,.036,low?5:8);for(const [x,h,q] of poles)k.rod(line,[x+q*.8,h-.52-.12*(x>5?-.6:0),Z],[x+q*.8,h-.38,Z],.07,.07,7)
 const hang=(x0:number,x1:number,top:number,foot:number,m:number,seed:number,z:number)=>{const at=(u:number,v:number):P3=>{const f=abs(sin(u*PI*4+seed)),t=top-.16*(1-f)**2-.05*sin(u*3+seed),b=foot+.42*sin(u*4.2+seed)+.25*sin(u*9+seed*2);return [x0+(x1-x0)*u*(1-.10*v)+.10*v+.09*sin(v*5+u*9),t+(b-t)*v**.95,z+.13*sin(u*PI*8+seed)*v+.20*v*v*sin(u*3+seed)]};net(k,M('wicker',m,{rough:1,wear:.3}),26,17,at,.0055);strap(k,line,Array.from({length:low?9:25},(_,i)=>at(i/(low?8:24),0)),.012,4);strap(k,line,Array.from({length:low?9:25},(_,i)=>at(i/(low?8:24),1)),.013,4);for(let i=0;i<(low?5:13);i++){const p=at((i+.5)/(low?5:13),.01);k.turn(M('wicker',i%6===4?0xb5482f:0xa9835a,{rough:1,wear:.3}),[[0,-.045],[.052,-.04],[.056,0],[.052,.04],[0,.045]],p[0],p[1]+.02,p[2],{n:low?5:8,rz:PI/2})}}
 hang(2.42,4.02,5.42,1.55,0x5f6f5a,.6,Z+.10);hang(4.20,6.02,5.38,1.15,0x7d5a3c,2.3,Z+.06)
 // The boat lies keel up. He has tarred her down to the third strake and is at the pot again.
 const cx=4.45,cz=.52,H=.74
 for(const x of [-1.05,1.1])k.in(cx+x,0,cz,()=>{k.box(pale,0,H-.05,0,.13,.10,1.42);for(const s of [-1,1])for(const e of [-1,1])k.rod(pale,[e*.24,.05,s*.62],[e*.03,H-.06,s*.44],.032,.030,low?4:6)},{ry:x>0?.06:-.05})
 aged(k,()=>k.in(cx,H+.60,cz,()=>clinker(k,{L:4.2,B:1.52,D:.60,strakes:7,skin:i=>i<4?M('glaze',i===3?0x2c221b:0x15110f,{rough:.24,wear:.2}):i===5?M('oak',0x9a8a70,{wear:.5}):M('oak',0x5d5145,{wear:.9}),inside:M('wood',0x3a3028,{wear:.8}),rim:M('oak',0x6a5a48,{wear:.9}),wood:M('oak',0x7d6d58,{wear:.8}),full:.84,sheer:.22,double:true}),{rx:PI,ry:.02}),([x,y,z])=>{const a=.75+.5*noise(x*5,y*4,z*3);return [a,a*.99,a*.97]})
 k.in(3.05,.24,1.72,()=>{k.turn(M('zinc',0x4a4744,{rough:.6,wear:.9}),[[0,.0],[.15,0],[.165,.27],[.172,.28],[.16,.28],[.155,.23],[0,.23]],0,0,0,{n:low?8:16});k.turn(M('glaze',0x0d0b0a,{rough:.08,wear:0}),[[0,.232],[.156,.231]],0,0,0,{n:low?8:16});for(let i=0;i<(low?0:5);i++)k.rod(M('glaze',0x120f0d,{rough:.2,wear:0}),[.166*cos(i*1.4),.26,.166*sin(i*1.4)],[.160*cos(i*1.4),.08+.03*i,.160*sin(i*1.4)],.010,.006,4);k.rod(pale,[-.10,.30,.02],[.52,.36,-.16],.013,.012,6);k.in(-.13,.29,.03,()=>k.ball(M('reed',0x1a1512,{rough:.6,wear:0}),0,0,0,[.075,.030,.045],7),{ry:.25})})
 // Eel traps of withies against the wall, one waits for a new hoop. A tub, an anchor, his coil.
 const trap=(x:number,z:number,ry:number,rx:number,s:number)=>k.in(x,.36,z,()=>{const p:P2[]=[[.17,0],[.20,.10],[.19,.34],[.13,.60],[.085,.74],[.10,.92]],w=M('wicker',0x8d6d44,{wear:.4});for(const [q,y] of p)k.turn(w,[[q-.008,y-.012],[q+.012,y],[q-.008,y+.012]],0,0,0,{n:low?7:14});for(let i=0;i<(low?6:20);i++){const a=i*2*PI/(low?6:20);strap(k,w,p.map(([q,y])=>[q*cos(a+y*.25),y,q*sin(a+y*.25)] as P3),.0065,3)}if(!low)for(let j=1;j<9;j++){const y=.92*j/9,q=p.reduce((m,_,i)=>i&&y<=p[i][1]&&y>p[i-1][1]?p[i-1][0]+(p[i][0]-p[i-1][0])*(y-p[i-1][1])/(p[i][1]-p[i-1][1]):m,.17);k.turn(w,[[q-.004,y-.006],[q+.006,y],[q-.004,y+.006]],0,0,0,{n:12})}},{ry,rx,s})
 trap(-3.35,.42,.3,-.10,1);trap(-2.52,1.22,1.1,-.13,.94);trap(-2.02,1.26,2.4,-.12,.8);if(!low)k.in(-3.75,.52,.98,()=>trap(0,0,0,0,.9),{rz:1.45,ry:.5})
 k.turn(M('oak',0x7a6a54,{wear:.7}),[[.24,0],[.29,.36],[.30,.36],[.27,.36],[.22,.05],[0,.05]],2.02,.26,1.12,{n:low?8:16});if(!low){for(const y of [.08,.28])k.turn(bolt,[[.256+.13*y,y-.018],[.262+.13*y,y+.018]],2.02,.26,1.12,{n:16});k.in(2.02,.55,1.12,()=>net(k,M('wicker',0x5f6f5a,{rough:1}),14,8,(u,v)=>{const a=2*PI*u*2.3,q=.27*(1-.8*v);return [q*cos(a),.16*sin(v*3)+.05*sin(a*2),q*sin(a)]},.007));coil(k,line,2.15,.28,1.86,.21,.016,5,[[1.9,.30,1.7],[1.6,.34,1.62]]);for(const y of [.10,.26,.40])for(const s of [-1,1])k.box(pale,.98,.36+y,1.34+s*.18,.46,.11,.022);k.box(pale,.98,.83,1.34,.48,.03,.40)
  k.in(-3.35,.24,1.52,()=>{const m=M('rust',0x5a4236,{wear:1});k.rod(m,[0,.05,0],[.92,.10,.05],.024,.020,6);k.bar(m,[[-.02,.36],[-.14,.22],[-.16,.05],[-.10,-.10],[.06,-.20]],.0,.05,.035);k.rod(m,[.85,.03,-.22],[.87,.14,.30],.018,.018,5)},{ry:.5,rx:.9})}
 // An old scull and a boat hook along the eave.
 k.rod(pale,[-2.6,E-.18,Z1+.12],[1.35,E-.14,Z1+.12],.022,.020,6);k.in(-2.72,E-.18,Z1+.12,()=>k.box(pale,-.18,0,0,.55,.13,.02));for(const x of [-2.1,.9])k.rod(bolt,[x,E-.20,Z1],[x,E-.19,Z1+.16],.010,.010,4)
 // Marram: thick on the crest, thin where the path to the door goes, bent the way of the wind.
 for(let i=0;i<(low?70:250);i++){const a=r()*2*PI,q=Math.sqrt(r()),x=6.2*q*cos(a),z=2.42*q*sin(a);if(x>X0-.15&&x<X1+.2&&z>Z0-.2&&z<Z1+.12||x>-2.9&&x<2.6&&z>.6||x>2.4&&z>-.35&&z<1.95&&x<6.0)continue;const c=noise(x*1.1,8,z*1.1);if(c<.40&&i%4)continue;l.tuft('dune',x,bank(x,z)-.03,z,.42+.30*c,.42+.40*c*r(),3,{sway:.7,tint:C([0xd5cfa2,0xc6c795,0xe2d6ac][i%3])})}
 tuftsAlong(g,'dune',low?10:34,t=>{const a=2*PI*t;return [6.45*cos(a),2.55*sin(a)]},.40,.34,{gap:.5,tint:C(0xd8d2a8)})
}

// ---- the stage of the bird watchers
const Y=4.52,D0=-.55,D1=2.55,B0=-1.42,B1=1.28
const lookout=(g:G)=>{
 const {k,l,r}=g,low=k.low,larch=[0xa39a8a,0x948b7c,0xada392,0x8a8174].map(c=>M('wood',c,{rough:.95,wear:.8})),fresh=M('oak',0xc29a62,{wear:.2}),post=M('oak',0x8f8574,{rough:.95,wear:.9}),grey=(i:number,s=1)=>larch[floor(4*noise(i*3.7,s,5))%4]
 sand(g,4.72,2.72,.22,(x,z)=>.5*step(.9,.1,hypot(x+4.4,z-.9)))
 const old=([x,y,z]:P3,n:P3):P3=>{const a=noise(x*5,y*5,z*5),t=.76+.42*a,f=step(.9,0,y);return blend(blend([t,t,t*.98],[.62,.70,.50],.5*step(.5,.9,n[1])*noise(x*2,y,z*2)),[.52,.55,.44],.6*f)}
 aged(k,()=>{
  // Four posts that lean towards each other, crosses that were bolted on after the storm.
  const leg=(sx:number,sz:number,t:number):P3=>[(D0+D1)/2+sx*((D1-D0)/2+.36-.44*t),Y*t,(B0+B1)/2+sz*((B1-B0)/2+.34-.42*t)];for(const a of [-1,1])for(const b of [-1,1])k.rod(post,[leg(a,b,0)[0],-.1,leg(a,b,0)[2]],leg(a,b,1),.115,.100,low?6:10)
  const brace=(a:P3,b:P3,m=post)=>{const d=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);k.rod(m,[a[0]-(b[0]-a[0])/d*.15,a[1]-(b[1]-a[1])/d*.15,a[2]-(b[2]-a[2])/d*.15],[b[0]+(b[0]-a[0])/d*.15,b[1]+(b[1]-a[1])/d*.15,b[2]+(b[2]-a[2])/d*.15],.052,.048,low?4:7)}
  for(const s of [-1,1]){brace(leg(-1,s,.10),leg(1,s,.52));if(!(s>0&&low))brace(leg(1,s,.10),leg(-1,s,.52),s>0?fresh:post);brace(leg(-1,s,.55),leg(1,s,.55));brace(leg(-1,s,.60),leg(0,s,.97));brace(leg(1,s,.60),leg(0,s,.97))}for(const s of [-1,1]){brace(leg(s,-1,.10),leg(s,1,.52));brace(leg(s,-1,.55),leg(s,1,.55));if(!low)brace(leg(s,1,.10),leg(s,-1,.52))}
  // The deck, its rail, the wall against the wind with a slot at the height of the eye.
  for(const z of [B0+.12,(B0+B1)/2,B1-.12])k.box(post,(D0+D1)/2,Y-.10,z,D1-D0+.24,.19,.085);const n=low?7:20;for(let i=0;i<n;i++)k.box(i===13?fresh:grey(i),D0-.06+(i+.5)*(D1-D0+.12)/n,Y+.012,(B0+B1)/2+.02*(r()-.5),(D1-D0+.12)/n-.012,.034,B1-B0+.22+.04*r(),{b:0})
  for(const [x,z] of [[D0,B1],[D1,B1],[(D0+D1)/2,B1],[D1,(B0+B1)/2]] as P2[])k.box(post,x,Y+.52,z,.085,1.10,.085);for(const y of [.36,.70])k.box(grey(y*9),(D0+D1)/2,Y+y,B1+.05,D1-D0+.16,.10,.030);k.box(grey(7),(D0+D1)/2,Y+1.08,B1+.01,D1-D0+.24,.036,.17);for(const y of [.36,.70])k.box(grey(y*11),D1+.05,Y+y,(B0+B1)/2,.030,.10,B1-B0+.1);k.box(grey(3),D1+.01,Y+1.08,(B0+B1)/2,.17,.036,B1-B0+.2)
  for(const [x,h] of [[D0,2.52],[(D0+D1)/2,2.54],[D1,2.50]])k.box(post,x,Y+h/2,B0,.10,h,.10);for(const x of [D0,D1])k.box(post,x,Y+1.08,-.18,.09,2.16,.09)
  for(let i=0;i<(low?5:14);i++){const y=Y+.12+i*(low?.44:.158);if(y>Y+1.26&&y<Y+1.60)continue;k.box(grey(i,3),(D0+D1)/2,y,B0-.065,D1-D0+.16,low?.40:.150,.026,{rx:.07,b:0});k.box(grey(i,6),D0-.06,y,-.80,.026,low?.40:.150,1.30,{rz:.07,b:0})}
  // A lean-to of boards keeps the rain off the book.
  for(let i=0;i<(low?5:15);i++)k.box(grey(i,8),D0-.22+(i+.5)*(D1-D0+.44)/(low?5:15),Y+2.40+(i%2?.018:0),-.80,(D1-D0+.44)/(low?5:15)+.012,.024,1.74,{rx:.21,b:0});k.box(post,(D0+D1)/2,Y+2.12,-.18,D1-D0+.3,.13,.07);k.box(post,(D0+D1)/2,Y+2.49,B0,D1-D0+.3,.13,.07)
  // The stair in two flights with a step to breathe on. The fourth tread is new, the tenth has worn hollow.
  const flight=(x0:number,y0:number,x1:number,y1:number,n:number,from:number)=>{const z=.42;for(const s of [-1,1])k.beam(post,[x0-.10,y0-.10],[x1,y1-.10],z+s*.46,.21,.050);for(let i=1;i<=n;i++){const t=i/n,q=from+i;k.box(q===4?fresh:grey(q,2),x0+(x1-x0)*(t-.5/n),y0+(y1-y0)*t-.02,z,.27,.040,.88,{rz:q===10?.03:0,b:0})}for(const s of [-1,1]){k.beam(grey(from+s,4),[x0,y0+.96],[x1,y1+.96],z+s*.50,.095,.036);if(!low)k.beam(grey(from+s,5),[x0,y0+.52],[x1,y1+.52],z+s*.50,.080,.026);for(const t of [.03,.97])k.box(post,x0+(x1-x0)*t,y0+(y1-y0)*t+.42,z+s*.47,.08,1.16,.07)}}
  flight(-4.55,.06,-2.85,2.02,9,0);flight(-2.05,2.02,D0-.05,Y,12,9);for(let i=0;i<(low?2:5);i++)k.box(grey(i,9),-2.85+(i+.5)*.80/(low?2:5),2.02,.42,.80/(low?2:5)-.01,.040,1.02,{b:0});for(const x of [-2.78,-2.12])for(const s of [-1,1])k.rod(post,[x-.04,-.05,.42+s*.55],[x,2.02,.42+s*.45],.065,.060,low?5:8);for(const s of [-1,1])for(const y of [.52,.96])k.box(grey(y*5,s+3),-2.45,2.02+y,.42+s*.50,.84,.085,.032);if(!low)k.rod(post,[-2.75,.3,-.02],[-2.15,1.8,-.02],.035,.035,6)
 },old)
 // Two telescopes on their legs, a bench with a rug, a flask, the book under a stone.
 k.box(M('oak',0x9a8a70,{wear:.7}),1.05,Y+.45,-.42,2.3,.045,.30);for(const x of [.1,2.0])k.box(post,x,Y+.23,-.42,.07,.42,.26);k.in(1.62,Y+.482,-.42,()=>k.skin(M('canvas',0x7a3f35,{rough:1,wear:.4}),low?2:6,low?2:6,(u,v)=>[(u-.5)*.55,.006-(v>.8?(v-.8)*1.5:0),(v-.5)*.36+(v>.8?-.03:0)],{t:.012}))
 const scope=(x:number,z:number,ry:number,up:number,c:number)=>k.in(x,Y+.03,z,()=>{const m=M('glaze',c,{rough:.5,wear:.5}),b=M('zinc',0x2a2d2e,{rough:.5,metal:.4,wear:.6});for(let i=0;i<3;i++){const a=i*2*PI/3+.5;k.rod(b,[.36*cos(a),0,.36*sin(a)],[.03*cos(a),1.02,.03*sin(a)],.013,.016,low?4:6)}k.rod(b,[0,.9,0],[0,1.13,0],.022,.022,6);k.in(0,1.19,0,()=>{k.turn(m,[[0,-.24],[.030,-.24],[.034,-.10],[.046,.04],[.050,.20],[.058,.21],[.058,.34],[.050,.34],[.045,.30],[0,.30]],0,0,0,{n:low?7:14,rx:PI/2});k.rod(b,[0,.02,-.20],[0,.075,-.32],.022,.026,7)},{rx:-up})},{ry})
 scope(.42,.32,.30,.10,0x3d4a3c);scope(1.72,.30,-.42,.16,0x20262a)
 if(!low){k.turn(M('glaze',0x2f5a4c,{rough:.3,wear:.4}),[[.042,0],[.042,.21],[.034,.225],[.036,.29],[0,.295]],.95,Y+.472,-.45,{n:12});k.box(M('canvas',0x6a5a40,{rough:1}),.9,Y+.26,-1.15,.34,.42,.20,{b:.06,ry:.2});k.box(M('canvas',0x4f5c48,{rough:1}),.88,Y+.24,-1.03,.22,.20,.10,{b:.04,ry:.2})}
 // The board: what came past today, in chalk, with yesterday still under it.
 k.in(2.92,0,1.72,()=>{for(const x of [-.58,.58])k.rod(post,[x,-.1,0],[x*1.0,1.98,-.02],.055,.050,low?5:9);k.box(M('stone',0x23282a,{rough:.95,wear:0}),0,1.32,.03,1.08,1.02,.028);for(const y of [.80,1.84])k.box(M('oak',0x8a6a44,{wear:.7}),0,y,.045,1.18,.055,.05);for(const x of [-.56,.56])k.box(M('oak',0x8a6a44,{wear:.7}),x,1.32,.045,.055,1.02,.05);k.box(post,0,1.93,.02,1.34,.045,.24,{rx:.18});k.box(M('oak',0x8a6a44,{wear:.7}),.1,.79,.085,.5,.02,.06)
  const chalk=M('plaster',0xe4e6e0,{rough:1,wear:.5}),faint=M('plaster',0x343b3e,{rough:1,wear:0});if(low){k.box(chalk,-.08,1.70,.048,.50,.045,.002);for(let i=0;i<4;i++)k.box(chalk,-.22+.03*(i%2),1.52-.165*i,.048,.46-.09*(i%3),.030,.002);for(let i=0;i<4;i++)k.box(chalk,.36,1.52-.165*i,.048,.16+.04*(i%2),.030,.002);return}
  k.in(-.02,1.655,.046,()=>year(k,chalk,'IDAG',0,0,.002,.115,.10),{rz:.02});for(const [i,[a,b]] of ([['GLADA','14'],['BIVRAK','212'],['RINGDUVA','3120'],['TORNFALK','6']] as const).entries()){k.in(-.18-.012*(8-a.length)*2.6,1.485-.165*i,.046,()=>year(k,chalk,a,0,0,.002,.074,.10),{rz:.012*(i%3-1)});k.in(.38,1.487-.165*i,.046,()=>year(k,chalk,b,0,0,.002,.080,.10),{rz:-.02+.015*i})}
  k.box(faint,.10,1.405,.0448,.7,.06,.0006,{rz:.05});k.box(faint,-.2,1.07,.0448,.5,.07,.0006,{rz:-.07});k.rod(chalk,[.12,.815,.085],[.17,.815,.09],.007,.006,5);k.box(M('canvas',0x9a9a92,{rough:1}),-.05,.82,.085,.12,.045,.05)
 },{ry:-.16})
 // A box for the pied flycatcher on the leg, a bicycle that was only leaned there, roses that no wind can hurt.
 k.in(D0-.14,2.55,B1+.20,()=>{k.box(larch[1],0,0,0,.16,.26,.15);k.box(larch[3],0,.145,.02,.21,.022,.22,{rx:.22});k.rod(M('wood',0x0d0c0b,{wear:0}),[0,.05,.07],[0,.05,.081],.019,.019,8)},{rz:.03})
 {const was=k.fine;if(!low)k.fine=.5;k.in(1.15,.16,1.92,()=>bicycle(0x3f5a4a,0x9a8358)(g),{ry:.12,rx:-.12});k.fine=was}
 thicket(g,0,0,[[-3.55,.52,-1.15,.85,.55,.72],[-2.35,.62,-1.45,.80,.66,.70],[-1.25,.45,-1.95,.70,.48,.55],[3.35,.50,-1.25,.62,.52,.62]],'rose','roses',[0xc9407a,0xd6588c,0xb83068],{size:.21,head:.105,leaf:20,bloom:5,shade:.35,stems:3,tint:0xc4d69a})
 if(!low)for(let i=0;i<34;i++){const a=i*2.39996,q=i%3,c=[[-3.55,.60,-1.15,.80,.60],[-2.35,.72,-1.45,.76,.62],[3.35,.58,-1.25,.60,.56]][q],v=.1+.8*noise(i,3,1);k.ball(M('glaze',0xc4471f,{rough:.35,wear:0}),c[0]+c[3]*.98*cos(a)*Math.sqrt(1-v*v),c[1]+.48*v,c[2]+c[4]*sin(a)*Math.sqrt(1-v*v),[.017,.015,.017],5)}
 for(let i=0;i<(low?46:170);i++){const a=r()*2*PI,q=Math.sqrt(r()),x=4.35*q*cos(a),z=2.35*q*sin(a);if(x<-3.7&&z>-.3&&z<1.8||hypot(x-2.9,z-2.0)<.75||x>.2&&x<2.2&&z>1.55)continue;if(noise(x*1.1,8,z*1.1)<.42&&i%3)continue;l.tuft('dune',x,bank(x,z,4.72,2.72,.22)-.03,z,.40+.2*r(),.36+.34*r(),3,{sway:.7,tint:C([0xd5cfa2,0xbfc48e,0xe2d6ac][i%3])})}
}
export const falsterbo:readonly Isle[]=[
 {name:"The fisherman's hut",out:true,feet:[[-4.7,0,2.5,5],[-2.0,0,3.2,6],[1.6,0,3.2,6],[4.6,0,2.7,5]],grown:[[-5.0,-.7,6.4,6.8,'pine0']],build:manned((g:G)=>{hut(g);g.k.in(-1.45,.30,1.55,()=>dog(0x3a3028,0xd9cdb8,false)(g),{ry:.5})},[3.62,1.78,PI*.93,28],[.98,1.42,.25,27,.36])},
 {name:'The lookout',out:true,feet:[[-2.2,0,2.9,4],[1.35,0,3.4,8]],build:manned(lookout,[.42,-.42,.30,5,Y],[1.72,-.42,-.42,9,Y],[2.35,2.35,PI-.25,3])}
]
