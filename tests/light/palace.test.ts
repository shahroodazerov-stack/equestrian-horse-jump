// The three days in Paris: every sky of a hall is there from the start, the lamps of
// Saturday hang under the glass, and one day leaves nothing behind for the next.
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {height} from '../../web/arena/palais-form'
import {exposed} from '../../web/daylit'
import {underGlass} from '../../web/light/conditions'
import {moodOf} from '../../web/light/moods'
import {hallAtNight,palaceLampsAt} from '../../web/light/palace'
import {spotFor} from '../../web/light/places'
import {atStart,diffuseProbe,plateFor} from '../../web/photo-sky'

// Nobody travels to a hall, so nobody fetches a sky for it. With one that is missing
// the place falls back to the light it had before there were photographs.
const paris=stops.findIndex(s=>s.scene==='glass'),day=(n:number)=>visit(coursesAt(paris)[0],paris,0,stops[paris].sand,false,false,underGlass(n))
for(const n of [1,2,3,4])assert.ok(atStart(plateFor(day(n))),'the sky of day '+n)
assert.equal(moodOf(day(2)),'vault');assert.equal(moodOf(day(3)),'lamps');assert.equal(moodOf(day(4)),'midday')
assert.ok(spotFor(day(3))!==spotFor(day(4)))

for(const [x,y] of palaceLampsAt.spots)assert.ok(y>25&&y<height(x)-1,'a lamp hangs free under the vault')
const sh=diffuseProbe(hallAtNight(),1).sh,on=(x:number,y:number,z:number)=>{const c=new T.Vector3();sh.getIrradianceAt(new T.Vector3(x,y,z),c);return c}
const up=on(0,1,0),down=on(0,-1,0),side=on(1,0,0)
console.log('Hall at night, light on what looks up, down and to the side:',[up,down,side].map(v=>v.y.toFixed(2)).join(' '))
// The lamps themselves are the directional lights. What is left comes off the sand.
assert.ok(up.y>.15&&up.y<.6&&up.y<side.y&&side.y<down.y&&down.y<1.6)
assert.ok(Math.abs(up.x/up.z-1)<.12,'white lamps')

// The glass of the roof is made once and serves all three days.
const pane=new T.MeshBasicMaterial({color:0x808080}),scene=(white:number)=>{const s=new T.Scene();s.userData.white=white;return s},once=new T.MeshBasicMaterial({color:0x808080})
pane.userData.kept=true
exposed([pane,once],scene(1.4));const first=pane.color.clone();assert.ok(first.equals(once.color))
exposed([pane],scene(1.1));exposed([pane],scene(1.4));assert.ok(first.equals(pane.color),'it is as bright on the third day as on the first')
console.log('Paris: ok')
