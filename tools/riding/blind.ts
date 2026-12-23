// The same rider on the same course on ten horses, without their names. Read the
// rounds, say who is hot, cold, careful, brave or green, and only then ask for
// the key: npx tsx tools/riding/blind.ts [height] [course] [seed] [player] [key]
import {dice} from '../../content/people'
import {horses} from '../../content/horses'
import {skills} from './players'
import {round,rounds,short} from './round'
import {story} from './story'

const [tall='140',n='5',seed='3',who='good',key='']=process.argv.slice(2),e=rounds(+tall)[+n]
const r=dice('blind',tall,n,seed),order=horses.map(h=>({h,z:r()})).sort((a,b)=>a.z-b.z).map(o=>o.h)
if(key)order.forEach((h,i)=>console.log(String.fromCharCode(65+i),h.name.padEnd(11),short(h.traits)))
else{
 console.log(e.course.name+', '+(+tall/100).toFixed(2)+' m, the same '+skills[who as 'good'].name+' rider each time\n')
 order.forEach((h,i)=>{
  const q=round(e.course,skills[who as 'good'],{seed:+seed,traits:h.traits}),f=q.fences.filter(f=>f.jump),mid=(k:(x:typeof f[0])=>number)=>f.reduce((a,x)=>a+k(x),0)/f.length
  console.log('Horse '+String.fromCharCode(65+i)+'\n'+story(q)+'\nheat '+f.map(x=>x.heat.toFixed(1)).join(' ')+' | tank at the end '+(f.at(-1)?.tank??0).toFixed(2)+' | gap fore '+(100*mid(x=>x.jump!.fore)).toFixed(0)+' hind '+(100*mid(x=>x.jump!.hind)).toFixed(0)+' cm | looked at '+q.fences.filter(x=>x.look>.25).length+'\n')
 })
}
