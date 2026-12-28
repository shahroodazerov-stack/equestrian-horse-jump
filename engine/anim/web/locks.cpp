#include "../hair/locks.h"
#include "abi.h"
using namespace eq::anim;
ABI Locks*locks_make(int count,int joints,int fine,int lines,int curves){return locksMake({count,joints,fine,lines},curves!=0);}
ABI void locks_ready(Locks*l){locksReady(*l);}
ABI void locks_lay(Locks*l){locksLay(*l);}
// Where the page finds each part: 0 given, 1 steps, 2 locks, 3 spun, 4 middle, 5 cross, 6 position, 7 normal, 8 flow, 9 curves, 10 ends, 11 in.
ABI void*locks_part(Locks*l,int i){void*const p[]={l->given,l->steps,l->lock,l->spun,l->middle,l->cross,l->position,l->normal,l->flow,l->curves,l->ends,&l->in};return p[i];}
