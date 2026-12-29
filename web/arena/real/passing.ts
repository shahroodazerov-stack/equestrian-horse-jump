// What goes past behind a ring while somebody rides in it: cars on the real roads and people on the real ways.
//
//   const go=traffic(s.sc,[{way:[[118,244],[104,141],[99,50],[88,-156]],lanes:[{off:-1.7,n:5,speed:11},{off:1.7,back:true,n:5,speed:11}]}],
//    {low,ground:(x,z)=>height(placeOf('tokyo')!,x,z),lit:s.night?'night':s.evening?'dusk':undefined,sun:s.sun})
//   return {...,step:q=>go(q[0]/120)}
//   strolls(s.sc,[{way:[[60,70],[60,-60]],y:.1,n:5}],{seed:3})
//
// The lines come from the map, in metres of the world. `off` is how far to the right of the line a lane lies, seen the way the line is
// drawn; a lane with `back` is driven from its end to its start. So where people drive on the right the near lane is off:1.7 and the
// other one {off:-1.7,back:true}, in Tokyo and Sydney the other way round. Let a line end where nobody sees it: behind a house, a wood
// or a stand. The cars keep their distance, brake for bends and for `stops` (a traffic light) and pull away one after the other. They
// follow the clock of the ride, so a replay finds each on the same metre. All cars of a place are one draw, what lies under them
// (shade, dust, lamps) is a second. The place has to be on the list in web/arena/real/vehicles.ts.
import * as T from 'three'
import {rand} from '../../mesh'
import type {Guest} from '../../people/crowd-parties'
import {twoSteps} from '../../people/crowd-walk'
import {coat,shapes,type Body,type Shape} from './vehicles'

const {abs,atan2,ceil,cos,floor,hypot,max,min,round,sin,sqrt,PI}=Math
export type Line=readonly (readonly [x:number,z:number])[]
export type Kind=Body|'Bus'|'Lorry'
// What drives there: how many of a hundred, and the paints it comes in.
export type Fleet=readonly (readonly [kind:Kind,share:number,paints:readonly number[]])[]
export type Road={way:Line,lanes:readonly {off:number,back?:boolean,n:number,
 // Metres a second where nothing is in the way.
 speed:number}[],
 // Traffic lights: metres along the line as drawn, how long they are red and how often, in seconds.
 stops?:readonly {at:number,red:number,every:number,from?:number}[],
 // Height of the road where the ground of the map has it wrong: a bridge, a cutting.
 y?:number|((x:number,z:number)=>number),fleet?:Fleet,
 // 0 to 1: how much of the track goes up behind the wheels.
 dust?:number}
const usual:Fleet=[['SUV',24,[0xe8e8e5,0x23262a,0x7d8286,0x4c5257]],['Hatchback',22,[0xe9e9e6,0x9ea3a6,0x8c1f1c,0x2f4a75]],['Sedan',18,[0x1c1f23,0xb9bdbf,0xe4e4e0]],['Wagon',12,[0x5b6166,0xc6c9ca,0x22252a]],['minivan',12,[0xe9e9e5,0x3a4046]],['Pickup',4,[0xe6e6e2,0x40444a]],['Lorry',5,[0xe9e8e2]],['Bus',3,[0xd9dad6]]]

// ---------------------------------------------------------------- the big ones, that are not in the file of cars
// Front towards +z. A bus of the city, 10.8 m, and a lorry with curtains of canvas on its sides, 7 m. `left`: they drive on the left, so
// the doors of the bus are on the other side.
const steelOf=3,glassOf=1,rubber=4,bright=5,red=6,dark=7
export function large(kind:'Bus'|'Lorry',left=false):Shape{
 const P:number[]=[],N:number[]=[],K:number[]=[],I:number[]=[]
 const face=(a:number[],b:number[],c:number[],d:number[],n:number[],k:number)=>{const v=K.length;for(const p of [a,b,c,d]){P.push(...p);N.push(...n.map(q=>round(q*127)));K.push(k)}I.push(v,v+1,v+2,v,v+2,v+3)}
 // `lean` draws the upper front edge back, `x` moves the box to the side.
 const box=(w:number,y0:number,y1:number,z0:number,z1:number,k:number,lean=0,x=0)=>{const q=z1-lean,l=x-w,r=x+w
  face([l,y0,z1],[r,y0,z1],[r,y1,q],[l,y1,q],[0,0,1],k);face([r,y0,z0],[l,y0,z0],[l,y1,z0],[r,y1,z0],[0,0,-1],k);face([r,y0,z1],[r,y0,z0],[r,y1,z0],[r,y1,q],[1,0,0],k);face([l,y0,z0],[l,y0,z1],[l,y1,q],[l,y1,z0],[-1,0,0],k);face([l,y1,q],[r,y1,q],[r,y1,z0],[l,y1,z0],[0,1,0],k)}
 // A sheet on the side of the body, on the front and on the back.
 const side=(e:number,x:number,y0:number,y1:number,z0:number,z1:number,k:number)=>e>0?face([x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1],[1,0,0],k):face([-x,y0,z0],[-x,y0,z1],[-x,y1,z1],[-x,y1,z0],[-1,0,0],k)
 const nose=(x0:number,x1:number,y0:number,y1:number,z:number,k:number,up=z)=>face([x0,y0,z],[x1,y0,z],[x1,y1,up],[x0,y1,up],[0,0,1],k),tail=(x0:number,x1:number,y0:number,y1:number,z:number,k:number)=>face([x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z],[0,0,-1],k)
 // Tyre and rim, and the dark of the arch behind them.
 const disc=(x:number,e:number,y:number,z:number,r:number,k:number,n:number,half=false)=>{const v=K.length;for(let i=0;i<n;i++){const a=half?i/(n-1)*PI:i/n*2*PI;P.push(e*x,y+r*sin(a),z+r*cos(a));N.push(127*e,0,0);K.push(k)}for(let i=1;i<n-1;i++)e>0?I.push(v,v+i+1,v+i):I.push(v,v+i,v+i+1)}
 const wheel=(z:number,r:number,x:number)=>{for(const e of [1,-1]){disc(x,e,r+.02,z,r+.11,dark,9,true);side(e,x,.30,r+.02,z-r-.11,z+r+.11,dark);disc(x+.012,e,r,z,r,rubber,14);disc(x+.02,e,r,z,r*.58,bright,10);disc(x+.026,e,r,z,r*.24,dark,7)}}
 // Along the body: a section from the sill over the round edge of the roof to the ridge.
 const hull=(line:readonly (readonly [x:number,y:number])[],z0:number,z1:number,k:number)=>{for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],d=hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/d,ny=(a[0]-b[0])/d;face([a[0],a[1],z1],[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[nx,ny,0],k);face([-a[0],a[1],z0],[-a[0],a[1],z1],[-b[0],b[1],z1],[-b[0],b[1],z0],[-nx,ny,0],k)}
  for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]];nose(-a[0],a[0],a[1],b[1],z1,k);tail(-a[0],a[0],a[1],b[1],z0,k)}}
 const mirrors=(x:number,y:number,z:number)=>{for(const e of [1,-1]){box(.10,y,y+.42,z,z+.10,dark,0,e*(x+.16));box(.10,y+.36,y+.40,z+.02,z+.05,dark,0,e*(x+.02))}}
 if(kind==='Bus'){
  hull([[1.24,.34],[1.25,1.1],[1.23,2.62],[1.16,2.86],[1.0,2.98],[.5,3.03],[0,3.04]],-5.4,5.32,steelOf)
  const door=left?1:-1,x=1.256
  for(const e of [1,-1]){
   // A dark band with the panes in it, each with a bright bar where the upper part tips in.
   const from=[-4.95,-3.55,-2.15,-.75,.65,2.05,3.45],doors=e===door?[3,6]:[]
   from.forEach((z,i)=>{if(doors.includes(i)){if(i===6)z=3.72;side(e,x,.36,2.44,z,z+1.3,dark);for(const d of [0,1]){const a=z+.06+.61*d;side(e,x+.006,.50,1.28,a,a+.55,glassOf);side(e,x+.006,1.36,2.36,a,a+.55,glassOf);side(e,x+.012,.95,1.35,a+(d?.02:.49),a+(d?.06:.53),bright)}return}
    side(e,x,1.16,2.44,z-.05,z+1.35,dark);side(e,x+.006,1.22,2.02,z,z+1.30,glassOf);side(e,x+.006,2.06,2.38,z,z+1.30,glassOf)})
   side(e,x,1.26,2.42,e===door?5.08:4.83,5.26,glassOf);side(e,x+.004,.92,.98,-5.3,5.2,dark);side(e,x+.004,.33,.38,-5.38,5.3,dark);for(const z of [-4.4,-1.9,-.6,1.6])side(e,x+.003,.40,.90,z,z+.02,dark);side(e,x+.004,.50,.84,-5.2,-4.5,dark)
   box(.05,.98,1.08,5.24,5.34,bright,0,e*1.22)}
  nose(-1.13,1.13,1.02,2.40,5.335,dark);nose(-1.07,-.01,1.08,2.36,5.342,glassOf);nose(.01,1.07,1.08,2.36,5.342,glassOf);nose(-1.0,1.0,2.46,2.78,5.335,dark);nose(-1.2,1.2,.30,.62,5.36,dark);for(const e of [1,-1]){nose(e*.94-.17,e*.94+.17,.66,.84,5.335,bright);nose(e*.60-.07,e*.60+.07,.68,.82,5.335,bright);tail(e*1.06-.09,e*1.06+.09,.80,1.24,-5.41,red)}
  nose(-.26,.26,.44,.56,5.366,bright);tail(-.95,.95,1.52,2.36,-5.41,glassOf);tail(-.86,.86,.72,1.36,-5.41,dark);tail(-1.18,1.18,.30,.60,-5.43,dark);tail(-.26,.26,.62,.72,-5.436,bright)
  box(.82,3.0,3.24,-3.6,-1.0,steelOf,.25);box(.70,3.0,3.16,1.2,2.4,steelOf,.15);mirrors(1.24,1.95,5.36);wheel(3.05,.48,1.262);wheel(-2.75,.48,1.262)
 }else{
  // Frame, tank, bar against cars that run under it.
  box(.45,.62,.92,-3.4,3.0,dark);box(.42,.50,.86,-.6,.5,bright,0,.62);box(.36,.48,.88,-.7,.3,dark,0,-.66);for(const e of [1,-1]){box(.03,.44,.52,-1.5,1.2,bright,0,e*1.04);box(.03,.66,.74,-1.5,1.2,bright,0,e*1.04)}box(1.08,.42,.54,-3.52,-3.42,dark)
  // The box: floor, posts at the corners, canvas between them with its straps, two doors with their bars.
  box(1.14,.95,3.22,-3.5,1.55,steelOf);const x=1.146
  for(const e of [1,-1]){side(e,x,.93,1.08,-3.5,1.55,bright);side(e,x,3.12,3.23,-3.5,1.55,bright);side(e,x,1.0,3.2,-3.5,-3.40,bright);side(e,x,1.0,3.2,1.45,1.55,bright);for(let i=0;i<7;i++){const z=-2.98+.68*i;side(e,x+.004,1.0,1.42,z,z+.05,dark);side(e,x+.002,1.42,3.12,z+.018,z+.032,dark)}
   for(const u of [.30,.86])tail(e*u-.018,e*u+.018,.98,3.16,-3.53,bright);tail(e*1.06-.05,e*1.06+.05,.97,3.2,-3.515,bright);tail(e*.92-.16,e*.92+.16,.66,.80,-3.53,red)}
  tail(-.012,.012,.98,3.18,-3.512,dark);tail(-1.1,1.1,3.12,3.22,-3.512,bright);tail(-.26,.26,.60,.71,-3.53,bright)
  // The cab leans back over its wheels, a shield on the roof leads the wind over the box.
  box(1.06,.62,1.44,1.80,3.46,steelOf,.04);box(1.05,1.44,2.42,1.80,3.42,steelOf,.40);box(.96,2.40,2.98,1.80,2.86,steelOf,.62)
  nose(-.96,.96,1.46,2.30,3.43,glassOf,3.43-.345);nose(-.80,.80,1.02,1.32,3.45,dark,3.436);nose(-1.06,1.06,.42,.72,3.50,dark);nose(-.26,.26,.50,.61,3.506,bright);for(const e of [1,-1]){nose(e*.84-.16,e*.84+.16,.76,.94,3.466,bright)
   face(...(e>0?[[1.062,1.46,3.30],[1.062,1.46,2.18],[1.062,2.22,2.18],[1.062,2.22,3.02]]:[[-1.062,1.46,2.18],[-1.062,1.46,3.30],[-1.062,2.22,3.02],[-1.062,2.22,2.18]]) as [number[],number[],number[],number[]],[e,0,0],glassOf);side(e,1.066,.80,2.34,2.12,2.135,dark);side(e,1.066,1.30,1.34,2.20,2.36,dark);side(e,1.07,.46,.60,2.95,3.40,dark)}
  mirrors(1.06,1.62,3.36);wheel(2.62,.43,1.075);wheel(-2.2,.43,1.15)
 }
 return {n:K.length,P:new Float32Array(P),N:new Int8Array(N),U:new Uint16Array(2*K.length),K:new Uint8Array(K),I:new Uint32Array(I)}
}

// ---------------------------------------------------------------- a line and what drives on it
// A line with its corners cut round, a point every two metres, moved to the side.
export function along(way:Line,off=0,back=false,grain=2){
 let l=way.map(p=>[p[0],p[1]] as [number,number])
 for(let k=0;k<3;k++){const m:[number,number][]=[l[0]];for(let i=0;i<l.length-1;i++){const [a,b]=[l[i],l[i+1]],d=hypot(b[0]-a[0],b[1]-a[1]),t=min(.25,9/max(d,1));m.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],[b[0]-(b[0]-a[0])*t,b[1]-(b[1]-a[1])*t])}m.push(l[l.length-1]);l=m}
 if(back)l.reverse()
 const o=back?-off:off,at:[number,number][]=[];let left=0
 for(let i=0;i<l.length-1;i++){const [a,b]=[l[i],l[i+1]],d=hypot(b[0]-a[0],b[1]-a[1]);if(d<1e-6)continue;const ux=(b[0]-a[0])/d,uz=(b[1]-a[1])/d;let t=left;for(;t<d;t+=grain)at.push([a[0]+ux*t-uz*o,a[1]+uz*t+ux*o]);left=t-d}
 return at
}
const beat=.1
class Lane{
 X:Float32Array;Y:Float32Array;Z:Float32Array;cap:Float32Array;len:number;whole:number;s:Float64Array;was:Float64Array;v:Float64Array;own:number[];slow:Float32Array
 constructor(at:[number,number][],readonly speed:number,readonly long:number[],readonly halts:{at:number,red:number,every:number,from:number}[],y:(x:number,z:number)=>number,r:()=>number){
  const n=at.length,c=long.length;this.X=new Float32Array(at.map(p=>p[0]));this.Z=new Float32Array(at.map(p=>p[1]));const Y=at.map(p=>y(p[0],p[1]));this.Y=new Float32Array(Y.map((_,i)=>{let s=0,k=0;for(let j=max(0,i-2);j<=min(n-1,i+2);j++){s+=Y[j];k++}return s/k}))
  // In a bend nobody wants more than a quarter of a g.
  this.cap=new Float32Array(n).fill(speed);for(let i=3;i<n-3;i++){const a=atan2(this.X[i]-this.X[i-3],this.Z[i]-this.Z[i-3]),b=atan2(this.X[i+3]-this.X[i],this.Z[i+3]-this.Z[i]),t=abs(atan2(sin(b-a),cos(b-a)))/6;if(t>.004)this.cap[i]=min(speed,max(2.6,sqrt(2.4/t)))}
  this.len=2*(n-1);this.whole=max(this.len+30,long.reduce((a,b)=>a+b+9,0));this.s=new Float64Array(c);this.was=new Float64Array(c);this.v=new Float64Array(c).fill(speed*.8);this.slow=new Float32Array(c);this.own=long.map(()=>.86+.26*r())
  // The first is ahead of all others, and none of the gaps is like the next.
  const gaps=long.map(()=>.25+1.5*r()**2),all=gaps.reduce((a,b)=>a+b,0),free=this.whole-long.reduce((a,b)=>a+b+4,0);let s=this.whole*.999;for(let i=0;i<c;i++){this.s[i]=s;s-=long[i]+4+gaps[i]/all*free}for(let i=0;i<c;i++)this.s[i]=((this.s[i]%this.whole)+this.whole)%this.whole
  this.was.set(this.s)
 }
 go(now:number){
  const {s,v,was,long,whole,len,cap}=this,c=s.length;was.set(s)
  for(let i=0;i<c;i++){
   const j=(i+c-1)%c;let gap=c>1?was[j]-was[i]:whole;if(gap<=0)gap+=whole;gap=max(.3,gap-(long[j]+long[i])/2);let near=gap,lead=v[j]
   const p=was[i]+long[i]/2;for(const h of this.halts){const d=h.at-p;if(d>0&&d<90&&((now+h.from)%h.every+h.every)%h.every<h.red&&d>v[i]*v[i]/9&&d+1.2<near){near=d+1.2;lead=0}}
   const ahead=min(cap.length-1,max(0,floor((was[i]+v[i]*1.1)/2))),here=min(cap.length-1,floor(was[i]/2)),want=(was[i]>len?this.speed:min(cap[ahead],cap[here]*1.15))*this.own[i]
   const wish=2.3+v[i]*1.25+max(-.9*v[i],v[i]*(v[i]-lead)/3.75),a=max(-5,min(1.6,1.6*(1-min(3,(v[i]/want)**4)-(wish/near)**2)))
   v[i]=max(0,v[i]+a*beat);s[i]=(was[i]+v[i]*beat)%whole;this.slow[i]=a<-.55||v[i]<.25?1:0
  }
 }
}
const N='60'
const head=`uniform vec4 at_[${N}];uniform vec4 how_[${N}];attribute float who;\n`
const turned=`vec4 A_=at_[int(who+.5)],H_=how_[int(who+.5)];float c_=cos(A_.w),s_=sin(A_.w);vec3 objectNormal=vec3(normal.x*c_+normal.z*s_,normal.y,-normal.x*s_+normal.z*c_);`
// In the buffer they all stand on one spot sixty metres under the ground, out of the way of whatever draws them without these lines.
const sunk=60,put=`transformed=vec3(A_.x+position.x*c_+position.z*s_,A_.y+position.y+${sunk}.+position.z*H_.x,A_.z-position.x*s_+position.z*c_);up_.x+=${sunk}.;\n`
export function traffic(root:T.Object3D,roads:readonly Road[],o:{low:boolean,ground:(x:number,z:number)=>number,lit?:'dusk'|'night',sun?:T.Vector3,fleet?:Fleet,seed?:number,
 // The colour of the dust, as it lies on the track.
 earth?:number}){
 const {low}=o,r=rand(o.seed??417),still=(_:number)=>{},cars:{kind:Kind,paint:number,lane:Lane,i:number,dust:number,w:number,l:number}[]=[],lanes:Lane[]=[]
 const names=[...new Set([...roads.flatMap(q=>q.fleet??[]),...o.fleet??[],...usual].map(q=>q[0]))],known=shapes(names.filter((k):k is Body=>k!=='Bus'&&k!=='Lorry'));if(!known)return still
 // Which side they drive on is in the lanes.
 const left=roads.reduce((a,q)=>a+q.lanes.reduce((b,l)=>b+(l.back?-l.off:l.off),0),0)<0,shape=new Map<Kind,Shape>(known);for(const k of ['Bus','Lorry'] as const)shape.set(k,large(k,left))
 for(const road of roads){
  const fleet=road.fleet??o.fleet??usual,sum=fleet.reduce((a,q)=>a+q[1],0),y=typeof road.y==='number'?()=>road.y as number:road.y??o.ground
  for(const l of road.lanes){
   const n=min(low?ceil(l.n/2):l.n,+N-cars.length);if(n<1)continue
   const mine=Array.from({length:n},()=>{let k=r()*sum,q=fleet[0];for(const f of fleet){q=f;if((k-=f[1])<0)break}return {kind:q[0],paint:q[2][floor(r()*q[2].length)]}})
   const size=mine.map(c=>{const p=shape.get(c.kind)!.P;let w=0,l=0;for(let i=0;i<p.length;i+=3){w=max(w,abs(p[i]));l=max(l,abs(p[i+2]))}return {w,l}}),at=along(road.way,l.off,l.back),long=2*(at.length-1)
   const lane=new Lane(at,l.speed,size.map(s=>2*s.l),(road.stops??[]).map(h=>({at:l.back?long-h.at-16:h.at,red:h.red,every:h.every,from:h.from??0})),y,r)
   lanes.push(lane);mine.forEach((c,i)=>cars.push({...c,lane,i,dust:road.dust??0,...size[i]}))
  }
 }
 if(!cars.length)return still
 // ---- one mesh of all, each point with the number of its car
 const all=cars.map(c=>shape.get(c.kind)!),n=all.reduce((a,q)=>a+q.n,0),t=all.reduce((a,q)=>a+q.I.length,0),P=new Float32Array(3*n),Q=new Int8Array(4*n),U=new Uint16Array(2*n),O=new Uint8Array(4*n),K=new Uint8Array(4*n),I=new Uint32Array(t),hue=new T.Color();let v=0,f=0
 cars.forEach((c,j)=>{const q=all[j];hue.set(c.paint);const tone=[hue.r,hue.g,hue.b,max(c.dust*.8,.05+.25*r())].map(x=>round(255*min(1,x)));P.set(q.P,3*v);for(let k=v;k<v+q.n;k++)P[3*k+1]-=sunk;U.set(q.U,2*v);for(let k=0;k<q.n;k++){for(let m=0;m<3;m++)Q[4*(v+k)+m]=q.N[3*k+m];O.set(tone,4*(v+k));K[4*(v+k)]=q.K[k];K[4*(v+k)+1]=j}for(let k=0;k<q.I.length;k++)I[f++]=q.I[k]+v;v+=q.n})
 const g=new T.BufferGeometry(),both=new T.InterleavedBuffer(K,4),room=new T.Box3(),at_=cars.map(()=>new T.Vector4(0,-999,0,0)),how_=cars.map(()=>new T.Vector4());while(at_.length<+N){at_.push(new T.Vector4());how_.push(new T.Vector4())}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,4,true));g.setAttribute('uv',new T.BufferAttribute(U,2,true));g.setAttribute('own',new T.BufferAttribute(O,4,true));g.setAttribute('part',new T.InterleavedBufferAttribute(both,1,0,false));g.setAttribute('who',new T.InterleavedBufferAttribute(both,1,1,false));g.setIndex(new T.BufferAttribute(I,1))
 for(const l of lanes)for(let i=0;i<l.X.length;i+=4)room.expandByPoint(new T.Vector3(l.X[i],l.Y[i],l.Z[i]));room.expandByScalar(12);g.boundingBox=room;g.boundingSphere=room.getBoundingSphere(new T.Sphere())
 const uniforms={at_:{value:at_},how_:{value:how_}},m=new T.Mesh(g,coat({name:' and drive',head,normal:turned,place:put,uniforms}));m.name='Cars that pass';m.castShadow=false;m.userData.noShadow=m.userData.whole=true;m.receiveShadow=true;root.add(m)
 // ---- the shade under them, their dust and their lamps
 const C:number[]=[],W:number[]=[],J:number[]=[],quad=(kind:number,c:number)=>{const k=C.length/2;for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){C.push(x,y);W.push(kind,cars[c].w,cars[c].l,c)}J.push(k,k+1,k+2,k,k+2,k+3)}
 cars.forEach((c,j)=>{quad(0,j);if(o.lit){if(o.lit==='night')quad(1,j);if(o.lit==='night'||j%3)for(const k of [2,3,4,5])quad(k,j)}if(c.dust&&!low)for(let k=11;k>=0;k--)quad(10+k,j)})
 const u=new T.BufferGeometry();u.setAttribute('position',new T.BufferAttribute(new Float32Array(C.length/2*3),3));u.setAttribute('corner',new T.Float32BufferAttribute(C,2));u.setAttribute('what',new T.Float32BufferAttribute(W,4));u.setIndex(J);u.boundingSphere=g.boundingSphere;u.boundingBox=room
 // How far the shade of a roof reaches, and where to. Lower than a hand over the horizon it is as long as the road is wide.
 const s=o.sun,flat=s?hypot(s.x,s.z):0,reach=s&&s.y>.02?min(4.5,1.25*flat/s.y):0,cast=new T.Vector2(s&&flat?-s.x/flat*reach:0,s&&flat?-s.z/flat*reach:0),earth=new T.Color(o.earth??0xc4a57c),now={value:0}
 // In the air, with the sun in it, dust is paler than where it lies.
 {const g=.2126*earth.r+.7152*earth.g+.0722*earth.b;earth.lerp(new T.Color(g*1.32,g*1.22,g*1.06),.62)}
 const under=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.DoubleSide,
  uniforms:{...uniforms,cast_:{value:cast},now_:now,night_:{value:o.lit==='night'?1:0},earth_:{value:earth.multiplyScalar(o.lit==='night'?.04:o.lit?.55:1.05)},shade_:{value:o.lit==='night'?.35:.66}},
  vertexShader:`uniform vec4 at_[${N}];uniform vec4 how_[${N}];uniform vec2 cast_;uniform float now_,night_,shade_;uniform vec3 earth_;attribute vec2 corner;attribute vec4 what;varying vec2 on_;varying vec4 tone_;varying float kind_,seed_;
  void main(){
   vec4 A=at_[int(what.w+.5)],H=how_[int(what.w+.5)];float c=cos(A.w),s=sin(A.w),k=what.x;vec3 p;on_=corner;kind_=k;seed_=what.w*7.3+k;
   mat2 spin=mat2(c,-s,s,c);
   if(k<.5){vec2 l=vec2(cast_.x*c-cast_.y*s,cast_.x*s+cast_.y*c),q=l*.5+corner*(what.yz+.30+abs(l)*.5);tone_=vec4(0.,0.,0.,shade_);p=vec3(A.x,A.y+.035+q.y*H.x,A.z);p.xz+=spin*q;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
   else if(k<1.5){vec2 q=vec2(corner.x*3.1,what.z+7.8+corner.y*7.4);tone_=vec4(vec3(1.,.90,.74)*.085,0.);p=vec3(A.x,A.y+.05+q.y*H.x,A.z);p.xz+=spin*q;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
   else if(k<9.){
    float front=k<3.5?1.:-1.,e=mod(k,2.)<.5?1.:-1.;vec2 q=vec2(e*what.y*.74,front*(what.z+.04));p=vec3(A.x,A.y+(front>0.?.68:.86)+q.y*H.x,A.z);p.xz+=spin*q;
    vec3 to=cameraPosition-p;float far_=length(to),sees=max(0.,front*dot(normalize(to.xz),vec2(s,c)));vec4 v=viewMatrix*vec4(p,1.);
    // A lamp is a point: it stays as wide as a dot of the picture however far it is.
    float r=max(front>0.?.12:.09,far_*2.3/(projectionMatrix[1][1]*1080.));v.xy+=corner*r;v.z+=.25;gl_Position=projectionMatrix*v;
    tone_=front>0.?vec4(vec3(1.,.94,.82)*mix(1.6,7.5,night_)*(.05+pow(sees,5.)),0.):vec4(vec3(1.,.035,.02)*mix(.55,.9,night_)*(1.+2.4*H.y)*smoothstep(0.,.5,sees),0.);}
   else {
    // It rolls up behind the wheels, thick at first, and leans off with the wind while it thins out over thirty metres.
    float j=k-10.,a=.6+j*(1.+.05*j);vec2 q=vec2(sin(seed_*3.1+now_*.7)*.14*j,-what.z*.72-a*2.3);p=vec3(A.x,A.y+.30+.30*j,A.z);p.xz+=spin*q+vec2(.5,.2)*j*.4;vec4 v=viewMatrix*vec4(p,1.);v.xy+=corner*vec2(1.30+.66*j,.70+.42*j);gl_Position=projectionMatrix*v;
    tone_=vec4(earth_,.62*pow(1.-j/12.,1.4)*H.w);}
  }`,
  fragmentShader:`uniform float now_;varying vec2 on_;varying vec4 tone_;varying float kind_,seed_;
  float ha_(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float no_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha_(i),ha_(i+vec2(1.,0.)),f.x),mix(ha_(i+vec2(0.,1.)),ha_(i+1.),f.x),f.y);}
  void main(){
   if(kind_<.5){vec2 e=smoothstep(1.,.70,abs(on_));gl_FragColor=vec4(0.,0.,0.,tone_.a*e.x*e.y);}
   else if(kind_<1.5){float b=smoothstep(-1.,-.45,on_.y)*smoothstep(1.,-.2,on_.y),w=.35+.65*(on_.y*.5+.5);gl_FragColor=vec4(tone_.rgb*b*smoothstep(w,w*.35,abs(on_.x)),0.);}
   else if(kind_<9.){float d=max(0.,1.-dot(on_,on_));gl_FragColor=vec4(tone_.rgb*d*d,0.);}
   else {float d=max(0.,1.-dot(on_,on_)),q=no_(on_*2.1+seed_*3.7+vec2(now_*.25,-now_*.12))*.65+no_(on_*5.3+seed_-now_*.2)*.35,a=tone_.a*smoothstep(0.,.55,d)*smoothstep(.22,.72,q);gl_FragColor=vec4(tone_.rgb*(.82+.3*on_.y)*a,a);}
  }`})
 under.userData.emitter=true;const low_=new T.Mesh(u,under);low_.name='Under the cars that pass';low_.renderOrder=1;root.add(low_)
 // ---- the clock. A leap back starts the hour again.
 const start=-45;let done=start;const first=lanes.map(l=>({s:l.s.slice(),v:l.v.slice()})),place=(l:Lane,s:number,p:T.Vector3)=>{const k=max(0,min(l.X.length-1.001,s/2)),i=floor(k),f=k-i;return p.set(l.X[i]+(l.X[i+1]-l.X[i])*f,l.Y[i]+(l.Y[i+1]-l.Y[i])*f,l.Z[i]+(l.Z[i+1]-l.Z[i])*f)},a=new T.Vector3(),b=new T.Vector3()
 return (seconds:number)=>{
  now.value=seconds;if(seconds<done-beat-.001){done=start;lanes.forEach((l,i)=>{l.s.set(first[i].s);l.v.set(first[i].v);l.was.set(l.s)})}
  while(done<seconds){for(const l of lanes)l.go(done);done+=beat}
  const f=1-(done-seconds)/beat
  cars.forEach((c,j)=>{
   const {lane:l,i}=c;let d=l.s[i]-l.was[i];if(d<-1)d+=l.whole;const s=l.was[i]+d*f,half=c.l*.58
   if(s<half||s>l.len-half){at_[j].y=-999;return}
   place(l,s+half,a);place(l,s-half,b);const dx=a.x-b.x,dz=a.z-b.z,flat=hypot(dx,dz)||1
   at_[j].set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,atan2(dx,dz));how_[j].set((a.y-b.y)/flat,l.slow[i],0,min(1,l.v[i]/9)*c.dust)
  })
 }
}

// ---------------------------------------------------------------- people on their way
// A way that is walked from one end to the other and back, or round and round where `ring` is set. Alone, in twos and in threes, each
// at a pace of their own; at the ends they stand a while. `web/crowd.ts` fetches them from the scene and dresses them like the public.
export type Path={way:Line,n:number,y?:number|((x:number,z:number)=>number),ring?:boolean,pace?:number,wide?:number}
export function strolls(sc:T.Object3D,paths:readonly Path[],o:{low:boolean,seed?:number,ground?:(x:number,z:number)=>number}){
 if(o.low)return
 const r=rand(o.seed??733),out=(sc.userData.strolls??=[]) as Guest[]
 for(const p of paths){
  const at=along(p.way,0,false,1),len=at.length-1,y=typeof p.y==='number'?()=>p.y as number:p.y??o.ground??(()=>0);if(len<4)continue
  const spot=(d:number,side:number)=>{const q=(d:number)=>{const k=max(0,min(len-.001,d)),i=floor(k),f=k-i;return [at[i][0]+(at[i+1][0]-at[i][0])*f,at[i][1]+(at[i+1][1]-at[i][1])*f]},a=q(d-.6),b=q(d+.6),m=q(d),l=hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;return {x:m[0]-uz*side,z:m[1]+ux*side,yaw:atan2(ux,uz)}}
  for(let i=0;i<p.n;){
   const many=min(p.n-i,r()<.42?1:r()<.8?2:3),pace=(p.pace??1.22)*(.84+.3*r()),lie=(r()-.5)*(p.wide??1.6),wait=[2+13*r(),2+13*r()],each=len/pace,whole=p.ring?each:2*each+wait[0]+wait[1],from=(i+r()*.8)/p.n*whole;i+=many
   for(let k=0;k<many;k++){
    const child=k===2&&r()<.6,beside=many<2?0:(k-(many-1)/2)*(.62+.1*r()),lag=(r()-.5)*.5
    const g:Guest={x:0,y:0,z:0,yaw:0,size:child?.84:.95+.09*r(),phase:r()*6.283,shade:.95,sheet:'rail',who:child?19:r()<.5?6:10,cloth:0x8a8c8e,mirror:false,tilt:0,packed:0,sky:1,job:'comes',step:0,going:0,follow:.25}
    g.walk=now=>{
     const t=((now+from)%whole+whole)%whole;let d:number,ahead=1,go=1,turn=0
     if(p.ring)d=t*pace
     else if(t<each)d=t*pace,go=min(1,t/.7,(each-t)/.7)
     else if(t<each+wait[0])d=len,go=0,turn=min(1,(t-each)/1.4)
     else if(t<2*each+wait[0])d=len-(t-each-wait[0])*pace,ahead=-1,go=min(1,(t-each-wait[0])/.7,(2*each+wait[0]-t)/.7)
     else d=0,go=0,ahead=-1,turn=min(1,(t-2*each-wait[0])/1.4)
     d=max(0,min(len,d+(p.ring?0:lag*go)));const q=spot(d,(lie+beside)*1),s=turn*turn*(3-2*turn)
     g.x=q.x;g.z=q.z;g.y=y(q.x,q.z);g.yaw=q.yaw+(ahead>0?0:PI)+s*PI;g.going=go
     g.step=(ahead>0?d:len-d)/(twoSteps(g.phase)*g.size)*2*PI+g.phase
    }
    g.walk(0);out.push(g)
   }
  }
 }
}

// ---------------------------------------------------------------- what burns up there and along the road after dark
// The lamps that warn aircraft on every roof over sixty metres: some steady, most of them swelling and fading in a time of their own;
// and the lamps of a street, each with its pool of light on the ground. One draw for all of a place, and only after dark.
export type Lamp={at:readonly [x:number,y:number,z:number],
 // Red and slow for a roof: seconds from one flash to the next, 0 for one that stands.
 every?:number,
 // Warm sodium or white diodes. Without it: the red of a roof.
 tint?:readonly [number,number,number],
 // How wide its light lies on the ground, and how high that ground is.
 pool?:number,floor?:number}
export function lamps(root:T.Object3D,list:readonly Lamp[],strength=1){
 const P:number[]=[],C:number[]=[],E:number[]=[],H:number[]=[],J:number[]=[],now={value:0}
 const quad=(p:readonly number[],kind:number,every:number,size:number,tint:readonly number[],own:number)=>{const v=P.length/3;for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(...p);C.push(x,y);E.push(kind,every,size,own);H.push(...tint)}J.push(v,v+1,v+2,v,v+2,v+3)}
 list.forEach((l,i)=>{const own=i*.37%1,tint=l.tint??[1,.045,.02];if(l.pool)quad([l.at[0],(l.floor??0)+.07,l.at[2]],1,0,l.pool,tint,own);quad(l.at,0,l.every??0,l.tint?.16:.24,tint,own)})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('corner',new T.Float32BufferAttribute(C,2));g.setAttribute('kind',new T.Float32BufferAttribute(E,4));g.setAttribute('tint',new T.Float32BufferAttribute(H,3));g.setIndex(J)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide,uniforms:{now_:now,power_:{value:strength}},
  vertexShader:`uniform float now_,power_;attribute vec2 corner;attribute vec4 kind;attribute vec3 tint;varying vec2 on_;varying vec3 lit_;varying float flat_;void main(){on_=corner;flat_=kind.x;
   if(kind.x>.5){vec3 p=position;p.xz+=corner*kind.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);lit_=tint*power_*.075*(.8+.4*kind.w);return;}
   vec4 v=viewMatrix*vec4(position,1.);v.xy+=corner*max(kind.z,-v.z*2.5/(projectionMatrix[1][1]*1080.));v.z+=.3;gl_Position=projectionMatrix*v;
   float t=kind.y>0.?fract(now_/kind.y+kind.w):.25;lit_=tint*power_*2.6*(kind.y>0.?smoothstep(0.,.18,t)*smoothstep(.62,.34,t)+.03:.8);}`,
  // A lamp on a post throws most of its light a good way out and not under itself.
  fragmentShader:'varying vec2 on_;varying vec3 lit_;varying float flat_;void main(){float r=dot(on_,on_),d=max(0.,1.-r);gl_FragColor=vec4(lit_*(flat_>.5?d*d/(1.+3.*r):d*d),1.);}'})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Lamps of the town';o.renderOrder=2;o.visible=list.length>0;o.userData.noShadow=true;g.computeBoundingSphere();root.add(o)
 return (seconds:number)=>{now.value=seconds}
}
// Posts along a road, one every so many metres, with an arm over it. By day they stand there, after dark they burn.
export function posts(root:T.Object3D,rows:readonly {way:Line,every:number,off:number,high?:number,arm?:number,tint?:readonly [number,number,number],from?:number}[],o:{low:boolean,ground:(x:number,z:number)=>number,colour?:number}):Lamp[]{
 const P:number[]=[],N:number[]=[],I:number[]=[],out:Lamp[]=[]
 const bar=(a:readonly number[],b:readonly number[],r0:number,r1:number,flat=1)=>{const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=new T.Vector3(abs(d.y)>.9?1:0,abs(d.y)>.9?0:1,0).cross(d).normalize(),w=d.clone().cross(u),v=P.length/3,n=o.low?4:6
  for(let i=0;i<n;i++){const t=i/n*2*PI,x=u.clone().multiplyScalar(cos(t)).addScaledVector(w,sin(t)*flat);for(const [p,r] of [[a,r0],[b,r1]] as const)P.push(p[0]+x.x*r,p[1]+x.y*r,p[2]+x.z*r),N.push(x.x,x.y,x.z)}for(let i=0;i<n;i++){const j=(i+1)%n;I.push(v+2*i,v+2*j,v+2*i+1,v+2*i+1,v+2*j,v+2*j+1)}}
 for(const row of rows){const at=along(row.way,row.off,false,1),h=row.high??8,arm=row.arm??1.6,step=row.every;for(let k=row.from??step/2;k<at.length-2;k+=step){const i=floor(k),[x,z]=at[i],[qx,qz]=at[i+1],l=hypot(qx-x,qz-z)||1,e=row.off>0?-1:1,sx=-(qz-z)/l*e,sz=(qx-x)/l*e,y=o.ground(x,z)
  bar([x,y-.3,z],[x,y+h,z],.095,.055);bar([x,y+h-.05,z],[x+sx*arm,y+h+.22,z+sz*arm],.04,.03);const hx=x+sx*(arm+.3),hz=z+sz*(arm+.3);bar([x+sx*(arm-.05),y+h+.2,z+sz*(arm-.05)],[x+sx*(arm+.62),y+h+.24,z+sz*(arm+.62)],.15,.12,.35)
  out.push({at:[hx,y+h+.12,hz],tint:row.tint??[1,.86,.66],pool:h*1.55,floor:y})}}
 if(!out.length)return out
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:o.colour??0x8b9093,roughness:.55,metalness:.3,side:T.DoubleSide}));m.name='Lamp posts';m.receiveShadow=true;root.add(m)
 return out
}
