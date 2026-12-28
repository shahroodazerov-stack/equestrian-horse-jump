// Shapes for the tests of this folder.
#pragma once
#include "render/simplify.h"
#include <algorithm>
#include <map>
struct Shape {
  std::vector<eq::f32> positions, normals, uvs; std::vector<eq::u32> indices;
  eq::u32 count() const { return eq::u32(positions.size() / 3); }
  const eq::render::MeshView view() const { eq::render::MeshView v; v.positions = positions.data(); v.normals = normals.empty() ? nullptr : normals.data(); v.uvs = uvs.empty() ? nullptr : uvs.data(); v.vertices = count(); return v; }
  void corner(eq::Vec3 p, eq::Vec3 n, eq::f32 u, eq::f32 v) { positions.insert(positions.end(), {p.x, p.y, p.z}); normals.insert(normals.end(), {n.x, n.y, n.z}); uvs.insert(uvs.end(), {u, v}); }
  void add(const Shape& o, eq::f32 k, eq::Vec3 at) { eq::u32 base = count(); for (eq::u32 i = 0; i < o.count(); i++) corner(o.view().at(i) * k + at, {o.normals[3 * i], o.normals[3 * i + 1], o.normals[3 * i + 2]}, o.uvs[2 * i], o.uvs[2 * i + 1]); for (eq::u32 i : o.indices) indices.push_back(base + i); }
};
template<class F> Shape grid(int nx, int ny, F at) { Shape s; for (int y = 0; y <= ny; y++) for (int x = 0; x <= nx; x++) at(s, eq::f32(x) / eq::f32(nx), eq::f32(y) / eq::f32(ny)); for (int y = 0; y < ny; y++) for (int x = 0; x < nx; x++) { eq::u32 a = eq::u32(y * (nx + 1) + x), b = a + 1, c = a + eq::u32(nx) + 1, d = c + 1; s.indices.insert(s.indices.end(), {a, c, b, b, c, d}); } return s; }
template<class F> Shape sheet(int n, F height) { return grid(n, n, [&](Shape& s, eq::f32 u, eq::f32 v) { eq::f32 x = 2 * u - 1, z = 2 * v - 1, e = .01f; s.corner({x, height(x, z), z}, eq::normalize({height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)}), u, v); }); }
inline Shape pipe(int round, int along) { return grid(round, along, [&](Shape& s, eq::f32 u, eq::f32 v) { eq::f32 a = u == 1 ? 0 : 2 * eq::kPi * u; eq::Vec3 n{eq::cos(a), 0, eq::sin(a)}; s.corner({.2f * n.x, 3 * v, .2f * n.z}, n, u, v); }); }
inline Shape ball(int n) {
  // A cube blown up: no poles.
  Shape s; const eq::Vec3 axes[6][3] = {{{1, 0, 0}, {0, 1, 0}, {0, 0, 1}}, {{-1, 0, 0}, {0, 0, 1}, {0, 1, 0}}, {{0, 1, 0}, {0, 0, 1}, {1, 0, 0}}, {{0, -1, 0}, {1, 0, 0}, {0, 0, 1}}, {{0, 0, 1}, {1, 0, 0}, {0, 1, 0}}, {{0, 0, -1}, {0, 1, 0}, {1, 0, 0}}};
  std::map<std::vector<int>, eq::u32> known;
  for (auto& a : axes) { std::vector<eq::u32> at; for (int j = 0; j <= n; j++) for (int i = 0; i <= n; i++) { eq::Vec3 p = a[0] * eq::f32(n) + a[1] * eq::f32(2 * i - n) + a[2] * eq::f32(2 * j - n); std::vector<int> key{int(p.x), int(p.y), int(p.z)}; auto it = known.find(key); if (it == known.end()) { eq::Vec3 q = eq::normalize(p); it = known.emplace(key, s.count()).first; s.corner(q, q, 0, 0); } at.push_back(it->second); }
    for (int j = 0; j < n; j++) for (int i = 0; i < n; i++) { eq::u32 k = eq::u32(j * (n + 1) + i), w = eq::u32(n) + 1; s.indices.insert(s.indices.end(), {at[k], at[k + 1], at[k + w], at[k + 1], at[k + w + 1], at[k + w]}); } }
  return s;
}
inline eq::f32 area(const Shape& s, const std::vector<eq::u32>& t) { eq::f32 sum = 0; for (size_t i = 0; i < t.size(); i += 3) { eq::Vec3 a = s.view().at(t[i]); sum += .5f * eq::length(eq::cross(s.view().at(t[i + 1]) - a, s.view().at(t[i + 2]) - a)); } return sum; }
// Every edge has a neighbour that runs the other way.
inline bool closed(const std::vector<eq::u32>& point, const std::vector<eq::u32>& t) { std::map<std::pair<eq::u32, eq::u32>, int> e; for (size_t i = 0; i < t.size(); i += 3) for (int k = 0; k < 3; k++) e[{point[t[i + k]], point[t[i + (k + 1) % 3]]}]++; for (auto& [k, n] : e) if (n != 1 || !e.count({k.second, k.first})) return false; return true; }
