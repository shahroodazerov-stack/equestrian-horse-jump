// The short hair of the coat, drawn once at the first start: a piece of hide as wide as three fingers on which some
// thirty-five thousand single hairs lie one over the other like shingles, each 4 to 8 mm long and a third of a millimetre
// wide, with a root in the shade, a paler tip and a lean of its own. The coat used to run noise together along
// the lay of the hair. That is soft by its nature: from a metre away it was a brown cloud. A drawn hair has
// two edges and an end.
//  red    how light it is there, 128 the middle of all hairs
//  green  how this one hair glints
//  blue   which hair it is, a number of its own. Two layers are laid into each other hair by hair with it
//  alpha  how far the hair is round there, from its left flank to its right
// The lay turns over the whole body and a picture that is turned a little everywhere is torn. So there are 24
// fixed directions, and between two of them hairs of both lie crosswise, as they do.
import * as T from 'three'
import {rand} from '../mesh'

const N=512,cell=.00018,turns=24
// Smaller pictures of it are the mean of the larger ones: hair that is finer than a pixel is gone and not a shimmer.
let made:T.DataTexture|undefined
export function shortHair(){
 if(made)return made
 const r=rand(5381),tone=new Float32Array(N*N).fill(-1),data=new Uint8Array(4*N*N)
 for(let i=0;i<N*N;i++)data[4*i+1]=data[4*i+2]=data[4*i+3]=128
 for(let k=0;k<34000;k++){
  const long=20+20*r(),half=.60+.44*r(),x0=N*r(),y0=N*r(),lean=.26*(r()+r()-1),bow=.0035*(r()+r()-1),id=Math.floor(256*r()),glint=Math.floor(256*r())
  // Most are much alike, some are pale and some dark.
  const q=r(),own=q<.10?.35+.35*r():q>.90?-.35-.35*r():.42*(r()+r()-1)
  for(let i=0;i<=long*1.25;i++){
   const t=i/(long*1.25),x=Math.round(x0+t*long),mid=y0+lean*t*long+bow*(t*long)**2,w=half*Math.sqrt(Math.max(0,1-t*t*t))*(.75+.25*Math.min(1,6*t))
   for(let y=Math.floor(mid-w-1);y<=mid+w+1;y++){
    const off=y-mid,on=Math.min(1,w+.5-Math.abs(off));if(on<=0)continue
    const at=((y%N+N)%N)*N+(x%N+N)%N,round=Math.max(-1,Math.min(1,off/(w+.3))),v=own+.62*(t-.52)-.30*round*round+.12
    tone[at]+=(v-tone[at])*on;if(on>.5){data[4*at+1]=glint;data[4*at+2]=id}
    data[4*at+3]+=(128+110*round-data[4*at+3])*on
   }
  }
 }
 let mean=0,all=0;for(const v of tone)mean+=v;mean/=N*N;for(const v of tone)all+=(v-mean)**2;const k=.36/Math.sqrt(all/N/N)
 for(let i=0;i<N*N;i++)data[4*i]=Math.max(0,Math.min(255,Math.round(128+100*k*(tone[i]-mean))))
 const t=made=new T.DataTexture(data,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true
 return t
}
// Single hairs, seen from ahead (0), above (1) or the side (2). x how light a hair is against the others, y where
// it glints, z which one it is from 0 to 1, w which way it is round. A hair is drawn as wide as the lens can just tell
// apart: size_ counts how often it is twice as wide. Then it is also longer, but not twice.
export const combing=`
 vec4 lock_(vec2 at,float turn_,float n_,vec2 gx,vec2 gy){
  float a_=turn_*${(2*Math.PI/turns).toFixed(7)};vec2 u_=vec2(cos(a_),sin(a_)),v_=vec2(-u_.y,u_.x),k_=vec2(exp2(-.22*n_),exp2(-n_))*${(1/(N*cell)).toFixed(4)};
  return textureGrad(strands,vec2(dot(at,u_),dot(at,v_))*k_+turn_*vec2(.371,.617)+n_*vec2(.137,.291),vec2(dot(gx,u_),dot(gx,v_))*k_*.7,vec2(dot(gy,u_),dot(gy,v_))*k_*.7);}
 vec4 over_(vec4 a,vec4 b,float much){return mix(a,b,smoothstep(-.10,.10,(b.z-a.z)*.5+much*1.2-.6));}
 vec4 combed(int view_,vec3 R,vec3 lay,vec3 gx,vec3 gy,float size_){
  vec2 at_,way,ux,uy;
  if(view_==2){at_=R.xy;way=lay.xy;ux=gx.xy;uy=gy.xy;}
  else if(view_==1){at_=R.xz+.37;way=lay.xz;ux=gx.xz;uy=gy.xz;}
  else{at_=R.zy+.71;way=lay.zy;ux=gx.zy;uy=gy.zy;}
  float a_=atan(way.y,way.x+1e-6)*${(turns/2/Math.PI).toFixed(7)}+${turns}.,low_=floor(a_),part_=a_-low_,one_=mod(low_,${turns}.),two_=mod(low_+1.,${turns}.),n_=floor(size_),wide_=smoothstep(.25,.75,size_-n_);
  vec4 o=over_(lock_(at_,one_,n_,ux,uy),lock_(at_,two_,n_,ux,uy),part_);
  if(wide_>.01)o=over_(o,over_(lock_(at_,one_,n_+1.,ux,uy),lock_(at_,two_,n_+1.,ux,uy),part_),wide_);
  return vec4((o.x-.50196)*2.55,(o.y-.5)*2.,o.z,(o.w-.5)*2.);}
`
