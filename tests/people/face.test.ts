// The face and the hand on the neck: the same tick gives the same face, whatever was asked
// before, nothing leaps from one tick to the next, no face is even or beyond what the
// movements can bear, and brows, eyes and mouth do not start at once.
import assert from 'node:assert/strict'
import {blank,endOf,faceAt,fright,habit,honest,inAir,joy,looking,sideOver,sunAhead,wayOver,wince,type Face,type Scene,type Way} from '../../web/people/ride-face'
import {patAt,CLEAR,QUIET} from '../../web/people/ride-pat'
import {shapes} from '../../web/people/face-shapes'
import {schooling as fences} from '../../content/courses'
import {Happens as H,St,stateSize} from '../../content/ride-events'
import {stage} from './jolt-kit'
// Faces close against a sun that stands low. In Dublin it does, over Athens it stands too high at noon.
const schooling={...fences,circuit:{site:3,mount:0,sand:false}}
const keys=Object.keys(blank()).filter(k=>k!=='blinks') as (keyof Face)[]
// The first gate is the start.
const first=schooling.g.findIndex(g=>g.k);let last=-1;schooling.g.forEach((g,i)=>{if(g.k)last=i})
const state=(tick:number,more:Record<number,number>={})=>{const s=new Float32Array(stateSize);s[0]=tick;s[1]=schooling.g[first].p[0]-72+6.2*(tick-600)/120;s[2]=schooling.g[first].p[1];s[3]=Math.PI/2;s[4]=6.2;s[19]=-1;s[24]=first;s[St.Seat]=1;s[St.Trust]=.7;for(const k in more)s[k]=more[k];return s}
const sum=(f:Face,...k:(keyof Face)[])=>k.reduce((n,k)=>n+(f[k] as number),0)
// One made-up event at tick 600, one before it at 570 if there are two (without the way up to the
// fence a take-off itself begins with a leap), for each of the three.
const cases:Record<string,{type:number,value?:number,side?:number,index?:number}[]>={
 'a rail':[{type:H.TakeOff,index:2},{type:H.Rail,value:4,side:1,index:2}],'a spook':[{type:H.Spook,value:.9,side:-1}],'a stop':[{type:H.Refusal,value:4,index:1}],
 'a clear round':[{type:H.Landing,index:last}],'a round with faults':[{type:H.Refusal,value:4,index:0},{type:H.Landing,index:last}],'a stumble':[{type:H.Stumble,value:.7}]
}
let most=0,where=''
for(const [name,list] of Object.entries(cases))for(const who of [0,1,2]){
 const scene:Scene={events:list.map((e,i)=>({...e,tick:600-(list.length-1-i)*30})) as Scene['events'],c:schooling,version:22}
 let before:Face|undefined,peak=0
 for(let n=560;n<600+9*120;n++){
  const f=faceAt(scene,n,state(n),who)
  for(const k of keys){
   assert(Number.isFinite(f[k] as number),name+': '+k+' is no number')
   if(before&&n!==600&&n!==570){const d=Math.abs((f[k] as number)-(before[k] as number));if(k==='close')assert(d<.32,'a lid cannot be so quick');else if(d>most){most=d;where=name+' '+k}}
   if(shapes.includes(k as never))assert((f[k] as number)<=1&&(f[k] as number)>=-.12,`${name}: ${k} ${f[k]}`)
  }
  // At work the lips stay nearly closed. Only a fright and a clear round open them, and then one sees it from the rail.
  assert(f.jaw<=(/spook|stop|stumble|clear/.test(name)?.50:.25),name+' opens the mouth wider than a rider does')
  peak=Math.max(peak,sum(f,...shapes));before=f
 }
 assert(peak>.5,name+' cannot be seen')
 // Asked in any order, the answer is the same.
 const a=faceAt(scene,700,state(700),who);faceAt(scene,1500,state(1500),who);assert.deepEqual(faceAt(scene,700,state(700),who),a)
}
// Up to a fence the lips stay closed on the way, or teeth show between them from below. As the ground is left the face does one of
// nine things. Nobody has fewer than four of them in twelve fences or the same twice in a row, no two riders have the same row,
// all six together show at least three over any fence, and one corner of the mouth pulls a little more than the other, now the left one and now the right one.
// The lip that is lifted off the teeth on one side belongs to Marta.
const rows=[0,1,2,3,4,5].map(who=>Array.from({length:12},(_,i)=>wayOver(i,who)))
for(const [who,row] of rows.entries()){assert(new Set(row).size>=4,'rider '+who+' has '+new Set(row).size+' faces');for(let i=1;i<12;i++)assert(row[i]!==row[i-1],'rider '+who+' does the same over '+i)
 const right=Array.from({length:12},(_,i)=>sideOver(i,who)).filter(s=>s>0).length;assert(right>=4&&right<=8,'rider '+who+' always pulls the same corner')}
assert.equal(new Set(rows.map(r=>r.join())).size,6);for(let i=0;i<12;i++)assert(new Set(rows.map(r=>r[i])).size>=3,'one face for all over '+i)
// What each of them has to show a sixth of a second after the ground was left.
const shows:Record<string,(f:Face)=>boolean>={set:f=>f.press>.35&&f.jaw<.05,part:f=>f.jaw>.10&&f.grin<.05&&f.press<.1&&Math.abs(f.smileR-f.smileL)<.3&&f.noseL+f.noseR<.4,teeth:f=>f.jaw>.10&&f.grin>.12&&f.press<.2,blow:f=>f.blow>.35&&f.jaw>.10,grit:f=>f.grin>.4&&f.cheekL+f.cheekR>.7&&f.jaw<.12,
 hope:f=>f.browIn>.3&&f.wide>.2&&f.jaw>.08,smile:f=>f.smileL+f.smileR>.7&&f.cheekL+f.cheekR>.8,calm:f=>f.jaw<.12&&f.grin<.05&&f.press<.2,call:f=>f.jaw>.25&&f.grin<.05}
for(const way of Object.keys(shows))for(const side of [-1,1]){const f=blank();f.press=.06;for(const [k,v] of Object.entries(inAir(.17,.6,way as Way,side)))(f as unknown as Record<string,number>)[k]+=v*.9;assert(shows[way](f),way+' does not show: '+shapes.map(k=>k+' '+f[k].toFixed(2)))}
assert.equal(new Set(rows.flat()).size,9);assert.deepEqual(rows.map(r=>r.includes('teeth')),[false,false,true,false,false,false])
const both=[0,1,2,3,4,5]
for(const who of both){
 const [x,y]=schooling.g[first].p,off=2000;let before:Face|undefined,open=0
 for(let n=1500;n<off+240;n++){
  const air=n>=off&&n<off+72,s=state(n,{1:x-2.1+6.2*(n-off)/120,2:y,19:air?(n-off)/120:-1,24:n<off+72?first:first+1,43:.6}),told=[{type:H.TakeOff,tick:off,index:first},{type:H.Landing,tick:off+72,index:first}].filter(e=>e.tick<=n)
  const f=faceAt({events:told as Scene['events'],c:schooling,version:22},n,s,who);if(before)for(const k of keys){const d=Math.abs((f[k] as number)-(before[k] as number));if(k==='close')assert(d<.32);else if(d>most){most=d;where='a fence '+k+' at '+(n-off)}}
  open=Math.max(open,n<off?f.jaw:0);if(n===off+20){const way=wayOver(first,who);assert(shows[way](f),'no '+way+' in the air: '+shapes.map(k=>k+' '+f[k].toFixed(2)))};if(n===off+20){const pull=sideOver(first,who)*(f.smileR-f.smileL),wing=sideOver(first,who)*(f.noseR-f.noseL),lifts=wayOver(first,who)==='teeth';assert(pull>.01&&wing>.005,'the wrong corner pulls');assert(lifts?pull>.1&&wing>.1:pull<.25&&wing<.12,'a snarl, or none where it belongs: '+[f.smileL,f.smileR,f.noseL,f.noseR].map(v=>v.toFixed(3)))};if(n>off-210&&n<off)assert(!f.blinks,'a blink before the fence at '+(n-off));before=f
 }
 assert(open<.01,'lips on the way '+open)
}
assert(most<.16,`${where} leaps by ${most.toFixed(2)} in one tick`)
// Joy: the eyes come well before the mouth, the mouth is not even, and both stay a while.
for(const who of [0,1,2]){
 const at=(f:(j:Partial<Face>)=>number,level:number)=>{for(let t=0;t<9;t+=1/120)if(f(joy(t,who))>level)return t;return NaN}
 const eyes=at(j=>j.cheekL!+j.cheekR!,.3),mouth=at(j=>j.smileL!+j.smileR!,.3),teeth=at(j=>j.grin!,.2);assert(mouth-eyes>.15&&teeth>mouth,'joy starts everywhere at once: '+[eyes,mouth,teeth])
 const j=joy(3,who);assert(Math.abs(j.smileL!-j.smileR!)>.03,'an even smile');assert(joy(8,who).smileL!>.3)
}
// Joy, fear, anger and a round gone wrong: from the television camera a face is sixty lines high. Each has to go nearly
// as far as a face can, and no two may use the same movements.
for(const who of [0,1,2,3,4,5]){
 const felt={joy:joy(2.6,who),fear:fright(.40,1,1),anger:wince(.55,.92,1),gone:honest(2.6)} as Record<string,Partial<Face>>,way=(a:Partial<Face>,b:Partial<Face>)=>shapes.reduce((n,k)=>n+Math.abs((a[k]??0)-(b[k]??0)),0)
 for(const [a,x] of Object.entries(felt)){assert(way(x,{})>2,a+' is too small: '+way(x,{}).toFixed(2));for(const [b,y] of Object.entries(felt))if(a!==b)assert(way(x,y)>3,`${a} looks like ${b}: ${way(x,y).toFixed(2)}`)}
 assert(felt.joy.grin!>.8&&felt.fear.wide!>.85&&felt.anger.browDownR!>.8&&felt.gone.down!>.7);assert(joy(9,who).jaw!<.15,'he shouts for ever')
}
// By day everybody rides with narrow eyes, at night nobody has to. A mouth that breathes between two fences is open a finger wide.
for(const who of [0,1,2,3,4,5]){
 const at=(night:boolean)=>faceAt({events:[],c:{...schooling,night},version:22},300,state(300,{1:schooling.g[first].p[0]-60}),who),day=at(false),dark=at(true)
 assert(sum(day,'cheekL','cheekR','browDownL','browDownR')-sum(dark,'cheekL','cheekR','browDownL','browDownR')>.5,'round eyes in the sun');
 // With the sun beside or behind them the lids stay up. Whoever rides into it narrows them further, by brows, cheeks and lids, and still sees the way.
 const towards=(yaw:number)=>faceAt({events:[],c:schooling,version:22},300,state(300,{1:schooling.g[first].p[0]-60,3:yaw}),who),ways=Array.from({length:24},(_,i)=>i*Math.PI/12),into=ways.reduce((a,b)=>sunAhead(schooling,b)>sunAhead(schooling,a)?b:a),away=into+Math.PI,dazed=towards(into),free=towards(away)
 assert(sunAhead(schooling,into)>.9&&sunAhead(schooling,away)===0&&sunAhead({...schooling,night:true},into)===0,'no sun to ride into');assert(free.close<.2,'eyes shut in the sun '+free.close)
 assert(dazed.close>free.close+.03&&dazed.close<.30&&sum(dazed,'browDownL','browDownR')>sum(free,'browDownL','browDownR')+.2,'the sun in the eyes: '+dazed.close+' and beside it '+free.close);
 let open=0;for(let n=300;n<900;n+=6)open=Math.max(open,faceAt({events:[],c:schooling,version:22},n,state(n,{1:schooling.g[first].p[0]-90}),who).jaw);assert(open>.045&&open<.14,'the mouth on a long way '+open)
}
// Between two fences a face works on: every rider has a habit, no two the same, and it is over before the next one. The lips are pressed in the
// last three strides and not eight strides out, and no blink falls into the last two.
{
 const own=both.map(who=>shapes.map(k=>Math.round(20*((habit(.6,who) as Record<string,number>)[k]??0))).join());assert.equal(new Set(own).size,6)
 for(const who of both){assert(shapes.some(k=>Math.abs((habit(.6,who) as Record<string,number>)[k]??0)>.09),'a habit that nobody sees');for(const v of Object.values(habit(1.7,who)))assert(Math.abs(v as number)<.01,'a habit without an end')}
 assert(looking(1).press!>.25&&looking(4).press!<.01&&looking(-.30).press!<.01,'the lips before a fence')
}
// A round with one refusal is not clear, and its rider does not grin.
{const scene={events:cases['a round with faults'].map((e,i)=>({...e,tick:570+30*i})) as Scene['events'],c:schooling,version:22};assert.equal(endOf(scene,900,state(900)).clean,false);assert(faceAt(scene,900,state(900),0).grin<.01)}
// The hand: begins and ends at the rein, two or three pats or one stroke, never into the neck.
for(const clean of [true,false]){
 const {from}=clean?CLEAR:QUIET;assert.equal(patAt(from,clean),undefined);assert.equal(patAt(Infinity,clean),undefined);assert.equal(patAt(9,clean),undefined)
 let old={off:0,there:0,along:0,up:0,out:.1,flat:0,lean:0,look:0,pressed:0} as NonNullable<ReturnType<typeof patAt>>,hits=0,down=false
 for(let t=from;t<from+4;t+=1/120){
  const p=patAt(t,clean)??{...old,off:0,there:0,flat:0,lean:0,look:0,pressed:0}
  for(const k of ['off','there','flat','lean','look'] as const)assert(Math.abs(p[k]-old[k])<.10,k+' leaps at '+(t-from).toFixed(2))
  assert(p.out>-1e-6);if(p.there>.98){if(p.out<.004&&!down)hits++;down=p.out<.004||down&&p.out<.02}
  old=p
 }
 assert.equal(hits,clean?3:1)
}
// In the saddle: the hand reaches the neck, gives the rein back, and no joint leaps.
{
 const {actor,show}=await stage(true,0),hand=actor.limbs[1].hand.position,gap:number[]=[];let was:typeof hand|undefined
 const scene={type:H.Landing,index:last}
 for(let n=60;n<330;n++){show(scene,n/120);const p=hand.clone();if(was)assert(p.distanceTo(was)<.045,'The hand leaps '+(1000*p.distanceTo(was)).toFixed(0)+' mm at '+(n/120).toFixed(2));was=p;gap.push(p.x-actor.limbs[0].hand.position.x)}
 assert(Math.max(...gap)>.12,'The hand does not go to the neck');assert(Math.abs(gap.at(-1)!)<.03,'The hand does not come back')
 show(scene,1.6);const a=actor.limbs.map(l=>l.hand.position.toArray());show(scene,2.4);show(scene,1.6);assert.deepEqual(actor.limbs.map(l=>l.hand.position.toArray()),a)
}
console.log(`Faces: nothing moves by more than ${most.toFixed(2)} of its way in a tick (${where}), joy begins in the eyes, three pats or one stroke`)
