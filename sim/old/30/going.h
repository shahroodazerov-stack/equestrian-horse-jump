// The ground under one hoof, the same function as content/going.ts, digit for
// digit: how well it holds and how deep it gives. The page prepares the numbers
// of a course (`bed`) and hands them over as data. tests/riding/going.test.ts
// compares both sides at thousands of places. Whoever changes one has to change
// the other. Only + - * /, comparisons, floor and an integer hash, in double
// precision and in the order written there.
#pragma once
#include <cmath>
#include <cstdint>
namespace going{
enum Surface{Turf,Track,Sand,Fibre,Strand,Gravel,Water,Mud};
struct Row{double grip[5],depth[5],half,loss[3],rut[3];};
constexpr Row table[]={
 {{1,.90,.77,.66,.57},{0,.06,.18,.34,.52},40, {.07,.15,.26},{.08,.24,.46}},
 {{1,.95,.80,.63,.50},{0,.04,.18,.42,.66},60, {.05,.10,.16},{.08,.18,.34}},
 {{1,1,1,.92,.80},    {0,0,.04,.20,.46},  50, {.12,.03,.10},{.34,.08,.30}},
 {{1,1,.99,.96,.91},  {0,0,.01,.04,.10},  160,{.04,.02,.05},{.10,.04,.10}},
 {{1,1,1,.97,.88},    {0,0,.02,.10,.26},  90, {.06,.02,.08},{.22,.05,.18}},
 {{1,.99,.96,.92,.88},{0,0,.01,.03,.06},  200,{.03,.04,.06},{.04,.05,.10}},
 {{1,.98,.94,.90,.86},{0,.04,.10,.16,.24},120,{.02,.05,.08},{.05,.10,.20}}
};
constexpr double high=2.4,low=.34,poach=1.6,least=.35,mud=.5;
// The head of the data, then the four lists one after the other.
struct Head{double base,path,bare,hilly,strand,routes,gates,waters,pools;};
constexpr int head=sizeof(Head)/8,room=16384;
static double data[room];
static const Head& h=*reinterpret_cast<const Head*>(data);
static struct{const double*route,*gate,*water,*pool;int routes,gates,waters,pools;}list;
constexpr int bunch=8;                      // so many pieces of the route share one box
static float boxes[room/3/bunch+1][4];
inline bool prepare(){
 const double n=h.routes+h.gates+h.waters+h.pools;
 if(!(n>=0&&n<=room-head)||h.routes<0||h.gates<0||h.waters<0||h.pools<0||!(h.base>=0&&h.base<Water&&h.path>=0&&h.path<Water))return false;
 list.routes=h.routes;list.gates=h.gates;list.waters=h.waters;list.pools=h.pools;
 list.route=data+head;list.gate=list.route+list.routes;list.water=list.gate+list.gates;list.pool=list.water+list.waters;
 for(int i=0;i<n;i++)if(!std::isfinite(data[head+i]))return false;
 for(int i=0,b=0;i+5<list.routes;i+=3*bunch,b++){
  float*q=boxes[b];q[0]=q[1]=1e9f;q[2]=q[3]=-1e9f;
  for(int k=i;k<=i+3*bunch&&k+2<list.routes;k+=3)for(int d=0;d<2;d++){q[d]=std::fmin(q[d],(float)list.route[k+d]);q[2+d]=std::fmax(q[2+d],(float)list.route[k+d]);}
 }
 return true;
}
inline double ease(double a,double b,double x){double t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);}
inline double wave(double u){double t=u*.15915494309189535;t=t-std::floor(t+.5);const double y=t*(8-16*(t<0?-t:t));return y*(.775+.225*(y<0?-y:y));}
inline double lie(double x,double v){return 2.7*wave(x*.016)*wave(v*.011+1.5707963267948966)+1.9*wave(v*.022)+.43*wave((x+v)*.045);}
inline double hash(int32_t i,int32_t j){
 uint32_t q=uint32_t(i)*374761393u+uint32_t(j)*668265263u;q=(q^q>>13)*1274126177u;return (q^q>>16)/4294967296.;
}
inline double patch(double x,double v){
 const double i=std::floor(x),j=std::floor(v),f=x-i,g=v-j,p=f*f*(3-2*f),q=g*g*(3-2*g),a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);
 return a+(b-a)*p+(c-a)*q+(a-b-c+d)*p*q;
}
struct Site{double path,water,hold,tread;};
struct Feel{double surface,grip,depth;};
inline Site site(double x,double v){
 const double own=.65*patch(x*.17,v*.17)+.35*patch(x*.61+9,v*.61+4);
 double hold=.45+.44*(own-.5),h0=0;const bool hilly=h.hilly!=0;
 if(hilly){
  h0=lie(x,v);const double around=.25*(lie(x+22,v)+lie(x-22,v)+lie(x,v+22)+lie(x,v-22));
  hold=hold-.07*h0+.55*(around-h0);
 }
 // Pieces of the route farther than three metres off change nothing.
 double best=1e12,turn=0;const double*R=list.route;
 for(int i=0,b=0;i+5<list.routes;i+=3*bunch,b++){
  const float*q=boxes[b];if(x<q[0]-4||x>q[2]+4||v<q[1]-4||v>q[3]+4)continue;
  for(int k=i;k<i+3*bunch&&k+5<list.routes;k+=3){
   const double ax=R[k],av=R[k+1],dx=R[k+3]-ax,dv=R[k+4]-av,l=dx*dx+dv*dv;double t=l>0?((x-ax)*dx+(v-av)*dv)/l:0;t=t<0?0:t>1?1:t;
   const double ex=x-ax-t*dx,ev=v-av-t*dv,d=ex*ex+ev*ev;if(d<best){best=d;turn=R[k+2]+t*(R[k+5]-R[k+2]);}
  }
 }
 const double ridden=1-ease(.8,8.5,best);double calm=1-ridden*(.26+.5*turn);
 const double*G=list.gate;for(int i=0;i<list.gates;i+=4){
  const double px=x-G[i],pv=v-G[i+1];if(px*px+pv*pv>196)continue;
  const double along=px*G[i+2]+pv*G[i+3],side=px*G[i+3]-pv*G[i+2],s=1-side*side/9;if(s<=0)continue;
  const double off=1-(along+2.2)*(along+2.2)/42,on=1-(along-2.6)*(along-2.6)/30;double k=off>on?off:on;if(k<=0)continue;
  k=k>.6?1-(1-k)*(1-k)*1.25:k*4/3;calm=calm*(1-.92*s*k);
 }
 double water=0,by=0;
 if(list.waters){
  const double*W=list.water;double d2=1e12,wide=1,level=0;
  for(int i=0;i+7<list.waters;i+=4){
   const double ax=W[i],av=W[i+1],dx=W[i+4]-ax,dv=W[i+5]-av,l=dx*dx+dv*dv;double t=((x-ax)*dx+(v-av)*dv)/l;t=t<0?0:t>1?1:t;
   const double ex=x-ax-t*dx,ev=v-av-t*dv,d=ex*ex+ev*ev;if(d<d2){d2=d;wide=W[i+2]+t*(W[i+6]-W[i+2]);level=W[i+3]+t*(W[i+7]-W[i+3]);}
  }
  const double out=(d2-wide*wide)/(2*wide);by=1-ease(-1,15,out);
  water=(1-ease(12,16,out))*ease(-.05,.05,level-h0);
 }
 const double*P=list.pool;for(int i=0;i<list.pools;i+=6){
  const double px=x-P[i],pv=v-P[i+1],along=px*P[i+2]+pv*P[i+3],side=px*P[i+3]-pv*P[i+2],e=side<0?-side:side;
  const double k=ease(-.3,.3,along)*(1-ease(P[i+5]-.3,P[i+5]+.3,along))*(1-ease(P[i+4]-.3,P[i+4]+.3,e));if(k>water)water=k;
  const double n=ease(-9,0,along)*(1-ease(P[i+5],P[i+5]+9,along))*(1-ease(P[i+4],P[i+4]+9,e));if(hilly&&n>by)by=n;
 }
 double path=h.bare*(1-ease(1.6,6.5,best))*(.55+.9*own);
 if(h.strand<1e5){path=ease(-34,-20,v-h.strand);by=ease(-30,-6,v-h.strand);water=ease(-.02,.02,-.16-h0)*path;}
 hold=hold+(1-hold)*by;hold=hold<0?0:hold>1?1:hold;path=path<0?0:path>1?1:path;
 return {path,water,hold,(1-calm)*(.8+.2*own)};
}
inline double five(const double*a,double w){const double u=w*4;const int i=u>=3?3:(int)std::floor(u);return a[i]+(a[i+1]-a[i])*(u-i);}
inline double three(const double*a,double w){return w<.5?a[0]+(a[1]-a[0])*w*2:a[1]+(a[2]-a[1])*(w*2-1);}
// wet: 0 dry, 1 can take no more. passes: horses that went round before.
inline Feel at(double x,double v,double wet,double passes){
 const Site s=site(x,v);const double r=wet<0?0:wet>1?1:wet,w=r/(r+(1-r)*(high+(low-high)*s.hold)),n=(passes>0?passes:0)*s.tread*(1+poach*w);
 double lost=0,depth=0;
 const auto add=[&](const Row&row,double share){const double worn=n/(n+row.half);lost+=share*(1-five(row.grip,w)+worn*three(row.loss,w));depth+=share*(five(row.depth,w)+worn*three(row.rut,w));};
 const int base=h.base,path=h.path;const double dry=1-s.water;add(table[base],dry*(1-s.path));add(table[path],dry*s.path);add(table[Water],s.water);
 double grip=1-lost;grip=grip<least?least:grip>1?1:grip;depth=depth<0?0:depth>1?1:depth;
 const int main=s.water>.5?Water:s.path>.5?path:base;
 return {double(depth>mud&&(main==Turf||main==Track)?Mud:main),grip,depth};
}
}
