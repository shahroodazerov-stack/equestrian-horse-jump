// One round of a Grand Prix for a sample with voices: the ride for
// tools/sound/round.mjs, and what the two say in it with the seconds of the ride.
//   npx --no-install tsx tools/voice/round.ts SITE SEED            lists the rounds of up to four faults
//   npx --no-install tsx tools/voice/round.ts SITE SEED ROUND OUT  writes OUT.ride.json and OUT.said.json
import {writeFileSync} from 'node:fs'
import {en} from '../../web/show/lines/en'
import {grandPrix} from '../../tests/show/gp'
const [site,seed]=process.argv.slice(2,4).map(Number),[n,out]=process.argv.slice(4),c=grandPrix(en,{site,seed})
if(n===undefined)c.rounds.forEach((r,i)=>{
 const q=r.ride.result;if(q.status!==1||q.score>4)return
 console.log(`\n#### ${i} revision ${r.ride.version}, ${q.score} faults, ${q.time.toFixed(2)} s, ${r.reader.moments.filter(m=>['rail','rub','stop'].includes(m.kind)).map(m=>m.kind+' '+(m.jump?.label??'')).join(', ')}`)
 for(const s of r.talk.said)console.log((s.at/120).toFixed(1).padStart(7),s.voice,s.text+(s.cut?' ...':''),`[${s.id}]`)
})
else{
 const r=c.rounds[+n],{rider,horse}=r.sit
 writeFileSync(out+'.ride.json',JSON.stringify(r.ride))
 writeFileSync(out+'.said.json',JSON.stringify({class:c.name,rider:rider.name,horse:horse.name,result:r.ride.result,said:r.talk.said.map(s=>({...s,at:s.at/120,until:s.until/120})),moments:r.reader.moments.map(m=>({kind:m.kind,at:m.tick/120,gate:m.jump?.label}))},null,1))
 console.log(rider.name,horse.name,r.ride.result,r.talk.said.length,'sentences')
}
