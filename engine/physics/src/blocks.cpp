#include "physics/field/blocks.h"
namespace eq::phys{
void Blocks::begin(f32 x0,f32 z0,f32 x1,f32 z1){
 x=x0;z=z0;wide=(i32)within((x1-x0)/cell+.999f,1.f,400.f);deep=(i32)within((z1-z0)/cell+.999f,1.f,400.f);high.clear();for(i32 i=0;i<wide*deep;i++)high.push(0);
}
void Blocks::surface(V3 a,V3 b,V3 c){
 if(most(a.y,most(b.y,c.y))<low)return;
 // Places so close together that no square is passed over.
 const auto flat=[](V3 v){return root(v.x*v.x+v.z*v.z);};const f32 l=most(flat(b-a),most(flat(c-a),flat(c-b)));const i32 n=1+(i32)least(l/(.5f*cell),900.f);const f32 one=1/(f32)n;
 for(i32 i=0;i<=n;i++)for(i32 j=0;j<=n-i;j++){const V3 p=a+(b-a)*((f32)i*one)+(c-a)*((f32)j*one);const f32 u=(p.x-x)/cell,v=(p.z-z)/cell;if(u<0||v<0||u>=(f32)wide||v>=(f32)deep)continue;f32&h=high[(u32)((i32)v*wide+(i32)u)];h=most(h,p.y);}
}
i32 Blocks::finish(Fitted*out,i32 room){
 const i32 W=wide+1;done.clear();for(i32 i=0;i<wide*deep;i++)done.push(0);sum.clear();for(i32 i=0;i<W*(deep+1);i++)sum.push(0);run.clear();for(i32 i=0;i<wide;i++)run.push(0);
 f32 top=0;for(f32&h:high){if(h<low)h=0;top=most(top,h);}const i32 levels=(i32)(top/fine+.5f);i32 n=0;
 while(n<room){
  // For each height: the block of this height that adds the most.
  f32 best=.0015f;i32 b0=0,b1=0,b2=0,b3=0,bl=0;// cubic metres: about a brick
  for(i32 l=levels;l>0;l--){
   const f32 y=(f32)l*fine;const auto fits=[&](i32 k){return high[(u32)k]>=y-off;};
   for(i32 j=0;j<deep;j++){f32 line=0;for(i32 i=0;i<wide;i++){const i32 k=j*wide+i;line+=most(0.f,least(y,high[(u32)k])-done[(u32)k]);sum[(u32)((j+1)*W+i+1)]=sum[(u32)(j*W+i+1)]+line;}}
   for(i32&r:run)r=0;
   for(i32 j=0;j<deep;j++){
    for(i32 i=0;i<wide;i++)run[(u32)i]=fits(j*wide+i)?run[(u32)i]+1:0;
    // Every block that ends in this row and cannot grow to a side. The rows are short, so each column looks for itself.
    for(i32 i=0;i<wide;i++){const i32 r=run[(u32)i];if(!r||(i&&run[(u32)i-1]==r))continue;i32 a=i,b=i;while(a>0&&run[(u32)a-1]>=r)a--;while(b+1<wide&&run[(u32)b+1]>=r)b++;
     const i32 t=j-r+1;const f32 add=(sum[(u32)((j+1)*W+b+1)]-sum[(u32)(t*W+b+1)]-sum[(u32)((j+1)*W+a)]+sum[(u32)(t*W+a)])*cell*cell;
     if(add>best+1e-6f){best=add;b0=a;b1=b;b2=t;b3=j;bl=l;}}
   }
  }
  if(!bl)break;const f32 y=(f32)bl*fine;for(i32 j=b2;j<=b3;j++)for(i32 i=b0;i<=b1;i++){f32&d=done[(u32)(j*wide+i)];d=most(d,y);}
  out[n++]={x+.5f*cell*(f32)(b0+b1+1),z+.5f*cell*(f32)(b2+b3+1),.5f*cell*(f32)(b1-b0+1),.5f*cell*(f32)(b3-b2+1),y};
 }
 i32 all=0,bad=0;for(i32 k=0;k<wide*deep;k++){if(high[(u32)k]<=0&&done[(u32)k]<=0)continue;all++;bad+=positive(high[(u32)k]-done[(u32)k])>off+fine;}wrong_=all?(f32)bad/(f32)all:0;return n;
}
}
