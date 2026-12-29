// What holds two bodies together. All of them are one kind of thing: a frame on each body, and for each of the six
// ways in which they can move against each other a rule: free, held, between two ends, or driven to a goal with a
// limited strength. The usual joints are only names for the common settings.
#pragma once
#include "physics/math/vec.h"
namespace eq::phys{
enum class Way:u8{Free,Held,Ends};
struct Drive{f32 hertz=0,damping=1,goal=0,speed=0,strength=0;};// hertz 0: only `speed` is driven. strength: newtons or newton metres, 0 no drive
struct Joint{
 i32 a=-1,b=-1;Pose onA=home,onB=home;
 // Along and about the three axes of the frame on a. About: the turn of b against a as one vector.
 Way along[3]={Way::Held,Way::Held,Way::Held},about[3]={Way::Free,Way::Free,Way::Free};
 f32 lowAlong[3]={0,0,0},highAlong[3]={0,0,0},lowAbout[3]={0,0,0},highAbout[3]={0,0,0};
 Drive move[3],turn[3];
 f32 hertz=0,damping=0;             // of what is held. 0: as stiff as the world says
 f32 length=-1,longest=-1;          // a line between both places instead of the ways along: shortest and longest. -1 none
 f32 breaks=huge,breaksTurn=huge;   // newtons, newton metres
 f32 friction=0;                    // newton metres against any turning
 bool meets=false;                  // whether both bodies still feel each other
 i32 owner=0;
 // Worked out by the world.
 V3 jAlong{0,0,0},jAbout{0,0,0},jMove{0,0,0},jTurn{0,0,0},jLowA{0,0,0},jHighA{0,0,0},jLowB{0,0,0},jHighB{0,0,0},jRub{0,0,0};f32 jLine=0,jLineHigh=0;
 f32 pull=0,twist=0;                // newtons and newton metres that it carried in the last step
 i32 nextA=-1,nextB=-1;bool used=false,broken=false;
};
inline Joint ballJoint(i32 a,i32 b,V3 onA,V3 onB){Joint j;j.a=a;j.b=b;j.onA.p=onA;j.onB.p=onB;return j;}
// Turns about x of the frame.
inline Joint hinge(i32 a,i32 b,const Pose&onA,const Pose&onB){Joint j;j.a=a;j.b=b;j.onA=onA;j.onB=onB;j.about[1]=j.about[2]=Way::Held;return j;}
inline Joint hinge(i32 a,i32 b,const Pose&onA,const Pose&onB,f32 low,f32 high){Joint j=hinge(a,b,onA,onB);j.about[0]=Way::Ends;j.lowAbout[0]=low;j.highAbout[0]=high;return j;}
inline Joint slider(i32 a,i32 b,const Pose&onA,const Pose&onB,f32 low,f32 high){Joint j;j.a=a;j.b=b;j.onA=onA;j.onB=onB;for(auto&w:j.about)w=Way::Held;j.along[0]=low<high?Way::Ends:Way::Free;j.lowAlong[0]=low;j.highAlong[0]=high;return j;}
inline Joint weld(i32 a,i32 b,const Pose&onA,const Pose&onB,f32 hertz=0,f32 damping=1){Joint j;j.a=a;j.b=b;j.onA=onA;j.onB=onB;for(auto&w:j.about)w=Way::Held;j.hertz=hertz;j.damping=damping;return j;}
inline Joint rope(i32 a,i32 b,V3 onA,V3 onB,f32 longest,f32 shortest=0){Joint j;j.a=a;j.b=b;j.onA.p=onA;j.onB.p=onB;for(auto&w:j.along)w=Way::Free;j.length=shortest;j.longest=longest;return j;}
// A shoulder or a neck: swings within a cone's corners and twists about x.
inline Joint cone(i32 a,i32 b,const Pose&onA,const Pose&onB,f32 swing,f32 low,f32 high){
 Joint j;j.a=a;j.b=b;j.onA=onA;j.onB=onB;j.about[0]=Way::Ends;j.lowAbout[0]=low;j.highAbout[0]=high;for(i32 k=1;k<3;k++){j.about[k]=Way::Ends;j.lowAbout[k]=-swing;j.highAbout[k]=swing;}return j;
}
// Draws b to a place on a with a limited strength: a muscle, and not a crane.
inline Joint muscle(i32 a,i32 b,const Pose&onA,const Pose&onB,f32 hertz,f32 strength,f32 turning){
 Joint j;j.a=a;j.b=b;j.onA=onA;j.onB=onB;for(i32 k=0;k<3;k++){j.along[k]=Way::Free;j.move[k]={hertz,1,0,0,strength};j.turn[k]={hertz,1,0,0,turning};}return j;
}
}
