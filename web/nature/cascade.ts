// A waterfall at the crossing itself. The ride comes down to the water in a bend that turns away from the valley, so a
// wall across the river can never stand before his eyes. This one stands on the far bank beside the place where he
// lands: a rock as high as a house of six floors, whose stream falls into a bay of the river. Its line is laid out in
// metres from the crossing: how far to the side, and how far beyond the middle of the water. One table serves the lie
// of the land (wild-relief.ts), the rock and the water (wild-falls.ts) and what has to stay clear of both.
import type {Course,P} from '../../content/courses'
import {riverOf} from '../../content/country'

export type Cascade={
 pool:{x:number,v:number,r:number},
 half:number,rise:number,ends:readonly [number,number],low:number   // half the width of the lip, its height, the reach of the rock to his left and right of it
 at:(a:number,d:number)=>P                                          // a metres along the rock, d metres out from its line towards him
 up:(x:number,v:number)=>number                                     // metres of rock that stand on a place
 bay:(x:number,v:number)=>number                                    // metres from the edge of the pool below, negative in it
}
// side: which way along the river it stands from the crossing. line: the rock from left to right as he sees it, the lip in the middle point.
const falls:Partial<Record<string,{side:1|-1,half:number,rise:number,crest:number,lip:number,line:readonly (readonly [number,number])[],bay:readonly [number,number,number]}>>={
 jungle:{side:1,half:9.5,rise:21,crest:.34,lip:5,line:[[86,60],[70,49],[57,42],[46,35.5],[35,30.5],[25,31.2],[19,34.8],[18.7,43],[19.6,54],[21.5,66],[26,79],[34,92]],bay:[23.5,21.5,10.5]},
 alps:{side:-1,half:8.5,rise:18,crest:.40,lip:5,line:[[88,72],[73,60],[59,49],[46,38],[35,31],[25,31],[17.6,34.5],[17.2,43],[18.2,54],[20.5,66],[25,79],[34,92]],bay:[23.5,21.5,10.5]}
}
const smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const made=new Map<string,Cascade>()
export function cascadeOf(c:Course):Cascade|undefined{
 const o=falls[c.land??''];if(!o)return
 const old=made.get(c.land!);if(old)return old
 const {f,r}=riverOf(c)!,world=([S,t]:readonly [number,number]):P=>f.at(-f.half+o.side*S,t)
 // A curve through the points, then a place for every half metre of it.
 const L=o.line,raw:[number,number][]=[];let zero=0
 for(let i=0;i<L.length-1;i++){if(i===o.lip)zero=raw.length;const [a,b,c_,d]=[L[Math.max(0,i-1)],L[i],L[i+1],L[Math.min(L.length-1,i+2)]];for(let k=0;k<40;k++){const u=k/40,e=(n:0|1)=>.5*(2*b[n]+(c_[n]-a[n])*u+(2*a[n]-5*b[n]+4*c_[n]-d[n])*u*u+(3*b[n]-a[n]-3*c_[n]+d[n])*u*u*u);raw.push([e(0),e(1)])}}
 const S=[0];for(let i=1;i<raw.length;i++)S.push(S[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]))
 const from=-S[zero],to=S[S.length-1]-S[zero],n=Math.floor((to-from)*2),X:number[]=[],V:number[]=[],NX:number[]=[],NV:number[]=[];let j=0
 for(let i=0;i<=n;i++){const s=i/2;while(j<raw.length-2&&S[j+1]<s)j++;const u=(s-S[j])/((S[j+1]-S[j])||1),[x,v]=world([raw[j][0]+(raw[j+1][0]-raw[j][0])*u,raw[j][1]+(raw[j+1][1]-raw[j][1])*u]);X.push(x);V.push(v)}
 // He looks at it from this side of the river.
 const [ex,ev]=world([10,-40]);
 for(let i=0;i<=n;i++){const a=Math.max(0,i-6),b=Math.min(n,i+6),dx=X[b]-X[a],dv=V[b]-V[a],l=Math.hypot(dx,dv)||1;NX.push(dv/l);NV.push(-dx/l)}
 {const i=Math.round(-from*2);if((ex-X[i])*NX[i]+(ev-V[i])*NV[i]<0)for(let k=0;k<=n;k++){NX[k]*=-1;NV[k]*=-1}}
 // On the side of the ride the rock keeps its ledges short, and what grows at its foot stays close to it.
 const thin=(a:number)=>1-.52*smooth(o.half+1,o.half+7,a)
 const at=(a:number,d:number):P=>{const s=Math.min(n,Math.max(0,(a-from)*2)),i=Math.min(n-1,Math.floor(s)),u=s-i,over=(a-Math.min(to,Math.max(from,a))),k=d>0?d*thin(a):d,nx=NX[i]+(NX[i+1]-NX[i])*u,nv=NV[i]+(NV[i+1]-NV[i])*u,tx=X[i+1]-X[i],tv=V[i+1]-V[i],l=Math.hypot(tx,tv)||1
  return [X[i]+tx*u+nx*k+over*tx/l,V[i]+tv*u+nv*k+over*tv/l]}
 const mid=world([45,55])
 const up=(x:number,v:number)=>{
  if((x-mid[0])**2+(v-mid[1])**2>105*105)return 0
  let best=1e9,k=0;for(let i=0;i<=n;i+=2){const d=(X[i]-x)**2+(V[i]-v)**2;if(d<best){best=d;k=i}}
  const d=(x-X[k])*NX[k]+(v-V[k])*NV[k];if(d>-1.6)return 0
  const a=from+k/2,e=Math.abs(a),reach=a>0?to:-from,wave=.5+.5*Math.sin(a*.13+1.3)*Math.sin(a*.061+.4)
  return o.rise*smooth(-1.6,-7,d)*smooth(78,36,Math.sqrt(best))*smooth(reach-3,reach*.42,e)*(1+o.crest*(a>0?.45:1)*smooth(o.half+2,o.half+20,e)*(.35+wave))
 }
 const [bs,bt,br]=o.bay,[px,pv]=world([bs,bt])
 const out:Cascade={pool:{x:px,v:pv,r:br},half:o.half,rise:o.rise,ends:[from,to],low:r.level(-f.half+o.side*bs),at,up,bay:(x,v)=>Math.hypot(x-px,v-pv)-br};made.set(c.land!,out);return out
}
// What the houses and the trees have to know. The rock itself, and the lines from the ride to the falling water.
export function cascadeKeep(c:Course):{rock:{x:number,v:number,r:number}[],view:{x:number,v:number,r:number}[]}{
 const o=cascadeOf(c);if(!o)return {rock:[],view:[]}
 const rock:{x:number,v:number,r:number}[]=[],view:{x:number,v:number,r:number}[]=[];for(let a=o.ends[0];a<=o.ends[1];a+=9)for(const d of [6,-6,-20,-36]){const [x,v]=o.at(a,d);rock.push({x,v,r:9})}
 const {f}=riverOf(c)!,[X,V]=o.at(0,5),R=c.route;let k=0,best=1e9;R.forEach((p,i)=>{const [s,t]=f.local(...p as [number,number]),e=Math.hypot(s+f.half,t);if(e<best){best=e;k=i}})
 for(let i=k,m=0;i>0&&m<82;i--){m+=Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]);if(i%14)continue;const dx=X-R[i][0],dv=V-R[i][1],l=Math.hypot(dx,dv);for(let d=10;d<l-3;d+=6)view.push({x:R[i][0]+dx/l*d,v:R[i][1]+dv/l*d,r:4+d/l*5})}
 view.push({...o.pool,r:o.pool.r+1});return {rock,view}
}
