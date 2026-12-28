// Included by containers.h.
namespace eq {
namespace sorting {
template <class T, class B> void insertion(T* a, usize n, B& before) {
  for (usize i = 1; i < n; i++) {
    T x = static_cast<T&&>(a[i]);
    usize j = i;
    for (; j && before(x, a[j - 1]); j--) a[j] = static_cast<T&&>(a[j - 1]);
    a[j] = static_cast<T&&>(x);
  }
}
template <class T, class B> void sift(T* a, usize i, usize n, B& before) {
  for (usize c; (c = 2 * i + 1) < n; i = c) {
    if (c + 1 < n && before(a[c], a[c + 1])) c++;
    if (!before(a[i], a[c])) return;
    std::swap(a[i], a[c]);
  }
}
template <class T, class B> void heap(T* a, usize n, B& before) {
  for (usize i = n / 2; i--;) sift(a, i, n, before);
  while (n > 1) std::swap(a[0], a[--n]), sift(a, 0, n, before);
}
// Quicksort by the middle of three. Turns to the heap when it is dealt bad cards.
template <class T, class B> void quick(T* a, usize n, int depth, B& before) {
  while (n > 24) {
    if (!depth--) return heap(a, n, before);
    T *l = a, *m = a + n / 2, *r = a + n - 1;
    if (before(*m, *l)) std::swap(*m, *l);
    if (before(*r, *m)) {
      std::swap(*r, *m);
      if (before(*m, *l)) std::swap(*m, *l);
    }
    std::swap(*m, *(r - 1));
    T& pivot = *(r - 1);
    T *i = l, *j = r - 1;
    for (;;) {
      while (before(*++i, pivot)) {}
      while (before(pivot, *--j)) {}
      if (i >= j) break;
      std::swap(*i, *j);
    }
    std::swap(*i, pivot);
    const usize left = usize(i - a), right = n - left - 1;
    if (left < right) quick(a, left, depth, before), a = i + 1, n = right;
    else quick(i + 1, right, depth, before), n = left;
  }
  insertion(a, n, before);
}
}  // namespace sorting
template <class T, class Before> void sort(Span<T> s, Before&& before) {
  if (s.count > 1) sorting::quick(s.data, s.count, 2 * int(highestBit(s.count)) + 2, before);
}
}  // namespace eq
