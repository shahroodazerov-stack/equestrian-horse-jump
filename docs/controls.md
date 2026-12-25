# Riding

**Learn to ride** on the first page is the place to start: nine short rides, about ten minutes. Gaits and the first leg, steering, the leg in the beat, the turn on the inside leg and the outside rein, take and give, shorter and longer strides, going with him over the fence, a combination, a first course. Each puts one more aid into your hands, and what has not been taught yet the horse and your rider do by themselves. After a mistake it goes back a few seconds and says what happened.

## Aids

The keys of show jumping and cross-country are the aids of a rider. No aid does its work alone. A single round is ridden on a horse with a body of 590 kg that the aids push on (version 26), and there each leg and each rein counts for itself, and the reins and the seat can be set while riding. Lessons, championships, the career and cross-country are still ridden on version 25. What only the newer one knows is marked with a star.

| Keyboard and mouse | Controller, Standard layout | Aid |
| --- | --- | --- |
| W | Left stick up | Canter. From a halt one press goes straight to canter. In the saddle: weight forward, the light seat. Over a fence it goes with him. |
| S | Left stick down | Weight back, deep in the saddle. Hold at a halt, after a refusal, to step back. |
| A D, arrow keys | Left stick | Look into the turn, with a little weight to that side. *It turns him only a little: reins and legs do the rest. |
| Space | A | Both legs. *The longer the press the stronger the leg, up to a sixth of a second. It drives when it comes in the beat, as the leading foreleg lands. |
| Z / V, *left / right mouse button | *LB / RB | Left leg, right leg. *The inner leg into the outer rein turns him. |
| Q / E | Left trigger / right trigger | Left rein, right rein. |
| Shift | Both triggers | Both reins. Take him together, and let go before he leans on the hand: the balance comes when it is given back. |
| *1 / 2, mouse wheel | *Cross up / down | Reins a notch shorter, a notch longer. Where they are now stands in the strap for a second and a half. |
| *3 / 4 | *Cross right / left | Seat a notch lighter, a notch deeper. |
| X | X | Change lead. |
| H / B | B | Halt. Step back from a halt. |
| C | Y | Next camera. Drag, with the middle button where the other two are your legs, or right stick looks around, double-click or right stick press centres. |
| U | | Graphics while riding: full, minimal, off. |
| L | Left stick press | Follow the line for me, on or off. On a controller one press while the page offers it, two at any other time. With one hand only it is RB or LB of the other half. Whoever does not steer at all gets it by himself, 2.5 s after the page has asked him to turn. |
| M | | Course guide. |
| R | View | Start the round again. A championship round asks first. |
| Esc | Menu | Pause. |

Every key and every button can be changed in **Settings → Riding → Controls**, on the page before a ride (More → Controls) and in the pause. The page has seven groups: reins, legs, seat, gaits, camera, game and sticks. Press a line, then the new key or the new button. One that was in use changes places with the old one, and the page shows both lines. The sticks have five layouts (reins on the triggers, legs on the triggers, left-handed, left hand only, right hand only); a layout puts all buttons where it has them. There, too: which stick steers, its response and dead zone, and the strength of the vibration. R, or X on a controller, pressed twice puts everything back. Esc always stops the clock, whatever Pause is set to. In a dressage test the buttons of the layout count, and of the player's own only camera, restart and pause.

**With one hand.** The keys a ride needs lie under the left hand. Settings → Riding → Controls → Sticks → Keys puts them under the right one: I and K for the weight, J and L to look, U, O and ; for the reins, M and , for one leg, space for both. On a controller the layouts *Left hand only* and *Right hand only* keep everything on one half: the stick, the trigger for both reins, the button above it for both legs. With the left half LT says yes on the pages and LB goes back. One rein alone is not there, so the help for the turn should stay on. A scripted rider with an hour behind him was clear in 12 of 48 rounds of 1.10 m that way with Club help, and in 16 with both hands; with Novice help it made no difference.

**Tap instead of hold** (Settings → Riding): a press holds a rein until the next one, and every press on a leg is a whole leg, however short or long it was.

T, or Y on a controller, is **Try it**: from the assists and the controls straight to the schooling round, to feel the change. In its pause Assists and Controls stand in the list, and Continue goes on with the new keys.

Menus work with the arrow keys and Enter, with a controller, by touch or with a mouse. Q and E, or the bumpers, change the page of the settings and the group of the controls.

A key is more than on and off. A rein, the weight and the turn begin with a part of the aid, grow while the key is held and soften in a moment when it comes up, so taps one after the other hold one in between. The numbers stand in `touch` in `web/ride/body.ts`. Every press counts from the moment the finger moved, however long a picture takes, and a controller is read in every step of the ride.

After a pause at a canter the ride and its clock wait for a count of three.

Several controllers can be connected at once. On the pages each of them works. In a ride the one that gives the first aid has the reins, and another one can take over when it has not been touched for a moment. Two riders on one computer can so have a controller each, or one the keys and the other a controller. After the start line the one who waits cannot reach in with either, he can only stop the clock with Esc. The controller of the one who waits does not vibrate, and it may switch itself off while the other rides with the keys. Which of them counts is decided by `holder` in `web/controls.ts`. Both riders share the buttons and the sticks as they are set in the settings; only the assists are their own.

In a dressage test the keys keep their other meaning: W and S for the pace, Space to salute or to prepare the movement, Shift to collect, Q and E for shorter and longer strides. On a controller the right trigger is the pace, the left one collects, LB and RB change the stride.

## Riding aids

| | Guided | Club | Expert |
| --- | --- | --- | --- |
| Steering | Follows the line. Your rein takes over. | Yours | Yours |
| Leg | By itself | Yours | Yours |
| Reins | By themselves. One rein asks for a longer or a shorter stride. | Yours | Yours |
| Distance | He makes the strides fit | He helps a little | Yours |
| *Turns | Outer rein and inner leg by themselves | The same | Yours |
| Weight over the fence | Your rider goes with him | Your rider goes with him | Yours |
| White mark on the ground and prompts | Yes | Yes | No |

## One turn, several ways

On version 26 the same turn can be ridden in several ways. Three seconds at six metres a second:

| Aids | Turns | Price |
| --- | --- | --- |
| Look alone | 29° | none |
| Inner rein alone | 42° | he falls out over the shoulder |
| Look and inner rein | 64° | wide, a little balance |
| Look, inner leg, outer rein | 120° | a little drift out, and he gets quicker |
| Look and a hard inner rein | 98° | 1.5 m/s and nearly half of his balance |
| Look, with the help for turns | 105° | none |

`npx tsx tools/riding/turns.ts` measures them again.

## Before the ride

On version 26 the rider can choose what he rides with. Nothing here is only better.

| | Gives | Costs |
| --- | --- | --- |
| Sharp bit | More hold from the same hand | A horse against the hand when it never gives |
| Short stirrups | A safer seat over the fence | Less seat between the fences, a weaker leg |
| Spurs | More canter from the same leg | He gets hot |
| Long studs | Hold on wet turf in a tight turn | On firm ground they tire him and jar him |

## The jump

The horse jumps by himself where his stride takes him, as a horse does. What he has for it is what you brought: the power your leg put into the canter and the hand kept there, the balance, the distance and the line. Nobody asks for the jump. Your part in the air is to go with him, neither before him nor behind him, and to leave his mouth alone. The word after the jump says what was missing. The number over the next fence shows where to go. On the plan of a Grand Prix, blue stretches ask for a longer stride and orange ones for a shorter one.

A turn takes balance and a turn at speed takes more. Take him together before it, let go, turn wide, and come back to the middle of the fence at least four strides before it.

After a refusal wait for the halt, hold S to step back a few metres, and canter at the same fence again.

## Five tries with the trainer

**Training** has eight exercises to ride: an oxer, a double, the time, water, the turn, a calm horse, the line and the distance. Each is ridden five times in a little over a minute, with only the one aid it is about in your own hands. The trainer says after every try what happened.

## The other disciplines

**Dressage.** Enter at A in trot. The next movement stands at the foot of the picture and the letters are on the ground. Hold Space in passage, piaffe and pirouettes. Halt just before X, stand for three seconds, then salute with Space. Dressage training includes a 20 m circle. Freestyle adds music at 96 beats a minute, and movements that end near a beat earn better phrasing marks.

With his own legs (Novice and less help) a rider is told the next aid while the horse does not do the figure yet: Space for the trot, W for the walk from a halt, S to come back from the trot to the walk, X for each of the four flying changes. Who has halted away from X is sent on. While the horse stands, the help for the hands rests, because a horse does not walk on while a rein is held. `tools/riding/follows.ts` is a beginner who does what the screen says and nothing else.

**Cross-country.** Gallop takes one more step up than canter. The time against the ideal pace stands beside the clock. Choose Direct or Wide before the ride. At a split either flagged way counts once. In practice your best round can ride with you as a ghost.

**Eventing** takes one pair through all three phases.

## Planning

**Course guide** shows the plan, the distances and the questions of the course. **Plan the turns** lets you drag the line, set the pace and see which turns become too tight at that pace. **Walk the course** goes along it at rider height. A line you keep is the one the horse follows with L or in Guided.

## Replays and pictures

The last eight rounds stay in **Replays**. The Director cuts between trackside, close and overhead as a broadcast does. C takes the cameras one by one. Left and right step a hundredth of a second, Space plays, and the speed goes down to a twentieth. In the results any fence can be chosen to see that jump.

**Save clip** records what is on the screen at its full speed, with sound, as a video file. **Photo mode** (P in the pause or in a replay) frees the camera and the lens, sets the focus and hides everything else.

The study replays compare two or three rides at the same instant, among them the balanced, deep and late approach to one vertical.

## Sound, sight and comfort

Captions name the bell, a fallen rail, a refusal and the applause, and mark each stride. High contrast puts solid plates behind all text. The colours for pace are safe for the common kinds of colour blindness and always come with a word or a sign. Reduced motion keeps the camera steady. The size of the graphics while riding and of the text in the menus can be set in **Settings → Display**.

The help for turns brings a quiet hand (`web/ride/steady.ts`). While the player steers roughly along the line it takes away half of what they are beside it, across the country a third. It never turns a horse the player does not turn, it lets go after half a second of steering plainly elsewhere, and with the switch off it is gone. What is written down in a ride is the steering that came out, so replays need nothing new. It is there in the ring and across the country. Across the country it matters most: with this help on, the rider's reins answer every small shake of the steering, the horse changes his lead again and again and falls out of the gallop. In a dressage test it is not.

Two more helps catch what somebody new does without knowing it. Both change the input before it is saved, so a replay needs to know nothing of them, and both begin with riding 30.

- **The reins at the fence.** With the help for the distance on, he gives the reins for the player in the last four strides and over the fence. Whoever is new holds on there, and where the horse comes close that costs a pole nearly every second time. Over 64 rounds at 1.20 m a scripted newcomer goes clear 40 times instead of 27 and takes down 25 poles instead of 52 (`tests/riding/gives.test.ts`). "Build power" then asks for W alone.
- **The first canter.** Where the page keeps the line and the leg is the player's own, which is how the first evening is ridden, one press is enough and the help goes on asking until the horse canters, for three seconds at the most. Pulling the reins ends it. Before that, 16 of 18 calm starts met the first fence at a trot (`tests/riding/starts.test.ts`). In the canter every press is the player's.
