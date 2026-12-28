// The end of a round that is still clear: nobody may be silent for as long as it is most
// exciting, and what they say is short, true and said before the horse takes off.
import {strict as assert} from 'node:assert'
import {en} from '../../web/show/lines/en'
import {grandPrix,type Plan} from './gp'

// Since the sprints of Aachen and Paris are drawn, fewer jump-offs over 1.60 m are clear, so more shows than three. Paris has a sprint of its own now in which none
// of four fields stayed clear, so Aachen and the third ring stand in for it.
const rate=120,still:number[]=[],used=new Set<string>();let rounds=0
for(const p of [{site:1,seed:11},{site:4,seed:13},{site:1,seed:31},{site:2,seed:31},{site:4,seed:14},{site:4,seed:13,tall:150}] as Plan[])for(const r of grandPrix(en,p).rounds){
 const jumps=r.reader.jumps,end=r.reader.moments.find(m=>m.kind==='finish');if(!end)continue
 const list=r.talk.said,home=list.filter(s=>s.group==='home'),all=r.course.g.filter(g=>g.k&&!g.alt).length,where=`${r.sit.rider.name}, ${r.sit.class.stage}`
 for(const s of home){
  const done=jumps.filter(j=>j.land&&j.land<=s.at),left=all-done.length,next=jumps.find(j=>j.lift>s.at)
  assert.ok(!done.some(j=>j.down||j.wet),`${where}: not clear: ${s.text}`);assert.ok(next&&s.until<next.lift-.5*rate,`${where}: into the fence: ${s.text}`)
  if(/^three|three left/i.test(s.text))assert.equal(left,3,where+': '+s.text);if(/\btwo\b/i.test(s.text))assert.equal(left,2,where+': '+s.text);if(/\bone\b|the last\.|over this/i.test(s.text)&&!/this one with|leave one|good one/i.test(s.text))assert.equal(left,1,where+': '+s.text)
  assert.ok(left>0&&left<4);if(/jump-off|back tonight/.test(s.text))assert.equal(r.sit.class.stage,'first');used.add(s.id)
 }
 assert.ok(home.length<=3)
 if(r.sit.class.stage!=='jumpoff'||jumps.some(j=>j.down))continue
 rounds++;let was=jumps.at(-3)!.land,most=0;for(const s of [...list.filter(s=>s.until>was&&s.at<=end.tick+30),{at:end.tick,until:end.tick}]){most=Math.max(most,s.at-was);was=Math.max(was,s.until)}
 still.push(most/rate)
 if(process.env.SAY)console.log(where,(most/rate).toFixed(1),home.map(s=>`${((s.at-end.tick)/rate).toFixed(1)} ${s.text}`).join(' / '))
}
still.sort((a,b)=>a-b);const half=still[still.length>>1],worst=still.at(-1)!
console.log(`home ok, ${rounds} clear jump-offs, longest silence at the end ${half.toFixed(1)} s in the middle and ${worst.toFixed(1)} s at worst, ${used.size} sentences`)
// In the jump-off of Rome one long turn leads to the last fence but one, and in Aachen a gallop over half the meadow.
assert.ok(rounds>=6&&half<8.5&&worst<12.5,'too quiet');assert.ok(used.size>=12)
