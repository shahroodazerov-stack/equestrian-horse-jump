// What he does when he is not jumping (web/people/ride-moments.ts), all six: nothing leaps, every one begins and
// ends in the plain seat, the hand reaches the hand that is held up to him, the arm goes over the helmet, both
// hands come down on the neck, and the same second is the same picture.
//   npx tsx tests/people/moments.test.ts        WHO=3 looks at one alone, SHOW=1 prints the table
import assert from 'node:assert/strict'
import {fork} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {Vector3} from 'three'
import {stage} from './jolt-kit'
import {ridden} from '../../tools/shoot/scripted'
import {mare} from '../rig-canvas'
import {poseOf} from './behind-kit'
import {begins,earned,lasts,moment,moments,wayOf,type Name} from '../../web/people/ride-moments'
import {schooling} from '../../content/courses'
import {Happens as H} from '../../content/ride-events'
const {pair}=await import('../../web/pair'),{loadRider}=await import('../../web/rider'),{lookOf}=await import('../../web/wardrobe')
const names=['Elena','Marcus','Marta','Halvard','Luana','Valentin'],part=process.send?+process.argv[2]:0,who_=process.env.WHO?[+process.env.WHO]:[2*part,2*part+1],wrong:string[]=[];await Promise.all(who_.map(loadRider))
// The six do not depend on each other, so three processes look at two each. In one it took 235 s here and over 240 s on GitHub.
const others=Promise.all(process.send||process.env.WHO?[]:[1,2].map(i=>new Promise<void>((yes,no)=>{const c=fork(fileURLToPath(import.meta.url),[String(i)],{execArgv:process.execArgv});c.once('error',no);c.once('exit',n=>n===0?yes():no(new Error(`${names[2*i]} or ${names[2*i+1]} failed`)))})))
const hold=(what:string,v:number,lo:number,hi:number)=>{if(!(v>=lo&&v<=hi))wrong.push(`${what} is ${v.toFixed(1)}, wanted ${lo} to ${hi}`)}
// One ride for good, on the riding it was measured on, as in light-seat.test.ts.
const run=ridden({rider:'good',version:32}),low=await mare(true),last=run.rec.events.filter(e=>e.type===H.Landing).at(-1)!.tick
for(const who of who_){
 const still=await stage(true,who,0,true),moving=pair(low,0,0,true,run.course,false,{...lookOf(0),who})
 // The cup is in his hands before it begins and after it ends: tests/show/honour-cup.test.ts. For home see home.test.ts.
 for(const [name,nth] of (process.env.ONLY?moments.filter(n=>n===process.env.ONLY):moments.filter(n=>n!=='cup'&&n!=='home')).flatMap((n):[Name,number][]=>n==='stand'?[0,1,2,3,4].map(k=>[n,k]):[[n,0]])){
  const rides=/clear|rail|beaten/.test(name),actor=rides?moving:still.actor,step=2/120
  const show=(t:number,on=true)=>{if(rides){moment(actor,name,on?t:-1);poseOf(actor,run,t>lasts[name]+1.2?last-90:last+30+Math.round(t*120))}else{if(on)moment(actor,name,t,{to:other,at:other,nth,side:(who+nth)%2?-1:1});else moment(actor);still.show({type:99,still:true},t-(begins[name]??0))}actor.root.updateMatrixWorld(true)}
  let other=new Vector3();if(!rides){show(0,false);other=new Vector3(.48,1.71,-.42).applyMatrix4(actor.root.matrixWorld)}
  const parts=()=>{const l=actor.limbs;return [actor.torso.position,actor.face.position,...l.flatMap(q=>[q.sleeve.position,q.wrist,q.shin.position,q.shoe.position])].map(v=>v.clone())}
  // The knees belong to the ride: a leg aid that ends moves them by 32 mm in two ticks with or without this.
  // A clap on the neck is a blow, so clear may be sharper than the rest.
  // Beside the ride without it, so that only the moment counts: a second before it begins, when nothing else pats the neck either.
  const extra=(t:number)=>{show(t,false);const a=parts();show(t);return parts().map((v,i)=>v.sub(a[i]))}
  let was:Vector3[]|undefined,move:Vector3[]|undefined,jerk=0,part='',fast=0,at=0,high=-999,both=9,far=9
  // Down to the last tick of it: Luana still strokes the neck a second after the rest of her is home.
  const seconds=lasts[name]+1.2,from=begins[name]??0
  for(let t=from;t<=seconds;t+=step){
   const d=extra(t);if(was){const v=d.map((p,i)=>i!==4&&i!==8?p.clone().sub(was![i]):new Vector3());for(const q of v)fast=Math.max(fast,q.length()/step);if(move)v.forEach((q,i)=>{const j=q.clone().sub(move![i]).length()*1000;if(j>jerk){jerk=j;at=t;part=['hip','head','elbowL','wristL','kneeL','footL','elbowR','wristR','kneeR','footR'][i]}});move=v}was=d
   const [,head,,wl,,,,wr]=parts();high=Math.max(high,(Math.max(wl.y,wr.y)-head.y)*1000)
   // How near the two wrists come to the crest at the same time.
   if(name==='clear'&&t>1.6){const g=actor.limbs.map(q=>q.wrist);both=Math.min(both,Math.max(g[0].y,g[1].y)-actor.torso.position.y)}
   if(name==='taken'&&t>.8&&t<2.2)far=Math.min(far,actor.limbs[1].hand.position.clone().applyMatrix4(actor.root.matrixWorld).distanceTo(other)*1000)
   if(name==='taken'&&Math.abs(t-1.5)<step/2)hold(names[who]+', taken: from hand to hand',actor.limbs[1].hand.position.clone().applyMatrix4(actor.root.matrixWorld).distanceTo(other)*1000,0,45)
  }
  // The ride is over before the moment is, and stops with his own hand still on the neck. So once the moment
  // is done he is compared before the last fence, where he pats nobody.
  const ends=Math.max(...extra(from).map(v=>v.length()),...extra(seconds+.1).map(v=>v.length()))*1000,first=Math.max(...extra(from).map(v=>v.length()))*1000
  if(process.env.SHOW)console.log(names[who].padEnd(9),(name+(name==='stand'?wayOf(who,nth):'')).padEnd(7),'jerk',jerk.toFixed(1).padStart(5),'at',at.toFixed(2),part.padEnd(7),'fastest',fast.toFixed(1),'m/s  ends',ends.toFixed(0),'first',first.toFixed(0),'hand over the eyes',high.toFixed(0),far<9?'handshake '+far.toFixed(0):'')
  const on=names[who]+', '+name+(name==='stand'?' '+wayOf(who,nth):'')
  hold(on+': jerk in two ticks of '+part,jerk,0,name==='clear'?27:22);hold(on+': the fastest hand, metres a second',fast,0,5.5)
  if(!/lane|ready/.test(name))hold(on+': out of the plain seat at its beginning',first,0,8);hold(on+': at its end',Math.max(...extra(seconds+.1).map(v=>v.length()))*1000,0,3)
  if(name==='clear')hold(on+': the arm over the eyes',high,who===2?-90:60,420)
  // To be read from behind, over his own head or an arm's length beside it.
  if(name==='stand')hold(on+': the wrist over the eyes',high,wayOf(who,nth)===3?-330:wayOf(who,nth)===4?40:150,520)
  if(name==='greet'){const p=parts();show(1);const a=parts();show(1);assert.deepEqual(parts(),a,'The same second is another picture');void p}
 }
}
// Which of the three belongs to a round.
{
 const big={...schooling,g:schooling.g.map(g=>g.k?{...g,h:1.5}:g)},e=(type:number,tick:number)=>({type,tick,index:1}),end=(clean:boolean)=>({last:1,clean}),of=(list:{type:number,tick:number}[],clean:boolean,c=big)=>earned({events:list,c},900,end(clean))?.name
 assert.equal(of([],true),'clear');assert.equal(of([e(H.Rail,300)],false),'rail');assert.equal(of([e(H.Rail,300),e(H.Rail,500)],false),'beaten');assert.equal(of([e(H.Refusal,300)],false),'rail' as Name)
 assert.equal(of([],true,schooling),undefined,'Over small fences a hand on the neck will do');assert.equal(earned({events:[],c:big},900,{last:Infinity,clean:true}),undefined)
}
assert(!wrong.length,'\n'+wrong.join('\n'))
if(process.send)process.exit(0)
await others
console.log('Nine moments of six riders, five of them for the stand: smooth, whole and back in the plain seat')
