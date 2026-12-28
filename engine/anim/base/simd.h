// Four floats at once. Clang's vector types give the same source to WebAssembly, where they
// become SIMD128, and to the native build that the tests and the bench use.
//
// Everything in engine/anim is written against F4, I4 and the functions below and against nothing
// of the machine, so another width or another processor is a change to this file alone.
#pragma once
#include <stdint.h>
#include <stddef.h>
#if !defined(__clang__)
#error "engine/anim needs Clang: it is written with its vector types"
#endif
#if defined(__SSE4_1__)
#include <smmintrin.h>
#endif
#define ANIM_INLINE inline __attribute__((always_inline))
namespace eq::anim{
typedef float F4 __attribute__((vector_size(16)));
typedef int32_t I4 __attribute__((vector_size(16)));
typedef uint32_t U4 __attribute__((vector_size(16)));
constexpr int lanes=4;

ANIM_INLINE F4 all(float x){return F4{x,x,x,x};}
ANIM_INLINE I4 allI(int32_t x){return I4{x,x,x,x};}
// Memory that need not begin on a sixteenth byte.
ANIM_INLINE F4 load(const float*p){struct U{F4 v;}__attribute__((packed,may_alias));return ((const U*)p)->v;}
ANIM_INLINE void store(float*p,F4 v){struct U{F4 v;}__attribute__((packed,may_alias));((U*)p)->v=v;}
ANIM_INLINE I4 loadI(const int32_t*p){struct U{I4 v;}__attribute__((packed,may_alias));return ((const U*)p)->v;}
ANIM_INLINE void storeI(int32_t*p,I4 v){struct U{I4 v;}__attribute__((packed,may_alias));((U*)p)->v=v;}
ANIM_INLINE F4 bits(I4 v){return (F4)v;}
ANIM_INLINE I4 bits(F4 v){return (I4)v;}
// Where the mask is all ones a, else b. A mask is what comparing two F4 gives.
ANIM_INLINE F4 pick(I4 m,F4 a,F4 b){return (F4)((m&(I4)a)|(~m&(I4)b));}
ANIM_INLINE I4 pickI(I4 m,I4 a,I4 b){return (m&a)|(~m&b);}
#if defined(__wasm_simd128__)
ANIM_INLINE F4 sqrt4(F4 v){return __builtin_wasm_sqrt_f32x4(v);}
ANIM_INLINE F4 min4(F4 a,F4 b){return __builtin_wasm_pmin_f32x4(a,b);}
ANIM_INLINE F4 max4(F4 a,F4 b){return __builtin_wasm_pmax_f32x4(a,b);}
ANIM_INLINE F4 floor4(F4 v){return __builtin_wasm_floor_f32x4(v);}
ANIM_INLINE F4 round4(F4 v){return __builtin_wasm_nearest_f32x4(v);}
ANIM_INLINE F4 abs4(F4 v){return __builtin_wasm_abs_f32x4(v);}
ANIM_INLINE bool any(I4 m){return __builtin_wasm_any_true_v128((__attribute__((vector_size(16))) signed char)m);}
ANIM_INLINE bool every(I4 m){return __builtin_wasm_all_true_i32x4(m);}
ANIM_INLINE float sqrt1(float v){return __builtin_sqrtf(v);}
#else
ANIM_INLINE F4 sqrt4(F4 v){return (F4)_mm_sqrt_ps((__m128)v);}
// As pmin and pmax of WebAssembly: b wins only if it is truly smaller (larger).
ANIM_INLINE F4 min4(F4 a,F4 b){return pick(b<a,b,a);}
ANIM_INLINE F4 max4(F4 a,F4 b){return pick(a<b,b,a);}
ANIM_INLINE F4 floor4(F4 v){return (F4)_mm_floor_ps((__m128)v);}
ANIM_INLINE F4 round4(F4 v){return (F4)_mm_round_ps((__m128)v,_MM_FROUND_TO_NEAREST_INT|_MM_FROUND_NO_EXC);}
ANIM_INLINE F4 abs4(F4 v){return (F4)((I4)v&allI(0x7fffffff));}
ANIM_INLINE bool any(I4 m){return _mm_movemask_ps((__m128)m)!=0;}
ANIM_INLINE bool every(I4 m){return _mm_movemask_ps((__m128)m)==15;}
ANIM_INLINE float sqrt1(float v){return __builtin_sqrtf(v);}
#endif
ANIM_INLINE F4 toF(I4 v){return __builtin_convertvector(v,F4);}
// Towards zero. The caller keeps the value within the range of an int32.
ANIM_INLINE I4 toI(F4 v){return __builtin_convertvector(v,I4);}
ANIM_INLINE F4 clamp4(F4 v,F4 lo,F4 hi){return min4(max4(v,lo),hi);}
ANIM_INLINE F4 clip4(F4 v){return clamp4(v,all(0.f),all(1.f));}
ANIM_INLINE F4 mix4(F4 a,F4 b,F4 t){return a+(b-a)*t;}
// 3t²-2t³ of whatever is cut to 0..1 first.
ANIM_INLINE F4 ease4(F4 v){const F4 u=clip4(v);return u*u*(all(3.f)-all(2.f)*u);}
ANIM_INLINE float sum(F4 v){return v[0]+v[1]+v[2]+v[3];}
ANIM_INLINE float most(F4 v){float m=v[0];for(int i=1;i<4;i++)if(v[i]>m)m=v[i];return m;}
// Four rows become four columns: how loose vectors in memory get into lanes and back.
ANIM_INLINE void turn(F4&a,F4&b,F4&c,F4&d){
 const F4 p=__builtin_shufflevector(a,b,0,4,1,5),q=__builtin_shufflevector(a,b,2,6,3,7),r=__builtin_shufflevector(c,d,0,4,1,5),s=__builtin_shufflevector(c,d,2,6,3,7);
 a=__builtin_shufflevector(p,r,0,1,4,5);b=__builtin_shufflevector(p,r,2,3,6,7);c=__builtin_shufflevector(q,s,0,1,4,5);d=__builtin_shufflevector(q,s,2,3,6,7);
}
}
