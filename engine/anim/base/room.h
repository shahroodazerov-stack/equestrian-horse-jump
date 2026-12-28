// The memory of one instance. It is handed out from the front while something is set up and never
// given back: whoever is done with a horse lets go of the whole instance. After seal() nobody may
// ask for more, because growing the memory would take the arrays away from the page that reads them.
#pragma once
#include <stdint.h>
#include <stddef.h>
namespace eq::anim{
struct Room{char*next,*end;bool sealed,full;};
extern Room room;
void*take(size_t bytes,size_t align=16);
template<class T>inline T*make(size_t n){return (T*)take(sizeof(T)*n,alignof(T)<16?16:alignof(T));}
}
