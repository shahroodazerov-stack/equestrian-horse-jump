// The tests of core/test.h with a sentence for a name.
#pragma once
#include "core/test.h"
#include <cstdio>
#define TEST(text) static void EQ_JOIN(run_,__LINE__)();static ::eq::test::Case EQ_JOIN(case_,__LINE__)(text,EQ_JOIN(run_,__LINE__));static void EQ_JOIN(run_,__LINE__)()
#define IS(x) [&](bool ok){if(!ok)::eq::test::failed(__FILE__,__LINE__,#x);return ok;}(bool(x))
#pragma clang diagnostic ignored "-Wimplicit-int-float-conversion"
#pragma clang diagnostic ignored "-Wstring-conversion"
#pragma clang diagnostic ignored "-Wunused-value"
#define NEAR(a,b,e) EXPECT_NEAR(a,b,e)
