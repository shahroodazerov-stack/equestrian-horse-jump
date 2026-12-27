// Calgary: the whole fence is one picture, painted by the man who paints the wagons. The Rockies
// at seven in the morning, wheat, a freight train that takes the rider's eye along the wall. On
// the right a grain elevator, on the left the pump that waters the cattle, and snow fence.
import {iron,M,painted,type P2,type P3} from './fences-craft'
import {boards,cos,max,min,PI,round,sin,steel,type Job} from './fences-parts'
import {pic} from './fences-paint'
import {sandbag} from './fence-posts'
const barn=painted(0x6f2a1f,{rough:.75,wear:.95}),white=painted(0xe9e2d0,{rough:.6,wear:.9}),grey=M('wood',0x9b9284,{rough:.95,wear:.9}),dark=painted(0x23282b,{rough:.6,wear:.7}),tin=M('zinc',0xb3b8b8,{rough:.42,metal:.75,wear:.8}),rust=iron(0x6b4630,{rough:.8,wear:.9}),wire=M('zinc',0x8d8f8e,{rough:.5,metal:.7,wear:.6}),lath=M('wood',0xa05a3a,{rough:.9,wear:.8}),shingles=M('shingle',0x6a5c4c,{rough:.95,wear:.7})
const dice=(a:number,b=0)=>{const v=sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)}
const art=(half:'west'|'east',a:number,b:number,c:number,d:number)=>M('paint',0xffffff,{art:pic(2,half,[a,b,c,d]),rough:.52,wear:.62})
// The picture runs from one end of the fence to the other in four boards, and none of them hangs
// quite like its neighbour. On the back one sees how it is made.
export function mural({k,w,F}:Job){
 const h=max(.2,F-.055),up=.85*min(1,h/1.30),n=4,z=.055;for(let i=0;i<n;i++){const a=-w+2*w*i/n+.004,b=-w+2*w*(i+1)/n-.004,e=i<2?'west':'east',u=(i<2?.30:0)+.35*(i%2),dy=.004*(dice(i,3)-.5)
  k.box(dark,(a+b)/2,.022+h/2,z-.012,b-a,h-.004,.018,{b:.003});k.face(art(e,u+.001,0,u+.349,up),(a+b)/2,.022+h/2+dy,z-.0015,b-a,h-.006);k.in(0,0,0,()=>k.face(M('wood',0xb59a72,{rough:.9,wear:.5}),-(a+b)/2,.022+h/2,-(z-.0225),b-a,h-.006),{ry:PI})
  for(const x of [a+.10,(a+b)/2,b-.10]){k.box(grey,x,.022+h/2,z-.055,.055,h-.02,.065,{b:.003});if(!k.low)k.box(grey,x,.03,-.055,.060,.05,.20,{b:.004})}for(const y of [.10,h-.05])k.box(grey,(a+b)/2,y,z-.050,b-a-.02,.055,.040,{b:.003})
  if(!k.low)for(const x of [a+.03,b-.03])for(const y of [.10,h*.5,h-.06])k.in(x,.022+y,z+.001,()=>k.turn(steel,[[.008,0],[.006,.003],[0,.004]],0,0,0,{n:6,rx:PI/2}))}
 // The cap lies loose and is dark: the pole is just above it.
 for(let i=0;i<5;i++){const l=2*w/5;k.box(painted(0x3b1d16,{rough:.7,wear:.85}),-w+l*(i+.5),F-.022,-.02+.008*(dice(i,7)-.5),l-.008,.040,.215,{b:.008,ry:.012*(dice(i,2)-.5)})}
 for(const x of [-w*.72,w*.31])k.box(grey,x,.05,-.15,.09,.035,.24,{b:.004})
}
// Laths in twisted wire, as it stands along every road out there from November on.
function snow({k}:Job,x0:number,x1:number,z:number,h:number,s:number){const n=round((x1-x0)/.058);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,t=(dice(i,s)-.5)*.07,g=h*(.95+.08*dice(i,s+1));if(dice(i,s+4)<.05)continue;k.box(lath,x,g/2+.03,z+.012*sin(i*1.3),.034,g,.008,{b:0,rz:t})}for(const y of [.22,.48,.74,1.0])if(y<h)for(const e of [-1,1]){let p:P3=[x0-.02,y,z+e*.008];const m=k.low?2:8;for(let i=1;i<=m;i++){const q:P3=[x0+(x1-x0)*i/m,y+.012*sin(i*2+y*9),z+e*(i%2?-.008:.008)];k.rod(wire,p,q,.0022,.0022,4);p=q}}}
const base=({k}:Job,a:number,b:number,d=.42)=>{for(const x of [a,b]){k.box(grey,x,.04,0,.085,.08,2*d,{b:.006});for(const e of [-1,1])k.box(steel,x,.083,e*.17,.05,.006,.09,{b:0})}}

export function elevator(j:Job){
 const {k,H}=j,a=.645,b=1.205,c=(a+b)/2,d=.255,y0=.08,E=H+.17,R=min(H+.52,E+.36),K=H+.70;base(j,.40,1.12);sandbag(k,.80,.08,-.35,.3,0xa09274)
 // Boards on all four sides, put on wet and shrunk since.
 for(const z of [-1,1]){boards(k,barn,a,b,y0,(x:number)=>E+(R-E)*(1-Math.abs(x-c)/(b-c)),z*d,{n:k.low?3:9,d:.020,gap:.005})}
 for(const x of [a+.01,b-.01])k.in(x,0,0,()=>boards(k,barn,-d+.01,d-.01,y0,E,0,{n:k.low?2:7,d:.020,gap:.005}),{ry:PI/2});k.box(dark,c,(y0+E)/2,0,b-a-.05,E-y0,2*d-.05,{b:0})
 for(const x of [a,b])for(const z of [-d,d])k.box(white,x,(y0+E)/2,z,.036,E-y0,.036,{b:.004})
 const slope=(x0:number,x1:number,y0:number,y1:number,D:number)=>{const l=Math.hypot(x1-x0,y1-y0),n=k.low?1:5,g=Math.atan2(y1-y0,x1-x0),s=Math.sign(x1-x0)||1;for(let i=0;i<n;i++){const t=(i+.5)/n;k.box(shingles,x0+(x1-x0)*t-s*0,y0+(y1-y0)*t+.018+.004*(i%2),0,l/n*(n>1?1.14:1),.014,2*D,{b:0,rz:g+(s>0?-.05:.05)})}}
 slope(a-.035,c,E-.025,R,d+.045);slope(b+.035,c,E-.025,R,d+.045)
 // The cupola where the belts turn round.
 const q=.105;for(const z of [-1,1])boards(k,barn,c-q,c+q,R-.16,K-.10,z*.135,{n:k.low?2:4,d:.016});for(const x of [c-q,c+q])k.box(barn,x,(R-.16+K-.10)/2,0,.016,K-R+.06,.26,{b:0});slope(c-q-.025,c,K-.11,K-.012,.165);slope(c+q+.025,c,K-.11,K-.012,.165);k.box(M('glaze',0x2a3338,{rough:.1,wear:0}),c,K-.17,.146,.075,.075,.006,{b:0});k.box(white,c,K-.17,.144,.10,.10,.004,{b:0})
 // What the sign painter was really asked for: a sheaf, and a number that means nothing any more.
 k.face(art('east',.115,.858,.185,.996),c,E-.36,d+.0125,.44,.44);k.in(0,0,0,()=>k.face(art('east',.115,.858,.185,.996),-c,E-.36,d+.0125,.44,.44),{ry:PI})
 // A lean-to over the scale, its door ajar, and the ladder.
 k.box(dark,.455,.38,-.02,.32,.58,.36,{b:0});for(const z of [-1,1])boards(k,barn,.285,.645,y0,(x:number)=>.66+.55*(x-.285)*.9,z*.185-.02,{n:k.low?2:5,d:.018});k.box(tin,.455,.785,-.02,.40,.012,.46,{b:0,rz:.46});k.in(.38,.36,.180,()=>{boards(k,grey,0,.17,-.26,.22,0,{n:3,d:.016});k.beam(grey,[.01,-.2],[.16,.16],.014,.03,.012)},{ry:-.5})
 for(const x of [1.03,1.13])k.box(grey,x,1.0,d+.045,.018,1.75,.018,{b:0});for(let i=0;i<(k.low?5:12);i++)k.box(grey,1.08,.22+i*.142,d+.048,.12,.014,.014,{b:0,rz:.05*(dice(i,5)-.5)})
 snow(j,.275,.56,.30,.78,2)
}
export function pump(j:Job){
 const {k,H}=j,c=.905,T=H+.28,r=.315;base(j,.42,1.13);sandbag(k,.42,.08,-.32,.2,0xa09274)
 // Four legs of angle iron, tied by wire crosses, and a platform for one boot.
 const leg=(y:number)=>.265-.215*(y-.08)/(T-.08);for(const a of [-1,1])for(const b of [-1,1])k.rod(rust,[c+a*leg(.08),.08,b*leg(.08)],[c+a*leg(T),T,b*leg(T)],.017,.013,k.low?4:6);const f=[.08,.62,1.10,1.52,T-.06].filter(y=>y<T);for(let i=0;i<f.length;i++){const y=f[i],l=leg(y);if(i)for(const s of [-1,1]){k.box(rust,c,y,s*l,2*l,.020,.012,{b:0});k.box(rust,c+s*l,y,0,.012,.020,2*l,{b:0})}if(i<f.length-1){const u=f[i+1],m=leg(u);for(const s of [-1,1])for(const e of [-1,1]){k.rod(wire,[c-e*l,y,s*l],[c+e*m,u,s*m],.0045,.0045,4);k.rod(wire,[c+s*l,y,-e*l],[c+s*m,u,e*m],.0045,.0045,4)}}}
 k.box(grey,c+.01,T-.20,0,.27,.018,.25,{b:.003,rz:.02});k.rod(wire,[c,.1,0],[c,T,0],.010,.010,6)
 // Wheel: eighteen blades of sheet iron on two hoops. One is bent, one is new, one is somewhere in Montana.
 const y=min(H+.70-r,T+.12);k.rod(rust,[c,T-.03,0],[c,y,0],.024,.020,8);k.box(rust,c,y,.02,.10,.10,.20,{b:.02});k.rod(rust,[c,y,.05],[c,y,.17],.020,.020,8);k.in(c,y,.155,()=>{const n=k.low?9:18;for(const R of [r*.50,r*.90])k.bar(rust,Array.from({length:k.low?12:30},(_,i):P2=>[R*cos(2*PI*i/(k.low?12:30)),R*sin(2*PI*i/(k.low?12:30))]),-.006,.009,.007,true);for(let i=0;i<n;i++){if(i===4&&!k.low)continue;k.in(0,0,0,()=>{k.skin(i===11?M('zinc',0xd3d6d4,{rough:.3,metal:.8,wear:.1}):tin,2,3,(u,v)=>{const R=r*(.30+.68*v),W=(.026+.036*v)*(n<12?1.9:1);return [(u-.5)*2*W,R,(u-.5)*.050+(i===7?.05*v*v:0)+.010*(1-4*(u-.5)**2)]},{t:.003});if(i%3===0)k.rod(rust,[0,0,-.01],[0,r*.92,-.01],.005,.005,4)},{rz:-2*PI*i/n})}k.turn(rust,[[.034,-.03],[.040,0],[.030,.022],[0,.030]],0,0,0,{n:12,rx:PI/2})},{rz:.13,ry:.10})
 // The vane behind it, with the picture going on.
 k.rod(rust,[c,y,-.05],[c+.01,y+.02,-.40],.011,.009,6);k.in(c+.01,y+.02,-.40,()=>k.cut(painted(0xc9a13a,{rough:.6,wear:.95}),[[-.10,-.055],[.13,-.10],[.16,.10],[-.10,.065],[-.06,0]],0,.005,{b:0}),{ry:1.35})
 // A trough of planks, half full, and hay beside it.
 const x0=.30,x1=.62;k.box(grey,(x0+x1)/2,.33,-.10,x1-x0,.34,.020,{b:.003});k.box(grey,(x0+x1)/2,.33,.24,x1-x0,.34,.022,{b:.003});for(const x of [x0,x1])k.box(grey,x,.33,.07,.022,.36,.36,{b:.003});k.box(M('glaze',0x1c2a2c,{rough:.06,wear:0}),(x0+x1)/2,.44,.07,x1-x0-.03,.006,.31,{b:0});for(const x of [x0+.05,x1-.05])k.box(grey,x,.115,.07,.06,.10,.40,{b:.004})
 const hay=M('reed',0xc3a45c,{rough:1,wear:.3,size:.5}),bale=(x:number,y:number,z:number,r:number)=>k.in(x,y,z,()=>{k.box(hay,0,0,0,.40,.22,.26,{b:.030});for(const e of [-.1,.1])k.box(M('reed',0x8a3c2a),e,0,0,.007,.224,.264,{b:0})},{ry:r});bale(.99,.20,.05,.12);bale(.93,.415,.02,-.20)
 snow(j,.275,.60,-.27,1.02,6)
}
