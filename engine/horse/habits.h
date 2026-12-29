// How a horse and a rider hold themselves: what no book gives, found by letting them try
// (tools/learn.cpp) until they went well in every gait, over fences and when pushed.
// Numbers only, in this order: the search reads them as a row.
#pragma once
#include "core/base.h"

namespace eq::horse {
struct Habits {
  f32 upFirm = 44.5047188f, upStop = 15.1184063f;       // of the trunk: how it is brought back to its height,
  f32 goFirm = 1.43092823f, goStop = 2.23069978f;       // to its way,
  f32 turnFirm = 155.300308f, turnStop = 18.9479618f;   // and to how it should lie (1/s2, 1/s)
  f32 catches = 0.237239301f;                        // s: a foot goes that much farther for each m/s he is too fast
  f32 inward = 0.267236382f;                          // share of the line from the foot to his middle that the push follows
  f32 legFirm = 4.58138418f, legStop = 2.38613987f;     // of a leg that carries, against one in the air
  f32 low = 0.0934360102f, lower = 0.00329252193f;        // m that he goes lower than he stands, and more with each m/s
  f32 ready = 0.156127512f;                           // how much a foot may help beside what its gait asks of it
  f32 softPush = 5.81960583f, softTurn = 1.05965889f;    // what he lets go first when his feet cannot give it all
  f32 dipFoot = 0.646546245f, rollFoot = 0.0353164598f;    // m for a radian: feet go under the side that hangs
  f32 toes = 0.321580529f;                            // rad that the hoof points down while the leg folds
  f32 lift = 1.20223665f;                            // of the hooves, against gait.cpp
  f32 lagHalf = 1.1745894f;                         // s until he knows that he is too slow
  f32 catchesAside = 0.18633008f;                    // s, as `catches`, to the side
  f32 own = 0.292976469f;                             // how much a leg that carries follows the trunk as it is, and not as it should be
  f32 lead = 2.03002119f;                            // m/s that he plans to be faster than he is
  f32 lagFoot = 0.214826062f;                        // s: feet farther back when he is too slow
  f32 comes = 1.07522559f;                           // how much of the speed of the ground a hoof has as it lands
  f32 sinew = 0.71490413f, sinewHelp = 529.156372f;     // how fast he feels the pull at the fetlock, and N m that muscle adds to it
  f32 lagPush = 0.658069253f;                         // 1/s: push ahead when he is too slow
  f32 change = 0.108471289f;                          // s, half time of a change of gait
  f32 aside = 0.00918525457f, ahead = 0.0663147569f;       // m that his weight goes off a foot before it steps, at the halt
  f32 catchesSlow = 0.447781265f;                     // `catches` at a walk and a halt, in half times of a stance
  f32 comesWay = 7.37656832f;                            // m: a hoof with a longer way through the air than this lags behind that
  f32 tucks = 0.0227105059f;                              // rad that he draws his hindquarters under him before the hind feet land, and stretches as they leave
  f32 outside = 0.425566107f;                             // in a turn his feet stand to the outside of him: the share of what his lean alone would ask for. The rest comes of his drifting out
  // How he looks a stride ahead (src/ahead.h): how much he goes by it, ahead and to the side and in where he puts his feet, how many strides ahead, and what is dear to him.
  f32 sees = 0.0757462382f, seesSide = 0.317891866f, seesFeet = 0.854696572f, seesFar = 0.918655396f;
  f32 minds = 0.351807088f;                                  // s, half time in which he learns what comes out differently than he saw it
  f32 learns = 0.510853708f;                                 // s on the ground, half time in which a leg makes a habit of what it had to give
  f32 high = 1.21309876f, goes = 0.87798655f, side = 0.907634139f, nose = 1.25436521f, tips = 1.97254217f;
  f32 push = 0.291208893f, along = 0.0958856866f, place = 0.104084291f;
};
// The same numbers for the gallop. Between a canter and a gallop he does something in between.
struct Galloping {
  f32 row[49] = {
      47.3277512f, 16.3996296f, 1.32446969f, 1.97479725f, 142.872528f, 16.698925f, 0.233003065f, 0.258389562f, 3.59117627f,
      1.66412067f, 0.112992145f, 0.00237086066f, 0.17291823f, 5.24475193f, 1.15228522f, 0.772654176f, 1.78640032f,
      0.270581037f, 1.36853182f, 1.70246089f, 0.208261609f, 0.30985412f, 1.33310091f, 0.146013737f, 0.925808907f,
      0.819406629f, 624.121399f, 0.725948393f, 0.118053474f, 0.0232490562f, 0.0485831089f, 0.3504695f, 6.79007816f,
      -0.0322058983f, 0.655568957f, 0.123343825f, 0.496878386f, 0.926386118f, 0.778709114f, 0.339242429f, 0.562767208f,
      1.60967553f, 0.613527954f, 1.46473908f, 0.864646137f, 1.92571628f, 0.282175094f, 0.0929619819f, 0.108831324f};
};
struct Jumping {
  f32 way = 1.12956309f;                             // m that he goes over a foot at the take-off
  f32 second = 0.246749207f, hind = 1.52784455f, hindStays = 0.720206499f; // when the second foreleg and the hind legs come, and how long those push, in stances
  f32 foreAt = 0.62194711f, hindAt = 0.858929038f;       // m ahead of and behind his middle, halfway
  f32 nose = 0.642395616f, noseHigh = 0.185256749f;       // rad: how he leaves the ground, and more for a metre of fence
  f32 falls = 0.0737889707f, fallsHigh = 0.471981287f;   // and how he comes down
  f32 folds = 0.905459404f;                           // how much slower he turns before his legs are folded
  f32 over = 0.503903508f;                             // m of his middle over the top of the fence
  f32 landWay = 1.33330774f, landSecond = 0.463895708f, landHind = 2.0955081f, landHindSecond = 0.291671008f; // as above, for the landing
  f32 landForeAt = 0.698470414f, landHindAt = -0.0131064495f;
  f32 pair = 0.0972166881f;                           // s between the two hind legs at the take-off
  f32 least = 0.52387929f;                          // m that he jumps over the smallest fence
  f32 straight = 1.89863217f, aside = 0.728955746f;      // against tipping sideways: by pushing, by where he puts his feet
  f32 tuckFore = 1.42650795f, tuckHind = 1.85525262f;
  f32 ready = 0.261543721f;                           // how much the feet may leave what was planned for them
  f32 reaches = 0.434895724f, reachesFast = 0.148926705f;          // m ahead for each rad (and rad/s) that his nose falls too far
  f32 opens = 0.291486293f, opened = 0.122949004f;               // s before a foot lands: when he begins to stretch the leg, and when it is ready
  f32 landSees = 0.395887077f, landHurries = 1.27227187f;            // how far he trusts his look ahead while his hind legs are still over it, and how much sooner they come down
  f32 landTurns = 0.361627758f, landAside = 0.975271225f;                // what is left of a turn he is asked for meanwhile, and how far aside the forefeet go if he goes aside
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
  f32 firm = 0.985279441f;                                 // how much his legs bring his hips back
  f32 goFirm = 55.7159729f, goStop = 2.43125868f;                   // of his hips along and across, 1/s2 and 1/s
  f32 upFirm = 304.604614f, upSits = 50.3808517f, upStop = 3.8774364f, upStopSits = 9.38676262f; // up and down, and more when he sits
  f32 turnFirm = 404.644806f, turnStop = 31.3347645f;
  f32 knees = 0.403730392f, irons = 0.488210171f, seat = -0.0218943227f;    // how much each may help beside its share
  f32 deep = 0.00588120101f;                               // m of the hips over the saddle
  f32 share = 0.184944764f;                               // of his weight in each stirrup when he sits
  f32 softPush = 0.699814737f, softTurn = 4.2460804f;             // what he lets go first when nothing holds him
  f32 stiff = 1.93612719f, damp = 3.2092495f;                        // of all his joints
  f32 at = 0.066203244f;                                  // m ahead of the deepest point
  f32 heel = 0.175986484f;                                // the foot ahead of the bar, for a metre of leather
  f32 grips = 12.8776731f;                               // how much more he presses knees and calves on when he stands
  f32 over = -0.0277112909f;                                 // m of his middle ahead of his feet when he stands in the stirrups
  // The horse's nose goes down: how much of that he leans back, how far his feet go ahead, and how soon his hands are on the withers.
  f32 stays = 1.77572346f, braces = 0.236134395f, fears = 0.457826346f;
  // Over a fence: how much farther he leans ahead (rad), goes back with his seat (m) and lets his hands go to the mouth (m).
  f32 foldLeans = 0.0941508561f, foldBack = 0.0631319657f, foldGives = 0.0477665216f;
  // Left behind he takes hold of the mane: from how far on (m), and how hard for each m and m/s (N).
  f32 minds = 0.0416631699f, maneFirm = 611.268677f, maneStop = 15.8418932f;
  // Coming down: how much he opens up (rad), goes back (m), has his feet ahead, and stands in the stirrups.
  f32 landLeans = 0.110854805f, landBack = 0.0707560405f, landBraces = 0.127445519f, landRises = 0.106172659f;
};
}  // namespace eq::horse
