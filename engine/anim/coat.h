// The coat of one rider, moved before the bones move it. Bones alone fold cloth through itself at a
// shoulder whose arm goes up, and let the breeches through under the skirts when the rider folds at the
// hip. So the places of the coat are corrected first, in the pose in which it was made, and whatever
// skins it afterwards (the graphics card, also for the shadow) puts the corrected place where it belongs.
//
//   Skirts  the hips are wrapped in a net by angle and height. In it stands how far out the breeches
//           reach and how far in the coat lies; where they overlap the coat is lifted, evenly like cloth.
//   Sleeve  the places round a joint are drawn towards the mean of their neighbours, and what stood out
//           from that mean at rest stands out again.
//   Crook   the sleeve at the elbow was ironed for a few bends of the arm, and lies between two of them.
//
// All work on lists of corners that the page makes once for each coat.
#pragma once
#include "anim/frame.h"
#include "anim/keeper.h"
#include "anim/skeleton.h"
#include "anim/wide.h"
namespace eq::anim {
// A corner as it was made: place, slope (x y z, 127 is one) and up to four bones.
struct Corner {
  f32 p[3];
  i8 n[4];
  u8 bone[4];
  u8 pull[4];
};
struct Net {
  static constexpr int cols = 72, rows = 26, cells = cols * rows;
  static constexpr f32 axis = .03f, round = 2.2f, low = -.12f, high = .075f, air = .0065f, most = .05f, step = 2 * round / (cols - 1),
                       up = (high - low) / (rows - 1);
};
struct Skirts {
  int coat, legs, clothFaces, legFaces;
  Corner* corner; // first those of the coat, then those of the breeches
  i32* to;
  f32* loose;       // where each corner of the coat lies in the whole suit, and how freely it moves
  i32 *cloth, *leg; // triangles: of the coat, of the breeches (counted from their first)
  f32* net;         // column, row and distance of every corner
  int had = 0;
};
// A joint whose places are evened, as web/costume/raised.ts measures it.
struct Sleeve {
  int places, free, corners, faces, parts;
  Corner* at;
  f32* much;
  i32* first;
  i32* bone;
  f32* part;
  f32* away;
  i32* face;
  i32 *corner, *place;
  i8* sign;
  i8* look; // the corners that are written, their place, which way they look and their own slope
  f32 *now, *up, *by;
};
// The crook of an elbow as web/costume/elbow.ts irons it: how its corners lie at a few bends of the arm. In between they are mixed.
struct Crook {
  int corners, bends;
  i32* corner;
  f32* place; // three for every corner, one bend after the other
  i8* slope;
};
struct Coat {
  explicit Coat(Allocator& from) : keep(from) {}
  Keeper keep;
  int count, bones;
  f32* at;
  i8* up;      // the places and slopes of the whole suit, as they are uploaded
  Frame* bone; // where the bones are, sixteen numbers each on the way in
  f32* in;
  const Skeleton* skel = nullptr;
  // What is to be done in this picture, all of it in one errand: one shoulder or both, and the skirts.
  struct Raised {
    Sleeve* joint;
    f32 much;
  } raised[2];
  int joints = 0;
  struct Bent {
    Crook* crook;
    int from;  // this bend
    f32 share; // and so much of the next
  } bent[2];
  int crooks = 0;
};
Coat* coatMake(Allocator& from, int count, int bones);
Skirts* skirtsMake(Coat&, int coat, int legs, int clothFaces, int legFaces);
Sleeve* sleeveMake(Coat&, int places, int free, int corners, int faces, int parts);
// The highest lift in metres, less than nothing if there is and was none and nothing has been written.
f32 skirtsLay(Coat&, Skirts&, const Frame& pelvis);
void sleeveLay(Coat&, Sleeve&, f32 much);
Crook* crookMake(Coat&, int corners, int bends);
void crookLay(Coat&, const Crook&, int from, f32 share);
} // namespace eq::anim
