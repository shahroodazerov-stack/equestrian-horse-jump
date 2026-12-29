#pragma once
#include "horse/rider.h"
#include "horse/treads.h"

// A stumble that is not decided yet. The riding goes on by its own rules, and beside it this body takes the same blow at the
// same moment of the same stride. For a second or two he looks for his feet. Either he finds them, and the riding only has
// to know what it cost him, or he goes down, and then the riding goes down with him.
//
// He knows nothing of the place. He begins at nought, looks ahead and gets a plane of this soil under him, so the answer hangs on
// the blow alone and is the same on every machine.
namespace eq::horse {
struct Blow {
  Gait gait = Gait::Canter;
  f32 speed = 5.6f, turn = 0, slope = 0, phase = 0;   // of the riding at this moment: m/s, rad/s to the right, m up a metre
  i32 lead = 1;
  phys::Footing on = phys::Footing::Turf;
  f32 wet = .3f, studs = 0;    // 0 dry to 1 soaked, and what the studs add to the friction
  u32 leg = kLeftFore;         // what it hits, and
  f32 back = 0;                // N s against his way, as soon as that hoof is in the air
  f32 dives = 0, tips = 0;     // rad/s: his nose down, his right side down
  f32 slides = 0;              // s that the hoof finds no hold, from now or from when it comes down
  f32 tired = 0;               // 0 fresh to 1 with nothing left
};
// How somebody sits on him, and how well: 1 with all he has, 0 as good as a sack.
struct Sits {
  bool there = false;
  f32 well = 1;
  bool foot[2] = {true, true}; // in the stirrup
  Seat seat;
};
enum class Ends : u8 { Open, Saved, Fell };
inline constexpr f32 kEbbs = .3f;
struct Save {
  Body body;
  Blow blow;                   // that he waits for, and who sits on him then
  Sits sits;
  u32 comes = kEnters;         // of the ticks of enters() in body.h: he comes into his stride out of sight, a few ticks at a time
  u32 late = 0;                // ticks that he is behind the riding because of that
  Treads treads;
  f32 slope = 0, t = 0, yaw = 0, calm = 0;
  f32 ebbs = 0;                // s since he has himself again. For kEbbs more the picture goes over into that of the riding
  f32 back = 0;                // N s that are still to come
  u32 leg = 0;
  i32 lead = 1;
  Ends ends = Ends::Saved;     // nothing is the matter
  f32 pace = 0;                // m/s that he goes now
  f32 strong = 1;              // what is left of his muscles
  Rider rider;
  Seat seat;
  bool rides = false;          // somebody sits on him, or did when it began. `rider.on`: he still does
  f32 off = 0;                 // to which side he went off, 1 to the right, -1 to the left
};
void trips(Save& s, const Blow& blow, const Sits& sits = {});
// He is in his stride and has taken the blow. Before that, for kBehind ticks, there is nothing of him to be seen.
inline bool ready(const Save& s) { return s.comes >= kEnters; }
inline constexpr u32 kBehind = 8;
// How much of him is to be seen: nought before the blow, one soon after it, nought again at the end.
f32 seen(const Save& s);
// `goes`: what the riding asks of him in this tick. Nothing happens once it is decided. He keeps his own time: the stride of
// the riding is no longer his. All that has to be worked out for his start is spread over the first ticks, and then he makes up
// for the time, two ticks in one, before anybody sees him.
struct Goes { f32 speed, turn; const Seat* seat = nullptr; };  // and how the rider means to sit now, if that has changed
Ends saves(Room& room, Save& s, const Anatomy& a, const Goes& goes, f32 dt);
}  // namespace eq::horse
