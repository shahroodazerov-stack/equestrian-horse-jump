// The country in one table: does he get home, how much is left at each quarter,
// and is the picture still sound on hills. A name shows one ride as a story.
// Every hand rides both horses: only rows of the same horse can be compared.
// npx tsx tools/riding/physics/country.ts [course id] [hand] [bold|plain] [seed]
// One ride a row says little about falls: country.ts many [seeds=8] counts them over
// every course and both horses.
import {Core,Happens,helped,module,neutral,ride,rider,row,head,type Hand,type Traits} from './lib'
import {causeOf} from '../../../content/ride-events'
import {xc,type Course} from '../../../content/courses'
import {trails} from '../../../content/country'
import {smooth} from './steady'
const wasm=await module(),[want,way,which,seed='2']=process.argv.slice(2)
const name=Object.fromEntries(Object.entries(Happens).map(([k,v])=>[v,k]))
const bold:Traits={power:75,scope:75,care:55,courage:85,temper:60,stamina:85,stride:60,trust:75}
const horses={plain:neutral,bold}
type Way=Hand&{gallop:boolean,setup?:boolean}
const ways:Record<string,Way>={
 'canter, nothing else':{gallop:false,ask:null},
 'gallop, nothing else':{gallop:true,ask:null},
 'gallop, full help':{gallop:true,ask:null,assist:helped},
 'flat out':{gallop:true,pace:1,ask:null,assist:helped},
 'good hand':{gallop:true,setup:true,mend:true},
}
// The good hand gallops between the fences and sets him up before each one.
const guide=(c:Course,o:Way)=>{
 const h=rider(c,o);let stops=0,back=0
 return (s:Float32Array)=>{
  const k=h(s)
  // After a stop he goes back far enough for a new approach.
  if(s[28]!==stops){stops=s[28];back=120*17}
  if(back>0){back--;k[1]=k[3]=k[0]=0;k[5]=back>60?64:0;return k}
  if(s[5]<(o.gallop?4:3)&&s[19]<0&&s[0]%30===0)k[5]|=1
  if(o.setup){
   const near=s[20]>=0&&s[21]<46
   k[1]=near?.45:.12;k[3]=near?s[21]<34?1:.8:0
  }
  return k
 }
}
if(want==='many'){
 console.log(head('hand','rides','home','rider off','horse down','touched a ride','stumbles a ride','stops a ride'))
 for(const [w,o] of Object.entries(ways)){
  let n=0,home=0,off=0,down=0,touched=0,stumbles=0,stops=0
  for(let i=1;i<=+(way??8);i++)for(const c of [xc,...trails.slice(0,4)])for(const traits of Object.values(horses)){
   const r=ride(new Core(wasm,c,{traits,seed:i}),guide(c,o)),k=(t:number)=>r.events.filter(e=>e.type===t).length,fell=k(Happens.RiderFall)>0
   n++;home+=+(r.status===1);off+=+fell;down+=+(r.status===5&&!fell);touched+=k(Happens.Rattle);stumbles+=k(Happens.Stumble);stops+=k(Happens.Refusal)
  }
  console.log(row(w,String(n),String(home),String(off),String(down),(touched/n).toFixed(1),stumbles/n,stops/n))
 }
}else if(want){
 const c=[xc,...trails].find(c=>c.id===want)!
 {
  const core=new Core(wasm,c,{traits:horses[which as 'bold']??bold,seed:+seed}),r=ride(core,guide(c,ways[way]??ways['good hand']))
  console.log(head('fence','call','off','aid','impulse','balance','up','on','fore','hind','landed','cause'))
  const all=r.events.filter(e=>e.jump&&(e.type===Happens.Jumped||e===r.events.filter(q=>q.jump).at(-1))).map(e=>e.jump!)
  for(const j of all){const g=c.g[j.index];console.log(row(`${g.num} kind ${g.k} ${g.h.toFixed(2)}${g.l?'×'+g.l:''}`,j.call,j.off,j.aid??'–',j.impulsion,j.balance,j.up,j.forward,(j.fore*100).toFixed(0),(j.hind*100).toFixed(0),j.landed,j.cause))}
  console.log(r.events.filter(e=>e.type>4&&![Happens.Landing,Happens.Jumped,Happens.LeadChange].includes(e.type as never)).map(e=>`${(e.tick/120).toFixed(1)} s ${name[e.type]}${e.index>=0?' at '+c.g[e.index]?.num:''} ${e.value.toFixed(2)}${e.cause?' '+causeOf(e):''}`).join('\n'))
 }
}else{
 console.log(head('course','horse','hand','time','status','faults','stops','touched','stumbles','unseated','left at 1/4','1/2','3/4','end','empty at','slip mm','foot step cm','height cm'))
 for(const c of [xc,...trails.slice(0,4)])for(const [horse,traits] of Object.entries(horses))for(const [w,o] of Object.entries(ways)){
  const core=new Core(wasm,c,{traits,seed:+seed}),h=guide(c,o),left:number[]=[];let empty='–'
  const {r,most}=smooth(core,s=>{const at=s[24]/(c.g.length-1);if(left.length<3&&at>(left.length+1)/4)left.push(s[140]);return h(s)})
  for(const e of r.events)if(e.type===Happens.Empty)empty=(100*r.events.filter(q=>q.type===Happens.Cleared&&q.tick<e.tick).length/(c.g.filter(g=>g.k&&!g.alt).length)).toFixed(0)+' %'
  const n=(...k:number[])=>String(r.events.filter(e=>k.includes(e.type)).length)
  console.log(row(c.id,horse,w,`${r.time.toFixed(0)} of ${c.limit}`,String(r.status),r.faults.toFixed(1),n(Happens.Refusal),n(Happens.Rattle),n(Happens.Stumble),n(Happens.Unseated),left[0],left[1],left[2],core.state[140],empty,(most.slip*1000).toFixed(1),(most.step*100).toFixed(1),(most.height*100).toFixed(1)))
 }
}
