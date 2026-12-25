// The ground in front of and behind a cross-country fence is kept: mown short
// in stripes that run towards it, brushed clear of leaves, spread with pale
// woodchip or sand where hundreds of horses take off and land. From far away it
// is a light road that leads the eye to the fence.
import * as T from 'three'
import {clip} from '../mesh'
import type {Course,Gate} from '../../content/courses'
import {inWater} from '../../content/country'
import {half,laneAt,lanes} from './lanes'

const ahead=30,behind=19,cell=4
const smooth=(a:number,b:number,x:number)=>{const t=clip((x-a)/(b-a));return t*t*(3-2*t)}
// What lies on the take-off: nothing, woodchip, or sand. Every other fence has one of them.
const spread=(g:Gate)=>g.num%2?1+g.num%4/2|0:0
const jumps=(c:Course)=>c.g.filter(g=>g.k>0&&g.num>0)
// How well kept a point is, from 0 to 1, a step inside the edge that the shader draws. z runs from the fence towards the rider.
export function kept(c:Course,x:number,v:number){
 let best=laneAt(c,x,v)
 for(const g of jumps(c)){
  const dx=x-g.p[0],dv=v-g.p[1];if(dx*dx+dv*dv>ahead*ahead*1.3)continue
  const z=-(dx*g.d[0]+dv*g.d[1]),a=Math.abs(dx*g.d[1]-dv*g.d[0]);best=Math.max(best,smooth(-.1,-1.5,a-width(z))*smooth(ahead,ahead-3,z)*smooth(-behind,-behind+3,z))
 }
 return best
}
const width=(z:number)=>6.3-2.4*smooth(9,ahead,z)-1.8*smooth(-7,-behind,z)
// A longer way that goes round is mown from end to end: pieces of a lane, one behind the other, that lie over each other.
const piece=6,reach_=5.4
const pieces=(c:Course)=>lanes(c).flatMap(l=>l.p.flatMap((p,i)=>i%piece===3?[{p,d:l.d[i]}]:[]))
// Two small maps: which fence a square of four metres belongs to, and where that fence stands.
export function aprons(c:Course,box:T.Vector4){
 const list=jumps(c),way=pieces(c),rows=list.length+way.length+1;if(rows>255)throw Error('more mown places than the map has numbers');const nx=Math.ceil(box.z/cell),nz=Math.ceil(box.w/cell),near=new Uint8Array(2*nx*nz),fits=new Float32Array(2*nx*nz).fill(9),at=new Float32Array(4*2*rows)
 list.forEach((g,k)=>{
  at.set([g.p[0],-g.p[1],g.d[0],-g.d[1],g.w,c.steps?.some(q=>Math.hypot(q.p[0]-g.p[0],q.p[1]-g.p[1])<g.l+3)?4:c.fords?.includes(g.num)||inWater(c,g.p[0]+3*g.d[0],g.p[1]+3*g.d[1])?3:spread(g),g.l,g.num],8*(k+1))
  const R=Math.ceil((ahead+cell)/cell),ci=Math.floor((g.p[0]-box.x)/cell),cj=Math.floor((-g.p[1]-box.y)/cell)
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const a=ci+i,b=cj+j;if(a<0||b<0||a>=nx||b>=nz)continue;const X=box.x+(a+.5)*cell-g.p[0],Z=box.y+(b+.5)*cell+g.p[1],z=-(X*g.d[0]-Z*g.d[1]),s=Math.abs(X*g.d[1]+Z*g.d[0]);// Where fences of one question lie close together, a square remembers the two that it lies best in front of.
   const n=2*(b*nx+a),far=Math.max(s/6.3,z>0?z/ahead:-z/behind*1.6);if(z<ahead+cell&&z>-behind-cell&&s<6.3+cell+1&&far<fits[n+1]){const o=far<fits[n]?0:1;if(!o){near[n+1]=near[n];fits[n+1]=fits[n]}near[n+o]=k+1;fits[n+o]=far}}
 })
 way.forEach((w,n_)=>{const k=list.length+n_;at.set([w.p[0],-w.p[1],w.d[0],-w.d[1],2*half,5,0,0],8*(k+1));const R=3,ci=Math.floor((w.p[0]-box.x)/cell),cj=Math.floor((-w.p[1]-box.y)/cell)
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const a=ci+i,b=cj+j;if(a<0||b<0||a>=nx||b>=nz)continue;const X=box.x+(a+.5)*cell-w.p[0],Z=box.y+(b+.5)*cell+w.p[1],z=Math.abs(X*w.d[0]-Z*w.d[1]),s=Math.abs(X*w.d[1]+Z*w.d[0]),n=2*(b*nx+a);if(z>reach_+3||s>half+4)continue
   // A fence that stands in the lane keeps its own ground.
   const far=.45+.25*Math.max(s/half,z/reach_);if(far<fits[n+1]){const o=far<fits[n]?0:1;if(!o){near[n+1]=near[n];fits[n+1]=fits[n]}near[n+o]=k+1;fits[n+o]=far}}})
 const m=new T.DataTexture(near,nx,nz,T.RGFormat);m.minFilter=m.magFilter=T.NearestFilter;m.unpackAlignment=1;m.needsUpdate=true
 const p=new T.DataTexture(at,2*rows,1,T.RGBAFormat,T.FloatType);p.minFilter=p.magFilter=T.NearestFilter;p.needsUpdate=true
 return {uniforms:{apronMap:{value:m},apronList:{value:p}},shader:`
  uniform sampler2D apronMap,apronList;
  // 1 where the best kept ground is a longer way, cut this morning.
  float fresh_=0.;
  // The edge frays, because long grass leans in over it and the strimmer missed tufts.
  // x: how kept, y: light or dark stripe, z: woodchip or sand, w: worn to the soil.
  vec4 apronOf(int k,vec2 q,float n1,float mid){
   vec4 a=texelFetch(apronList,ivec2(2*k,0),0),b=texelFetch(apronList,ivec2(2*k+1,0),0);vec2 e=q-a.xy;float z=-dot(e,a.zw),x=dot(e,vec2(-a.w,a.z)),s=abs(x),rag=.35*(n1-.5)+.25*(mid-.5),fray=1.15*(noise(q*.62+9.)-.5)+.75*(noise(q*2.3+4.)-.5)+.45*(n1-.5)+.40*(mid-.5);
   if(b.y>4.5){float w=smoothstep(.42,-.42,s-0.-${half.toFixed(2)}+fray*.75)*smoothstep(${reach_.toFixed(1)},${(reach_-1.2).toFixed(1)},abs(z)),l=x/1.55+.5;return vec4(w,smoothstep(.02,.10,abs(fract(l*.5)-.5))*sign(fract(l*.5)-.5),0.,.30*smoothstep(1.3,.2,s+.9*(mid-.5))*smoothstep(.35,.7,noise(q*.23+17.)));}
   float wide=6.3-2.4*smoothstep(9.,${ahead.toFixed(1)},z)-1.8*smoothstep(-7.,-${behind.toFixed(1)},z),in_=smoothstep(.42,-.42,s-wide+fray)*smoothstep(${ahead.toFixed(1)},${(ahead-2).toFixed(1)},z+2.*rag)*smoothstep(-${behind.toFixed(1)},-${(behind-2).toFixed(1)},z+2.*rag);
   // Seven lanes of a mower, up and down. The last lane at each side is the edge the strimmer left.
   float lane=x/1.42+.5+.05*sin(z*.7),stripe=smoothstep(.02,.10,abs(fract(lane*.5)-.5))*sign(fract(lane*.5)-.5);
   float front=z-1.7,back=z+b.z+2.1,half_=b.x*.5-.05,spot=max(smoothstep(1.,.45,length(vec2(s/half_*.93,front/2.0))+rag*.9),smoothstep(1.,.4,length(vec2(s/half_,back/2.3))+rag*.9));
   // Up a bank and off it every horse goes in one line. The turf is gone there, hoof by hoof, and holds on beside it.
   if(b.y>3.5){float g=s+.55*(noise(q*.9+3.)-.5)+.50*(n1-.5)+.45*(noise(q*3.7)-.5);spot=max(smoothstep(1.45,.55,g)*smoothstep(15.,3.,abs(z))*(.72+.5*mid),spot*.8);}
   // The heap was round when it came off the barrow. Hooves have carried it out and grass grows back through its rim.
   vec2 f=vec2(s/(half_+.35),(z-2.1)/2.9),h=vec2(s/(half_+.25),(z+b.z+2.7)/3.3);f*=f;h*=h;float ruff=.55*(n1-.5)+.42*(noise(q*2.1+3.)-.5)+.30*(noise(q*6.7)-.5),pad=max(smoothstep(1.02,.62,dot(f*f,vec2(1.))+ruff),smoothstep(1.02,.58,dot(h*h,vec2(1.))+ruff));
   return vec4(in_,stripe,b.y>.5&&b.y<2.5?pad*(b.y>1.5?-1.:1.):0.,spot*(b.y<.5||b.y>3.5?.85:.0));
  }
  vec4 apron(vec2 q,float n1,float mid){
   ivec2 i=ivec2(floor((q-vec2(${box.x.toFixed(1)},${box.y.toFixed(1)}))/${cell.toFixed(1)}));if(i.x<0||i.y<0||i.x>=${nx}||i.y>=${nz})return vec4(0.);
   vec2 k=texelFetch(apronMap,i,0).rg*255.+.5;if(k.x<1.)return vec4(0.);
   vec4 a=apronOf(int(k.x),q,n1,mid);fresh_=step(${(list.length+1).toFixed(1)},k.x);if(k.y<1.)return a;vec4 b=apronOf(int(k.y),q,n1,mid),m=a.x>=b.x?a:b;if(b.x>a.x)fresh_=step(${(list.length+1).toFixed(1)},k.y);
   // Both spread their chips. Where they overlap the ground is as well kept as the better of them.
   m.z=abs(a.z)>abs(b.z)?a.z:b.z;m.w=max(a.w,b.w);return m;
  }
`}
}
