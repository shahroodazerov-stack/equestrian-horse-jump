#include "stream/hall.h"
#include <cmath>

namespace eq::stream {
void hall(const Hall& how, u32 count, f32* left, f32* right) {
  f32* ears[2] = {left, right};
  u32 seed = 1900;
  f64 sum = 0;
  for (u32 ear = 0; ear < 2; ear++) {
    f32* d = ears[ear];
    f64 e[3] = {.8, 1, .7}, p = 0, q = 0, r = 0;
    for (u32 i = 0; i < how.start[ear] && i < count; i++) d[i] = 0;
    for (u32 i = how.start[ear]; i < count; i++) {
      seed = seed * 1664525u + 1013904223u;
      const f64 x = f64(i32(seed)) / 2147483648.0;
      p += how.low * (x - p);
      q += how.high * (x - q);
      r += how.thin * (p - r);
      const f64 rise = (i * how.step - .04) / .09;
      d[i] = f32((rise < 1 ? rise : 1) * ((p - r) * 2.2 * e[0] + (q - p) * e[1] + (x - q) * e[2] * .5));
      for (u32 k = 0; k < 3; k++) e[k] *= how.fall[k];
    }
    for (u32 i = 0; i < how.fade && i < count; i++) d[count - 1 - i] = f32(d[count - 1 - i] * (f64(i) / how.fade));
    for (u32 i = 0; i < count; i++) sum += f64(d[i]) * d[i];
  }
  if (!(sum > 0)) return;
  // As loud as any other hall.
  const f64 even = 1 / std::sqrt(sum / 2);
  for (f32* d : ears)
    for (u32 i = 0; i < count; i++) d[i] = f32(d[i] * even);
}
}  // namespace eq::stream
