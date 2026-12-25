// Six horses, one rider: who a horse is can be felt within one round (`Nature` in sim/ride30.cpp). The hot one runs on
// behind a fence, the lazy one lets a weak leg pass, the shy one learns to trust whoever brings him well to a fence, and the
// careless one is awake once he has touched a pole. The common horse has none of it, and a ride from before keeps the horse it had.
import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {horses,horseNamed} from '../../content/horses'
import {packAssists,presets,St} from '../../content/ride-events'
import {Core} from '../../web/ride/core'
import {Run} from '../../web/run'
import {checked,fresh} from '../../web/vault'
import {clear,entitled,round,wasm} from '../../tools/riding/round'
import {Rider,skills} from '../../tools/riding/players'
const paris=visit(raised(coursesAt(5)[1],120),5,0,stops[5].sand),of=(name:string)=>horseNamed(name)!.traits
// ---- What he does when nobody rides him for a second and a half behind each fence -----------------
const alone=(name:string,nature:0|1)=>{
 let sum=0,n=0
 for(let seed=1;seed<=20;seed++){
  let at=0,from=0,flew=false
  round(paris,skills.near,{seed,traits:of(name),nature,help:presets.expert,act:(s,x)=>{
   if(flew&&s[19]<0){at=s[0];from=s[4]}
   flew=s[19]>=0;if(!at)return
   if(s[0]-at<180)x[1]=x[2]=x[3]=x[8]=x[9]=0;else if(s[0]-at===180){sum+=s[4]-from;n++}
  }})
 }
 return sum/n
}
const hot=alone('Sienna',1),even=alone('Thalia',1),lazy=alone('Selene',1),said=`metres a second faster 1.5 s behind a fence: Sienna ${hot.toFixed(2)}, Thalia ${even.toFixed(2)}, Selene ${lazy.toFixed(2)}`
ok.ok(hot>even+.6&&lazy<even-.15,said);ok.ok(hot>alone('Sienna',0)+.25,'She ran on like that before')
// ---- With somebody on top ---------------------------------------------------------------------------
const rides=horses.slice(0,6).map(h=>({name:h.name,all:Array.from({length:6},(_,i)=>{let leg=0,n=0;const r=round(paris,skills.good,{seed:i+1,traits:h.traits,help:presets.club,act:(_s,x)=>{leg+=Math.max(x[8]??0,x[9]??0);n++}});return {r,leg:leg/n}})}))
const line=rides.map(({name,all})=>{
 const home=all.filter(q=>q.r.status===1),time=home.reduce((s,q)=>s+q.r.time,0)/home.length,leg=all.reduce((s,q)=>s+q.leg,0)/all.length
 ok.ok(home.length>=5&&all.some(q=>clear(q.r)),`${name} can be ridden home and clear: ${home.length} of 6`);return {name,time,leg}
})
const at=(name:string)=>line.find(q=>q.name===name)!
ok.ok(at('Selene').time>at('Sienna').time+2.5&&at('Selene').leg>1.4*at('Sienna').leg,'The lazy one takes more leg and more time than the hot one: '+JSON.stringify(line))
// ---- Trust, and a rattle ------------------------------------------------------------------------------
const trust=(nature:0|1)=>round(paris,skills.near,{seed:2,traits:of('Vesper'),nature,help:presets.expert}).fences.at(-1)!.trust
ok.ok(trust(1)>trust(0)+.15,`The shy one trusts after a round: ${trust(1).toFixed(2)}, without his nature ${trust(0).toFixed(2)}`)
{
 const high=visit(raised(coursesAt(5)[1],140),5,0,stops[5].sand),asleep:number[]=[],awake:number[]=[]
 for(let seed=1;seed<=20;seed++){let hit=false;for(const {jump:j} of round(high,skills.good,{seed,traits:of('Orion'),help:presets.club}).fences)if(j){const gap=Math.min(j.fore,j.hind);(hit?awake:asleep).push(gap);hit=gap<0}}
 const mean=(l:number[])=>l.reduce((a,b)=>a+b,0)/l.length;ok.ok(awake.length>3&&mean(awake)>mean(asleep)+.04,`Over the pole by ${mean(asleep).toFixed(3)} m, behind a touch by ${mean(awake).toFixed(3)} m, ${awake.length} times`)
}
// ---- Who stands in the middle has none of it ------------------------------------------------------------
// With hands and seat of his own the switch also lets his hand count over the fence, see over.test.ts. So there
// he is the same horse up to the first take-off, and with help for the hand to the very end.
const state=(traits:object,nature:0|1,help=presets.club,flies=true)=>{
 const c=new Core(wasm(),paris,{traits:{...neutral,...traits},start:3,seed:3,nature}),who=new Rider(paris,{...skills.near,help},3)
 while(!c.state[29]&&c.state[0]<6000&&(flies||c.state[19]<0))c.step(who.ride(c.state),()=>{})
 ok.ok(flies||c.state[0]>240&&c.state[19]>=0,'He never came to a fence')
 return JSON.stringify(Array.from(c.state))
}
for(const [name,traits] of [['common',{}],['Thalia',of('Thalia')],['of a class of 1.45 m',entitled(145)]] as const){
 ok.equal(state(traits,1),state(traits,0),name+': another horse than before')
 ok.equal(state(traits,1,presets.expert,false),state(traits,0,presets.expert,false),name+': another horse before the first fence')
}
ok.notEqual(state(of('Sienna'),1),state(of('Sienna'),0))
// ---- In the save ------------------------------------------------------------------------------------------
{
 const help=packAssists(presets.expert,32),module=new WebAssembly.Module(readFileSync('public/ride32.wasm')),c=visit(raised(coursesAt(5)[1],120),5,2,stops[5].sand),run=new Run(module,c,2,help,0,3,undefined,{version:32,mount:{...neutral,...of('Sienna')}}),who=new Rider(paris,skills.near,5)
 while(!run.finished&&run.s[0]<120*150){const x=who.ride(run.s);x[6]=help;run.step(x)}
 run.finish();ok.equal(run.rec.nature,1)
 const back=checked(JSON.parse(JSON.stringify({...fresh(),rides:[run.rec]}))).rides[0],again=new Run(module,back.c,back.horse,back.help,back.fatigue,back.start,back);again.seek(back.ticks)
 ok.equal(back.nature,1);ok.deepEqual(Array.from(again.s),Array.from(run.s),'The replay is the same ride')
 const {nature:_,...old}=back,before=new Run(module,old.c,old.horse,old.help,old.fatigue,old.start,old);before.seek(1200);again.seek(1200)
 ok.notDeepEqual(Array.from(before.s),Array.from(again.s),'A ride from before has the horse from before')
}
console.log(said+'. '+line.map(q=>`${q.name} ${q.time.toFixed(1)} s, leg ${q.leg.toFixed(2)}`).join(', '))
