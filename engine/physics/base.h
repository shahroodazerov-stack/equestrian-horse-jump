// The words of the physics: short names for what core/ gives, and the few things that only a solver needs.
// What decides a ride follows rule 3 of docs/engine.md: + - * / and the root, in the order written, so that a
// ride replays bit for bit in a browser and in the tests.
//
// Metres, kilograms, seconds, newtons, radians. x to the right, y up, forward is -z. A course in the game
// counts v ahead, and v = -z.
#pragma once
#include "core/hash.h"
#include "core/math.h"
#include "core/profile.h"
#include "core/random.h"
#include <new>

namespace eq::phys{
constexpr f32 pi=kPi,tau=kTwoPi,huge=1e30f;
constexpr i32 none=-1;
EQ_INLINE f32 root(f32 x){return sqrt(x);}
// By comparison and not by fmin: what a NaN or a signed zero does is then the same everywhere.
template<class T>EQ_INLINE constexpr T least(T a,T b){return a<b?a:b;}
template<class T>EQ_INLINE constexpr T most(T a,T b){return a>b?a:b;}
template<class T>EQ_INLINE constexpr T within(T x,T lo,T hi){return x<lo?lo:x>hi?hi:x;}
EQ_INLINE constexpr f32 positive(f32 x){return x<0?-x:x;}
EQ_INLINE constexpr f32 mix(f32 a,f32 b,f32 t){return a+(b-a)*t;}
EQ_INLINE constexpr f32 smooth(f32 a,f32 b,f32 x){return smoothstep(a,b,x);}
template<class T>EQ_INLINE void swap(T&a,T&b){const T t=a;a=b;b=t;}
EQ_INLINE f32 sine(f32 a){return eq::sin(a);}
EQ_INLINE f32 cosine(f32 a){return eq::cos(a);}
EQ_INLINE f32 arctan(f32 y,f32 x){return eq::atan2(y,x);}
EQ_INLINE f32 arcsin(f32 x){return eq::asin(x);}
EQ_INLINE f32 arccos(f32 x){return eq::acos(x);}
struct Chance:Random{explicit Chance(u64 seed=1):Random(seed){}i32 below(i32 n){return (i32)Random::below((u32)n);}};

// One block of memory that is only ever given out from the front. A world asks for all it will
// need when it is made. Everything in it points by index, so a snapshot is a copy of the block.
struct Block{
 u8*base=nullptr;usize size=0,used=0;bool failed=false;
 Block()=default;Block(void*p,usize n):base((u8*)p),size(n){}
 void*take(usize bytes,usize align=16){
  const usize at=(used+align-1)&~(align-1);
  if(at+bytes>size){failed=true;return nullptr;}
  used=at+bytes;return base+at;
 }
 template<class T>T*many(usize n){T*p=(T*)take(n*sizeof(T),alignof(T)>16?alignof(T):16);if(p)for(usize i=0;i<n;i++)new(p+i)T();return p;}
};
// The same sum without the memory: how much a world of this size will ask for.
struct Measure{usize used=0;template<class T>void many(usize n){const usize a=alignof(T)>16?alignof(T):16;used=((used+a-1)&~(a-1))+n*sizeof(T);}};

// A list with room for a fixed number, in the memory of whoever has it.
template<class T,i32 N>struct Few{
 T at[N];i32 n=0;
 EQ_INLINE T&operator[](i32 i){EQ_ASSERT(i>=0&&i<n);return at[i];}
 EQ_INLINE const T&operator[](i32 i)const{EQ_ASSERT(i>=0&&i<n);return at[i];}
 bool add(const T&t){if(n>=N)return false;at[n++]=t;return true;}
 EQ_INLINE T pop(){EQ_ASSERT(n>0);return at[--n];}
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
