// Which riding a round of the career is ridden with. The other riders of a class
// were measured against one version of the simulation (tools/career/balance.ts),
// so the career names that version itself and does not follow the newest one.
// When Riding brings out the next: ride the balance again, set content/strength.ts
// and `rough` in web/rivals.ts, then raise `measured`.
export const measured=26
// The championships of the main menu. Their field is measured against this one, see `others`
// in web/competition.ts, and stays on it until tools/career/medals.ts has been ridden again.
export const rated=25
// What the trainer sets at home (content/exercises.ts). On 26 nobody of the scripted riders
// gets the counted strides right, and whoever only steers does not come round the turn at
// all, so these stay here until Riding has set them anew. The guest and the line of the next
// show are ridden on the riding of the show.
export const schooled=25
// Dressage and the country, and every class that was started before.
export const older=21
export const versionFor=(mode:number)=>mode===1||mode===2?older:measured
// How tired a horse starts, from what the career says (0 to .85) into what the new
// riding calls it. There a tenth of the strength gone is felt over every high
// fence, so a horse that had an ordinary week starts as good as fresh, and one
// that was started twice too often does not.
export const strain=(fatigue:number)=>Math.round(Math.min(.85,1.1*Math.max(0,fatigue)**1.6)*1000)/1000
