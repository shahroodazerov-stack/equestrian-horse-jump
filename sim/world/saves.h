// Whether he finds his feet again. A riding that knows of a blow - he lands on his nose, a leg was caught, a hoof slipped - tells
// it here, and the horse of the engine (engine/horse/saves.h), who has weight, muscles and four real legs, takes that blow beside
// the ride. Within a second or two he has caught himself, or he is down. A riding links the objects of tools/compile-saves.sh.
// It does not see the engine, whose names would meet its own.
//
//   saves::clear();                         // a course begins
//   saves::trips(blow);
//   saves::Goes g=saves::step(speed,turn);   // in every tick from then on, as long as saves::open()
//   n=saves::keep(to);saves::back(from);     // a snapshot: 4 bytes on his feet, else no more than saves::most()
#pragma once
namespace saves{
struct Blow{
 float speed,turn,slope,phase;      // of the ride: m/s, rad/s to the right, m up a metre, share of the stride
 int surface;                       // of going::Surface, below nought where nobody asked: turf
 float wet,studs;                   // 0 dry to 1 soaked, and what the studs add to the friction
 float back;                        // N s against his way on one hoof, as soon as it is in the air
 float dives,tips;                  // rad/s: his nose down, his right side down
 float slides;                      // s that the hoof finds no hold
 int gait,lead,leg;                 // of the ride; left hind, left fore, right hind, right fore
};
enum Ends{Open,Saved,Fell};
struct Goes{float pace;int ends;};  // m/s that he has left
// For the page, after a step: how much of him is to be seen, 0 to 1, whether he has fallen, how far his way has turned since the
// blow, how high the ground is under him, and engine/horse/tree.h `State`, 924 bytes. Nought when he is on his feet.
struct Shown{float seen,fell,yaw,floor,state[231];};
}
extern "C"{
void saves_clear();int saves_open();void saves_trips(const saves::Blow*b);void saves_step(float speed,float turn,saves::Goes*g);
int saves_keep(void*to);void saves_back(const void*from);int saves_most();const saves::Shown*saves_shown();
}
namespace saves{
inline void clear(){saves_clear();}
inline bool open(){return saves_open();}
inline void trips(const Blow&b){saves_trips(&b);}
inline Goes step(float speed,float turn){Goes g;saves_step(speed,turn,&g);return g;}
inline int keep(void*to){return saves_keep(to);}
inline void back(const void*from){saves_back(from);}
inline int most(){return saves_most();}
inline const Shown*shown(){return saves_shown();}
}
