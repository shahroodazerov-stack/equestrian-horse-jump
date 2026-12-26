// The canter stride goes through the rider from below (waveOf in web/people/ride-shape.ts). Out of the saddle the hips reach the
// top after the leather, the shoulders after the hips and the head last and least, and the face stays on the next fence. Once all
// of him was at the top in the same instant, like a stick with a helmet. In a turn he goes on from the line of the horse.
//   npx tsx tests/people/stride.test.ts     WHO=3 one alone, SHOW=1 the table
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {ridden} from '../../tools/shoot/scripted'
import {mare} from '../rig-canvas'
import {poseOf} from './behind-kit'
const {pair}=await import('../../web/pair'),{loadRider}=await import('../../web/rider'),{lookOf}=await import('../../web/wardrobe')
const names=['Elena','Marcus','Marta','Halvard','Luana','Valentin'],who_=process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5],wrong:string[]=[];await Promise.all(who_.map(loadRider))
const hold=(what:string,v:number,lo:number,hi:number)=>{if(!(v>=lo&&v<=hi))wrong.push(`${what} is ${v.toFixed(1)}, wanted ${lo} to ${hi}`)}
const run=ridden({rider:'good',version:32}),low=await mare(true),deg=180/Math.PI,ticks:number[]=[],turns:number[]=[]
// Whole strides with room ahead, and the ticks in a turn that lasts.
let from=0,was=0,round=0
for(let t=1;t<run.rec.ticks;t++){
 run.seek(t);const s=run.s,lean=s[4]*s[32]/9.81;round=s[19]<0&&Math.abs(lean)>.24?round*lean>0?round+Math.sign(lean):Math.sign(lean):0
 if(Math.abs(round)>54&&s[4]>5&&t%5===0)turns.push(t)
 const free=s[19]<0&&s[4]>5.6&&s[21]>16&&Math.abs(lean)<.12&&run.sinceTouchdown(s)>1.1&&!s[29]
 if(s[7]<was-.5){if(from&&ticks.length<220)for(let k=from;k<t;k++)ticks.push(k);from=free?t:0}else if(!free)from=0
 was=s[7]
}
assert(ticks.length>=100,`Only ${ticks.length} ticks of whole strides with room ahead`);assert(turns.length>=12,`Only ${turns.length} ticks in a turn`)
const phases=ticks.map(t=>{run.seek(t);return 2*Math.PI*run.s[7]}),SECOND=.46/(2*Math.PI)*1000
for(const who of who_){
 const actor=pair(low,0,0,true,run.course,false,{...lookOf(0),who}),seat=new Vector3(),rows=ticks.map(t=>{
  // Without the half-halts: whoever rides here gives one in most strides and lets go again, that goes through him as well, and in another order (answer.test.ts).
  poseOf(actor,run,t,undefined,{takes:0,both:0,yields:0});const l=actor.limbs;return [seat.set(-.034,1.733,0).applyMatrix4(actor.bones[0].matrix).y*1000,actor.torso.position.y*1000,(l[0].arm.position.y+l[1].arm.position.y)*500,actor.face.position.y*1000,actor.face.rotation.z*deg]
 })
 // Every few strides he takes his horse together and comes up for it. That is slower than a stride and is not looked at here:
 // each stride is measured from the straight line between where it began and where it ended.
 for(let k=0,n;k<rows.length;k=n){
  n=k+1;while(n<rows.length&&phases[n]>phases[n-1]-3)n++
  const first=[...rows[k]],last=[...rows[n-1]];for(let i=k;i<n;i++)rows[i]=rows[i].map((v,j)=>v-first[j]-(last[j]-first[j])*(i-k)/Math.max(1,n-1-k))
 }
 // The first swing of the stride: how much, and when.
 const [saddle,hips,shoulders,head,nod]=rows[0].map((_,i)=>{const mean=rows.reduce((a,r)=>a+r[i],0)/rows.length;let c=0,s=0;rows.forEach((r,k)=>{c+=(r[i]-mean)*Math.cos(phases[k]);s+=(r[i]-mean)*Math.sin(phases[k])});return {much:2*Math.hypot(c,s)/rows.length,at:Math.atan2(s,c)}})
 const after=(a:{at:number},b:{at:number})=>Math.atan2(Math.sin(a.at-b.at),Math.cos(a.at-b.at))*SECOND
 const lines=turns.map(t=>{const s=poseOf(actor,run,t),l=actor.limbs,h=actor.torso.position,m=l[0].arm.position.clone().add(l[1].arm.position).multiplyScalar(.5),side=Math.sign(s[32]);return side*(Math.atan2(m.z-h.z,m.y-h.y)-Math.atan2(h.z,h.y))*deg}),line=lines.reduce((a,b)=>a+b,0)/lines.length
 if(process.env.SHOW)console.log(names[who].padEnd(9),`after the saddle: hips ${after(hips,saddle).toFixed(0)} ms, shoulders ${after(shoulders,saddle).toFixed(0)}, head ${after(head,saddle).toFixed(0)}. Up and down: ${[saddle,hips,shoulders,head].map(q=>q.much.toFixed(0)).join(', ')} mm. Nod ${nod.much.toFixed(1)} degrees. In a turn ${line.toFixed(1)} degrees further in than the horse`)
 const on=names[who]+', '
 hold(on+'the hips after the saddle, thousandths of a second,',after(hips,saddle),4,60);hold(on+'the shoulders after the hips',after(shoulders,hips),6,70);hold(on+'the head after the shoulders',after(head,shoulders),8,110)
 hold(on+'the way of the hips against the saddle',hips.much/saddle.much,.40,.92);hold(on+'the way of the head against the shoulders',head.much/shoulders.much,.25,.85)
 hold(on+'the nod of the head',nod.much,.3,3.2);hold(on+'the line of his back against the line of the horse in a turn',line,1,13)
}
assert(!wrong.length,'\n'+wrong.join('\n'))
console.log('The stride goes through the rider from below, and his face stays quiet')
