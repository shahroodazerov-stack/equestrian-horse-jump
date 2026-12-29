// Goes over the fences of a ride that is already written down, for tests/physics/own-fences.test.ts. In: the number of gates, the
// gates, the number of ticks, 64 words for each. Out: the nine words of Told for each tick, and the milliseconds it took.
// Halfway, at a fence, it takes a snapshot, goes on for 900 ticks, comes back and must say the same again.
#include "physics/fence/course.h"
#include <chrono>
#include <cstdio>
#include <cstring>
#include <vector>
using namespace eq;using namespace eq::phys;
int main(){
 const auto in=[](void*p,usize n){if(std::fread(p,1,n,stdin)!=n){std::fprintf(stderr,"too short\n");std::exit(2);}};
 i32 gates,ticks;in(&gates,4);std::vector<Gate> g((usize)gates);in(g.data(),g.size()*sizeof(Gate));in(&ticks,4);std::vector<f32> s((usize)ticks*64);in(s.data(),s.size()*4);
 std::vector<u8> m(Course::bytes()+64),n(Course::scratch()+64),kept(Course::keepMost());Block a(m.data(),m.size()),b(n.data(),n.size());Course c;if(!c.make(a,b))return 3;
 std::vector<Told> told((usize)ticks);const auto go=[&](i32 i){const Told t=c.step(g.data(),gates,ridden(&s[(usize)i*64]));if(c.lost()){std::fprintf(stderr,"no room in tick %d\n",i);std::exit(4);}return t;};
 i32 at=-1;const auto t0=std::chrono::steady_clock::now();
 for(i32 i=0;i<ticks;i++){told[(usize)i]=go(i);if(at<0&&i>1200&&c.h->one[0].gate){at=i;c.keep(kept.data());}}
 const f32 ms=std::chrono::duration<f32,std::milli>(std::chrono::steady_clock::now()-t0).count();
 if(at>=0){c.back(kept.data());for(i32 i=at+1;i<least(at+900,ticks);i++){const Told t=go(i);if(std::memcmp(&t,&told[(usize)i],sizeof t)){std::fprintf(stderr,"tick %d is another one after going back\n",i);return 5;}}}
 std::fwrite(told.data(),sizeof(Told),told.size(),stdout);std::fwrite(&ms,4,1,stdout);return at<0;
}
