// Which riding a round of the career is ridden with. The other riders of a class
// were measured against one version of the simulation (tools/career/balance.ts),
// so the career names that version itself and does not follow the newest one.
// When Riding brings out the next: ride the balance again, set content/strength.ts
// and `rough` in web/rivals.ts, then raise `measured`.
export const measured=22
// Dressage and the country, and every class that was started before.
export const older=21
export const versionFor=(mode:number)=>mode===1||mode===2?older:measured
