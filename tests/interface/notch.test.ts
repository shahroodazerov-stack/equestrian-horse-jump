// The sign of reins and seat: when it comes, how long it stands, and that a press against
// the last notch is answered as well.
import assert from 'node:assert/strict'
import {Notches,range,stays,ways} from '../../web/interface/notch'
const down=new Map<string,number>(),press=(k:string)=>down.get(k)
const n=new Notches();let now=1000
assert.equal(n.look({rein:-1,seat:2},press,now),undefined,'The notch at the start is no news')
down.set('reinIn',1100);assert.equal(n.look({rein:-1,seat:2},press,1100),undefined,'A press alone is no news, the notch is')
let s=n.look({rein:0,seat:2},press,now=1110)!;assert.deepEqual([s.kind,s.at,s.end],['rein',0,0])
assert.ok(n.look({rein:0,seat:2},press,now+stays-1),'It stands');assert.equal(n.look({rein:0,seat:2},press,now+stays),undefined,'and goes')
// The seat takes the place of the reins at once.
n.look({rein:1,seat:2},press,5000);s=n.look({rein:1,seat:3},press,5100)!;assert.equal(s.kind,'seat')
down.set('seatUp',5200);s=n.look({rein:1,seat:3},press,5200)!;assert.deepEqual([s.kind,s.at,s.end,s.until],['seat',3,1,5200+stays],'A press at the last notch knocks against the end')
const again=n.look({rein:1,seat:3},press,5300)!;assert.equal(again.until,s.until,'and only once for each press')
down.set('seatIn',5400);assert.equal(n.look({rein:1,seat:3},press,5400)!.until,s.until,'The other way is no end')
for(const k of ['rein','seat'] as const){assert.equal(ways[k].length,2);assert.ok(range[k][0]<range[k][1])}
console.log('The sign of reins and seat comes with a notch, stands a second and a half and goes')
