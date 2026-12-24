// Does his back say how the horse goes? One steady stride, and the same stride with the horse on the
// forehand, against the hand, strung out, hanging, collected and in flow. Each of them must sit in a
// way of its own, big enough for sixty pixels from shoulder to seat (a pixel is 9 mm there), and a
// ride from before version 25 must not know anything of it.
//   npx tsx tests/people/state.test.ts
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {St} from '../../content/ride-events'
import {mare} from '../rig-canvas'
import {aided,zeroAt} from './aids-kit'
const {pair}=await import('../../web/pair')
const run=aided('nothing'),model=await mare(true),deg=180/Math.PI,names=['Elena','Marcus','Marta'],wrong:string[]=[]
const hold=(what:string,v:number,lo:number,hi:number)=>{if(!(v>=lo&&v<=hi))wrong.push(`${what} is ${v.toFixed(1)}, wanted ${lo} to ${hi}`)}
const quiet={Flow:0,ReinL:.5,ReinR:.5,Leg:0,Weight:0,Frame:.47,Forehand:0,Hang:0,Against:0},states={
 nothing:{},heavy:{Forehand:.8},against:{Against:.8},long:{Frame:.12},right:{Hang:.85},left:{Hang:-.85},collected:{Frame:.85},flow:{Flow:.8}
} as const
type Said=Partial<Record<keyof typeof quiet,number>>
for(const who of [0,1,2]){
 const actor=pair(model,who,0,true,run.course),mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length,span=(v:number[])=>Math.max(...v)-Math.min(...v)
 const film=(said:Said,version=run.version)=>{
  const rows:{trunk:number,tilt:number,helmet:number,lift:number,wide:number,hands:number,reach:number,up:number,across:number}[]=[];let last:Vector3[]|undefined,step:Vector3[]|undefined,jerk=0
  for(let t=zeroAt;t<zeroAt+75;t++){
   run.seek(t);const s=run.s.slice();for(const [k,v] of Object.entries({...quiet,...said}))s[St[k as keyof typeof St]]=v
   actor.pose(s,t/120,0,run.sinceTouchdown(run.s),false,run.prepared,run.leanAt(run.s),{...run.lookAt(run.s),rider:{head:0,chest:0,hips:0}} as ReturnType<typeof run.lookAt>,version,run.shoesAt(run.s))
   const m=new Matrix4().copy(actor.bones[0].matrix).invert(),at=(v:Vector3)=>v.clone().applyMatrix4(m),l=actor.limbs,mid=l[0].arm.position.clone().add(l[1].arm.position).multiplyScalar(.5),hip=actor.torso.position,head=actor.face.position
   rows.push({trunk:Math.atan2(mid.x-hip.x,mid.y-hip.y)*deg,tilt:Math.asin((l[0].arm.position.y-l[1].arm.position.y)/l[0].arm.position.distanceTo(l[1].arm.position))*deg,helmet:((head.z-mid.z)-(mid.z-hip.z))*1000,lift:at(hip).y*1000,
    wide:(l[1].sleeve.position.z-l[0].sleeve.position.z)*1000,hands:(l[1].wrist.z-l[0].wrist.z)*1000,reach:mean(l.map(q=>at(q.wrist).x))*1000,up:(mid.y-hip.y)*1000,across:(hip.z-new Vector3(-.034,1.733,0).applyMatrix4(actor.bones[0].matrix).z)*1000})
   const p=[mid,head,...l.flatMap(q=>[q.sleeve.position,q.wrist,q.shin.position,q.shoe.position])].map(v=>v.clone());if(last){const now=p.map((v,i)=>v.clone().sub(last![i]));if(step)jerk=Math.max(jerk,...now.map((v,i)=>v.clone().sub(step![i]).length()*1000));step=now};last=p
  }
  const of=(k:keyof typeof rows[number])=>rows.map(r=>r[k]);return {of,m:(k:keyof typeof rows[number])=>mean(of(k)),w:(k:keyof typeof rows[number])=>span(of(k)),jerk}
 }
 const f=Object.fromEntries(Object.entries(states).map(([k,v])=>[k,film(v)])) as Record<keyof typeof states,ReturnType<typeof film>>,n=f.nothing,on=(what:string)=>names[who]+', '+what
 if(process.env.SHOW)for(const k in f){const q=f[k as 'flow'];console.log(names[who].padEnd(7),k.padEnd(10),(['trunk','tilt','helmet','lift','wide','hands','reach','up','across'] as const).map(x=>`${x} ${q.m(x).toFixed(0)}±${(q.w(x)/2).toFixed(0)}`).join('  '),'jerk',q.jerk.toFixed(1))}
 hold(on('forehand: the trunk pulled down'),Math.max(...f.heavy.of('trunk'))-Math.max(...n.of('trunk')),10,34);hold(on('forehand: how far he takes himself back'),f.heavy.w('trunk')-n.w('trunk'),4,30);hold(on('forehand: hands to the mouth'),f.heavy.m('reach')-n.m('reach'),30,130);hold(on('forehand: out of the saddle'),Math.max(...f.heavy.of('lift'))-Math.max(...n.of('lift')),6,40)
 hold(on('against: the trunk back'),f.against.m('trunk')-n.m('trunk'),-16,-3);hold(on('against: shoulders up'),f.against.m('up')-n.m('up'),10,60);hold(on('against: jolts in the arms'),f.against.w('reach')-n.w('reach'),12,90)
 hold(on('strung out: hands apart'),f.long.m('hands')-n.m('hands'),45,130);hold(on('strung out: elbows apart'),f.long.m('wide')-n.m('wide'),45,170)
 for(const [k,side] of [['right',1],['left',-1]] as const){hold(on('hanging '+k+': shoulders against it'),-side*(f[k].m('tilt')-n.m('tilt')),4,15);hold(on('hanging '+k+': hips to the outside'),-side*(f[k].m('across')-n.m('across')),20,60);hold(on('hanging '+k+': the helmet off the line'),Math.abs(f[k].m('helmet')-n.m('helmet')),14,130)}
 hold(on('collected: elbows at the ribs'),f.collected.m('wide')-n.m('wide'),-115,-25);hold(on('collected: upright'),f.collected.m('trunk')-n.m('trunk'),-10,-2)
 hold(on('flow: quiet elbows'),f.flow.w('wide')/n.w('wide'),0,.8)
 for(const k in f)hold(on(k+': jerk'),f[k as 'flow'].jerk,0,8)
 // Before version 25 nobody asks.
 if(who===0){const a=film({},24),b=film({Forehand:.8,Against:.8,Hang:.8,Frame:.1},24);for(const k of ['trunk','wide','reach','lift'] as const)assert.deepEqual(b.of(k),a.of(k),'An old ride knows how the horse goes: '+k)}
}
assert(!wrong.length,'\n'+wrong.join('\n'))
console.log('Six ways of going show in the backs of three riders')
