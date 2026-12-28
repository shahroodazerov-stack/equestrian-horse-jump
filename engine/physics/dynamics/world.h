// A world of solid bodies. It is made with a fixed room for everything, in one block of memory, and a
// snapshot is a copy of that block. One step:
//
//   1  boxes that have left their place in the tree find new neighbours        broad/tree.h
//   2  neighbours are asked where they touch, and get last step's forces back  narrow/manifold.h
//   3  what hangs together by touches and joints is one island; still ones sleep
//   4  the step is cut into slices. In each: forces, joints, touches with a soft push apart, move, and the
//      same once more without the push ("soft step", after Catto 2024, Macklin 2019)
//   5  what flew so fast that it may have gone through something is put back to where it met it
//   6  what met, parted, struck hard or broke is written down for whoever asks
//
//   Block b(memory,World::bytes(size));World w;w.make(b,size);
//   i32 pole=w.add({.at={{0,1,0},still}});w.attach(pole,phys::pole(1.8f,.05f),{.density=460});
//   w.step(1.f/120);
#pragma once
#include "physics/narrow/manifold.h"
#include "physics/broad/tree.h"
namespace eq::phys{
// What a surface is like. Of two that meet: rub is the root of both products, bounce the larger one, roll the larger one.
struct Stuff{
 f32 rub=.5f,bounce=.1f;
 f32 roll=0;      // metres: how far ahead of its middle a round thing is carried, times its load holds it back
 f32 twist=0;     // metres, the same against turning on the spot
 f32 soft=0;      // hertz of the touch, 0 as stiff as the step allows
 V3 drift{0,0,0}; // m/s of the surface itself
 i32 name=0;      // for the ear and for the ground
};
enum class Role:u8{Fixed,Led,Free};// never moves / moves as it is told and nothing stops it / has weight
struct BodyDef{
 Role role=Role::Free;Pose at=home;V3 v{0,0,0},w{0,0,0};
 f32 fall=1;            // share of gravity
 f32 drag=0,spinDrag=0; // of the speed, each second
 bool sleeps=true,keen=false;// keen: is stopped in front of moving things too, not only in front of fixed ones
 i32 owner=0;           // whatever the maker wants to know it by
};
struct PartDef{
 f32 density=500;Stuff stuff{};u32 kind=1,meets=0xffffffffu;i32 family=0;// parts of one family (not 0) never meet
 Pose at=home;bool feels=false;// feels: tells who is in it and pushes nobody
 i32 owner=0;f32 margin=0;
};
struct Body{
 Pose at;              // of its own space, where its parts are given
 V3 middle;            // of mass, in that space
 V3 c;                 // of mass, in the world
 V3 v,w;V3 push,turn;  // m/s, rad/s; newtons and newton metres until the next step
 f32 im;V3 ii;Quat axes;// one over the mass, and over the moments about `axes`
 f32 fall,drag,spinDrag;
 f32 slender,far;      // half its thinnest side, and how far its farthest corner is from the middle
 V3 spread;            // half its size along its own axes: a pole that rolls moves less than one that swings
 f32 still;            // seconds that it has hardly moved
 i32 parts,joints;     // heads of lists
 i32 nest;             // the island it fell asleep in, none if awake
 i32 owner,next;Role role;bool used,sleeps,keen,swept,led;
};
struct Part{
 Shape shape;Pose local;Stuff stuff;f32 density,margin;u32 kind,meets;i32 family,body,leaf,next,owner;bool used,feels;
};
struct Held{V3 a,b,on;f32 gap,first,ra,rb;f32 jn,top,struck;};// a and b: the place from both middles of mass, in the world; on: in the space of part a. first: the gap when they were asked. ra, rb: how round each is there. jn: newton seconds of one slice. top: the largest push of the step. struck: m/s, in the step in which they met
struct Touching{
 V3 n;Held at[4];i32 count,part;f32 rub,bounce,roll,twist,soft;V3 drift;V3 rubbing,rolling;f32 twisting;V3 given;i32 pair,next;bool used,fresh;
};
// given: newton seconds that b got from a in the whole step, rubbing included.
constexpr i32 patches=4;
struct Pair{i32 a,b,next;i32 first;Hint hint;bool used,on,feels,hollow,was,kept;u32 asked;Pose rel;Quat turned;};// a<b by part. on: they touch. rel: how b lay for a when they were last asked, if kept, and turned: how a lay in the world

struct Met{i32 a,b;V3 p,n;f32 speed;f32 force;};  // parts. speed towards each other, force: newton seconds that they gave each other in the step
struct Now{i32 a,b;bool begins,feels;};
struct Broke{i32 joint;};

struct Size{i32 bodies=256,parts=512,pairs=2048,touches=2048,joints=64,events=256;};
struct Rules{
 V3 gravity{0,-9.81f,0};i32 slices=4;
 f32 hertz=60,damping=10,fastest=3; // of a touch: how stiff, how damped, and the most speed that it pushes apart with
 f32 jointHertz=60,jointDamping=2,jointFastest=6; // m/s, and twice as many rad/s
 f32 slop=.002f;                    // metres that may stay inside each other, so that touches do not flicker
 f32 strikes=.4f;                   // m/s from which a meeting is written down
 f32 springs=.5f;                   // and from which it bounces
 f32 quiet=.06f,sleepAfter=.5f;     // m/s, seconds
 f32 air=.05f;                      // metres around a thing in the tree
 f32 topSpeed=120,topSpin=200;
 bool sleeping=true,continuous=true,warm=true;
};
struct Joint;
struct Counts{i32 awake,pairs,touches,places,joints,islands,swept,lost;};// lost: something had no room

struct World{
 struct Head{Rules rules;Size room;i32 bodyFree,partFree,pairFree,touchFree,jointFree;i32 bodyTop,partTop,pairTop,jointTop;u32 tick;Counts count;i32 mets,nows,brokes;Tree fixed,moving;};
 Head*h=nullptr;Body*body=nullptr;Part*part=nullptr;Pair*pair=nullptr;Touching*touch=nullptr;Joint*joint=nullptr;i32*table=nullptr;i32 buckets=0;
 Met*met=nullptr;Now*now=nullptr;Broke*broke=nullptr;
 i32*moved=nullptr;i32 moves=0;i32*awake=nullptr;i32*above=nullptr;struct Live*live=nullptr;struct Row4*row=nullptr;struct JointRow*jointRow=nullptr;u64*colour=nullptr;i32 rows=0,rowRoom=0;f32 span=0;// only within a step

 // What a step only needs while it runs is a third of it. It can lie in a block of its own, which several worlds may
 // share and no snapshot has to hold. Without one it lies behind the rest.
 static usize bytes(const Size&s);static usize scratch(const Size&s);
 bool make(Block&b,const Size&s,const Rules&r={},Block*scratch=nullptr);

 i32 add(const BodyDef&d);
 void remove(i32 body);
 i32 attach(i32 body,const Shape&s,const PartDef&d={});
 void detach(i32 part);
 void weigh(i32 body);                       // from its parts. attach() does it by itself
 void weigh(i32 body,const Mass&m);          // or as it is told
 void put(i32 body,const Pose&at);
 void lead(i32 body,const Pose&to,f32 dt);   // a Led body: be there at the end of the next step
 void wake(i32 body);void sleep(i32 body);
 void push(i32 body,V3 p,V3 impulse);        // newton seconds, at once
 void pushOn(i32 body,V3 p,V3 force);        // newtons, during the next step
 V3 speedAt(i32 body,V3 p)const;
 V3 given(i32 part,i32 by=none)const;        // newton seconds that a part got in the last step, from all or from one other part
 bool asleep(i32 b)const{return body[b].nest!=none;}
 f32 energy()const;u64 sum()const;           // of everything that moves

 i32 join(const Joint&j);void unjoin(i32 joint);
 void step(f32 dt);

 // What is there? The filter: `kinds` a bit for each kind that counts.
 struct Seen{i32 part=none;f32 t=1;V3 p{0,0,0},n{0,1,0};i32 triangle=none;};
 Seen look(V3 from,V3 way,u32 kinds=0xffffffffu,i32 family=0)const;
 Seen push(const Shape&s,const Pose&from,V3 way,u32 kinds=0xffffffffu,i32 family=0)const;// how far a shape can go
 i32 around(const Shape&s,const Pose&at,i32*out,i32 room,u32 kinds=0xffffffffu)const;    // parts that it overlaps

private:
 void neighbours();void meet();void islands();void solve(f32 dt);void sweep();void tell();void settle(f32 dt);
 i32 findPair(i32 a,i32 b)const;void addPair(i32 a,i32 b);void dropPair(i32 p);void dropTouches(Pair&p);i32 freshTouch();
 bool mayMeet(const Part&a,const Part&b)const;void place(Body&b);void boxes(i32 body,V3 ahead,bool force);void ask(i32 p);
 bool woke=false;// only within a step
 friend struct Solver;
};
}
