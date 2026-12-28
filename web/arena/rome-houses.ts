// The two houses that look into Piazza di Siena, at their real places and in their real size: the Casina
// dell'Orologio with its bell turret among the pines on the north side, and the Casina di Raffaello above
// the seats of the public. Measured on the survey and on photographs taken from all sides.
import {Body} from './body'
import {Face,dial,hip} from './joinery'
import {arches} from './masonry'
import type {Work} from './parts'
import {at,houses} from './rome-ground'
import {paint} from './surfaces'

const {atan2,hypot,PI,round,sin,cos}=Math
const ochre=()=>paint('render',0xc08a63),deep=()=>paint('render',0xb07850),travertine=()=>paint('stone',0xd8ccb2),band=()=>paint('render',0xe3d3b0),shutter=()=>paint('timber',0xa9aca6),glass=()=>paint('glass',0x28343a),clay=()=>[paint('fibre',0x8f6a52),paint('fibre',0xa07a60),paint('fibre',0x7b5d4b)],iron=()=>paint('steel',0x33383a),cream=()=>paint('render',0xead6b2),rose=()=>paint('render',0xc77f6a),pale=()=>paint('render',0xebe1cb),green=()=>paint('timber',0x2d4a3b)
// A front from its left to its right corner as somebody in the ring sees it, both as (s, t).
const front=(b:Body,l:[number,number],r:[number,number],y:number)=>{const [a,c]=at(...l),[d,e]=at(...r),w=hypot(d-a,e-c);return {f:new Face(b,(a+d)/2,y,(c+e)/2,atan2(-(e-c)/w,(d-a)/w)),w:w/2}}
// Two leaves folded back, or drawn.
function shutters(f:Face,u:number,v:number,w:number,h:number,open:boolean,low:boolean){
 const m=shutter();for(const s of [-1,1]){const x0=open?s*(w/2+.03):0,x1=open?s*(w+.02):s*w/2,a=u+Math.min(x0,x1),b=u+Math.max(x0,x1);f.box(m,a,b,v,v+h,.05,.10,'k');if(!low)for(let i=1;i<9;i++)f.box(iron(),a+.06,b-.06,v+h*i/9-.012,v+h*i/9+.012,.09,.104,'klr')}
}
const surround=(f:Face,m:ReturnType<typeof ochre>,u:number,v:number,w:number,h:number)=>{for(const s of [-1,1])for(let i=0,n=7;i<n;i++)f.box(m,u+s*(w/2+(i%2?.18:.26))-(i%2?.16:.24),u+s*(w/2+(i%2?.18:.26))+(i%2?.16:.24),v+h*i/n,v+h*(i+1)/n-.02,0,.05,'k');f.box(m,u-w/2-.4,u+w/2+.4,v+h,v+h+.38,0,.06,'k')}
export function clockHouse(k:Work,low:boolean){
 const {b}=k,Y=houses.clock.y-.25,{f,w}=front(b,[-41.9,75.5],[-15.9,70.2],Y),O=ochre(),D=deep(),S=travertine(),P=band(),H=11.7,back=17.8,wing=9.2,long=14.2
 // The wing along the lawn and the one that runs back behind it.
 const left=f.turned(-w,0,-back/2,-PI/2),right=f.turned(w,0,-wing/2,PI/2),rear=f.turned(0,0,-wing,PI),court=f.turned(-w+long,0,-(back+wing)/2,PI/2),far=f.turned(-w+long/2,0,-back,PI)
 for(const [g,l,n] of [[f,w,5],[left,back/2,3],[right,wing/2,2]] as const){
  // Ground floor: arches of rubbed blocks in a wall that leans a little, on a foot of travertine.
  g.sheet(O,-l,.9,l,5.55);g.box(S,-l-.08,l+.08,-1.2,.95,-.1,.13,'k')
  for(let i=0;i<n;i++){const u=-l+(i+.5)*2*l/n,W=1.05,m=low?6:10,Q=(R:number,a:number,o:number)=>g.at(u-R*cos(a),2.75+R*sin(a),o);g.sheet(glass(),u-W,.95,u+W,2.75,.03)
   for(let j=0;j<m;j++){const p=PI*j/m,q=PI*(j+1)/m;b.tri(glass(),g.at(u,2.75,.03),Q(W,q,.03),Q(W,p,.03));b.quad(D,Q(W,p,.12),Q(W,q,.12),Q(W+.62,q,.12),Q(W+.62,p,.12));b.quad(D,Q(W,q,.12),Q(W,p,.12),Q(W,p,.0),Q(W,q,.0));b.quad(D,Q(W+.62,p,.12),Q(W+.62,q,.12),Q(W+.62,q,.0),Q(W+.62,p,.0))}
   for(const s of [-1,1])g.box(D,u+s*(W+.3)-.3,u+s*(W+.3)+.3,.95,2.75,0,.10,'k');g.box(paint('timber',0xdad7cb),u-.04,u+.04,.95,3.75,.04,.09,'k');g.box(paint('timber',0xdad7cb),u-W,u+W,2.70,2.80,.04,.09,'k')}
  g.box(P,-l-.05,l+.05,5.55,5.95,-.1,.12,'k')
  // First floor, set back by a hand, with windows no two of which are used alike.
  g.sheet(O,-l,5.95,l,H,-.02);for(let i=0;i<n;i++){const u=-l+(i+.5)*2*l/n,narrow=n===5&&i>2;surround(g,D,u,7.2,narrow?.95:1.25,2.35);g.window(k,u,7.2,narrow?.95:1.25,2.35,{frame:paint('timber',0xe6e2d6),bars:[2,4],sill:false});if(narrow?i===3:true)shutters(g,u,7.2,1.25,2.35,(i+n)%4!==1,low)}
  g.box(P,-l-.05,l+.05,H-.9,H-.62,-.1,.10,'k')
  // The cornice on its brackets throws the shadow this front lives by, a plain parapet stands on it.
  g.box(S,-l-.95,l+.95,H,H+.42,-.2,1.0);g.box(P,-l-.2,l+.2,H-.3,H,-.1,.25,'k');for(let i=0,c=round(2*l/(low?1.8:.82));i<=c;i++){const u=-l+2*l*i/c;g.box(P,u-.11,u+.11,H-.28,H-.02,.1,.86,'k')}
  g.box(O,-l-.1,l+.1,H+.42,H+1.75,-.35,.10,'b');g.box(S,-l-.2,l+.2,H+1.75,H+1.9,-.45,.20)
 }
 for(const [g,l] of [[rear,w],[court,(back-wing)/2],[far,long/2]] as const){g.sheet(O,-l,-1,l,H+1.75);g.box(S,-l,l,H,H+.42,-.1,.6,'k')}
 const roof=(u0:number,u1:number,o0:number,o1:number)=>b.quad(paint('concrete',0xc9c4b8),f.at(u0,H+.9,o1),f.at(u1,H+.9,o1),f.at(u1,H+.9,o0),f.at(u0,H+.9,o0));roof(-w,w,-wing,0);roof(-w,-w+long,-back,-wing)
 // The turret: a square storey with a dial on every side, eight columns under a round roof, and the vane.
 const t=new Face(b,...f.at(-w+5,H+.8,-9.4),f.yaw),q=1.95,T=6.7;for(let i=0;i<4;i++){const g=new Face(b,t.x,t.y,t.z,t.yaw+i*PI/2),a=new Face(b,...g.at(0,0,q),g.yaw);a.sheet(O,-q,0,q,T);a.box(P,-q-.1,q+.1,T-.5,T-.3,-.1,.1,'k');a.box(S,-q-.45,q+.45,T,T+.3,-.2,.5);for(let j=0,c=low?4:8;j<=c;j++){const u=-q+2*q*j/c;a.box(P,u-.08,u+.08,T-.24,T,.05,.4,'k')}
  a.box(D,-q-.03,-q+.5,.0,T-.5,0,.06,'k');a.box(D,q-.5,q+.03,.0,T-.5,0,.06,'k');dial(k,a,0,4.2,1.18,low,S,'#30343a','#f1eee4')}
 const [x,y,z]=t.at(0,T+.3,0),n=low?10:22;b.turn(P,x,z,[[1.75,y],[1.75,y+.35],[1.62,y+.4]],n);b.quad(P,[x-1.3,y+.38,z+1.3],[x+1.3,y+.38,z+1.3],[x+1.3,y+.38,z-1.3],[x-1.3,y+.38,z-1.3])
 for(let i=0;i<8;i++){const a=i*PI/4+.39;b.turn(P,x+1.32*sin(a),z+1.32*cos(a),[[.2,y+.38],[.16,y+.5],[.14,y+2.5],[.2,y+2.62],[.21,y+2.72]],low?5:8)}
 b.turn(P,x,z,[[1.2,y+2.7],[1.6,y+2.72],[1.62,y+3.15],[1.9,y+3.2],[1.9,y+3.38]],n);b.turn(clay()[0],x,z,[[1.95,y+3.36],[1.1,y+3.78],[0,y+4.05]],n)
 b.pipe(iron(),[[x,y+4,z],[x,y+5.6,z]],.03,5);b.leaf(iron(),[x-.55,y+4.9,z],[x+.5,y+5.0,z],[x+.62,y+5.35,z],[x-.2,y+5.4,z]);b.leaf(iron(),[x-.1,y+5.2,z],[x+.25,y+5.2,z],[x+.05,y+5.75,z],[x-.45,y+5.7,z])
 // The low house in the angle behind, and the pipes from the roof.
 const c=f.turned(w-5.6,0,-wing-4,PI/2);c.box(O,-4,4,-1,3.8,-6,5.6);c.box(S,-4.2,4.2,3.8,4.0,-6.2,5.8)
 for(const u of [-w+.5,-2.2,w-.5])f.b.pipe(paint('zinc',0x8a5c42),[f.at(u,.4,.12),f.at(u,H-.3,.12)],.055,low?4:6)
}
export function raffaello(k:Work,low:boolean){
 const {b}=k,Y=houses.raffaello.y-.1,C=cream(),R=rose(),L=pale(),G=glass(),K=clay(),S=travertine(),{f,w}=front(b,[32.8,-89.5],[11,-85.1],Y),d=19.2,H=8.5,m=4.45
 // The house itself: plain below, above it fields of rose between flat pilasters, and a loggia of six bays.
 for(const [g,l,n] of [[f,w,7],[f.turned(-w,0,-d/2,-PI/2),d/2,5],[f.turned(w,0,-d/2,PI/2),d/2,5]] as const){
  g.sheet(C,-l,-1.5,l,m);g.box(S,-l-.05,l+.05,-1.5,.35,-.1,.07,'k');g.box(L,-l-.08,l+.08,m,m+.32,-.1,.12,'k');g.sheet(R,-l,m+.32,l,H-.75,-.03);g.box(L,-l-.06,l+.06,H-.75,H-.28,-.1,.09,'k');g.box(L,-l-.06,l+.06,m+.32,m+.8,-.1,.04,'k')
  const e=2*l/n;for(let i=0;i<=n;i++){const u=-l+i*e,x=i===0?.22:i===n?-.22:0;if(n===7&&(i===3||i===4))continue;g.box(L,u+x-.2,u+x+.2,m+.32,H-.75,-.05,.08,'k');if(!low)g.box(L,u+x-.28,u+x+.28,H-.98,H-.75,-.05,.14,'k')}
  if(n===7){
   // The loggia, glazed long ago behind its seven columns.
   const a=-l+2*e,z=l-2*e;g.box(paint('render',0x6f5b4e),a,z,m+.8,H-.75,-.9,-.86,'k');g.box(G,a,z,m+1.0,H-.85,-.5,-.46,'k');for(let i=0;i<=6;i++){const [x,y,q]=g.at(a+(z-a)*i/6,m+.8,.02);b.turn(L,x,q,[[.2,y],[.2,y+.1],[.155,y+.16],[.135,y+2.35],[.19,y+2.45],[.21,y+2.5]],low?6:10)}
   for(const i of [0,1,5,6])if(i!==1&&i!==5||1){const u=-l+(i+.5)*e;g.box(L,u-.62,u+.62,m+1.0,m+3.05,0,.06,'k');g.box(G,u-.46,u+.46,m+1.15,m+2.95,.02,.075,'k');shutters(g,u,m+1.15,.92,1.8,i%5===0,low)}
   for(let i=0;i<4;i++){const u=-l+(i+.5)*2*l/4;g.box(L,u-.72,u+.72,.0,2.45,0,.05,'k');g.box(green(),u-.55,u+.55,.0,2.3,.02,.07,'k');for(let j=0,q=low?5:9;j<q;j++){const p=PI*j/q,t=PI*(j+1)/q,A=(r:number,a:number,o:number)=>g.at(u-r*cos(a),2.55+r*sin(a),o);b.quad(L,A(.55,p,.05),A(.55,t,.05),A(.74,t,.05),A(.74,p,.05));b.tri(paint('render',0xb9ae98),g.at(u,2.55,.03),A(.55,t,.03),A(.55,p,.03))}}
  }else for(let i=0;i<n;i+=2){const u=-l+(i+.5)*e;g.box(L,u-.62,u+.62,m+1.0,m+3.05,0,.06,'k');g.box(G,u-.46,u+.46,m+1.15,m+2.95,.02,.075,'k');g.box(green(),u-.46,u-.02,m+1.15,m+2.95,.05,.10,'k');g.box(green(),u+.02,u+.46,m+1.15,m+2.95,.05,.10,'k')}
 }
 f.turned(0,0,-d,PI).sheet(C,-w,-1.5,w,H)
 b.pipe(paint('zinc',0x6d4a3a),[f.at(-w+3.4,0,.12),f.at(-w+3.4,H-.4,.12)],.05,low?4:6);b.pipe(paint('zinc',0x6d4a3a),[f.at(w-2.6,0,.12),f.at(w-2.6,H-.4,.12)],.05,low?4:6)
 f.box(L,-w-.7,w+.7,H-.28,H-.1,-d-.7,.7,'t');hip(new Face(b,f.x,f.y,f.z,f.yaw),{u0:-w-.85,u1:w+.85,o0:-d-.85,o1:.85,v:H,rise:2.7,tiles:K,trim:paint('timber',0x5d4636),step:low?.9:.42,flat:.35})
 // The wing with the terrace on it, the chapel front that stands on the terrace, and the porch at its end.
 const {f:g,w:v}=front(b,[10.6,-87.3],[-6.3,-84],Y),D=16.2,E=4.9;g.sheet(C,-v,-1.5,v,E);g.box(S,-v-.05,v+.05,-1.5,.35,-.1,.07,'k');g.box(L,-v-.25,v+.25,E-.1,E+.18,-.2,.3);g.box(L,-v,v,E-.75,E-.6,-.1,.06,'k')
 arches(g,L,{u0:-v+.6,u1:v-.6,n:5,v0:0,v1:3.6,w:1.7,spring:2.3,trim:L,glass:G,low})
 const p=g.turned(v,0,-D/2,PI/2);p.sheet(C,-D/2,-1.5,-6.2,E);p.sheet(C,6.2,-1.5,D/2,E);p.box(L,-D/2,D/2,3.6,E,-.6,.02);p.box(L,-D/2-.25,D/2+.25,E-.1,E+.18,-.2,.35);p.box(paint('render',0x9c917c),-6.2,6.2,-1.5,3.6,-3,-2.9,'k');for(let i=0;i<6;i++){const [x,y,z]=p.at(-5.2+i*2.08,-.1,-.3);b.turn(L,x,z,[[.36,y],[.33,y+.2],[.29,y+.3],[.25,y+3.35],[.34,y+3.5],[.36,y+3.72]],low?7:12)}
 b.quad(paint('concrete',0xbdb5a4),g.at(-v,E+.18,.2),g.at(v,E+.18,.2),g.at(v,E+.18,-D),g.at(-v,E+.18,-D));g.turned(0,0,-D,PI).sheet(C,-v,-1.5,v,E)
 for(const [q,l] of [[g,v],[p,D/2]] as const){const n=round(l);for(let i=0;i<=n;i++)q.box(iron(),-l+2*l*i/n-.02,-l+2*l*i/n+.02,E+.18,E+1.15,.05,.09,'tb');for(const y of [.55,1.12])q.box(iron(),-l,l,E+y,E+y+.035,.05,.09,'lr')}
 const c=p.turned(0,E+.18,-4.4,0),h=3.1;c.sheet(C,-3.3,0,3.3,h);c.turned(3.3,0,-5,PI/2).sheet(C,-5,0,5,h);c.turned(-3.3,0,-5,-PI/2).sheet(C,-5,0,5,h);b.tri(C,c.at(-3.3,h),c.at(3.3,h),c.at(0,h+1.5));c.box(L,-3.5,3.5,h-.12,h+.06,-.1,.2,'k')
 for(const s of [-1,1]){const P=(u:number,y:number,o:number)=>c.at(s*u,y,o);b.leaf(K[0],P(3.7,h-.12,.35),P(0,h+1.62,.35),P(0,h+1.62,-10),P(3.7,h-.12,-10));b.bar(L,P(3.65,h-.06,.3),P(0,h+1.6,.3),.24,.22)}
 c.box(G,-.55,.55,.8,2.2,.0,.06,'k');b.bar(iron(),c.at(0,h+1.6,.2),c.at(0,h+2.5,.2),.05,.05);b.bar(iron(),c.at(-.3,h+2.2,.2),c.at(.3,h+2.2,.2),.05,.05)
}
