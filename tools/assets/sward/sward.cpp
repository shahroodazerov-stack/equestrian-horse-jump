// A piece of mown show grass, grown leaf by leaf and looked at from straight above. It is a tile: whatever leaves it on
// one side comes in on the other. What the shader needs to know about the leaf that lies on top at each point is written
// out as plain floats, 8 to a point: tone, hue, height, openness, lean x, lean z, dead, cover.
//   g++ -O2 -o sward sward.cpp && ./sward OUT.raw SIDE METRES SEED
// Every number is taken from a lawn: 36,000 leaves on a square metre, cut at 45 mm, 2 to 4 mm wide.
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <algorithm>
using namespace std;
struct Dice{uint64_t s;double operator()(){s^=s<<13;s^=s>>7;s^=s<<17;return double(s>>11)/9007199254740992.0;}};
// Soft noise that repeats after `n` cells over the tile.
struct Field{int n;vector<float> v;Field(int n,Dice&d):n(n),v(n*n){for(auto&x:v)x=float(d());}
 float at(double u,double w)const{u*=n;w*=n;int i=int(floor(u)),j=int(floor(w));double a=u-i,b=w-j;a=a*a*(3-2*a);b=b*b*(3-2*b);auto q=[&](int x,int y){return v[((y%n+n)%n)*n+(x%n+n)%n];};
  return float((q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b);}};
int main(int c,char**a){
 if(c<5)return 1;
 const int N=atoi(a[2]);const double L=atof(a[3]);Dice d{uint64_t(atoi(a[4]))*2654435761u+88172645463325252ull};for(int i=0;i<20;i++)d();
 vector<float> H(N*N,-1),out(size_t(N)*N*8,0);
 Field wide(5,d),wide2(6,d),mid(13,d),mid2(14,d),small(31,d),small2(33,d),high(9,d),high2(23,d),tint(7,d),tint2(19,d),thin(11,d),dry(8,d);
 auto put=[&](double x,double z,double y,double tone,double hue,double lx,double lz,double dead){
  int i=int(floor(x/L*N)),j=int(floor(z/L*N));i=(i%N+N)%N;j=(j%N+N)%N;size_t k=size_t(j)*N+i;if(y<=H[k])return;H[k]=float(y);float*o=&out[k*8];
  o[0]=float(tone);o[1]=float(hue);o[2]=float(y);o[4]=float(lx);o[5]=float(lz);o[6]=float(dead);o[7]=1;};
 const double cut=.045,px=L/N;
 for(size_t k=0;k<H.size();k++){out[k*8]=.42f;out[k*8+1]=.86f;}
 // The litter at the bottom: old leaves and cut ends, lying flat every way.
 for(long n=long(L*L*9000);n--;){double x=d()*L,z=d()*L,t=d()*6.2832,l=.012+.03*d(),w=.0012+.0012*d(),y=.001+.006*d(),tone=.45+.5*d(),h=.6+.4*d();for(double s=0;s<l;s+=px*.6)for(double u=-w/2;u<=w/2;u+=px*.6)put(x+cos(t)*s-sin(t)*u,z+sin(t)*s+cos(t)*u,y,tone,h,0,0,1);}
 long n=long(L*L*36000);
 for(long b=0;b<n;b++){
  double x=d()*L,z=d()*L,u=x/L,w=z/L;
  // Fewer leaves here and there, and none at all in a few places.
  if(d()>.62+.60*thin.at(u,w))continue;
  // Neighbours lean the same way: hoof, wheel and wind have combed them in tufts as large as a hand.
  double gx=(wide.at(u,w)-.5)*.55+(mid.at(u,w)-.5)*.75+(small.at(u,w)-.5)*.75,gz=(wide2.at(u,w)-.5)*.55+(mid2.at(u,w)-.5)*.75+(small2.at(u,w)-.5)*.75;
  double own=d()*6.2832,k=.95*sqrt(d());gx+=k*cos(own);gz+=k*sin(own);double g=min(1.25,hypot(gx,gz)*.95+.06),dir=atan2(gz,gx);
  double grown=cut*(.72+.42*high.at(u,w)+.30*high2.at(u,w))*(.80+.32*d()),len=min(grown/max(.35,cos(g*.8)),.085)*(.75+.3*d()),wid=.0019+.0019*d();
  bool young=d()<.45,dead=d()<.030+.11*pow(max(0.,dry.at(u,w)-.55)/.45,1.5);if(d()<.02)len*=1.35;
  double hue=dead?.86+.14*d():.30+.34*(tint.at(u,w)-.5)+.26*(tint2.at(u,w)-.5)+.30*(d()-.5)+(young?-.05:.05),tone=(dead?1.15:.80+.34*d()+.10*(tint2.at(u,w)-.5));
  double X=x,Z=z,Y=0,step=px*.55;int m=max(2,int(len/step));
  // It rises steeply and bows over. The upper face is a shallow gutter with a rib.
  for(int s=0;s<m;s++){
   double t=double(s)/m,A=min(1.5,g*(.45+.85*t)),sa=sin(A),ca=cos(A);X+=sa*cos(dir)*step;Z+=sa*sin(dir)*step;Y+=ca*step;
   double W=wid*(t<.75||!young?1:1-.8*(t-.75)/.25)*(.7+.3*min(1.,t*5)),nx=-sin(dir),nz=cos(dir);
   for(double e=-W/2;e<=W/2;e+=px*.55){double f=fabs(e)/(W/2+1e-9);put(X+nx*e,Z+nz*e,Y+.0002*f,tone*(.90+.13*f-.10*(f<.16))*(young?1:t>.96?1.25:1),hue,sa*cos(dir),sa*sin(dir),dead);}
  }
 }
 for(auto&h:H)h=max(h,0.f);
 // How much of the sky each point still sees: the leaves around it, near and a little farther, against its own height.
 auto blur=[&](const vector<float>&s,int r){vector<float> t(N*N),q(N*N);for(int j=0;j<N;j++){double m=0;for(int i=-r;i<=r;i++)m+=s[j*N+(i%N+N)%N];for(int i=0;i<N;i++){t[j*N+i]=float(m/(2*r+1));m+=s[j*N+(i+r+1)%N]-s[j*N+((i-r)%N+N)%N];}}
  for(int i=0;i<N;i++){double m=0;for(int j=-r;j<=r;j++)m+=t[((j%N+N)%N)*N+i];for(int j=0;j<N;j++){q[j*N+i]=float(m/(2*r+1));m+=t[((j+r+1)%N)*N+i]-t[(((j-r)%N+N)%N)*N+i];}}return q;};
 int r1=max(1,int(.004/px)),r2=max(2,int(.011/px)),r3=max(3,int(.030/px));auto b1=blur(blur(H,r1),r1),b2=blur(blur(H,r2),r2),b3=blur(blur(H,r3),r3);
 for(size_t k=0;k<H.size();k++){double o=.66+(H[k]-b1[k])*13+(H[k]-b2[k])*11+(H[k]-b3[k])*6;out[k*8+3]=float(o>.3?min(1.,o):.10+.20*exp((o-.3)*4));out[k*8+2]=H[k];}
 FILE*f=fopen(a[1],"wb");fwrite(out.data(),4,out.size(),f);fclose(f);
}
