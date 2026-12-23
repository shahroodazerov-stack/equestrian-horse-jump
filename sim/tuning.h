// The one table of numbers for the ride. One line each: name, value, unit, and
// what the player feels when it grows. Physics adds knobs at the end of their
// group, the designer turns them. web/ride/core.ts reads this table out of the
// module, so that a script can change a value without compiling (core.tune).
// The game itself never does.
#pragma once
#define KNOBS(X) \
/* Canter: speed, stride and how fast he answers */ \
X(canter,       6.0f,  "m/s",   "every canter is faster") \
X(gallop,       9.5f,  "m/s",   "faster in the country") \
X(paceLeg,      .22f,  "share", "the leg adds more speed") \
X(paceHand,     .215f, "share", "the hand takes more speed away") \
X(quicken,      3.2f,  "m/s2",  "he picks up speed at once") \
X(steady,       4.2f,  "m/s2",  "he comes back at once") \
X(cadence,      1.70f, "1/s",   "shorter, quicker strides, so more take-off spots") \
X(strideTrait,  .13f,  "share", "long-striding horses differ more from short ones") \
X(lengthen,     .12f,  "share", "Q and E change the stride more, so a distance is easier to mend") \
X(turnGrip,     5.95f, "m/s2",  "tighter turns at speed") \
/* Impulsion: the engine */ \
X(ownLow,       .35f,  "share", "a cold horse keeps more power by himself") \
X(ownHigh,      .50f,  "share", "a hot horse keeps more power by himself") \
X(fill,         .95f,  "1/s",   "leg and hand together fill him faster") \
X(fade,         .15f,  "1/s",   "stored power is lost sooner when you do nothing") \
X(loose,        .32f,  "1/s",   "leg without hand lets the power run out faster") \
X(turnLeak,     .040f, "s/m",   "turns cost more power") \
X(deepLeak,     .22f,  "1/s",   "deep ground costs more power") \
X(spend,        .62f,  "share", "a full effort leaves less for the next fence") \
/* Balance */ \
X(poise,        .84f,  "share", "he carries himself better without help") \
X(poiseHand,    .20f,  "share", "sitting up with the hand helps more") \
X(poiseLeg,     .16f,  "share", "leg without hand puts him on the forehand more") \
X(poiseFast,    .055f, "s/m",   "speed above a canter costs more balance") \
X(regain,       .55f,  "1/s",   "he finds his balance again sooner") \
X(regainHand,   .70f,  "1/s",   "and sooner still with the hand") \
X(turnTip,      .030f, "s/m",   "turns cost more balance") \
X(landTip,      .13f,  "share", "every landing costs more balance") \
X(landTipDrop,  .10f,  "share", "high and wide fences are harder to land from") \
/* Take-off: what he can */ \
X(thrustLow,    13.6f, "m/s2",  "horses without power jump higher") \
X(thrustHigh,   20.4f, "m/s2",  "horses full of power jump higher") \
X(thrustEmpty,  .70f,  "share", "less depends on impulsion") \
X(thrustTipped, .80f,  "share", "less depends on balance") \
X(thrustTired,  .24f,  "share", "a tired horse jumps lower") \
X(thrustSlip,   .26f,  "share", "bad ground costs more height") \
X(sweepEnd,     1.25f, "m",     "the hind feet push for longer") \
X(underReach,   .20f,  "m",     "a well-timed aid is worth more height") \
X(underSelf,    .42f,  "share", "he jumps better when you forget the aid") \
X(pushMost,     .235f, "s",     "slow horses get more height") \
/* Take-off: what he thinks he needs */ \
X(marginLow,    .015f, "m",     "careless horses leave more air over the rail") \
X(marginHigh,   .17f,  "m",     "careful horses leave more air over the rail") \
X(habit,        2.30f, "m/s",   "every fence is jumped higher, up from a metre") \
X(habitRise,    .85f,  "1/s",   "and higher ones much higher") \
X(rockBack,     .055f, "share", "he gives up more speed for height") \
/* Legs */ \
X(foldFore,     .55f,  "m",     "the forefeet come up higher over every fence") \
X(foldForeHigh, .38f,  "m",     "and more so over high ones") \
X(foldHind,     .60f,  "m",     "the hind feet come up higher over every fence") \
X(foldHindHigh, .36f,  "m",     "and more so over high ones") \
X(foldCare,     .10f,  "m",     "careful horses tuck more") \
X(foldTipped,   .16f,  "m",     "bad balance leaves the legs hanging") \
X(foldTime,     .30f,  "s",     "he folds more slowly, so a deep spot is worse") \
X(foldTimeHind, .30f,  "s",     "the hind legs fold more slowly") \
X(cup,          .034f, "m",     "a pole stands a harder knock") \
/* Distance */ \
X(eyeOff,       .025f, "share", "the horse helps more by himself") \
X(eyeLittle,    .05f,  "share", "the small help with the distance does more") \
X(eyeFull,      .09f,  "share", "the full help with the distance does more") \
X(eyeError,     .33f,  "m",     "the full help misses by more") \
X(tooDeep,      .70f,  "m",     "he puts up with a deeper spot before he adds or stops") \
X(tooLong,      .92f,  "m",     "he goes from farther off before he adds a stride") \
X(askPull,      .85f,  "cost",  "the aid makes him leave out a stride more readily") \
X(chipShort,    .72f,  "share", "the short stride he can put in is longer, so it helps less") \
/* The aid: when, before the hind feet push */ \
X(aidRise,      .17f,  "s",     "the aid has to come earlier") \
X(aidHold,      .30f,  "s",     "an early aid costs nothing for longer") \
X(aidFade,      1.1f,  "s",     "an early aid keeps its worth for longer") \
/* His say */ \
X(boldBase,     .34f,  "",      "all horses go more willingly") \
X(boldCourage,  .42f,  "",      "brave and timid horses differ more") \
X(boldTrust,    .24f,  "",      "trust matters more") \
X(boldPower,    .12f,  "",      "impulsion makes him braver") \
X(boldLeg,      .22f,  "",      "the leg answers more doubt") \
X(boldAsk,      .16f,  "",      "the aid answers more doubt") \
X(doubtHigh,    .55f,  "",      "a fence near his limit worries him more") \
X(doubtSpot,    .45f,  "",      "a bad distance worries him more") \
X(doubtLine,    .40f,  "",      "a slanted line worries him more") \
X(doubtSlow,    .55f,  "",      "he stops sooner when he is slow") \
X(halfHeart,    .16f,  "share", "a horse in doubt jumps lower") \
/* Strength, 1 is a full tank */ \
X(tireCanter,   .0011f,"1/s",   "every second of canter tires him") \
X(tireFill,     .0030f,"1/s",   "holding him together tires him") \
X(tireJump,     .0085f,"",      "every fence tires him") \
X(staminaTrait, .55f,  "share", "stamina matters more")
struct Tuning{
#define X(name,value,unit,feel) float name=value;
 KNOBS(X)
#undef X
};
