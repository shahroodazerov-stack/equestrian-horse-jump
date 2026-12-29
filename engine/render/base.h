// What every file of this folder starts with.
#pragma once
#include "core/math.h"

namespace eq::render {
// How bright a colour looks (Rec. 709).
EQ_INLINE constexpr f32 luminance(Vec3 c) { return .2126f * c.x + .7152f * c.y + .0722f * c.z; }
inline constexpr f32 kInfinity = __builtin_inff();
} // namespace eq::render
