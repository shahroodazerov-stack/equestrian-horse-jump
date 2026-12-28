// What a solid thing is made of. Everything round or flat that has no hollow is one Shape: a core
// (a point, a piece of line, a disc rolled along a line, a box, a hull) and a rounding around it.
// Contacts are found between the cores, where numbers are well behaved, and the rounding is added
// afterwards. A mesh of triangles or a piece of land is hollow and is asked triangle by triangle.
#pragma once
#include "physics/math/vec.h"
namespace eq::phys{
enum class Kind:u8{Ball,Capsule,Pole,Box,Hull,Triangle,Mesh,Land};
constexpr i32 hullPoints=64,hullFaces=124,hullLoops=372,faceMost=16;

struct HullFace{V3 n;f32 d;i16 first,count;};// n outwards, dot(n,p)=d on it. Its corners run left round n
struct HullEdge{u8 a,b,left,right;};         // from a to b, between the faces left and right
// All points about its own middle of mass.
struct Hull{
 i32 points,faces,loops,edges;V3 point[hullPoints];HullFace face[hullFaces];u8 loop[hullLoops];HullEdge edge[hullLoops/2];
 Box3 box;f32 volume;V3 inertia;Quat axes; // of one kilogram for each cubic metre, about its own axes
 f32 ball;                                 // the largest ball around the middle that it holds
};

// half: Capsule and Pole lie along x, half.x half their straight length. Pole: half.y its radius. Box: the three halves.
// round: of all of them the outermost millimetres are rounding, and are inside these measures except for the ball
// and the capsule, where it is the radius itself.
struct Shape{
 Kind kind=Kind::Ball;f32 round=0;V3 half{0,0,0};
 union{const Hull*hull;const V3*corner;const struct Mesh*mesh;const struct Land*land;}as{nullptr};
};
inline Shape ball(f32 r){Shape s;s.kind=Kind::Ball;s.round=r;return s;}
inline Shape capsule(f32 half,f32 r){Shape s;s.kind=Kind::Capsule;s.round=r;s.half={half,0,0};return s;}
inline Shape pole(f32 half,f32 r,f32 edge=.004f){Shape s;s.kind=Kind::Pole;s.half={half,r,r};s.round=least(edge,.25f*least(half,r));return s;}
inline Shape box(V3 half,f32 edge=.004f){Shape s;s.kind=Kind::Box;s.half=half;s.round=least(edge,.25f*least(half.x,least(half.y,half.z)));return s;}
inline Shape hull(const Hull*h){Shape s;s.kind=Kind::Hull;s.half=half(h->box);s.as.hull=h;return s;}// a hull is as sharp as it was given
inline Shape triangle(const V3*three){Shape s;s.kind=Kind::Triangle;s.as.corner=three;return s;}
inline bool hollow(const Shape&s){return s.kind>=Kind::Mesh;}

// The point of the core that lies farthest along d, in the space of the shape. d need not have length one.
// `which` names the corner, so that a search can tell when it comes back to one.
V3 farthest(const Shape&s,V3 d,i32&which);
inline V3 farthest(const Shape&s,V3 d){i32 k;return farthest(s,d,k);}

// The side of the whole shape, rounding included, that faces d: one corner of a ball, two along a pole, four or more of a flat side.
struct Side{V3 at[faceMost];i32 n;V3 normal;};
void sideTowards(const Shape&s,V3 d,Side&out);

Box3 boxOf(const Shape&s,const Pose&t);
inline Box3 boxOf(const Shape&s){return boxOf(s,home);}
// Radius of a ball around the origin of the shape that holds all of it.
f32 reach(const Shape&s);

// Weight and how it is spread. inertia: about `middle`, along `axes`.
struct Mass{f32 kg;V3 middle;V3 inertia;Quat axes;};
Mass massOf(const Shape&s,f32 density);
f32 volumeOf(const Shape&s);
// Of many parts, each in its place.
struct Heavy{f32 kg=0;V3 first{0,0,0};M3 about{};// about the origin
 void add(const Mass&m,const Pose&at);
 Mass done()const;
};

// The hull around a heap of points. false: they lie in one plane, or there are too many corners even after
// `tolerance` metres have been given away. `shift` is where its middle was in the space of the points.
bool wrap(const V3*points,i32 n,Hull&out,V3&shift,f32 tolerance=.001f);
}
