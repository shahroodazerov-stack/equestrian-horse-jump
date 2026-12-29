// The door to horse/felt.h for script: web/horse/felt.ts writes how the horse of the riding is and reads what is felt of him.
#include "core/memory.h"
#include "horse/felt.h"

using namespace eq;
using namespace eq::horse;
namespace {
struct Ask { f32 high, pitch, speed, turn, foot[kLegs], down[kLegs], over, forehand, rein[2], shown, stands[kLegs], ground; };
struct Rider { Ask ask; Felt felt; Feels feels; };
}  // namespace

EQ_EXPORT Rider* eq_felt_make() { return memory::heap(MemTag::Horse).make<Rider>(1).data; }
EQ_EXPORT void eq_felt_free(Rider* h) { memory::heap(MemTag::Horse).free(h, sizeof(Rider)); }
EQ_EXPORT void eq_felt_clear(Rider* h) { h->feels = {}, h->felt = {}; }
EQ_EXPORT void eq_felt_step(Rider* h) {
  const Ask& a = h->ask;
  Drawn d{.high = a.high, .ground = a.ground, .pitch = a.pitch, .speed = a.speed, .turn = a.turn, .over = a.over > 0, .forehand = a.forehand, .shown = a.shown};
  for (u32 k = 0; k < kLegs; k++) d.foot[k] = a.foot[k], d.down[k] = a.down[k] > 0, d.stands[k] = a.stands[k];
  for (u32 i = 0; i < 2; i++) d.rein[i] = a.rein[i];
  feels(h->feels, d, 1.f / 120), h->felt = h->feels.felt;
}
