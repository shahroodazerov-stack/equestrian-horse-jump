// The search behind draw.ts: the same rules as judge() there, a hundred times as fast.
// It reads a ring and the lines of a course as numbers and writes where they lie.
// draw.ts judges the answer again, so a difference between the two would show.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <vector>
using namespace std;
constexpr double pi=M_PI,every=1.5;
static double half_,north,target,startX;static uint32_t seed;
double over(double);
// A ring that is no rectangle comes with the corners of its rail. How far a point lies inside of it
// is worked out once for every half metre. In such a ring a horse comes nearer to the rail and turns shorter.
static vector<double> field_;static constexpr int fw=280,fh=400;static bool drawn_=false;static double least_=10,leave_=7,meet_=11,more_=13.5,out_=4.5,in_=6,half_wing=3.1,once_=4.7,apart_=7.6,clear_=1.9;static vector<double> middle_;
static double room(double x,double y){double u=(x+70)*2,v=(y+80)*2;int i=max(0,min(fw-2,(int)u)),j=max(0,min(fh-2,(int)v));double a=u-i,b=v-j;const double*q=&field_[j*fw+i];return (q[0]*(1-a)+q[1]*a)*(1-b)+(q[fw]*(1-a)+q[fw+1]*a)*b;}
static void measure(const vector<double>&c,const vector<double>&keep){int n=c.size()/2;field_.resize(fw*fh);for(int j=0;j<fh;j++)for(int i=0;i<fw;i++){double x=i*.5-70,y=j*.5-80,d=1e9;bool in=false;for(int k=0,m=n-1;k<n;m=k++){double ax=c[2*m],ay=c[2*m+1],bx=c[2*k],by=c[2*k+1],ex=bx-ax,ey=by-ay,t=max(0.,min(1.,((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey)));d=min(d,hypot(x-ax-t*ex,y-ay-t*ey));if((ay>y)!=(by>y)&&x<ax+ex*(y-ay)/ey)in=!in;}d=in?d:-d;for(size_t k=0;k+2<keep.size();k+=3)d=min(d,hypot(x-keep[k],y-keep[k+1])-keep[k+2]);field_[j*fw+i]=d;}
 for(int j=0;j<fh;j++){double lo=0,hi=0;bool any=false;for(int i=0;i<fw;i++)if(field_[j*fw+i]>0){double x=i*.5-70;if(!any)lo=x;hi=x;any=true;}middle_.push_back((lo+hi)/2);}}
static double beyond(double x,double y,double m,double south){return drawn_?over(m+(m>2?.2:1)-room(x,y)):over(fabs(x)-(half_-m))+over(y-(north-m))+over(-south-y);}
static double centre(double y){return drawn_?middle_[max(0,min(fh-1,(int)((y+80)*2)))]:0;}
static double rnd(){seed=seed*1664525u+1013904223u;uint32_t x=seed;x^=x>>15;x*=2246822519u;x^=x>>13;return x/4294967296.;}
static int pm(){return rnd()<.5?-1:1;}
struct Row{int n,bend,part;double arc,along[6],deep[6];int num[6];double least,most;};
static vector<Row> rows;
struct Line{double x,y,a,r;int h,k;};
struct Pt{double x,y;};
struct Gate{double x,y,dx,dy,l;int at,num;};
struct Way{Pt p[900];int n=0;Gate g[32];int m=0;double metres=0,turned=0,left=0,right=0;double gap[16];int upto[16];};
static double turnIn(double a){a=fmod(a,2*pi);return a<0?a+2*pi:a;}
static bool between(double x0,double y0,double a0,double x1,double y1,double a1,double r,int s,int e,double&first,double&run,double&a,double&last){
 double cx=x0-s*r*sin(a0),cy=y0+s*r*cos(a0),ex=x1-e*r*sin(a1),ey=y1+e*r*cos(a1),d=hypot(cx-ex,cy-ey),bear=atan2(ey-cy,ex-cx);a=bear;run=d;
 if(s!=e){if(d<2*r)return false;run=sqrt(d*d-4*r*r);a=bear+s*asin(2*r/d);}
 first=turnIn(s*(a-a0));last=turnIn(e*(a1-a));return first<=1.75*pi&&last<=1.75*pi;}
static void straight(Way&w,double x,double y,double a,double m){int n=max(1,(int)ceil(m/every));for(int i=1;i<=n;i++)w.p[w.n++]={x+cos(a)*m*i/n,y+sin(a)*m*i/n};w.metres+=m;}
static void bow(Way&w,double x,double y,double a,double r,int s,double sweep){int n=(int)ceil(sweep*r/every);for(int i=1;i<=n;i++){double b=a+s*sweep*i/n;w.p[w.n++]={x+r*s*(sin(b)-sin(a)),y-r*s*(cos(b)-cos(a))};}w.metres+=sweep*r;(s>0?w.left:w.right)+=sweep;}
// Asked for by hand, SNAKE=5: the curve to the sixth line bends the other way than the one before it.
static const int snake=getenv("SNAKE")?atoi(getenv("SNAKE")):-1;
// A line that a curve joins to the one before has its place from there.
static void settle(vector<Line>&l,int i){const Row&q=rows[i];if(!q.bend)return;const Line&b=l[i-1];const Row&o=rows[i-1];double m=o.along[o.n-1]+o.deep[o.n-1]+out_,x=b.x+cos(b.a)*m,y=b.y+sin(b.a)*m;Line&t=l[i];if(i==snake)t.h=-b.h;int s=t.h;t.a=b.a+s*q.arc/t.r;x+=t.r*s*(sin(t.a)-sin(b.a));y-=t.r*s*(cos(t.a)-cos(b.a));t.x=x+in_*cos(t.a);t.y=y+in_*sin(t.a);}
static bool extend(Way&w,const vector<Line>&l,int i){
 const Row&q=rows[i];const Line&t=l[i];double before=w.metres;
 if(!i){w.n=0;w.m=0;w.metres=w.left=w.right=0;w.p[w.n++]={t.x,-47};straight(w,t.x,-47,pi/2,t.y+47);}
 else{const Line&b=l[i-1];const Row&o=rows[i-1];double out=(q.bend?out_:leave_)+o.deep[o.n-1],m=o.along[o.n-1],into=q.bend?in_:q.part?more_:meet_;double x=b.x+cos(b.a)*m,y=b.y+sin(b.a)*m;
  if(q.bend){straight(w,x,y,b.a,out);x+=cos(b.a)*out;y+=sin(b.a)*out;bow(w,x,y,b.a,t.r,t.h,q.arc/t.r);}
  else{double x0=x+cos(b.a)*out,y0=y+sin(b.a)*out,x1=t.x-cos(t.a)*into,y1=t.y-sin(t.a)*into,f,run,a,e;if(!between(x0,y0,b.a,x1,y1,t.a,t.r,t.h,t.k,f,run,a,e))return false;
   straight(w,x,y,b.a,out);bow(w,x0,y0,b.a,t.r,t.h,f);x0+=t.r*t.h*(sin(a)-sin(b.a));y0-=t.r*t.h*(cos(a)-cos(b.a));straight(w,x0,y0,a,run);x0+=cos(a)*run;y0+=sin(a)*run;bow(w,x0,y0,a,t.r,t.k,e);}
  straight(w,t.x-cos(t.a)*into,t.y-sin(t.a)*into,t.a,into);w.gap[i]=w.metres-before-o.deep[o.n-1];}
 if(!i)w.gap[0]=w.metres;
 for(int k=0;k<q.n;k++){if(k)straight(w,t.x+cos(t.a)*q.along[k-1],t.y+sin(t.a)*q.along[k-1],t.a,q.along[k]-q.along[k-1]);w.g[w.m++]={t.x+cos(t.a)*q.along[k],t.y+sin(t.a)*q.along[k],cos(t.a),sin(t.a),q.deep[k],w.n-1,q.num[k]};}
 w.upto[i]=w.n;return w.n<820;}
static void finish(Way&w,const vector<Line>&l){const Line&t=l.back();const Row&q=rows.back();straight(w,t.x+cos(t.a)*q.along[q.n-1],t.y+sin(t.a)*q.along[q.n-1],t.a,16);}
double over(double x){return x>0?x:0;}
static double railAt(const Way&w,int from){double s=0;for(int i=from;i<w.n;i++){s+=beyond(w.p[i].x,w.p[i].y,3.4,55);}return 60*every*s;}
static double pass(const Way&w,const Gate&g,int from,int to){
 int n=0;bool in=false;double b=0;const double reach=6/every+g.l*2;
 for(int k=from;k<to;k++){double x=w.p[k].x-g.x,y=w.p[k].y-g.y,h=x*x+y*y;if(h>49){in=false;continue;}if(h<once_*once_){if(!in)n++;in=true;}else in=false;
  if(abs(k-g.at)<reach)continue;double u=over(fabs(x*g.dy-y*g.dx)-half_wing),v=x*g.dx+y*g.dy;b+=over(clear_-sqrt(u*u+v*v));}
 return 30*every*b+220.*n;}
static double stands(const Way&w,int i){const Gate&g=w.g[i];double c=0;for(int s:{-1,1}){double x=g.x+s*half_wing*g.dy,y=g.y-s*half_wing*g.dx;c+=200*beyond(x,y,.8,56);}
 for(int j=0;j<i;j++)if(w.g[j].num!=g.num)c+=60*over(apart_-hypot(g.x-w.g[j].x,g.y-w.g[j].y));return drawn_?c:c+8*over(min(11-fabs(g.x),g.y-(north-10)));}
static double join(const Way&w,const vector<Line>&l,int i){double m=w.gap[i];const Row&q=rows[i];
 if(!i)return 10*over(fabs(l[0].x-startX)-5)+5*over(q.least-m)+3*over(m-q.most);
 if(q.bend)return 9*over(least_+3-l[i].r)+60*over(.5-q.arc/l[i].r);
 // A way that is meant to be short or long has to be that, any other is no longer than it must be.
 if(q.most<43||q.least>27)return 6*over(m-q.most)+(q.least>27?6:20)*over(q.least-m)+10*over((q.most<30?least_+.2:least_+1)-l[i].r);
 return 1.2*over(m-43)+4*over(m-56)+20*over(27-m)+10*over(least_+1-l[i].r);}
static const int up=getenv("UP")?atoi(getenv("UP")):-1;
static double whole(const vector<Line>&l){
 static Way w;for(size_t i=0;i<l.size();i++)if(!extend(w,l,i))return 1e9;finish(w,l);
 double c=railAt(w,0);for(int i=0;i<w.m;i++)c+=stands(w,i)+pass(w,w.g[i],0,w.n)-220;for(size_t i=0;i<l.size();i++)c+=join(w,l,i);
 c+=5*over(fabs(w.right-w.left)-2*pi)+3*over(w.right+w.left-rows.size()*2.3)+.8*over(fabs(w.metres-target)-6);
 double x=w.p[w.n-1].x,y=w.p[w.n-1].y,u=cos(l.back().a),v=sin(l.back().a);c+=30*beyond(x+(drawn_?9:14)*u,y+(drawn_?9:14)*v,2,57);
 // Asked for by hand, UP=2: the third line looks up the ring, towards what the place is known
 // for, and nothing stands behind the finish where he pulls up.
 if(up>=0){c+=400*over(.9-sin(l[up].a));for(int i=0;i<w.m-1;i++){double p=(w.g[i].x-x)*u+(w.g[i].y-y)*v,q=fabs((w.g[i].x-x)*v-(w.g[i].y-y)*u);if(p>-8&&p<20)c+=15*over(6-q);}}
 int cells[6]={};for(int i=0;i<w.m;i++)cells[(w.g[i].x>centre(w.g[i].y)?3:0)+min(2,max(0,(int)floor((w.g[i].y+54)/(north+54)*3)))]++;for(int n:cells)c+=7*over(1.5-n)+2*over(n-5.);return c;}
static void hands(vector<Line>&l,int i){if(!i||rows[i].bend)return;const Row&o=rows[i-1],&q=rows[i];const Line&b=l[i-1];Line&t=l[i];double out=o.along[o.n-1]+o.deep[o.n-1]+leave_,into=q.part?more_:meet_,least=1e9;int bh=t.h,bk=t.k;
 for(int s:{1,-1})for(int e:{1,-1}){double f,r,a,z;if(between(b.x+cos(b.a)*out,b.y+sin(b.a)*out,b.a,t.x-cos(t.a)*into,t.y-sin(t.a)*into,t.a,t.r,s,e,f,r,a,z)&&(f+z)*t.r+r<least){least=(f+z)*t.r+r;bh=s;bk=e;}}t.h=bh;t.k=bk;}
static void follow(vector<Line>&l,int i){if(!i||rows[i].bend)return;const Row&o=rows[i-1],&q=rows[i];const Line b=l[i-1];Line&t=l[i];t.r=least_+.5+rnd()*2.5;int h=pm();double th=(55+rnd()*165)*pi/180,out=leave_+rnd()*6+o.along[o.n-1]+o.deep[o.n-1],go=(q.part?more_:meet_)+rnd()*6;t.a=b.a+h*th;t.h=t.k=h;
 t.x=b.x+out*cos(b.a)+t.r*h*(sin(t.a)-sin(b.a))+go*cos(t.a);t.y=b.y+out*sin(b.a)-t.r*h*(cos(t.a)-cos(b.a))+go*sin(t.a);hands(l,i);}
int main(int c,char**v){
 int n;seed=atoi(v[1])*7919+17;int width=atoi(v[2]),tries=atoi(v[3]);if(scanf("%lf%lf%lf%lf%d",&half_,&north,&target,&startX,&n)!=5)return 1;rows.resize(n);
 {int k;if(scanf("%d",&k)!=1)return 1;if(k){vector<double> c_(2*k);for(double&q:c_)if(scanf("%lf",&q)!=1)return 1;int h;if(scanf("%d",&h)!=1)return 1;vector<double> k_(3*h);for(double&q:k_)if(scanf("%lf",&q)!=1)return 1;measure(c_,k_);drawn_=true;}int f;if(scanf("%d",&f)!=1)return 1;if(f){least_=9.2;leave_=4.4;meet_=7.6;more_=9;out_=3.6;in_=5;half_wing=2.7;once_=2.6;apart_=6.2;clear_=1.3;}}
 for(auto&q:rows){if(scanf("%d%d%d%lf%lf%lf",&q.n,&q.bend,&q.part,&q.arc,&q.least,&q.most)!=6)return 1;for(int k=0;k<q.n;k++)if(scanf("%lf%lf%d",&q.along[k],&q.deep[k],&q.num[k])!=3)return 1;}
 struct Try{vector<Line> l;Way w;double c,z;};vector<Try> row(1);row[0].c=0;row[0].l.assign(n,{0,0,0,12,1,1});
 for(int i=0;i<n;i++){vector<Try> next;next.reserve(width*3);double bar=1e18;
  for(auto&o:row)for(int k=0;k<(i?120:width*2);k++){static Way w;static vector<Line> l;l=o.l;if(i)w=o.w;
   if(!i)l[0]={startX-5+rnd()*10,-47+rows[0].least+rnd()*(rows[0].most-rows[0].least),pi/2,12,1,1};else if(rows[i].bend){l[i].r=least_+3+rnd()*(rows[i].bend>5?12:7);l[i].h=pm();settle(l,i);}else follow(l,i);
   {const Line&t=l[i];double m=rows[i].along[rows[i].n-1]+3;if(beyond(t.x,t.y,3,55)>0||beyond(t.x+m*cos(t.a),t.y+m*sin(t.a),3,55)>0)continue;}
   if(i==up&&sin(l[i].a)<.8)continue;
   int was=i?w.n:0,had=i?w.m:0;if(!extend(w,l,i))continue;double cost=o.c+railAt(w,was)+join(w,l,i);
   for(int j=0;j<had;j++)cost+=pass(w,w.g[j],was,w.n);for(int j=had;j<w.m;j++)cost+=stands(w,j)+pass(w,w.g[j],0,w.n)-220;
   // Fences ask for a little luck, so that the beginnings stay different.
   double z=cost+rnd()*30;if(z>bar)continue;next.push_back({l,w,cost,z});
   if((int)next.size()>=width*3){nth_element(next.begin(),next.begin()+width,next.end(),[](auto&a,auto&b){return a.z<b.z;});next.resize(width);bar=0;for(auto&q:next)bar=max(bar,q.z);}}
  sort(next.begin(),next.end(),[](auto&a,auto&b){return a.z<b.z;});if((int)next.size()>width)next.resize(width);row.swap(next);if(row.empty())return 2;}
 // The best dozen are moved about until nothing gets better.
 vector<pair<double,vector<Line>>> best;for(auto&q:row)best.push_back({whole(q.l),q.l});sort(best.begin(),best.end(),[](auto&a,auto&b){return a.first<b.first;});if(best.size()>12)best.resize(12);
 for(auto&[least,top]:best){auto now=top;double is=least;
  for(int i=0;i<tries;i++){double t=double(i)/tries,heat=25*pow(.004,t),big=.03+.5*pow(1-t,1.5),what=rnd();auto q=now;int k=rnd()*n,to=k+1;
   if(what<.5){double u=(rnd()-.5)*12*big,w=(rnd()-.5)*12*big;if(what<.12)to=min(n,k+2);for(int m=k;m<to;m++)q[m].x+=u,q[m].y+=w;}
   else if(what<.78)q[k].a+=(rnd()-.5)*big;else if(what<.92)q[k].r=min(rows[k].bend?30.:16.,max(least_,q[k].r+(rnd()-.5)*8*big));else if(rows[k].bend)q[k].h*=-1;else if(t<.4)follow(q,k);
   q[0].a=pi/2;q[0].y=min(rows[0].most-47,max(rows[0].least-48,q[0].y));for(int m=max(1,k);m<min(n,to+2);m++){settle(q,m);hands(q,m);}
   double z=whole(q);if(z<is||rnd()<exp((is-z)/heat)){now=q;is=z;if(z<least){least=z;top=q;}}}}
 sort(best.begin(),best.end(),[](auto&a,auto&b){return a.first<b.first;});
 for(size_t b=0;b<best.size()&&b<3;b++){printf("%.3f",best[b].first);for(auto&t:best[b].second)printf(" %.4f %.4f %.5f %.4f %d %d",t.x,t.y,90-t.a*180/pi,t.r,t.h,t.k);puts("");}
}
