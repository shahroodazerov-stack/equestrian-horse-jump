// Real ground under the hooves: turf, sand, a track, gravel, mud, as engine/physics/ground/soil.h knows them. Each end of a hoof
// goes in as far as this soil lets it, stands in its own hole, comes out with hardly any push, and holds by what sticks
// and rubs. Where others have trodden it firm he goes in less.
//
//   Treads t;t.lies(phys::Footing::Sand,.4f);            // once, or where the ground changes
//   ground=t.under(ground);                              // every step: the same ground as before, with this soil on it
//
// Without it a hoof stands on hard rubber. 384 bytes, and part of a snapshot.
#pragma once
#include "horse/body.h"
#include "physics/ground/sole.h"

namespace eq::horse {
struct Treads {
  phys::Sole sole[kLegs][2];     // toe, heel
  phys::Soil soil = {};
  f32 studs = 0;                 // what they add to the friction
  phys::Bed* bed = nullptr;      // the holes of everybody, or nought: then only his own while he stands in it
  i32 tick = 0;
  f32 slick[kLegs] = {};         // s that this one finds no hold: something under it gave way
  Vec3 from[kLegs];              // where each came down
  bool in[kLegs] = {};

  void lies(phys::Footing footing, f32 wet, f32 firm = 0);
  Ground under(const Ground& g);
  // After a step, w as he is then: a hoof that has come out leaves its hole to the others. fast: m/s of the horse.
  void leaves(const Body& b, const Anatomy& a, const Work& w, f32 fast);
};
}  // namespace eq::horse
