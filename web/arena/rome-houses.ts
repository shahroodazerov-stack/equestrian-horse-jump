// The two houses that look into Piazza di Siena, at their real places and in their real size: the Casina
// dell'Orologio with its bell turret among the pines on the north side, and the Casina di Raffaello above
// the seats of the public. Measured on the survey and on photographs taken from all sides.
import type {Material} from 'three'
import {Body} from './body'
import {Face,hip} from './joinery'
import {arches} from './masonry'
import type {Work} from './parts'
import {at,houses} from './rome-ground'
import {paint} from './surfaces'

const {abs,atan2,hypot,PI,round,sin,cos}=Math
const blocks=()=>paint('blocks',0xd39c5e),deep=()=>paint('render',0xb5733c),travertine=()=>paint('stone',0xd8ccb2),band=()=>paint('render',0xe3d3b0),shutter=()=>paint('timber',0xa9aca6),glass=()=>paint('glass',0x28343a),clay=()=>[paint('fibre',0xa58a77),paint('fibre',0xb39a86),paint('fibre',0x92796a)],iron=()=>paint('steel',0x33383a),cream=()=>paint('render',0xe3cfa9),rose=()=>paint('render',0xc77f6a),pale=()=>paint('render',0xe6d9bd),green=()=>paint('timber',0x2d4a3b)
// A front from its left to its right corner as somebody in the ring sees it, both as (s, t).
const front=(b:Body,l:[number,number],r:[number,number],y:number)=>{const [a,c]=at(...l),[d,e]=at(...r),w=hypot(d-a,e-c);return {f:new Face(b,(a+d)/2,y,(c+e)/2,atan2(-(e-c)/w,(d-a)/w)),w:w/2}}
// Two leaves folded back, or drawn.
function shutters(f:Face,u:number,v:number,w:number,h:number,open:boolean,low:boolean){
 const m=shutter();for(const s of [-1,1]){const x0=open?s*(w/2+.03):0,x1=open?s*(w+.02):s*w/2,a=u+Math.min(x0,x1),b=u+Math.max(x0,x1);f.box(m,a,b,v,v+h,.05,.10,'k');if(!low)for(let i=1;i<9;i++)f.box(iron(),a+.06,b-.06,v+h*i/9-.012,v+h*i/9+.012,.09,.104,'klr')}
}
// Jambs of long and short blocks beside a window, and five wedges over it that reach up to the cornice.
function jambs(f:Face,m:ReturnType<typeof deep>,u:number,v:number,w:number,h:number,top:number,low:boolean){
 for(const s of [-1,1])for(let i=0,n=low?1:6;i<n;i++){const b=low?.36:i%2?.30:.42;f.box(m,u+s*(w/2+b/2)-b/2,u+s*(w/2+b/2)+b/2,v+h*i/n,v+h*(i+1)/n-(low?0:.02),0,.05,'k')}
 const H=top-v-h,W=w/2+.36,n=5,P=(t:number,y:number,o:number)=>f.at(u+t*(W+.10*y/H)*(1-.10*(1-y/H)),v+h+y,o);
 for(let i=0;i<n;i++){const a=-1+2*i/n+.014,c=-1+2*(i+1)/n-.014,o=i===2?.09:.06;f.b.quad(m,P(a,.01,o),P(c,.01,o),P(c,H,o),P(a,H,o));if(!low){f.b.quad(m,P(a,.01,0),P(a,.01,o),P(a,H,o),P(a,H,0));f.b.quad(m,P(c,.01,o),P(c,.01,0),P(c,H,0),P(c,H,o));f.b.quad(m,P(a,.01,0),P(c,.01,0),P(c,.01,o),P(a,.01,o))}}
}
// A white dial with the hours in capitals, their feet towards the middle, and a ring of ochre plaster round it.
function roman(k:Work,f:Face,v:number,r:number,low:boolean,rim:ReturnType<typeof deep>){
 const n=low?20:36,A=k.print.face('hours',300,300,(c,w_)=>{const w=512;c.scale(w_/w,w_/w);c.fillStyle='#ded9cb';c.fillRect(0,0,w,w);c.translate(w/2,w/2);c.strokeStyle=c.fillStyle='#262421';c.lineWidth=4;for(const q of [.965,.60]){c.beginPath();c.arc(0,0,q*w/2,0,7);c.stroke()}
  for(let i=0;i<60;i++){c.save();c.rotate(i*PI/30);c.fillRect(-1.5,-.955*w/2,3,.05*w);c.restore()}c.font='700 74px Georgia, "Times New Roman", serif';c.textAlign='center';c.textBaseline='middle';'XII I II III IIII V VI VII VIII IX X XI'.split(' ').forEach((t,i)=>{c.save();c.rotate(i*PI/6);c.translate(0,-.755*w/2);const q=c.measureText(t).width;c.scale(Math.min(1,86/q),1);c.fillText(t,0,3);c.restore()})
  // Rain has run down from the hands and from the ring.
  c.fillStyle='rgba(96,80,58,.10)';for(let i=0;i<26;i++){const x=(i*97%512)-256,y=(i*53%300)-200;c.fillRect(x,y,2+i%4,90+i*37%140)}
  c.fillStyle='#262421';for(const [a,l,b] of [[56.5/60*2*PI,205,13],[4.94/12*2*PI,138,20]]){c.save();c.rotate(a);c.beginPath();c.moveTo(-b/2,34);c.lineTo(b/2,34);c.lineTo(2,-l);c.lineTo(-2,-l);c.fill();c.restore()}c.beginPath();c.arc(0,0,15,0,7);c.fill()})
 for(let i=0;i<n;i++){const a=2*PI*i/n,c=2*PI*(i+1)/n,s=(R:number,t:number)=>[f.at(R*cos(t),v+R*sin(t),.06),[A[0]+(A[2]-A[0])*(.5+.5*R/r*cos(t)),A[1]+(A[3]-A[1])*(.5+.5*R/r*sin(t))]] as const,q=[s(0,a),s(r,a),s(r,c)];k.print.poly(q.map(e=>e[0]),q.map(e=>e[1] as [number,number]))
  const g=(R:number,t:number,o:number)=>f.at(R*cos(t),v+R*sin(t),o);f.b.quad(rim,g(r-.02,a,.10),g(r+.17,a,.10),g(r+.17,c,.10),g(r-.02,c,.10));f.b.quad(rim,g(r+.17,a,.10),g(r+.17,a,0),g(r+.17,c,0),g(r+.17,c,.10))}
}
export function clockHouse(k:Work,low:boolean){
 const {b}=k,Y=houses.clock.y-.25,{f,w}=front(b,[-41.9,75.5],[-15.9,70.2],Y),O=blocks(),D=deep(),S=travertine(),P=band(),H=11.7,B=7.8,V=3.7,back=17.8,wing=9.2,long=14.2
 // The wing along the lawn and the one that runs back behind it.
 const left=f.turned(-w,0,-back/2,-PI/2),right=f.turned(w,0,-wing/2,PI/2),rear=f.turned(0,0,-wing,PI),court=f.turned(-w+long,0,-(back+wing)/2,PI/2),far=f.turned(-w+long/2,0,-back,PI)
 for(const [g,l,n] of [[f,w,5],[left,back/2,3],[right,wing/2,2]] as const){
  // Ground floor: arches of rubbed blocks in a wall that leans a little, on a foot of travertine.
  g.sheet(O,-l,.9,l,B);g.box(S,-l-.08,l+.08,-1.2,.95,-.1,.13,'k')
  for(let i=0;i<n;i++){const u=-l+(i+.5)*2*l/n,W=1.05,m=low?6:10,Q=(R:number,a:number,o:number)=>g.at(u-R*cos(a),V+R*sin(a),o);g.sheet(glass(),u-W,.95,u+W,V,.03)
   for(let j=0;j<m;j++){const p=PI*j/m,q=PI*(j+1)/m;b.tri(glass(),g.at(u,V,.03),Q(W,q,.03),Q(W,p,.03));b.quad(D,Q(W,p,.12),Q(W,q,.12),Q(W+.62,q,.12),Q(W+.62,p,.12));b.quad(D,Q(W,q,.12),Q(W,p,.12),Q(W,p,.0),Q(W,q,.0));b.quad(D,Q(W+.62,p,.12),Q(W+.62,q,.12),Q(W+.62,q,.0),Q(W+.62,p,.0))}
   if(!low){const K=paint('timber',0x8f9088);for(let j=1;j<10;j++){const a=PI*j/10,o=.075;b.bar(K,Q(.22,a,o),Q(W-.03,a,o),.022,.022)}for(const R_ of [.22,.62])for(let j=0;j<8;j++)b.bar(K,Q(R_,PI*j/8,.075),Q(R_,PI*(j+1)/8,.075),.026,.026)}
   for(const s of [-1,1])g.box(D,u+s*(W+.3)-.3,u+s*(W+.3)+.3,.95,V,0,.10,'k');g.box(paint('timber',0xdad7cb),u-.04,u+.04,.95,V+1,.04,.09,'k');g.box(paint('timber',0xdad7cb),u-W,u+W,V-.05,V+.05,.04,.09,'k')}
  g.box(P,-l-.05,l+.05,B,B+.42,-.1,.12,'k')
  // First floor, set back by a hand, with windows no two of which are used alike.
  g.sheet(O,-l,B+.42,l,H,-.02);for(let i=0;i<n;i++){const u=-l+(i+.5)*2*l/n,narrow=n===5&&i>2;jambs(g,D,u,B+.42,narrow?.80:.95,2.05,H-.62,low);g.window(k,u,B+.42,narrow?.80:.95,2.05,{frame:paint('timber',0xe6e2d6),bars:[2,4],sill:false});if(narrow?i===3:true)shutters(g,u,B+.42,.95,2.05,(i+n)%4!==1,low)}
  g.box(D,-l-.05,l+.05,H-.62,H-.3,-.1,.08,'k')
  // The cornice on its brackets throws the shadow this front lives by, a plain parapet stands on it.
  g.box(paint('render',0xc99d6c),-l-.95,l+.95,H,H+.30,-.2,1.0);g.box(paint('stone',0x8d7a63),-l-1.0,l+1.0,H+.30,H+.42,-.2,1.05);g.box(D,-l-.2,l+.2,H-.3,H,-.1,.25,'k');for(let i=0,c=round(2*l/(low?1.8:.82));i<=c;i++){const u=-l+2*l*i/c;g.box(paint('render',0xc08a58),u-.11,u+.11,H-.28,H-.02,.1,.86,'k')}
  g.box(O,-l-.1,l+.1,H+.42,H+1.75,-.35,.10,'b');g.box(paint('stone',0x9a8166),-l-.2,l+.2,H+1.75,H+1.9,-.45,.20)
 }
 for(const [g,l] of [[rear,w],[court,(back-wing)/2],[far,long/2]] as const){g.sheet(O,-l,-1,l,H+1.75);g.box(S,-l,l,H,H+.42,-.1,.6,'k')}
 const roof=(u0:number,u1:number,o0:number,o1:number)=>b.quad(paint('concrete',0xc9c4b8),f.at(u0,H+.9,o1),f.at(u1,H+.9,o1),f.at(u1,H+.9,o0),f.at(u0,H+.9,o0));roof(-w,w,-wing,0);roof(-w,-w+long,-back,-wing)
 // The turret: a square storey with a dial on every side, eight columns under a round roof, and a knob of stone on it.
 const t=new Face(b,...f.at(-w+5,H+.8,-9.4),f.yaw),q=1.75,T=6.0,plain=paint('render',0xd49a55),N=paint('stone',0xb9a47c),U=paint('stone',0xa3906f),V_=paint('render',0xb78a56);for(let i=0;i<4;i++){const g=new Face(b,t.x,t.y,t.z,t.yaw+i*PI/2),a=new Face(b,...g.at(0,0,q),g.yaw);a.sheet(plain,-q,0,q,T);a.box(D,-q-.04,q+.04,0,2.2,-.1,.05,'k');a.box(D,-q-.07,q+.07,2.2,2.34,-.1,.09,'k');a.box(V_,-q-.08,q+.08,T-.36,T-.24,-.1,.08,'k')
  a.box(U,-q-.42,q+.42,T,T+.16,-.2,.46);a.box(U,-q-.52,q+.52,T+.16,T+.28,-.2,.56);a.box(V_,-q-.20,q+.20,T+.28,T+.74,-.3,.22);for(let j=0,c=low?4:9;j<=c;j++){const u=-q+2*q*j/c;a.box(V_,u-.07,u+.07,T-.22,T,.05,.38,'k')}
  roman(k,a,4.02,1.12,low,D)}
 const [x,y,z]=t.at(0,T+.72,0),n=low?10:22;b.turn(N,x,z,[[1.72,y],[1.72,y+.14],[1.62,y+.18]],n);b.quad(N,[x-1.3,y+.17,z+1.3],[x+1.3,y+.17,z+1.3],[x+1.3,y+.17,z-1.3],[x-1.3,y+.17,z-1.3])
 for(let i=0;i<8;i++){const a=i*PI/4+.39;b.turn(N,x+1.38*sin(a),z+1.38*cos(a),[[.25,y+.16],[.25,y+.24],[.205,y+.30],[.17,y+2.02],[.23,y+2.12],[.26,y+2.2]],low?5:9)}
 b.turn(N,x,z,[[1.2,y+2.18],[1.62,y+2.2],[1.62,y+2.44],[1.66,y+2.46],[1.66,y+2.74],[1.92,y+2.82],[1.92,y+2.94]],n)
 // Round the drum stand the winds of Rome, a hand high, as the clockmaker's plate below names the hours.
 if(!low){const A=k.print.face('winds',1018,34,(c,w_,h_)=>{const w=2048,h=68;c.scale(w_/w,h_/h);c.fillStyle='#b7a27b';c.fillRect(0,0,w,h);c.fillStyle='#3a3226';c.font='600 46px Georgia, "Times New Roman", serif';c.textBaseline='middle';c.textAlign='center';const l=['FAVONIVS','AFRICVS','AVSTER','ATABVLVS','SVBSOLANVS','VVLTVRNVS','AQVILO','CORVS'],q=l.map(t=>c.measureText(t).width),space=(w-q.reduce((p,v)=>p+v,0))/l.length;let x=space/2;l.forEach((t,i)=>{c.fillText(t,x+q[i]/2,h*.54);c.beginPath();c.arc(x+q[i]+space/2,h*.52,4,0,7);c.fill();x+=q[i]+space})}),m=2*n;
  for(let i=0;i<m;i++){const p=2*PI*i/m,q=2*PI*(i+1)/m,P=(t:number,h:number):[number,number,number]=>[x+1.645*sin(t),y+h,z+1.645*cos(t)],U_=(j:number)=>A[0]+(A[2]-A[0])*j/m;k.print.quad(P(p,2.46),P(q,2.46),P(q,2.74),P(p,2.74),[U_(i),A[1],U_(i+1),A[3]])}}
 // The iron bell hangs between them, and lead ribs divide the roof.
 b.turn(paint('steel',0x4a453c),x,z,[[.02,y+1.95],[.20,y+1.9],[.26,y+1.55],[.40,y+1.28],[.36,y+1.26]],low?6:12);b.bar(iron(),[x-1.3,y+2.05,z],[x+1.3,y+2.05,z],.08,.08)
 b.turn(paint('fibre',0x6b3a2b),x,z,[[1.95,y+2.92],[1.55,y+3.22],[.9,y+3.56],[.28,y+3.80]],n);if(!low)for(let i=0;i<16;i++){const a=i*PI/8,q=(r:number,h:number):[number,number,number]=>[x+r*sin(a),y+h,z+r*cos(a)];b.pipe(paint('fibre',0x5f3325),[q(1.93,2.97),q(1.55,3.25),q(.9,3.59),q(.28,3.83)],.028,3)}
 b.turn(U,x,z,[[.30,y+3.78],[.34,y+3.86],[.16,y+3.96],[.22,y+4.12],[.14,y+4.28],[.03,y+4.5]],low?6:12)
 // Rubbed and mended for two hundred years: where the plaster has gone pale, where it was made good in another ochre, and what the rain draws down below the cornice.
 if(!low){let v=7;const r=()=>(v=v*16807%2147483647)/2147483647,mend=(g:Face,u:number,y:number,W:number,h:number,m:ReturnType<typeof deep>)=>{const n=11,P=Array.from({length:n},(_,i)=>{const a=2*PI*i/n,k=.62+.5*r();return g.at(u+W*k*cos(a),y+h*k*sin(a)*(sin(a)<0?1.5:.8),.013)}),c=g.at(u,y,.013);for(let i=0;i<n;i++)b.tri(m,c,P[i],P[(i+1)%n])}
  const tone=[0xe6c48c,0xdfb479,0xc58c4f,0xe9cfa0].map(c=>paint('render',c));for(const [g,l,n] of [[f,w,17],[right,wing/2,6],[left,back/2,8]] as const)for(let i=0;i<n;i++){const up=r()<.35;mend(g,(r()*2-1)*(l-.8),up?B+1+2.4*r():5.6+1.8*r(),.18+.5*r()*r(),.2+.55*r(),tone[Math.floor(4*r())])}
  const wet=paint('render',0x9c7a50);for(const [g,l,n] of [[f,w,24],[right,wing/2,9]] as const)for(let i=0;i<n;i++){const u=(r()*2-1)*(l-.3),h=.3+.95*r()*r(),W=.05+.10*r(),y=H+1.75;g.b.tri(wet,g.at(u-W,y,.112),g.at(u,y-h,.112),g.at(u+W,y,.112))}}
 // The low house in the angle behind, and the pipes from the roof.
 const c=f.turned(w-5.6,0,-wing-4,PI/2);c.box(O,-4,4,-1,3.8,-6,5.6);c.box(S,-4.2,4.2,3.8,4.0,-6.2,5.8)
 for(const u of [-w+.5,-2.2,w-.5])f.b.pipe(paint('zinc',0x8a5c42),[f.at(u,.4,.16),f.at(u,H-.3,.16)],.055,low?4:6)
}
// A window as one sees it across a ring: dark glass a hand deep between plastered jambs, a sash that is brown and not white, a sill with its own shade.
// Everything lies at least five centimetres apart, or it flickers from the other side of the lawn.
function framed(f:Face,m:Material,g:Material,u:number,v:number,w:number,h:number,low:boolean){
 const e=.15,T=paint('timber',0x54432f);f.box(g,u-w/2+e,u+w/2-e,v+(v?e:.02),v+h-e,-.02,.05,'k')
 f.box(m,u-w/2,u-w/2+e,v,v+h,0,.17,'k');f.box(m,u+w/2-e,u+w/2,v,v+h,0,.17,'k');f.box(m,u-w/2-.06,u+w/2+.06,v+h-e,v+h+.04,0,.21,'k');if(v)f.box(m,u-w/2-.08,u+w/2+.08,v-.02,v+e*.8,0,.25,'k')
 if(!low){f.box(T,u-.035,u+.035,v+(v?e:.02),v+h-e,.05,.105,'k');for(const s of [-1,1])f.box(T,u+s*(w/2-e-.03)-.03,u+s*(w/2-e-.03)+.03,v+(v?e:.02),v+h-e,.05,.105,'k');for(const y of v?[.36,.68]:[.30,.72])f.box(T,u-w/2+e,u+w/2-e,v+h*y-.02,v+h*y+.02,.05,.10,'k')}
}
// What rain and two hundred winters do to plaster: grey tongues under every ledge, a dark foot, and places that were made good in another tone.
function weathered(f:Face,l:number,ledge:number,foot:number,n:number,seed:number,low:boolean,open:readonly number[]=[],wide=0){
 if(low)return;const shut=(u:number,w:number)=>open.every(o=>abs(o-u)>wide+w);let v=seed;const r=()=>(v=v*16807%2147483647)/2147483647,wet=paint('render',0xb9ab8c),dark=paint('render',0xa39678),good=[0xefe4cb,0xd9c49c].map(c=>paint('render',c))
 for(let i=0;i<n;i++){const u=(r()*2-1)*(l-.3),h=.25+1.15*r()**3,W=.04+.11*r();if(shut(u,W)||h<.45)f.b.quad(wet,f.at(u-W,ledge,.075),f.at(u-W*.35,ledge-h*.8,.075),f.at(u+W*.2,ledge-h,.075),f.at(u+W,ledge,.075))}
 for(let i=0;i<n*.6;i++){const u=(r()*2-1)*(l-.6),W=.5+1.1*r(),h=.12+.45*r()*r(),k=6;if(shut(u,W))for(let j=0;j<k;j++){const a=-1+2*j/k,c=-1+2*(j+1)/k,y=(t:number)=>foot+h*(1-t*t)*(.75+.25*sin(t*7+i));f.b.quad(dark,f.at(u+W*a,foot,.085),f.at(u+W*c,foot,.085),f.at(u+W*c,y(c),.085),f.at(u+W*a,y(a),.085))}}
 for(let i=0;i<n*.35;i++){const u=(r()*2-1)*(l-.9),y=foot+1+(ledge-foot-2)*r(),W=.25+.6*r()*r(),h=.2+.5*r(),k=9;if(!shut(u,W*1.2))continue;const P=(j:number)=>{const a=2*PI*j/k,q=.7+.4*sin(j*2.4+i);return f.at(u+W*q*cos(a),y+h*q*sin(a),.06)};for(let j=0;j<k;j++)f.b.tri(good[i%2],f.at(u,y,.06),P(j),P((j+1)%k))}
}
export function raffaello(k:Work,low:boolean){
 const {b}=k,Y=houses.raffaello.y-.1,C=cream(),R=rose(),L=pale(),G=glass(),K=clay(),S=travertine(),{f,w}=front(b,[32.8,-89.5],[11,-85.1],Y),d=19.2,H=8.5,m=4.45
 // The house itself: plain below, above it fields of rose between flat pilasters, and a loggia of six bays.
 for(const [g,l,n] of [[f,w,7],[f.turned(-w,0,-d/2,-PI/2),d/2,5],[f.turned(w,0,-d/2,PI/2),d/2,5]] as const){
  g.sheet(C,-l,-1.5,l,m);g.box(S,-l-.05,l+.05,-1.5,.35,-.1,.07,'k');g.box(L,-l-.08,l+.08,m,m+.32,-.1,.12,'k');{const q=4*l/n;for(const [a,z] of n===7?[[-l,-l+q],[l-q,l]]:[[-l,l]])g.sheet(R,a,m+.32,z,H-.75,-.03)}g.box(L,-l-.06,l+.06,H-.75,H-.28,-.1,.09,'k');g.box(L,-l-.06,l+.06,m+.32,m+.8,-.1,.04,'k')
  const e=2*l/n;for(let i=0;i<=n;i++){const u=-l+i*e,x=i===0?.22:i===n?-.22:0;if(n===7&&(i===3||i===4))continue;g.box(L,u+x-.2,u+x+.2,m+.32,H-.75,-.05,.08,'k');if(!low)g.box(L,u+x-.28,u+x+.28,H-.98,H-.75,-.05,.14,'k')}
  if(n===7){
   // The loggia, glazed long ago behind its seven columns.
   const a=-l+2*e,z=l-2*e;g.box(paint('render',0x6f5b4e),a,z,m+.32,H-.75,-1.9,-1.86,'k');g.box(C,a,z,m+.32,m+.84,-1.9,-.02,'k');for(const u of [a,z])g.box(C,u-.03,u+.03,m+.32,H-.75,-1.9,-.02,'k');g.box(paint('timber',0x4c463e),a,z,m+.84,m+1.06,-.62,-.52,'k');g.box(G,a,z,m+1.06,H-.8,-.6,-.56,'k');if(!low)for(let i=0;i<=12;i++){const u=a+(z-a)*i/12;g.box(paint('timber',0x4c463e),u-.035,u+.035,m+1.0,H-.75,-.6,-.52,'k')}for(let i=0;i<=6;i++){const [x,y,q]=g.at(a+(z-a)*i/6,m+.8,.02);b.turn(L,x,q,[[.2,y],[.2,y+.1],[.155,y+.16],[.135,y+2.35],[.19,y+2.45],[.21,y+2.5]],low?6:10)}
   for(const i of [0,1,5,6])framed(g,L,G,-l+(i+.5)*e,m+1.0,1.24,2.05,low)
   for(let i=0;i<4;i++){const u=-l+(i+.5)*2*l/4;g.box(L,u-.72,u+.72,.0,2.45,0,.05,'k');g.box(green(),u-.55,u+.55,.0,2.3,.02,.07,'k');for(let j=0,q=low?5:9;j<q;j++){const p=PI*j/q,t=PI*(j+1)/q,A=(r:number,a:number,o:number)=>g.at(u-r*cos(a),2.55+r*sin(a),o);b.quad(L,A(.55,p,.05),A(.55,t,.05),A(.74,t,.05),A(.74,p,.05));b.tri(paint('render',0xb9ae98),g.at(u,2.55,.03),A(.55,t,.03),A(.55,p,.03))}}
  }else for(let i=0;i<n;i+=2){const u=-l+(i+.5)*e;framed(g,L,G,u,m+1.0,1.24,2.05,low);for(const q of [-1,1])g.box(green(),u+q*.86-.23,u+q*.86+.23,m+1.12,m+2.93,.06,.13,'k')}
 }
 f.turned(0,0,-d,PI).sheet(C,-w,-1.5,w,H)
 b.pipe(paint('zinc',0x6d4a3a),[f.at(-w+3.4,0,.12),f.at(-w+3.4,H-.4,.12)],.05,low?4:6);b.pipe(paint('zinc',0x6d4a3a),[f.at(w-2.6,0,.12),f.at(w-2.6,H-.4,.12)],.05,low?4:6)
 f.box(L,-w-.7,w+.7,H-.28,H-.1,-d-.7,.7,'t');hip(new Face(b,f.x,f.y,f.z,f.yaw),{u0:-w-.85,u1:w+.85,o0:-d-.85,o1:.85,v:H,rise:1.9,tiles:K,trim:paint('timber',0x5d4636),step:low?.9:.42,flat:.35})
 // The wing with the terrace on it, the chapel front that stands on the terrace, and the porch at its end.
 const {f:g,w:v}=front(b,[10.6,-87.3],[-6.3,-84],Y),D=16.2,E=4.9;g.sheet(C,-v,-1.5,v,0);g.sheet(C,-v,3.6,v,E);g.sheet(C,-v,0,-v+.6,3.6);g.sheet(C,v-.6,0,v,3.6);g.box(S,-v-.05,v+.05,-1.5,.35,-.1,.07,'k');g.box(L,-v-.25,v+.25,E-.1,E+.18,-.2,.3);g.box(L,-v,v,E-.75,E-.6,-.1,.06,'k')
 weathered(g,v,E-.75,.35,26,11,low,[-2,-1,0,1,2].map(i=>i*(2*v-1.2)/5),1.0);weathered(f,w,m,.35,34,23,low,[-3,-1,1,3].map(i=>i*w/4),.8)
 arches(g,L,{u0:-v+.6,u1:v-.6,n:5,v0:0,v1:3.6,w:1.9,spring:2.35,glass:G,bars:paint('timber',0x4c463e),low,deep:.7})
 const p=g.turned(v,0,-D/2,PI/2);p.sheet(C,-D/2,-1.5,-6.2,E);p.sheet(C,6.2,-1.5,D/2,E);p.box(L,-D/2,D/2,3.6,E,-.6,.02);p.box(L,-D/2-.25,D/2+.25,E-.1,E+.18,-.2,.35);p.box(paint('render',0x9c917c),-6.2,6.2,-1.5,3.6,-3,-2.9,'k');for(let i=0;i<6;i++){const [x,y,z]=p.at(-5.2+i*2.08,-.1,-.3);b.turn(L,x,z,[[.36,y],[.33,y+.2],[.29,y+.3],[.25,y+3.35],[.34,y+3.5],[.36,y+3.72]],low?7:12)}
 b.quad(paint('concrete',0xbdb5a4),g.at(-v,E+.18,.2),g.at(v,E+.18,.2),g.at(v,E+.18,-D),g.at(-v,E+.18,-D));g.turned(0,0,-D,PI).sheet(C,-v,-1.5,v,E)
 for(const [q,l] of [[g,v],[p,D/2]] as const){const n=round(l);for(let i=0;i<=n;i++)q.box(iron(),-l+2*l*i/n-.02,-l+2*l*i/n+.02,E+.18,E+1.15,.05,.09,'tb');for(const y of [.55,1.12])q.box(iron(),-l,l,E+y,E+y+.035,.05,.09,'lr')}
 const c=p.turned(0,E+.18,-4.4,0),h=3.1;c.sheet(C,-3.3,0,3.3,h);c.turned(3.3,0,-5,PI/2).sheet(C,-5,0,5,h);{
  // Towards the ring it is rose too, with three doors to the terrace, and lies under the same low roof of pale clay.
  const q=c.turned(-3.3,0,-5,-PI/2);q.sheet(R,-5,0,5,h);for(const u of [-3.1,0,3.1]){framed(q,L,G,u,0,1.36,2.5,low)}
  for(const u of [-4.8,4.8])q.box(L,u-.2,u+.2,0,h,0,.07,'k');q.box(L,-5,5,h-.34,h-.06,0,.10,'k')
 }b.tri(C,c.at(-3.3,h),c.at(3.3,h),c.at(0,h+1.5));c.box(L,-3.5,3.5,h-.12,h+.06,-.1,.2,'k')
 for(const s of [-1,1]){const P=(u:number,y:number,o:number)=>c.at(s*u,y,o);b.leaf(K[0],P(3.7,h-.12,.35),P(0,h+1.62,.35),P(0,h+1.62,-10),P(3.7,h-.12,-10));b.bar(L,P(3.65,h-.06,.3),P(0,h+1.6,.3),.24,.22)}
 c.box(G,-.55,.55,.8,2.2,.0,.06,'k');b.bar(iron(),c.at(0,h+1.6,.2),c.at(0,h+2.5,.2),.05,.05);b.bar(iron(),c.at(-.3,h+2.2,.2),c.at(.3,h+2.2,.2),.05,.05)
}
