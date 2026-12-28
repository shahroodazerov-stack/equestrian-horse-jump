#include "core/math.h"

namespace eq {
Quat Quat::between(Vec3 a, Vec3 b) {
  const f32 d = dot(a, b);
  if (d < -0.999999f) { // half a turn around anything square to a
    Vec3 s, t;
    basis(a, s, t);
    return {s.x, s.y, s.z, 0};
  }
  const Vec3 c = cross(a, b);
  return normalize(Quat{c.x, c.y, c.z, 1 + d});
}
Quat Quat::fromRotation(Vec3 v) {
  const f32 a = length(v);
  if (a < 1e-6f) return normalize(Quat{v.x * .5f, v.y * .5f, v.z * .5f, 1});
  const SinCos s = sincos(a * .5f);
  const f32 k = s.sin / a;
  return {v.x * k, v.y * k, v.z * k, s.cos};
}
Vec3 toRotation(Quat q) {
  if (q.w < 0) q = -q;
  const Vec3 v{q.x, q.y, q.z};
  const f32 s = length(v);
  if (s < 1e-6f) return v * 2;
  return v * (2 * atan2(s, q.w) / s);
}
Quat nlerp(Quat a, Quat b, f32 t) {
  if (dot(a, b) < 0) b = -b;
  return normalize(Quat{lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t), lerp(a.w, b.w, t)});
}
Quat slerp(Quat a, Quat b, f32 t) {
  f32 d = dot(a, b);
  if (d < 0) b = -b, d = -d;
  if (d > .9995f) return nlerp(a, b, t);
  // The angle by atan2, which keeps its digits where acos loses them.
  const Quat o{b.x - a.x * d, b.y - a.y * d, b.z - a.z * d, b.w - a.w * d};
  const f32 n = sqrt(dot(o, o));
  const SinCos s = sincos(atan2(n, d) * t);
  const f32 k = s.sin / n;
  return normalize(Quat{a.x * s.cos + o.x * k, a.y * s.cos + o.y * k, a.z * s.cos + o.z * k, a.w * s.cos + o.w * k});
}
Quat integrate(Quat q, Vec3 angular, f32 dt) { return normalize(Quat::fromRotation(angular * dt) * q); }
void swingTwist(Quat q, Vec3 axis, Quat& swing, Quat& twist) {
  const f32 along = q.x * axis.x + q.y * axis.y + q.z * axis.z;
  // Half a turn square to the axis has no twist of its own.
  twist = normalize(Quat{axis.x * along, axis.y * along, axis.z * along, q.w});
  swing = q * conjugate(twist);
}

Mat3 inverse(const Mat3& m) {
  const Vec3 a = cross(m.c[1], m.c[2]), b = cross(m.c[2], m.c[0]), c = cross(m.c[0], m.c[1]);
  const f32 d = dot(m.c[0], a);
  if (d == 0) return Mat3::zero();
  return transpose(Mat3{{a, b, c}}) * (1 / d);
}
Mat3 toMat3(Quat q) {
  const f32 x = q.x * 2, y = q.y * 2, z = q.z * 2;
  const f32 xx = q.x * x, yy = q.y * y, zz = q.z * z, xy = q.x * y, xz = q.x * z, yz = q.y * z, wx = q.w * x, wy = q.w * y, wz = q.w * z;
  return {{{1 - (yy + zz), xy + wz, xz - wy}, {xy - wz, 1 - (xx + zz), yz + wx}, {xz + wy, yz - wx, 1 - (xx + yy)}}};
}
Quat toQuat(const Mat3& m) {
  const f32 xx = m.c[0].x, yy = m.c[1].y, zz = m.c[2].z;
  // Starts from the largest of the four, so that nothing is divided by a small number.
  if (xx + yy + zz > 0) {
    const f32 s = sqrt(1 + xx + yy + zz) * 2;
    return normalize(Quat{(m.c[1].z - m.c[2].y) / s, (m.c[2].x - m.c[0].z) / s, (m.c[0].y - m.c[1].x) / s, s * .25f});
  }
  if (xx > yy && xx > zz) {
    const f32 s = sqrt(1 + xx - yy - zz) * 2;
    return normalize(Quat{s * .25f, (m.c[1].x + m.c[0].y) / s, (m.c[2].x + m.c[0].z) / s, (m.c[1].z - m.c[2].y) / s});
  }
  if (yy > zz) {
    const f32 s = sqrt(1 + yy - xx - zz) * 2;
    return normalize(Quat{(m.c[1].x + m.c[0].y) / s, s * .25f, (m.c[2].y + m.c[1].z) / s, (m.c[2].x - m.c[0].z) / s});
  }
  const f32 s = sqrt(1 + zz - xx - yy) * 2;
  return normalize(Quat{(m.c[2].x + m.c[0].z) / s, (m.c[2].y + m.c[1].z) / s, s * .25f, (m.c[0].y - m.c[1].x) / s});
}
void diagonalize(const Mat3& m, Vec3& d, Quat& r) {
  // Jacobi: turns the largest number beside the diagonal to nought, again and again.
  Mat3 a = m, v;
  for (int round = 0; round < 24; round++) {
    const f32 xy = abs(a.c[1].x), xz = abs(a.c[2].x), yz = abs(a.c[2].y);
    int p = 0, q = 1;
    f32 most = xy;
    if (xz > most) p = 0, q = 2, most = xz;
    if (yz > most) p = 1, q = 2, most = yz;
    if (most <= 1e-7f * (abs(a.c[0].x) + abs(a.c[1].y) + abs(a.c[2].z))) break;
    const f32 h = (a.c[q][q] - a.c[p][p]) / (2 * a.c[q][p]);
    const f32 t = copySign(1.f, h) / (abs(h) + sqrt(h * h + 1)), c = 1 / sqrt(t * t + 1), s = t * c;
    Mat3 j;
    j.c[p][p] = c, j.c[q][q] = c, j.c[q][p] = s, j.c[p][q] = -s;
    a = mul(transpose(j), mul(a, j));
    v = mul(v, j);
  }
  d = {a.c[0].x, a.c[1].y, a.c[2].z};
  if (determinant(v) < 0) v.c[2] = -v.c[2];
  r = toQuat(v);
}

Mat4 transpose(const Mat4& m) {
  F4 a = wide(m.c[0]), b = wide(m.c[1]), c = wide(m.c[2]), d = wide(m.c[3]);
  transpose(a, b, c, d);
  Mat4 r;
  a.store(&r.c[0].x), b.store(&r.c[1].x), c.store(&r.c[2].x), d.store(&r.c[3].x);
  return r;
}
Mat4 inverse(const Mat4& m) {
  // By the products of two rows each, after Laplace.
  const Vec4 &a = m.c[0], &b = m.c[1], &c = m.c[2], &d = m.c[3];
  const f32 s0 = a.x * b.y - b.x * a.y, s1 = a.x * b.z - b.x * a.z, s2 = a.x * b.w - b.x * a.w;
  const f32 s3 = a.y * b.z - b.y * a.z, s4 = a.y * b.w - b.y * a.w, s5 = a.z * b.w - b.z * a.w;
  const f32 c5 = c.z * d.w - d.z * c.w, c4 = c.y * d.w - d.y * c.w, c3 = c.y * d.z - d.y * c.z;
  const f32 c2 = c.x * d.w - d.x * c.w, c1 = c.x * d.z - d.x * c.z, c0 = c.x * d.y - d.x * c.y;
  const f32 det = s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0;
  const f32 k = det == 0 ? 0 : 1 / det;
  Mat4 r;
  r.c[0] = Vec4(b.y * c5 - b.z * c4 + b.w * c3, -a.y * c5 + a.z * c4 - a.w * c3, d.y * s5 - d.z * s4 + d.w * s3, -c.y * s5 + c.z * s4 - c.w * s3) * k;
  r.c[1] = Vec4(-b.x * c5 + b.z * c2 - b.w * c1, a.x * c5 - a.z * c2 + a.w * c1, -d.x * s5 + d.z * s2 - d.w * s1, c.x * s5 - c.z * s2 + c.w * s1) * k;
  r.c[2] = Vec4(b.x * c4 - b.y * c2 + b.w * c0, -a.x * c4 + a.y * c2 - a.w * c0, d.x * s4 - d.y * s2 + d.w * s0, -c.x * s4 + c.y * s2 - c.w * s0) * k;
  r.c[3] = Vec4(-b.x * c3 + b.y * c1 - b.z * c0, a.x * c3 - a.y * c1 + a.z * c0, -d.x * s3 + d.y * s1 - d.z * s0, c.x * s3 - c.y * s1 + c.z * s0) * k;
  return r;
}
Mat4 inverseAffine(const Mat4& m) {
  const Mat3 r = inverse(Mat3{{m.c[0].xyz(), m.c[1].xyz(), m.c[2].xyz()}});
  Mat4 o;
  o.c[0] = {r.c[0], 0}, o.c[1] = {r.c[1], 0}, o.c[2] = {r.c[2], 0};
  o.c[3] = {-mul(r, m.c[3].xyz()), 1};
  return o;
}
Mat4 compose(Vec3 p, Quat q, Vec3 scale) {
  const Mat3 r = toMat3(q);
  Mat4 o;
  o.c[0] = {r.c[0] * scale.x, 0}, o.c[1] = {r.c[1] * scale.y, 0}, o.c[2] = {r.c[2] * scale.z, 0}, o.c[3] = {p, 1};
  return o;
}
Mat4 toMat4(const Transform& t) { return compose(t.p, t.q, Vec3(t.scale)); }
Mat4 viewOf(const Transform& t) { return toMat4(inverse(Transform{t.p, t.q, 1})); }
Transform lookAt(Vec3 from, Vec3 to, Vec3 up) {
  const Vec3 back = normalize(from - to, {0, 0, 1});
  Vec3 right = cross(up, back);
  if (lengthSquared(right) < 1e-10f) { // straight up or down
    Vec3 other;
    basis(back, right, other);
  }
  right = normalize(right);
  return {from, toQuat(Mat3{{right, cross(back, right), back}}), 1};
}
Mat4 perspective(f32 fovY, f32 aspect, f32 near, f32 far) {
  const f32 t = 1 / tan(fovY * .5f);
  Mat4 m;
  m.c[0] = {t / aspect, 0, 0, 0}, m.c[1] = {0, t, 0, 0};
  if (isFinite(far)) m.c[2] = {0, 0, near / (far - near), -1}, m.c[3] = {0, 0, near * far / (far - near), 0};
  else m.c[2] = {0, 0, 0, -1}, m.c[3] = {0, 0, near, 0};
  return m;
}
Mat4 orthographic(f32 left, f32 right, f32 bottom, f32 top, f32 near, f32 far) {
  Mat4 m;
  m.c[0] = {2 / (right - left), 0, 0, 0}, m.c[1] = {0, 2 / (top - bottom), 0, 0}, m.c[2] = {0, 0, 1 / (far - near), 0};
  m.c[3] = {-(right + left) / (right - left), -(top + bottom) / (top - bottom), far / (far - near), 1};
  return m;
}

Aabb transform(const Mat4& m, const Aabb& a) {
  if (a.empty()) return a;
  const Vec3 c = mulPoint(m, a.centre()), h = a.half();
  const Vec3 e = abs(m.c[0].xyz()) * h.x + abs(m.c[1].xyz()) * h.y + abs(m.c[2].xyz()) * h.z;
  return {c - e, c + e};
}
bool intersect(const Ray& r, const Aabb& b, f32 reach, f32& enter, f32& leave) {
  f32 in = 0, out = reach;
  for (int k = 0; k < 3; k++) {
    if (r.along[k] == 0) { // beside the box or between its sides all the way
      if (r.from[k] < b.lo[k] || r.from[k] > b.hi[k]) return false;
      continue;
    }
    const f32 s = 1 / r.along[k], p = (b.lo[k] - r.from[k]) * s, q = (b.hi[k] - r.from[k]) * s;
    in = max(in, min(p, q)), out = min(out, max(p, q));
  }
  enter = in, leave = out;
  return in <= out;
}

Frustum Frustum::of(const Mat4& m) {
  const Mat4 t = transpose(m); // its columns are the rows of m
  const Vec4 row[4] = {t.c[0], t.c[1], t.c[2], t.c[3]};
  // -w<=x<=w, -w<=y<=w, 0<=z<=w
  Vec4 p[8] = {row[3] + row[0], row[3] + row[0] * -1, row[3] + row[1], row[3] + row[1] * -1, row[2], row[3] + row[2] * -1};
  for (int i = 0; i < 6; i++) {
    const f32 n = length(p[i].xyz());
    p[i] = n > 1e-12f ? p[i] * (1 / n) : Vec4{0, 0, 0, 1}; // a far plane at infinity never hides anything
  }
  p[6] = p[7] = p[0];
  Frustum f;
  for (int k = 0; k < 2; k++) {
    const Vec4* q = p + k * 4;
    f.x[k] = F4(q[0].x, q[1].x, q[2].x, q[3].x), f.y[k] = F4(q[0].y, q[1].y, q[2].y, q[3].y);
    f.z[k] = F4(q[0].z, q[1].z, q[2].z, q[3].z), f.d[k] = F4(q[0].w, q[1].w, q[2].w, q[3].w);
  }
  return f;
}
bool sees(const Frustum& f, const Aabb& b) {
  const Vec3 c = b.centre(), h = b.half();
  for (int k = 0; k < 2; k++) {
    const F4 away = f.x[k] * F4(c.x) + f.y[k] * F4(c.y) + f.z[k] * F4(c.z) + f.d[k];
    const F4 reach = abs(f.x[k]) * F4(h.x) + abs(f.y[k]) * F4(h.y) + abs(f.z[k]) * F4(h.z);
    if (any(away + reach < F4::zero())) return false;
  }
  return true;
}
bool sees(const Frustum& f, Vec3 c, f32 radius) {
  for (int k = 0; k < 2; k++)
    if (any(f.x[k] * F4(c.x) + f.y[k] * F4(c.y) + f.z[k] * F4(c.z) + f.d[k] < F4(-radius))) return false;
  return true;
}
}  // namespace eq
