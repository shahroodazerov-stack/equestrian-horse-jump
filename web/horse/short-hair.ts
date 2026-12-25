// The short hair of the coat, drawn once at the first start: a piece of hide as wide as three fingers on which some
// thirty thousand single hairs lie one over the other like shingles, each 4 to 9 mm long and a fifth of a millimetre
// wide, a thick one here and there. The coat used to run noise together along the lay of the hair. That is soft by its
// nature: from a metre away it was a brown cloud. A drawn hair has two edges and an end. Drawn a third of a millimetre wide,
// with a dark root and a white tip each, they were the bristles of a boar: a summer coat is so fine and so close
// that one sees its grain and not its hairs.
//  red    how light it is there, 128 the middle of all hairs
//  green  which hair it is, a number of its own. Two layers are laid into each other hair by hair with it,
//         and it says how this one glints
// The lay turns over the whole body and a picture that is turned a little everywhere is torn. So there are 24
// fixed directions, and between two of them hairs of both lie crosswise, as they do.
import * as T from 'three'
import {rand} from '../mesh'

const N=512,cell=.00013,turns=24
// Smaller pictures of it are the mean of the larger ones: hair that is finer than a pixel is gone and not a shimmer.
let made:T.DataTexture|undefined
export function shortHair(){
 if(made)return made
 const r=rand(5381),tone=new Float32Array(N*N).fill(-1),data=new Uint8Array(2*N*N).fill(128)
 for(let k=0;k<30000;k++){
  const thick=r(),long=30+38*r(),half=.42+.30*thick+.45*thick**12,x0=N*r(),y0=N*r(),lean=.17*(r()+r()-1),bow=.0018*(r()+r()-1),id=Math.floor(256*r())
  // Most are much alike, some are pale and some dark.
  const q=r(),own=q<.07?.25+.30*r():q>.93?-.25-.30*r():.40*(r()+r()-1)
  for(let i=0;i<=long*1.25;i++){
   const t=i/(long*1.25),x=Math.round(x0+t*long),mid=y0+lean*t*long+bow*(t*long)**2,w=half*Math.sqrt(Math.max(0,1-t*t*t))*(.75+.25*Math.min(1,6*t))
   for(let y=Math.floor(mid-w-1);y<=mid+w+1;y++){
    const off=y-mid,on=Math.min(1,w+.5-Math.abs(off));if(on<=0)continue
    const at=((y%N+N)%N)*N+(x%N+N)%N,round=Math.max(-1,Math.min(1,off/(w+.3))),v=own+.40*(t-.52)-.22*round*round+.09
    tone[at]+=(v-tone[at])*on;if(on>.5)data[2*at+1]=id
   }
  }
 }
 let mean=0,all=0;for(const v of tone)mean+=v;mean/=N*N;for(const v of tone)all+=(v-mean)**2;const k=.36/Math.sqrt(all/N/N)
 for(let i=0;i<N*N;i++)data[2*i]=Math.max(0,Math.min(255,Math.round(128+100*k*(tone[i]-mean))))
 const t=made=new T.DataTexture(data,N,N,T.RGFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 return t
}
// Single hairs, seen from ahead (0), above (1) or the side (2). x how light a hair is against the others, y where
// it glints, z which one it is from 0 to 1. A hair is drawn as wide as the lens can just tell apart: size_ counts how
// often it is twice as wide, below nought it is finer. Then it is also longer, but not twice.
// tufted() is the same hide as it is seen from across a ring: tufts a point wide and as long as a finger is wide.
// clumped() is the same hide, wet: the hairs stick together in points as wide as a straw.
export const combing=`
 vec2 strand_(vec2 at,float turn_,vec2 k_,vec2 off_,vec2 gx,vec2 gy){
  float a_=turn_*${(2*Math.PI/turns).toFixed(7)};vec2 u_=vec2(cos(a_),sin(a_)),v_=vec2(-u_.y,u_.x);k_*=${(1/(N*cell)).toFixed(4)};
  return textureGrad(strands,vec2(dot(at,u_),dot(at,v_))*k_+turn_*vec2(.371,.617)+off_,vec2(dot(gx,u_),dot(gx,v_))*k_*.56,vec2(dot(gy,u_),dot(gy,v_))*k_*.56).rg;}
 vec2 tress_(vec2 at,float turn_,float n_,vec2 gx,vec2 gy){return strand_(at,turn_,vec2(exp2(-.30*n_),exp2(-n_)),n_*vec2(.137,.291),gx,gy);}
 vec2 over_(vec2 a,vec2 b,float much){return mix(a,b,smoothstep(-.10,.10,(b.y-a.y)*.5+much*1.2-.6));}
 void laid_(int view_,vec3 R,vec3 lay,vec3 gx,vec3 gy,out vec2 at_,out vec2 way,out vec2 ux,out vec2 uy){
  if(view_==2){at_=R.xy;way=lay.xy;ux=gx.xy;uy=gy.xy;}
  else if(view_==1){at_=R.xz+.37;way=lay.xz;ux=gx.xz;uy=gy.xz;}
  else{at_=R.zy+.71;way=lay.zy;ux=gx.zy;uy=gy.zy;}}
 // Over the middle half of the way from one direction to the next hairs of both cross. Beside it there is only one to look up.
 #define TURNED(way) float a_=atan(way.y,way.x+1e-6)*${(turns/2/Math.PI).toFixed(7)}+${turns}.,low_=floor(a_),part_=clamp((a_-low_)*2.-.5,0.,1.),one_=mod(low_,${turns}.),two_=mod(low_+1.,${turns}.)
 #define CROSSED(o,what) if(part_<.98)o=what(one_);if(part_>.02){vec2 b_=what(two_);o=part_<.98?over_(o,b_,part_):b_;}
 #define LOOKS(what,most_,least_) for(int i=0;i<4*rounds;i++)if((i<2?wide_<most_:wide_>least_)&&(i%2==0?part_<.98:part_>.02))t_[i]=what;
 #define PAIR(n) (part_>.02?part_<.98?over_(t_[n],t_[n+1],part_):t_[n+1]:t_[n])
 vec3 combed(int view_,vec3 R,vec3 lay,vec3 gx,vec3 gy,float size_){
  vec2 at_,way,ux,uy,o=vec2(.5),w=o;laid_(view_,R,lay,gx,gy,at_,way,ux,uy);TURNED(way);
  float n_=floor(size_),wide_=smoothstep(.30,.70,size_-n_);
  // Two widths of hair in two directions, looked up by one line (rounds: horse/soil.ts).
  vec2 t_[4];LOOKS(tress_(at_,i%2==0?one_:two_,i<2?n_:n_+1.,ux,uy),.98,.02)
  o=PAIR(0);w=PAIR(2);o=wide_>.02?wide_<.98?over_(o,w,wide_):w:o;
  float turned_=abs(fract(o.y*3.+.25)-.5)*4.-1.;
  return vec3((o.x-.50196)*2.55,turned_,o.y);}
 // A hair drawn wider stays as short as it was, and at five metres the coat was made of crumbs: lichen on a stone. Hairs
 // that lie side by side go one way together, so a tuft is some fifteen times as long as it is wide.
 float tufted(int view_,vec3 R,vec3 lay,vec3 gx,vec3 gy,float size_){
  vec2 at_,way,ux,uy,o=vec2(.5),w=o;laid_(view_,R,lay,gx,gy,at_,way,ux,uy);TURNED(way);float n_=floor(size_),wide_=smoothstep(.15,.85,size_-n_);
  vec2 t_[4];LOOKS(strand_(at_,i%2==0?one_:two_,i<2?vec2(exp2(-.30*n_-1.1),exp2(-n_)):vec2(exp2(-.30*n_-1.40),exp2(-n_-1.)),n_*vec2(.137,.291)+(i<2?vec2(.5):vec2(.637,.791)),ux,uy),.98,.02)
  o=PAIR(0);w=PAIR(2);o=wide_>.02?mix(wide_<.98?o:vec2(.5),w,wide_):o;
  return (o.x-.50196)*2.55;}
 vec2 clumped(int view_,vec3 R,vec3 lay,vec3 gx,vec3 gy){
  vec2 at_,way,ux,uy,o=vec2(.5);laid_(view_,R,lay,gx,gy,at_,way,ux,uy);TURNED(way);
  #define POINTS(t) strand_(at_,t,vec2(.27,.052),vec2(.21,.43),ux,uy)
  CROSSED(o,POINTS)
  return vec2((o.x-.50196)*2.55,o.y);}
`
