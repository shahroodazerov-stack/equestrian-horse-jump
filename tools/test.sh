# The list of tests that tools/tests.mjs runs, one command a line, in any order.
# New tests go to tests/<department>/<name>.test.ts instead and need no line here.
# The long ones come first.
npx --no-install tsx tests/venues.ts 1/8
npx --no-install tsx tests/venues.ts 2/8
npx --no-install tsx tests/venues.ts 3/8
npx --no-install tsx tests/venues.ts 4/8
npx --no-install tsx tests/venues.ts 5/8
npx --no-install tsx tests/venues.ts 6/8
npx --no-install tsx tests/venues.ts 7/8
npx --no-install tsx tests/venues.ts 8/8
npx --no-install tsx tests/challenge.ts 1/4
npx --no-install tsx tests/challenge.ts 2/4
npx --no-install tsx tests/challenge.ts 3/4
npx --no-install tsx tests/challenge.ts 4/4
bash tools/native.sh
npx --no-install tsc
npx --no-install tsx tests/accept.ts
npx --no-install tsx tests/contact.ts
npx --no-install tsx tests/rein.ts
npx --no-install tsx tests/bight.ts
npx --no-install tsx tests/keeper.ts
npx --no-install tsx tests/salute.ts
npx --no-install tsx tests/line.ts
npx --no-install tsx tests/studies/stadium.ts
npx --no-install tsx tests/studies/stadium.ts --extra
npx --no-install tsx tests/studies/gallop.ts
npx --no-install tsx tests/studies/extension.ts
npx --no-install tsx tests/variants.ts
npx --no-install tsx tests/field.ts
npx --no-install tsx tests/landscapes.ts
npx --no-install tsx tests/going.ts
npx --no-install tsx tests/near-trees.ts
npx --no-install tsx tests/field-strides.ts
npx --no-install tsx tests/field-flight.ts
npx --no-install tsx tests/expert.ts
npx --no-install tsx tests/expert.ts --fold
npx --no-install tsx tests/expert.ts --gather
npx --no-install tsx tests/gather-late.ts
npx --no-install tsx tests/gather-trace.ts
npx --no-install tsx tests/expert.ts --stride
npx --no-install tsx tests/push-timing.ts
npx --no-install tsx tests/push-timing.ts --extra
npx --no-install tsx tests/push-off.ts
npx --no-install tsx tests/orion.ts
npx --no-install tsx tests/fold-events.ts
npx --no-install tsx tests/banks.ts
npx --no-install tsx tests/groves.ts
npx --no-install tsx tests/answer.ts
npx --no-install tsx tests/thrown.ts
npx --no-install tsx tests/tree-line.ts
npx --no-install tsx tests/ford.ts
npx --no-install tsx tests/verge.ts
npx --no-install tsx tests/pasture.ts
npx --no-install tsx tests/field-print.ts
npx --no-install tsx tests/return.ts
npx --no-install tsx tests/checks.ts
npx --no-install tsx tests/stride.ts
npx --no-install tsx tests/desktop.ts
npx --no-install tsx tests/present.ts
npx --no-install tsx tests/budget.ts
npx --no-install tsx tests/batches.ts
npx --no-install tsx tests/surface-view.ts
npx --no-install tsx tests/ridge-view.ts
npx --no-install tsx tests/blocks.ts
npx --no-install tsx tests/perimeter.ts
npx --no-install tsx tests/collecting-ring.ts
npx --no-install tsx tests/cabinet.ts
npx --no-install tsx tests/reservations.ts
npx --no-install tsx tests/bookings.ts
npx --no-install tsx tests/home-colours.ts
npx --no-install tsx tests/press.ts
npx --no-install tsx tests/media-box.ts
npx --no-install tsx tests/sun.ts
npx --no-install tsx tests/fence-light.ts
npx --no-install tsx tests/fence-contact.ts
npx --no-install tsx tests/floodlights.ts
npx --no-install tsx tests/crosslight.ts
npx --no-install tsx tests/wings.ts
npx --no-install tsx tests/ground-line.ts
npx --no-install tsx tests/hunt-gate.ts
npx --no-install tsx tests/laurel.ts
npx --no-install tsx tests/aegean.ts
npx --no-install tsx tests/daylight.ts
npx --no-install tsx tests/gallery-shade.ts
npx --no-install tsx tests/airlight.ts
npx --no-install tsx tests/palexpo.ts
npx --no-install tsx tests/standards.ts
npx --no-install tsx tests/loges.ts
npx --no-install tsx tests/salons.ts
npx --no-install tsx tests/bridge-light.ts
npx --no-install tsx tests/hall-floor.ts
npx --no-install tsx tests/passage.ts
npx --no-install tsx tests/marquee.ts
npx --no-install tsx tests/palais.ts
npx --no-install tsx tests/glass-roof.ts
npx --no-install tsx tests/judges.ts
npx --no-install tsx tests/court-bed.ts
npx --no-install tsx tests/gallery-bounce.ts
npx --no-install tsx tests/riding-light.ts
npx --no-install tsx tests/open-water.ts
npx --no-install tsx tests/water-projection.ts
npx --no-install tsx tests/ford-plane.ts
npx --no-install tsx tests/pursuit.ts
npx --no-install tsx tests/portrait-lens.ts
npx --no-install tsx tests/relay-distance.ts
npx --no-install tsx tests/trackside.ts
npx --no-install tsx tests/back.ts
npx --no-install tsx tests/receive.ts
npx --no-install tsx tests/sight.ts
npx --no-install tsx tests/saddle-view.ts
npx --no-install tsx tests/attention.ts
npx --no-install tsx tests/inclination.ts
npx --no-install tsx tests/clavicle.ts
npx --no-install tsx tests/settle.ts
npx --no-install tsx tests/plant.ts
npx --no-install tsx tests/hind-support.ts
npx --no-install tsx tests/landing-load.ts
npx --no-install tsx tests/field-load.ts
npx --no-install tsx tests/sand.ts
npx --no-install tsx tests/entries.ts
npx --no-install tsx tests/martingale.ts
npx --no-install tsx tests/wardrobe.ts
npx --no-install tsx tests/turf.ts
npx --no-install tsx tests/clippings.ts
npx --no-install tsx tests/sole.ts
npx --no-install tsx tests/mowing.ts
npx --no-install tsx tests/sward.ts
npx --no-install tsx tests/summer.ts
npx --no-install tsx tests/track-wear.ts
npx --no-install tsx tests/divots.ts
npx --no-install tsx tests/impacts.ts
npx --no-install tsx tests/field-audio.ts
npx --no-install tsx tests/sound-load.ts
npx --no-install tsx tests/verge-audio.ts
npx --no-install tsx tests/bell.ts
npx --no-install tsx tests/championships.ts
npx --no-install tsx tests/career.ts
npx --no-install tsx tests/roundtrip.ts
npx --no-install tsx tests/follow-through.ts
npx --no-install tsx tests/backrail.ts

node tools/audit.mjs

npx --no-install tsx tests/tail-rebound.ts
npx --no-install tsx tests/pose.ts
npx --no-install tsx tests/combination-pose.ts
npx --no-install tsx tests/tail-challenge.ts
npx --no-install tsx tests/tail-flight.ts
npx --no-install tsx tests/fore-change.ts
npx --no-install tsx tests/athens-soil.ts
npx --no-install tsx tests/hock-profile.ts
npx --no-install tsx tests/hock-room.ts
npx --no-install tsx tests/pelvis.ts
npx --no-install tsx tests/hock.ts
npx --no-install tsx tests/cover.ts
npx --no-install tsx tests/reflector.ts
npx --no-install tsx tests/fleet.ts
npx --no-install tsx tests/carriage.ts
npx --no-install tsx tests/tour.ts
npx --no-install tsx tests/masters.ts
npx --no-install tsx tests/masters-aids.ts
npx --no-install tsx tests/weather.ts
npx --no-install tsx tests/attica-ridge.ts
npx --no-install tsx tests/bank.ts
npx --no-install tsx tests/hall-light.ts
npx --no-install tsx tests/athens-light.ts
npx --no-install tsx tests/ground-light.ts
npx --no-install tsx tests/sky-probe.ts
npx --no-install tsx tests/harrow.ts
npx --no-install tsx tests/spray.ts
npx --no-install tsx tests/old-rides.ts
npx --no-install tsx tests/horse-record.ts
