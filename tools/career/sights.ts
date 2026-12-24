// The goals of a simulated season as a page would show them.
//
//   npx tsx tools/career/sights.ts [level] [seed] [from] [to]     seasons
import {play} from './play'
import {horizons} from '../../web/career/horizons'
import * as K from '../../web/career'
const [level='fair',seed='4',from='1',to='1']=process.argv.slice(2)
const show=(t:string,c:any,m:any,w:any)=>{const h=horizons(c,m,w);console.log(' '+t+' '+w+': '+Object.entries(h).map(([k,g])=>k+' «'+g!.text+'» '+[g!.have,g!.need,g!.unit].join('/')+(g!.line?' '+JSON.stringify(g!.line):'')).join('\n     '))}
let n=0
play({level:level as any,seed:+seed,seasons:+to,on:{
 arrive(at,s){if(at.career.season>=+from)console.log('\n== S'+at.career.season+' W'+s.week+' '+s.place+' '+s.level+'* '+K.classes(s).map(k=>k.name+(k.seats??'')).join(', '))},
 gate(at,t){if(at.career.season>=+from)show(t.cls.kind+t.stage,at.career,at.memory,'start')},
 result(f,at){if(at.career.season>=+from){show('#'+f.pos+'/'+f.of,at.career,at.memory,'after')}},
 week(_,at){if(at.career.season>=+from&&n++%3===0)show('W'+at.career.state!.week,at.career,at.memory,'week')}}})
