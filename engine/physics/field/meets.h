// What the horse feels of the things around him. The body of the horse is a handful of capsules, a field is all that
// stands in a place, and each step says where the two touch or are about to: the place, the way out, how hard it is and
// whether it can give. Nothing here moves the horse. Whoever owns him works out the pushes, and hands them back so that
// a wing goes over and a pole flies.
//
//   Field f;f.make(block,size);                 // once
//   f.trunk({x,0,z},.3f,18);f.person(...);f.block(...);f.sheet(a,b,c);f.close();
//   n=f.meets(limbs,16,middle,ground,.05f,out,32);// every step. No allocation, always in the same order
//   f.ahead(from,yaw,curve,half,18,ground)       // what he sees coming on the arc that he is on
//   f.give(contact,impulse)                      // newton seconds that the thing got from him
//
// All things are given by their heights over the ground, and are lifted to the ground that the asker rides on. That is
// needed because the riding knows a smoother land than the one that is drawn. Space: x to the right, y up, he looks
// along -z when his yaw is 0. A riding that counts v forward has v=-z.
#pragma once
#include "physics/dynamics/world.h"
namespace eq::phys{
enum class Hard:u8{Stone,Wood,Flesh,Leaf};
struct Limb{V3 a,b;f32 r;V3 va,vb;};           // both ends of the bone, and how fast they go
struct Contact{
 V3 p,n;         // on the thing, and out of it towards the horse
 f32 gap;        // metres, below 0 he is in it. Above 0 it is only near
 V3 v;           // of the limb there, against the thing. dot(v,n)<0: they come closer
 f32 rub;Hard hard;
 bool gives;f32 kg; // what he has to push away there along n. Not given for what never gives
 i32 limb,id;    // id stays the same as long as the place is loaded
};
struct Ground{f32(*height)(const void*who,f32 x,f32 z)=nullptr;const void*who=nullptr;f32 operator()(f32 x,f32 z)const{return height?height(who,x,z):0;}};
struct Ahead{
 f32 far;i32 id; // metres along the arc until something is in the way, none: nothing within reach
 V3 p;           // where it is
 f32 left,right; // how far he gets if he bends more to that side
};
struct FieldSize{i32 things=4096;};
struct Field{
 static constexpr i32 loose=1<<28;            // from here on an id is a part of the World
 enum class Form:u8{Trunk,Person,Block,Sheet};
 struct Thing{V3 a,b,c;Form form;Hard hard;u16 kg;};
 struct Head{i32 room,things,closed;StillTree tree;};
 Head*h=nullptr;Thing*thing=nullptr;Fork*fork=nullptr;Box3*box=nullptr;i32*index=nullptr;
 World*world=nullptr;u32 kinds=0;             // things with weight as well, and which of them. The asker owns it

 static usize bytes(const FieldSize&s);
 bool make(Block&b,const FieldSize&s);
 i32 trunk(V3 foot,f32 r,f32 high,Hard hard=Hard::Wood);
 i32 person(V3 foot,f32 high=1.75f,u16 kg=72);
 i32 block(V3 foot,V3 half,f32 yaw,Hard hard=Hard::Wood,u16 kg=0); // foot: under its middle
 i32 sheet(V3 a,V3 b,V3 c,Hard hard=Hard::Wood);
 void close();                                // all of it is there now. Gives none for whatever comes later

 i32 meets(const Limb*limbs,i32 n,V3 middle,const Ground&g,f32 margin,Contact*out,i32 room)const;
 void give(const Contact&c,V3 impulse)const;  // as the thing gets it. Only what has weight in the World moves
 Ahead ahead(V3 at,f32 yaw,f32 curve,f32 half,f32 far,const Ground&g)const; // curve: one over the metres of the turn, right is positive
 f32 room(f32 x,f32 z,f32 most_,const Ground&g,i32*id=nullptr,V3*p=nullptr)const; // metres of free ground around a place, between knee and hat
private:
 i32 add(const Thing&t);
};
// What a push at p along n has to move.
f32 weightAt(const World&w,i32 body,V3 p,V3 n);
}
