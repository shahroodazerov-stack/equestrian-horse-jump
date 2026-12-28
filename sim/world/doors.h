// The fences of the engine (engine/physics/fence/course.h) for a riding, in the words of over.h. A riding of today calls
// over::step(w.way,posts,n,s). One that rides with these calls doors::step(posts,n,s), keeps no `way` of its own, and links the
// objects of tools/compile-doors.sh. It does not see the engine, whose names would meet its own.
//
//   doors::clear();                        // a course begins
//   doors::solid(i,rows,blocks);           // a fence of the country, five numbers for each block (content/fence-blocks.json)
//   doors::beside(i,pots,n);               // the pots beside a fence, six numbers for each (web/arena/fence-pots.ts)
//   over::Told t=doors::step(posts,n,s);
//   doors::mend(i);
//   n=doors::keep(to);doors::back(from);   // a snapshot: 36 bytes away from all fences, 20 to 50 KB at one, never more than doors::most()
#pragma once
#include "over.h"
extern "C"{
void door_clear();void door_mend(int gate);void door_solid(int gate,const short*blocks,int n);void door_beside(int gate,const short*pots,int n);void door_step(const over::Gate*g,int n,const float*s,over::Told*t);
int door_keep(void*to);void door_break(int gate,const short*log,const float*push);void door_back(const void*from);int door_most();const void*door_shown(int place);
const void*door_pieces(const over::Gate*g,int gate,int*n);void door_shove(int gate,int what,const float*p,const float*j);
}
namespace doors{
inline void clear(){door_clear();}
inline void mend(int i){door_mend(i);}
inline void solid(int i,const short*blocks,int n){door_solid(i,blocks,n);}
inline void beside(int i,const short*pots,int n){door_beside(i,pots,n);}
// A log on clips gives way: thick, wide, the height of its top and how far behind the front its middle lies, in centimetres; and the
// blow in newton seconds, to the right, up and the way of the jump. No leg meets it from here on.
inline void breaks(int i,const short*log,const float*push){door_break(i,log,push);}
inline over::Told step(const over::Gate*g,int n,const float*s){over::Told t;door_step(g,n,s,&t);return t;}
inline int keep(void*to){return door_keep(to);}
inline void back(const void*from){door_back(from);}
inline int most(){return door_most();}
// What the page draws and plays, engine/physics/fence/course.h `Shown`: place 0 and 1, right after a step.
inline const void*shown(int place){return door_shown(place);}
// For the ride beside the ride, in which a rider who came off lies in the fence, web/ride/crash.ts. No riding calls these for itself.
inline const void*pieces(const over::Gate*g,int i,int*n){return door_pieces(g,i,n);}
inline void shove(int i,int what,const float*p,const float*j){door_shove(i,what,p,j);}
}
