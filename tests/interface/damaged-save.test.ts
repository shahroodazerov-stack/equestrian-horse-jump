// A damaged part of a save costs that part. Whoever comes back after an update with one round
// that no longer fits keeps the career, the bests and the other rounds.
import assert from 'node:assert/strict'
import {readSettings} from '../../web/interface/kept-settings'
import {defaults} from '../../web/controls'
import {found} from '../../web/career'
import {create} from '../../web/competition'
import {fresh,fromFile,mended,rescued,type Disk} from '../../web/vault'
const copy=<T,>(x:T):T=>JSON.parse(JSON.stringify(x))
const good=():Disk=>copy({...fresh(),best:{'xc-1-0':5},session:create('jump',1),career:found({name:'Ada',team:'SWE',rider:0,look:0,horse:'Fjord',hard:1,seed:7})})
const gone={id:'x',c:{id:'no-longer-built',g:[]},steps:[],events:[],marks:[]}
const spoiled=(f:(d:any)=>void)=>{const d=good();f(d);return d}
{const q=rescued(good());assert.equal(q.lost,false);assert.equal(q.disk.career!.state!.name,'Ada')}
for(const [name,spoil] of Object.entries<(d:any)=>void>({
 'a round over a course that is gone':d=>d.rides.push(gone),'too many rounds':d=>d.rides=Array(17).fill(gone),'a pacer that is gone':d=>d.pacers=[gone],
 'a best without a number':d=>d.best['jump-1-0']=null,'bests that are none':d=>d.best=7,'a championship of a later version':d=>d.session={id:'later'},
 'no rounds at all':d=>delete d.rides,'a parked career without anything':d=>d.parked=[{season:0}]
})){const q=rescued(spoiled(spoil));assert.equal(q.lost,true,name);assert.equal(q.disk.career?.state?.name,'Ada',name+' costs the career');if(!name.startsWith('bests'))assert.equal(q.disk.best['xc-1-0'],5,name+' costs the bests')}
// A broken career costs the career, and the copy before it still has one.
{const bad=spoiled(d=>d.career.state.horses=[]),q=rescued(bad);assert.equal(q.disk.career,undefined);assert.equal(q.disk.session?.id,'jump')
 assert.equal(mended(bad,good()).disk.career!.state!.name,'Ada');assert.equal(mended(undefined,good()).disk.career!.state!.name,'Ada')}
// A horse for sale that can't be read costs that horse, not the career.
for(const odd of [null,{},{id:'x'}]){const d=spoiled(d=>d.career.state.market[1]=odd),n=d.career!.state!.market.length,q=rescued(d).disk.career!.state!;assert.equal(q.name,'Ada');assert.equal(q.market.length,n-1);assert.ok(q.market.every(Boolean))}
// A place on the first evening, in a class that has its height in its name, is no damage. Whoever
// was placed in Paris and then began a career had lost it on the next day.
{const d=good();d.career!.places={night105h120:4,gp9h110:2,masters5:3,'hallo':1,gp3:0};const q=rescued(copy(d));assert.equal(q.lost,false);assert.equal(q.disk.career!.state!.name,'Ada');assert.deepEqual(q.disk.career!.places,{night105h120:4,gp9h110:2,masters5:3})}
// What the player gave up himself does not come back out of the older copy.
{const now=spoiled(d=>{delete d.session;d.rides.push(gone)});assert.equal(mended(now,good()).disk.session,undefined)}
// A save of a later version is not taken apart, and nothing is not a save.
assert.throws(()=>rescued({...good(),version:3}));assert.throws(()=>rescued(null as never));assert.throws(()=>mended(undefined,undefined))
// The desktop build: its file wins, and a file that is cut off leaves what the browser has.
assert.equal((await fromFile(JSON.stringify(fresh()),good())).career,undefined);assert.equal((await fromFile('{"version":2,',good())).career!.state!.name,'Ada')
// Settings: a cut text, another kind of thing and values out of range.
for(const text of [null,'','{"help":1,','null','[]','7'])assert.deepEqual(readSettings(text),defaults,String(text))
{const s=readSettings('{"quality":99,"fps":-1,"bindings":{"jump":"KeyJ","up":4,"odd":"KeyO"},"text":"x","help":null,"fov":0,"dist":7,"mute":true}')
 assert.deepEqual(s,{...defaults,bindings:{...defaults.bindings,jump:'KeyJ'},fov:39,dist:7,mute:true})}
assert.equal(readSettings('{"cap":true}').fps,3);assert.equal(readSettings('{"haptic":false}').rumble,defaults.rumble)
console.log('A damaged part costs that part of the save, and one odd setting only itself')
