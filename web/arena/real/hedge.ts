// The gardeners' part of a real ring: clipped hedges along any line, domes and cones of box, beds of
// bedding plants. One garden is one craft mesh and one mesh of leaves for the whole ring.
import * as T from 'three'
import type {Corner} from '../../../content/small'
import {Craft,M,type Mat,type P3} from '../fences-craft'
import {ball,clipped,coat,cone,finish,fronds,shoots,tree,type G} from '../planters'
import {Leaves,type Sprig} from '../planters-leaves'
import {comeTo} from '../wear'
const {hypot,atan2,round,max,min,PI,sin,cos,sqrt}=Math
// The leaves that belong to a flower, where they are not those of the row.
const leaves:Partial<Record<Sprig,Sprig>>={lavenders:'lavender',hydrangeas:'broad',roses:'rose',petunias:'rhodo',dahlias:'rose',marigolds:'feather',salvia:'rose'}
// Half as wide as one head is, in metres.
const sizes:Partial<Record<Sprig,number>>={marigolds:.034,geraniums:.046,petunias:.040,dahlias:.050,hydrangeas:.085,roses:.044,rhodos:.06}
const leafy=[0xffffff,0xe4f0d2,0xd2dcc4].map(c=>new T.Color(c))
const green=()=>M('hedge',0x4e6326,{rough:.7,wear:0}),soil=M('soil',0x4a382a,{wear:0})
// `flower` may be one kind for each tint.
export type Bloom={leaf:Sprig,flower:Sprig|readonly Sprig[],tints:readonly number[],h:number,s:number}
export function garden(site:number,low:boolean,seed=1){
 comeTo(site)
 const k=new Craft(low,site+seed),l=new Leaves(low,site+seed),g:G={k,l,size:'bed',site,paint:[0x888888,0x888888,0x888888],d:[],r:l.r}
 // Leaves laid while `draw` runs take this tint: copper beech, photinia, a yellow privet; `lit` is for leaves lighter than their picture.
 const dyed=(c:number|undefined,draw:()=>void,lit=1)=>{const a=l.col.length;draw();if(c===undefined)return;const t=new T.Color(c).multiplyScalar(lit);for(let i=a;i<l.col.length;i+=3){l.col[i]*=t.r;l.col[i+1]*=t.g;l.col[i+2]*=t.b}}
 const heart=(c?:number):Mat=>c===undefined?green():M('hedge',c,{rough:.7,wear:0})
 return {k,l,g,dyed,
  // A straight piece from a to b. Long ones are cut into lengths, each a little higher or lower than the last.
  hedge(a:Corner,b:Corner,w:number,h:number,o:{tint?:number,lit?:number,heart?:number,y?:number,piece?:number}={}){
   const L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(L/(o.piece??6))),ry=-atan2(b[1]-a[1],b[0]-a[0])
   for(let i=0;i<n;i++){const t=(i+.5)/n,e=1+.05*sin(i*7.3+a[0]*3.1+a[1]);dyed(o.tint,()=>clipped(g,a[0]+(b[0]-a[0])*t,o.y??0,a[1]+(b[1]-a[1])*t,L/n+(n>1?.02:0),h*e,w*(1+.05*sin(i*3.7+a[1])),ry,o.heart===undefined?undefined:heart(o.heart)),o.lit)}
  },
  // An old hedge of one piece, as the shears leave it: round at the shoulders, hollow at the foot, never quite level. It follows
  // a line of [x, z, foot, width, height], and closes itself at both ends.
  bank(line:readonly (readonly [number,number,number,number,number])[],o:{tint?:number,lit?:number,loose?:number,
   // How far apart its leaves lie, one as close as beside a ring. A hedge forty metres off needs a third of them.
   gap?:number,
   // The colour of the leaves behind the leaves, and how much rounder than a box the shears leave it: .3 and more for one that is cut twice a year.
   // `lift`: how far the loose leaves stand off the mass. A hedge that has just been cut has them flat on it, and in the shade of its own face none of them catches the sun.
   heart?:number,soft?:number,lift?:number}={}){
   const S=[0];for(let i=1;i<line.length;i++)S.push(S[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));const L=S[S.length-1],loose=o.loose??1,wide=o.gap??1,soft=o.soft??0
   const at=(s:number)=>{s=Math.min(L,max(0,s));let i=1;while(i<line.length-1&&S[i]<s)i++;const f=(s-S[i-1])/(S[i]-S[i-1]||1),a=line[i-1],b=line[i],e=f*f*(3-2*f),l=S[i]-S[i-1]||1;return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*e,a[3]+(b[3]-a[3])*e,a[4]+(b[4]-a[4])*e,(b[0]-a[0])/l,(b[1]-a[1])/l] as const}
   // v runs from the foot on the left over the top to the foot on the right.
   const on=(s:number,v:number):P3=>{const q=at(s),near=Math.min(s,L-s),half=q[3]/2,end=near<half?sqrt(max(0,1-(1-near/half)**3.2)):1,a=PI*v,c=-cos(a),n=sin(a),X=Math.sign(c)*Math.abs(c)**(.42+.5*soft),Y=n**(.34+.5*soft),x=q[0]*1.7+q[1]*1.3
    const lump=.05*sin(s*2.1+v*5+x)+.035*sin(s*4.7-v*9)+.022*sin(s*9.3+v*17+2),w=half*end*(1-.10*(1-Y))*(1+lump*.6/max(half,.3)),h=q[4]*(.72+.28*end)*Y*(1+(.05*sin(s*1.3+x)+lump*.7)/max(q[4],.4))
    return [q[0]-q[6]*X*w,q[2]+h,q[1]+q[5]*X*w]}
   const nor=(s:number,v:number):P3=>{const e=.06,a=on(Math.min(L,s+e),v),b=on(max(0,s-e),v),c=on(s,Math.min(1,v+.02)),d=on(s,max(0,v-.02)),x=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],y=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],n=[x[2]*y[1]-x[1]*y[2],x[0]*y[2]-x[2]*y[0],x[1]*y[0]-x[0]*y[1]],l=hypot(...n)||1;return [n[0]/l,n[1]/l,n[2]/l]}
   // The sides stand nearly upright, so equal steps of v are half the height at the foot and nothing over the top: walk along the skin instead.
   const walk=[0],many=96;for(let i=1,was=on(L/2,0);i<=many;i++){const p=on(L/2,i/many);walk.push(walk[i-1]+hypot(p[0]-was[0],p[1]-was[1],p[2]-was[2]));was=p}
   const round_=walk[many],along=(b:number)=>{const l=b*round_;let i=1;while(i<many&&walk[i]<l)i++;return (i-1+(l-walk[i-1])/(walk[i]-walk[i-1]||1))/many}
   const mid=at(L/2),nu=max(6,round(L/(low?1.1:.34*wide))),nv=low||wide>1.5?8:20,pos:number[]=[],N:number[]=[],uv:number[]=[],sh:number[]=[],idx:number[]=[]
   for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const s=L*i/nu,v=along(j/nv),p=on(s,v),n=nor(s,v);pos.push(...p);N.push(...n);uv.push(s/.8,j/nv*round_/.8);sh.push((.50+.50*Math.min(1,sin(PI*v)*2.2))*(.90+.14*sin(s*1.9+v*7)));if(i&&j){const a=(i-1)*(nv+1)+j-1,b=a+nv+1;idx.push(a,a+1,b,b,a+1,b+1)}}
   dyed(o.tint,()=>{
    k.raw(heart(o.heart),pos,N,idx,uv,sh)
    const P=(a:number,b:number)=>{const s=a*L,v=along(.03+.94*b);return {p:on(s,v),n:nor(s,v)}},A=L*round_
    // The skin is a picture of leaves. Loose tufts break it up everywhere, thicker over the shoulders where it is seen against the light.
    coat(g,A,low?.24:.105*wide,P,(low?.55:.42)*(low?1:wide**.6),o.lift??1);coat(g,L*mid[3],low?.24:.12*wide,(a,b)=>P(a,.33+.34*b),low?.4:.75)
    shoots(g,round((low?0:7)*L*mid[3]*loose+3*L),(a,b)=>P(a,.35+.30*b))
   },o.lit)
  },
  dome(x:number,z:number,r:number,h:number,o:{tint?:number,lit?:number,y?:number,/* How far apart its leaves lie, as in `bank`. */gap?:number}={}){
   // Taller than wide: a short drum of leaves with a half ball on it.
   dyed(o.tint,()=>{const y=o.y??0;if(h>r*1.25)clippedRound(g,x,y,z,r,h-r*.9);ball(g,x,y+max(r*.25,h-r),z,r,o.gap)},o.lit)
  },
  cone(x:number,z:number,r:number,h:number,o:{tint?:number,lit?:number,y?:number}={}){dyed(o.tint,()=>cone(g,x,o.y??0,z,r,h),o.lit)},
  // One thuja by itself, clipped once a year: a barrel on the grass with a round head, nowhere quite the same from two sides (Falsterbo,
  // photographs 0115, 0116, 0161, 0195). `w` is its width, `lean` how far the wind has pushed the top. Closed all over: a mass with
  // leaves painted on it, and upright sprays that lie against it, yellow where they stand out, brown green in the folds.
  bush(x:number,z:number,w:number,h:number,seed:number,o:{tint?:number,heart?:number,y?:number,lean?:number}={}){
   const R=w/2,c=(i:number)=>{const v=sin((seed+1)*12.9898+i*78.233)*43758.5453;return v-Math.floor(v)},turn=6.3*c(1),y=o.y??0,lx=(o.lean??0)*cos(turn),lz=(o.lean??0)*sin(turn)
   const q=(b:number)=>R*(b<.36?.80+.20*sin(PI*b/.72):Math.max(0,1-((b-.36)/.64)**2.3)**.55),fold=(a:number,b:number)=>1+.070*sin(a*2+turn+b*3)+.040*sin(a*5+turn*3-b*11)+.022*sin(b*19+a*3)+.022*sin(a*9-b*23+turn)
   const on=(a:number,b:number):P3=>{const t=a*2*PI,m=q(b)*fold(t,b);return [x+lx*b*b*h+m*cos(t),y+b*h,z+lz*b*b*h+m*sin(t)]}
   const nor=(a:number,b:number):P3=>{const e=on(a+.015,Math.min(.985,b)),f=on(a-.015,Math.min(.985,b)),u=on(a,Math.min(1,b+.03)),d=on(a,max(0,b-.03)),X=[e[0]-f[0],e[1]-f[1],e[2]-f[2]],Y=[u[0]-d[0],u[1]-d[1],u[2]-d[2]],n=[Y[1]*X[2]-Y[2]*X[1],Y[2]*X[0]-Y[0]*X[2],Y[0]*X[1]-Y[1]*X[0]],l=hypot(...n)||1;return b>.985?[0,1,0]:[n[0]/l,n[1]/l,n[2]/l]}
   const nu=low?9:20,nv=low?6:13,pos:number[]=[],N:number[]=[],uv:number[]=[],sh:number[]=[],idx:number[]=[]
   for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const a=i/nu,b=1-(1-j/nv)**1.35;pos.push(...on(a,b));N.push(...nor(a,b));uv.push(a*2*PI*R/.8,b*h/.8);sh.push((.46+.54*Math.min(1,b*3.2))*(.88+.12*fold(a*2*PI,b)));if(i&&j){const m=(i-1)*(nv+1)+j-1,e=m+nv+1;idx.push(m,m+1,e,e,m+1,e+1)}}
   dyed(o.tint,()=>{
    k.raw(heart(o.heart),pos,N,idx,uv,sh)
    const P=(a:number,b:number)=>{const v=.02+.96*b;return {p:on(a,v),n:nor(a,v)}},A=2*PI*R*h*.84
    coat(g,A,low?.24:.10,P,low?.6:.12)
    // The sprays of a thuja are a finger long, thousands of them, and between them one looks into the dark.
    for(let i=0,n=round(A*(low?9:620));i<n;i++){const u=(i*.754877+.3)%1,v=(i*.569840+.6)%1,{p,n:m}=P(u,v),f=fold(u*2*PI,(p[1]-y)/h),out=.16+.62*l.r()**2,k_=max(.55,Math.min(1.45,1+3.2*(f-1)))*(.86+.3*l.r())
     const deep=low?0:l.r()**2,near=.025+.05*deep;l.twig('cypressT',p[0]-m[0]*near,p[1]-(low?.16:.07),p[2]-m[2]*near,[m[0]*out+(l.r()-.5)*.3,1-.45*max(0,m[1]),m[2]*out+(l.r()-.5)*.3],(low?1.3:.205)*(.60+.95*l.r()**1.5),(l.r()-.5)*1.5,{out:m,ao:Math.min(1,.74+.36*k_-.14*(v<.2?1:0)-.36*deep),sway:.05,n:[m[0]*.9,m[1]*.8+.25,m[2]*.9],tint:new T.Color(k_*3.0,k_*2.72,k_*.80)})}
   })
  },
  // A bed of flowers in the shape of a polygon: soil a hand high, leaves over it, heads of flowers in clumps of one colour.
  bed(p:readonly Corner[],o:Bloom&{y?:number,gap?:number,edge?:number}){
   const v=p.map(q=>new T.Vector2(q[0],q[1])),y=o.y??0;if(T.ShapeUtils.isClockWise(v))v.reverse()
   const x0=Math.min(...p.map(q=>q[0])),x1=max(...p.map(q=>q[0])),z0=Math.min(...p.map(q=>q[1])),z1=max(...p.map(q=>q[1])),inside=(x:number,z:number)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
   const pos:number[]=[],nor:number[]=[],idx:number[]=[];for(const q of v){pos.push(q.x,y+.05,q.y);nor.push(0,1,0)}for(const [a,b,c] of T.ShapeUtils.triangulateShape(v,[]))idx.push(a,c,b)
   k.raw(soil,pos,nor,idx)
   const gap=(o.gap??.26)*(low?1.7:1),tints=o.tints.map(c=>new T.Color(c)),D:P3=[0,0,0];let i=0
   for(let x=x0+gap/2;x<x1;x+=gap)for(let z=z0+gap/2;z<z1;z+=gap){const X=x+(l.r()-.5)*gap*.8,Z=z+(l.r()-.5)*gap*.8;i++;if(!inside(X,Z))continue
    // Clumps: the colour changes slowly over the bed.
    const u=.5+.5*sin(X*1.3+2.2*sin(Z*.8))*cos(Z*1.7-X*.4),of=Math.min(tints.length-1,Math.floor(u*tints.length)),c=tints[of],kind=typeof o.flower==='string'?o.flower:o.flower[of%o.flower.length],h=o.h*(.78+.4*l.r()),R=gap*.62,a0=6.3*l.r()
    // One plant is a cushion: leaves that look outward and up, darker towards the soil, and the heads just out of them.
    const leaf=leaves[kind]??o.leaf,small=leaf==='geranium'?.62:.74
    if(leaf==='lavender'||leaf==='feather')l.tuft(leaf,X,y+.02,Z,o.s*(leaf==='feather'?1.25:1.1),h*(leaf==='feather'?.95:.72),low?2:leaf==='feather'?4:3,{ao:.85})
    else for(let j=0,m=low?2:8;j<m;j++){const a=a0+j*2.39996,up=j?.35+.6*l.r():1.4,q=j?R*(.45+.65*l.r()):0,s=o.s*(low?1.3:small)*(.8+.35*l.r());D[0]=cos(a);D[1]=up;D[2]=sin(a)
     l.face(leaf,X+q*cos(a),y+h*(j?.18+.52*l.r():.72),Z+q*sin(a),D,s,6.3*l.r(),{ao:j?.50+.34*l.r():.88,n:[D[0]*.5,.85,D[2]*.5],sway:.2,tint:leafy[(i+j)%3]})}
    const spike=kind==='salvia'||kind==='lavenders'
    for(let j=0,m=spike?low?2:4:low?3:8;j<m;j++){const a=a0+1.1+j*2.39996,q=R*1.12*sqrt((j+.4)/m)*(.8+.4*l.r()),deep=l.r(),X_=X+q*cos(a),Z_=Z+q*sin(a),Y_=y+h*(1-.36*(q/R)**2-.12*deep);D[0]=.6*cos(a)+.5*(l.r()-.5);D[1]=1;D[2]=.6*sin(a)+.5*(l.r()-.5)
     const n:P3=[D[0]*.5,.85,D[2]*.5],ao=.97-.32*deep
     // Spikes stand on their foot between the leaves, single heads lie on them.
     if(spike){const s=o.s*(low?1.1:.76)*(.8+.4*l.r());l.card(kind,X_,Y_-s*.55,Z_,s,s,{yaw:a+(l.r()-.5),roll:(l.r()-.5)*.5,pitch:-.35*l.r(),bloom:true,sway:.3,tint:c,ao,n})}
     else l.head(kind,X_,Y_,Z_,D,(sizes[kind]??.03)*(low?1.6:1)*(.72+.5*l.r()),{bloom:true,sway:.25,tint:c,ao,n})}}
  },
  // A shrub as it grew, from y up to y+h: twigs all round a heart in shade. `r` is half its width.
  shrub(x:number,y:number,z:number,r:number,h:number,leaf:'olive'|'oleander'|'rhodo'|'holly'|'rose'|'broad'|'lavender'='rhodo',o:{tint?:number,flower?:readonly [Sprig,number]}={}){
   if(leaf==='lavender'){l.tuft('lavender',x,y,z,r*2,h,low?2:5,{ao:.85});if(!low&&o.flower)l.tuft(o.flower[0],x,y+h*.25,z,r*1.9,h*.95,4,{bloom:true,tint:new T.Color(o.flower[1])});return}
   tree(g,x,y,z,h*.50,r,leaf,{flat:h*.54/r,tint:o.tint===undefined?undefined:new T.Color(o.tint),flower:o.flower&&[o.flower[0],[new T.Color(o.flower[1])]]})
  },
  // A palm in a tub, all leaves: the tub is somebody else's.
  fan(x:number,y:number,z:number,s:number,n=9){fronds(g,x,y,z,s,low?5:n)},
  end(root:T.Object3D){const to=new T.Group();to.name='Flower border';root.add(to);finish(to,site,k,l,low,false);return to}
 }
}
// The upright part of a dome: the same mass with leaves painted on it and the same loose tufts as the ball above it.
function clippedRound(g:G,x:number,y:number,z:number,r:number,h:number){
 g.k.turn(green(),[[r*.86,0],[r*.94,min(.14,h*.3)],[r*.965,h*.6],[r*.955,h]],x,y,z,{n:g.l.low?10:16})
 coat(g,2*PI*r*h,min(.13,.055+.17*r),(a,b)=>{const t=a*2*PI;return {p:[x+r*.985*cos(t),y+.03+b*(h-.03),z+r*.985*sin(t)],n:[cos(t),.06,sin(t)]}},.6)
}
