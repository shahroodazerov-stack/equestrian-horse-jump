// THE COOL BOX of a crew: a body blown in one piece, narrower at the foot, a white lid that hangs over it, a handle to swing up at each
// end, the plug low down where the ice water runs out. The scanned one of the pack stood open and showed steps as large as a hand.
import * as T from 'three'

const L=.54,D=.335,H=.315
// The colours that gear.ts mixes itself, for what has no picture: the body in the colour of the tint, white, grey and black plastic.
const body=0,white=1,grey=2,black=3
export function coolbox(far:number){
 const P:number[]=[],N:number[]=[],U:number[]=[],I:number[]=[],round=far?2:6
 const put=(p:number[],n:number[],of:number)=>{const l=Math.hypot(n[0],n[1],n[2])||1;P.push(...p);N.push(n[0]/l*127,n[1]/l*127,n[2]/l*127,127)
  U.push((of+.05+.9*((p[0]/L+.6)*.55+(p[2]/D+.6)*.27))/8,.81+.18*Math.min(1,Math.max(0,p[1]/.37)));return P.length/3-1}
 // The rounded outline, a point and which way it looks.
 const outline=(l:number,d:number,r:number)=>{const o:number[][]=[];for(let c=0;c<4;c++){const sx=c===0||c===3?1:-1,sz=c<2?1:-1;for(let i=0;i<=round;i++){const a=(c+i/round)*Math.PI/2;o.push([sx*(l/2-r)+r*Math.cos(a),sz*(d/2-r)+r*Math.sin(a),Math.cos(a),Math.sin(a)])}}return o}
 // Skin from ring to ring: height, length, depth, corner. Every step keeps its own edge.
 const skin=(rings:readonly (readonly [number,number,number,number])[],of:number,x=0,z=0)=>{for(let i=0;i+1<rings.length;i++){const [a,b]=[rings[i],rings[i+1]],A=outline(a[1],a[2],a[3]),B=outline(b[1],b[2],b[3]),n=A.length,up=(a[1]-b[1])/2,rise=b[0]-a[0],e=P.length/3
   for(let j=0;j<=n;j++){const p=A[j%n],q=B[j%n],v=[p[2]*rise,up,p[3]*rise];put([x+p[0],a[0],z+p[1]],v,of);put([x+q[0],b[0],z+q[1]],v,of)}
   for(let j=0;j<n;j++){const k=e+2*j;I.push(k,k+1,k+2,k+2,k+1,k+3)}}
  // And the last ring closed.
  const t=rings.at(-1)!,o=outline(t[1],t[2],t[3]),c=put([x,t[0],z],[0,1,0],of),e=P.length/3;for(const p of o)put([x+p[0],t[0],z+p[1]],[0,1,0],of);o.forEach((_,j)=>I.push(c,e+(j+1)%o.length,e+j))}
 const block=(x:number,y:number,z:number,a:number,b:number,c:number,of:number)=>{for(const [ax,s] of [[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]] as const){const h=[a/2,b/2,c/2],p=(ax+1)%3,q=(ax+2)%3,e=P.length/3;for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const v=[x,y,z],n=[0,0,0];v[ax]+=s*h[ax];v[p]+=i*h[p];v[q]+=j*h[q];n[ax]=s;put(v,n,of)}I.push(...(s>0?[e,e+1,e+2,e,e+2,e+3]:[e,e+2,e+1,e,e+3,e+2]))}}
 const w=(y:number)=>1-.075*(1-y/H)
 const at=(y:number,out=0,r=.045):[number,number,number,number]=>[y,L*w(y)+2*out,D*w(y)*1.0+2*out,r]
 if(far)skin([at(0),at(H)],body)
 else skin([at(.004,-.012,.034),at(.016),at(.100),at(.104,-.004),at(.212,-.004),at(.216),at(H-.028),at(H-.024,.005,.05),at(H,.005,.05)],body)
 // The lid: over the edge, a rim, and the field inside it lower, with two hollows for cups.
 const l=L+.022,d=D+.022
 if(far)skin([[H-.012,l,d,.05],[H+.042,l,d,.05]],white)
 else{
  skin([[H-.012,l-.004,d-.004,.05],[H-.010,l,d,.052],[H+.030,l,d,.052],[H+.039,l-.008,d-.008,.049],[H+.042,l-.020,d-.020,.044],[H+.042,l-.044,d-.044,.034],[H+.036,l-.052,d-.052,.030]],white)
  for(const s of [-1,1]){skin([[H+.036,.098,.098,.049],[H+.041,.094,.094,.047],[H+.041,.084,.084,.042],[H+.0365,.080,.080,.040]],white,s*.155,.045);for(let i=0;i<4;i++)block(s*(.205-.018*i),H+.037,-.062,.006,.004,.110,white)}
  for(let i=0;i<5;i++)block(0,H+.037,-.10+.05*i,.085,.004,.005,white)
  // Hinges behind, the catch in front with its shadow under it.
  for(const s of [-1,1]){block(s*.16,H-.012,-(D/2+.012),.052,.044,.008,grey);block(s*.16,H-.012,-(D/2+.017),.034,.007,.006,black)}
  block(0,H-.022,D/2+.011,.066,.050,.010,white);block(0,H-.043,D/2+.0135,.044,.010,.008,black);block(0,H-.022,D/2+.017,.040,.008,.003,grey)
  for(const s of [-1,1]){const x=s*(L*w(.23)/2)
   // The handle hangs down from two lugs; a grip of another plastic round its middle.
   for(const u of [-1,1]){block(x+s*.010,.243,u*.092,.024,.034,.026,grey);block(x+s*.016,.196,u*.092,.010,.086,.014,white)}
   block(x+s*.016,.152,0,.013,.014,.198,white);block(x+s*.017,.152,0,.021,.022,.104,grey)
   // The hollow behind it for the fingers.
   block(x-s*.0015,.198,0,.004,.066,.150,black)}
  skin([[.0,.03,.03,.015],[.012,.03,.03,.015]],white,0,0)
  block(L*w(.045)/2+.004,.045,-.075,.014,.030,.030,white);block(L*w(.045)/2+.013,.045,-.075,.006,.018,.018,grey)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(N),4,true))
 g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(U.map(v=>v*65535)),2,true));g.setIndex(new T.BufferAttribute(new Uint32Array(I),1));g.computeBoundingSphere();g.computeBoundingBox();return g
}
