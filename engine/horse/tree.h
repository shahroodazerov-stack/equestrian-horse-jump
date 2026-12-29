// Bodies that hang together at joints: the horse and the rider. Nothing here
// knows what a horse is. The position of a joint is an angle and not two bodies
// that a solver pulls together, so a leg never comes apart, however hard it is hit.
//
// Everything is written in world axes about one point, the root. In those the
// mass of a leg is a plain sum, and no turns are left in the inner loops.
// After Featherstone, "Rigid Body Dynamics Algorithms", 2008: the mass matrix from
// composite bodies (chapter 6) and its factors without the noughts (chapter 8).
//
// One step of all bodies that touch each other:
//
//   Solver s;                                 // no memory of its own beside this
//   s.begin(h);
//   u32 a = s.add(horse, state, drives, work);
//   s.point(...), s.limit(...), s.rope(...);  // what holds, once for each step
//   s.solve(12);
//   s.finish();                               // moves the states
#pragma once
#include "core/math.h"

namespace eq::horse {
inline constexpr u32 kMaxLinks = 32, kMaxDofs = 48, kMaxDepth = 24;
inline constexpr f32 kGravity = 9.81f;

enum class Joint : u8 { Free, Ball, Hinge };

// A symmetric matrix, such as an inertia.
struct Sym3 {
  f32 xx = 0, yy = 0, zz = 0, xy = 0, xz = 0, yz = 0;
};
EQ_INLINE constexpr Vec3 mul(const Sym3& m, Vec3 v) {
  return {m.xx * v.x + m.xy * v.y + m.xz * v.z, m.xy * v.x + m.yy * v.y + m.yz * v.z, m.xz * v.x + m.yz * v.y + m.zz * v.z};
}
EQ_INLINE constexpr Sym3 operator+(const Sym3& a, const Sym3& b) { return {a.xx + b.xx, a.yy + b.yy, a.zz + b.zz, a.xy + b.xy, a.xz + b.xz, a.yz + b.yz}; }
Sym3 turned(Quat q, const Sym3& m);        // the same body, turned by q
Sym3 pointMass(f32 mass, Vec3 at);         // about nought
Sym3 ellipsoid(f32 mass, Vec3 half);       // about its middle
Sym3 rod(f32 mass, Vec3 half);             // a box that is as heavy everywhere

// What never changes about one piece.
struct Link {
  i8 parent = -1;
  Joint joint = Joint::Hinge;
  u8 dof = 0, dofs = 0;    // where its numbers begin, and how many: filled by Model::add
  Vec3 at;                 // the joint, seen from the parent
  Quat rest;               // how it stands to the parent when all angles are nought
  Vec3 axis = {1, 0, 0};   // of a hinge, in its own frame
  f32 mass = 0;
  Vec3 middle;             // of its mass, seen from the joint
  Sym3 inertia;            // about that middle, along its own axes
};
struct Model {
  u32 links = 0, dofs = 0;
  Link link[kMaxLinks];
  u8 owner[kMaxDofs] = {};             // the link of each number
  u8 depth[kMaxDofs] = {};             // how many numbers lie before it on the way to the root
  u8 path[kMaxDofs][kMaxDepth] = {};   // and which ones. The last is the number itself
  f32 armature[kMaxDofs] = {};         // kg m2 of what turns with a joint and is not drawn: muscle that slides along the bone
  f32 mass = 0;
  u32 add(const Link& l);              // parents first
  u32 last(u32 l) const {              // the last number that moves a link. Not for a link without any
    return u32(link[l].dof) + link[l].dofs - 1;
  }
};

// Where it is and how fast. Plain data: a copy is a snapshot.
struct State {
  Vec3 p;                      // of the root
  Quat q;                      // of the root
  f32 angle[kMaxDofs] = {};    // of hinges
  Quat turn[kMaxLinks];        // of balls: the link seen from the parent, on top of `rest`
  f32 speed[kMaxDofs] = {};    // root: m/s then rad/s along the world. Ball: rad/s along the parent. Hinge: rad/s
};

// What a muscle or a tendon does at a joint. Force that grows with the way is
// worked out for the end of the step, so a stiff one cannot blow up.
struct Drive {
  f32 torque = 0;              // N m that are there anyhow
  f32 stiff = 0, damp = 0;     // N m for a radian, and for a radian a second
  f32 off = 0;                 // how far it is from where it is wanted, radians
  f32 most = 1e9f, least = -1e9f; // N m, more it cannot, one way and the other
  f32 drag = 0;                // N m s of the joint itself, on top of `most`
  f32 gave = 0;                // out: what came of it in the last step
};

struct Spatial {
  Vec3 w, v;                   // turning and going, or moment and force
};

// Worked out anew in each step. Nobody has to keep it.
struct alignas(16) Work {
  f32 mass[kMaxDofs][kMaxDepth];       // by depth on the path to the root, then its factors
  f32 along[kMaxDofs], root[kMaxDofs]; // one over the diagonal, and the root of it
  f32 free[kMaxDofs];                  // what is left to solve for, in the coordinates in which the mass is one
  Vec3 p[kMaxLinks];                   // the joint of each link
  Quat q[kMaxLinks];
  Vec3 middle[kMaxLinks];
  Spatial axis[kMaxDofs];              // how each number moves what hangs on it, about the root
  Spatial moves[kMaxLinks];            // speed of each link, about the root
  Spatial pushed[kMaxLinks];           // forces from outside, moment about the root. Cleared by finish()
  Vec3 centre;                         // of all the mass
};

// Places, axes and speeds. `add` does it too.
void place(const Model& m, const State& s, Work& w);
// A moment between two ticks, for a picture: 0 is a, 1 is b.
void between(const Model& m, const State& a, const State& b, f32 share, State& out);
// The place of a point that is fixed to a link, and its speed.
EQ_INLINE Vec3 pointOn(const Work& w, u32 link, Vec3 local) { return w.p[link] + rotate(w.q[link], local); }
EQ_INLINE Vec3 speedAt(const Work& w, u32 link, Vec3 p) { return w.moves[link].v + cross(w.moves[link].w, p - w.p[0]); }
// A force on a link from outside, at a point of the world.
EQ_INLINE void push(Work& w, u32 link, Vec3 p, Vec3 force) {
  w.pushed[link].v += force;
  w.pushed[link].w += cross(p - w.p[0], force);
}
// The torque at every joint that gives the wanted acceleration, against weight, speed and
// what pushes from outside (inverse dynamics). `accel` as State::speed, for each second.
void wants(const Model& m, const State& s, const Work& w, Span<const f32> accel, Span<f32> torque, f32 gravity = kGravity);
// The push of the whole body: mass times speed, and the turning about `Work::centre`.
Spatial momentum(const Model& m, const Work& w);
f32 energy(const Model& m, const Work& w, f32 gravity = kGravity);

// ---- What holds -------------------------------------------------------------
// One direction in which something is held. With `stiff` nought it is hard.
struct Hold {
  f32 gap = 0;                 // metres or radians that are left, below nought: too far
  f32 stiff = 0, damp = 0;     // N/m and N s/m of what gives there
  f32 least = 0, most = 1e9f;  // newtons
  f32 rub = 0;                 // friction: share of the push that it holds sideways
  f32 speed = 0;               // m/s at which it is wanted to go along the direction: a bounce
  Vec3 carried;                // of the ground itself, m/s
  f32 light = 0;               // 1/kg: one over what is moved on the other side, if that is no tree. Nought: nothing moves it
  f32 warm = 0;                // N s that it took in the last step
  Vec3 warmRub;                // and sideways, in world axes
};
struct Row {
  static constexpr u8 kNone = 255;
  f32 a[kMaxDepth], b[kMaxDepth];      // what it asks of each side, by depth
  f32 one;                             // one over what a push of one does
  f32 want, soft, least, most, took;
  f32 rub;                             // of a sideways row: friction
  u8 treeA, treeB, dofA, dofB;         // kNone where nobody is on the other side
  i16 normal;                          // the row that presses it on, or -1
  u8 pair;                             // 1: this and the next are the two sideways ones and share one round limit
};
struct Contact {                       // what became of it
  Vec3 force;                          // N on the first side
  f32 push = 0;                        // N s along the normal
  Vec3 rubbed;                         // N s sideways
};

inline constexpr u32 kMaxRows = 160, kMaxTrees = 4, kMaxPoints = 64;
class Solver {
 public:
  void begin(f32 h, f32 gravity = kGravity);
  // The drives lie in the order of the numbers. The first six of a free root are ignored.
  u32 add(const Model& m, State& s, Span<Drive> drives, Work& w);
  // A point of `link` is kept on the side of `normal`, against the world or against another
  // link. The normal goes from the other to the first. Gives the number of the point.
  i32 point(u32 tree, u32 link, Vec3 p, Vec3 normal, const Hold& hold, u32 otherTree = Row::kNone, u32 otherLink = 0);
  // All three directions at once: a pin with some give.
  i32 pin(u32 tree, u32 link, Vec3 p, Vec3 off, const Hold& hold, u32 otherTree, u32 otherLink);
  // One number is kept above nought when `sign` is 1, below when it is -1.
  void limit(u32 tree, u32 dof, f32 sign, const Hold& hold);
  // A line between two points that only pulls, or a body that is only pushed: least and most say.
  i32 line(u32 tree, u32 link, Vec3 p, u32 otherTree, u32 otherLink, Vec3 q, const Hold& hold) {
    return point(tree, link, p, normalize(p - q, {0, 1, 0}), hold, otherTree, otherLink);
  }
  void solve(u32 rounds);
  void finish();
  const Contact& at(i32 point) const { return points_[point]; }
  bool full() const { return full_; }  // more came than there was room for: something was not held
  u32 rows() const { return rows_; }

 private:
  struct Tree {
    const Model* m;
    State* s;
    Work* w;
    Span<Drive> drives;
  };
  struct Told {
    i16 row;
    u8 count;                          // 1 a line, 3 a contact with friction, 4 a pin
    Vec3 n, t, u;
  };
  Row* row();
  void ask(Row& r, u32 tree, u32 link, Vec3 p, Vec3 n, u32 otherTree, u32 otherLink);
  void ready(Row& r, const Hold& h, f32 gap, f32 speed, f32 least, f32 most);
  void take(Row& r, f32 impulse);
  f32 h_ = 0, g_ = kGravity;
  u32 trees_ = 0, rows_ = 0, count_ = 0;
  bool full_ = false;
  Tree tree_[kMaxTrees];
  alignas(16) Row row_[kMaxRows];
  Told told_[kMaxPoints];
  Contact points_[kMaxPoints];
};
}  // namespace eq::horse
