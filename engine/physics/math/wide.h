// Four numbers at a time. SSE2, WebAssembly SIMD (never its relaxed part), NEON, or plain numbers: each
// gives the bits that the plain one gives, which tests/math.cpp checks. There is no fused
// multiply-add here and no estimate of a root or of one over x, for these differ between processors.
#pragma once
#include "vec.h"
namespace eq::phys{
#if defined(__SSE2__)
struct F4{__m128 v;};struct B4{__m128 v;};
EQ_INLINE F4 four(f32 x){return {_mm_set1_ps(x)};}
EQ_INLINE F4 four(f32 a,f32 b,f32 c,f32 d){return {_mm_setr_ps(a,b,c,d)};}
EQ_INLINE F4 load(const f32*p){return {_mm_loadu_ps(p)};}
EQ_INLINE void store(f32*p,F4 a){_mm_storeu_ps(p,a.v);}
EQ_INLINE F4 operator+(F4 a,F4 b){return {_mm_add_ps(a.v,b.v)};}
EQ_INLINE F4 operator-(F4 a,F4 b){return {_mm_sub_ps(a.v,b.v)};}
EQ_INLINE F4 operator*(F4 a,F4 b){return {_mm_mul_ps(a.v,b.v)};}
EQ_INLINE F4 operator/(F4 a,F4 b){return {_mm_div_ps(a.v,b.v)};}
EQ_INLINE F4 operator-(F4 a){return {_mm_xor_ps(a.v,_mm_set1_ps(-0.f))};}
EQ_INLINE F4 root(F4 a){return {_mm_sqrt_ps(a.v)};}
EQ_INLINE F4 positive(F4 a){return {_mm_andnot_ps(_mm_set1_ps(-0.f),a.v)};}
EQ_INLINE B4 operator<(F4 a,F4 b){return {_mm_cmplt_ps(a.v,b.v)};}
EQ_INLINE B4 operator<=(F4 a,F4 b){return {_mm_cmple_ps(a.v,b.v)};}
EQ_INLINE B4 operator&(B4 a,B4 b){return {_mm_and_ps(a.v,b.v)};}
EQ_INLINE B4 operator|(B4 a,B4 b){return {_mm_or_ps(a.v,b.v)};}
EQ_INLINE F4 pick(B4 m,F4 yes,F4 no){return {_mm_or_ps(_mm_and_ps(m.v,yes.v),_mm_andnot_ps(m.v,no.v))};}
EQ_INLINE i32 bits(B4 m){return _mm_movemask_ps(m.v);}
EQ_INLINE void cross4(F4&a,F4&b,F4&c,F4&d){_MM_TRANSPOSE4_PS(a.v,b.v,c.v,d.v);}
#elif defined(__wasm_simd128__)
struct F4{v128_t v;};struct B4{v128_t v;};
EQ_INLINE F4 four(f32 x){return {wasm_f32x4_splat(x)};}
EQ_INLINE F4 four(f32 a,f32 b,f32 c,f32 d){return {wasm_f32x4_make(a,b,c,d)};}
EQ_INLINE F4 load(const f32*p){return {wasm_v128_load(p)};}
EQ_INLINE void store(f32*p,F4 a){wasm_v128_store(p,a.v);}
EQ_INLINE F4 operator+(F4 a,F4 b){return {wasm_f32x4_add(a.v,b.v)};}
EQ_INLINE F4 operator-(F4 a,F4 b){return {wasm_f32x4_sub(a.v,b.v)};}
EQ_INLINE F4 operator*(F4 a,F4 b){return {wasm_f32x4_mul(a.v,b.v)};}
EQ_INLINE F4 operator/(F4 a,F4 b){return {wasm_f32x4_div(a.v,b.v)};}
EQ_INLINE F4 operator-(F4 a){return {wasm_f32x4_neg(a.v)};}
EQ_INLINE F4 root(F4 a){return {wasm_f32x4_sqrt(a.v)};}
EQ_INLINE F4 positive(F4 a){return {wasm_f32x4_abs(a.v)};}
EQ_INLINE B4 operator<(F4 a,F4 b){return {wasm_f32x4_lt(a.v,b.v)};}
EQ_INLINE B4 operator<=(F4 a,F4 b){return {wasm_f32x4_le(a.v,b.v)};}
EQ_INLINE B4 operator&(B4 a,B4 b){return {wasm_v128_and(a.v,b.v)};}
EQ_INLINE B4 operator|(B4 a,B4 b){return {wasm_v128_or(a.v,b.v)};}
EQ_INLINE F4 pick(B4 m,F4 yes,F4 no){return {wasm_v128_bitselect(yes.v,no.v,m.v)};}
EQ_INLINE i32 bits(B4 m){return (i32)wasm_i32x4_bitmask(m.v);}
EQ_INLINE void cross4(F4&a,F4&b,F4&c,F4&d){
 const v128_t p=wasm_i32x4_shuffle(a.v,b.v,0,4,1,5),q=wasm_i32x4_shuffle(a.v,b.v,2,6,3,7),r=wasm_i32x4_shuffle(c.v,d.v,0,4,1,5),s=wasm_i32x4_shuffle(c.v,d.v,2,6,3,7);
 a.v=wasm_i32x4_shuffle(p,r,0,1,4,5);b.v=wasm_i32x4_shuffle(p,r,2,3,6,7);c.v=wasm_i32x4_shuffle(q,s,0,1,4,5);d.v=wasm_i32x4_shuffle(q,s,2,3,6,7);
}
#elif defined(__ARM_NEON)&&defined(__aarch64__)
struct F4{float32x4_t v;};struct B4{uint32x4_t v;};
EQ_INLINE F4 four(f32 x){return {vdupq_n_f32(x)};}
EQ_INLINE F4 four(f32 a,f32 b,f32 c,f32 d){const f32 q[4]={a,b,c,d};return {vld1q_f32(q)};}
EQ_INLINE F4 load(const f32*p){return {vld1q_f32(p)};}
EQ_INLINE void store(f32*p,F4 a){vst1q_f32(p,a.v);}
EQ_INLINE F4 operator+(F4 a,F4 b){return {vaddq_f32(a.v,b.v)};}
EQ_INLINE F4 operator-(F4 a,F4 b){return {vsubq_f32(a.v,b.v)};}
EQ_INLINE F4 operator*(F4 a,F4 b){return {vmulq_f32(a.v,b.v)};}
EQ_INLINE F4 operator/(F4 a,F4 b){return {vdivq_f32(a.v,b.v)};}
EQ_INLINE F4 operator-(F4 a){return {vnegq_f32(a.v)};}
EQ_INLINE F4 root(F4 a){return {vsqrtq_f32(a.v)};}
EQ_INLINE F4 positive(F4 a){return {vabsq_f32(a.v)};}
EQ_INLINE B4 operator<(F4 a,F4 b){return {vcltq_f32(a.v,b.v)};}
EQ_INLINE B4 operator<=(F4 a,F4 b){return {vcleq_f32(a.v,b.v)};}
EQ_INLINE B4 operator&(B4 a,B4 b){return {vandq_u32(a.v,b.v)};}
EQ_INLINE B4 operator|(B4 a,B4 b){return {vorrq_u32(a.v,b.v)};}
EQ_INLINE F4 pick(B4 m,F4 yes,F4 no){return {vbslq_f32(m.v,yes.v,no.v)};}
EQ_INLINE i32 bits(B4 m){static const i32 w[4]={0,1,2,3};return (i32)vaddvq_u32(vshlq_u32(vshrq_n_u32(m.v,31),vld1q_s32(w)));}
EQ_INLINE void cross4(F4&a,F4&b,F4&c,F4&d){
 const float32x4x2_t p=vtrnq_f32(a.v,b.v),q=vtrnq_f32(c.v,d.v);
 a.v=vcombine_f32(vget_low_f32(p.val[0]),vget_low_f32(q.val[0]));b.v=vcombine_f32(vget_low_f32(p.val[1]),vget_low_f32(q.val[1]));
 c.v=vcombine_f32(vget_high_f32(p.val[0]),vget_high_f32(q.val[0]));d.v=vcombine_f32(vget_high_f32(p.val[1]),vget_high_f32(q.val[1]));
}
#else
#define EQ_PHYS_PLAIN 1
struct F4{f32 v[4];};struct B4{bool v[4];};
#define EQ_EACH(e) F4 r;for(i32 i=0;i<4;i++)r.v[i]=(e);return r
#define EQ_ASK(e) B4 r;for(i32 i=0;i<4;i++)r.v[i]=(e);return r
EQ_INLINE F4 four(f32 x){return {{x,x,x,x}};}
EQ_INLINE F4 four(f32 a,f32 b,f32 c,f32 d){return {{a,b,c,d}};}
EQ_INLINE F4 load(const f32*p){return {{p[0],p[1],p[2],p[3]}};}
EQ_INLINE void store(f32*p,F4 a){for(i32 i=0;i<4;i++)p[i]=a.v[i];}
EQ_INLINE F4 operator+(F4 a,F4 b){EQ_EACH(a.v[i]+b.v[i]);}
EQ_INLINE F4 operator-(F4 a,F4 b){EQ_EACH(a.v[i]-b.v[i]);}
EQ_INLINE F4 operator*(F4 a,F4 b){EQ_EACH(a.v[i]*b.v[i]);}
EQ_INLINE F4 operator/(F4 a,F4 b){EQ_EACH(a.v[i]/b.v[i]);}
EQ_INLINE F4 operator-(F4 a){EQ_EACH(-a.v[i]);}
EQ_INLINE F4 root(F4 a){EQ_EACH(root(a.v[i]));}
EQ_INLINE F4 positive(F4 a){EQ_EACH(__builtin_fabsf(a.v[i]));}
EQ_INLINE B4 operator<(F4 a,F4 b){EQ_ASK(a.v[i]<b.v[i]);}
EQ_INLINE B4 operator<=(F4 a,F4 b){EQ_ASK(a.v[i]<=b.v[i]);}
EQ_INLINE B4 operator&(B4 a,B4 b){EQ_ASK(a.v[i]&&b.v[i]);}
EQ_INLINE B4 operator|(B4 a,B4 b){EQ_ASK(a.v[i]||b.v[i]);}
EQ_INLINE F4 pick(B4 m,F4 y,F4 n){EQ_EACH(m.v[i]?y.v[i]:n.v[i]);}
EQ_INLINE i32 bits(B4 m){i32 r=0;for(i32 i=0;i<4;i++)r|=m.v[i]<<i;return r;}
EQ_INLINE void cross4(F4&a,F4&b,F4&c,F4&d){F4*r[4]={&a,&b,&c,&d};for(i32 i=0;i<4;i++)for(i32 j=i+1;j<4;j++)swap(r[i]->v[j],r[j]->v[i]);}
#undef EQ_EACH
#undef EQ_ASK
#endif
EQ_INLINE B4 operator>(F4 a,F4 b){return b<a;}
EQ_INLINE B4 operator>=(F4 a,F4 b){return b<=a;}
// By comparison, like least() and most() of single numbers.
EQ_INLINE F4 least(F4 a,F4 b){return pick(a<b,a,b);}
EQ_INLINE F4 most(F4 a,F4 b){return pick(a>b,a,b);}
EQ_INLINE F4 within(F4 x,F4 lo,F4 hi){return pick(x<lo,lo,pick(x>hi,hi,x));}
EQ_INLINE F4&operator+=(F4&a,F4 b){a=a+b;return a;}
EQ_INLINE F4&operator-=(F4&a,F4 b){a=a-b;return a;}

struct V34{F4 x,y,z;};
EQ_INLINE V34 wide(V3 a){return {four(a.x),four(a.y),four(a.z)};}
EQ_INLINE V34 operator+(const V34&a,const V34&b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
EQ_INLINE V34 operator-(const V34&a,const V34&b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
EQ_INLINE V34 operator*(const V34&a,F4 k){return {a.x*k,a.y*k,a.z*k};}
EQ_INLINE F4 dot(const V34&a,const V34&b){return a.x*b.x+a.y*b.y+a.z*b.z;}
EQ_INLINE V34 cross(const V34&a,const V34&b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
struct Q4{F4 x,y,z,w;};
EQ_INLINE V34 turn(const Q4&q,const V34&v){const V34 u{q.x,q.y,q.z};V34 t=cross(u,v);t=t*four(2);return v+t*q.w+cross(u,t);}
struct M34{V34 a,b,c;};
EQ_INLINE V34 operator*(const M34&m,const V34&v){return m.a*v.x+m.b*v.y+m.c*v.z;}
}
