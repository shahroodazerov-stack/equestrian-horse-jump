// The horse show that has moved in for a week. Riggers hung their lamps from
// ribs that were made to carry nothing but glass, and drew white cloth over the
// panes that would have dazzled a horse.
import * as T from 'three'
import {bay,cross,height,outward,skin,stairRoom,type P3} from './palais-form'
import type {Iron} from './palais-iron'
import type {Body} from './body'
import type {Work} from './parts'
import {paint} from './surfaces'

const {sin,cos,PI,abs,hypot,round}=Math
const black=()=>paint('fibre',0x17191b),alu=0xaeb3b5
// Which bays have cloth, how far up it was drawn, and how it hangs. The sun comes from +x.
const drawn:[number,number,number,number][]=[[1,-77/bay,.05,.30],[1,-68.6/bay,.05,.37],[1,-51.3/bay,.05,.37],[1,-42/bay,.05,.27],[1,27.6/bay,.05,.37],[1,35.2/bay,.05,.37],[1,52.6/bay,.05,.31],[1,62/bay,.05,.22],[-1,-51.4/bay,.05,.24],[-1,-34.2/bay,.05,.29],[-1,35.3/bay,.05,.20]]
export function sails(b:Body,low:boolean){
 // Daylight comes through the weave, so the cloth is bright by itself: most where it hangs
 // thin between two cords, least where it is gathered.
 const nu=low?10:20,nv=low?3:6,p:number[]=[],c:number[]=[],ix:number[]=[]
 for(const [s,z,t0,t1] of drawn){const z0=z*bay,w=bay-1.65,P=(u:number,v:number):P3=>{const [x,y]=skin(t0+(t1-t0)*u),[a,q]=outward(x,y),d=1.32+.34*abs(sin(5*PI*u))*(.35+.65*sin(PI*v))+.10*sin(PI*v)+.06*sin(u*7+z);return [s*(x-a*d),y-q*d,z0+w*v]},k=p.length/3
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,way=cos(10*PI*u),f=.60+.13*abs(sin(5*PI*u))**.7-.07*way*sin(PI*v)*s+.03*sin(z*3+u*4)+.04*sin(PI*v)-(j===0||j===nv?.08:0)+.06*u;p.push(...P(u,v));c.push(f,f*.985,f*.935);if(i&&j){const n=k+i*(nv+1)+j;ix.push(n-nv-2,n-1,n,n-nv-2,n,n-nv-1)}}
  // Cords every couple of metres, tied off at the ribs beside it.
  if(!low)for(let i=0;i<=5;i++){const p=P(i/5,0),q=P(i/5,1);b.pipe(paint('fibre',0x8f8a7c),[[p[0],p[1]+.05,p[2]-.75],p,q,[q[0],q[1]+.05,q[2]+.75]],.022,3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));o.name='White cloth';o.userData.noShadow=true;return o
}
// The same cloth as a shade for the sand.
export function shadeCloth():T.Group{
 const g=new T.Group(),p:number[]=[];for(const [s,z,t0,t1] of drawn)for(let i=0;i<8;i++){const P=(u:number,v:number)=>{const [x,y]=skin(t0+(t1-t0)*u);return [s*x*.98,y-1.4,z*bay+(bay-1.65)*v]},a=P(i/8,0),b=P((i+1)/8,0),c=P((i+1)/8,1),d=P(i/8,1);p.push(...a,...b,...c,...a,...c,...d)}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.Mesh(q,new T.MeshBasicMaterial());m.castShadow=true;g.add(m);return g
}

// Square truss of aluminium tube, in lengths of three metres pinned together.
function truss(k:Iron,a:P3,b:P3,low:boolean){
 const l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),X=[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l],S=[-X[2],0,X[0]],h=.27,at=(u:number,i:number,j:number):P3=>[a[0]+X[0]*u+S[0]*i*h,a[1]+X[1]*u+j*h,a[2]+X[2]*u+S[2]*i*h],n=round(l/(low?3:1))
 k.own=alu;for(const i of [-1,1])for(const j of [-1,1])k.bar(at(0,i,j),at(l,i,j),.07,.07);if(!low)for(let q=0;q<n;q++){const u=q*l/n,v=(q+1)*l/n,o=q%2?1:-1;k.bar(at(u,-1,-o),at(v,-1,o),.04,.04);k.bar(at(u,1,o),at(v,1,-o),.04,.04);k.bar(at(u,-o,-1),at(v,o,-1),.04,.04);if(q%3===0)k.bar(at(u,-1,1),at(u,1,1),.05,.05)}k.own=undefined
}
type Glow={p:number[],c:number[]}
// A face that burns: a disc, or a square of a flood bank.
function burn(g:Glow,c:P3,n:P3,r:number,sides:number,k:number,warm=1){
 const l=hypot(...n),N=n.map(v=>v/l) as unknown as P3,s=abs(N[1])>.95?[1,0,0]:[N[2]/hypot(N[0],N[2]),0,-N[0]/hypot(N[0],N[2])],u=[N[1]*s[2]-N[2]*s[1],N[2]*s[0]-N[0]*s[2],N[0]*s[1]-N[1]*s[0]],at=(i:number)=>{const a=2*PI*(i+.5)/sides;return [0,1,2].map(q=>c[q]+N[q]*.02+r*(cos(a)*s[q]+sin(a)*u[q]))}
 for(let i=0;i<sides;i++){g.p.push(...c.map((v,q)=>v+N[q]*.02),...at(i),...at(i+1));for(let j=0;j<3;j++)g.c.push(k,k*(.97-.06*(1-warm)),k*(warm?.84:1))}
}

export function show(w:Work,k:Iron,globe:(x:number,y:number,z:number,r:number)=>void):T.Object3D{
 const {b,r,low}=w,g:Glow={p:[],c:[]},K=black(),wire=paint('fibre',0x1f2122),cloth=sails(b,low)
 // The rig: two long trusses beside the ring, three across it. No two hang at the same height.
 const rig:[P3,P3][]=[[[-27.4,27.6,-57],[-27.4,27.6,-13]],[[-28.1,28.1,9],[-28.1,28.1,49]],[[27.2,28.0,-55],[27.2,28.0,-16]],[[27.8,27.4,12],[27.8,27.4,52]],[[-13.5,30.8,-41.3],[13.5,30.8,-41.3]],[[-12,31.4,36.4],[14.6,31.4,36.4]]]
 for(const [a,c] of rig){truss(k,a,c,low);const l=hypot(c[0]-a[0],c[2]-a[2]),at=(t:number):P3=>[a[0]+(c[0]-a[0])*t,a[1],a[2]+(c[2]-a[2])*t]
  // Steel wire up to the iron, a hoist on each.
  for(const t of [.04,.34,.67,.96]){const p=at(t);b.pipe(wire,[[p[0],p[1]+.3,p[2]],[p[0],height(p[0])-1.6,p[2]]],.018,3);b.slab(K,p[0],p[1]+.85,p[2],.26,.5,.26)}
  // Moving heads, turned wherever they were left after the last programme.
  let u=1+1.4*r();while(u<l-.8){const p=at(u/l),q=r();if(q<.80){const side=abs(p[0])>20?-Math.sign(p[0]):r()-.5,n:P3=[side*(.45+.5*r()),-1,.8*(r()-.5)],L=hypot(...n),d=n.map(v=>v/L) as unknown as P3,y=p[1]-.62;b.slab(K,p[0],p[1]-.34,p[2],.42,.16,.34);b.bar(K,[p[0]-d[0]*.1,y+.05,p[2]-d[2]*.1],[p[0]+d[0]*.42,y+d[1]*.42,p[2]+d[2]*.42],.30,.30);burn(g,[p[0]+d[0]*.42,y+d[1]*.42,p[2]+d[2]*.42],d,.13,6,q<.5?3.2:.5,q<.35?1:0)}u+=q<.2?.8:1.5+1.5*r()*r()+(q>.93?3:0)}
  // Cable in loose loops along the back of the truss.
  if(!low){const n=round(l/2.6),v:P3[]=[];for(let i=0;i<=n*3;i++){const p=at(i/n/3);v.push([p[0]+.34,p[1]-.22-(i%3?.16+.14*r():0),p[2]+(a[2]===c[2]?.34:0)])}b.pipe(wire,v,.035,3)}}
 // Floods on the great piers, three rows of four in a frame, as a stadium has them.
 for(const s of [-1,1])for(const e of [-1,1]){const x=s*59.9,z=e*cross.pier-e*2.7,y=15.1+(s*e>0?.5:0);k.own=0x2a2e2f;for(const u of [-1.35,1.35])k.bar([x,y-1.35,z+u],[x,y+1.35,z+u],.08,.08);for(const v of [-1.35,0,1.35])k.bar([x,y+v,z-1.35],[x,y+v,z+1.35],.08,.08);k.bar([x,y,z],[s*61.4,y+.5,e*(cross.pier-.8)],.12,.12);k.bar([x,y-1,z],[s*61.4,y-1.2,e*(cross.pier-.8)],.1,.1);k.own=undefined;for(let i=0;i<4;i++)for(let j=0;j<3;j++){const c:P3=[x-s*.1,y-.9+.9*j,z-1.01+.675*i],n:P3=[-s,-.42,-e*.12];b.bar(K,[c[0]+s*.26,c[1]+.1,c[2]],c,.56,.7);burn(g,[c[0]-s*.01,c[1],c[2]],n,.34,4,(i*3+j*5+s)%11===3?.15:4.2,0)}}
 // Loudspeakers hang in long hooks from the ribs.
 for(const [x,z] of [[-36,-33.6],[35.4,-34.8],[-35.2,33.2],[36.2,35.1]]){let y=24.6,p:[number,number]=[x,y];const s=Math.sign(x);b.pipe(wire,[[x,y,z],[x,height(x)-1.8,z]],.022,3);for(let i=0;i<(low?4:9);i++){const a=.02+.045*i*i*.35,h=low?.8:.36,q:[number,number]=[p[0]+s*sin(a)*h,p[1]-cos(a)*h];b.bar(K,[p[0],p[1],z],[q[0],q[1]+.03,z],1.15,.62);p=q;y=q[1]}}
 // Round lamps under the gangways of the crown.
 for(const e of [-1,1])for(let i=0;i<(low?3:7);i++)for(const s of [-1,1]){const z=e*(27+8.3*i+s*.6);if(abs(z)<80)globe(s*4.4,height(4.4)-3.15,z,.3)}

 // ---------------------------------------------------------------- the camera tower
 {const x=-50.2,z=-65.1,h=6.4,q=1.25,lv=low?3:4;k.own=alu;for(const i of [-q,q])for(const j of [-q,q]){k.bar([x+i,0,z+j],[x+i,h+1.1,z+j],.06,.06);b.slab(paint('timber',0x9b7d52),x+i,.03,z+j,.4,.06,.4)}
  for(let l=0;l<lv;l++){const y0=.25+l*h/lv,y1=.25+(l+1)*h/lv;for(const [a,c] of [[[-q,-q],[q,-q]],[[q,-q],[q,q]],[[q,q],[-q,q]],[[-q,q],[-q,-q]]]){k.bar([x+a[0],y1-.25,z+a[1]],[x+c[0],y1-.25,z+c[1]],.05,.05);const f=l%2;k.bar([x+(f?c:a)[0],y0,z+(f?c:a)[1]],[x+(f?a:c)[0],y1-.25,z+(f?a:c)[1]],.045,.045)}}
  for(const v of [.55,1.05])for(const [a,c] of [[[-q,-q],[q,-q]],[[q,-q],[q,q]],[[q,q],[-q,q]],[[-q,q],[-q,-q]]])k.bar([x+a[0],h+v,z+a[1]],[x+c[0],h+v,z+c[1]],.045,.045);k.own=undefined
  b.slab(paint('timber',0x8c7049),x,h-.02,z,2*q+.1,.06,2*q+.1);
  // Dark cloth round the deck and down one side, laced on in a hurry.
  const D=paint('canvas',0x1d2a2b),fold=(ax:number,az:number,cx:number,cz:number,y0:number,y1:number,n:number)=>{const nx=-(cz-az),nz=cx-ax,l=hypot(nx,nz);for(let i=0;i<n;i++){const p=(j:number,y:number):P3=>{const o=.05*(j%2?1:-1)+.05*sin(j*2.3);return [ax+(cx-ax)*j/n+nx/l*o,y+(y<y1-.1?.05*sin(j*1.9):0),az+(cz-az)*j/n+nz/l*o]};b.leaf(D,p(i,y0),p(i+1,y0),p(i+1,y1),p(i,y1),[0,1,0])}},Q=q+.08
  fold(x-Q,z+Q,x+Q,z+Q,h-1.3,h+.52,low?5:11);fold(x+Q,z+Q,x+Q,z-Q,h-.9,h+.55,low?5:11);fold(x+Q,z-Q,x-Q,z-Q,.2,h-.4,low?5:12)
  // Camera on its head, lens towards the last fence, and the man who has stood there since seven.
  b.pipe(K,[[x+.35,h,z+.35],[x+.35,h+1.05,z+.35]],.07,6);b.bar(K,[x-.05,h+1.32,z-.05],[x+.72,h+1.27,z+.72],.32,.36);b.bar(K,[x+.72,h+1.27,z+.72],[x+1.12,h+1.23,z+1.12],.22,.22);b.pipe(K,[[x-.05,h+1.2,z-.05],[x-.42,h+1.05,z-.28]],.02,4);w.person(x-.42,h+.02,z-.42,false,PI/4+.05)
  for(let i=0;i<(low?1:4);i++){const o=.09*i;b.pipe(wire,[[x-q-.02,h-.3-o,z-.4+o],[x-q-3.6,h+1.2-o,z+1.6],[x-q-7.6,h+2.4-o,z+3+o],[-61.9,10.35,z+5+o]],.026,3);b.pipe(wire,[[x-q-.05,h-.4,z+.5+o],[x-q-.09,h*.5,z+.42+o],[x-q-.12,.05,z+.6+o],[x-q-1.2,.03,z+1.4+o*2],[x-q-2.6,.03,z+1.1+o*3]],.026,3)}
  for(const [i,o] of [[0,0],[1,.1],[0,.62]])b.slab(paint('fibre',i?0x2b2e31:0x24343c),x-q-1.1-.1*i,.3+o*.98,z-1.2-.7*i,.95,.58,.62)}

 // ---------------------------------------------------------------- tables beside the stair
 const linen=paint('canvas',0xf5f2ea),chair=paint('timber',0x8d6a3c),wood=paint('timber',0x7a5d3c);for(const s of [-1,1]){
  const X=s*13.7,Z=-67.4;b.slab(wood,X,.4,Z,4.5,.8,4.6,'b');const n=low?8:26;for(let i=0;i<n;i++){const a=X-2.27+4.54*i/n,c=a+4.54/n,o=i%2?.05:-.02,e=i%2?-.02:.05;b.quad(paint('canvas',0x1d2a2b),[a,0,Z+2.33+o],[c,0,Z+2.33+e],[c,.82,Z+2.33],[a,.82,Z+2.33],[0,1,0])}
  for(const [i,[u,v]] of [[-1.25,.95],[1.05,1.2],[-.1,-1.05]].entries()){const x=X+u*s,z=Z+v,y=.8,q=low?10:20;b.turn(linen,x,z,[[.86,y+.75],[0,y+.755]].reverse(),q);const p=(j:number,y1:number):P3=>{const a=2*PI*j/q,R=.86+(y1<y+.5?.05+.055*(j%2?1:-1):0);return [x+R*sin(a),y1,z+R*cos(a)]};for(let j=0;j<q;j++)b.quad(linen,p(j,y+.05),p(j+1,y+.05),p(j+1,y+.755),p(j,y+.755),[0,1,0])
   // Glasses, a bucket with a bottle, flowers from the market that morning.
   if(!low){b.turn(paint('zinc',0xc9ced0),x+.2,z-.1,[[0,y+.76],[.10,y+.76],[.13,y+.98],[.11,y+.98]],10);b.turn(paint('glass',0x23402a),x+.22,z-.08,[[.04,y+.8],[.04,y+1.02],[.014,y+1.10],[.014,y+1.17]],7);for(let j=0;j<5;j++){const a=j*1.3+i,R=.5;b.turn(paint('glass',0xe8efec),x+R*sin(a),z+R*cos(a),[[.03,y+.76],[.006,y+.77],[.006,y+.86],[.036,y+.90],[.03,y+.99]],6)}b.turn(paint('stone',0xe9e4d6),x-.16,z+.12,[[.05,y+.76],[.08,y+.86],[.05,y+.93]],8);for(let j=0;j<9;j++){const a=j*2.4,R=.05+.02*j;b.turn(paint('fibre',[0xf0ece0,0xd98b94,0x5b7a45][(j+i)%3]),x-.16+R*sin(a)*.8,z+.12+R*cos(a)*.8,[[0,y+.94+.02*(j%3)],[.045,y+.99+.02*(j%3)],[0,y+1.04+.02*(j%3)]],5)}}
   for(let j=0;j<4;j++){const a=j*PI/2+.4+i*.7+.2*r(),cx=x+1.18*sin(a),cz=z+1.18*cos(a);if(abs(cx-X)>2.1||abs(cz-Z)>2.15)continue;const T0=(d:number,h:number,o:number):P3=>[cx+d*sin(a)+o*cos(a),y+h,cz+d*cos(a)-o*sin(a)];for(const o of [-.19,.19]){b.bar(chair,T0(.2,0,o),T0(.24,.92,o),.035,.035,false);b.bar(chair,T0(-.18,0,o),T0(-.18,.45,o),.035,.035,false)}b.bar(linen,T0(-.2,.46,0),T0(.22,.46,0),.42,.05);b.bar(chair,T0(.235,.88,-.2),T0(.235,.88,.2),.03,.1);if(r()<.74)w.person(cx,y+.02,cz,true,a+PI)}}
  for(let i=0;i<(low?1:3);i++)w.person(X+(r()-.5)*3.6,.82,Z-1.9+.5*r(),false,(r()-.5)*2)}
 // The cut ends of the stand beside the stair are closed with cloth on scaffold tube.
 for(const s of [-1,1]){const x=s*(stairRoom+.12),n=low?8:28,top=(z:number)=>1.75+.386*Math.max(0,(-z-63.6)/.84),D=paint('canvas',0x223a36);for(let i=0;i<n;i++){const z=(j:number)=>-63.35-10.3*j/n,p=(j:number,t:number):P3=>[x+s*-.06*(j%2?1:-.4)*(1-t*.5),t?top(z(j)):.04,z(j)],q:[P3,P3,P3,P3]=[p(i,0),p(i+1,0),p(i+1,1),p(i,1)];b.leaf(D,...q,[0,1,0])}k.own=alu;k.bar([x,top(-63.6)+.02,-63.35],[x,top(-73.65)+.02,-73.65],.06,.06);for(let i=0;i<5;i++){const z=-63.5-2.5*i;k.bar([x-s*.1,0,z],[x-s*.1,top(z)+.95,z],.055,.055)}k.bar([x-s*.1,top(-63.5)+.92,-63.5],[x-s*.1,top(-73.5)+.92,-73.5],.055,.055);k.own=undefined}

 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(g.p,3));q.setAttribute('color',new T.Float32BufferAttribute(g.c,3));const o=new T.Mesh(q,new T.MeshBasicMaterial({vertexColors:true}));o.name='Show lamps';o.userData.noShadow=true;const all=new T.Group();all.add(o,cloth);return all
}
