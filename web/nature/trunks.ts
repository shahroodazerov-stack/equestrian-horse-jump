// The floor of a wood. Under crowns lie needles, leaves and bits of bark, moss
// grows in cushions where it is damp, and the litter runs out into the meadow
// in tongues, never along a line. Around every trunk the soil is bare and its
// roots stand out of the ground. The soil (wild-ground.ts) and the grass
// (grass-tufts.ts) ask the same two functions.
import * as T from 'three'
import type {Relief} from '../wild-relief'

export const cell=4
const maps=new WeakMap<Relief,T.DataTexture>()
// One texel for every four metres: where in it the tallest trunk stands, how tall it is, and a number of its own.
export function trunks(r:Relief,trees:readonly {x:number,z:number,h:number,kind:string}[]){
 const nx=Math.ceil(r.box.z/cell),nz=Math.ceil(r.box.w/cell),a=new Uint8Array(4*nx*nz)
 for(const t of trees){
  if(t.kind==='scrub'||t.h<4)continue
  const u=(t.x-r.box.x)/cell,w=(t.z-r.box.y)/cell,i=Math.floor(u),j=Math.floor(w);if(i<0||j<0||i>=nx||j>=nz)continue
  const o=4*(j*nx+i),h=Math.min(255,Math.round(t.h*255/40));if(a[o+2]>=h)continue
  a[o]=(u-i)*255;a[o+1]=(w-j)*255;a[o+2]=h;a[o+3]=1+Math.floor(254*Math.abs(Math.sin(t.x*7.1+t.z*3.7)))
 }
 maps.get(r)?.dispose();const m=new T.DataTexture(a,nx,nz,T.RGBAFormat);m.minFilter=m.magFilter=T.NearestFilter;m.needsUpdate=true;maps.set(r,m);return m
}
export function floorOf(r:Relief){
 const m=maps.get(r)??trunks(r,[]),size=m.image as {width:number,height:number}
 return {uniforms:{trunkMap:{value:m}},shader:`
  uniform sampler2D trunkMap;
  // How much litter lies here. wood is the cover of crowns, n1 the fine noise of the place.
  // Bluegrass under a single oak stays a lawn: it is mown and raked, and the leaves lie only where crowns close.
  float littered(vec2 q,float wood,float n1){return smoothstep(${r.c.land==='bluegrass'?'.34,.70':'.10,.40'},wood+(.40*(noise(q*.31+51.)-.5)+.24*(noise(q*1.17+9.)-.5)+.20*(n1-.5))*smoothstep(.0,.10,wood));}
  // x: bare soil around a trunk, y: how far a root stands out, zw: which way it falls off.
  vec4 rootAt(vec2 q){
   vec2 g=(q-vec2(${r.box.x.toFixed(2)},${r.box.y.toFixed(2)}))/${cell.toFixed(1)}-.5;ivec2 c=ivec2(floor(g));vec4 o=vec4(0.);
   for(int i=0;i<4;i++){
    ivec2 k=c+ivec2(i&1,i>>1);if(k.x<0||k.y<0||k.x>=${size.width}||k.y>=${size.height})continue;vec4 t=texelFetch(trunkMap,k,0);if(t.b<.01)continue;
    vec2 e=(g+.5-vec2(k)-t.xy)*${cell.toFixed(1)};float l=length(e),R=.06+t.b*.42,wild_=noise(q*2.3+t.a*30.),far=l/R;if(far>9.)continue;
    o.x=max(o.x,smoothstep(8.,2.2,far+4.*(wild_-.5)));
    // Five to seven roots, bent, thinner with every step, gone after a metre or two.
    float n=5.+floor(t.a*3.),a=atan(e.y,e.x)+1.1*(noise(q*1.3+t.a*70.)-.5)+t.a*40.,s=fract(a*n/6.2832)-.5,across=s*6.2832/n*l,wide=R*mix(.42,.10,clamp((far-1.)/5.,0.,1.));
    float up=smoothstep(wide,wide*.25,abs(across))*smoothstep(7.4,2.,far+3.*(noise(vec2(floor(a*n/6.2832)*7.,t.a*50.))-.5));
    if(up>o.y){o.y=up;o.zw=vec2(-e.y,e.x)/max(l,.05)*sign(across)*smoothstep(wide*.2,wide*.7,abs(across))*up;}
   }
   return o;
  }
`}
}
