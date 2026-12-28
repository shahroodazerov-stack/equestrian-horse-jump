// The smallest thing that can hold tests together. TEST(name){...} runs by itself; IS and NEAR say what was wrong.
#pragma once
#include <cstdio>
#include <cstdlib>
#include <cstring>
namespace check{
struct Test{const char*name;void(*run)();Test*next;};
inline Test*&first(){static Test*t=nullptr;return t;}
inline int&failed(){static int n=0;return n;}
inline int&asked(){static int n=0;return n;}
struct Add{Add(Test&t){Test**p=&first();while(*p)p=&(*p)->next;*p=&t;}};
inline bool say(bool ok,const char*file,int line,const char*text){asked()++;if(!ok&&++failed()<=40)std::printf("  %s:%d  %s\n",file,line,text);return ok;}
inline bool near(double a,double b,double e,const char*file,int line,const char*text){asked()++;const double d=a-b;const bool ok=d<=e&&d>=-e;if(!ok&&++failed()<=40)std::printf("  %s:%d  %s: %.7g, wanted %.7g within %.3g\n",file,line,text,a,b,e);return ok;}
}
#define EQ_TEST_JOIN(a,b) a##b
#define EQ_TEST_NAME(a,b) EQ_TEST_JOIN(a,b)
#define TEST(text) static void EQ_TEST_NAME(run_,__LINE__)();static check::Test EQ_TEST_NAME(test_,__LINE__){text,EQ_TEST_NAME(run_,__LINE__),nullptr};static check::Add EQ_TEST_NAME(add_,__LINE__)(EQ_TEST_NAME(test_,__LINE__));static void EQ_TEST_NAME(run_,__LINE__)()
#define IS(x) check::say(bool(x),__FILE__,__LINE__,#x)
#define NEAR(a,b,e) check::near(a,b,e,__FILE__,__LINE__,#a)
