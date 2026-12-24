// Tokyo, the riding park in Setagaya. Quiet perfection: two long low halls of
// cypress under deep eaves, every rafter end painted white. A two-storied gate
// stands at the end of the centre line, a tower of five roofs beside it, walls
// of white plaster with caps of tile, raked gravel nobody has stepped on. Very
// far, over the towers of the city, the white mountain.
import * as T from 'three'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {ridge as hills,stand as far} from './behind'
import {Body,along,type P3} from './body'
import {Face,membrane,plan,towers,type Tier} from './joinery'
import {P,begin,flank,type Work} from './parts'
import type {Setting} from './places'
import {aired,ripple,summit} from './sward'
import {paint,settle,shelter} from './surfaces'

const {sin,cos,PI,abs,hypot,max,min,pow,round,floor,exp}=Math
type M=T.Material
const hinoki=()=>paint('timber',0xb0804f),cedar=()=>paint('timber',0x7c5638),old=()=>paint('timber',0x64442f),plaster=()=>paint('render',0xf6f2e8),tile=()=>paint('stone',0x59626a),dark=()=>paint('stone',0x3c444b),chalk=()=>paint('render',0xfbf8ef),granite=()=>paint('stone',0xb7b2a6),bronze=()=>paint('zinc',0x7d8f78),bark=()=>paint('timber',0x6f5d4b)

// ---------------------------------------------------------------- roofs
// A skirt of roof round a rectangle, w and d half its width and depth at the
// eave, w1 and d1 where it ends. The slope sags a little and the corners lift.
type Skirt={w:number,d:number,w1:number,d1:number,v:number,rise:number,lift:number,low:boolean,gap?:number,raft?:number,wood?:M,cover?:M,rib?:M,thick?:number,from?:number}
export function skirt(f:Face,o:Skirt){
 const {b}=f,{low}=o,k=o.thick??.2,wood=o.wood??cedar(),cover=o.cover??dark(),rib=o.rib??tile()
 for(let s=0;s<4;s++){
  const g=new Face(b,f.x,f.y,f.z,f.yaw+s*PI/2),[W,D,W1,D1]=s%2?[o.d,o.w,o.d1,o.w1]:[o.w,o.d,o.w1,o.d1],span=min(W,D)*.55
  const P=(u:number,t:number,q=0):P3=>{const hw=W+(W1-W)*t,near=max(0,1-(1-abs(u))*W/span);return g.at(u*hw,o.v+o.rise*(.74*t+.26*t*t)+o.lift*near**2.6*(1-t)**1.7+q,D+(D1-D)*t)}
  const nu=low?8:20,nv=low?2:5;membrane(b,cover,(u,v)=>P(2*u-1,v),nu,nv,false,'v');membrane(b,wood,(u,v)=>P(1-2*u,v,-k),nu,low?1:3,false,'v')
  // The eave in two layers, tile over a pale board.
  for(let i=0;i<nu;i++){const a=-1+2*i/nu,c=-1+2*(i+1)/nu;b.quad(chalk(),P(a,0,-k),P(c,0,-k),P(c,0,-k*.45),P(a,0,-k*.45));b.quad(rib,P(a,0,-k*.45),P(c,0,-k*.45),P(c,0,.02),P(a,0,.02))}
  // Round tiles run down the slope and end at the hip.
  const n=max(2,round(2*W/(o.gap??(low?1.5:.6))));for(let i=1;i<n;i++){const x=-W+2*W*i/n,e=min(1,(W-abs(x))/max(.01,W-W1));if(e<.06)continue;const N=low?2:4;b.pipe(rib,Array.from({length:N+1},(_,j)=>{const t=e*j/N;return P(x/(W+(W1-W)*t),t,.05)}),.095,low?3:5)}
  // Rafters, their ends white against the shade.
  const m=max(2,round(2*W/(o.raft??(low?1.6:.55))));for(let i=1;i<m;i++){const x=-W+2*W*i/m,e=min(.96,(W-abs(x))/max(.01,W-W1));if(e<.1)continue;const p=P(x/W,.02,-k-.1),q=P(x/(W+(W1-W)*e),e,-k-.1);b.bar(wood,p,q,.12,.16,false);const [u,v]=[x,p[1]-g.y];g.box(chalk(),u-.075,u+.075,v-.1,v+.08,D-.04,D-.005,'klrtb')}
  // The hip stands proud and turns up at its end.
  const h=Array.from({length:low?4:7},(_,j)=>P(1-1e-4,1-j/(low?3:6),.16));const e=h[h.length-1],c=g.at(0,0,0),l=hypot(e[0]-c[0],e[2]-c[2]);b.pipe(rib,[...h,[e[0]+(e[0]-c[0])/l*.35,e[1]+.42,e[2]+(e[2]-c[2])/l*.35]],.17,low?4:6,.13)
 }
}
// Hip below, gable above: the roof of every hall that matters.
export function irimoya(f:Face,o:{w:number,d:number,v:number,rise:number,lift:number,low:boolean,q?:number,gap?:number,raft?:number,wood?:M,fin?:boolean}){
 const {b}=f,{low}=o,q=o.q??o.d*.52,w1=o.w-q,d1=o.d-q,r1=o.rise*.36,r2=o.rise-r1,W=w1+.75,wood=o.wood??cedar();skirt(f,{w:o.w,d:o.d,w1,d1,v:o.v,rise:r1,lift:o.lift,low,gap:o.gap,raft:o.raft,wood})
 const y=o.v+r1,S=(u:number,t:number,s:number,k=0):P3=>f.at(s*u*W,y+r2*(.82*t+.18*t*t)+k+.35*abs(u)**6*(1-t*.4),s*d1*1.05*(1-t))
 for(const s of [-1,1]){membrane(b,dark(),(u,v)=>S(2*u-1,v,s),low?4:12,low?2:5,false,'v');membrane(b,wood,(u,v)=>S(1-2*u,v,s,-.22),4,2,false,'v');const n=round(2*W/(o.gap??(low?1.5:.6)));for(let i=0;i<=n;i++)b.pipe(tile(),[0,.5,1].map(t=>S(-1+2*i/n,t,s,.05)),.095,low?3:5)
  for(const e of [-1,1]){b.bar(wood,S(e,0,s,-.3),S(e,1,s,-.3),.1,.5);b.bar(chalk(),S(e,0,s,-.6),S(e,1,s,-.6),.07,.1)}}
 // The gable: white plaster behind a grid of timber, a carved pendant at the top.
 for(const s of [-1,1]){const g=f.turned(s*(w1-.25),0,0,s*PI/2);b.tri(plaster(),g.at(-d1,y,0),g.at(d1,y,0),g.at(0,y+r2*.92,0));const n=low?3:7;for(let i=1;i<n;i++){const u=-d1+2*d1*i/n,h=r2*.9*(1-abs(u)/d1);g.box(wood,u-.07,u+.07,y,y+h,0,.1,'ktb')}for(const t of [.05,.38])g.box(wood,-d1*(1-t),d1*(1-t),y+r2*t*.9,y+r2*t*.9+.18,.02,.14,'k');b.turn(wood,...((p:P3)=>[p[0],p[2]] as [number,number])(g.at(0,0,.85)),[[.05,y+r2-1.5],[.34,y+r2-1.1],[.2,y+r2-.5]],6)}
 // Ridge of stacked tiles; its ends rise into a tail.
 const t=y+r2;f.box(tile(),-W,W,t-.1,t+.62,-.26,.26,'b');f.box(dark(),-W-.12,W+.12,t+.62,t+.78,-.36,.36);for(const s of [-1,1]){f.box(tile(),s*W-.2,s*W+.2,t-.35,t+1.05,-.42,.42);if(o.fin)b.pipe(bronze(),[f.at(s*(W-.2),t+.7,0),f.at(s*(W+.15),t+1.5,0),f.at(s*(W-.15),t+2.3,0),f.at(s*(W-.9),t+2.75,0)],.36,low?5:8,.06)}
}
// Arms of timber step out over a pillar, each carried by a small square block.
function cluster(f:Face,u:number,v:number,o:number,s:number,m:M){
 for(let j=0;j<3;j++){const y=v+j*.44*s,l=(.5+.52*j)*s,a=(.5+.26*j)*s;f.box(m,u-.13*s,u+.13*s,y,y+.26*s,o-.2,o+l,'k');f.box(chalk(),u-.1*s,u+.1*s,y+.03*s,y+.23*s,o+l,o+l+.012,'klrtb');f.box(m,u-a,u+a,y+.02*s,y+.24*s,o+l-.42*s,o+l-.18*s);for(const e of [-1,0,1])f.box(m,u+e*(a-.14*s)-.14*s,u+e*(a-.14*s)+.14*s,y+.26*s,y+.42*s,o+l-.45*s,o+l-.15*s,'tb')}
}
// One storey of a hall: pillars, ties, white panels, doors in the middle, bars in the windows.
function storey(f:Face,o:{w:number,d:number,v0:number,v1:number,n:number,m:number,wood:M,low:boolean,s?:number,open?:boolean}){
 const {b}=f,{v0,v1,wood,low}=o,h=v1-v0,s=o.s??1
 for(let i=0;i<4;i++){const [W,D,n]=i%2?[o.d,o.w,o.m]:[o.w,o.d,o.n],g=new Face(b,f.x,f.y,f.z,f.yaw+i*PI/2),w=2*W/n
  for(let j=0;j<=n;j++){const u=-W+j*w,p=g.at(u,0,D);b.turn(wood,p[0],p[2],[[.27*s,f.y+v0],[.25*s,f.y+v1]],low?6:10);if(!o.open||h<4)cluster(g,u,v1-.05,D,s,wood);else cluster(g,u,v1-.05,D,s,wood);if(j<n){const c=u+w/2;if(o.open)continue
   g.sheet(plaster(),u,v0,u+w,v1,D-.02);const door=abs(j-(n-1)/2)<.6;if(door){g.box(wood,u+.3,u+w-.3,v0+.1,v0+h*.72,D,D+.07,'k');for(const e of [-1,1])for(let q=0;q<4;q++)g.box(old(),c+e*w*.2-w*.15,c+e*w*.2+w*.15,v0+.3+q*h*.17,v0+.42+q*h*.17+.02,D+.07,D+.1,'k')}else{g.box(paint('timber',0x3d4a3c),c-w*.3,c+w*.3,v0+h*.3,v0+h*.68,D,D+.03,'k');if(!low)for(let q=0;q<9;q++)g.box(paint('timber',0x5d7358),c-w*.28+q*w*.07-.035,c-w*.28+q*w*.07+.035,v0+h*.3,v0+h*.68,D+.03,D+.09,'ktb')}}}
  for(const [y,t] of [[v0+.16,.3],[v0+h*.24,.2],[v0+h*.74,.24],[v1-.2,.34]])if(!o.open||y>v0+h*.6)g.box(wood,-W-.3,W+.3,y-t/2,y+t/2,D-.12,D+.16)}
}
function gallery(f:Face,w:number,d:number,v:number,low:boolean,wood:M){f.box(wood,-w,w,v-.3,v,-d,d);for(let i=0;i<4;i++){const [W,D]=i%2?[d,w]:[w,d],g=new Face(f.b,f.x,f.y,f.z,f.yaw+i*PI/2);for(const [y,t] of [[.35,.09],[.68,.09],[1.0,.13]])g.box(wood,-W-.35,W+.35,v+y-t/2,v+y+t/2,D-.16,D-.03);const n=max(2,round(2*W/(low?3:1.6)));for(let j=0;j<=n;j++)g.box(wood,-W+j*2*W/n-.07,-W+j*2*W/n+.07,v,v+1,D-.17,D-.02,'b')}}

// ---------------------------------------------------------------- the halls
// Shingles of cypress bark, forty layers to a hand's breadth at the eave. The
// slope is almost straight; only its last three metres lift.
const eave=-1.7,top=-11,tail=-20.2,L0=59.4
const roofAt=(x:number,z:number)=>{const front=z>top,t=min(1,front?(z-top)/(eave-top):(top-z)/(top-tail)),lift=1.25*pow(max(0,(abs(x)-46)/(L0-46)),2.4);return 15.3-6.1*(1-pow(1-t,1.32))+lift*t*t}
// In the middle the eave swells like a bow drawn halfway.
const bow=(x:number)=>{const t=min(1,abs(x)/8.4);return 2.5*pow(.5+.5*cos(PI*t),1.15)+.32*exp(-pow((t-.96)/.12,2))}
const shade=(half:number)=>shelter([9.4,eave],[1.6,-3.3],-18.2,half,(x,z)=>roofAt(x,z)-.4)
function stand(m:Making){
 const half=57.75,low=m.low,{k,end}=begin(m,shade(half),2503+m.side),{b}=k,W=hinoki(),B=bark(),E=paint('timber',0xc79c68),U=paint('timber',0xc39a69),at=(x:number,z:number,o=0):P3=>[x,roofAt(x,z)+o,z],nx=low?16:44
 for(const [z0,z1,n] of [[eave,top,low?3:9],[top,tail,low?2:5]] as [number,number,number][]){membrane(b,B,(u,v)=>at(-L0+2*L0*u,z0+(z1-z0)*v),nx,n,false,'u');membrane(b,U,(u,v)=>at(L0-2*L0*u,z0+(z1-z0)*v,-.42),nx,n,false,'v')
  // Courses of bark show as fine steps.
  if(!low)for(let j=1;j<16;j++){const z=z0+(z1-z0)*j/16;for(let i=0;i<20;i++)b.bar(j%4?B:paint('timber',0x5f4e3e),at(-L0+2*L0*i/20,z,.02),at(-L0+2*L0*(i+1)/20,z,.02),.1,.07,false)}}
 for(let i=0;i<nx;i++){const x=-L0+2*L0*i/nx,X=-L0+2*L0*(i+1)/nx;for(const [z,s] of [[eave,1],[tail,-1]]){const [p,q]=s>0?[x,X]:[X,x];b.quad(E,at(p,z,-.42),at(q,z,-.42),at(q,z,-.28),at(p,z,-.28),[1,0,0]);b.quad(paint('timber',0x4e3f32),at(p,z,-.28),at(q,z,-.28),at(q,z,0),at(p,z,0),[1,0,0])}}
 for(const s of [-1,1])for(const [z0,z1] of [[eave,top],[top,tail]])for(let j=0;j<6;j++){const a=at(s*L0,z0+(z1-z0)*j/6,-.2),c=at(s*L0,z0+(z1-z0)*(j+1)/6,-.2);b.bar(E,a,c,.16,.5,false);b.bar(paint('timber',0x4e3f32),[a[0],a[1]+.3,a[2]],[c[0],c[1]+.3,c[2]],.22,.16,false)}
 // Two rows of rafters, the lower one shorter. Their ends are white.
 for(let i=0,n=low?70:206;i<=n;i++){const x=-half+2*half*i/n;b.bar(W,at(x,eave-.22,-.53),at(x,-10,-.53),.11,.17,false);b.slab(chalk(),x,roofAt(x,eave-.22)-.53,eave-.215,.11,.17,.02,'klrtb');if(!low){b.bar(W,at(x,eave-1.25,-.74),at(x,-8,-.74),.12,.18,false);b.slab(chalk(),x,roofAt(x,eave-1.25)-.74,eave-1.245,.12,.18,.02,'klrtb')}}
 // Round pillars on stones, arms that carry the eave, one tie from end to end.
 const n=11,y=8.35;for(let i=0;i<=n;i++){const x=-half+2*half*i/n,z=-3.05,f=new Face(b,x,0,z);b.turn(granite(),x,z,[[.55,0],[.55,.18],[.36,.3]],low?8:14);b.turn(W,x,z,[[.27,.28],[.26,4],[.24,y]],low?8:14);cluster(f,0,y-.1,0,.78,W);b.bar(W,[x,y+.2,z],[x,y+.2,-18],.26,.42);b.bar(W,[x,y+.4,top],[x,14.4,top],.24,.24);b.slab(W,x,(y+5.06)/2,-11.45,.26,y-5.06,.26,'tb');for(const s of [-1,1])b.bar(W,[x,y+.5,top+s*5.6],[x,roofAt(x,top+s*2.4)-.85,top+s*2.4],.18,.22);b.turn(W,x,-17.9,[[.24,0],[.24,y+1.2]],low?6:10)}
 for(const [z,v,h] of [[-3.05,y-.22,.42],[-3.05,y+.98,.26],[top,14.5,.4],[-6.4,11.3,.26],[-15.4,11.1,.26]])b.slab(W,0,v,z,2*half+1.2,h,.26,'',[1,0,0])
 // The bow over the middle: a roof of its own that runs back into the slope.
 {const N=low?12:28,Y=(x:number)=>roofAt(x,eave)+bow(x)+.15,p=(u:number,v:number,o:number):P3=>{const x=-8.4+16.8*u,y=Y(x)+o;let z=eave+1.3;const far=(()=>{let q=eave;while(q>top&&roofAt(x,q)<y-.02)q-=.3;return q})();z+=(far-z)*v;return [x,y,z]};membrane(b,B,(u,v)=>p(u,v,.3),N,low?2:4,false,'u');membrane(b,U,(u,v)=>p(1-u,v,-.05),N,2,false,'v');for(let i=0;i<N;i++){const a=p(i/N,0,0),c=p((i+1)/N,0,0);b.bar(E,a,c,.2,.5,false);b.bar(paint('timber',0x4e3f32),[a[0],a[1]+.3,a[2]+.03],[c[0],c[1]+.3,c[2]+.03],.3,.14,false);const t=8.9;b.quad(plaster(),[a[0],t,eave+.5],[c[0],t,eave+.5],[c[0],max(t,c[1]-.2),eave+.5],[a[0],max(t,a[1]-.2),eave+.5])}
  // A frog's leg strut and a boss of gilt bronze on the white.
  for(const s of [-1,1])b.pipe(W,[[0,10.7,eave+.62],[s*.8,10.55,eave+.62],[s*1.7,9.6,eave+.62],[s*2.5,9.2,eave+.62]],.17,6);b.turn(paint('zinc',0xd2a34a),0,eave+.75,[[.02,10.0],[.3,10.1],[.36,10.4],[.3,10.7],[.02,10.8]],low?8:14);b.slab(W,0,9.0,eave+.6,15.4,.36,.34,'',[1,0,0])}
 // White curtains hang under the tie, knotted at the pillars. The mark on them is ours: a horseshoe in a ring.
 const pic=k.print.face('maku',512,128,(c,w,h)=>{c.fillStyle='#f6f2e6';c.fillRect(0,0,w,h);c.fillStyle='#26324f';c.fillRect(0,h*.86,w,h*.14);for(const x of [.2,.5,.8]){c.save();c.translate(w*x,h*.43);c.fillStyle=c.strokeStyle='#26324f';c.lineWidth=5;c.beginPath();c.arc(0,0,37,0,7);c.stroke();c.lineWidth=12;c.beginPath();c.arc(0,-2,20,PI*.78,PI*2.22);c.stroke();c.restore()}})
 for(let i=0;i<n;i++){const x0=-half+2*half*i/n+.34,x1=x0+2*half/n-.68,N=low?6:14;for(let j=0;j<N;j++){const a=j/N,c=(j+1)/N,h=(t:number)=>1.0-.42*pow(abs(2*t-1),5),z=(t:number)=>-2.86+.07*sin(t*31+i),q=(t:number,v:number):P3=>[x0+(x1-x0)*t,y-.44-h(t)*v,z(t)],P4:P3[]=[q(a,1),q(c,1),q(c,0),q(a,0)],uv=([[a,0],[c,0],[c,1],[a,1]] as [number,number][]).map(([u,v])=>[pic[0]+(pic[2]-pic[0])*u,pic[1]+(pic[3]-pic[1])*v] as [number,number]);k.print.poly(P4,uv);k.print.poly([...P4].reverse(),[...uv].reverse())}}
 // White panels and paper screens close the walk behind the last row.
 const f=new Face(b,0,0,-18.1),o=new Face(b,0,0,-18.5,PI),v0=6.96;f.sheet(plaster(),-half,v0,half,11.2);o.sheet(plaster(),-half,0,half,11.2);for(const [q,g] of [[f,v0],[o,.3]] as [Face,number][]){for(let i=0,c=33;i<=c;i++)q.box(W,-half+2*half*i/c-.09,-half+2*half*i/c+.09,g,11.2,0,.09,'ktb');for(const v of [g+.12,v0+1.0,v0+2.55])q.box(W,-half,half,v-.09,v+.09,0,.11,'k')}
 for(let i=0;i<33;i++){if(i%3===1)continue;const u=-half+(i+.5)*2*half/33;f.box(paint('canvas',0xfff6df),u-1.5,u+1.5,v0+1.1,v0+2.45,.0,.02,'k');if(!low){for(let j=-3;j<=3;j++)f.box(W,u+j*.44-.02,u+j*.44+.02,v0+1.1,v0+2.45,.02,.05,'ktb');for(const v of [1.55,2.0])f.box(W,u-1.5,u+1.5,v0+v-.02,v0+v+.02,.02,.05,'klr')}}
 b.slab(paint('timber',0xb99468),0,v0-.12,-16.75,2*half,.24,2.8,'',[1,0,0]);for(const s of [-1,1]){flank(b,s*half,s,[[-3.25,2],[-3.7,2],[-15.4,v0+.6],[-15.41,v0]],-18.5,plaster());const g=new Face(b,s*half,0,top,s*PI/2),N=low?6:14;for(let i=0;i<N;i++){const a=-7.2+14.6*i/N,c=-7.2+14.6*(i+1)/N,h=(u:number)=>roofAt(half,top-s*u)-.8;g.b.quad(plaster(),g.at(a,y+.4,0),g.at(c,y+.4,0),g.at(c,max(y+.4,h(c)),0),g.at(a,max(y+.4,h(a)),0))}for(const u of [-5.4,-2.7,0,2.7,5.4])g.box(W,u-.1,u+.1,y+.4,roofAt(half,top-s*u)-.7,0,.1,'ktb');g.box(W,-7.4,7.6,y+.2,y+.6,-.1,.16);g.box(W,-5,5,y+2.7,y+2.95,.02,.14,'k')}
 // The ridge: a box of cedar with a cap, seven bosses along it.
 b.slab(paint('timber',0x54463a),0,15.62,top,2*L0-3,.72,.62,'b',[1,0,0]);b.slab(tile(),0,16.06,top,2*L0-2.4,.2,.95,'',[1,0,0]);for(let i=0;i<7;i++)b.slab(paint('zinc',0xd2a34a),-51+i*17,15.66,top+.33,.42,.42,.05,'k')
 b.pipe(paint('zinc',0x8a7a5e),[[-L0,roofAt(L0,eave)-.5,eave+.12],[-46,9.1-.35,eave+.12],[46,9.1-.35,eave+.12],[L0,roofAt(L0,eave)-.5,eave+.12]],.07,low?4:6)
 for(let i=0,c=low?14:50;i<c;i++)k.person((k.r()-.5)*2*(half-2),v0,-15.8-1.2*k.r(),false)
 return end()
}

// ---------------------------------------------------------------- gate and tower
// The gate: five bays, the middle three open, a hall of prayer above them that
// here holds the drums of the show. A second roof runs round its waist.
function gate(root:T.Object3D,x:number,z:number,s:number,low:boolean){
 const b=new Body(),f=new Face(b,0,0,0),W=paint('timber',0x74503a),w=13.4,d=5.4;for(let i=0;i<4;i++)f.box(granite(),-w-3.2-i*.5,w+3.2+i*.5,1.15-(i+1)*.3-(i===3?.6:0),1.2-i*.3,-d-3-i*.5,d+3+i*.5,'b')
 storey(f,{w,d,v0:1.2,v1:8.4,n:5,m:2,wood:W,low,s:1.35,open:true});for(const u of [-1,1]){f.box(plaster(),u*(w*.6)-.0-(u<0?w*.4:0),u*(w*.6)+(u>0?w*.4:0),1.2,7.8,-.15,.15);for(const q of [.6,1])f.box(W,u*w*q-.3,u*w*q+.3,1.2,8.6,-.35,.35);for(const v of [2,5,7.7])f.box(W,min(u*w*.6,u*w),max(u*w*.6,u*w),v-.18,v+.18,-.24,.24)}
 for(const u of [-w*.2,w*.2,-w*.6,w*.6]){const p=f.at(u,0,0);b.turn(W,p[0],p[2],[[.4,1.2],[.36,8.4]],low?6:12);f.box(W,u-.16,u+.16,7,7.5,-d,d)}for(const u of [-w*.4,0,w*.4])for(const e of [-1,1]){f.box(old(),u+e*2.55-.12,u+e*2.55+.12,1.3,6.8,-2.6,0,'');f.box(paint('zinc',0xc9a04e),u+e*2.55-.14,u+e*2.55+.14,2,2.3,-2.62,.02);f.box(paint('zinc',0xc9a04e),u+e*2.55-.14,u+e*2.55+.14,5.6,5.9,-2.62,.02)}
 skirt(f,{w:w+4.6,d:d+4.6,w1:w-.8,d1:d-.8,v:9.5,rise:3.3,lift:1.1,low,wood:W});gallery(f,w+.7,d+.7,13.6,low,W);f.box(W,-w+.4,w-.4,12,13.4,-d+.4,d-.4,'tb');storey(f,{w:w-.6,d:d-.6,v0:13.6,v1:18.2,n:5,m:2,wood:W,low,s:1.2});irimoya(f,{w:w+5,d:d+5,v:19.2,rise:8.2,lift:1.4,low,wood:W,fin:true})
 // A board with the name of the ring's quality, in our own brush: one long stroke and a short one.
 f.box(paint('timber',0x2d3a5c),-1.5,1.5,14.9,17.1,d+.4,d+.62,'k');for(const [u0,v0,u1,v1] of [[-.8,16.4,.8,16.55],[-.1,16.8,0,15.4],[0,15.4,-.7,15.2],[.2,16,.8,15.3]])b.bar(paint('zinc',0xe2bb62),f.at(u0,v0,d+.66),f.at(u1,v1,d+.66),.05,.17)
 const g=group(root,x,-.1,z);g.scale.setScalar(s);b.into(g);settle(g,{open:(X,y,Z,_x,ny)=>ny<-.4?.34:y<8.2&&abs(X)<w&&abs(Z)<d?.45:y>13.7&&y<18.4&&abs(Z)>d-1?.6:1});g.name='Great gate'
}
// Five roofs one above the other round a single trunk, nine rings of bronze on top.
function pagoda(root:T.Object3D,x:number,z:number,s:number,yaw:number,low:boolean){
 const b=new Body(),f=new Face(b,0,0,0),W=paint('timber',0x7d5338);for(let i=0;i<3;i++)f.box(granite(),-7-i*.5,7+i*.5,.9-i*.4-.5,1.2-i*.4,-7-i*.5,7+i*.5,'b');let y=1.2
 for(let i=0;i<5;i++){const h=4.1-.12*i,w=4.5-.4*i,e=w+3.9-.1*i;storey(f,{w,d:w,v0:y,v1:y+h,n:3,m:3,wood:W,low,s:.95});if(i)gallery(f,w+.75,w+.75,y+.1,low,W);const last=i===4;skirt(f,{w:e,d:e,w1:last?.7:w-.9,d1:last?.7:w-.9,v:y+h+.95,rise:last?4.4:2.3,lift:.85,low,wood:W,gap:low?1.3:.52,raft:low?1.6:.5});for(const [a,c] of [[1,1],[-1,1],[1,-1],[-1,-1]])b.turn(bronze(),a*(e-.15),c*(e-.15),[[.05,y+h+1.3],[.18,y+h+.9],[.24,y+h+.5]],6);y+=h+(last?5.2:2.95)}
 f.box(bronze(),-.75,.75,y-.4,y+.5,-.75,.75,'b');b.turn(bronze(),0,0,[[.9,y+.5],[.5,y+1.1],[.16,y+1.3],[.13,y+11],[.02,y+12.4]],8);for(let i=0;i<9;i++){const r=.95-.055*i,v=y+2+i*.78;b.turn(bronze(),0,0,[[r*.72,v-.1],[r,v],[r*.72,v+.1]],low?8:16)}
 const g=group(root,x,-.1,z);g.scale.setScalar(s);g.rotation.y=yaw;b.into(g);settle(g,{open:(X,Y,Z,_x,ny)=>ny<-.4?.36:1});aired(g,1.5,1);g.name='Tower of five roofs'
}

// ---------------------------------------------------------------- wall and garden
function wall(k:Work,x0:number,z0:number,x1:number,z1:number,low:boolean){
 const {b}=k,L=hypot(x1-x0,z1-z0),f=new Face(b,x0,0,z0,-Math.atan2(z1-z0,x1-x0)),n=round(L/3.6),W=cedar();f.box(granite(),0,L,-.3,.55,-.42,.42,'b');f.box(plaster(),0,L,.55,3.1,-.3,.3,'b');for(let i=0;i<=n;i++)f.box(W,i*L/n-.1,i*L/n+.1,.55,3.1,-.36,.36,'tb');for(const v of [.62,2.96])f.box(W,0,L,v-.09,v+.09,-.37,.37)
 for(const s of [-1,1]){const q=(u:number,o:number,v:number)=>f.at(u,v,s*o),c:P3[]=s>0?[q(0,.95,3.2),q(L,.95,3.2),q(L,.1,3.95),q(0,.1,3.95)]:[q(L,.95,3.2),q(0,.95,3.2),q(0,.1,3.95),q(L,.1,3.95)];b.quad(dark(),c[0],c[1],c[2],c[3],[0,.6,.8]);f.box(chalk(),0,L,3.08,3.2,s>0?.2:-.93,s>0?.93:-.2);const m=round(L/(low?1.4:.5));for(let i=0;i<=m;i++){b.pipe(tile(),[q(i*L/m,1,3.23),q(i*L/m,.1,4.02)],.085,low?3:5)}}
 f.box(tile(),-.1,L+.1,3.9,4.22,-.17,.17,'b');f.box(dark(),-.15,L+.15,4.22,4.32,-.25,.25)
}
function lantern(b:Body,x:number,z:number,s:number,low:boolean){
 const G=granite(),n=low?6:12,q=(r:number[][])=>r.map(([a,y])=>[a*s,y*s]);b.turn(G,x,z,q([[.62,0],[.62,.18],[.45,.3],[.2,.42],[.19,1.35],[.26,1.45],[.5,1.62],[.5,1.74],[.34,1.76]]),6);b.turn(paint('glass',0xffdf9f),x,z,q([[.29,1.76],[.29,2.16]]),6);for(let i=0;i<6;i++){const a=i*PI/3;b.bar(G,[x+.32*s*sin(a),1.76*s,z+.32*s*cos(a)],[x+.32*s*sin(a),2.18*s,z+.32*s*cos(a)],.07*s,.07*s,false)}b.turn(G,x,z,q([[.36,2.16],[.72,2.2],[.74,2.3],[.36,2.52],[.12,2.62],[.17,2.72],[.13,2.9],[0,3.0]]),n)
}
// A black pine trained for a hundred years: a trunk that bends, clouds of needles on its arms.
function cloudPine(b:Body,x:number,z:number,h:number,seed:number,low:boolean){
 const R=(i:number)=>ripple(seed*3.7+i*1.31,seed+i*.77),B=paint('timber',0x4e3c30),tr=Array.from({length:7},(_,i)=>{const t=i/6;return [x+h*.17*sin(t*4.4+seed)*(.4+t),h*.86*t,z+h*.09*cos(t*3.7+seed*2)*t] as P3});b.pipe(B,tr,.05*h,low?5:8,.018*h)
 const pad=(c:P3,r:number,i:number)=>{const g=[0x2f4a2c,0x3a5933,0x28412a][i%3],n=low?9:18,m=low?4:7;membrane(b,paint('canvas',g),(u,v)=>{const a=2*PI*(1-u),t=PI*v,q=1+.34*(ripple(3*cos(a)+i*5+4,3*sin(a)+v*4+seed)-.5)+.16*(ripple(9*cos(a)+i,9*sin(a)+v*9)-.5),s=sin(t),y=cos(t);return [c[0]+r*s*q*sin(a),c[1]-(y>0?.16:.42)*r*y*q,c[2]+r*.86*s*q*cos(a)]},n,m,false,'v')}
 for(let i=0;i<6;i++){const t=.34+.105*i,j=t*6,p=along(tr[floor(j)],tr[min(6,floor(j)+1)],j%1),a=i*2.5+seed,l=h*(.40-.045*i)*(.8+.4*R(i)),c:P3=[p[0]+l*sin(a),p[1]+h*.05,p[2]+l*.7*cos(a)];b.pipe(B,[p,[p[0]+l*.5*sin(a),p[1]-.01*h,p[2]+l*.35*cos(a)],c],.02*h,low?4:6,.01*h);pad(c,h*(.23-.018*i),i)}pad([tr[6][0],h*.9,tr[6][2]],h*.17,7)
}
function garden(k:Work,low:boolean){
 const {b}=k,z=-77;for(const [a,c] of [[-74,-37],[-1,74]])wall(k,a,z,c,z,low);wall(k,74,z,74,-62,low)
 // Gravel raked in lines, in rings around the stones. One step would show.
 const stones:[number,number,number,number][]=[[-52,-70.4,1.7,1],[-49,-71.8,1.0,2],[8,-70.8,2.1,3],[11.2,-69.4,.9,4],[14,-71.6,1.3,5],[36,-70.6,1.8,6],[39,-71.8,1.1,7],[60,-70.4,1.5,8]],x0=-72,x1=72,zz0=-75.4,zz1=-66
 const pic=k.print.face('gravel',2040,136,(c,w,h)=>{const X=(x:number)=>(x-x0)/(x1-x0)*w,Z=(q:number)=>(q-zz0)/(zz1-zz0)*h;c.fillStyle='#d9d5c9';c.fillRect(0,0,w,h);c.lineWidth=1.3;c.strokeStyle='rgba(120,114,100,.62)';for(let y=2;y<h;y+=5){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}for(const [x,q,s] of stones)for(let r=s*2.6;r>s*.9;r-=.34){c.beginPath();c.ellipse(X(x),Z(q),r*w/(x1-x0),r*h/(zz1-zz0),0,0,7);c.fillStyle='#dcd8cc';c.fill();c.stroke()}});k.print.quad([x0,.12,zz1],[x1,.12,zz1],[x1,.12,zz0],[x0,.12,zz0],pic);b.slab(granite(),0,.1,zz1+.2,x1-x0+.8,.3,.4,'b',[1,0,0])
 for(const [x,q,s,i] of stones){const S=paint('stone',0x77766c);b.turn(paint('canvas',0x4a6231),x,q,[[s*1.25,.1],[s*1.1,.24],[s*.6,.36],[0,.4]],low?8:16);membrane(b,S,(u,v)=>{const a=2*PI*(1-u),t=1-v,n=ripple(2.6*cos(a)+i*4,2.6*sin(a)+t*2.4+i),e=ripple(6*cos(a)+i,6*sin(a)+t*6),r=s*.78*(.62+.7*n+.16*e)*Math.sqrt(max(.02,1-t**4.5));return [x+r*cos(a),.15+s*1.35*t*(.75+.5*n),q+r*.75*sin(a)]},low?9:20,low?5:12)}
 for(const [x,q,h,i] of [[-58,-71,6.4,1],[-43.5,-72,5.6,2],[2.4,-72.4,6.2,3],[23,-71.4,6.8,4],[48,-71.6,6.2,5],[67,-71,7,6]])cloudPine(b,x,q,h,i,low);for(const x of [-34.6,-3.4])lantern(b,x,-73,1.35,low);for(const x of [29.5,54.5])lantern(b,x,-71,1,low)
 // Slabs of granite lead from the ring to the gate.
 for(let i=0;i<8;i++)for(const e of [-1,0,1])b.slab(granite(),-19+e*2.2+(i%2?.3:-.3),.07,-65-i*2.1,2.1,.2,2.0,'b');for(let i=0,c=low?6:22;i<c;i++)k.person(-19+(i%2?1:-1)*(6.4+9*k.r()),.02,-76-3*k.r(),false,(k.r()-.5))
}

// ---------------------------------------------------------------- far away
const cam=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
const [fx,fz]=cam(31,1240)
// Snow to the waist, the crater broken on one side, gullies that fan out from the top.
const mountain=(x:number,z:number)=>{const dx=x-fx,dz=z-fz,r=hypot(dx,dz*2.2),a=Math.atan2(dx,dz*2.2),c=ripple(a*7+20+.002*r,r*.004),e=ripple(a*17+40,r*.007),H=248,y=H*1.075*exp(-pow(r/318,.94)),lip=H*(.965+.035*ripple(a*2.2+9,1)),gully=(1-abs(2*c-1))*13*min(1,r/110)*exp(-r/420)+5*(e-.5)*min(1,r/80)*exp(-r/500);return min(y,lip)-gully-6-7*max(0,1-r/24)}
function city():Tier[]{
 const list:Tier[]=[],r=(i:number)=>{const s=sin(i*127.1+4)*43758.5453;return s-floor(s)};for(let i=0;i<46;i++){const deg=i<30?41+19*(i/29)+1.2*r(i):-9+17*((i-30)/15)+r(i),d=640+330*r(i+9),[x,z]=cam(deg,d),q=9+9*r(i+3),h=(38+62*r(i+21)*(i%4?.7:1.15))*(i<30?1:.62);list.push({p:plan(x,z,q,q*.8,4,.2*r(i+5)),b:-2,h,glass:[0x7e98a4,0x8aa1a8,0x6e8894][i%3],wall:[0xe6e3db,0xd6d0c4,0xcfd3d3,0xe0d6c6][i%4],way:([1,0,3,2] as const)[i%4],storey:4,bay:2.6});if(i%3===0)list.push({p:plan(x,z,q*.4,q*.4,4),b:h,h:h+5,glass:0,wall:0xd9d6cc,way:4})}
 return list
}
// The broadcast mast of the city: four legs that lean together, painted in bands.
function mast(root:T.Object3D,low:boolean){
 const b=new Body(),[x,z]=cam(50.5,700),H=150,R=paint('steel',0xd9552f),W=paint('steel',0xf4f0e6),n=low?9:18,w=(t:number)=>22*pow(1-t,1.9)+1.0,q=(i:number,t:number):P3=>{const a=PI/4+i*PI/2+.3;return [x+w(t)*1.41*sin(a),H*t,z+w(t)*1.41*cos(a)]}
 for(let j=0;j<n;j++){const s=j/n,t=(j+1)/n,m=floor(j*.5)%2?W:R;for(let i=0;i<4;i++){const c=(i+1)%4;b.bar(m,q(i,s),q(i,t),1.5-t,1.5-t,false);if(j){b.bar(m,q(i,s),q(c,s),.6,.6,false);b.bar(m,q(i,s),q(c,t),.45,.45,false);b.bar(m,q(c,s),q(i,t),.45,.45,false)}}}b.slab(W,x,H*.44,z,17,6,17);b.slab(paint('glass',0x50646c),x,H*.445,z,17.4,2.6,17.4,'tb');b.slab(W,x,H*.72,z,6.5,4,6.5);b.pipe(R,[[x,H,z],[x,H*1.16,z]],.8,5,.3)
 far(root,b,'Mast of the city',2.6,1.4)
}
// Behind the gate: the keep of a castle on its battered base of stone, five
// white storeys with grey roofs, each smaller than the one below.
function keep(root:T.Object3D,low:boolean){
 const b=new Body(),x=30,z=182,f=new Face(b,x,0,z,PI+.22),S=paint('stone',0x9a978c),W=plaster(),D=paint('timber',0x2e2c2b);const q=(w:number,d:number,v:number)=>[[-w,d],[w,d],[w,-d],[-w,-d]].map(([u,o])=>f.at(u,v,o))
 // The base curves in as it climbs.
 let a=q(27,22,-3);for(let i=1;i<=6;i++){const t=i/6,e=pow(1-t,1.7)*7,c=q(20+e,15+e,-3+17*t);for(let j=0;j<4;j++){const n=(j+1)%4;b.quad(S,a[j],a[n],c[n],c[j])}a=c}f.box(paint('stone',0xaaa699),-20.4,20.4,13.6,14.1,-15.4,15.4)
 let y=14;for(let i=0;i<4;i++){const w=17.6-3.7*i,d=12.8-2.9*i,h=6.6-.5*i;f.box(W,-w,w,y,y+h,-d,d,'b');f.box(D,-w-.05,w+.05,y,y+1.3,-d-.05,d+.05,'tb');for(let s=0;s<4;s++){const [A,B]=s%2?[d,w]:[w,d],g=new Face(b,f.x,f.y,f.z,f.yaw+s*PI/2),n=max(2,round(A/2.6));for(let j=0;j<n;j++){const u=-A+(j+.5)*2*A/n;g.box(D,u-.62,u+.62,y+h*.42,y+h*.74,B,B+.05,'k');for(const e of [-.3,0,.3])g.box(W,u+e-.09,u+e+.09,y+h*.42,y+h*.74,B+.05,B+.12,'ktb')}}
  if(i<3)skirt(f,{w:w+2.6,d:d+2.6,w1:w-3.7+.2,d1:d-2.9+.2,v:y+h-.2,rise:2.5,lift:.9,low,wood:W,gap:low?1.8:.8,raft:9});else irimoya(f,{w:w+2.8,d:d+2.8,v:y+h-.2,rise:6.4,lift:1,low,gap:low?1.8:.8,raft:9,wood:W,fin:true})
  // Gables that look out of the roofs.
  if(i<2)for(const u of i?[0]:[-8.2,8.2]){const g=new Face(b,...f.at(u,y+h,d+1.4),f.yaw),r=i?4.4:3.6;b.tri(W,g.at(-r,.3,0),g.at(r,.3,0),g.at(0,r*.86,0));for(const s of [-1,1]){const c:P3[]=s>0?[g.at(r+.7,-.05,.7),g.at(r+.7,-.05,-1.4),g.at(0,r*.94,-4.4),g.at(0,r*.94,.7)]:[g.at(-r-.7,-.05,-1.4),g.at(-r-.7,-.05,.7),g.at(0,r*.94,.7),g.at(0,r*.94,-4.4)];b.quad(tile(),c[0],c[1],c[2],c[3]);b.bar(chalk(),g.at(s*(r+.7),-.2,.7),g.at(0,r*.94-.15,.7),.12,.4)}}
  y+=h+(i<3?2.0:0)}
 // A long white wall with loopholes on the bank, a turret at its end.
 for(const [u,l] of [[-52,30],[50,28]]){f.box(S,u-l-1,u+l+1,-3,7,-12,4,'b');f.box(W,u-l,u+l,7,10.4,2,3,'b');f.box(tile(),u-l-.4,u+l+.4,10.4,11,1.3,3.7)}{const g=new Face(b,...f.at(-74,0,-3),f.yaw);g.box(W,-7,7,7,13,-6,6,'b');skirt(g,{w:9,d:8,w1:5,d1:4.2,v:12.8,rise:2.2,lift:.7,low,wood:W,gap:.9,raft:9});g.box(W,-5,5,14.6,19.4,-4.4,4.4,'b');irimoya(g,{w:7.2,d:6.6,v:19.2,rise:4.6,lift:.8,low,wood:W,gap:.9,raft:9})}
 far(root,b,'Castle keep',1.6,1.3);hills(root,{name:'Hills of the west',h:58,z:640,k:7,murk:2.4,low,wave:2.7,seed:29,cloth:['#5c6f56','#6b7b5c','#4f6350','#7b8263'],wood:['#36493a','#435640','#2f4034'],trees:3600})
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,2511),low=m.low,land=group(m.sc);land.name='Garden of the gate'
 garden(k,low);gate(land,-19,-92,1.12,low);pagoda(land,30,-122,1.28,.2,low);towers(land,city(),{murk:3,k:3.6,lit:m.night?.5:0,name:'City in the haze'});mast(land,low);keep(land,low)
 summit(land,{x0:fx-820,x1:fx+820,z0:fz-150,z1:fz+345,nx:low?120:300,nz:low?26:80,h:mountain,name:'The white mountain',murk:2.2,k:3.6,mist:1.9,damp:48,rock:0x6f7186,rock2:0x3f445c,line:138,soft:40,gully:.7,steep:.30,grain:3,tree:20,wood:0x3f5650,wood2:0x5d6f62})
 const root=end();root.name='White wall';return root
}
const pine=(x:number,z:number,h:number,i:number,w=.62)=>({kind:'pine' as const,x,z,h,w:h*w,yaw:i*2.1,tint:.8+.2*sin(i*3)**2})
export const tokyo:Setting={
 roofs:{1:{build:stand,way:'white',open:shade,full:.86},3:{build:stand,way:'white',open:shade,full:.86}},build,
 fair:{open:[false,false,true,false],clear:[70,34,30,34],halls:1,shops:1,rows:[],cameras:[[51.8,68.5,0]]},
 land:{keep:(x,z,h)=>!(z<-60&&z>-150&&abs(x)<100)&&!(h&&z<-60&&z>-420&&x>-140&&x<330)&&!(h>26&&z<0)&&!(h>0&&z>62&&z<260&&abs(x-10)<170)&&!(z>140&&z<240&&abs(x-20)<110),
  plants:[...[-72,-62,-50,-41,3,12,20,41,50,59,68].map((x,i)=>pine(x,-84-6*abs(sin(i*3)),10+4*abs(sin(i*2.3)),i)),pine(-44,-104,17,20,.5),pine(4,-108,16,21,.5),pine(48,-116,18,22,.5),pine(62,-124,17,23,.5),pine(12,-138,18,24,.5),pine(-60,-112,18,25,.5),pine(84,-92,15,26),pine(88,-70,14,27),pine(82,-104,17,28)]}
}
