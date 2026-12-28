// web/view/squeeze.ts is the other side of this.
#include "stream/pictures.h"
using namespace eq;
using namespace eq::stream;
static_assert(sizeof(Loss) == 32);
EQ_EXPORT void eq_squeeze(const u8* rgba, u32 wide, u32 high, u8* out, u32 care, u32 holes, Loss* loss) { squeeze(rgba, wide, high, out, *loss, care, holes); }
EQ_EXPORT void eq_halve(const u8* rgba, u32 wide, u32 high, u32 light, u32 holes, u8* out) { halve(rgba, wide, high, light, out, holes); }
EQ_EXPORT void eq_turn_over(u8* rgba, u32 wide, u32 high) { turnOver(rgba, wide, high); }
