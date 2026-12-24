// The line under the round, read out: for each kind of care, how often there is
// one and what it says. A plain horse in the hands of the groom should have none.
//   RIDE22=public/ride25.wasm npx tsx tools/yard/told.ts [n=24] [only=plain,oats] [nights=1]
import {cares,felt,nights,plain,at,shownIn} from './felt'
import {reasonOf} from '../../web/yard/effect'
const o=Object.fromEntries(process.argv.slice(2).map(a=>a.split('=') as [string,string])),n=Number(o.n??24),only=o.only?.split(',')
for(const [k,f] of Object.entries(o.nights?nights:cares)){
 if(only&&!only.includes(k))continue
 const lines:string[]=[];for(let i=0;i<n;i++){const l=f(plain(i%12)),a=felt(l,i,40+i),t=reasonOf(l,at,{c:a.c,events:a.events,mount:a.m},shownIn(a));if(t)lines.push(t)}
 console.log(k.padEnd(20),(Math.round(100*lines.length/n)+' %').padStart(6),[...new Set(lines)].slice(0,3).join(' | '))
}
