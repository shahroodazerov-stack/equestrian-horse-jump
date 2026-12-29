// The long range at the back of the court: the great hall on the left, the chapel on the right, between them the porch with four Doric
// columns, and over it the lantern. Photographs 0001 (from the ring), 0245 and 0271 (from the court), 0255, and 0269 for the covered walk.
import {Body,type P3} from './body'
import {Face,courses,dial,gable} from './joinery'
import {lot} from './lived'
import {brick,cornice,drain,front,lead,mossy,red,slates,smoked,white} from './london-mason'
import {arches,ball,column,pediment} from './masonry'
import type {Work} from './parts'
import {ripple} from './sward'
import {paint} from './surfaces'

const {PI,abs,cos,max,min,round,sin}=Math
// Portland stone under many coats of limewash, the bare stone of the lantern, and old lead in small panes.
const wash=()=>paint('precast',0xc3bdb0),bare=()=>paint('precast',0x9b968a),leaded=()=>paint('glass',0x2b343b),sheen=()=>paint('canvas',0xbdb8ae),came=()=>paint('zinc',0x8c9190),oak=()=>paint('timber',0x4f3524),panel=()=>paint('timber',0x66452b),dim=()=>paint('render',0x191714)

// A wall with openings that go through it: the front between them, and the sides of each.
function pierced(f:Face,m:()=>ReturnType<typeof paint>,u0:number,u1:number,v0:number,v1:number,o:number,deep:number,holes:readonly (readonly [number,number,number,number])[]){
 const {b}=f,U=[...new Set([u0,u1,...holes.flatMap(h=>[h[0],h[1]])])].sort((a,c)=>a-c),V=[...new Set([v0,v1,...holes.flatMap(h=>[h[2],h[3]])])].sort((a,c)=>a-c)
 for(let i=1;i<U.length;i++){let from=-1;for(let j=1;j<=V.length;j++){const u=(U[i-1]+U[i])/2,v=j<V.length?(V[j-1]+V[j])/2:NaN,open=j===V.length||holes.some(h=>u>h[0]&&u<h[1]&&v>h[2]&&v<h[3]);if(!open){if(from<0)from=V[j-1]}else if(from>=0){f.sheet(m(),U[i-1],from,U[i],V[j-1],o);from=-1}}}
 for(const [a,c,y,t] of holes){b.quad(m(),f.at(a,y,o),f.at(a,y,o-deep),f.at(a,t,o-deep),f.at(a,t,o));b.quad(m(),f.at(c,y,o-deep),f.at(c,y,o),f.at(c,t,o),f.at(c,t,o-deep));b.quad(m(),f.at(a,t,o),f.at(a,t,o-deep),f.at(c,t,o-deep),f.at(c,t,o));b.quad(m(),f.at(a,y,o-deep),f.at(a,y,o),f.at(c,y,o),f.at(c,y,o-deep))}
}
// Bars of lead over a window: three upright, flat iron across, and the small casement somebody opened.
function leads(f:Face,u:number,r:number,y0:number,y1:number,o:number,crown:number){
 for(const s of [-.5,0,.5])f.box(came(),u+s*r-.022,u+s*r+.022,y0,y1+crown*Math.sqrt(1-s*s)*.97,o,o+.05,'ktb')
 const n=round((y1+crown*.6-y0)/.56);for(let j=1;j<=n;j++){const y=y0+j*.56,w=y>y1?r*Math.sqrt(max(0,1-((y-y1)/crown)**2)):r;f.box(came(),u-w,u+w,y-.018,y+.018,o,o+.045,'klr')}
}
const letters=(k:Work,name:string,text:string)=>k.print.face(name,1400,48,(c,w,h)=>{c.fillStyle='#c6bfae';c.fillRect(0,0,w,h);c.fillStyle='#46382c';c.textAlign='center';c.textBaseline='middle';c.font='600 31px "EB Garamond",serif';c.letterSpacing='2px';c.fillText(text,w/2,h*.55,w*.975)})

export function range(k:Work){
 const {b,low}=k,{wing:X,eave,court}=front,z0=front.west[1]-.45,z1=front.east[0]+.45,mid=22.7,f=new Face(b,X,0,mid,-PI/2),v=eave-.4,tiles=slates(),B=brick(),L=z0-mid,R=z1-mid,p=6.8
 for(const [a,c,e] of [[L,-p,-1],[p,R,1]] as const){
  // Seven tall windows with round heads deep in the brick, a red panel over each of them.
  const n=7,d=(c-a)/n,r=.90,y0=6.9,y1=10.28,q=low?6:12,deep=.34
  arches(f,B,{u0:a,u1:c,n,v0:y0,v1:v-.6,w:2*r,spring:y1,deep,low,tone:(u,y)=>smoked(u+f.z,y,v)});cornice(f,a,c,v,low)
  for(let i=0;i<n;i++){
   const u=a+(i+.5)*d,g=.55+.6*lot(f.at(u,1),6),P=(k_:number,w:number,o:number)=>f.at(u-k_*cos(w),y1+k_*sin(w),o)
   b.hue=[g,g*1.02,g*1.05];f.sheet(leaded(),u-r,y0,u+r,y1,-deep+.03);for(let j=0;j<q;j++)b.tri(leaded(),f.at(u,y1,-deep+.03),P(r,PI*(j+1)/q,-deep+.03),P(r,PI*j/q,-deep+.03));b.hue=undefined
   // The lattice of the old panes throws the sky back: grey and light over most of the window, dark where the arch and the sill keep it off (0255).
   if(i%7!==3){const t=.34+.16*lot(f.at(u,3),6),low_=y0+.55+.9*lot(f.at(u,4),7);b.hue=[t,t*1.07,t*1.17];f.sheet(sheen(),u-r+.03,low_,u+r-.03,y1+.12,-deep+.034);b.hue=undefined}
   // Rubbed red brick around it, each side cut in long and short, and the panel that is set back in a frame of the same.
   for(let j=0;j<q;j++){const t=PI*j/q,w=PI*(j+1)/q;b.quad(red(),P(r,t,.09),P(r,w,.09),P(r+.36,w,.09),P(r+.36,t,.09));b.quad(red(),P(r,t,-.12),P(r,w,-.12),P(r,w,.09),P(r,t,.09))}
   for(const s of [-1,1]){const x=u+s*r;f.box(red(),min(x,x+s*.34),max(x,x+s*.34),y0,y1,-.12,.09,'kb')}
   for(const [m0,m1,w0,w1] of [[-1.0,1.0,12.86,12.98],[-1.0,1.0,11.80,11.92],[-1.0,-.88,11.92,12.86],[.88,1.0,11.92,12.86]] as const)f.box(red(),u+m0,u+m1,w0,w1,0,.19,'k');b.hue=[1.12,1.06,1.04];f.sheet(red(),u-.88,11.92,u+.88,12.86,.10);b.hue=undefined
   if(!low)leads(f,u,r,y0,y1,-deep+.04,r);if(i%3===2)drain(f,a+(i+1)*d-(i===6?.4:0),6.9,v)
  }
  // The covered walk: pairs of columns, a beam with words on it, behind them oak panels under a cream wall with the slabs of the regiments.
  const D=3.0,g=f.turned(0,0,D,0),y=5.75,Q=c-a,W=wash(),bays=n;f.sheet(paint('render',0xb7ad97),a,4.42,c,y+.2,.03);f.box(W,a,c,y,6.62,D-.55,D,'k');f.box(W,a-.05,c+.05,6.62,6.76,D-.62,D+.12,'k');f.box(W,a-.10,c+.10,6.76,6.92,D-.7,D+.26,'k')
  b.quad(lead(),f.at(a,6.93,D+.26),f.at(c,6.93,D+.26),f.at(c,7.18,0),f.at(a,7.18,0));f.box(W,a,c,y+.18,y+.30,0,D-.5,'t')
  f.box(panel(),a,c,court,4.30,0,.10,'k');f.box(panel(),a,c,4.30,4.42,0,.20,'k');f.box(oak(),a,c,court,court+.24,.10,.15,'k')
  if(!low){const m=round(Q/1.02);for(let i=0;i<=m;i++){const u=a+Q*i/m;f.box(oak(),max(a,u-.07),min(c,u+.07),court+.24,4.30,.10,.15,'ktb')}}
  f.box(oak(),a+.4,c-.4,court+.42,court+.50,.15,.62,'');for(let i=0;i<=(low?4:14);i++){const u=a+.6+(Q-1.2)*i/(low?4:14);f.box(oak(),u-.05,u+.05,court,court+.42,.46,.56,'b')}
  for(let i=0;i<bays;i++)for(let j=0;j<3;j++){const u=a+(i+(j+.5)/3)*d,t=lot(f.at(u,2),8),s=lot(f.at(u,2),9),w=.34+.10*s;b.hue=[.8+.3*s,.8+.3*s,.78+.3*s];f.box(t<.34?dim():t<.8?paint('render',0x8f897c):paint('timber',0x3c3026),u-w,u+w,4.60,5.42+.12*s,.03,.15,'k')}b.hue=undefined
  for(let i=0;i<=n;i++){const u=a+.42+(Q-.84)*i/n,one=i===0||i===n;for(const s of one?[0]:[-.29,.29])column(b,W,...g.at(u+s,court+.12,-.28),y-court-.12,.185,low);g.box(W,u-(one?.3:.62),u+(one?.3:.62),court-.1,court+.12,-.58,.02,'kb')}
  // The veterans' benches, one before every bay.
  if(!low)for(let i=0;i<n;i++){const u=a+(i+.5)*d+.5*(lot(f.at(i,3),2)-.5),h=g.turned(u,court,.75,0),t=.7+.5*lot([u,i,2]),m=paint('timber',0x6d4630);b.hue=[t,t,t];for(const x of [-.85,.85]){h.box(m,x-.05,x+.05,0,.62,.0,.08,'b');h.box(m,x-.05,x+.05,0,.95,-.50,-.42,'b');h.box(m,x-.05,x+.05,.60,.67,-.5,.1,'')}h.box(m,-.9,.9,.40,.46,-.44,.06,'');for(const x of [.58,.74,.90])h.box(m,-.9,.9,x-.05,x+.04,-.49,-.45,'');b.hue=undefined}
  const face=letters(k,'beam'+e,e<0?'IN SUBSIDIUM ET LEVAMEN EMERITORUM SENIO BELLOQUE FRACTORUM CONDIDIT CAROLUS SECUNDUS':'AUXIT JACOBUS SECUNDUS PERFECERE GULIELMUS ET MARIA REX ET REGINA ANNO DOMINI MDCXCII');k.print.quad(g.at(a,y+.04,.06),g.at(c,y+.04,.06),g.at(c,y+.85,.06),g.at(a,y+.85,.06),face)
 }
 porch(k,f,v,p)
 // The roof, and the gable of slates that runs from the porch into its ridge.
 {const q=X-.5,r=X+9.2,t=X+19,P=(x:number,y:number,z:number):P3=>[x,y,z];courses(b,tiles,P(q,v+.1,z0-1),P(q,v+.1,z1+1),P(r,20.1,z1+4),P(r,20.1,z0-4),low?1.6:.34,undefined,.035,low?undefined:mossy);b.quad(tiles[1],P(t,v,z1),P(t,v,z0),P(r,20.1,z0-4),P(r,20.1,z1+4));b.bar(lead(),P(r,20.18,z0-4),P(r,20.18,z1+4),.5,.22);new Face(b,X+18.5,0,mid,PI/2).sheet(B,-R-12,0,-L+12,v)
  for(let i=0;i<(low?0:9);i++){const z=z0+4+(z1-z0-8)*i/8;if(abs(z-mid)>5)b.slab(lead(),r,20.42,z,1.0,.34,1.7,'b')}
  gable(f,{u0:-7,u1:7,v:v+.35,rise:4.2,deep:9.4,over:.25,tiles,trim:lead(),step:low?1.6:.5})
  // Lead in the two valleys.
  for(const s of [-1,1])b.bar(lead(),f.at(s*7.2,v+.35,-.6),f.at(s*.4,20.1,-9.2),.55,.12)}
 lantern(b,X+9.4,20.0,mid,low)
}
// Three metres deep. The wall behind lies in its shade: a tall leaded window over the great door, on both sides two niches and a low door.
function porch(k:Work,f:Face,v:number,p:number){
 const {b,low}=k,{court}=front,A=wash(),out=2.7,g=f.turned(0,0,out,0),top=12.65,deep=.50,o=.10,n=low?8:22
 const holes:[number,number,number,number][]=[[-1.22,1.22,8.35,11.55],[-1.25,1.25,court,7.05]];for(const s of [-1,1]){const u=s*3.75;holes.push([u-.82,u+.82,8.6,11.5],[u-.62,u+.62,5.3,7.2],[u-.5,u+.5,court,4.35])}
 pierced(f,wash,-p,p,court,top,o,deep,holes);for(const [a,c,y,t] of holes)if(Math.abs(a+c)>2&&y>5)f.sheet(wash(),a,y,c,t,o-deep)
 // The window in its frame, the oak door with its panels and the light over it, one leaf open to the dark hall.
 f.sheet(leaded(),-1.22,8.35,1.22,11.55,o-deep+.05);if(!low)leads(f,0,1.22,8.35,11.0,o-deep+.06,.55);for(const [a,c,y,t] of [[-1.5,-1.22,8.2,11.75],[1.22,1.5,8.2,11.75],[-1.5,1.5,11.55,11.85],[-1.6,1.6,8.05,8.35]] as const)f.box(A,a,c,y,t,o,o+.14,'k')
 f.sheet(dim(),-1.25,court,1.25,6.0,o-deep);f.box(oak(),-1.25,1.25,5.95,6.12,o-deep,o-deep+.14,'k');f.sheet(leaded(),-1.25,6.05,1.25,7.05,o-deep+.05);f.box(oak(),-1.25,0,court,5.95,o-deep,o-deep+.16,'k');if(!low){for(const y of [2.7,3.8,4.9])for(const x of [-.92,-.36])f.box(oak(),x-.2,x+.2,y,y+.85,o-deep+.16,o-deep+.24,'k');b.quad(oak(),f.at(1.25,court,o-deep+.05),f.at(1.02,court,o-deep+1.13),f.at(1.02,5.95,o-deep+1.13),f.at(1.25,5.95,o-deep+.05))}
 for(const [a,c,y,t] of [[-1.6,-1.25,court,7.05],[1.25,1.6,court,7.05],[-1.6,1.6,7.05,7.4],[-1.8,1.8,7.4,7.62]] as const)f.box(A,a,c,y,t,o,y>7.3?o+.32:o+.16,'k')
 for(const s of [-1,1]){const u=s*3.75;f.box(A,u-1.0,u+1.0,8.42,8.6,o,o+.16,'k');f.box(A,u-.8,u+.8,5.14,5.3,o,o+.14,'k');f.box(oak(),u-.5,u+.5,court,4.35,o-deep,o-deep+.08,'k');f.box(A,u-.72,u+.72,4.35,4.55,o,o+.12,'k');f.box(paint('zinc',0x3c4440),s*2.35-.32,s*2.35+.32,3.9,4.7,o,o+.05,'k')
  // A flat pillar against the wall behind each column, and the wall of the corner.
  for(const u_ of [2.45,5.75])f.box(A,s*u_-.62,s*u_+.62,court,top-.5,o,o+.30,'k');for(const u_ of [2.45,5.75])f.box(A,s*u_-.74,s*u_+.74,top-.62,top-.2,o,o+.42,'k')}
 // The columns: no flutes, a round foot on a square one, a little belly, the neck with its ring.
 for(const u of [-5.6,-2.45,2.45,5.6]){g.box(A,u-.88,u+.88,court,court+.34,-.88,.88,'b');b.turn(A,...((q:P3)=>[q[0],q[2]] as const)(g.at(u,0,0)),[[.86,court+.34],[.90,court+.46],[.86,court+.60],[.76,court+.68],[.745,court+.8],[.745,court+3.6],[.70,court+6.6],[.625,top-1.02],[.68,top-.98],[.68,top-.90],[.63,top-.86],[.63,top-.62],[.70,top-.56],[.84,top-.34]],n);g.box(A,u-.87,u+.87,top-.34,top-.10,-.87,.87,'');g.box(A,u-.80,u+.80,top-.10,top,-.80,.80,'')}
 // Beam in two steps, a band, the frieze with its three-slotted blocks, and drops under them.
 g.box(A,-p-.02,p+.02,top,top+.50,-out-.1,.70,'k');f.box(paint('render',0xa79f90),-p,p,top-.02,top+.02,o,out-.7,'');g.box(A,-p-.10,p+.10,top+.50,top+.60,-out,.80,'k');g.box(A,-p,p,top+.60,v-.55,-out-.1,.70,'k')
 if(!low){for(let i=0;i<13;i++){const u=-p+.36+i*(2*p-.72)/12;for(const x of [-.17,0,.17])g.box(A,u+x-.055,u+x+.055,top+.60,v-.62,.70,.77,'k');g.box(A,u-.25,u+.25,top+.42,top+.50,.70,.77,'k')}
  for(const s of [-1,1]){const h=f.turned(s*p,0,0,s*PI/2);for(let i=0;i<4;i++){const u=-s*(.5+i*.72);for(const x of [-.17,0,.17])h.box(A,u+x-.055,u+x+.055,top+.60,v-.62,0,.07,'k')}}}
 // The gable: a deep white cornice with small blocks all the way up, and the clock on its square slab, open to the stone behind the numbers.
 cornice(g,-p-.2,p+.2,v+.15,low);pediment(g,A,-p-.2,p+.2,v+.3,4.05,.62,9,slates()[0]);const c=g.turned(0,0,.42,0),y=v+1.92;b.tri(wash(),c.at(-p+.7,v+.36),c.at(p-.7,v+.36),c.at(0,v+3.95));c.box(A,-1.22,1.22,v+.62,v+3.16,0,.12,'k')
 dial(k,c.turned(0,0,.06,0),0,y,1.02,low,paint('zinc',0xa98a45),'#26221d','#b9b19d')
 if(!low)for(const s of [-1,1])for(let i=0;i<24;i++){const t=(i+.5)/24,u=s*(p-.1)*(1-t),w=v+.42+3.62*t;c.box(white(),u-.07,u+.07,w-.16,w+.0,.02,.24,'k')}
}
// The lantern: a square tower of bare stone, on every side a leaded window over a small one, at each corner free columns that carry a piece of
// the cornice and a ball; above it a low storey with an opening, eight ribs of lead on a dome, a gilded ball and the vane.
function lantern(b:Body,x:number,y:number,z:number,low:boolean){
 const S=bare(),L=paint('zinc',0x646b70),G=paint('zinc',0xc4963a),iron=paint('steel',0x23262a),h=1.42,c=1.80,n=low?6:12
 // Rain washes the shafts pale and leaves soot under every ledge.
 const tone=(i:number,v:number,k=1)=>{const t=k*(.78+.34*ripple(i*3.7+v,v*1.3));b.hue=[t,t*.985,t*.95]}
 for(let i=0;i<4;i++){
  const f=new Face(b,x,y,z,-PI/2+i*PI/2);tone(i,1);f.box(S,-c-.36,c+.36,-1.4,.72,0,c+.36,'k');tone(i,2,1.06);f.box(S,-c-.46,c+.46,.72,.92,0,c+.46,'kb')
  // The wall with its two windows.
  tone(i,3,.94);pierced(f,bare,-h,h,.92,6.3,h,.26,[[-.50,.50,1.15,2.20],[-.56,.56,2.92,5.05]]);for(const [w,v0,v1] of [[.50,1.15,2.20],[.56,2.92,5.05]] as const){b.hue=undefined;f.sheet(leaded(),-w,v0,w,v1,h-.24);if(!low){for(const u of [-.2,.2])f.box(came(),u-.02,u+.02,v0,v1,h-.23,h-.18,'ktb');for(let v=v0+.4;v<v1;v+=.4)f.box(came(),-w,w,v-.016,v+.016,h-.23,h-.19,'klr')}}
  tone(i,4,1.08);for(const s of [-1,1])f.box(S,s*.56+(s<0?-.17:0),s*.56+(s<0?0:.17),2.80,5.12,h,h+.10,'k');f.box(S,-.92,.92,2.62,2.80,h,h+.20,'k');f.box(S,-.86,.86,5.12,5.34,h,h+.18,'k')
  // Its little gable.
  b.tri(S,f.at(-.96,5.44,h+.24),f.at(.96,5.44,h+.24),f.at(0,5.98,h+.24));f.box(S,-1.0,1.0,5.34,5.46,h,h+.34,'k');for(const s of [-1,1])b.bar(S,f.at(s*1.02,5.44,h+.18),f.at(0,6.02,h+.18),.30,.12)
  // Flat pillars at the ends of the wall, one free column at the corner and one more beside it on each side.
  for(const s of [-1,1]){tone(i+s,5);f.box(S,s*(h-.20)-.20,s*(h-.20)+.20,.92,5.86,h,h+.12,'k')
   tone(i+s,6,1.05);if(!low||s>0)b.turn(S,...((q:P3)=>[q[0],q[2]] as const)(f.at(s*(c-.60),0,c)),[[.24,y+.92],[.24,y+1.06],[.185,y+1.16],[.18,y+3.0],[.155,y+5.46],[.20,y+5.52],[.24,y+5.72],[.24,y+5.86]],n)
   tone(i+s,7,.92);f.box(S,s*(c-.30)-.58,s*(c-.30)+.58,5.86,6.14,h-.1,c+.24,'k');f.box(S,s*(c-.30)-.54,s*(c-.30)+.54,6.14,6.44,h-.1,c+.18,'k');tone(i+s,8,1.08);f.box(S,s*(c-.30)-.70,s*(c-.30)+.70,6.44,6.56,h-.1,c+.38,'k');f.box(S,s*(c-.30)-.78,s*(c-.30)+.78,6.56,6.72,h-.1,c+.50,'k')}
  tone(i,9,.94);f.box(S,-h,h,5.86,6.44,h-.3,h+.24,'k');tone(i,10,1.06);f.box(S,-h,h,6.44,6.72,h-.3,h+.50,'k')
  // The low storey under the dome, its corners cut off.
  tone(i,11);pierced(f,bare,-1.16,1.16,6.7,8.32,1.50,.3,[[-.56,.56,7.18,7.86]]);b.hue=undefined;f.sheet(dim(),-.56,7.18,.56,7.86,1.22);tone(i,12,1.08);f.box(S,-.72,.72,7.02,7.18,1.5,1.62,'k');for(const s of [-1,1])f.box(S,s*.98-.14,s*.98+.14,6.72,8.04,1.5,1.62,'k');f.box(S,-1.24,1.24,8.04,8.18,1.4,1.68,'k');f.box(S,-1.32,1.32,8.18,8.36,1.4,1.84,'k')
  {const u=f.turned(1.33,0,1.33,PI/4);u.box(S,-.26,.26,6.7,8.04,-.3,.0,'k');u.box(S,-.34,.34,8.04,8.18,-.3,.14,'k');u.box(S,-.42,.42,8.18,8.36,-.3,.28,'k')}
  // The column on the very corner, the block over it and the ball.
  {const q=f.at(c,0,c);tone(i,13,1.05);b.turn(S,q[0],q[2],[[.26,y+.92],[.26,y+1.06],[.20,y+1.16],[.19,y+3.0],[.165,y+5.46],[.21,y+5.52],[.26,y+5.72],[.26,y+5.86]],n);b.slab(S,q[0],y+6.86,q[2],.46,.30,.46,'b');b.turn(S,q[0],q[2],[[.12,y+7.0],[.09,y+7.10],[.15,y+7.16]],n);ball(b,S,q[0],y+7.32,q[2],.23,n)}
 }
 b.hue=undefined
 // The dome swells a little over its foot. Broad ribs, a joint of lead every hand between them, and streaks below the neck.
 const line:readonly (readonly [number,number])[]=[[1.70,8.34],[1.80,8.52],[1.80,9.0],[1.72,9.6],[1.52,10.25],[1.18,10.85],[.76,11.28],[.44,11.5]];b.turn(L,x,z,line.map(([r,v])=>[r,y+v]),low?12:32)
 if(!low)for(let i=0;i<8;i++){const a=(i+.5)*PI/4;b.pipe(paint('zinc',0x7d8488),line.map(([r,v])=>[x+(r+.015)*sin(a),y+v,z+(r+.015)*cos(a)] as P3),.085,5)}
 b.turn(L,x,z,[[.44,y+11.48],[.52,y+11.56],[.40,y+11.68],[.26,y+11.95],[.20,y+12.35],[.26,y+12.42],[.12,y+12.56]],n);ball(b,G,x,y+12.92,z,.40,low?8:16)
 // The vane: an iron rod with a scroll, the four winds and a gilded banner with a forked tail.
 b.pipe(iron,[[x,y+13.2,z],[x,y+16.3,z]],.05,5,.02,true);for(const a of [0,PI/2,PI,1.5*PI]){const q=(r:number,v:number):P3=>[x+r*sin(a),y+v,z+r*cos(a)];b.bar(iron,q(0,14.05),q(.62,14.05),.06,.06);b.bar(iron,q(.62,13.92),q(.62,14.2),.09,.05);if(!low)b.pipe(iron,[q(.05,13.4),q(.24,13.5),q(.30,13.75),q(.16,13.95)],.035,4)}
 {const q=(r:number,v:number):P3=>[x+r*.35,y+v,z+r*.94];b.leaf(G,q(.05,15.0),q(.75,15.02),q(.75,15.52),q(.05,15.55));b.leaf(G,q(.75,15.02),q(1.25,15.08),q(.95,15.27),q(.75,15.27));b.leaf(G,q(.75,15.27),q(.95,15.27),q(1.25,15.46),q(.75,15.52));b.bar(G,q(-.55,15.27),q(.05,15.27),.05,.05);b.bar(G,q(-.72,15.27),q(-.5,15.27),.16,.05)}
 ball(b,G,x,y+16.35,z,.07,6)
}
// King Charles the Second in gilded bronze, dressed as a Roman (photographs 0245 and 0248). He looks at the chapel, so the ring sees his cloak.
export function king(b:Body,x:number,y:number,z:number,h:number,yaw:number,low:boolean){
 const f=new Face(b,x,y,z,yaw),s=h/1.8,G=paint('zinc',0xd2a03a),n=low?6:12,at=(u:number,v:number,o:number):P3=>f.at(u*s,v*s,o*s),tube=(p:P3[],r:number,e:number)=>b.pipe(G,p,r*s,low?5:9,e*s,true)
 b.slab(G,x,y+.03*s,z,.62*s,.06*s,.62*s,'b')
 for(const [q,o] of [[-.10,.10],[.12,-.06]] as const){tube([at(q,.92,0),at(q*1.15,.52,o*.7),at(q*1.2,.10,o)],.105,.058);tube([at(q*1.2,.09,o-.04),at(q*1.25,.08,o+.17)],.055,.04)}
 // The short skirt of leather straps, the cuirass, the neck and the head with its long hair and the laurel.
 b.turn(G,x,z,[[.27,.60],[.24,.84],[.185,1.02],[.195,1.16],[.225,1.32],[.20,1.44],[.085,1.51],[.07,1.58]].map(([r,v])=>[r*s,y+v*s]),n)
 if(!low)for(let i=0;i<14;i++){const a=i*PI/7;b.bar(G,at(.225*sin(a),.92,.225*cos(a)),at(.29*sin(a),.58,.29*cos(a)),.075*s,.03*s)}
 ball(b,G,...at(0,1.68,.02),.105*s,n);ball(b,G,...at(0,1.655,-.05),.115*s,n);ball(b,G,...at(0,1.56,-.07),.095*s,n)
 // The right hand lowers the staff, the left one rests on the hip.
 tube([at(-.21,1.40,0),at(-.34,1.16,.0),at(-.40,.95,.16)],.066,.045);b.pipe(G,[at(-.36,1.02,.02),at(-.48,.78,.44)],.024*s,5);tube([at(.21,1.40,0),at(.38,1.18,-.03),at(.22,1.02,.12)],.066,.045)
 // The cloak hangs from both shoulders to the calves and swings a little to one side.
 const U=low?4:12,V=low?3:7,P=(i:number,j:number):P3=>{const u=i/U*2-1,v=j/V,w=.23+.13*v,fold=.045*v*cos(u*9+v*2.2)+.02*sin(u*17);return at(u*w+.10*v*v,1.45-1.06*v+.05*u*u*v,-.17*(1-.55*u*u)-.15*v-fold)}
 for(let i=0;i<U;i++)for(let j=0;j<V;j++)b.leaf(G,P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j))
}
