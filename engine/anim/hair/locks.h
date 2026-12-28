// A tail, lock by lock. The lines along which the bundles hang are known (from the ropes or from the
// wave); this lays every single lock along its bundle, lets the air open and stir it, keeps it off the
// quarters and out of the hocks, and writes what the graphics card draws: broad bands for the dark
// heart and the shadow, and a line for every lock along which the single strands are bent.
//
// Four locks go side by side. What no moment changes about a place is worked out once (Place), so
// a picture costs sums and hardly any wave.
#pragma once
#include "clearance.h"
namespace eq::anim{
struct LocksShape{int count,joints,fine,lines;};   // locks, joints of each, steps of a line, lines
// How each place of a lock was given: 30 numbers and 3 steps, one place after the other.
constexpr int each=30;
struct LocksIn{
 // c, s of the six waves that run through the hair at this moment.
 float wave[12];
 float airS,airC,sideS,sideC;                       // two slow ones that move whole locks
 float open,gale,fans,bursts,soaked,damp,wet,held,puffs,frays,trails,step,keeps,air0,air1,stirs,wind;
 float sx,sy,dockZ,back,rise;                       // where the hair begins, and how far the dock has moved
 float hock[4];                                     // x y of the left one, then of the right one
 float sits[17];                                    // how far back the quarters reach, every 5 cm from .85 m on
 Bar bar[bars];
 int32_t ropes,whole;                               // whether the lines come from ropes; whether all corners are wanted
};
struct Locks{
 LocksShape shape;int blocks;
 float*given;int32_t*steps;float*lock;              // as the page wrote them: each*count*(joints), 3*count*joints, 6*count
 F4*place;I4*at;F4*own;                             // the same in lanes
 float*spun,*middle,*cross;                         // the lines, their middle, and nine numbers for the cut through each step
 float*position,*normal,*flow,*curves,*ends;        // what comes out
 F4*x,*y,*z,*slid;
 LocksIn in;
};
Locks*locksMake(LocksShape shape,bool curves);
void locksReady(Locks&l);
void locksLay(Locks&l);
}
