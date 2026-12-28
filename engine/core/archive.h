// One description of a type, used for everything that is done with its fields:
// writing, reading, hashing, and finding the first field in which two states
// differ. A type says it once:
//
//   template <class A> void describe(A& a, Contact& c) {
//     a("point", c.point), a("depth", c.depth);
//   }
//
// Numbers, vectors, turns, handles, fixed arrays and C arrays are known here.
#pragma once
#include "core/containers.h"
#include "core/math.h"
#include "core/random.h"

namespace eq {
template <class T> inline constexpr bool kNumber = std::is_arithmetic_v<T> || std::is_enum_v<T>;

template <class A> void describe(A& a, Vec2& v) { a("x", v.x), a("y", v.y); }
template <class A> void describe(A& a, Vec3& v) { a("x", v.x), a("y", v.y), a("z", v.z); }
template <class A> void describe(A& a, Vec4& v) { a("x", v.x), a("y", v.y), a("z", v.z), a("w", v.w); }
template <class A> void describe(A& a, Quat& v) { a("x", v.x), a("y", v.y), a("z", v.z), a("w", v.w); }
template <class A> void describe(A& a, Mat3& v) { a("c", v.c); }
template <class A> void describe(A& a, Transform& v) { a("p", v.p), a("q", v.q), a("scale", v.scale); }
template <class A> void describe(A& a, Random& v) { a("s", v.s); }
template <class A, class T> void describe(A& a, Handle<T>& v) { a("index", v.index), a("generation", v.generation); }
template <class A, class T> void describe(A& a, Offset<T>& v) { a("at", v.at); }
template <class A, class T, u32 N> void describe(A& a, FixedArray<T, N>& v) {
  a("count", v.count);
  if (!a.good()) return;
  EQ_CHECK(v.count <= N, "a list longer than its room");
  for (u32 i = 0; i < v.count; i++) a.item(i, v.items[i]);
}

// Into bytes. Low byte first, as on every machine that this runs on.
class Writer {
 public:
  explicit Writer(Array<u8>& out) : out_(out) {}
  template <class T> void operator()(const char*, T& x) { put(x); }
  template <class T> void item(u32, T& x) { put(x); }
  template <class T> void put(T& x) {
    if constexpr (kNumber<T>) raw(&x, sizeof x);
    else if constexpr (std::is_array_v<T>)
      for (auto& e : x) put(e);
    else describe(*this, x);
  }
  void raw(const void* p, usize n) {
    if (n) std::memcpy(out_.extend(u32(n)), p, n);
  }
  static constexpr bool good() { return true; }

 private:
  Array<u8>& out_;
};

// Out of bytes. When they run out, everything after is nought and good() says no. Nothing is ever read beyond the end.
class Reader {
 public:
  explicit Reader(Span<const u8> in) : in_(in) {}
  template <class T> void operator()(const char*, T& x) { put(x); }
  template <class T> void item(u32, T& x) { put(x); }
  template <class T> void put(T& x) {
    if constexpr (kNumber<T>) raw(&x, sizeof x);
    else if constexpr (std::is_array_v<T>)
      for (auto& e : x) put(e);
    else describe(*this, x);
  }
  bool raw(void* p, usize n) {
    if (!good_ || n > in_.count - at_) {
      good_ = false;
      std::memset(p, 0, n);
      return false;
    }
    if (n) std::memcpy(p, in_.data + at_, n);
    at_ += n;
    return true;
  }
  bool good() const { return good_; }
  void refuse() { good_ = false; }
  usize left() const { return in_.count - at_; }
  bool finished() const { return good_ && at_ == in_.count; }

 private:
  Span<const u8> in_;
  usize at_ = 0;
  bool good_ = true;
};

// A number for what the fields say, not for the bytes between them.
class Hashing {
 public:
  explicit Hashing(u64 seed = kHashStart) : h_(seed) {}
  template <class T> void operator()(const char*, T& x) { put(x); }
  template <class T> void item(u32, T& x) { put(x); }
  template <class T> void put(T& x) {
    if constexpr (kNumber<T>) {
      u64 b = 0;
      std::memcpy(&b, &x, sizeof x);
      h_ = combine(h_, b);
    } else if constexpr (std::is_array_v<T>)
      for (auto& e : x) put(e);
    else describe(*this, x);
  }
  static constexpr bool good() { return true; }
  u64 value() const { return h_; }

 private:
  u64 h_;
};

// Walks through one state and compares it with the bytes that Writer made of
// another. Names the first field that differs: "horse.leg[2].joint.x".
class Difference {
 public:
  explicit Difference(Span<const u8> other) : other_(other) {}
  template <class T> void operator()(const char* name, T& x) {
    if (found_ || !other_.good()) return;
    const u32 at = length_;
    if (length_ && path_[length_ - 1] != '.') text(".");
    text(name);
    put(x);
    if (!found_) cut(at);
  }
  template <class T> void item(u32 i, T& x) {
    if (found_ || !other_.good()) return;
    const u32 at = length_;
    index(i);
    put(x);
    if (!found_) cut(at);
  }
  template <class T> void put(T& x) {
    if constexpr (kNumber<T>) {
      T o;
      if (!other_.raw(&o, sizeof o)) {
        found_ = true;
        return;
      }
      if (std::memcmp(&o, &x, sizeof x)) {
        found_ = true;
        here_ = f64(x), there_ = f64(o);
      }
    } else if constexpr (std::is_array_v<T>) {
      for (u32 i = 0; i < std::extent_v<T>; i++) item(i, x[i]);
    } else describe(*this, x);
  }
  bool good() const { return !found_; }
  bool same() const { return !found_ && other_.finished(); }
  const char* path() const { return path_; }
  f64 here() const { return here_; }
  f64 there() const { return there_; }

 private:
  void text(const char* s) {
    while (*s && length_ + 1 < sizeof path_) path_[length_++] = *s++;
    path_[length_] = 0;
  }
  void index(u32 i);
  void cut(u32 to) { path_[length_ = to] = 0; }
  Reader other_;
  char path_[256] = {};
  u32 length_ = 0;
  bool found_ = false;
  f64 here_ = 0, there_ = 0;
};

template <class T> void writeTo(Array<u8>& out, const T& x) {
  Writer w(out);
  w.put(const_cast<T&>(x)); // describe() serves both directions, and a writer never changes anything
}
template <class T> bool readFrom(Span<const u8> in, T& x) {
  Reader r(in);
  r.put(x);
  return r.finished();
}
template <class T> u64 hashFields(const T& x, u64 seed = kHashStart) {
  Hashing h(seed);
  h.put(const_cast<T&>(x));
  return h.value();
}
}  // namespace eq
