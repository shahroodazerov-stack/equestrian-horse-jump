// Ground that somebody has moved, and what grows on it: turf over a bank, the worn way
// on it, long grass where the mower does not reach. Shared by the isles of isles-b.
import * as T from 'three'
import {M,type Craft,type Mat,type P2,type P3,type Surface} from './fences-craft'
import type {G} from './planters'
import {limb} from './planters-trees'
import type {Sprig} from './planters-leaves'
import type {Prop} from './ring-props'
const {PI,sin,cos,abs,min,max,round,hypot,atan2,floor,sqrt}=Math
export type Form={xs:number[],half:(x:number)=>number,h:(x:number,z:number)=>number,bare?:(x:number,z:number)=>number}
export const ease=(a:number,b:number,t:number)=>{const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
export const steps=(a:number,b:number,n:number)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
export const dice=(i:number,k=0)=>{const s=sin(i*12.9898+k*78.233+4.1)*43758.5453;return s-floor(s)}
// The lower of two slopes, with the edge between them trodden round.
export const lower=(a:number,b:number,k=.25)=>{const h=max(0,min(1,.5+.5*(b-a)/k));return b+(a-b)*h-k*h*(1-h)}
// A large piece is passed at three metres: it keeps more of its facets than a flower box.
export const near=(p:Prop):Prop=>g=>{g.k.fine=g.k.low?.45:.8;g.l.fine=g.l.low?.4:.56;p(g)}
export const C=(h:number)=>new T.Color(h)
// Noise of a few sines: no two square metres of a lawn are of one green.
export const patch=(x:number,z:number)=>.5+.25*sin(x*1.7+2.1*sin(z*.9))+.17*sin(z*3.1-x*2.3+1)+.08*sin(x*7.1+z*5.3)
const normal=(f:Form,x:number,z:number):P3=>{const e=.06,a=(f.h(x-e,z)-f.h(x+e,z))/(2*e),b=(f.h(x,z-e)-f.h(x,z+e))/(2*e),l=hypot(a,1,b);return [a/l,1/l,b/l]}
export const onto=(f:Form,x:number,z:number,up=0):P3=>[x,f.h(x,z)+up,z]
// Lays one surface over a grid of points and gives every corner its own colour.
export function laid(k:Craft,m:Mat,pos:number[],nor:number[],uv:number[],idx:number[],tone:(i:number)=>T.Color){
 const from=k.col.length;k.raw({...m,c:0xffffff},pos,nor,idx,uv);for(let i=0;from+3*i<k.col.length;i++){const c=tone(i);k.col[from+3*i]*=c.r;k.col[from+3*i+1]*=c.g;k.col[from+3*i+2]*=c.b}
}
// Moves, and takes the leaves along: craft alone knows nothing of what grows on it.
export const moved=({k,l}:G,x:number,y:number,z:number,fn:()=>void,o:{rx?:number,ry?:number,rz?:number}={})=>{
 const a=l.pos.length;k.in(x,y,z,fn,o);const q=new T.Quaternion().setFromEuler(new T.Euler(o.rx??0,o.ry??0,o.rz??0,'YXZ')),v=new T.Vector3();for(let i=a;i<l.pos.length;i+=3){v.set(l.pos[i],l.pos[i+1],l.pos[i+2]).applyQuaternion(q);l.pos[i]=v.x+x;l.pos[i+1]=v.y+y;l.pos[i+2]=v.z+z;v.set(l.nor[i],l.nor[i+1],l.nor[i+2]).applyQuaternion(q);l.nor[i]=v.x;l.nor[i+1]=v.y;l.nor[i+2]=v.z}
}
export function earthwork({k}:G,f:Form,o:{nz:number,green:number,dry:number,soil:number,bed?:Surface,stain?:(x:number,y:number,z:number,c:T.Color)=>void}){
 const nz=k.low?round(o.nz*.6):o.nz,xs=k.low?f.xs.filter((_,i)=>i%2===0||i===f.xs.length-1):f.xs,W=nz+1,pos:number[]=[],nor:number[]=[],uv:number[]=[],bare:number[]=[],way:number[]=[]
 for(const x of xs){let run=0,last=0;for(let j=0;j<W;j++){
  // More rows where the bank falls away than on its flat top.
  const t=2*j/nz-1,z=f.half(x)*Math.sign(t)*(1-(1-abs(t))**1.5),y=f.h(x,z),n=normal(f,x,z);if(j)run+=hypot(z-pos[pos.length-1],y-last);last=y
  pos.push(x,y,z);nor.push(...n);uv.push(x/1.1+.07*sin(y*4),run/1.1);bare.push(f.bare?.(x,z)??0);way.push(n[1])}}
 const grass:number[]=[],soil:number[]=[];for(let i=0;i<xs.length-1;i++)for(let j=0;j<nz;j++){const a=i*W+j,b=a+W;grass.push(a,a+1,b+1,a,b+1,b);if((bare[a]+bare[b]+bare[a+1]+bare[b+1])/4+.34*(patch(pos[3*a]*3+1,pos[3*a+2]*3.4)-.5)>.50)soil.push(a,a+1,b+1,a,b+1,b)}
 const g=C(o.green),d=C(o.dry),e=C(o.soil),thin=o.bed?C(o.soil).lerp(C(o.dry),.55).multiplyScalar(.72):e,c=new T.Color(),at=(i:number)=>[pos[3*i],pos[3*i+1],pos[3*i+2]]
 // Turf is paler where it dries out, on the edge and on the steep side, and dark in the damp at its foot.
 const tone=(i:number,q:number)=>{const [x,y,z]=at(i),p=patch(x*.8,z*.8+y),t=min(1,max(0,.62*p+.35*(1-way[i])-.12));c.copy(g).lerp(d,t).lerp(q?e:thin,min(1,q+ease(.12,.62,bare[i]+.25*(p-.5)))).multiplyScalar((.78+.38*patch(x*2.7+5,z*2.7-y*2))*(.62+.38*ease(0,.5,y)));if(q)o.stain?.(x,y,z,c);return c}
 laid(k,M('moss',0,{rough:.95,wear:.05}),pos,nor,uv,grass,i=>tone(i,0))
 if(soil.length){const up=pos.map((v,i)=>v+nor[i]*.012);laid(k,M(o.bed??'soil',0,{rough:.95,wear:0}),up,nor,uv,soil,i=>tone(i,.25+.75*ease(.35,.8,bare[i])))}
}
// Grass on it, blade beside blade, combed down the slope.
export function sward({l}:G,f:Form,n:number,o:{h?:number,tint?:number,leaf?:Sprig,w?:number,flat?:number,mown?:number}={}){
 const x0=f.xs[0],x1=f.xs[f.xs.length-1],c=C(o.tint??0xb9cc92),was=l.casts;l.casts=false;if(l.low)n=round(n*.3)
 for(let i=0;i<n;i++){
  const x=x0+(x1-x0)*((i*.754877+.31)%1),w=2*((i*.569840+.17)%1)-1,z=f.half(x)*w,b=f.bare?.(x,z)??0;if(dice(i,1)<b*1.6-.1)continue
  // Where it is mown only the brow, the foot and a few tussocks are left standing.
  if(o.mown){const d=f.half(x)-abs(z),y=f.h(x,z);if(patch(x*1.3+2,z*1.3+y)+.22*dice(i,11)+.35*ease(.45,.10,y)+.25*ease(.25,.05,d)<o.mown)continue}
  const m=normal(f,x,z),steep=1-m[1],H=(o.h??.17)*(.6+.8*dice(i,2))*(1+1.1*steep)*(o.flat&&steep<.12?o.flat:1),yaw=steep>.1?atan2(m[0],m[2])+(dice(i,3)-.5)*2.4:dice(i,3)*6.3,t=.84+.32*dice(i,4)
  l.card(o.leaf??'grass',x,f.h(x,z)-.02,z,(o.w??.34)*(.6+.9*dice(i,5)**1.5),H*(l.low?1.4:1),{yaw,pitch:min(.55,steep*.8)*(.3+1.1*dice(i,6)),roll:(dice(i,9)-.5)*.5,sway:.12,ao:.86+.14*dice(i,7),n:[m[0]*.75,m[1]*.8+.25,m[2]*.75],tint:new T.Color(c.r*t*(1+.12*dice(i,8)),c.g*t,c.b*t*.92)})
 }
 l.casts=was
}
// The mower goes round things. What it leaves stands against them, longest in the corners.
export function fringe({l}:G,way:readonly (readonly [number,number])[],o:{h?:number,gap?:number,tint?:number,leaf?:Sprig,y?:number,out?:number,flower?:[Sprig,number,number],loose?:boolean}={}){
 const c=C(o.tint??0xb9cc92),gap=(o.gap??.16)*(l.low?2.1:1),was=l.casts;l.casts=false;let q=0
 for(let i=1;i<way.length;i++){const [a,b]=way[i-1],[x,z]=way[i],L=hypot(x-a,z-b),n=max(1,round(L/gap)),nx=(z-b)/L,nz=-(x-a)/L;for(let j=0;j<n;j++){
  const t=(j+dice(q,1))/n,d=(o.out??.05)+.13*dice(q,2)**2,X=a+(x-a)*t+nx*d,Z=b+(z-b)*t+nz*d,tall=.45+.55*patch(X*1.4,Z*1.4)+.35*dice(q,3),H=(o.h??.3)*tall,k=.70+.45*dice(q,4);q++;if(o.loose&&patch(X*1.6+3,Z*1.6)+.3*dice(q,9)<.68)continue
  l.tuft(o.leaf??'grass',X,(o.y??0)-.02,Z,H*1.15,H,2,{sway:.4,ao:.8,tint:new T.Color(c.r*k*(1+.15*dice(q,5)),c.g*k,c.b*k)})
  // Flowers come in drifts, never one to the metre.
  if(o.flower&&!l.low&&dice(q,6)<4*o.flower[2]*ease(.52,.72,patch(X*.8+7,Z*.8)))for(let e=0;e<3;e++)l.tuft(o.flower[0],X+nx*.06+.30*(dice(q,e+20)-.5),o.y??0,Z+nz*.06+.30*(dice(q,e+24)-.5),H*(.28+.22*dice(q,e+7)),H*(.50+.55*dice(q,e+28)),e?1:2,{bloom:true,tint:C(o.flower[1]).multiplyScalar(.62+.30*dice(q,e+9)),sway:.5})
 }}
 l.casts=was
}
export const round_=(x:number,z:number,rx:number,rz:number,n=24,from=0,to=2*PI):[number,number][]=>Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n;return [x+rx*cos(a),z+rz*sin(a)]})
// Leaves, petals or cones that came down and lie flat.
export function fallen({l}:G,leaf:Sprig,n:number,at:(a:number,b:number)=>P3,s:number,tint:number[],bloom=false){
 const was=l.casts;l.casts=false;if(l.low)n=round(n*.25);for(let i=0;i<n;i++){const [x,y,z]=at((i*.754877+.4)%1,(i*.569840+.2)%1),c=C(tint[i%tint.length]).multiplyScalar(.75+.5*dice(i,1));l.face(leaf,x,y+.012+.02*dice(i,2),z,[(dice(i,3)-.5)*.7,1,(dice(i,4)-.5)*.7],s*(.7+.6*dice(i,5)),6.3*dice(i,6),{sway:0,bloom,tint:c,n:[0,1,0]})}l.casts=was
}
// A strip that follows the ground: lime on an edge, a path of boards. Where `gone` says so it is worn away.
export function strip({k}:G,f:Form,m:Mat,p:readonly (readonly [number,number])[],w:number,up:number,gone:(t:number,s:number)=>boolean=()=>false){
 const pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],n=p.length;let run=0
 for(let i=0;i<n;i++){const a=p[max(0,i-1)],b=p[min(n-1,i+1)],L=hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;if(i)run+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])
  for(let j=0;j<3;j++){const d=(j-1)*w/2*(.85+.3*dice(i*3+j,1)),x=p[i][0]+nx*d,z=p[i][1]+nz*d,q=normal(f,x,z);pos.push(x+q[0]*up,f.h(x,z)+q[1]*up,z+q[2]*up);nor.push(...q);uv.push(run,d)}
  if(i)for(let j=0;j<2;j++)if(!gone(i/(n-1),j)){const c=(i-1)*3+j,d=c+3;idx.push(c,d,d+1,c,d+1,c+1)}}
 if(!idx.length)return;const u=[pos[idx[1]*3]-pos[idx[0]*3],pos[idx[1]*3+2]-pos[idx[0]*3+2]],v=[pos[idx[2]*3]-pos[idx[0]*3],pos[idx[2]*3+2]-pos[idx[0]*3+2]];if(u[1]*v[0]-u[0]*v[1]<0)for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t}
 k.raw(m,pos,nor,idx,uv)
}
// A shrub that nobody has cut for sixty years. Lobes are [x, y, z, rx, ry, rz], each a
// head of leaves on stems of its own.
export type Lobe=readonly [number,number,number,number,number,number]
export function thicket(g:G,x:number,z:number,lobes:readonly Lobe[],leaf:Sprig,flower:Sprig|undefined,dyes:number[],o:{leaf?:number,bloom?:number,size?:number,head?:number,tint?:number,stems?:number,shade?:number,y?:number}={}){
 const {k,l}=g,bark=M('bark',0x5c5044,{wear:.05}),inside=M('hedge',0x1a2611,{rough:1,wear:0}),tints=dyes.map(C),y0=o.y??0
 for(const [i,[a,y,b,rx,ry,rz]] of lobes.entries()){
  const c:P3=[x+a,y0+y,z+b],S=4*PI*(((rx*ry)**1.6+(rx*rz)**1.6+(ry*rz)**1.6)/3)**(1/1.6)
  for(let j=0;j<(k.low?1:o.stems??3);j++){const t=i*2.1+j*2.3,q=.14+.2*dice(i*3+j,1);limb(k,bark,[[x+a*.25+q*cos(t),y0,z+b*.25+q*sin(t)],[x+a*.45+.3*cos(t+1),y0+y*.34,z+b*.45+.3*sin(t+1)],[x+a*.8+rx*.3*cos(t),y0+y*.72,z+b*.8+rz*.3*sin(t)],[c[0]+rx*.5*cos(t),c[1]+ry*.2,c[2]+rz*.5*sin(t)]],.075,.03,k.low?4:6,{roots:.4,dark:.4})}
  k.ball(inside,c[0],c[1]+ry*.10,c[2],[rx*(k.low?.84:.72),ry*(k.low?.80:.66),rz*(k.low?.84:.72)],k.low?8:11)
  const n=round(S*(o.leaf??13)),m=flower?round(S*(o.bloom??4.4)):0,size=o.size??.36,head=o.head??.40
  // A lobe is no ball: young shoots push out of it in heads of their own, most of them where the light is.
  const heads:[P3,P3,number][]=[[c,[rx,ry,rz],k.low?1:.52]];if(!k.low)for(let j=0;j<7;j++){const t=j*2.39996+i*1.3,v=-.35+1.15*dice(i*9+j,3),q=sqrt(max(0,1-v*v)),s=.36+.20*dice(i*9+j,4),d=.66+.14*dice(i*9+j,5);heads.push([[c[0]+rx*d*q*cos(t),c[1]+ry*d*v,c[2]+rz*d*q*sin(t)],[rx*s,ry*s*.95,rz*s],.48/7])}
  for(const [j,[p,q,w]] of heads.entries()){l.dome(leaf,p,q,round(n*w*(j?1.5:1)),size*(l.low?1.3:j?.92:1),{from:j?-.45:-.92,shade:j?.45:o.shade??.30,sway:.12,tint:C(o.tint??0xffffff).multiplyScalar(j?.95+.22*dice(i+j,6):.9)});if(flower)l.dome(flower,p,[q[0]*1.03,q[1]*1.03,q[2]*1.03],round(m*w*(j?1.7:.9)*(.55+.9*dice(i*5+j,7))),head*(l.low?1.25:.8+.35*dice(i+j,8)),{from:-.35,bloom:true,tints,shade:.55,sway:.12})}
 }
}
// A willow whose hair reaches the water. It has no top of its own: every bough goes up, turns and falls.
export function willow(g:G,x:number,z:number,h:number,R:number,o:{lean?:P2,strands?:number,low?:(x:number,z:number)=>number}={}){
 const {k,l,r}=g,bark=M('bark',0x7d6d58,{wear:.1}),[lx,lz]=o.lean??[0,0],F:P3=[x+lx*.45,h*.36,z+lz*.45]
 limb(k,bark,[[x,-.05,z],[x+lx*.10,h*.12,z+lz*.10],[x+lx*.30,h*.25,z+lz*.30],F],.052*h,.036*h,k.low?6:11,{roots:.75,dark:.1})
 const n=k.low?5:9,tips:P3[]=[];for(let i=0;i<n;i++){const a=i*2.39996+.7,q=R*(.44+.22*r()),top=h*(.74+.16*((i*.618)%1)),e:P3=[F[0]+q*cos(a)+lx*.5,top,F[2]+q*sin(a)+lz*.5];limb(k,bark,[F,[F[0]+(e[0]-F[0])*.30,F[1]+(top-F[1])*.55,F[2]+(e[2]-F[2])*.30],e,[e[0]+q*.42*cos(a),top-.03*h,e[2]+q*.42*sin(a)]],.017*h,.004*h,k.low?4:7,{dark:.3});tips.push(e,[e[0]+q*.36*cos(a),top-.02*h,e[2]+q*.36*sin(a)]);if(!k.low)for(const s of [-.7,.6]){const p:P3=[e[0]+q*.5*cos(a+s),top-.11*h+.3*r(),e[2]+q*.5*sin(a+s)];limb(k,bark,[[F[0]+(e[0]-F[0])*.6,F[1]+(top-F[1])*.82,F[2]+(e[2]-F[2])*.6],[(e[0]+p[0])/2,top-.03*h,(e[2]+p[2])/2],p],.007*h,.002*h,4,{dark:.4})}}
 const N=round((o.strands??420)*(l.low?.30:1)),was=l.casts;l.casts=false
 // Young wood stands up from every bough before it turns.
 for(const [i,p] of tips.entries())for(let j=0,m=l.low?5:36;j<m;j++){const a=j*2.39996+i,u=(j+.5)/m,q=.95*sqrt(u);l.twig('oliveS',p[0]+q*.8*cos(a),p[1]-.35*u+.10,p[2]+q*.8*sin(a),[cos(a)*(.40+u),.85-1.5*u,sin(a)*(.40+u)],(l.low?2.6:1.6)*(.8+.4*dice(j,i)),j*1.7,{wide:.62,sway:.35,ao:.75+.25*dice(j,i+2),n:[cos(a)*.5,.8,sin(a)*.5],tint:new T.Color(1.10,1.27,.68).multiplyScalar(.8+.35*dice(j,i+4))})}
 // The roof of the crown lies over the boughs in short overlapping sprays.
 if(!l.low)for(let i=0;i<300;i++){const t=(i+.5)/300,a=i*2.39996+.4,q=R*.86*t**.55,u=q/R,y=h*(1.01-.27*u**2.2)*(.965+.05*dice(i,71));l.twig('oliveS',F[0]+lx*.5+q*cos(a),y,F[2]+lz*.5+q*sin(a),[cos(a)*(.5+.4*u),.30-.75*u+.3*dice(i,72),sin(a)*(.5+.4*u)],1.5+.7*dice(i,73),i*1.7,{wide:.66,sway:.3,ao:.82+.18*dice(i,74),n:[cos(a)*.4*u,.95,sin(a)*.4*u],tint:new T.Color(1.09,1.26,.67).multiplyScalar(.82+.34*dice(i,75))})}
 for(let i=0;i<N;i++){
  // Each strand leaves the roof of the crown, swings out a little and hangs.
  const t=(i+.5)/N,a=i*2.39996,q=R*(.16+.86*t**.62),lump=1+.13*sin(a*3+1)+.08*sin(a*5+2),X=F[0]+lx*.5+q*lump*cos(a),Z=F[2]+lz*.5+q*lump*sin(a),y0=h*(1.0-.30*(q/R)**2.2)*(.93+.10*r()),foot=(o.low?.(X,Z)??.8)+(dice(i,3)**2)*h*.42,L=max(1.0,min(y0-foot,h*(.32+.42*dice(i,4)+.2*t))),m=max(2,round(L/(l.low?1.5:.62))),s=L/m/.46*1.30,shade=.40+.60*t,k_=.78+.4*r();l.casts=i%2===0
  for(let j=0;j<m;j++){const v=j/m,out=.18*sin(PI*min(1,v*1.4)),y=y0-L*v;l.twig('oliveS',X+out*cos(a)+.05*sin(j*2+i),y,Z+out*sin(a)+.05*cos(j*3+i),[cos(a)*(j?.10:.75)+(r()-.5)*.16,-1,sin(a)*(j?.10:.75)+(r()-.5)*.16],s,r()*PI,{wide:l.low?.66:.62,sway:.25+1.1*v*v,ao:shade*(.75+.25*v),n:[cos(a)*.8,.42,sin(a)*.8],tint:new T.Color(1.08*k_*(1+.12*v),1.25*k_,.66*k_)})}
 }
 l.casts=was
}
// Figures cut with a chisel or drawn with a brush, one stroke each: a year on a beam.
const strokes:Record<string,P2[][]>={A:[[[.05,0],[.5,1],[.95,0]],[[.22,.36],[.78,.36]]],B:[[[.1,0],[.1,1],[.7,.95],[.7,.6],[.1,.53],[.85,.4],[.85,.08],[.1,0]]],C:[[[.9,.85],[.5,1],[.1,.7],[.1,.3],[.5,0],[.9,.15]]],D:[[[.1,0],[.1,1],[.6,.95],[.92,.6],[.92,.4],[.6,.05],[.1,0]]],E:[[[.88,1],[.12,1],[.12,0],[.88,0]],[[.12,.52],[.7,.52]]],F:[[[.88,1],[.12,1],[.12,0]],[[.12,.52],[.7,.52]]],G:[[[.9,.85],[.5,1],[.1,.7],[.1,.3],[.5,0],[.9,.2],[.9,.48],[.55,.48]]],H:[[[.1,0],[.1,1]],[[.9,0],[.9,1]],[[.1,.52],[.9,.52]]],I:[[[.5,0],[.5,1]]],K:[[[.1,0],[.1,1]],[[.88,1],[.1,.42]],[[.35,.6],[.92,0]]],L:[[[.12,1],[.12,0],[.88,0]]],M:[[[.05,0],[.12,1],[.5,.3],[.88,1],[.95,0]]],N:[[[.1,0],[.1,1],[.9,0],[.9,1]]],O:[[[.5,1],[.08,.72],[.08,.28],[.5,0],[.92,.28],[.92,.72],[.5,1]]],P:[[[.12,0],[.12,1],[.75,.95],[.85,.72],[.7,.48],[.12,.45]]],R:[[[.12,0],[.12,1],[.75,.95],[.85,.72],[.7,.5],[.12,.47]],[[.5,.47],[.92,0]]],S:[[[.88,.85],[.5,1],[.14,.76],[.85,.28],[.5,0],[.1,.15]]],T:[[[.05,1],[.95,1]],[[.5,1],[.5,0]]],U:[[[.1,1],[.1,.25],[.5,0],[.9,.25],[.9,1]]],V:[[[.05,1],[.5,0],[.95,1]]],W:[[[.02,1],[.25,0],[.5,.7],[.75,0],[.98,1]]],Y:[[[.05,1],[.5,.48],[.95,1]],[[.5,.48],[.5,0]]],Z:[[[.08,1],[.92,1],[.08,0],[.92,0]]],'0':[[[.5,1],[.12,.78],[.12,.22],[.5,0],[.88,.22],[.88,.78],[.5,1]]],'1':[[[.22,.76],[.55,1],[.55,0]]],'2':[[[.1,.75],[.45,1],[.85,.74],[.1,0],[.92,0]]],'3':[[[.1,.95],[.85,.95],[.45,.56],[.88,.28],[.5,0],[.08,.15]]],'4':[[[.68,0],[.68,1],[.05,.3],[.95,.3]]],'5':[[[.85,1],[.2,1],[.15,.55],[.6,.62],[.9,.3],[.55,0],[.08,.12]]],'6':[[[.75,1],[.18,.45],[.2,.1],[.55,0],[.88,.25],[.55,.52],[.2,.36]]],'7':[[[.08,1],[.92,1],[.38,0]]],'8':[[[.5,.54],[.18,.76],[.5,1],[.82,.76],[.5,.54],[.12,.26],[.5,0],[.88,.26],[.5,.54]]],'9':[[[.82,.62],[.45,.46],[.14,.74],[.45,1],[.82,.88],[.82,.5],[.3,0]]]}
export const year=(k:Craft,m:Mat,text:string,x:number,y:number,z:number,s:number,t=.13)=>{if(k.low)return;const was=k.fine;k.fine=.5;[...text].forEach((c,i)=>{for(const p of strokes[c]??[])for(let j=1;j<p.length;j++){const q=(e:P2):P2=>[x+(i-text.length/2+.14+.72*e[0]*.86)*s*.78,y+e[1]*s];k.beam(m,q(p[j-1]),q(p[j]),z,s*t,.012,0)}});k.fine=was}
// Cloth on a pole that the wind has just let go of.
export const pennant=(k:Craft,m:Mat,x:number,y:number,z:number,L:number,h:number,yaw:number,end=.35)=>k.in(x,y,z,()=>k.skin(m,k.low?6:12,3,(u,v)=>{const q=h*(1-(1-end)*u);return [L*u*(1-.04*u),-h/2+q*(v-.5)-.34*L*u*u*.5,.10*L*u*sin(u*7+v*1.2)+.03*sin(u*17)]},{t:.006,scale:[L,h]}),{ry:yaw})
// Still water between banks: dark where the tree stands over it, and lighter towards the open sky.
export function still({k}:G,n:number,rows:number,at:(a:number,q:number)=>P3,tone:(x:number,z:number)=>T.Color){
 if(k.low){n=round(n*.5);rows=max(2,round(rows*.5))}
 const pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[];for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){const p=at(-2*PI*i/n,j/rows);pos.push(...p);nor.push(0,1,0);uv.push(p[0]*.7,p[2]*.7);if(i<n&&j<rows){const a=j*(n+1)+i,b=a+n+1;idx.push(a,b,b+1,a,b+1,a+1)}}
 laid(k,M('glaze',0,{rough:.028,wear:0}),pos,nor,uv,idx,i=>tone(pos[3*i],pos[3*i+2]))
}

// Stones set into mortar, each a low hump of its own colour: flints of the downs, pebbles of the shore.
export function cobbles(k:Craft,m:Mat,n:number,at:(i:number)=>{p:P3,n:P3,u:P3,s:number,c:T.Color}|undefined,flat=false){
 const pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],tone:T.Color[]=[],N=k.low?4:flat?8:6,rings=flat&&!k.low?[1,.80,0]:[1,0]
 for(let i=0;i<n;i++){const o=at(i);if(!o)continue;const {p,n:q,u,s,c}=o,v:P3=[q[1]*u[2]-q[2]*u[1],q[2]*u[0]-q[0]*u[2],q[0]*u[1]-q[1]*u[0]],b=pos.length/3,turn=dice(i,31)*6.3,H=s*(flat?.11:.20+.12*dice(i,33))
  for(const [e,t] of rings.entries())for(let j=0;j<(t?N:1);j++){const a=turn+2*PI*j/N,r=t*s*(.40+.16*dice(i*7+j,32)),x=r*1.18*cos(a),y=r*.88*sin(a),h=e===0?0:t?H*.86:H,w=e===0?.9/max(.01,r):t?.35/max(.01,r):0;pos.push(p[0]+u[0]*x+v[0]*y+q[0]*h,p[1]+u[1]*x+v[1]*y+q[1]*h,p[2]+u[2]*x+v[2]*y+q[2]*h);nor.push(q[0]+(u[0]*x+v[0]*y)*w,q[1]+(u[1]*x+v[1]*y)*w,q[2]+(u[2]*x+v[2]*y)*w);uv.push(p[0]*1.3+x+dice(i,34)*3,p[1]*1.3+y);tone.push(e===0?c.clone().multiplyScalar(.55):c)}
  const last=b+N*(rings.length-1);for(let j=0;j<N;j++){const f=(j+1)%N;if(rings.length>2)idx.push(b+j,b+f,b+N+f,b+j,b+N+f,b+N+j);idx.push(last,last-N+j,last-N+f)}}
 if(idx.length)laid(k,m,pos,nor,uv,idx,i=>tone[i])
}
