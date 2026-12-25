// The head seen from ahead: widest over the eyes, from there straight down to a narrow bridge, a little
// wider again at the nostrils. tools/assets/horse/head.py has drawn the skin in by this share
// across the horse. It depends only on how far ahead and how high a place lies, so the coat can take
// it back and go on painting eye, nostril and blaze where they were, and what lies on the head,
// bridle, bit and feelers, is drawn in here in the same way before it is bent to a body.
import * as T from 'three'

const S=(a:number,b:number,v:number)=>{let t=(v-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t)}
export function narrow(x:number,y:number){
 const on=S(1,1.18,x+.35*(y-1.75));if(!on)return 1
 const t=(x-1.16)*.64-(y-1.93)*.768,k=(x-1.16)*.768+(y-1.93)*.64
 return 1-on*(.115*S(.26,.40,t)*(1-.62*S(.41,.48,t))-.055*S(.16,.25,t)*(1-S(.255,.36,t))+.075*S(-.03,.09,t)*(1-S(.20,.32,t))*S(.05,.13,-k))
}
export const narrowed=<P extends readonly number[]>(p:P)=>[p[0],p[1],p[2]*narrow(p[0],p[1])] as unknown as P
// The same for a shader.
export const narrowPars=`
 float narrow_(vec2 p){float on=smoothstep(1.,1.18,p.x+.35*(p.y-1.75)),t=(p.x-1.16)*.64-(p.y-1.93)*.768,k=(p.x-1.16)*.768+(p.y-1.93)*.64;
  return 1.-on*(.115*smoothstep(.26,.40,t)*(1.-.62*smoothstep(.41,.48,t))-.055*smoothstep(.16,.25,t)*(1.-smoothstep(.255,.36,t))+.075*smoothstep(-.03,.09,t)*(1.-smoothstep(.20,.32,t))*smoothstep(.05,.13,-k));}
`
// One copy of each geometry that reaches the narrow part, for all horses that wear it.
const drawn=new WeakMap<T.BufferGeometry,T.BufferGeometry>()
export function drawnIn(g:T.BufferGeometry){
 const known=drawn.get(g);if(known)return known
 const p=g.attributes.position,n=g.attributes.normal;let any=false
 const P=p&&new Float32Array(3*p.count),N=n&&new Float32Array(3*n.count)
 if(p)for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),by=narrow(x,y);P[3*i]=x;P[3*i+1]=y;P[3*i+2]=z*by;if(by!==1)any=true
  if(!n)continue
  // What is drawn in turns its side a little to the front, by how fast the share changes.
  const e=.002,sx=z*(narrow(x+e,y)-by)/e,sy=z*(narrow(x,y+e)-by)/e,c=n.getZ(i)/by,a=n.getX(i)-sx*c,b=n.getY(i)-sy*c,l=Math.hypot(a,b,c)||1
  N[3*i]=a/l;N[3*i+1]=b/l;N[3*i+2]=c/l
 }
 if(!any){drawn.set(g,g);return g}
 const o=new T.BufferGeometry();for(const [name,a] of Object.entries(g.attributes))o.setAttribute(name,a)
 o.setAttribute('position',new T.BufferAttribute(P,3));if(n)o.setAttribute('normal',new T.BufferAttribute(N,3))
 o.setIndex(g.index);o.setDrawRange(g.drawRange.start,g.drawRange.count);for(const q of g.groups)o.addGroup(q.start,q.count,q.materialIndex)
 o.userData={part:'body',...g.userData};drawn.set(g,o);return o
}
// The lids. A lid is three to four millimetres thick and rolls round its edge; over the upper one the skin lies in two folds that run
// into the corners, under the lower one in one. The opening is no almond: its highest place is over the front third, behind that it
// slopes, and its front corner points down and ahead, to the tear duct. Without all this the ball lay in a hole punched into a face.
// Asked for every horse before his own numbers (skull in build.ts), as a push of the space round the eye, so that skin, light,
// lashes and what is painted by the standing place go along. ex, ey, ez: ahead, up and out in metres
// from the middle of the ball. calm: less than one for a horse whose lid hangs or is drawn into a corner already, or whose eye is small.
const g_=(x:number,m:number,w:number)=>{const t=(x-m)/w;return t*t>16?0:Math.exp(-t*t)}
export function lidded(ex:number,ey:number,ez:number,calm:number,to:number[]){
 to[0]=to[1]=to[2]=0
 if(ez<-.030||Math.abs(ex)+Math.abs(ey)>.09)return
 const b=1000*(-.911*ex+.412*ey),u=1000*(.412*ex+.911*ey),p=(b+7)/24.5,q=(u-.5)/17,r=Math.hypot(p,q);if(r>2.6||r<.2)return
 // d: millimetres from the edge of the opening, away from the ball.
 const d=(r-1)*r/Math.max(1e-3,Math.hypot(p/24.5,q/17)),over=S(-1,8,u),under=S(0,7,-u),front=S(-2,22,-b),ends=1-.75*S(16,27,b)
 const up=over*calm*(2.3*S(-1.2,2.3,d)*(1-S(3.4,6.4,d))-2.2*g_(d,7.4,1.7)*ends+1.2*g_(d,10.8,2.7)-(.7+.7*front)*g_(d,14.8,2.2)*ends+.7*g_(d,18.5,3)),down=under*(1.6*S(-1.1,1.8,d)*(1-S(2.8,6.2,d))-1.1*g_(d,8.2,2.2))
 // It runs out before the inner corner: cut off there it laid six slivers of skin on their backs.
 const holds=S(-.030,-.010,ez)*S(-16,0,d)*(1-S(4,40,d))
 // The front corner goes down and ahead, the upper edge has its angle and falls off behind it.
 const own=.45+.55*calm,corner=Math.exp(-(((b+30)/14)**2)-((u+3)/14)**2),angle=over*calm*(1.7*g_(b,-13,9)-1.2*g_(b,9,10)),du=holds*(-4.8*own*corner+angle),db=-3.4*own*holds*corner
 to[0]=.001*(-.911*db+.412*du);to[1]=.001*(.412*db+.911*du);to[2]=.001*(up+down)
}
// The wing of the nostril: a thin plate of gristle whose rim is as round as a pencil and rolls in a little over the hole, with a shallow
// groove behind it where the plate begins. Its rim runs along these points, from the top of the hole down into the lip.
const rim=[[1.4040,1.5359,.0625],[1.3963,1.5270,.0597],[1.3968,1.5170,.0630],[1.3959,1.5054,.0611],[1.3990,1.4975,.0577],[1.4094,1.4894,.0506]]
export function winged(x:number,y:number,a:number,to:number[]){
 to[0]=to[1]=to[2]=0
 if(x<1.360||x>1.425||y<1.475||y>1.555||a<.03)return
 let d=9,along=0
 for(let i=1;i<rim.length;i++){const [p,q]=[rim[i-1],rim[i]],u=q[0]-p[0],v=q[1]-p[1],w=q[2]-p[2];let t=((x-p[0])*u+(y-p[1])*v+(a-p[2])*w)/(u*u+v*v+w*w);t=t<0?0:t>1?1:t;const e=Math.hypot(x-p[0]-u*t,y-p[1]-v*t,a-p[2]-w*t);if(e<d){d=e;along=i-1+t}}
 d*=1000;const holds=S(0,1,along)*(1-S(3.7,5,along))*(1-S(1.400,1.410,x)),out=holds*(1.7*g_(d,2.6,3.2)-1.5*g_(d,10.5,3.4)),over=.9*holds*g_(d,0,3)
 to[0]=.001*(-.50*out+.95*over);to[1]=0;to[2]=.001*(.86*out-.25*over)
}
// The bone under the eye runs towards the corner of the mouth as a ridge a finger wide, steep on the side of the jaw, and half way down it
// simply ends, with a small knob one can feel. From there the big muscle of the cheek has its front edge, round and back to the
// notch of the jaw, and before that edge the face is flat. No groove above the ridge: with one he looked as if he melted.
// Both lines are shallow bows: how far a place lies from one in millimetres, above nought towards the angle of the jaw, and how far along it, 0 to 1.
const way=[0,0],bow=(x0:number,y0:number,x1:number,y1:number,belly:number)=>{
 const u=x1-x0,v=y1-y0,l=Math.hypot(u,v)
 return (x:number,y:number)=>{const p=x-x0,q=y-y0,t=(p*u+q*v)/(l*l),k=t<0?0:t>1?1:t;way[0]=1000*(p*v-q*u)/l+4*belly*k*(1-k);way[1]=t}
},bone=bow(1.1980,1.8180,1.2850,1.6790,6.4),cheek=bow(1.2740,1.6780,1.2060,1.6100,9.5)
export function boned(x:number,y:number,a:number){
 if(x<1.15||x>1.36||y<1.56||y>1.88||a<.02)return 0
 bone(x,y);let [h,t]=way
 const ridge=S(.06,.40,t)*(1-S(.96,1.06,t))*((h<0?2.5*g_(h,0,14):2.5*g_(h,0,11.5))+.5*g_(t,.92,.06)*g_(h,0,10))
 cheek(x,y);[h,t]=way
 const edge=S(-.12,.22,t)*(1-S(.72,1.05,t))*(1.6*g_(h,17,14)-1.6*g_(h,-7,10))
 return .001*(ridge+edge)*S(.02,.045,a)
}
