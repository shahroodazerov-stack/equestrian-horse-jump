#include "room.h"
namespace eq::anim{
Room room;
#if defined(__wasm__)
extern "C" unsigned char __heap_base;
void*take(size_t bytes,size_t align){
 if(!room.next){room.next=(char*)&__heap_base;room.end=(char*)(__builtin_wasm_memory_size(0)*65536ul);}
 char*p=(char*)(((uintptr_t)room.next+align-1)&~(uintptr_t)(align-1)),*to=p+bytes;
 if(room.sealed||to<p){room.full=true;return nullptr;}
 if(to>room.end){
  const size_t pages=((size_t)(to-room.end)+65535)/65536;
  if(__builtin_wasm_memory_grow(0,pages)==(size_t)-1){room.full=true;return nullptr;}
  room.end+=pages*65536;
 }
 room.next=to;__builtin_memset(p,0,bytes);return p;
}
#else
}
#include <stdlib.h>
#include <string.h>
namespace eq::anim{
void*take(size_t bytes,size_t align){void*p=aligned_alloc(align,(bytes+align-1)/align*align+align);memset(p,0,bytes);return p;}
#endif
}
#if defined(__wasm__)
extern "C" void*memset(void*d,int v,size_t n){char*p=(char*)d;while(n--)*p++=(char)v;return d;}
extern "C" void*memcpy(void*d,const void*s,size_t n){char*p=(char*)d;const char*q=(const char*)s;while(n--)*p++=*q++;return d;}
extern "C" void*memmove(void*d,const void*s,size_t n){char*p=(char*)d;const char*q=(const char*)s;if(p<q)while(n--)*p++=*q++;else while(n--)p[n]=q[n];return d;}
#endif
