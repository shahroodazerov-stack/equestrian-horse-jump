# Ride events, for everyone who shows or sounds a ride

The names and numbers are in [`content/ride-events.ts`](../content/ride-events.ts), the traits of a horse in [`content/horse.ts`](../content/horse.ts). Use the names, not the numbers. Both only grow: nothing in them is renamed or taken away. They hold from ride version 22 on. Older rides send types 1 to 19 as before and have no state above 127.

## Rules that always hold

- An event stands at the tick where the thing **begins**. There are 120 ticks a second. A film or a sound that starts there is in time.
- `side` is −1 for left and 1 for right, seen from the saddle. `limb` is 0 left hind, 1 left fore, 2 right hind, 3 right fore. `index` is the place in `course.g`, or −1.
- Strengths run from 0 to 1. Below 0.3 only somebody who knows horses sees it. Above 0.7 the crowd gasps.
- Replays send the same events at the same ticks. Seeking back sends them again, so don't count them in the picture.
- A mistake has steps, and most can still be saved. A stumble doesn't mean a fall is coming. Show the step that happened, not the one you fear.

## New events

| Event | When | Payload | How long it lasts | Think of |
| --- | --- | --- | --- | --- |
| `Look` | Six strides before a fence or later | `index`, `value` | Until the fence or until trust returns, read `St.LookHow` | Ears forward, head up, a snort, shorter steps |
| `Spook` | He jumps aside | `side`, `value` | 0.4 to 0.8 s | Shoulder drops away, the rider's body stays behind |
| `Chip` | Take-off, with a short stride put in | `index`, `value` = m too close | The jump that follows | Steep, round, forelegs late, rider's upper body thrown forward |
| `LongSpot` | Take-off, a stride left out | `index`, `value` = m too far | The jump that follows | Flat, stretched neck, rider behind the movement. The stand breathes in. |
| `RunOut` | He begins to duck out | `index`, `side` | 0.6 to 1.2 s. `Refusal` follows if he gets past | Neck bent to one side, shoulder out of the other |
| `Refusal` | He sits down in front of the fence, or is past it | `value` = faults, `side` = 0 for a stop, `cause` | 1.1 s | As before |
| `Stumble` | A foot fails on landing, on bad ground or after a pole | `limb`, `value`, `cause` | 0.3 to 0.9 s | Knee and nose go down, then the hind legs catch up |
| `Slip` | A foot slides in a turn | `limb`, `value`, `side` | 0.2 to 0.5 s | That leg shoots out, the quarters sink |
| `Buck` | One to three strides after a fence | `value` | 0.5 s | Back up, head down |
| `StirrupLost`, `StirrupFound` | Mostly on landing | `side`, `cause` | Between the two, read `St.Irons` | The iron swings, the foot looks for it, the other leg grips |
| `Unseated` | The rider is thrown about and stays on | `value`, `side`, `cause` | 0.5 to 1.5 s, read `St.Seat` and `St.Lean` | Hands to the neck, one shoulder drops |
| `RiderFall` | The rider leaves the saddle | `side`, `cause` | 3 s, read `St.Down`. Then `Eliminated` with status 8 | The horse canters on with loose reins and slows down |
| `Jumped` | One stride after landing | `index`, `value` = how good, `jump` | – | The one short word on the screen, the note of the commentator |
| `Empty` | The horse has little left | `value` = what is left | To the finish | Loud breath, flat canter, dropped back |

`TakeOff` also carries `jump`, with everything that is known when the hind feet leave the ground: `call`, `off`, `forward`, `up`, `takeOff`, `impulsion`, `balance`, `aid`. In `Jumped` all fields are filled.

## The arc

The jump now follows from the speed at take-off. Its length is `state[43]` in seconds, from the moment the horse gathers for the push until the first forefoot lands. `state[19]` runs from 0 to 1 over that time, as before.

| Part | About | What happens |
| --- | --- | --- |
| Push | First 0.20 s | Forefeet are off the ground, both hind feet stand. The body rises faster and faster. |
| Flight | 0.45 to 0.70 s | Nothing touches the ground. Only gravity works. |
| Landing | From 1.0 | First the trailing forefoot, then the leading one, then the hind feet. |

The whole takes 0.65 s over 1.00 m and up to 0.90 s over 1.70 m. It used to be 0.83 s to 1.00 s. Highest point: over the middle when the distance is right, before it when long, behind it when deep.

## Who needs what

- **Horse:** all of them. `Look`, `Spook`, `Stumble`, `Slip`, `Buck`, `Chip`, `LongSpot` and `RunOut` are movements of the horse. The body's path and the four feet come from the simulation. The rest of the pose is yours.
- **Riders:** `Unseated`, `StirrupLost`, `StirrupFound`, `RiderFall`, `Buck`, `Spook`. Between events `St.Seat`, `St.Lean`, `St.Irons` and `St.Hand` say how he sits and how much he holds.
- **Crowd:** `Rattle`, `LongSpot`, `RunOut`, `Unseated` draw a gasp. `Rail`, `Refusal` and `RiderFall` a groan.
- **Sound and show:** `jump.fore` and `jump.hind` tell a clean jump from a lucky one. `cause` and `call` choose the line. `St.Tank` and `St.Heat` give breath and snorting.
- **Career:** traits in, `Jumped`, `Rail`, `Refusal`, `RiderFall` and the last value of `St.Trust` and `St.Tank` out. Trust of the next day starts from there.
- **Character:** from revision 30 on a horse far from the middle shows it: `Nature` in `sim/ride30.cpp` is worked out from temper, care, courage and stride and is nought for the common horse. A new ride writes `nature: 1` into itself. A ride without it keeps the horse it was ridden on, so none of these numbers may change what happens when it is missing. `tests/riding/natures.test.ts` holds the six apart.
- **Interface:** after each fence `jump.call` and `jump.cause`. During the approach `St.Left` and `St.Miss` for Club, `St.Impulsion` and `St.Heat` for everyone who wants them.
