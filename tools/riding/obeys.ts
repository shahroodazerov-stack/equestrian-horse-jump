// Somebody at the keyboard who has never ridden a dressage test and does what the page says, no more
// and no less. He finds his way by himself. Where he is stuck, or is sent from one order to the
// next and back, the page is wrong and not he.
//   npx tsx tools/riding/obeys.ts [test] [say]
import {Coach,Halting,type Aid} from '../../web/interface/court-cue'
import {Body,noPad} from '../../web/ride/body'
import {packAssists,presets,St} from '../../content/ride-events'
import {court,followTest} from '../../web/ride/court'
import {module31,rideTest,tests} from './dressage'
const keys:Record<Aid,string>={legs:'jump',reins:'collect',back:'down',forward:'up',lead:'lead',left:'left',right:'right',legL:'latL',legR:'latR',reinL:'short',reinR:'long'}
export type Obeyed={score:number,done:boolean,seconds:number,orders:number,back:number,standing:number,lines:ReturnType<typeof rideTest>['lines']}
export function obeys(wasm:WebAssembly.Module,id:string,o:{react?:number,say?:boolean,halts?:'late'|'never'}={}):Obeyed{
 const coach=new Coach(),halting=new Halting(),body=new Body(),held=new Map<string,number>(),help=presets.club,react=(o.react??.4)*120
 let told='',at=0,orders=0,back=0,standing=0,longest=0,pressed=-999;const past:[string,number][]=[]
 let wants:string[]=[],soon:[number,string[]][]=[]
 const r=rideTest(wasm,id,(s,j,m,x)=>{
  while(x.length<10)x.push(0)
  const tick=s[0],halt=halting.shows(s,j)&&o.halts!=='never',now=j.still&&m.special!==1?undefined:coach.ask(s,j),text=halt?'halt':j.still&&m.special!==1?(j.hold>=j.holdGoal?'salute':s[4]>.01?'halt':'still'):now?now.aids.join()+' '+now.text:''
  if(text!==told){
   if(text&&!['salute','still'].includes(text)){orders++;if(past.length>1&&past.at(-2)![0]===text&&tick-past.at(-2)![1]<360)back++;past.push([text,tick])}
   if(o.say)console.log((tick/120).toFixed(1),j.index,m.name,'|',text,'| gait',s[5],'v',s[4].toFixed(1))
   told=text;at=tick;soon.push([tick+react,now&&!halt?now.aids.map(k=>keys[k]):[]])
  }
  while(soon.length&&soon[0][0]<=tick)wants=soon.shift()![1]
  if(s[4]<.05&&!(j.still)){standing++;longest=Math.max(longest,standing)}else standing=0
  const ms=tick*1000/120
  // Space in the rhythm of his steps, twice in a stride of the trot, everything else for as long as it is asked for.
  for(const k of ['jump','collect','down','up','left','right','latL','latR','short','long']){const legs=['jump','latL','latR'].includes(k),turns=wants.includes('latL')&&wants.includes('latR'),on=wants.includes(k)&&(!legs||s[5]===0||(turns?k==='latL'?s[7]>.6&&s[7]<.85:s[7]>.1&&s[7]<.35:s[5]===2?s[7]*2%1>.3&&s[7]*2%1<.85:s[7]>.44&&s[7]<.72));if(!on)held.delete(k);else if(!held.has(k))held.set(k,ms)}
  if((text==='halt'||text==='salute')&&tick-at===Math.round(react)){x[5]|=text==='halt'?4:8}
  if(wants.includes('lead')&&tick-pressed>150){x[5]|=16;pressed=tick}
  const since=(k:string)=>held.has(k)?ms-held.get(k)!:undefined,look=wants.includes('left')?-1:wants.includes('right')?1:0,steer=m.special===3&&look?look:Math.max(-1,Math.min(1,followTest(s,m,j.j)+.4*look))
  const c=body.read({help,target:s[5],air:false,country:false,own:true,test:true},since,Math.round(steer*64)/64,noPad())
  c[5]=x[5];c[6]=packAssists(help,court);c.forEach((v,i)=>x[i]=v)
 })
 return {score:r.score,done:r.done,seconds:r.seconds,orders,back,standing:longest/120,lines:r.lines}
}
if(process.argv[1]?.endsWith('obeys.ts')){
 const [,,id,say]=process.argv
 for(const t of id&&id!=='all'?[id]:tests){const r=obeys(module31(),t,{say:!!say});console.log(`${t}: ${r.score.toFixed(1)} %, ${r.done?'finished':'NOT finished'} in ${r.seconds.toFixed(0)} s, ${r.orders} orders, ${r.back} times back to the one before, stood ${r.standing.toFixed(0)} s, ${r.lines.filter(l=>!l.mark).length} movements without a mark`)}
}
