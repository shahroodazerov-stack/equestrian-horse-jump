// SOUNDS THAT WAIT. A sound card wants four bytes for every sample, and the game has forty-seven million of them. Until one
// is played they wait as whole numbers of two bytes, each take on a scale of its own, a power of two: what a recording of
// sixteen bits said comes back bit for bit, and a quiet take keeps its fine steps (web/sound/pack.ts).
#pragma once
#include "core/base.h"

namespace eq::stream {
// The lowest and the highest of a take, or of a part of it: starts from what `low` and `high` are already, which is 0 at first.
void reach(const f32* samples, u32 count, f32& low, f32& high);
// The smallest power of two, from 2^-14 up, on which both of them still have a step.
f32 scaleFor(f32 low, f32 high);
// To the nearest step, halves upwards. scale is that of scaleFor().
void toSteps(const f32* samples, u32 count, f32 scale, i16* steps);
void fromSteps(const i16* steps, u32 count, f32 scale, f32* samples);
// What a hall answers to a clap: noise that thins out, every pitch in a time of its own (web/reflections.ts, which has
// the same in script, sample for sample). The numbers of `Hall` come from there.
struct Hall {
  f64 step;               // seconds for a sample
  f64 low, high, thin;    // how fast three filters follow the noise
  f64 fall[3];            // what is left of each pitch a sample later
  u32 start[2], fade;     // where each ear hears the first of it, and how many samples the end takes
};
void hall(const Hall& how, u32 count, f32* left, f32* right);
}  // namespace eq::stream
