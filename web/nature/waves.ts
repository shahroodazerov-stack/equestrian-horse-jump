// Two small sheets that every water in the countryside is drawn with. They are
// made here when the first landscape opens, so they cost no download.
// waves: the slope of the surface (red, green), the square of the slope (blue)
// and its height (alpha). Far away the slopes average out and the square stays,
// so the shader knows how much roughness it no longer sees. Glitter then turns
// into a soft shine and never into noise.
// lace: a net of foam (red), light gathered on the bed under such waves (green),
// soft clouds (blue) and grain (alpha).
import * as T from 'three'
import {rand,clip} from '../mesh'

let made:{waves:T.DataTexture,lace:T.DataTexture}|undefined
const finish=(data:Uint8Array,n:number)=>{const t=new T.DataTexture(data as Uint8Array<ArrayBuffer>,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
export function waterSheets(){
 if(made)return made
 const n=512,m=n-1,q=rand(90210),h=new Float32Array(n*n),tau=2*Math.PI
 // Waves with whole numbers of crests across the sheet, so that it tiles. They
 // run along x, most of them within forty degrees of it.
 for(let i=0;i<190;i++){
  const k=5*2**(3.4*Math.pow(i/190,.72)),a=(q()+q()+q()-1.5)*1.5,u=Math.round(k*Math.cos(a)),v=Math.round(k*Math.sin(a)),l=Math.hypot(u,v);if(!l)continue
  const amp=1/Math.pow(l,1.22)*(.3+1.4*q()),p=q()*tau,c=new Float32Array(n),s=new Float32Array(n);for(let x=0;x<n;x++){c[x]=Math.cos(tau*u*x/n+p);s[x]=Math.sin(tau*u*x/n+p)}
  for(let y=0;y<n;y++){const C=amp*Math.cos(tau*v*y/n),S=amp*Math.sin(tau*v*y/n);for(let x=0;x<n;x++)h[y*n+x]+=c[x]*C-s[x]*S}
 }
 // Crests are narrow and troughs are wide.
 let sum=0;for(const v of h)sum+=v*v;let sd=Math.sqrt(sum/h.length);for(let i=0;i<h.length;i++){const v=h[i]/sd;h[i]=v+.09*(v*v-1)}
 const sx=new Float32Array(n*n),sy=new Float32Array(n*n);sum=0
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;sx[i]=h[y*n+(x+1&m)]-h[y*n+(x-1&m)];sy[i]=h[(y+1&m)*n+x]-h[(y-1&m)*n+x];sum+=sx[i]**2+sy[i]**2}
 sd=Math.sqrt(sum/h.length/2)
 const wave=new Uint8Array(4*n*n),light=new Float32Array(n*n)
 for(let i=0;i<n*n;i++){
  const u=sx[i]/=sd,v=sy[i]/=sd;wave[4*i]=clip(.5+u*.15)*255+.5;wave[4*i+1]=clip(.5+v*.15)*255+.5;wave[4*i+2]=clip((u*u+v*v)*.09)*255+.5;wave[4*i+3]=clip(.5+h[i]*.15)*255+.5
 }
 // Send four rays through every texel and count where they land.
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let k=0;k<4;k++){
  const i=y*n+x,X=x+(k&1)*.5-sx[i]*4.6,Y=y+(k>>1)*.5-sy[i]*4.6,a=Math.floor(X),b=Math.floor(Y),f=X-a,g=Y-b
  light[(b&m)*n+(a&m)]+=(1-f)*(1-g);light[(b&m)*n+(a+1&m)]+=f*(1-g);light[(b+1&m)*n+(a&m)]+=(1-f)*g;light[(b+1&m)*n+(a+1&m)]+=f*g
 }
 // Bubbles: the seams between cells of three sizes.
 const net=new Float32Array(n*n),soft=new Float32Array(n*n);
 for(const [cells,w] of [[9,.46],[23,.34],[57,.20]] as const){
  const px=new Float32Array(cells*cells),py=new Float32Array(cells*cells),pr=new Float32Array(cells*cells);for(let i=0;i<cells*cells;i++){px[i]=q();py[i]=q();pr[i]=q()}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const X=x/n*cells,Y=y/n*cells,a=Math.floor(X),b=Math.floor(Y);let d1=9,d2=9,own=0
   for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const c=(b+j+cells)%cells*cells+(a+i+cells)%cells,d=Math.hypot(a+i+px[c]-X,b+j+py[c]-Y);if(d<d1){d2=d1;d1=d;own=pr[c]}else if(d<d2)d2=d}
   net[y*n+x]+=w*clip(1-(d2-d1)*(2.1+1.6*own))
  }
 }
 for(let o=0,cells=4,w=.5;o<5;o++,cells*=2,w*=.55){const v=new Float32Array(cells*cells);for(let i=0;i<v.length;i++)v[i]=q();for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*cells,Y=y/n*cells,a=Math.floor(X),b=Math.floor(Y),f=X-a,g=Y-b,u=f*f*(3-2*f),t=g*g*(3-2*g),c=(b+1)%cells*cells,d=(a+1)%cells;soft[y*n+x]+=w*((v[b*cells+a]*(1-u)+v[b*cells+d]*u)*(1-t)+(v[c+a]*(1-u)+v[c+d]*u)*t)}}
 const lace=new Uint8Array(4*n*n);for(let i=0;i<n*n;i++){lace[4*i]=clip(net[i])*255;lace[4*i+1]=clip(light[i]/4*.25)*255;lace[4*i+2]=clip((soft[i]-.28)/.5)*255;lace[4*i+3]=q()*255}
 return made={waves:finish(wave,n),lace:finish(lace,n)}
}
// Froth. What is white on water is a skin of bubbles, and it goes as they burst: round holes of all sizes open in it, grow and
// run together until only strands and knots are left. Red says how far a spot lies from the nearest hole, as the
// share of the whole that lies nearer to one: cut at nought it is a dense skin, cut higher it is torn lace, cut higher still a few crumbs. Green is
// the same for small bubbles, blue a slow cloud that lets one place burst before the other.
let froth_:T.DataTexture|undefined
export function frothSheet(){
 if(froth_)return froth_
 const n=512,m=n-1,q=rand(60607),holes=(many:number,r0:number,r1:number,p:number)=>{const f=new Float32Array(n*n).fill(3);for(let k=0;k<many;k++){const u=(k+.5)/many,r=r1*(r0/r1)**(u**p),X=q()*n,Y=q()*n,squash=.72+.56*q(),turn=q()*3.14,c=Math.cos(turn),s=Math.sin(turn),e=q()*6.28,R=Math.ceil(r*2.5);for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const a=(x*c+y*s)*squash,b=(y*c-x*s)/squash,w=1+.16*Math.sin(3*Math.atan2(b,a)+e),d=Math.hypot(a,b)/(r*w)-1,i=(Math.floor(Y+y)&m)*n+(Math.floor(X+x)&m);if(d<f[i])f[i]=d}}return f}
 const even=(f:Float32Array)=>{const many=new Uint32Array(4096),at=(v:number)=>Math.min(4095,Math.max(0,Math.floor((v+1)*1024)));for(const v of f)many[at(v)]++;for(let i=1;i<4096;i++)many[i]+=many[i-1];for(let i=0;i<f.length;i++)f[i]=many[at(f[i])]/f.length;return f}
 const big=even(holes(420,7,62,.75)),small=even(holes(2600,2.6,15,.8)),soft=new Float32Array(n*n)
 for(let o=0,cells=3,w=.55;o<4;o++,cells*=2,w*=.52){const v=Array.from({length:cells*cells},q);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*cells,Y=y/n*cells,a=Math.floor(X),b=Math.floor(Y),f=X-a,g=Y-b,u=f*f*(3-2*f),t=g*g*(3-2*g),c=(b+1)%cells*cells,d=(a+1)%cells;soft[y*n+x]+=w*((v[b*cells+a]*(1-u)+v[b*cells+d]*u)*(1-t)+(v[c+a]*(1-u)+v[c+d]*u)*t)}}
 const out=new Uint8Array(4*n*n);for(let i=0;i<n*n;i++){out[4*i]=big[i]*255;out[4*i+1]=small[i]*255;out[4*i+2]=clip((soft[i]-.28)/.52)*255;out[4*i+3]=255}
 return froth_=finish(out,n)
}
// far: how many metres a pixel covers. gone: 0 a skin that has just been made, 1 crumbs. It gives the cover and its thickness.
export const frothShader=`
 uniform sampler2D frothMap;
 vec2 frothAt(vec2 z,float gone,float px){
  vec4 a=texture2D(frothMap,z*.36),b=texture2D(frothMap,vec2(z.y,-z.x)*.97+.37);float cut=mix(.02,1.02,gone)+.46*(a.b-.5),soft_=.06+.9*px;
  float skin=smoothstep(cut-soft_,cut+.05+soft_,a.r),few=.10+.38*gone,fine=smoothstep(few-.12,few+.14,b.g);
  return vec2(skin*mix(1.,fine,.70*(1.-smoothstep(.04,.2,px))),clamp((a.r-cut)*1.5+.30*b.g,0.,1.));
 }
`
// `sea(q,t,amp)` adds three sizes of waves that run with the wind. amp holds the
// slope of the swell, the wavelets and the fine ripples. It returns the slope
// in x and z and the variance of all that is too small to see from here.
export const waveShader=`
 #ifndef WAVES_
 #define WAVES_
 uniform sampler2D waveMap,laceMap;
 vec3 waveOf(vec2 w,float size,float turn,float t,float amp){
  float c=cos(turn),s=sin(turn);vec2 p=vec2(c*w.x+s*w.y,c*w.y-s*w.x);p.x-=t*1.1*sqrt(size*.16);
  vec4 v=texture2D(waveMap,p/size+turn);vec2 a=(v.xy-.50196)*6.6667;float left=max(0.,v.z*11.111-dot(a,a));return vec3(vec2(c*a.x-s*a.y,s*a.x+c*a.y)*amp,left*amp*amp*.5);
 }
 vec3 sea(vec2 q,float t,vec3 amp){
  vec2 w=vec2(dot(q,breath.xy),dot(q,vec2(-breath.y,breath.x)));vec3 v=waveOf(w,31.,.21,t,amp.x)+waveOf(w,6.3,-.37,t,amp.y);
  #ifndef PLAIN
  v+=waveOf(w+7.3,43.,-.52,t,amp.x*.8)+waveOf(w+3.1,4.7,.62,t,amp.y*.8)+waveOf(w,1.37,.12,t,amp.z)+waveOf(w+1.7,1.03,-.81,t,amp.z*.8);
  #endif
  return vec3(breath.x*v.x-breath.y*v.y,breath.y*v.x+breath.x*v.y,v.z);
 }
 // The edge of still water breathes: metres that it stands above its level.
 float lapAt(vec2 q,float t){vec2 w=vec2(dot(q,breath.xy),dot(q,vec2(-breath.y,breath.x)));return (texture2D(waveMap,vec2(w.x-t*.9,w.y)/37.).a+texture2D(waveMap,vec2(w.y*.7+t*.35,w.x-t*.6)/23.).a-1.)*(.02+.10*breath.z);}
 #endif
`
