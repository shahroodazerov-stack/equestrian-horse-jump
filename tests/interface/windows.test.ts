// Two windows with one save: the one that has not saved last writes nothing more.
// Run: npx tsx tests/interface/windows.test.ts
import {strict as ok} from 'node:assert'
import {windows,type Wire} from '../../web/app/windows'
// Like BroadcastChannel: everybody hears it but the one who speaks.
const all:Wire[]=[],wire=()=>{const w:Wire={onmessage:null,postMessage(data){for(const q of all)if(q!==w)q.onmessage?.({data} as MessageEvent)}};all.push(w);return w}
const one=windows(wire()),two=windows(wire())
ok.equal(one.behind(),false);ok.equal(two.behind(),false)
two.saved();ok.equal(one.behind(),true,'The first window is behind');ok.equal(two.behind(),false,'Who saves is not')
const again=windows(wire());ok.equal(again.behind(),false,'A window opened anew has the newest save')
again.saved();ok.equal(two.behind(),true)
const alone=windows();alone.saved();ok.equal(alone.behind(),false)
console.log('An older window does not write over a newer one')
