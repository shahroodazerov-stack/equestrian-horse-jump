#include "check.h"
#include <chrono>
// eq_test_physics            everything
// eq_test_physics fence      only tests with this word in the name
int main(int n,char**a){
 int ran=0,bad=0;
 for(check::Test*t=check::first();t;t=t->next){
  if(n>1&&!std::strstr(t->name,a[1]))continue;
  const int had=check::failed(),asked=check::asked();const auto t0=std::chrono::steady_clock::now();
  t->run();ran++;const double ms=std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-t0).count();
  const int f=check::failed()-had;bad+=f>0;std::printf("%s %8.1f ms %8d  %s\n",f?"FAILED":"ok    ",ms,check::asked()-asked,t->name);
 }
 std::printf("%d tests, %d questions, %d wrong\n",ran,check::asked(),check::failed());return bad||!ran;
}
