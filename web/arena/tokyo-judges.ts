// The house of the judges and the timekeepers at Baji Koen. It stands askew at the corner by the gate, two floors of smooth slate
// plaster under a roof that rises to the ring. Measured from photograph 1290, taken from the sand before it in August 2021: both
// floors are open round both corners, without a frame, blinds hang behind the lower one, and the desk of the jury runs along the
// upper one. Lamps for the evenings are bolted to the roof, and behind it stand the twin poles of the warm-up ring.
import {group} from '../mesh'
import {pane} from '../glazing'
import {Body,type P3} from './body'
import type {Stage} from './real/stage'
import {paint,settle} from './surfaces'
import {yard} from './tokyo-houses'

const {PI,abs,cos,sin,hypot}=Math
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)}
const slate=()=>paint('fibre',0x84837f),joint=()=>paint('render',0x25282d),pale=()=>paint('render',0xaeb1b4),lid=()=>paint('sheet',0x5f656b),tube=()=>paint('zinc',0x8c9296),black=()=>paint('steel',0x1b1d20),room=()=>paint('render',0xd6d6d1)
// A round lamp of the hired sort: a black drum with ribs on its back and a pale lens, looking from p towards q.
function lamp(b:Body,p:P3,q:P3,r:number,low:boolean,lit:boolean){
 const l=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),d=[0,1,2].map(i=>(q[i]-p[i])/l),at=(t:number):P3=>[p[0]+d[0]*t,p[1]+d[1]*t,p[2]+d[2]*t],n=low?7:12
 b.pipe(black(),[at(-.13),at(.12)],r*.72,n,r,true);if(!low){b.pipe(black(),[at(.12),at(.15)],r*1.08,n,r*1.08);for(const t of [-.10,-.05,0])b.pipe(black(),[at(t),at(t+.018)],r*.96,n,r*.96,true)}
 b.pipe(paint('render',lit?0xffffff:0xe6eae8),[at(.12),at(.135)],r*.93,n,r*.93,true)
}
// Two poles with two rows of round lamps each, as they stand round the sand where the horses warm up.
function twin(b:Body,x:number,z:number,h:number,to:number,low:boolean,lit:boolean){
 const c=cos(to),s=sin(to)
 for(const o of [-.62,.62]){const X=x+o*c,Z=z-o*s;b.pipe(tube(),[[X,0,Z],[X,h,Z]],.085,low?5:9,.07);if(!low){b.slab(paint('concrete',0x9c9b95),X,.12,Z,.7,.24,.7,'b');b.slab(tube(),X,1.5,Z,.28,.5,.18)}
  for(const [y,w] of [[h-.35,.86],[h-1.25,.86],[h-2.1,.5]] as const){b.pipe(tube(),[[X-w*c,y,Z+w*s],[X+w*c,y,Z-w*s]],.03,5);for(const k of w>.6?[-.7,0,.7]:[-.36,.36])lamp(b,[X+k*c+.12*s,y+.16,Z-k*s+.12*c],[X+k*c+6*s,y-2.6,Z-k*s+6*c],.23,low,lit)}}
 if(!low){b.bar(tube(),[x-.62*c,h-3,z+.62*s],[x+.62*c,h-3,z-.62*s],.05,.05);b.bar(tube(),[x-.62*c,h-5.2,z+.62*s],[x+.62*c,h-5.2,z-.62*s],.05,.05)}
}
export function judges(s:Stage){
 const k=yard(s,-41.97,60.38,PI-.681,'House of the judges'),{b,low}=k,lit=s.evening||s.night,w=6.67,d=10.2,h=8.05,back=1.25
 const floors=[[.76,2.72],[4.38,6.46]] as const,rise=(z:number)=>h+.12+(z+d/2)*.085,S=slate
 // ---- plaster: what is left of the front and of the two sides round the openings, with the depth of the wall in every edge
 const bands=[[0,.76],[2.72,4.38],[6.46,h]] as const,t=.28
 for(const [y0,y1] of bands){
  b.quad(S(),[-w,y0,0],[w,y0,0],[w,y1,0],[-w,y1,0]);for(const q of [-1,1]){const Q:P3[]=[[q*w,y0,0],[q*w,y0,-back],[q*w,y1,-back],[q*w,y1,0]];q>0?b.quad(S(),Q[0],Q[1],Q[2],Q[3]):b.quad(S(),Q[1],Q[0],Q[3],Q[2])}
 }
 for(const [y0,y1] of floors){
  // Sill, head and the end of the wall beside the glass.
  b.quad(joint(),[-w,y0,0],[w,y0,0],[w,y0,-t],[-w,y0,-t],[1,0,0]);b.quad(joint(),[w,y1,0],[-w,y1,0],[-w,y1,-t],[w,y1,-t],[1,0,0])
  for(const q of [-1,1]){b.quad(joint(),[q*w,y0,0],[q*w,y0,-back],[q*(w-t),y0,-back],[q*(w-t),y0,0]);b.quad(joint(),[q*w,y1,0],[q*w,y1,-back],[q*(w-t),y1,-back],[q*(w-t),y1,0]);b.quad(S(),[q*w,y0,-back],[q*(w-t),y0,-back],[q*(w-t),y1,-back],[q*w,y1,-back])}
  // A line of sheet along the lower edge, where the rain drips off.
  if(!low)b.bar(pale(),[-w-.01,y0-.02,.012],[w+.01,y0-.02,.012],.03,.022)
 }
 for(const q of [-1,1]){
  // On the left a tall slit lights the stair, below it is the door. On the right the wall is closed.
  const holes=q<0?[[8.2,8.75,4.4,6.55],[3.0,4.8,0,2.35]] as const:[[6.4,7.4,0,2.12]] as const,x=q*w,cut=[back,...holes.flatMap(([a,c])=>[a,c]),d].sort((a,c)=>a-c)
  for(let i=1;i<cut.length;i++){const a=cut[i-1],c=cut[i],m=(a+c)/2,o=holes.find(([p,r])=>m>p&&m<r),ys=o?[[0,o[2]],[o[3],h]]:[[0,h]]
   for(const [y0,y1] of ys)if(y1-y0>.02){const Q:P3[]=[[x,y0,-a],[x,y0,-c],[x,y1,-c],[x,y1,-a]];q>0?b.quad(S(),Q[0],Q[1],Q[2],Q[3]):b.quad(S(),Q[1],Q[0],Q[3],Q[2])}
   if(o){const X=x-q*.16;b.quad(o[2]>1?paint('glass',0x1c2429):paint('steel',0x565b63),[X,o[2],-a],[X,o[2],-c],[X,o[3],-c],[X,o[3],-a]);b.quad(joint(),[x,o[3],-a],[x,o[3],-c],[X,o[3],-c],[X,o[3],-a]);for(const e of [a,c])b.quad(joint(),[x,o[2],-e],[X,o[2],-e],[X,o[3],-e],[x,o[3],-e]);if(o[2]<1&&!low){b.slab(tube(),X+q*.05,1.05,-c+.14,.05,.16,.05);b.slab(pale(),x+q*.55,.06,-m,1.1,.12,1.5,'b');lamp(b,[x+q*.08,2.5,-m],[x+q*.5,1.2,-m],.09,low,lit)}}
  }
  if(!low)for(const y of [4.3])b.slab(joint(),x+q*.003,y,-(back+d)/2,.012,.022,d-back,'')
  // A down pipe at the back corner.
  b.pipe(joint(),[[x+q*.07,h-.4,-d+.35],[x+q*.07,0,-d+.35]],.05,low?4:7)
 }
 b.quad(S(),[w,0,-d],[-w,0,-d],[-w,h-.5,-d],[w,h-.5,-d])
 // ---- glass: five panes along the front, one round each corner, edge to edge
 const panes=(y0:number,y1:number)=>{const n=5,W=2*w-.16;for(let i=0;i<n;i++){const a=-W/2+i*W/n,c=a+W/n;pane(k.clear,0x7f9a98,(a+c)/2,(y0+y1)/2,-.12,c-a-.018,y1-y0,.03);if(i&&!low)b.slab(paint('steel',0x5d6a69),a,(y0+y1)/2,-.12,.014,y1-y0,.032)}
  for(const q of [-1,1]){const g=group(k.clear);g.position.set(q*(w-.10),(y0+y1)/2,-(.12+back)/2);g.rotation.y=q*PI/2;pane(g,0x7f9a98,0,0,0,back-.14,y1-y0,.03)}}
 for(const [y0,y1] of floors)panes(y0,y1)
 // ---- the lower room: blinds of cloth behind three panes, slats before the two in the middle
 const cloth=paint('canvas',0xc6ccc4),slat=paint('sheet',0x7d8583),W=2*w-.16,at=(i:number)=>-W/2+i*W/5
 b.quad(paint('render',0x3a3d40),[-w+.1,.78,-2.6],[w-.1,.78,-2.6],[w-.1,2.7,-2.6],[-w+.1,2.7,-2.6])
 for(const [i,drop] of [[0,0],[1,0],[4,.04]] as const){const n=low?1:9,a=at(i)+.05,c=at(i+1)-.05;for(let j=0;j<n;j++){const u=a+(c-a)*j/n,v=a+(c-a)*(j+1)/n,o=low?0:.025*(j%2?1:-1);b.quad(cloth,[u,.80+drop,-.24+o],[v,.80+drop,-.24-o],[v,2.70,-.24-o],[u,2.70,-.24+o],[0,1,0])}}
 for(const i of [2,3])for(let y=.86,j=0;y<2.68;y+=low?.24:.075,j++)b.slab(slat,(at(i)+at(i+1))/2,y+.006*hash(j,i),-.25,W/5-.12,low?.11:.012,.05,'lr')
 for(const q of [-1,1])b.leaf(cloth,[q*(w-.22),.80,-.2],[q*(w-.22),.80,-back],[q*(w-.22),2.7,-back],[q*(w-.22),2.7,-.2])
 b.quad(paint('render',0x55585a),[w-.1,2.71,-.14],[-w+.1,2.71,-.14],[-w+.1,2.71,-2.6],[w-.1,2.71,-2.6],[1,0,0])
 // ---- the room of the jury: white walls and ceiling with small lamps, a partition on the left, the desk along the glass
 const r0=3.70,r1=6.44,deep=-4.6
 b.quad(room(),[-w+.1,r0,deep],[w-.1,r0,deep],[w-.1,r1,deep],[-w+.1,r1,deep]);b.quad(paint('render',0xc9cac6),[w-.1,r1,-.2],[-w+.1,r1,-.2],[-w+.1,r1,deep],[w-.1,r1,deep],[1,0,0]);b.quad(paint('timber',0x5e4c3d),[.4,r0,deep+.02],[w-.12,r0,deep+.02],[w-.12,r1,deep+.02],[.4,r1,deep+.02],[0,1,0]);b.quad(paint('timber',0x8d7a63),[-w+.1,r0+.01,-.2],[w-.1,r0+.01,-.2],[w-.1,r0+.01,deep],[-w+.1,r0+.01,deep],[1,0,0])
 for(const q of [-1,1]){const [a,c]=q<0?[-back,deep]:[deep,-back];b.quad(room(),[q*(w-.12),r0,a],[q*(w-.12),r0,c],[q*(w-.12),r1,c],[q*(w-.12),r1,a])}
 b.slab(room(),-w+2.9,(r0+r1)/2,-3.1,.1,r1-r0,2.6);b.quad(paint('timber',0x5c4a3a),[-1.9,r0,deep+.03],[-.9,r0,deep+.03],[-.9,r0+2.1,deep+.03],[-1.9,r0+2.1,deep+.03]);b.slab(paint('render',0xf2f2ee),2.5,5.05,deep+.05,1.9,.95,.03);b.slab(paint('render',0x9fb0b8),-4.9,5.75,deep+.05,1.2,.7,.03)
 if(!low)for(let i=0;i<9;i++)for(const z of [-1.1,-2.9])b.pipe(paint('render',0xfff6e2),[[-w+.9+i*1.44,r1-.004,z],[-w+.9+i*1.44,r1-.02,z]],.07,7,.07,true)
 b.slab(paint('render',0xcfccc4),0,4.41,-.68,2*w-.9,.04,.72);if(!low)for(const x of [-5.6,-2.8,0,2.8,5.6])b.slab(tube(),x,4.05,-.8,.05,.7,.05)
 // Screens, a printer, timers, bags. What stands with its back to the glass is a dark shape with a cable.
 const n=low?7:15;for(let i=0;i<n;i++){const x=-5.7+11.4*(i+.6*hash(i,2))/n,r=hash(i,5),wide=.24+.34*r,tall=r>.35?.24+.12*hash(i,8):.10;b.slab(paint('render',r>.82?0xe3e4e1:0x15171a),x,4.43+tall/2+(r>.35?.06:0),-.58-.12*hash(i,1),wide,tall,r>.35?.035:.24);if(r>.35)b.slab(black(),x,4.46,-.60,.16,.05,.14)}
 // Whoever keeps the time and whoever writes: seen from the sand no more than heads and shoulders behind the desk.
 for(const [i,x] of [-4.4,-1.2,.9,3.7].entries()){const skin=paint('render',[0xc9a183,0xe0bd9f,0xb98a68,0xd8b18f][i]),coat=paint('canvas',[0x20262f,0xe7e8e6,0x2c3a55,0x1d1f23][i]),z=-1.25-.12*hash(i,4),m=low?5:9
  b.pipe(coat,[[x,4.150,z],[x,4.480,z],[x,4.720,z],[x,4.820,z]],.20,m,.09);b.pipe(skin,[[x,4.800,z],[x+.01,4.900,z+.02],[x+.015,5.000,z+.02],[x+.01,5.070,z]],.055,m,.075,true);b.pipe(paint('canvas',[0x1c1512,0x3a2a1c,0x111214,0x5b5148][i]),[[x,4.960,z-.03],[x,5.080,z-.02],[x,5.105,z-.02]],.092,m,.05,true)}
 // ---- the roof: seams on top, an edge in two steps, panels of pale board below
 const f=2.1,e=1.5,g=d+1.5,Y=rise,X0=-w-e,X1=w+e
 b.quad(lid(),[X0,Y(f)+.24,f],[X1,Y(f)+.24,f],[X1,Y(-g)+.24,-g],[X0,Y(-g)+.24,-g],[0,0,1]);if(!low)for(let x=X0+.2;x<X1;x+=.45)b.bar(lid(),[x,Y(f)+.27,f],[x,Y(-g)+.27,-g],.03,.06,false)
 const in_=.32;b.quad(pale(),[X1-in_,Y(f-in_),f-in_],[X0+in_,Y(f-in_),f-in_],[X0+in_,Y(-g+in_),-g+in_],[X1-in_,Y(-g+in_),-g+in_],[1,0,0])
 for(const [a,c] of [[[X0,f],[X1,f]],[[X1,f],[X1,-g]],[[X1,-g],[X0,-g]],[[X0,-g],[X0,f]]] as const){
  const P=(p:readonly number[],y:number,o:number):P3=>[p[0]-Math.sign(p[0])*o,Y(p[1])+y,p[1]>0?p[1]-o:p[1]+o]
  b.quad(pale(),P(a,.09,0),P(c,.09,0),P(c,.26,0),P(a,.26,0),[1,0,0]);b.quad(pale(),P(a,.09,.16),P(c,.09,.16),P(c,.09,0),P(a,.09,0),[1,0,0]);b.quad(pale(),P(a,0,.16),P(c,0,.16),P(c,.09,.16),P(a,.09,.16),[1,0,0]);b.quad(pale(),P(a,0,in_),P(c,0,in_),P(c,0,.16),P(a,0,.16),[1,0,0])
 }
 // The joints of the boards below, seen from the sand as fine lines.
 if(!low){for(let i=1;i<6;i++){const x=X0+(X1-X0)*i/6;b.bar(joint(),[x,Y(f-in_)-.004,f-in_],[x,Y(0)-.004,0],.016,.006,false)}for(const q of [-1,1])for(let i=1;i<5;i++){const z=f-(f+g)*i/5;b.bar(joint(),[q*(w+e-in_),Y(z)-.004,z],[q*w,Y(z)-.004,z],.016,.006,false)}b.bar(joint(),[X0+in_,Y(1)-.004,1],[X1-in_,Y(1)-.004,1],.016,.006,false)}
 // The bell for the start hangs from a bracket on the wall.
 b.bar(black(),[1.72,7.42,0],[1.72,7.42,.30],.04,.04);b.pipe(paint('steel',0xa07c3c),[[1.72,7.40,.26],[1.72,7.33,.26],[1.72,7.20,.26],[1.72,7.10,.26]],.05,low?6:10,.13);b.pipe(black(),[[1.72,7.12,.26],[1.72,6.98,.26]],.012,4)
 // ---- lamps on brackets of tube over the edge of the roof: four pairs, none of them square to the house
 for(const [x0,z0,x1,z1,at_] of [[X0+.5,f-.25,X0+3.1,f-.25,[.12,.95]],[X0+.2,-.6,X0+.2,-3.0,[.1,.9]],[X0+.2,-6.1,X0+.2,-7.6,[.2,.85]],[X1-.9,f-.25,X1-.2,f-.25,[.6]]] as const){
  const y=(z:number)=>Y(z)+.26,A:P3=[x0,y(z0)+.42,z0],B:P3=[x1,y(z1)+.42,z1];b.pipe(tube(),[A,B],.028,low?4:7);for(const u of [.06,.94]){const p:P3=[x0+(x1-x0)*u,y(z0+(z1-z0)*u),z0+(z1-z0)*u];b.pipe(tube(),[p,[p[0],p[1]+.42,p[2]]],.024,5);if(!low)b.pipe(tube(),[[p[0],p[1]+.05,p[2]-.45],[p[0],p[1]+.42,p[2]]],.018,4)}
  for(const [i,u] of at_.entries()){const p:P3=[x0+(x1-x0)*u,y(z0+(z1-z0)*u)+.74,z0+(z1-z0)*u];b.pipe(tube(),[[p[0],p[1]-.34,p[2]],[p[0],p[1]-.1,p[2]]],.02,4);lamp(b,p,[p[0]-1.5+3*hash(i,x0),p[1]-1.9-.8*hash(i,z0),p[2]+5],.24,low,lit)}
 }
 twin(b,-w-4.6,-14.5,11.6,.35,low,lit);twin(b,w+5.6,-16.5,11.2,-.45,low,lit)
 // ---- the white store tent on its frame of steel, behind the house
 {const x=w+7.6,z=-23,W_=3.1,L=5.2,m=paint('canvas',0xe9e9e4),seg=low?6:12,arch=(i:number):readonly [number,number]=>{const a=PI*i/seg;return [cos(a)*W_,2.35+sin(a)*1.35]}
  for(let i=0;i<seg;i++){const [a,p]=arch(i),[c,q]=arch(i+1);b.quad(m,[x+a,p,z+L],[x+a,p,z-L],[x+c,q,z-L],[x+c,q,z+L],[0,0,1]);b.tri(m,[x,2.35,z+L-.02],[x+a,p,z+L-.02],[x+c,q,z+L-.02])}
  for(const q of [-1,1])b.quad(m,[x+q*W_,0,z+L],[x+q*W_,0,z-L],[x+q*W_,2.35,z-L],[x+q*W_,2.35,z+L],[0,0,1]);b.quad(m,[x-W_,0,z+L-.02],[x-1.1,0,z+L-.02],[x-1.1,2.35,z+L-.02],[x-W_,2.35,z+L-.02]);b.quad(m,[x+1.1,0,z+L-.02],[x+W_,0,z+L-.02],[x+W_,2.35,z+L-.02],[x+1.1,2.35,z+L-.02]);b.quad(paint('render',0x2a2c2d),[x-1.1,0,z+L-1.4],[x+1.1,0,z+L-1.4],[x+1.1,2.35,z+L-1.4],[x-1.1,2.35,z+L-1.4])
  if(!low)for(let j=0;j<=4;j++)for(let i=0;i<seg;i++){const [a,p]=arch(i),[c,q]=arch(i+1),Z=z+L-j*2*L/4;b.bar(tube(),[x+a*1.004,p+.012,Z],[x+c*1.004,q+.012,Z],.04,.03,false)}}
 k.end()
 // Set beside photograph 1290 with its camera worked out, the whole house is six parts in a hundred taller than first measured.
 for(const g of [k.open,k.clear,k.dim,k.rooms,k.panes,s.root.getObjectByName('House of the judges')])if(g)g.scale.y=1.06
}

// A rail of galvanised flat steel, as on every walk of the park.
function rail(b:Body,p:P3,q:P3,h:number,low:boolean){
 const m=paint('zinc',0x9aa1a5),l=hypot(q[0]-p[0],q[2]-p[2]),at=(t:number,y:number):P3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+y,p[2]+(q[2]-p[2])*t]
 b.bar(m,at(0,h),at(1,h),.05,.05);b.bar(m,at(0,.10),at(1,.10),.04,.04);for(let i=0,n=Math.max(1,Math.round(l/1.5));i<=n;i++)b.bar(m,at(i/n,0),at(i/n,h),.055,.055,false);if(!low)for(let i=1,n=Math.round(l/.13);i<n;i++)b.bar(m,at(i/n,.10),at(i/n,h),.014,.014,false)
}
// The corner between that house and the end of the west stand, as photograph 1066 has it from the seats of the hall: a grey cabin of
// two floors under the walk, windows of two leaves, a dark door, a row of small lamps along its edge, and a stair in two flights.
export function corner(s:Stage){
 const root=group(s.root),b=new Body(),{low}=s,lit=s.evening||s.night,Y=5.1;root.name='Corner by the west stand'
 const grey=paint('render',0x8f959a),seam=paint('render',0x6a7075),zinc=paint('zinc',0x9aa1a5),X0=-56,X1=-64.5,Z0=49.3,Z1=57.2
 // Walls of panels, a metre and eighty each, with a seam between two floors and a base of blocks.
 const wall=(p:readonly [number,number],q:readonly [number,number])=>{const l=hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[-d[1],d[0]],at=(u:number,y:number,o=0):P3=>[p[0]+d[0]*u+n[0]*o,y,p[1]+d[1]*u+n[1]*o];b.quad(grey,at(0,.18),at(l,.18),at(l,Y-.2),at(0,Y-.2));b.quad(paint('render',0x2a2c2e),at(0,0,-.05),at(l,0,-.05),at(l,.18,-.05),at(0,.18,-.05));if(!low){for(let i=1,k=Math.round(l/1.8);i<k;i++)b.bar(seam,at(l*i/k,.18,.006),at(l*i/k,Y-.2,.006),.05,.014,false);b.bar(seam,at(0,2.62,.01),at(l,2.62,.01),.02,.07,false)}return at}
 // From p to q with the outside on the left: the side to the ring, the one to the south.
 const e=wall([X0,Z0],[X0,Z1]),f=wall([X0,Z1],[X1,Z1]);void f;wall([X1,Z1],[X1,Z0])
 const E=(u:number,y:number,o=0):P3=>e(u,y,o),window_=(u:number,y:number)=>{const W=1.65,H=.98;b.quad(paint('glass',0x27323a),E(u,y,.02),E(u+W,y,.02),E(u+W,y+H,.02),E(u,y+H,.02));for(const [a,c] of [[[0,0],[W,0]],[[0,H],[W,H]],[[0,0],[0,H]],[[W,0],[W,H]],[[W/2,0],[W/2,H]]] as const)b.bar(paint('steel',0xb9bec0),E(u+a[0],y+a[1],.05),E(u+c[0],y+c[1],.05),.05,.06,false);b.quad(paint('canvas',0xc9c6ba),E(u+.06,y+H*.35,.025),E(u+W*.46,y+H*.35,.025),E(u+W*.46,y+H-.05,.025),E(u+.06,y+H-.05,.025));if(!low)b.bar(zinc,E(u-.05,y-.05,.09),E(u+W+.05,y-.05,.09),.10,.03)}
 for(const [u,y] of [[1.1,3.2],[4.9,3.2],[4.9,1.05]] as const)window_(u,y)
 b.quad(paint('render',0x17191c),E(3.05,.2,.02),E(3.98,.2,.02),E(3.98,2.3,.02),E(3.05,2.3,.02));if(!low){for(const u of [3.05,3.98])b.bar(seam,E(u,.2,.04),E(u,2.3,.04),.06,.06,false);b.bar(seam,E(3.05,2.3,.04),E(3.98,2.3,.04),.06,.06);b.slab(paint('concrete',0xa19f98),X0+.55,.09,Z0+3.5,1.1,.18,1.5,'b')
  // Boxes of the cooling, their pipes in a white sleeve, a board with keys.
  for(const u of [.35,6.95]){const p=E(u,.62,.32);b.slab(paint('steel',0xd9d8d2),p[0],p[1],p[2],.32,.62,.82);b.pipe(paint('steel',0x3b3e40),[E(u,.62,.485),E(u,.62,.50)],.24,10,.24,true);b.bar(paint('render',0xe7e5de),E(u+.5,.5,.05),E(u+.5,3.0,.05),.08,.07,false)}
  b.slab(paint('steel',0xc9ccca),X0+.05,1.45,Z0+2.55,.08,.5,.36)}
 // The walk on top: planks on a deep edge, joined to the walk of the stand, with its rail and the lamps under the edge.
 const plank=paint('timber',0x857768),beam=paint('steel',0x6d747a);b.quad(plank,[X1-.3,Y,Z1+.4],[X0+1.0,Y,Z1+.4],[X0+1.0,Y,Z0-.2],[X1-.3,Y,Z0-.2],[1,0,0]);b.quad(beam,[X0+1.0,Y-.24,Z1+.4],[X1-.3,Y-.24,Z1+.4],[X1-.3,Y-.24,Z0-.2],[X0+1.0,Y-.24,Z0-.2])
 for(const [p,q] of [[[X0+1.0,Z0-.2],[X0+1.0,Z1+.4]],[[X0+1.0,Z1+.4],[X1-.3,Z1+.4]],[[X1-.3,Z1+.4],[X1-.3,Z0-.2]]] as const){b.bar(beam,[p[0],Y-.13,p[1]],[q[0],Y-.13,q[1]],.08,.27);rail(b,p[1]===Z0-.2?[p[0],Y,Z0+1.4]:[p[0],Y,p[1]],[q[0],Y,q[1]],1.25,low)}
 for(let i=0;i<(low?4:9);i++){const z=Z0+.6+i*(low?1.9:.86);b.bar(zinc,[X0+1.02,Y-.2,z],[X0+1.30,Y-.34,z],.03,.03,false);lamp(b,[X0+1.34,Y-.36,z],[X0+4,Y-3.6,z+.4*hash(i,3)],.10,low,lit)}
 // ---- the stair along the end of the stand: down to the ring side, a landing, and back
 const tread=paint('zinc',0x878e92),string=paint('steel',0x7d848a),flight=(x0:number,y0:number,x1:number,y1:number,z:number)=>{const n=Math.round((y0-y1)/.18),w=1.35;for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,y=y0-(y0-y1)*(i+1)/n;b.slab(tread,x,y+.02,z,abs(x1-x0)/n+.03,.045,w,low?'b':'')}
  for(const q of [-1,1]){const Z=z+q*(w/2+.03);b.bar(string,[x0,y0-.14,Z],[x1,y1-.02,Z],.05,.27);rail(b,[x0,y0,Z],[x1,y1+.04,Z],1.05,low)}}
 const mid=2.55;flight(-55.1,Y,-51.4,mid,50.05);flight(-51.4,mid,-55.1,.05,51.5);b.slab(tread,-50.72,mid-.02,50.78,1.36,.06,2.85,'');for(const z of [49.4,52.15])for(const x of [-51.35,-50.1])b.bar(string,[x,0,z],[x,mid,z],.09,.09,false);rail(b,[-50.06,mid,49.4],[-50.06,mid,52.18],1.05,low);rail(b,[-51.4,mid,49.38],[-50.06,mid,49.38],1.05,low);rail(b,[-51.4,mid,52.18],[-50.06,mid,52.18],1.05,low)
 if(!low)for(const [x,y] of [[-53.2,3.6],[-53.2,1.2]] as const)b.bar(string,[x,0,y>2?49.4:52.15],[x,y-.2,y>2?49.4:52.15],.08,.08,false)
 b.into(root);settle(root,{cell:90})
}
