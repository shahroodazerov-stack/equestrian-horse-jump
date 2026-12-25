// The stopwatch of an event rider: a big one with figures that can be read at a gallop, on a band over the sleeve of the
// left arm. It shows the time of the ride, the same that the picture has in its corner, and it is turned so that the one
// who wears it can read it while his hands are at the reins.
import * as T from 'three'
import {dress} from './leather'

const BODY=[.0255,.0215,.0060] as const,HIGH=.0120,BAND=.0125 // half across the arm, half along it, corner; height; half the band
export type Clock=ReturnType<typeof stopwatch>
// Round the arm at one place: how far the cloth stands from the axis in the direction a, and how it lies there.
export type Round={at:T.Vector3,along:T.Vector3,up:T.Vector3,far:(a:number,x:number)=>number}
// uv: on the face the place on the glass, elsewhere metres. colour: what it is (0 band, .4 case, .7 button, 1 glass), then light.
function shape({at,along,up,far}:Round,low:boolean){
 const p:number[]=[],n:number[]=[],uv:number[]=[],tint:number[]=[],list:number[]=[],side=new T.Vector3().crossVectors(along,up),q=new T.Vector3(),turn=(a:number)=>q.copy(up).multiplyScalar(Math.cos(a)).addScaledVector(side,Math.sin(a))
 const put=(v:T.Vector3,u:number,w:number,kind:number,light=1)=>{p.push(v.x,v.y,v.z);n.push(0,0,0);uv.push(u,w);tint.push(kind,0,light,0);return p.length/3-1}
 const quad=(a:number,b:number,c:number,d:number)=>list.push(a,b,c,a,c,d)
 // The band follows the sleeve. Its cut: flat on the cloth, a rounded edge, and flat on top.
 const steps=low?24:64,cut=[[-1,.0002],[-1,.0014],[-.93,.0021],[.93,.0021],[1,.0014],[1,.0002]] as const,v=new T.Vector3(),rows=cut.map(([x,h])=>Array.from({length:steps+1},(_,i)=>{
  const a=i/steps*2*Math.PI,r=far(a,x*BAND)+h;return put(v.copy(at).addScaledVector(along,x*BAND).addScaledVector(turn(a),r),a*.040,x*BAND,0,h<.001?.35:1)
 }))
 for(let k=0;k<cut.length-1;k++)for(let i=0;i<steps;i++)quad(rows[k][i],rows[k+1][i],rows[k+1][i+1],rows[k][i+1])
 // The case: a box with round corners in rings, one over the other, and the glass a little deeper than its rim.
 const spokes=low?20:48,floor=Math.max(...[-6,-4,-2,0,2,4,6].map(i=>far(i*.1,0)*Math.cos(i*.1)))-.0022,from=v.copy(at).addScaledVector(up,floor).clone(),w=new T.Vector3()
 const round_=(inset:number,k:number)=>{
  const a=(k+.5)/spokes*2*Math.PI,[W,L,R]=[BODY[0]-inset,BODY[1]-inset,Math.max(.0015,BODY[2]-inset)],c=Math.cos(a),s=Math.sin(a),e=5,t=1/Math.pow(Math.pow(Math.abs(c)/W,e)+Math.pow(Math.abs(s)/L,e),1/e)
  return [c*t,s*t,R] as const
 }
 // Whoever wears it looks along the arm to the hand: there is above on the glass, and his right hand lies against `side`.
 const ring=(inset:number,h:number,kind:number,light=1)=>Array.from({length:spokes},(_,k)=>{const [x,y]=round_(inset,k);return put(w.copy(from).addScaledVector(up,h).addScaledVector(side,x).addScaledVector(along,-y),kind===1?-x/BODY[0]:x,kind===1?y/BODY[1]:y,kind,light)})
 const sew=(a:number[],b:number[])=>{for(let k=0;k<spokes;k++){const m=(k+1)%spokes;quad(a[k],b[k],b[m],a[m])}}
 const rings=[ring(.0016,0,.4,.3),ring(0,.0020,.4,.7),ring(0,HIGH-.0022,.4),ring(.0007,HIGH-.0007,.4),ring(.0022,HIGH,.4),ring(.0036,HIGH,.4),ring(.0043,HIGH-.0008,.4,.6)];for(let k=0;k<rings.length-1;k++)sew(rings[k],rings[k+1])
 const glass=ring(.0043,HIGH-.0008,1),mid=put(w.copy(from).addScaledVector(up,HIGH-.0008),0,0,1);for(let k=0;k<spokes;k++)list.push(glass[k],mid,glass[(k+1)%spokes])
 // Two big buttons on the side of the hand, to be hit with a glove on.
 for(const x of [-1,1]){
  const o=w.copy(from).addScaledVector(up,HIGH*.52).addScaledVector(side,x*.0125).addScaledVector(along,-BODY[1]).clone(),m=low?8:14,row=(out:number,k:number,light:number)=>Array.from({length:m},(_,i)=>{const a=i/m*2*Math.PI;return put(v.copy(o).addScaledVector(along,-out).addScaledVector(side,Math.cos(a)*.0052*k).addScaledVector(up,Math.sin(a)*.0036*k),0,0,.7,light)})
  const r=[row(-.0010,1,.5),row(.0022,1,1),row(.0030,.86,1)],top=put(v.copy(o).addScaledVector(along,-.0032),0,0,.7)
  for(let i=0;i<m;i++){const j=(i+1)%m;quad(r[0][i],r[1][i],r[1][j],r[0][j]);quad(r[1][i],r[2][i],r[2][j],r[1][j]);list.push(r[2][i],top,r[2][j])}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(tint,4));g.setIndex(list)
 // Each piece looks outwards: the way round of its triangles is turned where it looks in.
 const c=new T.Vector3(),[A,B,C]=[0,1,2].map(()=>new T.Vector3()),read=(o:T.Vector3,i:number)=>o.set(p[3*i],p[3*i+1],p[3*i+2])
 for(let i=0;i<list.length;i+=3){
  read(A,list[i]);read(B,list[i+1]);read(C,list[i+2]);const kind=tint[4*list[i]];c.copy(A).add(B).add(C).divideScalar(3)
  const away=kind===0?c.clone().sub(at).addScaledVector(along,-c.clone().sub(at).dot(along)*.2):kind===1?up.clone():kind>.5?c.clone().sub(from).addScaledVector(up,-HIGH*.52).addScaledVector(along,.012):c.clone().sub(from).addScaledVector(up,-HIGH*.4)
  if(B.clone().sub(A).cross(C.clone().sub(A)).dot(away)<0){const t=list[i+1];list[i+1]=list[i+2];list[i+2]=t}
 }
 g.setIndex(list);g.computeVertexNormals();return g
}
export function stopwatch(accent:T.Color,low:boolean){
 const time={value:0},m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.5,clearcoat:0,side:T.FrontSide});m.name='Stopwatch'
 dress(m,'stopwatch',{time_:time,accent:{value:accent}},`uniform float time_;uniform vec3 accent;float glass_;
  float bar_(vec2 p,vec2 a,vec2 b,float w){vec2 d=b-a;p-=a;return length(p-d*clamp(dot(p,d)/dot(d,d),0.,1.))-w;}
  // One figure out of seven bars. Bit 0 is the bar on top, then on round with the clock, bit 6 the one in the middle.
  float figure_(vec2 p,int n){
   int on=n==0?63:n==1?6:n==2?91:n==3?79:n==4?102:n==5?109:n==6?125:n==7?7:n==8?127:111;float d=9.;const float w=.105,x=.40,y=.42;p.x-=.10*p.y;
   if((on&1)>0)d=min(d,bar_(p,vec2(-x+w,2.*y),vec2(x-w,2.*y),w));if((on&2)>0)d=min(d,bar_(p,vec2(x,2.*y-w),vec2(x,w),w));if((on&4)>0)d=min(d,bar_(p,vec2(x,-w),vec2(x,-2.*y+w),w));
   if((on&8)>0)d=min(d,bar_(p,vec2(-x+w,-2.*y),vec2(x-w,-2.*y),w));if((on&16)>0)d=min(d,bar_(p,vec2(-x,-w),vec2(-x,-2.*y+w),w));if((on&32)>0)d=min(d,bar_(p,vec2(-x,2.*y-w),vec2(-x,w),w));
   if((on&64)>0)d=min(d,bar_(p,vec2(-x+w,0.),vec2(x-w,0.),w));return d;
  }`,`
  glass_=step(.85,trim.r);float px_=max(length(fwidth(at)),1e-5);
  if(glass_>.5){
   vec2 q=at*vec2(${(BODY[0]/.0112).toFixed(4)},${(BODY[1]/.0112).toFixed(4)});float pq=max(length(fwidth(q))*.8,1e-4);int s_=int(floor(max(0.,time_)+.001)),mi=s_/60,se=s_-mi*60;
   // A pale grey display in a black frame, minutes and seconds, and a bar under them that goes round once a minute.
   vec2 e_=abs(q)-vec2(1.72,1.34);float frame=smoothstep(-pq,pq,max(e_.x,e_.y));
   vec2 t_=q-vec2(0.,.16);float d=min(figure_(t_-vec2(.02,0.),se/10),figure_(t_-vec2(1.13,0.),se-se/10*10));d=min(d,figure_(t_+vec2(1.27,0.),mi-mi/10*10));
   d=min(d,min(length(t_+vec2(.625,-.32)),length(t_+vec2(.675,.32)))-.105);if(mi>9)d=min(d,min(bar_(t_+vec2(2.02,0.),vec2(.075,.74),vec2(.01,.10),.105),bar_(t_+vec2(2.02,0.),vec2(-.01,-.10),vec2(-.075,-.74),.105)));
   float run_=fract(time_/60.),x_=(q.x+1.5)/3.;d=min(d,max(abs(q.y+1.06)-.075,max(-x_,x_-run_)*3.));
   vec3 lcd=mix(vec3(.40,.44,.37),vec3(.028,.032,.030),smoothstep(pq,-pq,d)*.94);lcd*=1.-.35*smoothstep(pq*1.5,-pq,d-.05)*(1.-smoothstep(pq,-pq,d));
   diffuseColor.rgb=mix(lcd,vec3(.010),frame);
  }else if(trim.r>.55)diffuseColor.rgb=accent;
  else if(trim.r>.2)diffuseColor.rgb=vec3(.017,.018,.020);
  else{float web=.5+.5*cos(at.x*6.28318/.0021),near_=exp(-px_*700.);diffuseColor.rgb=mix(vec3(.018,.019,.021),accent*.8,smoothstep(.0016+px_,.0012,abs(abs(at.y)-.0072)))*(1.-.35*(1.-web)*near_);}
 `,'roughnessFactor=glass_>.5?.16:trim.r>.55?.55:trim.r>.2?.42:.88;','')
 return {
  // On the arm of whoever wears it, or on the one he sees from above.
  on(round:Round,name:string){const mesh=new T.Mesh(shape(round,low),m);mesh.name=name;mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;mesh.receiveShadow=true;return mesh},
  set(seconds:number){time.value=Math.max(0,seconds)}
 }
}
// How far cloth stands from an axis all the way round, measured on its points: the farthest of each direction, evened out.
export function around(points:Iterable<T.Vector3>,at:T.Vector3,along:T.Vector3,up:T.Vector3,half=BAND):Round['far']{
 const bins=32,far=new Float32Array(bins),side=new T.Vector3().crossVectors(along,up),v=new T.Vector3()
 for(const p of points){v.copy(p).sub(at);const x=v.dot(along);if(Math.abs(x)>half+.002)continue;v.addScaledVector(along,-x);const r=v.length();if(r>.08)continue;const k=(Math.round(Math.atan2(v.dot(side),v.dot(up))/2/Math.PI*bins)+bins)%bins;far[k]=Math.max(far[k],r)}
 const mean=[...far].filter(Boolean).reduce((s,r,_,l)=>s+r/l.length,0)||.04;for(let k=0;k<bins;k++)if(!far[k])far[k]=mean
 const soft=far.map((r,k)=>Math.max(r,.25*far[(k+1)%bins]+.5*r+.25*far[(k+bins-1)%bins]))
 return a=>{const t=(a/2/Math.PI%1+1)%1*bins,i=Math.floor(t)%bins,f=t-Math.floor(t);return soft[i]*(1-f)+soft[(i+1)%bins]*f}
}
