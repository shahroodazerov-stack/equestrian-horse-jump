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
// What lies on the take-off: nothing, woodchip (1) or grit and sand (2). Every other fence has it. Each place takes what
// it has: grit in the park of Burghley, chips where there are sawmills, sand by the sea, and the bare red earth of Rio.
export const strewn:Record<string,{kind:1|2,tint:readonly [number,number,number]}>={autumn:{kind:2,tint:[.40,.335,.235]},alps:{kind:1,tint:[.50,.325,.165]},jungle:{kind:2,tint:[.265,.112,.056]},shore:{kind:2,tint:[.52,.435,.300]},blossom:{kind:1,tint:[.235,.145,.085]},lavender:{kind:2,tint:[.50,.385,.225]},heather:{kind:1,tint:[.200,.135,.085]},bluegrass:{kind:1,tint:[.385,.265,.150]}}
const spread=(c:Course,g:Gate)=>g.num%2?strewn[c.land??'']?.kind??1:0
const jumps=(c:Course)=>c.g.filter(g=>g.k>0&&g.num>0)
// Every herb asks how well kept its place is, so the fences are looked up once for each list of gates.
const asked=new WeakMap<readonly Gate[],readonly Gate[]>()
const jumpsOf=(c:Course)=>{let l=asked.get(c.g);if(!l)asked.set(c.g,l=jumps(c));return l}
// How well kept a point is, from 0 to 1, a step inside the edge that the shader draws. z runs from the fence towards the rider.
export function kept(c:Course,x:number,v:number){
 let best=laneAt(c,x,v)
 for(const g of jumpsOf(c)){
  const dx=x-g.p[0],dv=v-g.p[1];if(dx*dx+dv*dv>ahead*ahead*1.3)continue
  const z=-(dx*g.d[0]+dv*g.d[1]),a=Math.abs(dx*g.d[1]-dv*g.d[0]);best=Math.max(best,smooth(-.1,-1.5,a-width(z))*smooth(ahead,ahead-3,z)*smooth(-behind,-behind+3,z))
 }
 return best
}
const width=(z:number)=>6.3-2.4*smooth(9,ahead,z)-1.8*smooth(-7,-behind,z)
// A longer way that goes round is mown from end to end: pieces of a lane, one behind the other, that lie over each other.
const piece=6,reach_=5.4
const pieces=(c:Course)=>lanes(c).flatMap(l=>l.p.flatMap((p,i)=>i%piece===3?[{p,d:l.d[i]}]:[]))
// Two small maps: which fences a square of four metres belongs to, and where each fence stands. At a question of three
// fences with a longer way beside it four of them meet. Whoever is left out ends along the edge of the square.
export function aprons(c:Course,box:T.Vector4){
 const list=jumps(c),way=pieces(c),rows=list.length+way.length+1;if(rows>255)throw Error('more mown places than the map has numbers');const nx=Math.ceil(box.z/cell),nz=Math.ceil(box.w/cell),near=new Uint8Array(4*nx*nz),fits=new Float32Array(4*nx*nz).fill(9),at=new Float32Array(4*2*rows)
 const enter=(n:number,k:number,far:number)=>{for(let o=0;o<4;o++)if(far<fits[n+o]){for(let i=3;i>o;i--){near[n+i]=near[n+i-1];fits[n+i]=fits[n+i-1]}near[n+o]=k;fits[n+o]=far;return}}
 list.forEach((g,k)=>{
  at.set([g.p[0],-g.p[1],g.d[0],-g.d[1],g.w,c.steps?.some(q=>Math.hypot(q.p[0]-g.p[0],q.p[1]-g.p[1])<g.l+3)?4:c.fords?.includes(g.num)||inWater(c,g.p[0]+3*g.d[0],g.p[1]+3*g.d[1])?3:spread(c,g),g.l,g.num],8*(k+1))
  const R=Math.ceil((ahead+cell)/cell),ci=Math.floor((g.p[0]-box.x)/cell),cj=Math.floor((-g.p[1]-box.y)/cell)
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const a=ci+i,b=cj+j;if(a<0||b<0||a>=nx||b>=nz)continue;const X=box.x+(a+.5)*cell-g.p[0],Z=box.y+(b+.5)*cell+g.p[1],z=-(X*g.d[0]-Z*g.d[1]),s=Math.abs(X*g.d[1]+Z*g.d[0]);
   const n=4*(b*nx+a),far=Math.max(s/6.3,z>0?z/ahead:-z/behind*1.6);if(z<ahead+cell&&z>-behind-cell&&s<6.3+cell+1)enter(n,k+1,far)}
 })
 way.forEach((w,n_)=>{const k=list.length+n_;at.set([w.p[0],-w.p[1],w.d[0],-w.d[1],2*half,5,0,0],8*(k+1));const R=3,ci=Math.floor((w.p[0]-box.x)/cell),cj=Math.floor((-w.p[1]-box.y)/cell)
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const a=ci+i,b=cj+j;if(a<0||b<0||a>=nx||b>=nz)continue;const X=box.x+(a+.5)*cell-w.p[0],Z=box.y+(b+.5)*cell+w.p[1],z=Math.abs(X*w.d[0]-Z*w.d[1]),s=Math.abs(X*w.d[1]+Z*w.d[0]),n=4*(b*nx+a);if(z>reach_+3||s>half+4)continue
   // A fence that stands in the lane keeps its own ground.
   const far=.45+.25*Math.max(s/half,z/reach_);enter(n,k+1,far)}})
 const m=new T.DataTexture(near,nx,nz,T.RGBAFormat);m.minFilter=m.magFilter=T.NearestFilter;m.unpackAlignment=1;m.needsUpdate=true
 const p=new T.DataTexture(at,2*rows,1,T.RGBAFormat,T.FloatType);p.minFilter=p.magFilter=T.NearestFilter;p.needsUpdate=true
 return {uniforms:{apronMap:{value:m},apronList:{value:p}},shader:`
  uniform sampler2D apronMap,apronList;
  // 1 where the best kept ground is a longer way, cut this morning.
  float fresh_=0.;
  float dot2_(vec2 v){return dot(v,v);}
  // The edge frays, because long grass leans in over it and the strimmer missed tufts.
  // x: how kept, y: light or dark stripe, z: woodchip or sand, w: worn to the soil.
  vec4 apronOf(int k,vec2 q,float n1,float mid){
   vec4 a=texelFetch(apronList,ivec2(2*k,0),0),b=texelFetch(apronList,ivec2(2*k+1,0),0);vec2 e=q-a.xy;float z=-dot(e,a.zw),x=dot(e,vec2(-a.w,a.z)),s=abs(x),rag=.35*(n1-.5)+.25*(mid-.5),fray=1.15*(noise(q*.62+9.)-.5)+.75*(noise(q*2.3+4.)-.5)+.45*(n1-.5)+.40*(mid-.5);
   if(b.y>4.5){float w=smoothstep(.42,-.42,s-0.-${half.toFixed(2)}+fray*.75)*smoothstep(${reach_.toFixed(1)},${(reach_-1.2).toFixed(1)},abs(z)),l=x/1.55+.5;return vec4(w,smoothstep(.02,.10,abs(fract(l*.5)-.5))*sign(fract(l*.5)-.5),0.,.30*smoothstep(1.3,.2,s+.9*(mid-.5))*smoothstep(.35,.7,noise(q*.23+17.)));}
   float wide=6.3-2.4*smoothstep(9.,${ahead.toFixed(1)},z)-1.8*smoothstep(-7.,-${behind.toFixed(1)},z),in_=smoothstep(.42,-.42,s-wide+fray)*smoothstep(${ahead.toFixed(1)},${(ahead-2).toFixed(1)},z+2.*rag)*smoothstep(-${behind.toFixed(1)},-${(behind-2).toFixed(1)},z+2.*rag);
   // Seven lanes of a mower, up and down. The last lane at each side is the edge the strimmer left.
   float lane=x/1.42+.5+.05*sin(z*.7),stripe=smoothstep(.02,.10,abs(fract(lane*.5)-.5))*sign(fract(lane*.5)-.5);
   // No two places are worn alike: a load or two tipped off the barrow, wide or narrow, more to one side, trodden out by hooves.
   float half_=b.x*.5-.05,id=fract(sin(dot(a.xy,vec2(12.9898,78.233)))*4375.85),i2=fract(id*57.31),i3=fract(id*911.7),rim=.55*(n1-.5)+.46*(noise(q*2.1+3.)-.5)+.34*(noise(q*6.7)-.5)+.40*(noise(q*.8+id*9.)-.5);vec2 P=vec2(x,z),r0=vec2(max(1.05,half_*(.62+.34*i3)),1.45+1.0*i2);
   float d0=dot2_((P-vec2((id-.5)*half_*.55,1.5+.5*i2))/r0),d1=dot2_((P-vec2((i2-.5)*half_*.9,2.9+1.5*id))/vec2(.95+.8*i3,1.5+1.2*id)),d2=dot2_((P-vec2((i3-.5)*half_*.6,-b.z-2.0-.5*id))/vec2(max(1.05,half_*(.58+.36*i2)),1.5+1.0*i3)),d3=dot2_((P-vec2((id-.5)*half_*.8,-b.z-4.0-.8*i3))/vec2(1.0+.6*i2,1.6+1.1*i3)),near_=min(min(d0,d1),min(d2,d3));
   // Where one came too late to stop himself, or sat down before it: two grooves, side by side, down to the dark soil.
   float x0=(i3-.5)*half_*.9+(z-2.)*(.30*(i2-.5)+.05*(z-2.)*(id-.5)),gx=x-x0+.10*(noise(q*2.7+7.)-.5),left_=step(gx,0.),z1=mix(1.15,.80,left_),z2=mix(1.9+1.5*i2,2.3+1.3*id,left_),deep_=smoothstep(z1,z1+.45,z)*smoothstep(z2,z2-.9,z),skid=step(.62,fract(id*37.7))*smoothstep(.105*deep_+.01,.030*deep_,abs(abs(gx)-mix(.20,.15,left_))+.13*(noise(q*7.)-.5)+.06*(n1-.5))*deep_;
   float spot=smoothstep(1.25,.35,near_+rag*1.1+rim*.5);
   // Up a bank and off it every horse goes in one line. The turf is gone there, hoof by hoof, and holds on beside it.
   if(b.y>3.5){float g=s+.55*(noise(q*.9+3.)-.5)+.50*(n1-.5)+.45*(noise(q*3.7)-.5);spot=max(smoothstep(1.45,.55,g)*smoothstep(15.,3.,abs(z))*(.72+.5*mid),spot*.8);}
   float pad=smoothstep(1.42,.50,near_+rim)*(1.-.85*skid);
   return vec4(in_,stripe,b.y>.5&&b.y<2.5?pad*(b.y>1.5?-1.:1.):0.,max(skid*1.6,spot*(b.y<.5||b.y>3.5?.85:.0)));
  }
  vec4 apron(vec2 q,float n1,float mid){
   ivec2 i=ivec2(floor((q-vec2(${box.x.toFixed(1)},${box.y.toFixed(1)}))/${cell.toFixed(1)}));if(i.x<0||i.y<0||i.x>=${nx}||i.y>=${nz})return vec4(0.);
   vec4 k=texelFetch(apronMap,i,0)*255.+.5;if(k.x<1.)return vec4(0.);
   float k_[4]=float[4](k.x,k.y,k.z,k.w);vec4 m=apronOf(int(k.x),q,n1,mid);fresh_=step(${(list.length+1).toFixed(1)},k.x);
   for(int j=1;j<4&&k_[j]>=1.;j++){vec4 b=apronOf(int(k_[j]),q,n1,mid);
    // The mower that came last ends in a torn line, not where the other one's stripes begin.
    float over=smoothstep(.15,.85,m.x+.5*(n1-.5));fresh_=mix(step(${(list.length+1).toFixed(1)},k_[j]),fresh_,over);m.y=mix(b.y,m.y,over);
    // All of them spread their chips. Where they overlap the ground is as well kept as the best of them.
    m.x=max(m.x,b.x);m.z=abs(m.z)>abs(b.z)?m.z:b.z;m.w=max(m.w,b.w);}
   return m;
  }
`}
}
