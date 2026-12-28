// How a horse and a rider hold themselves: what no book gives, found by letting them try
// (tools/learn.cpp) until they went well in every gait, over fences and when pushed.
// Numbers only, in this order: the search reads them as a row.
#pragma once
#include "core/base.h"

namespace eq::horse {
struct Habits {
  f32 upFirm = 45.632f, upStop = 16.5086231f;       // of the trunk: how it is brought back to its height,
  f32 goFirm = 1.46952617f, goStop = 2.15393019f;       // to its way,
  f32 turnFirm = 151.236206f, turnStop = 22.7466335f;   // and to how it should lie (1/s2, 1/s)
  f32 catches = 0.257556528f;                        // s: a foot goes that much farther for each m/s he is too fast
  f32 inward = 0.273014069f;                          // share of the line from the foot to his middle that the push follows
  f32 legFirm = 4.86541414f, legStop = 2.29093122f;     // of a leg that carries, against one in the air
  f32 low = 0.103299327f, lower = -0.00131365273f;        // m that he goes lower than he stands, and more with each m/s
  f32 ready = 0.164326072f;                           // how much a foot may help beside what its gait asks of it
  f32 softPush = 6.4014082f, softTurn = 1.0107801f;    // what he lets go first when his feet cannot give it all
  f32 dipFoot = 0.697452962f, rollFoot = 0.0286355112f;    // m for a radian: feet go under the side that hangs
  f32 toes = 0.314377695f;                            // rad that the hoof points down while the leg folds
  f32 lift = 1.21338511f;                            // of the hooves, against gait.cpp
  f32 lagHalf = 1.2998594f;                         // s until he knows that he is too slow
  f32 catchesAside = 0.19235222f;                    // s, as `catches`, to the side
  f32 own = 0.302164048f;                             // how much a leg that carries follows the trunk as it is, and not as it should be
  f32 lead = 1.78881836f;                            // m/s that he plans to be faster than he is
  f32 lagFoot = 0.186837405f;                        // s: feet farther back when he is too slow
  f32 comes = 1.07042766f;                           // how much of the speed of the ground a hoof has as it lands
  f32 sinew = 0.742396057f, sinewHelp = 543.977295f;     // how fast he feels the pull at the fetlock, and N m that muscle adds to it
  f32 lagPush = 0.764942348f;                         // 1/s: push ahead when he is too slow
  f32 change = 0.112301297f;                          // s, half time of a change of gait
  f32 aside = 0.0198702551f, ahead = 0.0644512773f;       // m that his weight goes off a foot before it steps, at the halt
  f32 catchesSlow = 0.458037794f;                     // `catches` at a walk and a halt, in half times of a stance
  f32 comesWay = 7.55037594f;                            // m: a hoof with a longer way through the air than this lags behind that
  f32 tucks = 0.00494951336f;                              // rad that he draws his hindquarters under him before the hind feet land, and stretches as they leave
  f32 outside = 0.348013848f;                             // in a turn his feet stand to the outside of him: the share of what his lean alone would ask for. The rest comes of his drifting out
  // How he looks a stride ahead (src/ahead.h): how much he goes by it, ahead and to the side and in where he puts his feet, how many strides ahead, and what is dear to him.
  f32 sees = 0.0837408081f, seesSide = 0.312380821f, seesFeet = 0.912274837f, seesFar = 0.836547554f;
  f32 minds = 0.383521348f;                                  // s, half time in which he learns what comes out differently than he saw it
  f32 learns = 0.483976454f;                                 // s on the ground, half time in which a leg makes a habit of what it had to give
  f32 high = 1.21671247f, goes = 0.892946184f, side = 0.860041201f, nose = 1.04711771f, tips = 1.84939981f;
  f32 push = 0.278915972f, along = 0.0955188274f, place = 0.106258623f;
};
// The same numbers for the gallop. Between a canter and a gallop he does something in between.
struct Galloping {
  f32 row[49] = {41.2953033f, 7.30915451f, 2.53183126f, 2.27724051f, 176.801712f, 14.88869f, 0.230867371f, 0.208499774f, 1.54951394f, 1.84374368f, 0.0429338738f, 0.00334880082f, 0.196953148f, 1.83376575f, 2.15097499f, 0.475227922f, -0.0061933212f, 0.421946049f, 1.45166707f, 0.34422034f, 0.162928998f, 0.501272202f, 2.8340981f, 0.0485899858f, 0.706734717f, 0.584011734f, 762.847107f, 0.692310333f, 0.0877281874f, -0.071517922f, -0.0144233946f, 0.650235653f, 22.8252659f, 0.0989411324f, 0.526091695f, .1f, .5f, 1, 1, .3f, .5f, 1.5f, .7f, 1, 1, 2, .3f, .1f, .1f};
};
struct Jumping {
  f32 way = 1.11864507f;                             // m that he goes over a foot at the take-off
  f32 second = 0.252665818f, hind = 1.4095825f, hindStays = 0.780570626f; // when the second foreleg and the hind legs come, and how long those push, in stances
  f32 foreAt = 0.777516961f, hindAt = 0.858938098f;       // m ahead of and behind his middle, halfway
  f32 nose = 0.516982198f, noseHigh = 0.192170516f;       // rad: how he leaves the ground, and more for a metre of fence
  f32 falls = 0.0916325822f, fallsHigh = 0.460686803f;   // and how he comes down
  f32 folds = 0.834037066f;                           // how much slower he turns before his legs are folded
  f32 over = 0.422131926f;                             // m of his middle over the top of the fence
  f32 landWay = 1.79197359f, landSecond = 0.522127569f, landHind = 1.93774283f, landHindSecond = 0.265262067f; // as above, for the landing
  f32 landForeAt = 0.673946798f, landHindAt = -0.0147931948f;
  f32 pair = 0.0949214399f;                           // s between the two hind legs at the take-off
  f32 least = 0.498236388f;                          // m that he jumps over the smallest fence
  f32 straight = 1.72371435f, aside = 0.718607426f;      // against tipping sideways: by pushing, by where he puts his feet
  f32 tuckFore = 1.92125201f, tuckHind = 1.93851459f;
  f32 ready = 0.22682178f;                           // how much the feet may leave what was planned for them
  f32 reaches = 0.462994635f, reachesFast = 0.144779742f;          // m ahead for each rad (and rad/s) that his nose falls too far
  f32 opens = 0.349249661f, opened = 0.183858752f;               // s before a foot lands: when he begins to stretch the leg, and when it is ready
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
  f32 when[4] = {0.215876f, 0.354964f, 0.066992f, 0.293758f};        // s: until the forelegs are out, the front is up, the hind end is half up, he stands
  f32 high[3] = {0.16989f, 1.77228f, 0.738455f};              // m of his trunk over the ground at the end of the first three
  f32 nose[3] = {0.129849f, 1.23003f, 0.126428f};                // rad
  // When each hoof goes, how long that takes, and where to, ahead of his middle and out to its side. First the two of the side
  // he lay on, fore and hind, and then the other two.
  f32 step[4][4] = {{-0.196364f, 0.523477f, 0.546494f, 0.59684f}, {2.85302f, 0.258429f, -0.0879335f, 0.728773f}, {0.206075f, 6.91739f, 2.56604f, 0.0604394f}, {0.288117f, 0.378468f, -0.296566f, -0.0751176f}};
  f32 neck[3] = {0.306846f, 0.0784565f, -0.15897f};               // up at first, then thrown up, then down as the hind end comes
  f32 goes = 0.103165f;                                // m that he comes forward by it
  f32 upFirm = 52.988f, upStop = 11.2395f, turnFirm = 56.3604f, turnStop = 7.23847f, goFirm = 6.03484f, goStop = 4.31608f;
  f32 ready = 0.50752f;                                // how much each foot may give beside its share
  f32 level = 0.557468f, aside[4] = {-0.181657f, 0.269911f, 0.17946f, 0.17649f}; // s until he is level, and his neck to the side he lay on
  f32 leans[3] = {0.0747883f, -0.249782f, -0.182418f};            // rad, towards that side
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
