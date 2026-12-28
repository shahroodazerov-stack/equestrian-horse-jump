#include "stream/steps.h"
using namespace eq;
using namespace eq::stream;
// The lowest and the highest so far lie in `ends`.
EQ_EXPORT void eq_steps_reach(const f32* samples, u32 count, f32* ends) { reach(samples, count, ends[0], ends[1]); }
EQ_EXPORT f32 eq_steps_scale(f32 low, f32 high) { return scaleFor(low, high); }
EQ_EXPORT void eq_steps_to(const f32* samples, u32 count, f32 scale, i16* steps) { toSteps(samples, count, scale, steps); }
EQ_EXPORT void eq_steps_from(const i16* steps, u32 count, f32 scale, f32* samples) { fromSteps(steps, count, scale, samples); }
EQ_EXPORT void eq_hall(const Hall* how, u32 count, f32* left, f32* right) { hall(*how, count, left, right); }
