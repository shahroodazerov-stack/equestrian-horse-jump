#include "stream/hall.h"
using namespace eq;
using namespace eq::stream;
EQ_EXPORT void eq_hall(const Hall* how, u32 count, f32* left, f32* right) { hall(*how, count, left, right); }
