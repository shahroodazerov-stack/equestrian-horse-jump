#include "../base/room.h"
#include "abi.h"
ABI int anim_version(){return 1;}
// From here on the memory keeps its size, and what the page has laid over it stays where it is.
ABI int anim_seal(){eq::anim::room.sealed=true;return !eq::anim::room.full;}
ABI void*anim_take(int bytes){return eq::anim::take((size_t)bytes);}
