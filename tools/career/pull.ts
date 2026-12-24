// What makes somebody start the next weekend, counted over simulated careers: the
// rival, the cut before Sunday, the training at home and what nobody saw coming.
//
//   npx tsx tools/career/pull.ts [seasons] [seeds]
import {pathToFileURL} from 'node:url'
import * as K from '../../web/career'
import {rival} from '../../web/career/rival'
import {play,type Level} from './play'

export type Pull={level:Level,seed:number,shows:number,there:number,met:number,won:number,rivals:string[],before:number,classes:number,cuts:number,missed:number,risk:number,back:number}
export function pull(level:Level,seed:number,seasons:number):Pull{
 const o:Pull={level,seed,shows:0,there:0,met:0,won:0,rivals:[],before:0,classes:0,cuts:0,missed:0,risk:0,back:0};let last=''
 play({level,seed,seasons,on:{
  arrive(at){o.shows++;const f=at.career.state!.foe;if(f&&at.career.state!.visit!.line.foe===f.id)o.there++},
  gate(at,t){const v=at.career.state!.visit!.live!,f=at.career.state!.foe?.id;if(!t.stage&&f&&v.rows.some(q=>q.id===f)){o.classes++;if(v.rows.findIndex(q=>q.id===f)<v.at)o.before++}},
  result(_,at){const f=at.career.state!.foe,b=f?.last,key=JSON.stringify(b);if(b&&key!==last&&f!.lot.length){o.met++;o.won+=Number(b.won)}last=key},
  leave(at){const s=K.sunday(at.career),v=at.career.state!.visit!,l=K.visiting(at.career)!,back=K.classes(l).findIndex(k=>k.back);if(s&&v.done.some(d=>d)){o.cuts++;o.missed+=Number(!s.in);o.risk+=Number(s.in&&s.you>s.seats-5);o.back+=Number(!!v.done[back])}},
  week(_,at){const r=rival(at.career),n=r?.name??'nobody';if(o.rivals.at(-1)!==n)o.rivals.push(n)}}})
 return o
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [seasons='3',seeds='4,7,9']=process.argv.slice(2)
 for(const level of ['weak','fair','strong'] as const){
  const all=seeds.split(',').map(s=>pull(level,+s,+seasons)),sum=(k:'shows'|'there'|'met'|'won'|'before'|'classes'|'cuts'|'missed'|'risk'|'back')=>all.reduce((n,q)=>n+q[k],0),of=(a:number,b:number)=>Math.round(100*a/Math.max(1,b))+'%'
  console.log(`${level}: ${sum('shows')} shows, rival there ${of(sum('there'),sum('shows'))}, met ${sum('met')} times, beaten ${of(sum('won'),sum('met'))} (${all.map(q=>of(q.won,q.met)).join(' ')}), starts first ${of(sum('before'),sum('classes'))}, rivals a season ${(all.reduce((n,q)=>n+q.rivals.length,0)/all.length/+seasons).toFixed(1)}`)
  console.log(`  ${sum('cuts')} shows with a line before Sunday, missed ${of(sum('missed'),sum('cuts'))}, in by less than five places ${of(sum('risk'),sum('cuts'))}, of those who missed it ${of(sum('back'),sum('missed'))} rode the consolation class`)
  console.log('  '+all[0].rivals.join(', '))
 }
}
void K
