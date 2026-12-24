// Everything the two say in some whole classes, one JSON line for each sentence
// that differs, for the lexicon and for the sums in docs/voices.md.
//   npx --no-install tsx tools/voice/corpus.ts OUT.jsonl 0,1 1,2,3
import {writeFileSync} from 'node:fs'
import {en} from '../../web/show/lines/en'
import {grandPrix} from '../../tests/show/gp'
const [out,sites='0,1',seeds='1']=process.argv.slice(2),seen=new Map<string,{voice:string,group:string,text:string,id:string,n:number}>(),names=new Set<string>()
for(const site of sites.split(',').map(Number))for(const seed of seeds.split(',').map(Number)){
 const c=grandPrix(en,{site,seed})
 for(const s of [...c.opening.said,...c.rounds.flatMap(r=>r.talk.said)]){const k=s.voice+s.text,was=seen.get(k);if(was)was.n++;else seen.set(k,{voice:s.voice,group:s.group,text:s.text,id:s.id,n:1})}
 for(const r of c.rounds){names.add(r.sit.rider.name);names.add(r.sit.horse.name)}
}
writeFileSync(out,[...seen.values()].map(s=>JSON.stringify(s)).join('\n'))
console.error(seen.size,'sentences,',names.size,'names')
