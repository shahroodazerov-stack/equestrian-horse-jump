// The strand: waves that feel the bed, break, run up the sand as a thin sheet
// and slide back, and the ribs that the tide has left behind. Water and sand
// read the same clock, so the sand is dark and mirrors the sky exactly where
// the last sheet has been.
import * as T from 'three'
import {rand,clip} from '../mesh'

let made:T.DataTexture|undefined
// Ribbed sand, tiling: slope in red and green, height in blue, clouds in alpha.
// Many waves of nearly one length meet in it. Their common phase gives ribs of
// equal height that wander, fork and end, as they do on a real beach.
export function ribs(){
 if(made)return made
 const n=512,m=n-1,q=rand(4711),re=new Float32Array(n*n),im=new Float32Array(n*n),tau=2*Math.PI
 for(let i=0;i<46;i++){
  const k=30*(1+.42*(q()+q()-1)),a=(q()+q()+q()-1.5)*.62,u=Math.round(k*Math.sin(a)),v=Math.round(k*Math.cos(a)),p=q()*tau,w=.5+q()
  for(let y=0;y<n;y++){const c=w*Math.cos(tau*v*y/n+p),s=w*Math.sin(tau*v*y/n+p);for(let x=0;x<n;x++){const C=Math.cos(tau*u*x/n),S=Math.sin(tau*u*x/n);re[y*n+x]+=c*C-s*S;im[y*n+x]+=s*C+c*S}}
 }
 const h=new Float32Array(n*n),soft=new Float32Array(n*n);let mean=0;for(let i=0;i<n*n;i++)mean+=Math.hypot(re[i],im[i])/(n*n)
 // Steep on the side of the land, gentle towards the sea, flat where ribs meet.
 for(let i=0;i<n*n;i++){let f=Math.atan2(im[i],re[i])/tau+.5;f=f<.36?f/.36:(1-f)/.64;h[i]=f*f*(3-2*f)*Math.min(1,Math.hypot(re[i],im[i])/mean*2.2)}
 for(let o=0,cells=3,w=.55;o<4;o++,cells*=2,w*=.5){const v=Array.from({length:cells*cells},q);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*cells,Y=y/n*cells,a=Math.floor(X),b=Math.floor(Y),f=X-a,g=Y-b,e=f*f*(3-2*f),t=g*g*(3-2*g),c=(b+1)%cells*cells,d=(a+1)%cells;soft[y*n+x]+=w*((v[b*cells+a]*(1-e)+v[b*cells+d]*e)*(1-t)+(v[c+a]*(1-e)+v[c+d]*e)*t)}}
 const out=new Uint8Array(4*n*n)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,dx=h[y*n+(x+1&m)]-h[y*n+(x-1&m)],dy=h[(y+1&m)*n+x]-h[(y-1&m)*n+x];out[4*i]=clip(.5+dx*1.4)*255+.5;out[4*i+1]=clip(.5+dy*1.4)*255+.5;out[4*i+2]=h[i]*255;out[4*i+3]=clip((soft[i]-.2)/.65)*255}
 const t=new T.DataTexture(out,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true
 return made=t
}
// Seconds between two waves, the slope of the bed, and how long a sheet of
// water lies on the sand.
const every=6.8,slope=.045,lies=5.7
// pace: seconds that a wave takes for the square root of a metre of its way in.
export const surf={every,slope,pace:2/Math.sqrt(9.81*slope)}
// All of it hangs on D, the metres of still water over a spot (less than nothing
// on dry sand). Waves slow down as the bed rises, so they close up on the shore.
export const surfShader=`
 #ifndef SURF_
 #define SURF_
 // No front runs straight along a beach: long bends and small tongues.
 float surfWander(float x){return .55*windPatch(vec2(x*.016,3.))+.22*windPatch(vec2(x*.061,7.))+.045*windPatch(vec2(x*.23,11.))+.016*windPatch(vec2(x*.9,13.));}
 // Metres of still water, on a bed that is never quite even.
 float tongues(float D,vec2 q){return D+(.060*(windPatch(q*vec2(.17,.29)+3.)-.5)+.030*(windPatch(q*vec2(.7,1.0))-.5)+.012*(windPatch(q*3.7)-.5))*smoothstep(.35,.05,abs(D));}
 // Which wave (floor) and how long since its front came by (fraction).
 float surfPhase(float D,vec2 q,float t){float R=max(D,0.)/${slope};return (t+${(2/Math.sqrt(9.81*slope)).toFixed(3)}*(sqrt(R+2.)-1.414))/${every.toFixed(1)}+surfWander(q.x);}
 float surfHeight(float n,float x){return .52+1.02*windPatch(vec2(x*.021+n*5.3,n*3.7));}
 float surfSize(float ph,vec2 q){return surfHeight(floor(ph),q.x);}
 // How far a front has gone over: less than nothing while it stands, 1 when it is all
 // foam. It breaks where the bed is too shallow for its height, here sooner, there later.
 float breakAt(float D,float size,float n,float x){return (1.35-D/(.55+.5*size))/.62+1.25*(windPatch(vec2(x*.052+n*7.1,n*2.3))-.5)+.40*(windPatch(vec2(x*.21,n*1.7))-.5);}
 // Height of the water above the tide, and the share of the wave that is breaking.
 vec2 surfAt(float D,vec2 q,float t){
  float ph=surfPhase(D,q,t),s=fract(ph),size=surfSize(ph,q),near_=smoothstep(2.6,.9,D);
  float bore=smoothstep(0.,.055,s)*exp(-4.6*s)*1.35,round_=pow(.5+.5*cos(6.2831853*(s-.09)),1.6);
  float tall=size*(.13+.44*smoothstep(3.8,1.0,D))*smoothstep(-.02,.62,D),shape=mix(round_,bore,near_);
  return vec2(tall*(shape-.18),smoothstep(.20,.95,breakAt(D,size,floor(ph),q.x))*smoothstep(-.02,.06,D));
 }
 // The sheet on the sand: metres from here to its edge (more than nothing where it lies), how wet the last one has left the
 // sand (1 a mirror, 0 drained), and the froth that it lost where it turned: a rim of bubbles that sinks in, then bursts.
 vec3 swashOf(float D,vec2 q,float t){
  // Water runs up in lobes, faster over the hollows between two ribs.
  float r=-D/${slope}+.9*(windPatch(q*vec2(.42,.30))-.5)+.34*(windPatch(q*1.9)-.5),ph=surfPhase(0.,q,t),film=0.,edge=-99.,froth=0.;
  for(int i=0;i<2;i++){
   float n=floor(ph)-float(i),s=(ph-n)*${every.toFixed(1)}/${lies.toFixed(1)},L=5.2+12.2*windPatch(vec2(q.x*.027+n*5.3,n*3.7))+2.1*windPatch(vec2(q.x*.31,n));
   // It shoots up in the first third and has twice as long for its way back.
   float u=s<.34?s/.34:1.-(s-.34)/.66,up=s<.34?1.-(1.-u)*(1.-u):u*u*(3.-2.*u);
   if(s<1.)edge=max(edge,L*up-r);
   // The rim of the last sheet was a hair thin. It sinks in first, so the wet has no edge there.
   if(r<L){float gone=.40+.60*sqrt(max(0.,1.-r/L)),rim=smoothstep(0.,1.7,L-r);film=max(film,s<gone?step(.34*(1.-sqrt(max(0.,1.-r/L))),s):rim*exp(-(s-gone)*(3.3-1.7*rim)));}
   float past=max(0.,s-.36);froth=max(froth,step(.34,s)*exp(-past*2.9)*(smoothstep(.55,.0,abs(r-L+.22))+.42*smoothstep(3.4,.0,L-r)*step(r,L)));
  }
  return vec3(edge,film,froth);
 }
 // How far up from the still water the sheet reaches at x, in the same metres.
 float swashEnd(float x,float t){float ph=surfPhase(0.,vec2(x,0.),t),e=0.;for(int i=0;i<2;i++){float n=floor(ph)-float(i),s=(ph-n)*${every.toFixed(1)}/${lies.toFixed(1)},L=5.2+12.2*windPatch(vec2(x*.027+n*5.3,n*3.7))+2.1*windPatch(vec2(x*.31,n)),u=s<.34?s/.34:1.-(s-.34)/.66;if(s<1.)e=max(e,L*(s<.34?1.-(1.-u)*(1.-u):u*u*(3.-2.*u)));}return e;}
 // What the sheet carries with it: metres that it has come up the sand since the wave broke, and how far it is on its way back (0 to 1).
 vec2 ridesOf(vec2 q,float t){float ph=surfPhase(0.,q,t),n=floor(ph),s=(ph-n)*${every.toFixed(1)}/${lies.toFixed(1)},L=5.2+12.2*windPatch(vec2(q.x*.027+n*5.3,n*3.7)),u=s<.34?s/.34:1.-min(1.,(s-.34)/.66);return vec2(L*(s<.34?1.-(1.-u)*(1.-u):u*u*(3.-2.*u)),smoothstep(.34,1.,s));}
 vec2 swashAt(float D,vec2 q,float t){return swashOf(D,q,t).xy;}
 #endif
`
