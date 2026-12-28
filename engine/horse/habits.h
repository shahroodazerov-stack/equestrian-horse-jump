// How a horse and a rider hold themselves: what no book gives, found by letting them try
// (tools/learn.cpp) until they went well in every gait, over fences and when pushed.
// Numbers only, in this order: the search reads them as a row.
#pragma once
#include "core/base.h"

namespace eq::horse {
struct Habits {
  f32 upFirm = 49.2326f, upStop = 13.4828f;       // of the trunk: how it is brought back to its height,
  f32 goFirm = 1.3507f, goStop = 2.00157f;       // to its way,
  f32 turnFirm = 123.577f, turnStop = 21.7483f;   // and to how it should lie (1/s2, 1/s)
  f32 catches = 0.221478f;                        // s: a foot goes that much farther for each m/s he is too fast
  f32 inward = 0.265939f;                          // share of the line from the foot to his middle that the push follows
  f32 legFirm = 4.14331f, legStop = 1.83399f;     // of a leg that carries, against one in the air
  f32 low = 0.114185f, lower = -0.00779374f;        // m that he goes lower than he stands, and more with each m/s
  f32 ready = 0.160733f;                           // how much a foot may help beside what its gait asks of it
  f32 softPush = 6.44681f, softTurn = 1.01402f;    // what he lets go first when his feet cannot give it all
  f32 dipFoot = 0.633171f, rollFoot = 1.478f;    // m for a radian: feet go under the side that hangs
  f32 toes = 0.301351f;                            // rad that the hoof points down while the leg folds
  f32 lift = 1.34411f;                            // of the hooves, against gait.cpp
  f32 lagHalf = 1.2751f;                         // s until he knows that he is too slow
  f32 catchesAside = 0.207536f;                    // s, as `catches`, to the side
  f32 own = 0.319615f;                             // how much a leg that carries follows the trunk as it is, and not as it should be
  f32 lead = 1.71926f;                            // m/s that he plans to be faster than he is
  f32 lagFoot = 0.182509f;                        // s: feet farther back when he is too slow
  f32 comes = 1.02637f;                           // how much of the speed of the ground a hoof has as it lands
  f32 sinew = 0.685755f, sinewHelp = 456.362f;     // how fast he feels the pull at the fetlock, and N m that muscle adds to it
  f32 lagPush = 0.753539f;                         // 1/s: push ahead when he is too slow
  f32 change = 0.112099f;                          // s, half time of a change of gait
  f32 aside = 0.0375846f, ahead = 0.0591857f;       // m that his weight goes off a foot before it steps, at the halt
  f32 catchesSlow = 0.464609f;                     // `catches` at a walk and a halt, in half times of a stance
  f32 comesWay = 7.36823f;                            // m: a hoof with a longer way through the air than this lags behind that
  f32 tucks = 0.0f;                              // rad that he draws his hindquarters under him before the hind feet land, and stretches as they leave
};
// The same numbers for the gallop. Between a canter and a gallop he does something in between.
struct Galloping {
  f32 row[34] = {54.8037f, 6.72161f, 2.32254f, 1.73801f, 143.085f, 17.7756f, 0.227822f, 0.19563f, 1.53685f, 2.09329f, 0.0700806f, -0.00285325f, 0.259121f, 2.14811f, 2.08246f, 0.806342f, 1.60765f, 0.420475f, 1.51998f, 0.358932f, 0.169445f, 0.308645f, 2.79907f, 0.0206622f, 0.768019f, 0.738389f, 477.999f, 0.721212f, 0.072662f, -0.0373439f, 0.0515095f, 0.924175f, 24.9397f, 0.0978119f};
};
struct Jumping {
  f32 way = 1.33068f;                             // m that he goes over a foot at the take-off
  f32 second = 0.369199f, hind = 1.26601f, hindStays = 0.631769f; // when the second foreleg and the hind legs come, and how long those push, in stances
  f32 foreAt = 0.612501f, hindAt = 0.674868f;       // m ahead of and behind his middle, halfway
  f32 nose = 0.35257f, noseHigh = 0.215347f;       // rad: how he leaves the ground, and more for a metre of fence
  f32 falls = 0.0899132f, fallsHigh = 0.335249f;   // and how he comes down
  f32 folds = 0.699713f;                           // how much slower he turns before his legs are folded
  f32 over = 0.322792f;                             // m of his middle over the top of the fence
  f32 landWay = 0.935682f, landSecond = 0.4443f, landHind = 1.86588f, landHindSecond = 0.34735f, landNext = 0.596011f; // as above, for the landing, and when the forelegs come again
  f32 landForeAt = 0.410507f, landHindAt = 0.0697144f;
  f32 landUp = 0.217121f, landClimbs = 0.247446f, landNose = -0.226267f, landTurns = 0.0646837f; // how he should go as his hind legs leave the ground
  f32 pair = 0.127282f;                           // s between the two hind legs at the take-off
  f32 least = 0.326622f;                          // m that he jumps over the smallest fence
  f32 straight = 1.75311f, aside = 1.08873f;      // against tipping sideways: by pushing, by where he puts his feet
  f32 tuckFore = 1.54372f, tuckHind = 2.5756f;
  f32 ready = 0.284136f;                           // how much the feet may leave what was planned for them
  f32 reaches = 0.745153f, reachesFast = 0.108937f;          // m ahead for each rad (and rad/s) that his nose falls too far
  f32 opens = 0.279057f, opened = 0.0905374f;               // s before a foot lands: when he begins to stretch the leg, and when it is ready
};
// How he comes from his side on to his breast: three poses, one after the other. In each: neck up, neck to the side he does
// not lie on, crest, back rolled; then out, forwards, elbow, knee of the foreleg he lies on and of the other; out, hip, stifle
// and hock of the hind legs in the same way.
struct Rolling {
  f32 when[3] = {0.093618f, 0.195064f, -1.31611f};               // s that each takes
  f32 pose[3][20] = {
      {0.0306244f, -546.202f, 0.0632781f, 3.46302f, -0.135001f, 0.0781872f, -0.106584f, -1355.37f, 0.833084f, -0.0730273f, 0.761646f, -14.6955f, -0.196839f, -0.324184f, -0.18751f, 0.467073f, 0.0803643f, 0.0856447f, -0.230295f, 332.097f},
      {-0.0938564f, 5.69593f, 0.76097f, 0.271564f, 0.0236526f, 6.70584f, 16864.2f, -3.07763f, -3.08424f, 0.417378f, -0.0235765f, -2.07249f, -12.5386f, 89.4287f, 0.135941f, 3.67534f, 0.170421f, 2.22536f, 0.120198f, -0.0655161f},
      {-1.35186f, 16756.2f, 38.3078f, -4.7071f, -183.211f, 15.9472f, 0.208798f, -319.385f, 47.0005f, -0.201925f, 10.0838f, -8454.21f, -279.281f, 2229.6f, -0.0151424f, 0.538593f, 0.546066f, -0.203962f, 0.124651f, 48.6746f}};
};
// And from his breast on to his feet: forelegs out in front, up with the front end, and then the hind legs push.
struct Rising {
  f32 when[4] = {0.196961f, 0.539625f, 0.109124f, 0.719556f};        // s: until the forelegs are out, the front is up, the hind end is half up, he stands
  f32 high[3] = {0.187778f, 1.29006f, 0.845648f};              // m of his trunk over the ground at the end of the first three
  f32 nose[3] = {0.135641f, 0.943869f, 0.214674f};                // rad
  // When each hoof goes, how long that takes, and where to, ahead of his middle and out to its side. First the two of the side
  // he lay on, fore and hind, and then the other two.
  f32 step[4][4] = {{-0.156189f, 0.461944f, 0.827067f, 0.664322f}, {2.14878f, 0.130047f, -0.0608847f, 0.589446f}, {0.168635f, 3.97035f, 1.70298f, 0.128426f}, {0.476938f, 0.685881f, -0.382938f, 0.0950936f}};
  f32 neck[3] = {0.0868789f, 0.0913924f, -0.129525f};               // up at first, then thrown up, then down as the hind end comes
  f32 goes = 0.137303f;                                // m that he comes forward by it
  f32 upFirm = 31.8081f, upStop = 15.6988f, turnFirm = 27.9978f, turnStop = 23.148f, goFirm = 17.0885f, goStop = 6.62147f;
  f32 ready = 0.554437f;                                // how much each foot may give beside its share
  f32 level = 1.50518f, aside[4] = {-0.296652f, 0.138376f, 0.249701f, -0.0131115f}; // s until he is level, and his neck to the side he lay on
  f32 leans[3] = {0.100408f, -0.192254f, -0.0883083f};            // rad, towards that side
};
struct Sitting {
  f32 firm = 1.3196f;                                 // how much his legs bring his hips back
  f32 goFirm = 25.472f, goStop = 3.8417f;                   // of his hips along and across, 1/s2 and 1/s
  f32 upFirm = 184.908f, upSits = 52.2699f, upStop = 5.54086f, upStopSits = 16.2132f; // up and down, and more when he sits
  f32 turnFirm = 437.221f, turnStop = 26.7804f;
  f32 knees = 0.74053f, irons = 0.239553f, seat = -0.0165944f;    // how much each may help beside its share
  f32 deep = 0.0262301f;                               // m of the hips over the saddle
  f32 share = 0.172255f;                               // of his weight in each stirrup when he sits
  f32 softPush = 0.823984f, softTurn = 6.81072f;             // what he lets go first when nothing holds him
  f32 stiff = 0.523952f, damp = 4.69698f;                        // of all his joints
  f32 at = -0.0213891f;                                  // m ahead of the deepest point
  f32 heel = 0.111777f;                                // the foot ahead of the bar, for a metre of leather
  f32 grips = 10.1038f;                               // how much more he presses knees and calves on when he stands
  f32 over = 0.0145514f;                                 // m of his middle ahead of his feet when he stands in the stirrups
};
}  // namespace eq::horse
