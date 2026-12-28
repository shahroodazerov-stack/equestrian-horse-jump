#include "core/archive.h"
#include "core/jobs.h"
#include "core/log.h"
#include "core/os.h"
#include "core/profile.h"
#include "core/test.h"
namespace eq {
EQ_TEST(every_piece_is_done_once) {
  ScratchScope s;
  for (u32 n : {1u, 7u, 64u, 5000u, 100000u}) {
    Span<u32> seen = s.make<u32>(n);
    for (u32 round = 0; round < 20; round++) jobs::parallelFor(n, 13, [&](u32 b, u32 e, u32 c) {
        EQ_CHECK(b == c * 13 && e <= n && b < e);
        for (u32 i = b; i < e; i++) seen[i]++;
      });
    bool ok = true;
    for (u32 x : seen) ok &= x == 20;
    EXPECT(ok);
  }
}
EQ_TEST(sums_do_not_depend_on_the_threads) {
  // Numbers whose sum changes with the order.
  ScratchScope s;
  Span<f32> x = s.make<f32>(100000);
  Random r(2);
  for (f32& v : x) v = r.between(-1, 1) * eq::exp(r.between(-10, 10));
  const auto sum = [&] {
    return jobs::parallelReduce(u32(x.count), 100, 0.f, [&](u32 b, u32 e) { f32 t = 0; for (u32 i = b; i < e; i++) t += x[i]; return t; }, [](f32 a, f32 b) { return a + b; });
  };
  const f32 first = sum();
  for (int i = 0; i < 50; i++) EXPECT(sum() == first);
  jobs::shutdown();
  EXPECT(sum() == first); // without any threads
  jobs::init(1);
  EXPECT(sum() == first);
  jobs::shutdown(), jobs::init();
  SAME_BITS("sum", bitCast<u32>(first));
}
static u32 fib(u32 n) {
  if (n < 2) return n;
  u32 a = 0, b = 0;
  jobs::together([&] { a = fib(n - 1); }, [&] { b = fib(n - 2); });
  return a + b;
}
EQ_TEST(jobs_wait_for_jobs) {
  for (int i = 0; i < 5; i++) EXPECT(fib(16) == 987);
  std::atomic<u32> n{0};
  jobs::parallelFor(50, 1, [&](u32, u32, u32) { jobs::parallelFor(50, 1, [&](u32, u32, u32) { n.fetch_add(1); }); });
  EXPECT(n.load() == 2500);
}
EQ_TEST(many_small_jobs_and_the_background) {
  jobs::Counter now, later;
  static std::atomic<u32> a, b;
  a = b = 0;
  for (u32 i = 0; i < 20000; i++) jobs::run(now, [](void*) { a.fetch_add(1, std::memory_order_relaxed); }, nullptr);
  for (u32 i = 0; i < 1000; i++) jobs::run(later, [](void*) { b.fetch_add(1, std::memory_order_relaxed); }, nullptr, jobs::Priority::Background);
  jobs::wait(now);
  EXPECT(a.load() == 20000);
  jobs::wait(later);
  EXPECT(b.load() == 1000);
}
#if EQ_THREADS
EQ_TEST(a_foreign_thread_may_ask_too) {
  static std::atomic<u32> n;
  n = 0;
  os::Thread t[3];
  for (auto& x : t) EXPECT(os::start(x, [](void*) { for (int i = 0; i < 200; i++) jobs::parallelFor(100, 7, [](u32 b, u32 e, u32) { n.fetch_add(e - b); }); }, nullptr, "guest"));
  for (auto& x : t) os::join(x);
  EXPECT(n.load() == 60000);
}
#endif
EQ_TEST(profiler_adds_up) {
  profile::clear(), profile::enable(true), profile::nextPicture();
  {
    EQ_PROFILE("outer");
    for (int i = 0; i < 3; i++) {
      EQ_PROFILE("inner");
      const u64 t = os::now();
      while (os::now() - t < 2000000) {}
    }
    EQ_COUNT("poles", 5);
    EQ_COUNT("poles", 6);
  }
  jobs::parallelFor(8, 1, [](u32, u32, u32) { EQ_PROFILE("job"); });
  profile::enable(false), profile::nextPicture();
  profile::Row rows[8];
  const u32 n = profile::rows(rows);
  EXPECT(n == 3 && !std::strcmp(rows[0].name, "inner") && rows[0].calls == 3 && rows[0].ms >= 5.9f);
  for (u32 i = 0; i < n; i++) {
    if (!std::strcmp(rows[i].name, "outer")) EXPECT(rows[i].ms >= rows[0].ms && rows[i].own < rows[i].ms * .5f);
    if (!std::strcmp(rows[i].name, "job")) EXPECT(rows[i].calls == 8);
  }
  profile::Sum sums[4];
  EXPECT(profile::counts(sums) == 1 && sums[0].value == 11);
  Array<char> text(memory::heap(MemTag::Tools));
  profile::writeTrace(text);
  text.push(0);
  EXPECT(std::strstr(text.data(), "\"name\":\"inner\"") && std::strstr(text.data(), "]}"));
}

struct Leg {
  Vec3 joint;
  u32 hoof = 0;
};
struct Beast {
  Leg leg[4];
  FixedArray<u16, 8> marks;
  Random chance;
  f64 weight = 0;
};
template <class A> void describe(A& a, Leg& l) { a("joint", l.joint), a("hoof", l.hoof); }
template <class A> void describe(A& a, Beast& b) { a("leg", b.leg), a("marks", b.marks), a("chance", b.chance), a("weight", b.weight); }
EQ_TEST(one_description_for_everything) {
  Beast b;
  b.leg[2].joint = {1, 2, 3}, b.marks.push(7), b.marks.push(9), b.weight = 590;
  Array<u8> out(memory::heap(MemTag::Tools));
  writeTo(out, b);
  Beast c;
  EXPECT(readFrom(out.span(), c) && c.leg[2].joint.y == 2 && c.marks.count == 2 && c.marks[1] == 9 && hashFields(b) == hashFields(c));
  Difference same(out.span());
  same.put(c);
  EXPECT(same.same());
  c.leg[2].joint.y = 2.5f;
  Difference d(out.span());
  d.put(c);
  EXPECT(!d.same() && !std::strcmp(d.path(), "leg[2].joint.y") && d.here() == 2.5 && d.there() == 2 && hashFields(b) != hashFields(c));
  // Cut short at every length: no crash, and it says so.
  for (u32 n = 0; n < out.count(); n++) EXPECT(!readFrom(Span<const u8>(out.data(), n), c));
  SAME_BITS("fields", hashFields(b));
}
EQ_TEST(an_errand_goes_on_beside) {
  static jobs::Errand e;
  static u32 out[1000];
  for (u32 round = 1; round <= 200; round++) {
    // A second begin() waits for the first, so nobody writes over the other.
    e.begin([round] { for (u32& x : out) x = round; });
    e.begin([round] { for (u32& x : out) x = x * 3 + round; });
    e.end();
    bool right = true;
    for (const u32 x : out) right &= x == round * 4;
    EXPECT(right);
    e.end();
  }
}
}  // namespace eq
