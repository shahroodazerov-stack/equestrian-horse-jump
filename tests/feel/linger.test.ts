// The line that names an aid can be read whenever it is there.
import assert from 'node:assert/strict'
import {Linger} from '../../web/interface/linger'
// What was said for how long, when the ride asks for `at(t)` sixty times a second.
function seen(at:(t:number)=>string,end=12,from=0){const l=new Linger,out:[string,number][]=[];for(let k=0;k<end*60;k++){const w=l.look(at(from+k/60),from+k/60);if(!out.length||out.at(-1)![0]!==w)out.push([w,0]);out.at(-1)![1]+=1/60}return out}
const said=(q:[string,number][])=>q.filter(k=>k[0])
assert.deepEqual(said(seen(t=>t>3&&t<3.1?'Canter':'')),[],'A blink is no line')
const short=said(seen(t=>t>3&&t<3.4?'Canter':''));assert.equal(short.length,1);assert.ok(short[0]![1]>.85&&short[0]![1]<1)
const long=said(seen(t=>t>3&&t<6?'Canter':''));assert.ok(Math.abs(long[0]![1]-2.8)<.05,'It goes as soon as it is answered')
assert.equal(seen(()=>'Canter')[0]![0],'Canter','Before the first step at once')
assert.ok(seen(t=>['Canter','Later','Sooner'][Math.floor(t/.3)%3]!).every(([,s])=>s>.85),'No flicker between two')
{const l=new Linger;l.look('Canter',.1);l.look('Canter',50);assert.equal(l.look('',0),'','A new ride begins empty')}
console.log('A line stays until it is read')
