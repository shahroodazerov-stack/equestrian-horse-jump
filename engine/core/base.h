// What every file of the engine starts with: names for numbers, checks, and
// the two small types that are handed about instead of pointers.
#pragma once
#include <cstddef>
#include <cstdint>
#include <cstring>
#include <type_traits>
#include <utility>
#if defined(__EMSCRIPTEN__)
#include <emscripten/emscripten.h>
#endif

namespace eq {
using u8 = std::uint8_t;
using u16 = std::uint16_t;
using u32 = std::uint32_t;
using u64 = std::uint64_t;
using i8 = std::int8_t;
using i16 = std::int16_t;
using i32 = std::int32_t;
using i64 = std::int64_t;
using f32 = float;
using f64 = double;
using usize = std::size_t;
static_assert(sizeof(f32) == 4 && sizeof(f64) == 8);

#if defined(__EMSCRIPTEN__)
#define EQ_WEB 1
#define EQ_EXPORT extern "C" EMSCRIPTEN_KEEPALIVE
#else
#define EQ_WEB 0
#define EQ_EXPORT extern "C" __attribute__((used, visibility("default")))
#endif
#if defined(_WIN32)
#define EQ_WINDOWS 1
#else
#define EQ_WINDOWS 0
#endif
#ifndef EQ_THREADS
#define EQ_THREADS 0
#endif
#ifndef EQ_ASSERTS
#define EQ_ASSERTS 0
#endif

#define EQ_INLINE inline __attribute__((always_inline))
#define EQ_NOINLINE __attribute__((noinline))
#define EQ_LIKELY(x) __builtin_expect(!!(x), 1)
#define EQ_UNLIKELY(x) __builtin_expect(!!(x), 0)
#define EQ_JOIN2(a, b) a##b
#define EQ_JOIN(a, b) EQ_JOIN2(a, b)

// Stops the program with the place and the reason. A handler may be set by the
// host, so that the browser and the desktop program can say it in their way.
using FailHandler = void (*)(const char* file, int line, const char* what);
void setFailHandler(FailHandler handler);
[[noreturn]] void fail(const char* file, int line, const char* what);

// Always checked: what comes from outside, and what would destroy data.
#define EQ_CHECK(cond, ...) (EQ_LIKELY(cond) ? (void)0 : ::eq::fail(__FILE__, __LINE__, #cond __VA_OPT__(": ") __VA_ARGS__))
// Checked in debug builds and with EQ_SAFE: mistakes of the programmer.
#if EQ_ASSERTS
#define EQ_ASSERT(cond, ...) EQ_CHECK(cond, __VA_ARGS__)
#else
#define EQ_ASSERT(cond, ...) ((void)sizeof(!(cond)))
#endif

template <class T> constexpr T min(T a, T b) { return a < b ? a : b; }
template <class T> constexpr T max(T a, T b) { return a > b ? a : b; }
template <class T> constexpr T clamp(T x, T lo, T hi) { return min(max(x, lo), hi); }

// `to` is a power of two.
constexpr usize alignUp(usize n, usize to) { return (n + to - 1) & ~(to - 1); }
constexpr bool isPowerOfTwo(usize n) { return n && !(n & (n - 1)); }
template <class To, class From> EQ_INLINE To bitCast(const From& from) {
  static_assert(sizeof(To) == sizeof(From) && std::is_trivially_copyable_v<From> && std::is_trivially_copyable_v<To>);
  To to;
  std::memcpy(&to, &from, sizeof(To));
  return to;
}
// Bits set, and the place of the lowest and the highest one. The last two need a number that is not nought.
EQ_INLINE u32 countBits(u64 x) { return u32(__builtin_popcountll(x)); }
EQ_INLINE u32 lowestBit(u64 x) { return u32(__builtin_ctzll(x)); }
EQ_INLINE u32 highestBit(u64 x) { return 63u - u32(__builtin_clzll(x)); }
constexpr u32 nextPowerOfTwo(u32 n) {
  n--;
  n |= n >> 1, n |= n >> 2, n |= n >> 4, n |= n >> 8, n |= n >> 16;
  return n + 1;
}

// What can be copied as bytes, kept in a snapshot and moved to another place.
template <class T> concept Plain = std::is_trivially_copyable_v<T> && std::is_trivially_destructible_v<T>;

// Some things in a row that belong to somebody else.
template <class T> struct Span {
  T* data = nullptr;
  usize count = 0;
  constexpr Span() = default;
  constexpr Span(T* d, usize n) : data(d), count(n) {}
  template <usize N> constexpr Span(T (&a)[N]) : data(a), count(N) {}
  constexpr operator Span<const T>() const { return {data, count}; }
  constexpr usize size() const { return count; }
  constexpr usize bytes() const { return count * sizeof(T); }
  constexpr bool empty() const { return count == 0; }
  EQ_INLINE constexpr T& operator[](usize i) const {
    EQ_ASSERT(i < count, "outside of the span");
    return data[i];
  }
  constexpr T* begin() const { return data; }
  constexpr T* end() const { return data + count; }
  constexpr Span part(usize from, usize n) const {
    EQ_ASSERT(from <= count && n <= count - from, "outside of the span");
    return {data + from, n};
  }
};

// Names a thing in a pool. Generation 0 is nothing. A handle to a thing that is
// gone is never mistaken for the next one in its place.
template <class Tag> struct Handle {
  u32 index = 0, generation = 0;
  constexpr explicit operator bool() const { return generation != 0; }
  friend constexpr bool operator==(Handle, Handle) = default;
};

// A place in a block of state, counted from the block, so that the block can be copied. 0 is nothing.
template <class T> struct Offset {
  u32 at = 0;
  constexpr explicit operator bool() const { return at != 0; }
  T* in(void* block) const { return at ? reinterpret_cast<T*>(static_cast<u8*>(block) + at) : nullptr; }
  const T* in(const void* block) const { return at ? reinterpret_cast<const T*>(static_cast<const u8*>(block) + at) : nullptr; }
};

// Calls a function when the block ends.
template <class F> struct Defer {
  F f;
  ~Defer() { f(); }
};
template <class F> Defer(F) -> Defer<F>;
#define EQ_DEFER ::eq::Defer EQ_JOIN(defer_, __LINE__) = [&]()

// Handed to a function that takes "something to call" without owning it. The thing has to live through the call.
template <class> class FunctionRef;
template <class R, class... A> class FunctionRef<R(A...)> {
  void* what_ = nullptr;
  R (*call_)(void*, A...) = nullptr;

 public:
  FunctionRef() = default;
  template <class F>
    requires(!std::is_same_v<std::remove_cvref_t<F>, FunctionRef>)
  FunctionRef(F&& f)
      : what_(const_cast<void*>(static_cast<const void*>(&f))),
        call_([](void* w, A... a) -> R { return (*static_cast<std::remove_reference_t<F>*>(w))(static_cast<A&&>(a)...); }) {}
  R operator()(A... a) const { return call_(what_, static_cast<A&&>(a)...); }
  explicit operator bool() const { return call_ != nullptr; }
};
}  // namespace eq
