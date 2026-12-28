// The few things that only the system can do. Everything else in the engine is
// the same source on Windows, Linux and in the browser.
#pragma once
#include "core/base.h"

namespace eq::os {
// Nanoseconds since some moment. Never for anything that decides a result.
u64 now();
u32 coreCount(); // as many as the program may use, at least 1
u32 threadId();  // small numbers, 0 is the first thread that asked
void nameThread(const char* name);
bool failed();   // some thread ended in fail()
void write(const char* text, usize bytes, bool error); // to the console

// Room in the address space that costs nothing until it is taken into use. In
// the browser there is no such thing: reserve() takes the memory at once there,
// and release gives it back.
usize pageSize();
void* reserve(usize bytes);
void commit(void* at, usize bytes);
void decommit(void* at, usize bytes); // gives the memory back, the room stays
void release(void* at, usize bytes);
constexpr bool lazyMemory = !EQ_WEB;

// Sleeps while *word is `expected`, or wakes for no reason. wake() wakes that many sleepers.
void waitOn(const u32* word, u32 expected);
void wake(const u32* word, u32 count);
void pause();  // for a loop that only waits a moment
void yield();

using ThreadFn = void (*)(void* data);
struct Thread {
  u64 handle = 0;
};
// False where there are no threads.
bool start(Thread& t, ThreadFn fn, void* data, const char* name, usize stackBytes = 1 << 20);
void join(Thread& t);
}  // namespace eq::os
