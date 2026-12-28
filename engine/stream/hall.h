#pragma once
#include "core/base.h"

namespace eq::stream {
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
