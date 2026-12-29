// Grass that nobody mows on a slope, drawn leaf by leaf the way the rain has combed it: it grows out of tufts, falls over downhill and hides its
// own roots. Red: how light a leaf is, one half being the middle of them all. Green: how dry. Blue: the earth where hooves have slid down it,
// in runs, with the crumbs that lie in them. The sheet repeats after 1.15 m; whoever uses it lays two of them over each other.
import * as T from 'three'
import {habit} from './surfaces'
const {sin,cos,min,max,floor,abs}=Math
let kept:T.DataTexture|undefined
export function combed(){
 if(kept)return kept
 const N=habit.low?512:1024,k=N/1024,tone=new Float32Array(N*N).fill(.16),dry=new Float32Array(N*N).fill(.2),mud=new Float32Array(N*N).fill(.56)
 let seed=20817;const r=()=>{seed=seed*1664525+1013904223>>>0;return seed/4294967296},wrap=(v:number)=>((v%N)+N)%N|0
 // One leaf: from its root downhill, bent a little, light where it lies on top and dark in the tuft.
 const leaf=(x:number,y:number,a:number,l:number,w:number,t:number,d:number)=>{
  const bend=(r()-.5)*1.1/l,n=max(6,l/.8)
  for(let i=0;i<n;i++){const u=i/n,A=a+bend*i*.8;x+=sin(A)*.8;y+=cos(A)*.8;const half=w*(1-.75*u*u*u)*(u<.08?.7:1),f=t*(.38+.74*min(1,u*1.7)-.10*u)
   for(let q=-half;q<=half;q+=.8){const j=wrap(y)*N+wrap(x+q),e=1-.30*(q/half)*(q/half)-(q>0?.10:0);tone[j]=f*e;dry[j]=d}}
 }
 const tufts=(n:number,leaves:number,lo:number,hi:number)=>{for(let i=0;i<n*k*k;i++){const x=r()*N,y=r()*N,t=lo+(hi-lo)*r(),d=r()<.10?.55+.4*r():.30*r(),way=(r()-.5)*.35;for(let j=0;j<leaves;j++){const a=way+(r()+r()-1)*.95;leaf(x+(r()-.5)*26*k,y+(r()-.5)*18*k,a,(70+125*r())*k,(.9+1.25*r())*(k<1?.8:1),t*(.72+.55*r()),min(1,d+(r()<.06?.5:.12*r())))}}}
 for(let i=0;i<8200*k*k;i++)leaf(r()*N,r()*N,(r()+r()-1)*.9,(60+90*r())*k,1.1+1.0*r(),.16+.20*r(),.25*r())
 tufts(620,19,.34,.62);tufts(520,17,.52,.92)
 // Runs in the earth: a furrow has a lit lip and a dark bed. Then crumbs, light above and dark below.
 for(let i=0;i<620*k*k;i++){let x=r()*N,y=r()*N;const l=(90+420*r()*r())*k,w=(2.5+11*r()*r())*k,s=.10+.26*r(),a=(r()-.5)*.30;for(let i=0;i<l;i++){const u=i/l,h=w*(1-abs(2*u-1)**3);x+=sin(a)+.25*(r()-.5);y+=cos(a);for(let q=-h;q<=h;q++){const j=wrap(y)*N+wrap(x+q),v=q/max(1,h);mud[j]=mud[j]*.72+.28*(.56+s*(v<-.45?.9:v>.55?.35:-1.0)+.10*(r()-.5))}}}
 for(let i=0;i<5200*k*k;i++){const x=r()*N,y=r()*N,R=(1.2+7.5*r()**4)*k,t=.60+.34*r();for(let a=-R;a<=R*1.5;a++)for(let q=-R;q<=R;q++){const d=(q*q+a*a)/(R*R);if(d<1)mud[wrap(y+a)*N+wrap(x+q)]=t*(1.05-.42*(a/R+.3*q/R));else if(a>0&&d<2.0&&q*q<R*R)mud[wrap(y+a)*N+wrap(x+q)]*=.80}}
 const mean=(v:Float32Array)=>{let s=0;for(const q of v)s+=q;return s/v.length},a=mean(tone),b=mean(mud),out=new Uint8Array(N*N*4)
 for(let i=0;i<N*N;i++){out[4*i]=min(255,floor(tone[i]!/a*127.5));out[4*i+1]=min(255,floor(dry[i]!*255));out[4*i+2]=min(255,floor(mud[i]!/b*127.5));out[4*i+3]=255}
 const m=new T.DataTexture(out,N,N);m.wrapS=m.wrapT=T.RepeatWrapping;m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;m.generateMipmaps=true;m.anisotropy=8;m.name='Combed grass';m.needsUpdate=true
 return kept=m
}
