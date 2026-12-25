// One turn can be ridden in several ways, and each has its price. On a horse that the aids push
// on nothing does the work alone: the look brings him round a little, one rein more and out over
// the shoulder, and only the inner leg into the outer rein turns him inside a course.
import assert from 'node:assert/strict'
import {turn,ways} from '../../tools/riding/turns'
const t=Object.fromEntries(Object.entries(ways).map(([k,w])=>[k,turn(w)]))
const look=t['looking alone'],one=t['inner rein alone'],two=t['both, no outer rein'],proper=t['inner leg into the outer rein'],pulled=t['pulled round'],wrong=t['the best way, on the wrong lead'],help=t['the help for turns']
assert.ok(Math.abs(t.nothing.degrees)<12,'nobody turns him: '+t.nothing.degrees)
assert.ok(look.degrees>15&&look.degrees<45,'the look alone is a third of a turn: '+look.degrees)
assert.ok(one.degrees<60&&two.degrees<85,`reins without a leg: ${one.degrees}, ${two.degrees}`)
assert.ok(proper.degrees>100&&proper.radius<9.5,`leg into the rein: ${proper.degrees}, ${proper.radius}`)
assert.ok(pulled.degrees>70&&pulled.degrees<proper.degrees,'pulling brings him round as well')
assert.ok(pulled.lost>proper.lost+1.2&&pulled.balance<proper.balance-.12,`but it costs pace and balance: ${pulled.lost}, ${pulled.balance}`)
// From riding 30 on the look does a little more of the turn on either lead, so less of it is lost.
assert.ok(wrong.degrees<proper.degrees-4&&wrong.radius>proper.radius,'on the wrong lead he turns less')
// How tight a turn is the radius says. The help keeps more pace, so it comes round as far on a wider arc.
assert.ok(help.degrees>75&&help.radius>proper.radius+.4&&help.balance>.9,'the help turns him safely, and not as tightly as a rider')
for(const [k,q] of Object.entries(t))if(q.degrees>25)assert.ok(q.swing<.35,k+' goes round evenly: '+q.swing)
console.log(Object.entries(t).map(([k,q])=>`${k} ${q.degrees.toFixed(0)}°`).join(', '))
