// The ground the physics stands on: numbers, asserts, a block allocator. Nothing here or above it
// calls the operating system, the C library or anything that may round differently on another
// computer. A ride must replay bit for bit in a browser, in the desktop program and in the tests,
// so the only sums are + - * / and the square root, which IEEE 754 fixes, in the order written.
//
// Metres, kilograms, seconds, newtons, radians. Right handed: x to the right, y up, z towards the
// viewer. A course in the game counts v ahead, and v = -z.
#pragma once
#include <cstddef>
#include <cstdint>
#include <new>
#if defined(__SSE2__)
#include <emmintrin.h>
#elif defined(__wasm_simd128__)
#include <wasm_simd128.h>
#elif defined(__ARM_NEON)
#include <arm_neon.h>
#endif

#if !defined(EQ_PHYS_CHECK)
#define EQ_PHYS_CHECK 0
#endif
#if EQ_PHYS_CHECK
#define EQ_ASSERT(x) do{if(!(x))__builtin_trap();}while(0)
#else
#define EQ_ASSERT(x) do{}while(0)
#endif
#define EQ_INLINE inline __attribute__((always_inline))

namespace eq::phys{
using u8=uint8_t;using u16=uint16_t;using u32=uint32_t;using u64=uint64_t;
using i8=int8_t;using i16=int16_t;using i32=int32_t;using i64=int64_t;
using f32=float;

constexpr f32 pi=3.14159265358979f,tau=6.28318530717959f,huge=1e30f,tiny=1e-12f;
constexpr i32 none=-1;

EQ_INLINE f32 root(f32 x){return __builtin_sqrtf(x);}
// Of two, by comparison and not by fmin: what a NaN or a signed zero does is then the same everywhere.
template<class T>EQ_INLINE constexpr T least(T a,T b){return a<b?a:b;}
template<class T>EQ_INLINE constexpr T most(T a,T b){return a>b?a:b;}
template<class T>EQ_INLINE constexpr T within(T x,T lo,T hi){return x<lo?lo:x>hi?hi:x;}
EQ_INLINE constexpr f32 positive(f32 x){return x<0?-x:x;}
EQ_INLINE constexpr f32 square(f32 x){return x*x;}
EQ_INLINE constexpr f32 mix(f32 a,f32 b,f32 t){return a+(b-a)*t;}
EQ_INLINE constexpr f32 smooth(f32 a,f32 b,f32 x){const f32 t=within((x-a)/(b-a),0.f,1.f);return t*t*(3-2*t);}
EQ_INLINE bool finite(f32 x){u32 b;__builtin_memcpy(&b,&x,4);return (b&0x7f800000u)!=0x7f800000u;}
template<class T>EQ_INLINE void swap(T&a,T&b){const T t=a;a=b;b=t;}

// Sine and cosine, good to about 2e-7, for |a| below some ten thousand radians.
struct SinCos{f32 s,c;};
inline SinCos sincos(f32 a){
 const f32 k=a*0.6366197723675814f;const i32 q=(i32)(k+(k<0?-.5f:.5f));const f32 n=(f32)q;
 // Pi/2 in three pieces, so that the difference keeps its bits.
 const f32 r=((a-n*1.5703125f)-n*4.837512969970703125e-4f)-n*7.549789948768648e-8f,z=r*r;
 const f32 s=r+r*z*(-1.6666654611e-1f+z*(8.3321608736e-3f+z*-1.9515295891e-4f));
 const f32 c=1-.5f*z+z*z*(4.166664568298827e-2f+z*(-1.388731625493765e-3f+z*2.443315711809948e-5f));
 switch(q&3){case 0:return {s,c};case 1:return {c,-s};case 2:return {-s,-c};default:return {-c,s};}
}
inline f32 sine(f32 a){return sincos(a).s;}
inline f32 cosine(f32 a){return sincos(a).c;}
inline f32 arctan(f32 y,f32 x){
 const f32 ax=positive(x),ay=positive(y);if(ax==0&&ay==0)return 0;
 const bool steep=ay>ax;f32 t=steep?ax/ay:ay/ax,base=0;
 if(t>.4142135623730950f){base=.785398163397448f;t=(t-1)/(t+1);}
 const f32 z=t*t;f32 r=base+t+t*z*(-3.33329491539e-1f+z*(1.99777106478e-1f+z*(-1.38776856032e-1f+z*8.05374449538e-2f)));
 if(steep)r=1.570796326794897f-r;if(x<0)r=pi-r;return y<0?-r:r;
}
inline f32 arcsin(f32 x){x=within(x,-1.f,1.f);return arctan(x,root(most(0.f,1-x*x)));}
inline f32 arccos(f32 x){x=within(x,-1.f,1.f);return arctan(root(most(0.f,1-x*x)),x);}
// e to the x, good to about 1e-7 of itself. The ground needs it: soil hardens and shears by it.
inline f32 power_e(f32 x){
 if(x<-87)return 0;if(x>88)x=88;
 const f32 k=x*1.44269504088896341f;const i32 n=(i32)(k+(k<0?-.5f:.5f));const f32 r=(x-(f32)n*.693359375f)+(f32)n*2.12194440e-4f;
 const f32 y=1+r*(1+r*(.5f+r*(1.6666665459e-1f+r*(4.1665795894e-2f+r*(8.3334519073e-3f+r*1.3981999507e-3f)))));
 const u32 b=(u32)(n+127)<<23;f32 s;__builtin_memcpy(&s,&b,4);return y*s;
}
inline f32 log_e(f32 x){
 if(!(x>0))return -huge;
 u32 b;__builtin_memcpy(&b,&x,4);i32 e=(i32)(b>>23)-126;b=(b&0x7fffffu)|0x3f000000u;f32 m;__builtin_memcpy(&m,&b,4);
 if(m<.707106781186547524f){e--;m=m+m-1;}else m-=1;
 const f32 z=m*m;f32 y=m*z*(3.3333331174e-1f+m*(-2.4999993993e-1f+m*(2.0000714765e-1f+m*(-1.6668057665e-1f+m*(1.4249322787e-1f+m*(-1.2420140846e-1f+m*(1.1676998740e-1f+m*(-1.1514610310e-1f+m*7.0376836292e-2f))))))));
 const f32 fe=(f32)e;y+=fe*-2.12194440e-4f;y-=.5f*z;return m+y+fe*.693359375f;
}
inline f32 power(f32 x,f32 y){return x<=0?0:power_e(y*log_e(x));}

// A small generator with a seed, for tests and for things that may differ from fence to fence.
struct Chance{
 u32 s;explicit constexpr Chance(u32 seed=1):s(seed?seed:0x9e3779b9u){}
 constexpr u32 next(){s^=s<<13;s^=s>>17;s^=s<<5;return s;}
 constexpr f32 unit(){return (f32)(next()>>8)*(1.f/16777216);}
 constexpr f32 between(f32 a,f32 b){return a+(b-a)*unit();}
 constexpr i32 below(i32 n){return (i32)(((u64)next()*(u64)n)>>32);}
};
// FNV-1a over plain memory: two worlds with the same sum are the same world.
inline u64 digest(const void*p,size_t n,u64 h=1469598103934665603ull){const u8*b=(const u8*)p;for(size_t i=0;i<n;i++){h^=b[i];h*=1099511628211ull;}return h;}

// One block of memory that is only ever given out from the front. A world asks for all it will
// need when it is made. Everything in it points by index, so a snapshot is a copy of the block.
struct Block{
 u8*base=nullptr;size_t size=0,used=0;bool failed=false;
 Block()=default;Block(void*p,size_t n):base((u8*)p),size(n){}
 void*take(size_t bytes,size_t align=16){
  const size_t at=(used+align-1)&~(align-1);
  if(at+bytes>size){failed=true;return nullptr;}
  used=at+bytes;return base+at;
 }
 template<class T>T*many(size_t n){T*p=(T*)take(n*sizeof(T),alignof(T)>16?alignof(T):16);if(p)for(size_t i=0;i<n;i++)new(p+i)T();return p;}
};
// The same sum without the memory: how much a world of this size will ask for.
struct Measure{size_t used=0;template<class T>void many(size_t n){const size_t a=alignof(T)>16?alignof(T):16;used=((used+a-1)&~(a-1))+n*sizeof(T);}};

// A list with room for a fixed number, in the memory of whoever has it.
template<class T,i32 N>struct Few{
 T at[N];i32 n=0;
 EQ_INLINE T&operator[](i32 i){EQ_ASSERT(i>=0&&i<n);return at[i];}
 EQ_INLINE const T&operator[](i32 i)const{EQ_ASSERT(i>=0&&i<n);return at[i];}
 bool add(const T&t){if(n>=N)return false;at[n++]=t;return true;}
 T*begin(){return at;}T*end(){return at+n;}
 const T*begin()const{return at;}const T*end()const{return at+n;}
 static constexpr i32 room(){return N;}
};
// Sorts in place, without recursion or extra memory. `before(a,b)` must be a strict order. Equal ones may
// change places, so whoever cares gives an order without equals.
template<class T,class F>void sort(T*a,i32 n,F before){
 if(n<24){for(i32 i=1;i<n;i++){T t=a[i];i32 j=i-1;while(j>=0&&before(t,a[j])){a[j+1]=a[j];j--;}a[j+1]=t;}return;}
 const auto sink=[&](i32 i,i32 m){T t=a[i];for(;;){i32 c=2*i+1;if(c>=m)break;if(c+1<m&&before(a[c],a[c+1]))c++;if(!before(t,a[c]))break;a[i]=a[c];i=c;}a[i]=t;};
 for(i32 i=n/2-1;i>=0;i--)sink(i,n);
 for(i32 m=n-1;m>0;m--){T t=a[0];a[0]=a[m];a[m]=t;sink(0,m);}
}
}
