// A load of hay as it leaves the field in Montana and in Kentucky: small square bales, each as heavy as one man can throw,
// laid crosswise course by course so that they hold each other, the last ones on top by whoever was in a hurry. A loose
// load as wide as a house looked like a loaf of bread from the saddle.
import {Kit,L,type C,type P} from '../wild-houses'

const {sin,cos,hypot,abs}=Math
export function squares(k:Kit,half:number,deep:number,y0:number,courses:number,t:C,seed:number){
 let n=seed*17.3;const q=()=>{n+=1.37;const s=sin(n*12.9898)*43758.5453;return s-Math.floor(s)}
 // One bale: long along x before it is turned. Its corners are soft, its cut side shows the ends of the stalks, and two
 // strings bite into it.
 const bale=(x:number,y:number,z:number,turn:number,long:number,high:number,wide:number,tip=0)=>{
  const c=cos(turn),s=sin(turn),e=.035,g=.80+.36*q(),old=q()<.22,ink:C=old?[t[0]*.80*g,t[1]*.80*g,t[2]*.95*g]:[t[0]*g,t[1]*(g+.03*q()),t[2]*g],at=(a:number,b:number,d:number):P=>{const Y=b+a*tip;return [x+a*c+d*s,y+Y,z-a*s+d*c]}
  const l=long/2,h=high/2,w=wide/2,sag=(a:number)=>-.012*(1-(a/l)**2),face=(p:[P,P,P,P],m:number)=>k.face(...p,L.hay,ink,m)
  for(const f of [-1,1]){const o=(p:[P,P,P,P])=>f>0?p:[p[1],p[0],p[3],p[2]] as [P,P,P,P]
   face(o([at(-l+e,-h+e,f*w),at(l-e,-h+e,f*w),at(l-e,h-e,f*w),at(-l+e,h-e,f*w)]),.96)
   face(o([at(-l+e,h-e,f*w),at(l-e,h-e,f*w),at(l-e,h+sag(0),f*(w-e)),at(-l+e,h+sag(0),f*(w-e))]),1.1)
   face(o([at(f*l,-h+e,w-e),at(f*l,-h+e,-w+e),at(f*l,h-e,-w+e),at(f*l,h-e,w-e)]),1.05)
   for(const d of [-1,1])k.face(...(f*d>0?[at(f*(l-e),-h+e,d*w),at(f*l,-h+e,d*(w-e)),at(f*l,h-e,d*(w-e)),at(f*(l-e),h-e,d*w)]:[at(f*l,-h+e,d*(w-e)),at(f*(l-e),-h+e,d*w),at(f*(l-e),h-e,d*w),at(f*l,h-e,d*(w-e))]) as [P,P,P,P],L.hay,ink,.9)}
  face([at(-l+e,h,w-e),at(l-e,h,w-e),at(l-e,h,-w+e),at(-l+e,h,-w+e)],1.16);face([at(-l+e,-h+.01,-w+e),at(l-e,-h+.01,-w+e),at(l-e,-h+.01,w-e),at(-l+e,-h+.01,w-e)],.4)
  if(k.far)return
  for(const a of [-l*.42,l*.42]){for(const f of [-1,1])k.beam(at(a,-h,f*(w+.002)),at(a,h,f*(w+.002)),.009,L.plain,[.42,.17,.05]);k.beam(at(a,h+.002,-w),at(a,h+.002,w),.009,L.plain,[.42,.17,.05])}
  // Stalks that stand out of it, most of them at the edges.
  for(let i=0;i<16;i++){const a=(q()*2-1)*l,f=q()<.5?-1:1,up=q()<.45,p=up?at(a,h,(q()*2-1)*w):at(a,(q()*2-1)*h,f*w),m=.05+.12*q(),b=q()*6.28,u:P=[p[0]+m*.8*cos(b),p[1]+(up?m*.6:-m*(q()-.2)),p[2]+m*.8*sin(b)+(up?0:f*m*.5*c)],v=.8+.5*q();k.tri([p[0]-.003,p[1],p[2]],[p[0]+.003,p[1]+.002,p[2]+.003],u,L.plain,[t[0]*v*1.1,t[1]*v*1.1,t[2]*v]);k.tri([p[0]+.003,p[1]+.002,p[2]+.003],[p[0]-.003,p[1],p[2]],u,L.plain,[t[0]*v*1.1,t[1]*v*1.1,t[2]*v])}
 }
 const L_=.94,W_=.46,H_=.38,last:[number,number][]=[];for(let j=0;j<courses;j++){const y=y0+H_*(j+.5),in_=j<2?0:.10*(j-1),across=j%2===0
  if(across){const m=Math.floor(2*(half-in_)/W_);for(let i=0;i<m;i++)for(const f of [-1,1]){if(j===courses-1){if(i<1||q()<.42)continue;last.push([-(m-1)/2*W_+i*W_,f*(deep-in_-L_/2*.72)])}bale(-(m-1)/2*W_+i*W_+.02*(q()-.5),y+.01*(q()-.5),f*(deep-in_-L_/2*.72)+.05*(q()-.5),Math.PI/2+.05*(q()-.5),L_*.98,H_*.99,W_*.97)}}
  else{const m=Math.floor(2*(half-in_)/L_),d=Math.floor(2*(deep-in_)/W_);for(let i=0;i<m;i++)for(let r=0;r<d;r++){if(j===courses-1){if(q()<.35)continue;last.push([-(m-1)/2*L_+i*L_,-(d-1)/2*W_+r*W_])}bale(-(m-1)/2*L_+i*L_+.03*(q()-.5),y+.01*(q()-.5),-(d-1)/2*W_+r*W_+.03*(q()-.5),.05*(q()-.5),L_*.98,H_*.99,W_*.97)}}}
 // One was thrown up last and lies as it fell, on a bale of the top course that is there.
 last.sort((a,b)=>hypot(a[0]+half*.35,a[1]-.12)-hypot(b[0]+half*.35,b[1]-.12));const [x,z]=last[0]??[-half*.35,.12]
 bale(x,y0+H_*(last.length?courses:courses-1)+H_/2+.03,z*.8,.5,L_,H_,W_,.10)
 // How high the load is where a rope goes over it, front and back.
 return (x:number)=>[1,-1].map(f=>y0+H_*(last.some(b=>abs(b[0]-x)<W_*.6&&b[1]*f>-.1)?courses:courses-1)) as [number,number]
}
