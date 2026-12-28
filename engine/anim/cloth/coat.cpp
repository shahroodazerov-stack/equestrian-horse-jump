#include "coat.h"
#include "../base/room.h"
namespace eq::anim{
Coat*coatMake(int count,int bones){
 Coat&c=*make<Coat>(1);c.count=count;c.bones=bones;c.at=make<float>(3*count+1);c.up=make<int8_t>(4*count);c.in=make<float>(16*bones);c.bone=make<Frame>(bones);return &c;
}
Skirts*skirtsMake(int coat,int legs,int clothFaces,int legFaces){
 Skirts&s=*make<Skirts>(1);s.coat=coat;s.legs=legs;s.clothFaces=clothFaces;s.legFaces=legFaces;
 s.corner=make<Corner>(coat+legs+3);s.to=make<int32_t>(coat);s.loose=make<float>(coat);s.cloth=make<int32_t>(3*clothFaces);s.leg=make<int32_t>(3*legFaces);s.net=make<float>(3*(coat+legs+3)+1);return &s;
}
Sleeve*sleeveMake(int places,int free,int corners,int faces,int parts){
 Sleeve&s=*make<Sleeve>(1);s.places=places;s.free=free;s.corners=corners;s.faces=faces;s.parts=parts;
 s.at=make<Corner>(places);s.much=make<float>(free);s.first=make<int32_t>(free+1);s.bone=make<int32_t>(parts);s.part=make<float>(4*parts);s.away=make<float>(3*free+1);s.face=make<int32_t>(3*faces);
 s.corner=make<int32_t>(corners);s.place=make<int32_t>(corners);s.sign=make<int8_t>(corners);s.look=make<int8_t>(4*corners);s.now=make<float>(4*places);s.up=make<float>(4*places);s.by=make<float>(16*places);return &s;
}
namespace{
// The bones of a corner summed by their pull, as four columns.
struct Four{F4 x,y,z,at;};
ANIM_INLINE Four blend(const Four*bone,const Corner&c){
 Four m{};for(int k=0;k<4;k++){if(!c.pull[k])continue;const F4 f=all((float)c.pull[k]*(1/255.f));const Four&b=bone[c.bone[k]];m.x+=b.x*f;m.y+=b.y*f;m.z+=b.z*f;m.at+=b.at*f;}return m;
}
ANIM_INLINE F4 to(const Four&m,const float*p){return m.x*all(p[0])+m.y*all(p[1])+m.z*all(p[2])+m.at;}
ANIM_INLINE Four wide(const Frame&f){return {{f.x.x,f.x.y,f.x.z,0},{f.y.x,f.y.y,f.y.z,0},{f.z.x,f.z.y,f.z.z,0},{f.at.x,f.at.y,f.at.z,1}};}
constexpr int most_bones=128;
// Every triangle into the net: the furthest out of the breeches, the furthest in of the coat.
void draw(const float*g,const int32_t*face,int faces,int from,float*net,float sign){
 constexpr int C=Net::cols,R=Net::rows;
 for(int f=0;f<faces;f++,face+=3){
  const float*A=g+3*(face[0]+from),*B=g+3*(face[1]+from),*D=g+3*(face[2]+from),ax=A[0],ay=A[1],bx=B[0],by=B[1],cx=D[0],cy=D[1];
  const float lx=min1(ax,min1(bx,cx)),hx=max1(ax,max1(bx,cx)),ly=min1(ay,min1(by,cy)),hy=max1(ay,max1(by,cy));
  if(!(hx>=0&&hy>=0&&lx<=C-1&&ly<=R-1))continue;
  const int x0=lx<=0?0:(int)__builtin_ceilf(lx),x1=hx>=C-1?C-1:(int)hx,y0=ly<=0?0:(int)__builtin_ceilf(ly),y1=hy>=R-1?R-1:(int)hy;
  if(x1<x0||y1<y0||x1-x0>C/2)continue;
  const float d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(abs1(d)<1e-7f)continue;const float one=1/d;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
   const float s=(((float)x-ax)*(cy-ay)-(cx-ax)*((float)y-ay))*one,t=((bx-ax)*((float)y-ay)-((float)x-ax)*(by-ay))*one;if(s<-.001f||t<-.001f||s+t>1.001f)continue;
   const float v=sign*(A[2]*(1-s-t)+B[2]*s+D[2]*t);float&k=net[y*C+x];if(v>k)k=v;
  }
 }
}
// First every cell takes the most of those round it, then the mean, three times. By rows, then by columns.
void even(float*lift){
 constexpr int C=Net::cols,R=Net::rows,W=C+8;static float row[(R+2)*W],in[(R+2)*W];
 for(int n=0;n<4;n++){
  for(int y=0;y<R;y++){float*o=in+(y+1)*W+4;o[-1]=o[C]=0;for(int x=0;x<C;x+=4)store(o+x,load(lift+y*C+x));}
  for(int y=1;y<=R;y++){const float*i=in+y*W+4;float*o=row+y*W+4;for(int x=0;x<C;x+=4){const F4 a=load(i+x-1),b=load(i+x),c=load(i+x+1);store(o+x,n?a+b+c:max4(a,max4(b,c)));}}
  for(int x=0;x<W;x++)row[x]=row[(R+1)*W+x]=0;
  for(int y=0;y<R;y++){
   const float high=(y&&y<R-1)?3.f:2.f;const float*i=row+(y+1)*W+4;
   for(int x=0;x<C;x+=4){
    const F4 a=load(i+x-W),b=load(i+x),c=load(i+x+W);F4 share=all(1/(3*high));if(!x)share[0]=1/(2*high);if(x==C-4)share[3]=1/(2*high);
    store(lift+y*C+x,n?(a+b+c)*share:max4(a,max4(b,c)));
   }
  }
 }
}
// The last step of both: a slope in the pose goes back to where the bones find it.
struct Undo{V3 u,v,w;float one;};
ANIM_INLINE Undo undo(const Four&m){
 const V3 c{m.x[0],m.x[1],m.x[2]},d{m.y[0],m.y[1],m.y[2]},e{m.z[0],m.z[1],m.z[2]},u=cross(d,e),v=cross(e,c),w=cross(c,d);return {u,v,w,1/dot(c,u)};
}
ANIM_INLINE V3 back(const Undo&m,V3 p){return V3{dot(m.u,p),dot(m.v,p),dot(m.w,p)}*m.one;}
ANIM_INLINE int8_t step(float x){return (int8_t)(int)floor1(x+.5f);}
ANIM_INLINE void slope(int8_t*to,V3 n){const float l=size(n),k=127/(l>0?l:1);to[0]=step(n.x*k);to[1]=step(n.y*k);to[2]=step(n.z*k);}
}
float skirtsLay(Coat&c,Skirts&s,const Frame&pelvis){
 constexpr int C=Net::cols,R=Net::rows;static Four rel[most_bones];static float out[Net::cells],into[Net::cells],lift[Net::cells];
 const Frame home=inverse(pelvis);const int bones=c.bones<most_bones?c.bones:most_bones,count=s.coat+s.legs;for(int i=0;i<bones;i++)rel[i]=wide(home*c.bone[i]);
 for(int k=0;k<count;k+=4){
  F4 X=to(blend(rel,s.corner[k]),s.corner[k].p),Y=to(blend(rel,s.corner[k+1]),s.corner[k+1].p),Z=to(blend(rel,s.corner[k+2]),s.corner[k+2].p),W=to(blend(rel,s.corner[k+3]),s.corner[k+3].p);turn(X,Y,Z,W);
  X=X-all(Net::axis);F4 a=(atan24(Z,-X)+all(Net::round))*all(1/Net::step),b=(Y-all(Net::low))*all(1/Net::up),r=sqrt4(X*X+Z*Z),q=r;turn(a,b,r,q);
  float*g=s.net+3*k;store(g,a);store(g+3,b);store(g+6,r);g[9]=q[0];g[10]=q[1];g[11]=q[2];
 }
 for(int k=0;k<Net::cells;k++)out[k]=into[k]=-9;
 draw(s.net,s.leg,s.legFaces,s.coat,out,1);draw(s.net,s.cloth,s.clothFaces,0,into,-1);
 F4 top=all(0.f);
 for(int k=0;k<Net::cells;k+=4){const F4 o=load(out+k),i=load(into+k),l=pick((o>all(-9.f))&(i>all(-9.f)),clamp4(o+all(Net::air)+i,all(0.f),all(Net::most)),all(0.f));store(lift+k,l);top=max4(top,l);}
 const float highest=most(top);if(highest<=0&&!s.had)return -1;
 s.had=highest>0;even(lift);
 for(int k=0;k<s.coat;k++){
  const Corner&o=s.corner[k];const float*g=s.net+3*k;float*A=c.at+3*s.to[k];int8_t*N=c.up+4*s.to[k];
  const float u=clamp1(g[0],0,C-1.001f),v=clamp1(g[1],0,R-1.001f),r=g[2];const int x=(int)u,y=(int)v;const float p=u-(float)x,t=v-(float)y,*l=lift+y*C+x,a=l[0],b=l[1],e=l[C],d=l[C+1];
  const float h=s.loose[k]*((a*(1-p)+b*p)*(1-t)+(e*(1-p)+d*p)*t);
  if(h<1e-5f){A[0]=o.p[0];A[1]=o.p[1];A[2]=o.p[2];N[0]=o.n[0];N[1]=o.n[1];N[2]=o.n[2];continue;}
  // Out from the axis, and how the lift grows round the body and upwards: that turns the cloth.
  const Turn4 w=sincos4(all(g[0]*Net::step-Net::round));const float si=w.s[0],co=w.c[0],ge=s.loose[k]*((b-a)*(1-t)+(d-e)*t)/(Net::step*max1(.05f,r)),gu=s.loose[k]*((e-a)*(1-p)+(d-b)*p)/Net::up;
  const Four m=blend(rel,o);const Undo un=undo(m);const V3 by=back(un,{-co*h,0,si*h});A[0]=o.p[0]+by.x;A[1]=o.p[1]+by.y;A[2]=o.p[2]+by.z;
  const F4 n_=m.x*all((float)o.n[0])+m.y*all((float)o.n[1])+m.z*all((float)o.n[2]);const float face=-n_[0]*co+n_[2]*si;
  const V3 n{n_[0]-face*ge*si,n_[1]-face*gu,n_[2]-face*ge*co};
  slope(N,{m.x[0]*n.x+m.x[1]*n.y+m.x[2]*n.z,m.y[0]*n.x+m.y[1]*n.y+m.y[2]*n.z,m.z[0]*n.x+m.z[1]*n.y+m.z[2]*n.z});
 }
 return highest;
}
void sleeveLay(Coat&c,Sleeve&s,float much){
 static Four bone[most_bones];for(int i=0;i<c.bones&&i<most_bones;i++)bone[i]=wide(c.bone[i]);
 Four*by=(Four*)s.by;
 for(int k=0;k<s.places;k++){
  const Four m=by[k]=blend(bone,s.at[k]);F4 now=to(m,s.at[k].p);
  if(k<s.free){
   // The evened place, and on it what stood out at rest, as long as it was.
   F4 e{};for(int n=s.first[k];n<s.first[k+1];n++){const Four&b=bone[s.bone[n]];const F4 q=load(s.part+4*n);e+=b.x*all(q[0])+b.y*all(q[1])+b.z*all(q[2])+b.at*all(q[3]);}
   const float*a=s.away+3*k;const F4 o=m.x*all(a[0])+m.y*all(a[1])+m.z*all(a[2]);const float was=sqrt1(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]),is=sqrt1(o[0]*o[0]+o[1]*o[1]+o[2]*o[2]);
   now=now+(e+o*all(was/(is>0?is:1))-now)*all(much*min1(1,s.much[k]*2));
  }
  store(s.now+4*k,now);
 }
 for(int k=0;k<4*s.places;k+=4)store(s.up+k,all(0.f));
 for(int f=0;f<s.faces;f++){
  const int32_t*q=s.face+3*f;const F4 a=load(s.now+4*q[0]),e=load(s.now+4*q[1])-a,g=load(s.now+4*q[2])-a;
  const F4 n=__builtin_shufflevector(e,e,1,2,0,3)*__builtin_shufflevector(g,g,2,0,1,3)-__builtin_shufflevector(e,e,2,0,1,3)*__builtin_shufflevector(g,g,1,2,0,3);
  for(int i=0;i<3;i++){float*u=s.up+4*q[i];store(u,load(u)+n);}
 }
 for(int o=0;o<s.corners;o++){
  const int k=s.place[o],i=s.corner[o];const Four&m=by[k];const Undo un=undo(m);const float*n=s.now+4*k,*look=s.up+4*k;
  const V3 p=back(un,{n[0]-m.at[0],n[1]-m.at[1],n[2]-m.at[2]});c.at[3*i]=p.x;c.at[3*i+1]=p.y;c.at[3*i+2]=p.z;
  if(!s.sign[o])continue;
  // How the slope of the whole place looks from the corner's own bones, and how much of it he takes.
  const V3 q=back(un,unit(V3{look[0],look[1],look[2]},{0,0,0}));const float t=much*min1(1,s.much[k]*2),l=size(q),f=t*(float)s.sign[o]/(l>0?l:1);const int8_t*own=s.look+4*o;
  slope(c.up+4*i,V3{q.x*f+(1-t)*(float)own[0]*(1/127.f),q.y*f+(1-t)*(float)own[1]*(1/127.f),q.z*f+(1-t)*(float)own[2]*(1/127.f)});
 }
}
}
