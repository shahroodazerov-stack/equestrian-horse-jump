// The states of a rider's face at their height, as arguments for portrait.mjs:
//   node tools/shoot/portrait.mjs OUT.png 8 $(npx tsx tools/shoot/face-states.ts [light] [view] [who...])
// calm, looking, effort, relief, wince, fright, joy, honest.
import {effort,fright,honest,joy,looking,relief,wince,type Face} from '../../web/people/ride-face'
const [light='high',view='front',...who]=process.argv.slice(2)
const states=[()=>({cheekL:.08,cheekR:.06,smileL:.06,smileR:.04}),()=>looking(1.1),()=>effort(.12,.6),()=>relief(.42),()=>wince(.26,.92,-1),()=>fright(.30,1,1),(w:number)=>joy(3.2,w),()=>honest(1.75)] as ((w:number)=>Partial<Face>)[]
for(const w of who.length?who.map(Number):[0,1,2])for(const f of states){
 const face:Record<string,number>={browDownL:.035,browDownR:.035,press:.06};for(const [k,v] of Object.entries(f(w)))if(k!=='nod'&&k!=='turn')face[k]=(face[k]??0)+(v as number)
 face.raise=.05+(face.raise??0)
 console.log([w,light,view,...Object.entries(face).map(([k,v])=>k+'='+v.toFixed(3))].join(':'))
}
