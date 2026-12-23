// One round as a story, then all arena courses in short. An argument names the
// course: npx tsx tools/riding/physics/round.ts d
import {Core,Happens,helped,module,neutral,ride,rider,row,head,type Hand,type Traits} from './lib'
import {causeOf} from '../../../content/ride-events'
import {ring,schooling} from '../../../content/courses'
const wasm=await module(),want=process.argv[2]
const name=Object.fromEntries(Object.entries(Happens).map(([k,v])=>[v,k]))
const top:Traits={power:88,scope:80,care:75,courage:75,temper:55,stamina:75,stride:50,trust:75}
const story=(id:string,o:Hand,traits=neutral)=>{
 const c=[schooling,...ring].find(c=>c.id===id)!
 const core=new Core(wasm,c,{traits,seed:1}),r=ride(core,rider(c,o))
 console.log('\n'+id,JSON.stringify(o),`${r.faults} faults, ${r.time.toFixed(1)} s, status ${r.status}`)
 console.log(head('fence','call','off','aid','impulse','balance','up','on','fore','hind','landed','cause'))
 for(const j of r.jumps){const g=c.g[j.index];console.log(row(`${g.num}${'-ABC'[g.part]} ${g.h.toFixed(2)}${g.l?'×'+g.l:''}`,j.call,j.off,j.aid??'–',j.impulsion,j.balance,j.up,j.forward,(j.fore*100).toFixed(0),(j.hind*100).toFixed(0),j.landed,j.cause))}
 console.log(r.events.filter(e=>e.type>4&&![Happens.Landing,Happens.Jumped].includes(e.type as never)).map(e=>`${(e.tick/120).toFixed(1)} s ${name[e.type]}${e.index>=0?' at '+c.g[e.index]?.num:''} ${e.value.toFixed(2)}${e.cause?' '+causeOf(e):''}`).join('\n'))
}
if(want){story(want,{});story(want,{fill:true,mend:true},top)}
console.log('\n'+head('course','no skill','full help, no hands','plain horse, good hand','top horse, good hand'))
for(const c of [schooling,...ring]){
 const all=(o:Hand,traits=neutral)=>{const r=ride(new Core(wasm,c,{traits,seed:1}),rider(c,o));return `${r.faults} (${r.time.toFixed(0)} s, ${r.status})`}
 console.log(row(c.id,all({ask:null}),all({ask:null,assist:helped}),all({fill:true,mend:true}),all({fill:true,mend:true},top)))
}
