#include "anim/coat.h"
#include "core/jobs.h"
using namespace eq;
using namespace eq::anim;
EQ_EXPORT Coat* eq_coat_make(int count, int bones) { return coatMake(memory::heap(MemTag::Anim), count, bones); }
EQ_EXPORT Skirts* eq_skirts_make(Coat* c, int coat, int legs, int cloth, int leg) { return skirtsMake(*c, coat, legs, cloth, leg); }
EQ_EXPORT Sleeve* eq_sleeve_make(Coat* c, int places, int free, int corners, int faces, int parts) {
  return sleeveMake(*c, places, free, corners, faces, parts);
}
// 0 places, 1 slopes, 2 the matrices of the bones on the way in
EQ_EXPORT void* eq_coat_part(Coat* c, int i) {
  void* const p[] = {c->at, c->up, c->in};
  return p[i];
}
EQ_EXPORT void eq_coat_bind(Coat* c, const Skeleton* skel) {
  if (c) c->skel = skel;
}
EQ_EXPORT void eq_coat_bones(Coat* c) {
  if (c->skel) {
    const int n = min(c->bones, c->skel->bones);
    for (int i = 0; i < n; i++) {
      const Mat4& m = c->skel->local[i];
      c->bone[i] = {m.c[0].xyz(), m.c[1].xyz(), m.c[2].xyz(), m.c[3].xyz()};
    }
    return;
  }
  for (int i = 0; i < c->bones; i++) c->bone[i] = read16(c->in + 16 * i);
}
// 0 to, 1 loose, 2 cloth, 3 leg, 4 corners
EQ_EXPORT void* eq_skirts_part(Skirts* s, int i) {
  void* const p[] = {s->to, s->loose, s->cloth, s->leg, s->corner};
  return p[i];
}
// 0 corners at the places, 1 much, 2 first, 3 bone, 4 part, 5 away, 6 face, 7 corner, 8 place, 9 sign, 10 look
EQ_EXPORT void* eq_sleeve_part(Sleeve* s, int i) {
  void* const p[] = {s->at, s->much, s->first, s->bone, s->part, s->away, s->face, s->corner, s->place, s->sign, s->look};
  return p[i];
}
// A shoulder is only noted here. It is laid with the skirts, when all the bones of this picture are known.
EQ_EXPORT void eq_sleeve_lay(Coat* c, Sleeve* s, f32 much) {
  if (c->joints < 2) c->raised[c->joints++] = {s, much};
}
EQ_EXPORT Crook* eq_crook_make(Coat* c, int corners, int bends) { return corners < 1 || bends < 2 ? nullptr : crookMake(*c, corners, bends); }
// 0 corner, 1 places, 2 slopes
EQ_EXPORT void* eq_crook_part(Crook* k, int i) {
  void* const p[] = {k->corner, k->place, k->slope};
  return p[i];
}
// Noted like a shoulder.
EQ_EXPORT void eq_crook_lay(Coat* c, Crook* k, int from, f32 share) {
  if (c->crooks < 2 && from >= 0 && from + 1 < k->bends) c->bent[c->crooks++] = {k, from, share};
}
// skirts: nothing if they hang as they were sewn. had: nought when script has put them back since the last picture.
// The places and slopes are ready when the errand is.
EQ_EXPORT void eq_coat_lay(Coat* c, Skirts* skirts, int pelvis, int had, jobs::Errand* errand) {
  if (skirts && !had) skirts->had = 0;
  errand->begin([=] {
    for (int i = 0; i < c->joints; i++) sleeveLay(*c, *c->raised[i].joint, c->raised[i].much);
    for (int i = 0; i < c->crooks; i++) crookLay(*c, *c->bent[i].crook, c->bent[i].from, c->bent[i].share);
    c->joints = c->crooks = 0;
    if (skirts) skirtsLay(*c, *skirts, c->bone[pelvis]);
  });
}
EQ_EXPORT void eq_coat_free(Coat* c) { destroy(memory::heap(MemTag::Anim), c); }
