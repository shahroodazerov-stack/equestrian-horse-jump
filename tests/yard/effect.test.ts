// What was done in the week is felt in the round, on the riding that the career
// rides. It is felt without deciding a class, a horse in the hands of the groom
// is the plain horse, and the line under the round never says what the round has
// not shown. The table behind it: npx tsx tools/yard/felt.ts
//   npx tsx tests/yard/effect.test.ts [--print]
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {measured} from '../../web/career/riding'
process.env.RIDE22=fileURLToPath(new URL(`../../public/ride${measured}.wasm`,import.meta.url))
const {at,cares,felt,nights,noticed,plain,shownIn}=await import('../../tools/yard/felt')
import {mountOf,recordOf} from '../../content/horse'
import {because,energyOf,explain,looser,reasonOf} from '../../web/yard/effect'
import {able} from '../../web/yard/record'
import {tuned} from '../../web/yard/training'
import {settled} from '../../web/yard/record'

const print=process.argv.includes('--print'),n=10,mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length
const ridden=(f:(l:ReturnType<typeof plain>)=>ReturnType<typeof plain>)=>Array.from({length:n},(_,i)=>{const l=f(plain(i)),a=felt(l,i,40+i);return {l,a,line:reasonOf(l,at,{c:a.c,events:a.events,mount:a.m},shownIn(a))}})

// --- The groom changes nothing ---------------------------------------------------------------
for(let i=0;i<12;i++){
 const l=plain(i),own=recordOf({id:1,name:'x',look:l.frame,sex:0,age:9},7),a=mountOf(tuned(able(own,l,at),l,at)),b=mountOf(settled(own,l,at)),e=energyOf(l,at)
 assert.ok(e>=42&&e<=58,'Energy of an ordinary week: '+e);assert.equal(looser(l,at),0)
 for(const k of Object.keys(a) as (keyof typeof a)[])assert.ok(Math.abs(a[k]-b[k])<=4,k+' of a horse that nobody touched: '+a[k]+' and '+b[k])
}
// --- The scoops ------------------------------------------------------------------------------
{const l=plain(0),e=[0,1,2,3,4,5].map(o=>energyOf(l,at,o));for(let k=1;k<6;k++)assert.ok(e[k]>=e[k-1]+10||e[k]===95,'Every scoop is felt: '+e);if(print)console.log('Energy with 0 to 5 scoops',e.join(' '))}
// --- In the round ----------------------------------------------------------------------------
const base=ridden(l=>l),sets={oats:ridden(cares['five oats']),none:ridden(cares['no oats']),field:ridden(cares.field),trust:ridden(cares['trust 85']),leg:ridden(nights['leg, peace']),ice:ridden(nights['leg, ice'])}
const share=(s:typeof base)=>s.filter((q,i)=>noticed(q.a,base[i].a)).length/n,rails=(s:typeof base)=>mean(s.map(q=>q.a.q.rails)),heat=(s:typeof base)=>mean(s.map(q=>q.a.most)),tank=(s:typeof base)=>mean(s.map(q=>q.a.q.fences.filter(f=>f.jump).at(-1)!.tank))
if(print)for(const [k,s] of [['plain',base],...Object.entries(sets)] as [string,typeof base][])console.log(k.padEnd(6),'noticed',share(s),'rails',rails(s).toFixed(2),'heat',heat(s).toFixed(2),'left',tank(s).toFixed(2),[...new Set(s.map(q=>q.line).filter(Boolean))].join(' | '))
assert.ok(share(sets.oats)>=.5&&heat(sets.oats)>heat(base)+.2,'Five scoops are felt in the hand')
assert.ok(share(sets.none)>=.4&&tank(sets.none)<tank(base)-.04,'No oats are felt at the end')
assert.ok(heat(sets.field)<heat(base)-.03,'An hour out makes softer')
assert.ok(mean(sets.trust.map(q=>q.a.m.care))>mean(base.map(q=>q.a.m.care))+10,'Trust helps')
// Ten rounds are too few to count rails by, so all kinds together have to stay
// below one more. The table of felt.ts counts 96 of each.
assert.ok(mean(Object.values(sets).map(rails))<rails(base)+.8,'Nothing here decides a class by itself')
// --- The line under it ----------------------------------------------------------------------
assert.ok(base.every(q=>!q.line),'Nothing was done, nothing is said')
assert.ok(sets.oats.filter(q=>q.line).length>=6)
// A hungry horse tires on the long way. Over the courses of 480 m or so that some venues have drawn for themselves
// he comes home before three fences have shown it, and then nothing is said.
const long=sets.none.filter(q=>q.a.c.len>540);assert.ok(long.length>=5&&long.filter(q=>q.line).length>=long.length/2)
assert.ok(sets.none.every(q=>!q.line||q.a.q.fences.filter(f=>f.jump&&f.tank<.5).length>2))
for(const q of [...sets.oats,...sets.none,...sets.leg,...sets.trust]){
 if(!q.line)continue
 assert.doesNotMatch(q.line,/undefined|NaN|\{/);assert.ok(q.line.length<70,q.line)
 const from=/^(Strong|Tired) from fence (\d+)/.exec(q.line);if(from){const f=q.a.q.fences.find(f=>f.jump&&(from[1]==='Strong'?f.heat>.45:f.tank<.5))!;assert.equal(f.g.num,Number(from[2]),'It names the fence at which the sign came on')}
}
for(const q of sets.ice)assert.doesNotMatch(q.line,/Stiff/)
// Every class of the career has the mode 3. The line is made for it, not for dressage or the country.
for(const [mode,there] of [[3,true],[1,false],[2,false]] as const){const q=sets.oats.find(q=>q.line)!;assert.equal(reasonOf(q.l,at,{c:{...q.a.c,mode},events:q.a.events,mount:q.a.m},shownIn(q.a)),there?q.line:'','Mode '+mode)}
// The same life with a round that shows nothing: no line, whatever was in the bucket.
{const q=sets.oats[0],calm=q.a.q.fences.filter(f=>f.jump).map(f=>[f.i,.2,.8] as [number,number,number]);assert.equal(reasonOf(q.l,at,{c:q.a.c,events:[],mount:q.a.m},calm),'')
 explain({id:'a',c:q.a.c,events:q.a.events,mount:q.a.m},q.l,at,shownIn(q.a));assert.equal(because({id:'a'}),q.line);assert.equal(because({id:'b'}),'');assert.equal(because(undefined),'')}
console.log('Felt in the round: oats '+share(sets.oats)*100+' %, none '+share(sets.none)*100+' %, line under it',sets.oats.concat(sets.none).filter(q=>q.line).length,'of',2*n)
