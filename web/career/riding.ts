// Which riding a round of the career is ridden with. The other riders of a class
// were measured against one version of the simulation (tools/career/balance.ts),
// so the career names that version itself and does not follow the newest one.
// When Riding brings out the next: ride the balance again, set content/strength.ts
// and `rough` in web/rivals.ts, then raise `measured`.
//
// The worker of web/career/watch reads this file, so it imports nothing that brings words:
// they are loaded with a top-level await, and a worker can't be packed with one.
export const measured=26
// The championships of the main menu. Their field is measured against this one, see `others`
// in web/competition.ts, and stays on it until tools/career/medals.ts has been ridden again.
export const rated=25
// The dressage of the championships, on the schooled horse of version 31.
export const tested=31
// Dressage of the career, and every class that was started before.
export const older=21
// The country. On 21 full gallop all the way and a take-off anywhere won the class. The others
// were set against 27 with tools/career/country.ts and hold on 32: flat out wins 5 classes in 100,
// a good rider 21, a nearly perfect one 33. A weekend that was begun on 27 ends on it.
export const galloped=32
// From this one on a class across the country goes to who is nearest to the time allowed. It stays
// when `galloped` goes up: a weekend that was begun on 27 or 30 is judged as it was begun.
export const timed=27
export const versionFor=(mode:number)=>mode===1?older:mode===2?galloped:measured
// The number that a class is started with: the newest that any of its rounds needs. Each round
// takes its own, and never more than this, so dressage before the country stays where it is
// and a weekend that was begun on 21 ends on it.
export const versionOf=(modes:readonly number[])=>Math.max(...modes.map(versionFor))
// How tired a horse starts, from what the career says (0 to .85) into what the new
// riding calls it. There a tenth of the strength gone is felt over every high
// fence, so a horse that had an ordinary week starts as good as fresh, and one
// that was started twice too often does not.
export const strain=(fatigue:number)=>Math.round(Math.min(.85,1.1*Math.max(0,fatigue)**1.6)*1000)/1000
