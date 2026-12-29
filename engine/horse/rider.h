// The rider: a body of his own that sits on the horse and is held by nothing but his seat,
// his knees, the stirrups and the reins. Where the horse goes from under him he comes off.
//
// The shares of his weight are those of fall/person.h, so that he is the same man when he comes off.
#pragma once
#include "horse/anatomy.h"

namespace eq::horse {
enum Side : u32 { kLeft, kRight };
enum RiderPart : u32 { kHips, kTrunk, kSkull, kLeftArm, kRightArm, kLeftHand, kRightHand, kLeftThigh, kRightThigh, kLeftShank, kRightShank, kLeftFoot, kRightFoot, kRiderParts };
struct RiderAnatomy {
  Model model;                 // he stands upright along -Z, arms down, at joints of nought
  Sitting hold;
  Range range[kMaxDofs];
  f32 thigh, shank, arm, fore; // m, from joint to joint
  f32 hips, ankle;             // m above the ground when he stands
  Vec3 bone[2];                // the seat bones, from the middle of the hips
  Vec3 ball[2];                // of the foot, where the stirrup lies, from the ankle
  Vec3 knee[2];                // the inside of the knee, from the knee joint
  Vec3 calf[2];                // and of the lower leg
  Vec3 palm[2];                // where he holds the rein, from the elbow
};
void build(RiderAnatomy& a, f32 height = 1.72f, f32 mass = 64);
const RiderAnatomy& usualRider();

// What he means to do with his body.
struct Seat {
  f32 rises = 0;               // 0 he sits, 1 he stands in the stirrups
  f32 lean = .05f;             // rad forward from upright, of the upper body
  f32 back = 0;                // m that he goes behind the middle of his seat
  f32 aside = 0;               // m to the right
  f32 pull[2] = {12, 12};      // N on each rein
  f32 gives[2] = {0, 0};       // m that each hand goes ahead of where it is carried
  f32 squeeze[2] = {60, 60};   // N of each knee and calf
};
inline constexpr u32 kHolds = 10;
struct Rider {
  State state;
  f32 want[kMaxDofs] = {}, goes[kMaxDofs] = {};
  Quat pose[kMaxLinks];        // the balls as he wants them
  f32 tone = 1;                // 1 awake and strong, 0 limp
  f32 bars = 0;                // m, how long the stirrup leathers are
  f32 rein[2] = {}, took[2] = {}; // m from hand to mouth: now, and where he took it up
  bool holds[2] = {true, true}, foot[2] = {true, true}; // he has the rein, his foot is in the stirrup
  bool on = false;             // he sits on the horse
  f32 folds = 0;               // 1: his horse takes off or flies, and he folds over the withers and lets the reins go along
  f32 lands = 0;               // 1: he comes down, and opens up again with his feet ahead
  f32 props = 0;               // 1: he tips forward, and his hands go to the withers to hold him up
  f32 pulls = 0;               // N with which he pulls at the mane, with each hand
  f32 mane[2] = {}, warmMane[2] = {}; // m from hand to crest where he took hold of the mane, nought: he has not
  f32 warmRoll[2] = {};        // of the knees against the rolls of the saddle
  Vec3 warm[kHolds], rub[kHolds];  // of seat bones, knees, stirrups, calves and hands on the withers (N s along, and sideways)
  f32 warmRein[2] = {};
  // What he does to the horse, over the last tick: at the saddle, about the root of the trunk, and N on each side.
  Spatial bears, reins;
  f32 seat = 0, stirrup[2] = {}, knee[2] = {}, hand[2] = {}, bit[2] = {}, pull[2] = {}; // the last: at the mane
};
// Each piece by itself, as a loose body wants it (fall/person.h): hips, chest, head, then left and right
// upper arm and forearm, thigh and shin, and at last both hands and both feet. x ahead, y up, z to the right.
struct Piece { Vec3 at; Quat turn; Vec3 goes, spins; };
inline constexpr u32 kPieces = 15;
void pieces(const Rider& r, const RiderAnatomy& a, Piece out[kPieces]);
// He mounts: into the saddle of a horse that stands or goes, with its speed.
void mount(Rider& r, const RiderAnatomy& a, const Anatomy& horse, const State& of, const Seat& seat);
}  // namespace eq::horse
