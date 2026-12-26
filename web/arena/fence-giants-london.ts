// London: tea is served. A pot as high as a horse on the chest it came in, and on the other side
// the washing up. Blue on white, painted by hand, broken once and riveted, as one did.
import {iron,M,painted,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {cos,PI,sin,tube,type Job} from './fences-parts'
import {decal,smooth,wallOf} from './fence-giants-carve'
import {dice} from './fence-giants-stone'
const china=M('glaze',0xf1ede1,{rough:.10,wear:.10}),blue=M('glaze',0x24427f,{rough:.12,wear:.10}),pale=M('glaze',0x6f8dbb,{rough:.12,wear:.10}),gold=M('brass',0xd0a24a,{rough:.3,metal:1,wear:.7}),silver=M('zinc',0xd3d6d5,{rough:.18,metal:1,wear:.35}),crack=M('soil',0x3a3029,{rough:1,wear:0}),box=M('wood',0xb08f63,{rough:.85,wear:.8}),slat=M('wood',0x96774e,{rough:.85,wear:.8}),tin=iron(0x5b5a55,{rough:.6,wear:.9}),ink=painted(0x2a2522,{rough:.9,wear:.9}),tea=M('glaze',0x5a2a10,{rough:.04,wear:0})
type R=(y:number)=>number
// A flower with six petals and the leaves that go with it, never twice the same.
function sprig(k:Craft,r:R,a:number,y:number,s:number,seed:number){
 const w=1/r(y),dot=(m:Mat,x:number,v:number,p:number,q:number,t:number,n=8)=>decal(k,m,r,Array.from({length:n},(_,i):P2=>{const g=2*PI*i/n,c=p*cos(g),d=q*sin(g);return [a+(x+c*cos(t)-d*sin(t))*w,y+v+c*sin(t)+d*cos(t)]}),.0016+.0006*(m===blue?1:0))
 for(let i=0;i<6;i++){const g=i*PI/3+seed;dot(i%2?blue:pale,s*.42*cos(g),s*.42*sin(g),s*.27,s*.17,g)}dot(china,0,0,s*.13,s*.13,0,7)
 for(let i=0;i<5;i++){const g=-1.2+i*.62+seed*.3+(i>2?2.0:0),L=s*(1.0+.35*dice(i,seed*9));dot(i%2?pale:blue,L*cos(g),L*sin(g),s*.30,s*.10,g+.3);decal(k,blue,r,[[a+s*.5*cos(g)*w,y+s*.5*sin(g)],[a+L*cos(g+.03)*w,y+L*sin(g+.03)],[a+L*cos(g-.03)*w,y+L*sin(g-.03)]])}
}
// Leaves in a row between two lines, one after the other with one pull of the brush.
function border(k:Craft,r:R,y:number,h:number,n:number,m=blue){if(k.low)return;for(let i=0;i<n;i++){const a=2*PI*i/n,w=2*PI/n,o=.08*(dice(i,n)-.5);decal(k,i%5===3?pale:m,r,[[a,y+h*.06],[a+w*.30,y+h*.35+h*o],[a+w*.72,y+h*.94],[a+w*.25,y+h*.72]]);decal(k,m,r,[[a+w*.55,y+h*.08],[a+w*.80,y+h*.30],[a+w*.62,y+h*.42]])}}
const hoop=(k:Craft,m:Mat,r:R,y:number,h:number,n=30)=>k.turn(m,[[r(y)+.0004,y-h/2],[r(y)+.0030,y-h*.3],[r(y)+.0030,y+h*.3],[r(y)+.0004,y+h/2]],0,0,0,{n})
// The chest: thin boards, tin round the edges, a stencil and somebody's chalk.
function chest({k}:Job,x:number,w:number,h:number,d:number,ry:number,text:string,left=false){k.in(x,0,0,()=>{
 for(const z of [-d*.7,d*.7])k.box(slat,0,.035,z,2*w-.02,.07,.09,{b:.005});const n=k.low?2:4;for(let i=0;i<n;i++){const e=(h-.07)/n,y=.07+e*(i+.5);k.box(i%3===1?slat:box,0,y,0,2*w-.012,e-.004,2*d-.012,{b:.004})}
 for(const a of [-1,1])for(const b of [-1,1])k.box(tin,a*(w-.012),.07+(h-.07)/2,b*(d-.012),.034,h-.07,.034,{b:.003});for(const y of [.082,h-.012])for(const s of [-1,1]){k.box(tin,0,y,s*(d-.006),2*w,.024,.018,{b:.002});k.box(tin,s*(w-.006),y,0,.018,.024,2*d,{b:.002})}
 if(!k.low){k.in(0,0,0,()=>letters(k,text,0,.07+(h-.07)*.62,d-.0035,.085),{flip:left});k.beam(ink,[-w*.55,.07+(h-.07)*.30],[w*.55,.07+(h-.07)*.31],d-.0035,.012,.002,0);for(let i=0;i<10;i++)k.ball(tin,-w+.03+(2*w-.06)*i/9,h-.012,d+.004,.006,5)}
 },{ry})}
const strokes:Record<string,P2[][]>={T:[[[0,6],[4,6]],[[2,6],[2,0]]],E:[[[4,6],[0,6],[0,0],[4,0]],[[0,3],[3,3]]],A:[[[0,0],[2,6],[4,0]],[[.8,2.2],[3.2,2.2]]],N:[[[0,0],[0,6],[4,0],[4,6]]],O:[[[0,1],[0,5],[1,6],[3,6],[4,5],[4,1],[3,0],[1,0],[0,1]]],'7':[[[0,6],[4,6],[1.5,0]]],'4':[[[3,0],[3,6],[0,2],[4,2]]],H:[[[0,0],[0,6]],[[4,0],[4,6]],[[0,3],[4,3]]],S:[[[4,5],[3,6],[1,6],[0,5],[0,3.8],[4,2.2],[4,1],[3,0],[1,0],[0,1]]],' ':[]}
function letters(k:Craft,t:string,x:number,y:number,z:number,h:number){const s=h/6;let u=x-(t.length*5.6-1.6)*s/2;for(const c of t){for(const l of strokes[c]??[])for(let i=1;i<l.length;i++)k.beam(ink,[u+l[i-1][0]*s,y-h/2+l[i-1][1]*s],[u+l[i][0]*s,y-h/2+l[i][1]*s],z,s*1.1,.002,0);u+=5.6*s}}

export function teapot(j:Job){
 const {k,H}=j,x=.755,h=.50,S=Math.min(1.12,(H+.66-h)/1.42);chest(j,x,.40,h,.33,.05,'TEA 47')
 const p=smooth([[.205,.0],[.222,.018],[.215,.045],[.165,.075],[.185,.115],[.285,.215],[.338,.36],[.345,.50],[.318,.65],[.258,.78],[.205,.855],[.196,.89],[.214,.915],[.222,.930]],k.low?1:4),lid=smooth([[.205,.925],[.200,.945],[.172,.985],[.105,1.035],[.050,1.062],[.030,1.085],[.034,1.105],[.062,1.135],[.060,1.175],[.028,1.205],[0,1.212]],k.low?1:4),r=wallOf(p)
 k.in(x,h,0,()=>{const n=k.low?14:38;k.turn(china,p,0,0,0,{n});k.turn(china,lid,0,0,0,{n});k.ball(blue,0,1.158,0,[.0632,.018,.0632],k.low?6:18)
  for(const [y,t,m] of [[.022,.018,blue],[.150,.010,blue],[.262,.008,blue],[.585,.008,blue],[.735,.010,blue],[.905,.016,gold]] as const)if(!k.low||t>.01)hoop(k,m,r,y,t,k.low?10:38)
  border(k,r,.160,.095,30);border(k,r,.595,.130,26);if(!k.low){const l=wallOf(lid);for(let i=0;i<18;i++){const a=i*PI/9;decal(k,i%2?blue:pale,l,[[a-.07,.955],[a+.07,.955],[a+.05,1.0],[a,1.028],[a-.05,1.0]])}}
  for(let i=0;i<(k.low?0:9);i++)sprig(k,r,i*2*PI/9+.12*dice(i,2),.425+.035*(i%2?1:-1)+.02*(dice(i,4)-.5),.050+.012*dice(i,6),i*1.7)
  // Spout and handle, both put on by hand, neither quite in line with the other.
  const s:P3[]=[[.295,.36,0],[.385,.42,.006],[.415,.60,.012],[.440,.78,.016],[.474,.865,.018]],at=(q:readonly P3[])=>(t:number):P3=>{const N=q.length-1,u=Math.min(N-1e-6,t*N),i=Math.floor(u),f=u-i,g=(e:number)=>q[Math.max(0,Math.min(N,i+e))];return [0,1,2].map(c=>.5*(2*g(0)[c]+(g(1)[c]-g(-1)[c])*f+(2*g(-1)[c]-5*g(0)[c]+4*g(1)[c]-g(2)[c])*f*f+(3*g(0)[c]-g(-1)[c]-3*g(1)[c]+g(2)[c])*f**3)) as P3}
  tube(k,china,at(s),t=>.088*(1-t)**1.3+.033,k.low?5:18,k.low?7:18);k.in(.474,.865,.018,()=>{k.turn(gold,[[.030,-.004],[.037,0],[.033,.006],[.024,.002]],0,0,0,{n:16,rz:-.5});k.turn(crack,[[.027,.0],[0,.001]],0,0,0,{n:12,rz:-.5})});if(!k.low)for(let i=0;i<7;i++){const q=at(s)(.18+i*.11);k.in(q[0],q[1],q[2],()=>k.ball(blue,.0,0,.088*(1-(.18+i*.11))**1.3+.030,[.016,.028,.005],7),{rz:-.2})}
  const o:P3[]=[[-.245,.80,0],[-.40,.90,-.008],[-.478,.74,-.012],[-.455,.50,-.010],[-.350,.33,-.004],[-.300,.33,0]];tube(k,china,at(o),t=>.030+.010*sin(PI*t),k.low?6:22,k.low?6:12,1.25);tube(k,blue,t=>{const q=at(o)(.06+.88*t);return [q[0]-.024,q[1]+.012*(1-2*t),q[2]]},()=>.0125,k.low?4:22,5);k.ball(china,-.415,.875,-.008,[.030,.045,.034],10)
  // It fell in 1871. Six rivets have held it since.
  if(!k.low){const c:P2[]=[[.72,.70],[.80,.62],[.76,.55],[.90,.47],[.86,.38],[.98,.30],[.95,.22]];for(let i=1;i<c.length;i++){const [a,y]=c[i-1],[b,v]=c[i],q=(u:number,z:number):P3=>[(r(z)+.001)*sin(u),z,(r(z)+.001)*cos(u)];k.rod(crack,q(a,y),q(b,v),.0022,.0022,4);const m=(a+b)/2,z=(y+v)/2,e=q(m-.075,z+.018),f=q(m+.075,z-.010);k.rod(gold,[e[0]*1.012,e[1],e[2]*1.012],[f[0]*1.012,f[1],f[2]*1.012],.0052,.0052,5)}}
 },{s:[1,S,1],ry:.06})
}
// A cup on its saucer, with what the last guest left in it.
function cup(k:Craft,x:number,y:number,z:number,s:number,tilt:number,turn:number,seed:number,full:boolean){k.in(x,y,z,()=>{
 const n=k.low?12:32,sa=smooth([[.10,.012],[.19,.018],[.285,.050],[.345,.082],[.352,.090]],k.low?1:3),p=smooth([[.112,.030],[.125,.034],[.112,.052],[.150,.085],[.205,.160],[.228,.250],[.238,.330],[.252,.352]],k.low?1:3),r=wallOf(p),rs=wallOf(sa)
 k.turn(china,[[0,.0],[.11,.0],...sa,[.346,.093],[.28,.062],[.19,.030],[0,.026]],0,0,0,{n});k.turn(gold,[[.350,.0885],[.3545,.091],[.349,.0945]],0,0,0,{n});k.turn(china,[...p,[.246,.354],[.230,.330],[.218,.24],[.17,.12],[0,.075]],0,0,0,{n});k.turn(gold,[[.2505,.349],[.2545,.353],[.247,.3565]],0,0,0,{n});if(full)k.turn(tea,[[.228,.300],[0,.300]],0,0,0,{n})
 border(k,r,.262,.070,24);hoop(k,blue,r,.256,.007,n);if(!k.low){for(let i=0;i<6;i++)sprig(k,r,i*PI/3+seed,.180,.036,i*1.3+seed);for(let i=0;i<22;i++){const a=i*2*PI/22;decal(k,i%3?blue:pale,rs,[[a-.05,.055],[a+.05,.055],[a+.03,.074],[a,.080],[a-.03,.074]],-.0085)}}
 tube(k,china,t=>{const g=PI*(.12+1.02*t);return [.222+.105*sin(g)*1.05-.012*t,.215+.090*cos(g),0]},t=>.017+.006*(2*t-1)**2,k.low?5:16,k.low?5:9,1.4)
 },{ry:turn,rz:tilt,s})}
export function cups(j:Job){
 const {k,H}=j,x=.800,h=.42;chest(j,x-.02,.385,h,.33,-.06,'NO 7',true);const S=Math.min(1.1,(H-h)/1.40)
 k.in(0,h,0,()=>{cup(k,x+.02,0,0,1.10,0,.5,.2,false);cup(k,x-.025,.390,.012,1.02,.030,-2.2,1.1,false);cup(k,x+.030,.745,-.006,.94,-.045,.9,2.3,false);cup(k,x-.004,1.055,.01,.80,.055,-.6,3.1,true)
  // One spoon has stayed in, one lies on the chest with two lumps of sugar.
  k.in(x+.02,1.16,.01,()=>{const y=.52;k.skin(silver,k.low?3:7,k.low?5:16,(u,v)=>{const w=v<.2?.034*sin(PI*Math.min(1,(v+.02)/.24)):.0085+.018*Math.max(0,(v-.72)/.28)**1.5;return [(u-.5)*2*w,y*v,.012*(1-4*(u-.5)**2)*(v<.2?-1:1)+.016*sin(v*3)]},{t:.005})},{rz:-.36,rx:.10})
 },{s:[1,S,1]});if(!k.low){k.in(.545,h+.028,.27,()=>{k.box(M('plaster',0xf4f1ea,{rough:.9,wear:0}),0,0,0,.062,.050,.055,{b:.006,ry:.4});k.box(M('plaster',0xf0ece2,{rough:.9,wear:0}),.075,-.002,-.01,.060,.046,.052,{b:.006,ry:-.3})})}
}
