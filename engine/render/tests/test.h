// The tests of this folder say what they measured when something is off: SEE(a < b, "%.3f", a).
#pragma once
#include <vector>
#include "core/test.h"
#include <cstdio>
#define TEST(name) EQ_TEST(name)
#define SEE(cond, ...) do { if (!(cond)) { std::printf("  " __VA_ARGS__); std::printf("\n"); ::eq::test::failed(__FILE__, __LINE__, #cond); } } while (0)
// In long loops: the first one that is off ends the test.
#define MUST(cond, ...) do { SEE(cond, __VA_ARGS__); if (!(cond)) return; } while (0)
