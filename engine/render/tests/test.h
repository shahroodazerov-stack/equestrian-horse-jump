// The few words that the tests of this folder need, until they run in the test program of the core.
#pragma once
#include <cstdio>
#include <vector>
struct Test { const char* name; void (*run)(); Test* next; };
extern Test* tests;
extern int failures;
struct Register { Register(Test& t) { t.next = tests; tests = &t; } };
#define TEST(name) static void name(); static Test name##_{#name, name, nullptr}; static Register name##__(name##_); static void name()
#define EXPECT(cond, ...) do { if (!(cond)) { failures++; std::printf("  %s:%d  %s  ", __FILE__, __LINE__, #cond); std::printf(" " __VA_ARGS__); std::printf("\n"); } } while (0)
