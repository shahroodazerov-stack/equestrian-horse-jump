// Tests. A file in <module>/tests writes
//
//   EQ_TEST(a_pole_rolls_off) { EXPECT(x > 0); EXPECT_NEAR(y, 1.2, 1e-4); }
//
// inside namespace eq (outside, abs and its like are ambiguous with those of C)
// and is found by itself. SAME_BITS("solve", hash) notes a number, and
// `build.sh all` compares it between this machine, WebAssembly and Windows.
#pragma once
#include "core/base.h"

namespace eq::test {
struct Case {
  const char* name;
  void (*fn)();
  Case* next = nullptr;
  Case(const char* n, void (*f)());
};
void failed(const char* file, int line, const char* what);
bool near(f64 a, f64 b, f64 by, const char* file, int line, const char* what);
void sameBits(const char* name, u64 value);
f64 measure(FunctionRef<void()> work, u32 rounds = 7); // the best of some rounds, in milliseconds
int runAll(int argc, char** argv);
}  // namespace eq::test

#define EQ_TEST(name)                                                            \
  static void EQ_JOIN(test_, name)();                                            \
  static ::eq::test::Case EQ_JOIN(case_, name)(#name, EQ_JOIN(test_, name)); \
  static void EQ_JOIN(test_, name)()
#define EXPECT(cond) ((cond) ? (void)0 : ::eq::test::failed(__FILE__, __LINE__, #cond))
#define EXPECT_NEVER(why) ::eq::test::failed(__FILE__, __LINE__, why)
#define EXPECT_NEAR(a, b, by) ((void)::eq::test::near(::eq::f64(a), ::eq::f64(b), ::eq::f64(by), __FILE__, __LINE__, #a " near " #b))
#define SAME_BITS(name, value) ::eq::test::sameBits(name, value)


