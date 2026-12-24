// Six horses take the same mistake in six ways (web/horse/temper.ts): each with one sign that is
// his own, none of it sudden, all of it over within three seconds, and the one who forgives shows
// the least. A horse of the career gets his way from what he is, always the same.
import assert from 'node:assert/strict'
import {Aid} from '../../web/horse/aids'
import {afterwards} from '../../web/horse/afterwards'
import {blunder,fights,offended,takes,wrongs} from '../../web/horse/temper'
import {blank,bounded,type Mood} from '../../web/horse/reactions'
import {styleOf,styles} from '../../web/horse/style-table'
import {Happens,St,stateSize} from '../../content/ride-events'
import {neutral} from '../../content/horse'
const flat=(m:Mood)=>Object.values(m).flat() as number[],deg=180/Math.PI,names=['Thalia','Orion','Sienna','Selene','Mistral','Vesper']
const at=(who:number,t:number,a=1)=>{const m=blank();takes(m,{t,a,side:1},styles[who],1);return bounded(m)}
// How much of each sign one sees in the two seconds after it.
const signs=styles.map((_,i)=>{
 const o={ears:0,up:0,low:0,quick:0,tail:0,look:0};let last=at(i,-.01)
 for(let t=0;t<3.4;t+=1/120){
  const m=at(i,t);o.ears=Math.max(o.ears,-Math.max(...m.ears));o.up=Math.max(o.up,m.neck);o.low=Math.max(o.low,-m.neck);o.quick=Math.max(o.quick,m.step);o.tail=Math.max(o.tail,Math.abs(m.swish));o.look=Math.max(o.look,Math.abs(m.face))
  for(const k of ['neck','head','bend','face','tilt','pitch','tuck'] as const)assert(Math.abs(m[k]-last[k])*deg<3,`${names[i]}: ${k} jumps at ${t.toFixed(2)} s`)
  last=m
 }
 assert(flat(at(i,3.4)).every(x=>Math.abs(x)<1e-6),names[i]+' never gets over it');assert(flat(at(i,0)).every(x=>!x),names[i]+' knows it before');return o
})
signs.forEach((o,i)=>console.log(names[i].padEnd(8),Object.entries(o).map(([k,v])=>k+' '+v.toFixed(2)).join('  ')))
const [thalia,orion,sienna,selene,mistral,vesper]=signs,first=(k:keyof typeof thalia,who:typeof thalia)=>signs.every(o=>o===who||o[k]<.75*who[k])
assert(first('quick',orion)&&first('tail',sienna)&&first('low',mistral)&&first('up',vesper)&&first('look',selene),'two of them answer alike')
assert(thalia.tail<.25*sienna.tail&&thalia.up<.25*vesper.up&&thalia.low<.25*mistral.low&&thalia.quick<.25*orion.quick,'Thalia does not forgive')
// What is a mistake: hanging in his mouth, being left behind, a take-off from far away. A good one is none.
assert(blunder({off:.1,fold:.1,mouth:.05})<.05&&blunder({mouth:.8})>.9&&blunder({fold:-.8})>.8&&blunder({off:-.95})>.6)
const s=new Float32Array(stateSize);s[0]=1000;s[4]=5.8;s[6]=3;s[10]=1.7;s[19]=-1
const jumped=[{type:Happens.Jumped,tick:940,jump:{off:.1,fold:-.8,mouth:.7}}]
assert.equal(wrongs(s,jumped,undefined,24,1).length,0);assert.equal(wrongs(s,jumped,undefined,25,1).length,1);assert.equal(wrongs(s,[{...jumped[0],tick:1010}],undefined,25,1).length,0,'before it has happened')
const both=()=>{const m=blank();offended(m,s,1,jumped,undefined,25,1,styles[5]);return m};assert.deepEqual(both(),both());assert(both().neck>.05)
// Over a fence the jump has the body.
{const m=blank();offended(m,s,0,jumped,undefined,25,1,styles[2]);assert(flat(m).every(x=>Math.abs(x)<1e-9))}
{const m=blank();fights(m,s,1,styles[3]);assert(flat(m).every(x=>!x));s[Aid.Against]=.8;fights(m,s,1,styles[4]);assert(m.neck<-.05)}
// Three wrongs one after the other, with the word of the core changing under them: every one grows and goes,
// and none cuts another one off. A leg in the air, of which the core says nothing, is no wrong.
{const none=[0,0,0,0,0,0,0,0],leg=[0,0,0,0,0,8,0,0],steps=[0,1040,1078].flatMap((t,i)=>i?[{tick:t,input:leg},{tick:t+4,input:none}]:[{tick:t,input:none}]),list=[{type:Happens.Jumped,tick:1055,jump:{off:.1,fold:-.9,mouth:.8}}],q=s.slice();q[8]=1
 for(const who of [1,2,4,5]){let last:number[]|undefined,most=0;for(let t=1030;t<1420;t++){q[0]=t;q[7]=t*1.7/120%1;q[Aid.Beat]=t<1078?.10:.95;const m=blank();offended(m,q,1,list,steps,25,1,styles[who]);const now=[m.neck,m.head,m.tuck,m.sink,m.up,m.step*.3,m.bend,m.pitch];if(last)now.forEach((x,i)=>most=Math.max(most,Math.abs(x-last![i])));last=now}
  assert(most>.002&&most<.045,`horse ${who} leaps by ${most} in one tick`)}
 q[0]=1090;q[Aid.Beat]=0;assert.equal(wrongs(q,[],steps.slice(0,3),25,1).length,0,'a leg over the fence is no kick')}
// On the way out after a clear round: a cob lets the tail swing low, a hot mare throws it up.
s[St.Tank]=.8;s[St.Trust]=.9;const out=(who:number)=>{const m=blank();s[0]=1300;afterwards(m,[{type:Happens.Finish,tick:1000}],s,1,5,0,styles[who].glad);return m.flag}
assert(out(5)>2*out(4)&&out(2)>out(0)&&out(0)>out(4),'they are all glad alike')
// The horses of a career: one main way each, the same every time, all five among a hundred, and hot ones do not sulk.
const kinds=['pins','toss','rush','sulk','lash'] as const,count:Record<string,number>={}
for(let i=0;i<200;i++){const a=styleOf(neutral,i),b=styleOf(neutral,i);assert.deepEqual(a,b);const k=kinds.filter(k=>a[k]===1);assert.equal(k.length,1);count[k[0]]=(count[k[0]]??0)+1}
assert(kinds.every(k=>count[k]>10),JSON.stringify(count))
const hot=Array.from({length:200},(_,i)=>styleOf({...neutral,temper:95},i)),cold=Array.from({length:200},(_,i)=>styleOf({...neutral,temper:8},i)),share=(l:typeof hot,k:'toss'|'sulk')=>l.filter(q=>q[k]===1).length
assert(share(hot,'toss')>2*share(cold,'toss')&&share(cold,'sulk')>2*share(hot,'sulk'))
console.log('Six ways to take it',JSON.stringify(count))
