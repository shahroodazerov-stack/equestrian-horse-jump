// WASM exports for the 2-wave per-frame task graph (Wave 1 Sim, Wave 2 Cull).
#include "core/frame_graph.h"

using namespace eq;

namespace {
u32 waveStatsBuf[8] = {};
}  // namespace

EQ_EXPORT void eq_wave1_begin() { jobs::wave1Begin(); }
EQ_EXPORT void eq_wave1_sync() { jobs::wave1Sync(); }
EQ_EXPORT void eq_wave2_begin() { jobs::wave2Begin(); }
EQ_EXPORT void eq_wave2_sync() { jobs::wave2Sync(); }

// Returns pointer to u32[8]: [simUs, cullUs, simTasks, cullTasks, workers, frame, 0, 0].
EQ_EXPORT const u32* eq_wave_stats() {
  const jobs::WaveStats s = jobs::waveStats();
  waveStatsBuf[0] = u32(min<u64>(s.simNs / 1000ull, 0xffffffffull));
  waveStatsBuf[1] = u32(min<u64>(s.cullNs / 1000ull, 0xffffffffull));
  waveStatsBuf[2] = s.simTasks;
  waveStatsBuf[3] = s.cullTasks;
  waveStatsBuf[4] = s.workers;
  waveStatsBuf[5] = s.frame;
  waveStatsBuf[6] = 0;
  waveStatsBuf[7] = 0;
  return waveStatsBuf;
}
