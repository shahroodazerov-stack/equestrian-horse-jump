// Detail for heavy meshes, for script. A second core builds the pieces with its own engine and gives them to
// the page (web/engine/render/pieces-core.ts), and the page asks for each picture which of them to draw
// (web/engine/render/pieces.ts).
#include "render/pieces.h"
#include "core/profile.h"
using namespace eq;
using namespace eq::render;
namespace {
std::vector<Four> made;
std::vector<u32> indices;
struct { const Four* pieces; u32 fours; const u32* indices; u32 count; PieceReport report; } answer;
// The lens, as three.js has it: written once for each camera, and asked for each mesh.
struct Lens { Mat4 view, projection; f32 height = 1, pixels = .7f; Mat4 both; Vec3 eye; bool parallel = false, flipped = false; } lens;
Cut last;
}  // namespace
namespace eq::render {
void renderLensSnapshot(Mat4& view, Mat4& projection, f32& height, f32& pixels) {
  view = lens.view, projection = lens.projection, height = lens.height, pixels = lens.pixels;
}
}  // namespace eq::render
EQ_EXPORT const void* render_pieces_build(const f32* positions, const f32* normals, const f32* uvs, const f32* more, const f32* weight, u32 extras, u32 vertices, const u32* index, u32 count, u32 prune) {
  EQ_CHECK(extras <= MeshView::mostExtras, "too many numbers for each corner");
  MeshView m;
  m.positions = positions, m.normals = normals, m.uvs = uvs, m.more = more, m.weight = weight, m.extras = extras, m.vertices = vertices;
  PieceOptions o; o.prune = prune != 0;
  answer.report = makePieces(m, std::vector<u32>(index, index + count), o, made, indices);
  answer.pieces = made.data(), answer.fours = u32(made.size()), answer.indices = indices.data(), answer.count = u32(indices.size());
  return &answer;
}
EQ_EXPORT f32* render_lens() { return &lens.view.c[0].x; }
// Behind the two matrices lie the height of the picture in points, and how many points an error may have.
EQ_EXPORT void render_lens_set() {
  lens.both = mul(lens.projection, lens.view);
  const Mat4 back = inverseAffine(lens.view);
  lens.parallel = lens.projection.c[3].w == 1;
  lens.eye = lens.parallel ? -back.c[2].xyz() : back.c[3].xyz();
  const Mat4& v = lens.view;
  lens.flipped = dot(cross(v.c[0].xyz(), v.c[1].xyz()), v.c[2].xyz()) < 0;
}
// What of one mesh to draw. `world` is where it stands, or nothing where the mesh is in metres of the place already.
EQ_EXPORT const Cut* render_pieces_choose(const Four* pieces, u32 fours, const Mat4* world, u32 backs, f32 more, u32 bytes, i32* starts, i32* counts) {
  EQ_PROFILE("render.pieces");
  Look l;
  Mat4 clip = lens.both;
  l.eye = lens.eye, l.parallel = lens.parallel;
  f32 stretch = 1;
  if (world) {
    clip = mul(clip, *world);
    const Mat4 in = inverseAffine(*world);
    l.eye = lens.parallel ? normalize(mulDirection(in, l.eye)) : mulPoint(in, l.eye);
    const f32 a = length(world->c[0].xyz()), b = length(world->c[1].xyz()), c = length(world->c[2].xyz());
    // Metres of the mesh are not those of the place. Where it is stretched in one way only, the longest counts.
    stretch = lens.parallel ? max(a, max(b, c)) : max(a, max(b, c)) / max(1e-6f, min(a, min(b, c)));
  }
  const auto row = [&](u32 i) { return Vec4((&clip.c[0].x)[i], (&clip.c[1].x)[i], (&clip.c[2].x)[i], (&clip.c[3].x)[i]); };
  const Vec4 x = row(0), y = row(1), z = row(2), w = row(3);
  l.planes[0] = w + x, l.planes[1] = w + x * -1, l.planes[2] = w + y, l.planes[3] = w + y * -1, l.planes[4] = w + z * -1, l.planes[5] = w + z;
  for (Vec4& p : l.planes) { const f32 n = length(p.xyz()); p = p * (1 / max(n, 1e-20f)); p.w += more; }
  l.fine = lens.pixels * 2 / (lens.projection.c[1].y * lens.height) / stretch;
  l.near = 1e-3f;
  l.backs = backs || lens.flipped;
  last = choose({pieces, fours}, l, bytes, starts, counts);
  return &last;
}
// A mesh that bends, a horse or a rider: where a piece of it is just now only the card knows. All of it, as
// coarse as an error of so many metres allows.
EQ_EXPORT const Cut* render_pieces_level(const Four* pieces, u32 fours, f32 metres, u32 bytes, i32* starts, i32* counts) {
  Look l;
  l.planeCount = 0, l.fine = metres, l.parallel = true, l.backs = true;
  last = choose({pieces, fours}, l, bytes, starts, counts);
  return &last;
}
