// The coat of one rider, moved before the bones move it. Bones alone fold cloth through itself at a
// shoulder whose arm goes up, and let the breeches through under the skirts when the rider folds at the
// hip. So the places of the coat are corrected first, in the pose in which it was made, and whatever
// skins it afterwards (the graphics card, also for the shadow) puts the corrected place where it belongs.
//
//   Skirts  the hips are wrapped in a net by angle and height. In it stands how far out the breeches
//           reach and how far in the coat lies; where they overlap the coat is lifted, evenly like cloth.
//   Sleeve  the places round a joint are drawn towards the mean of their neighbours, and what stood out
//           from that mean at rest stands out again.
//
// Both work on lists of corners that the page makes once for each coat.
#pragma once
#include "../base/space.h"
namespace eq::anim{
// A corner as it was made: place, slope (x y z, 127 is one) and up to four bones.
struct Corner{float p[3];int8_t n[4];uint8_t bone[4];uint8_t pull[4];};
struct Net{static constexpr int cols=72,rows=26,cells=cols*rows;static constexpr float axis=.03f,round=2.2f,low=-.12f,high=.075f,air=.0065f,most=.05f,step=2*round/(cols-1),up=(high-low)/(rows-1);};
struct Skirts{
 int coat,legs,clothFaces,legFaces;
 Corner*corner;                    // first those of the coat, then those of the breeches
 int32_t*to;float*loose;           // where each corner of the coat lies in the whole suit, and how freely it moves
 int32_t*cloth,*leg;               // triangles: of the coat, of the breeches (counted from their first)
 float*net;                        // column, row and distance of every corner
 int had;
};
// A joint whose places are evened, as web/costume/raised.ts measures it.
struct Sleeve{
 int places,free,corners,faces,parts;
 Corner*at;float*much;int32_t*first;int32_t*bone;float*part;float*away;int32_t*face;
 int32_t*corner,*place;int8_t*sign;int8_t*look; // the corners that are written, their place, which way they look and their own slope
 float*now,*up,*by;
};
struct Coat{
 int count,bones;float*at;int8_t*up;     // the places and slopes of the whole suit, as they are uploaded
 Frame*bone;                             // where the bones are, sixteen numbers each on the way in
 float*in;
};
Coat*coatMake(int count,int bones);
Skirts*skirtsMake(int coat,int legs,int clothFaces,int legFaces);
Sleeve*sleeveMake(int places,int free,int corners,int faces,int parts);
// The highest lift in metres, less than nothing if there is and was none and nothing has been written.
float skirtsLay(Coat&,Skirts&,const Frame&pelvis);
void sleeveLay(Coat&,Sleeve&,float much);
}
