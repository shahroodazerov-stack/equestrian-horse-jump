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
X(strideTrait,  .07f,  "share", "long-striding horses are faster than short ones") \
X(strideLong,   .14f,  "share", "and take longer, slower strides at the same pace") \
X(lengthen,     .12f,  "share", "Q and E change the stride more, so a distance is easier to mend") \
X(turnGrip,     5.95f, "m/s2",  "tighter turns at speed") \
X(wade,         .26f,  "share", "water slows him down more") \
X(turnsOver,    .42f,  "m",     "a foreleg has to hang deeper on a solid fence before he goes down over it") \
X(dropTip,      .10f,  "1/m",   "a drop throws him more onto his forehand") \
X(seatDrop,     .16f,  "1/m",   "a drop throws a rider who sits forward more out of the saddle") \
X(knock,        .08f,  "m",     "a leg has to hang deeper on a solid fence in the country before he stumbles over it") \
X(pullUp,       7.f,   "m/s2",  "he pulls up harder before a fence that he has stopped at") \
X(ownCheck,     .10f,  "share", "he steadies himself more before a fence in the country") \
/* Impulsion: the engine */ \
X(ownLow,       .35f,  "share", "a cold horse keeps more power by himself") \
X(ownHigh,      .50f,  "share", "a hot horse keeps more power by himself") \
X(fill,         .95f,  "1/s",   "leg and hand together fill him faster") \
X(fade,         .15f,  "1/s",   "stored power is lost sooner when you do nothing") \
X(refill,       .30f,  "1/s",   "after a fence he comes back to his own power sooner") \
X(loose,        .32f,  "1/s",   "leg without hand lets the power run out faster") \
X(turnLeak,     .040f, "s/m",   "turns cost more power") \
X(deepLeak,     .22f,  "1/s",   "deep ground costs more power") \
X(spend,        .70f,  "share", "a full effort leaves less for the next fence") \
X(ownGallop,    .16f,  "share", "a gallop fills him more by itself") \
/* Balance */ \
X(poise,        .84f,  "share", "he carries himself better without help") \
X(poiseHand,    .20f,  "share", "sitting up with the hand helps more") \
X(poiseLeg,     .16f,  "share", "leg without hand puts him on the forehand more") \
X(poiseFast,    .055f, "s/m",   "speed above a canter costs more balance") \
X(regain,       .55f,  "1/s",   "he finds his balance again sooner") \
X(regainHand,   .70f,  "1/s",   "and sooner still with the hand") \
X(turnTip,      .030f, "s/m",   "turns cost more balance") \
X(landTip,      .11f,  "share", "every landing costs more balance") \
X(landTipDrop,  .10f,  "share", "high and wide fences are harder to land from") \
X(landFast,     .07f,  "share", "out of balance he runs on after a fence") \
X(wobble,       .012f, "",      "a restless hand on the reins costs more balance") \
X(flowPoise,    .45f,  "share", "a horse in rhythm balances himself sooner") \
X(flowPower,    .02f,  "share", "and jumps with more power") \
X(flowPace,     .035f, "share", "and has another gear when the leg asks for it") \
X(flowAir,      .012f, "m",     "and leaves more air over the rail") \
X(flowSpring,   .30f,  "share", "and his canter shows it") \
X(legTap,       .62f,  "share", "each leg aid in the beat gives more") \
X(legFades,     .35f,  "1/s",   "he forgets the leg sooner, so it takes more of them") \
X(legFills,     .20f,  "share", "a leg aid in the beat, caught by the hand, fills him more") \
X(handFills,    1.70f, "",      "his own hand, taking and giving, keeps the push in") \
X(gives,        .30f,  "share", "a half-halt that is let go in time gives him more balance") \
X(quartersLow,  .12f,  "",      "it takes less to fill him: what the hind legs can give at nothing") \
X(quartersHigh, .28f,  "",      "it takes more to fill him to the top") \
X(takes,        1.55f, "",      "a squeeze of the hand does more") \
X(against,      1.6f,  "1/s",   "he goes against a hand that holds sooner") \
X(seatPace,     .075f, "share", "the rider's weight changes the pace more") \
X(shoulder,     .40f,  "share", "without the outside rein his turns get wider") \
X(oneRein,      .07f,  "rad/s", "one rein alone on a straight line turns him this much, against his own crookedness too") \
X(crooked,      .050f, "1/s",   "horses hang more to one side") \
X(foldEarly,    .09f,  "share", "folding before the take-off costs more height") \
X(foldLate,     .11f,  "m",     "a rider who is left behind makes the hind legs hang lower") \
X(foldRight,    .030f, "m",     "a rider who goes with him gives more room over the rail") \
X(seatFold,     .35f,  "share", "still folded at the landing he comes off more easily") \
X(poiseField,   .11f,  "s/m",   "a gallop in the country strings him out more") \
X(poiseHill,    1.1f,  "",      "going downhill tips him on his forehand more") \
X(trip,         1.0f,  "",      "he stumbles more often and worse") \
X(slipFrom,     .80f,  "share", "turns can be tighter before a foot slides") \
X(studs,        .70f,  "share", "studs give back more of the hold that wet ground takes") \
X(sink,         .60f,  "share", "deep ground is felt more") \
/* Take-off: what he can */ \
X(thrustLow,    16.0f, "m/s2",  "horses without power jump higher") \
X(thrustHigh,   19.6f, "m/s2",  "horses full of power jump higher") \
X(thrustEmpty,  .76f,  "share", "less depends on impulsion") \
X(thrustTipped, .72f,  "share", "less depends on balance") \
X(thrustTired,  .28f,  "share", "a tired horse jumps lower") \
X(thrustSlip,   .26f,  "share", "bad ground costs more height") \
X(thrustDeep,   .10f,  "share", "deep ground costs more height") \
X(thrustBend,   .16f,  "share", "taking off out of a turn costs more height") \
X(vault,        .28f,  "",      "a fast horse gets more height out of his speed") \
X(sweepEnd,     1.25f, "m",     "the hind feet push for longer") \
X(underReach,   .20f,  "m",     "a well-timed aid is worth more height") \
X(underSelf,    .42f,  "share", "he jumps better when you forget the aid") \
X(pushMost,     .235f, "s",     "slow horses get more height") \
/* Take-off: what he thinks he needs */ \
X(marginLow,    .015f, "m",     "careless horses leave more air over the rail") \
X(marginHigh,   .11f,  "m",     "careful horses leave more air over the rail") \
X(readLow,      .35f,  "share", "horses without scope make up more of a wrong distance") \
X(readHigh,     .65f,  "share", "horses with scope make up more of a wrong distance") \
X(habit,        2.30f, "m/s",   "every fence is jumped higher, up from a metre") \
X(habitRise,    .85f,  "1/s",   "and higher ones much higher") \
X(rockBack,     .085f, "share", "he gives up more speed for height") \
X(save,         .22f,  "m/s",   "a careful horse saves you from bigger mistakes") \
X(rocks,        .24f,  "share", "too close to a fence he sits down more and loses more pace") \
X(readOwn,      .30f,  "share", "a horse in balance on his rider's own reins makes up more of a wrong distance") \
X(readSpare,    1.f,   "share", "a fence far below his limit forgives a bad distance more") \
/* Legs */ \
X(foldFore,     .57f,  "m",     "the forefeet come up higher over every fence") \
X(foldForeHigh, .31f,  "m",     "and more so over high ones") \
X(foldHind,     .64f,  "m",     "the hind feet come up higher over every fence") \
X(foldHindHigh, .30f,  "m",     "and more so over high ones") \
X(scopeFold,    .16f,  "m",     "horses with scope keep their hind legs up longer over a spread") \
X(foldCare,     .10f,  "m",     "careful horses tuck more") \
X(foldTipped,   .16f,  "m",     "bad balance leaves the legs hanging") \
X(foldFull,     .11f,  "m",     "full horses fold more over high fences, empty ones hang their legs") \
X(foldTime,     .30f,  "s",     "he folds more slowly, so a deep spot is worse") \
X(foldTimeHind, .30f,  "s",     "the hind legs fold more slowly") \
X(cup,          .034f, "m",     "a pole stands a harder knock") \
X(cupFlat,      .5f,   "share", "at 1.60 m the cups are this much flatter: 17 mm, as deep as a real one") \
/* Distance */ \
X(eyeOff,       .012f, "share", "the horse helps more by himself") \
X(eyeLittle,    .13f,  "share", "the small help with the distance does more") \
X(eyeFull,      .15f,  "share", "the full help with the distance does more") \
X(eyeHigh,      .50f,  "share", "the help with the distance does less at high fences") \
X(eyeOwn,       .03f,  "share", "a horse in balance finds more of the distance by himself") \
X(lookTurns,    1.0f,  "share", "he follows the look of the rider more by himself") \
X(seatTurns,    .075f, "m",     "and the weight in the saddle") \
X(spotLow,      .18f,  "m",     "the best spot for a low fence is farther away from it") \
X(ideas,        .11f,  "share", "he has ideas of his own more often: he runs on or sucks back for two strides") \
X(eyeReins,     .10f,  "share", "a horse in balance on his rider's own reins finds more of the distance by himself") \
X(eyeGallop,    .055f, "share", "a horse in balance finds more of the distance to a fence in the country by himself") \
X(eyeSoon,      2.5f,   "1/s",   "he changes his stride for the distance sooner") \
X(legKeeps,     .10f,  "share", "with the help for turns the horse goes through them with more pace") \
X(eyeWithin,    .05f,  "share", "the horse finds the second part of a double by himself") \
X(poiseCarried, .24f,  "share", "he carries himself on a hind leg that steps under") \
X(leftFree,     .10f, "m",     "a rider a little behind costs nothing") \
X(leftFar,      .26f,  "m",     "being left behind counts later") \
X(landKeeps,    .80f,  "share", "who goes with him lands on a canter that goes on as it was") \
X(eyeError,     .115f,  "m",     "the full help misses by more") \
X(tooDeep,      .70f,  "m",     "he puts up with a deeper spot before he adds or stops") \
X(tooLong,      .70f,  "m",     "he goes from farther off before he adds a stride") \
X(askPull,      .85f,  "cost",  "the aid makes him leave out a stride more readily") \
X(chipShort,    .40f,  "share", "the short stride he can put in is longer, so it helps less") \
X(firstShort,   .30f,  "share", "the first stride after a fence is shorter, so doubles ride longer") \
X(lastShort,    .215f, "share", "the last stride before a fence is shorter") \
X(firstHigh,    .25f,  "1/m",   "and shorter still after a high fence") \
X(lastHigh,     .21f,  "1/m",   "and shorter still before a high fence") \
X(firstWide,    .09f,  "1/m",   "but longer after a spread") \
X(lastWide,     .13f,  "1/m",   "but longer before a spread") \
X(longBefore,   .05f,  "share", "the last stride but one is longer") \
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
X(doubtLine,    1.10f,  "",      "a slanted line worries him more") \
X(doubtSlow,    .55f,  "",      "he stops sooner when he is slow") \
X(doubtFast,    .75f,  "",      "a difficult fence in the country worries him more when he comes at a gallop") \
X(doubtLook,    .65f,  "",      "what he looks at worries him more") \
X(look,         1.25f,  "",      "horses look at more things") \
X(knownFear,   3.00f,  "",      "he looks harder at a fence that went badly with him before") \
X(knownDoubt,  1.30f,  "share", "what he looks at there worries him more as well") \
X(knownLike,    .40f,  "share", "he doubts a fence less that has always gone well with him") \
X(lookBack,     .14f,  "share", "he slows down more when he looks") \
X(calmLeg,      .75f,  "1/s",   "the leg answers a look sooner") \
X(shyOften,     .06f,  "share", "he jumps aside more often") \
X(buckOften,    .38f,  "share", "he bucks more often") \
X(locks,       1.00f,  "",      "he holds the line to a fence in the country better by himself") \
X(closes,       .24f,  "",      "the rein and the leg that shut the way past a fence hold him to it better") \
X(halfHeart,    .22f,  "share", "a horse in doubt jumps lower") \
/* Heat: a hot horse gets stronger in the hand */ \
X(heatHold,     .012f, "1/s",   "holding him with leg and hand heats him sooner") \
X(heatJump,     .062f, "",      "every fence heats him more") \
X(heatCool,     .030f, "1/s",   "he calms down sooner when you leave him alone") \
X(heatDeaf,     .50f,  "share", "a heated horse listens less to the hand") \
X(heatPull,     .10f,  "share", "a heated horse runs faster") \
X(heatOwn,      .28f,  "share", "heat fills him by itself") \
/* The rider's seat, 1 is firm */ \
X(seatBack,     .52f,  "1/s",   "he finds his balance again sooner") \
X(seatSpot,     .30f,  "share", "a bad distance throws him about more") \
X(seatTrip,     .44f,  "share", "stumbles, slips, spooks and bucks unseat him more") \
X(seatStop,     .55f,  "share", "a stop unseats him more") \
X(seatOver,     5.0f,  "m/s",   "a stop from a slower pace than this throws nobody over the neck") \
X(seatWakes,    .33f,  "s",     "he may take longer to sit up when the horse stops") \
X(seatLand,     .16f,  "share", "hard landings unseat him more") \
X(leatherOver,  .22f,  "share", "short leathers hold him better over a fence, long ones worse") \
X(leatherFlat,  .28f,  "share", "short leathers let him be thrown more by a shy or a slip, long ones less") \
X(leatherLight, .06f,  "share", "short leathers keep more of his weight off a tired back") \
X(spurHeat,     .006f,  "share", "spurs heat a hot horse more with each leg aid") \
X(studTires,    .30f,  "share", "long studs in firm ground tire him more") \
X(studJars,     .05f,  "share", "long studs in firm ground jar him more as he lands") \
X(ironSeat,     .40f,  "share", "a stirrup goes sooner") \
X(ironBack,     1.8f,  "s",     "it takes longer to find it again") \
/* Strength, 1 is a full tank */ \
X(tireCanter,   .0011f,"1/s",   "every second of canter tires him") \
X(fieldEye,     .06f,  "share", "at a gallop the horse helps more with the distance by himself") \
X(fieldThrust,  1.08f, "",      "horses jump higher across country than in the ring") \
X(helpFill,      .50f, "share", "who has the leg ridden for him jumps higher without a leg of his own") \
X(helpTakes,     3.2f, "1/s",   "his own leg fills the horse faster there") \
X(helpFades,     .45f, "1/s",   "and is gone sooner when he lets go") \
X(helpGallop,   11.0f, "m/s",   "who has the leg ridden for him gallops faster between the fences") \
X(helpBend,     4.0f, "m/s2",  "the help rides him faster through a bend in the country") \
X(tireGallop,   .37f,  "share", "a whole country course at a gallop takes more of his strength") \
X(tireHill,     2.5f,  "",      "climbing tires him more") \
X(climbTires,   5.f,   "",      "a hill in the country takes more of his strength") \
X(emptySlow,    .28f,  "share", "an empty horse is slower") \
X(tireFill,     .010f, "1/s",   "holding him together tires him") \
X(tireJump,     .0085f,"",      "every fence tires him") \
X(staminaTrait, .55f,  "share", "stamina matters more")
struct Tuning{
#define X(name,value,unit,feel) float name=value;
 KNOBS(X)
#undef X
};
