// Sines, powers and arcs for four lanes and for one. The module has no C library, and that of the
// browser would cost a call out of WebAssembly for every single number.
//
// Polynomials after Cephes (S. Moshier), in the form that J. Pommier published for SSE. Against the
// C library: sine and cosine 2e-7 up to 8192 radians, exponential 2e-7 relative, arc tangent 3e-7,
// hyperbolic tangent 3e-7. tests/engine/base.cpp holds them to it.
#pragma once
#include "simd.h"
namespace eq::anim{
struct Turn4{F4 s,c;};
ANIM_INLINE Turn4 sincos4(F4 x){
 const F4 two=x*all(0.636619772367581f),k=round4(two);const I4 q=toI(k);
 // x minus k quarter turns, in three pieces so that nothing is lost for long times.
 F4 r=x-k*all(1.5703125f);r=r-k*all(4.837512969970703125e-4f);r=r-k*all(7.549789948768648e-8f);
 const F4 z=r*r;
 const F4 s=r+r*z*(all(-1.6666654611e-1f)+z*(all(8.3321608736e-3f)+z*all(-1.9515295891e-4f)));
 const F4 c=all(1.f)-all(.5f)*z+z*z*(all(4.166664568298827e-2f)+z*(all(-1.388731625493765e-3f)+z*all(2.443315711809948e-5f)));
 const I4 swap=(q&allI(1))==allI(1);
 const I4 sn=(q&allI(2))<<allI(30),cn=((q+allI(1))&allI(2))<<allI(30);
 return {bits(bits(pick(swap,c,s))^sn),bits(bits(pick(swap,s,c))^cn)};
}
ANIM_INLINE F4 sin4(F4 x){return sincos4(x).s;}
ANIM_INLINE F4 cos4(F4 x){return sincos4(x).c;}
ANIM_INLINE F4 exp4(F4 x){
 x=clamp4(x,all(-87.f),all(88.f));
 const F4 k=round4(x*all(1.44269504088896341f));F4 r=x-k*all(.693359375f);r=r-k*all(-2.12194440e-4f);
 const F4 z=r*r;
 const F4 y=((((((all(1.9875691500e-4f)*r+all(1.3981999507e-3f))*r+all(8.3334519073e-3f))*r+all(4.1665795894e-2f))*r+all(1.6666665459e-1f))*r+all(5.0000001201e-1f))*z)+r+all(1.f);
 return y*bits((toI(k)+allI(127))<<allI(23));
}
// Natural logarithm of what is above zero.
ANIM_INLINE F4 log4(F4 x){
 x=max4(x,all(1.17549435e-38f));I4 b=bits(x);I4 e=((I4)((U4)b>>(U4)allI(23)))-allI(126);F4 m=bits((b&allI(0x7fffff))|allI(0x3f000000));
 const I4 low=m<all(.707106781186547524f);e=e+low;m=pick(low,m+m,m)-all(1.f);const F4 k=toF(e),z=m*m;
 F4 y=((((((((all(7.0376836292e-2f)*m+all(-1.1514610310e-1f))*m+all(1.1676998740e-1f))*m+all(-1.2420140846e-1f))*m+all(1.4249322787e-1f))*m+all(-1.6668057665e-1f))*m+all(2.0000714765e-1f))*m+all(-2.4999993993e-1f))*m+all(3.3333331174e-1f))*m*z;
 y=y+k*all(-2.12194440e-4f)-all(.5f)*z;return m+y+k*all(.693359375f);
}
ANIM_INLINE F4 pow4(F4 a,F4 b){return pick(a<=all(0.f),all(0.f),exp4(b*log4(a)));}
ANIM_INLINE F4 tanh4(F4 x){
 const F4 a=abs4(x),z=x*x;
 const F4 near=x+x*z*((((all(-5.70498872745e-3f)*z+all(2.06390887954e-2f))*z+all(-5.37397155531e-2f))*z+all(1.33314422036e-1f))*z+all(-3.33332819422e-1f));
 const F4 e=exp4(a+a),far=all(1.f)-all(2.f)/(e+all(1.f)),sign=bits(bits(x)&allI((int32_t)0x80000000));
 return pick(a<all(.625f),near,bits(bits(far)|bits(sign)));
}
ANIM_INLINE F4 atan24(F4 y,F4 x){
 const F4 ax=abs4(x),ay=abs4(y);const I4 steep=ax<ay;const F4 hi=pick(steep,ay,ax),lo=pick(steep,ax,ay);
 F4 t=lo/max4(hi,all(1e-30f));const I4 mid=all(.4142135623730950f)<t;F4 base=pick(mid,all(.785398163397448309f),all(0.f));t=pick(mid,(t-all(1.f))/(t+all(1.f)),t);
 const F4 z=t*t;F4 r=(((all(8.05374449538e-2f)*z-all(1.38776856032e-1f))*z+all(1.99777106478e-1f))*z-all(3.33329491539e-1f))*z*t+t+base;
 r=pick(steep,all(1.57079632679489662f)-r,r);r=pick(x<all(0.f),all(3.14159265358979324f)-r,r);
 return bits(bits(r)|(bits(y)&allI((int32_t)0x80000000)));
}
ANIM_INLINE F4 acos4(F4 x){x=clamp4(x,all(-1.f),all(1.f));return atan24(sqrt4(max4(all(0.f),(all(1.f)-x)*(all(1.f)+x))),x);}

// One number at a time, through the same polynomials: the same place gives the same result whichever way it was worked out.
ANIM_INLINE float sin1(float x){return sin4(all(x))[0];}
ANIM_INLINE float cos1(float x){return cos4(all(x))[0];}
ANIM_INLINE float exp1(float x){return exp4(all(x))[0];}
ANIM_INLINE float log1(float x){return log4(all(x))[0];}
ANIM_INLINE float pow1(float a,float b){return pow4(all(a),all(b))[0];}
ANIM_INLINE float tanh1(float x){return tanh4(all(x))[0];}
ANIM_INLINE float atan21(float y,float x){return atan24(all(y),all(x))[0];}
ANIM_INLINE float acos1(float x){return acos4(all(x))[0];}
ANIM_INLINE float abs1(float x){return __builtin_fabsf(x);}
ANIM_INLINE float floor1(float x){return __builtin_floorf(x);}
ANIM_INLINE float min1(float a,float b){return b<a?b:a;}
ANIM_INLINE float max1(float a,float b){return a<b?b:a;}
ANIM_INLINE float clamp1(float x,float lo,float hi){return min1(max1(x,lo),hi);}
ANIM_INLINE float clip1(float x){return clamp1(x,0,1);}
ANIM_INLINE float mix1(float a,float b,float t){return a+(b-a)*t;}
ANIM_INLINE float ease1(float x){const float u=clip1(x);return u*u*(3-2*u);}
}
