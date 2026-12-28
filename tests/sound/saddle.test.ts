// What one hears from the saddle. Three beats of the canter that are not alike, air that goes out and in with
// the stride, and a horse who pulls: straps that carry weight at every stride, and a hard short breath. All of
// it is over as soon as the hand gives.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {St} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {Impacts,type Hit} from '../../web/impacts'
import {coreFile,newest} from '../../web/riding-core'
import {doubtOf} from '../../web/ride/doubt'
import {Run} from '../../web/run'
import {layers} from '../../web/sound/layers'
import {Takes} from '../../web/sound/takes'
const c=visit(coursesAt(5)[0],5,0,stops[5].sand),version=newest(c.mode),core=new WebAssembly.Module(readFileSync('public/'+coreFile(version)))
const run=new Run(core,c,0,0,0,0,undefined,{version,mount:neutral,ground:{grip:1,deep:0,seed:4}}),man=new Rider(c,skills.good,4),fx=new Impacts(),s=run.s,takes=new Takes()
type Heard={h:Hit,at:number,pull:number,canter:boolean,air:boolean,since:number,left:number}
const all:Heard[]=[];let landed=-1e9
while(!run.finished&&s[0]<120*32){
 // Both hands are shut twice, for three seconds and for four.
 const m=[...man.ride(s)] as unknown as Parameters<Run['step']>[0],t=s[0]/120;if(t>8&&t<11||t>17&&t<21)m[3]=1
 run.step(m,e=>{if(e.type===12)landed=e.tick;fx.event(e,c,s)});fx.step(c,s,run.rails)
 for(const h of fx.hits.splice(0))all.push({h,at:s[0]/120,pull:s[St.Against],canter:s[6]===3,air:s[19]>=0,since:s[0]-landed,left:s[St.Left]})
}
const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length,db=(v:number)=>20*Math.log10(v)
// The beats.
{
 const feet=(n:number)=>all.filter(q=>q.h.beat===n&&!q.h.how&&q.since>90),[one,two,three]=[1,2,3].map(n=>feet(n)),level=[one,two,three].map(l=>db(mean(l.map(q=>q.h.level))))
 console.log('The three beats:',one.length,two.length,three.length,'at',level.map(v=>v.toFixed(1)).join(', '),'dB');assert.ok(one.length>30&&three.length>30&&two.length>one.length*1.5)
 assert.ok(level[2]>level[1]+2.5,'the leading foreleg is the clear one')
 // One is deep and has no edge, the last is open, and the middle has neither.
 const first=one.filter(q=>layers(q.h,takes).some(l=>l.group==='thud'&&l.cut!<=420)).length/one.length,edge=(l:Heard[])=>mean(l.map(q=>layers(q.h,takes)[0].cut??9000))
 assert.ok(first>.8,'a drum under the hind foot: '+first);assert.ok(edge(one)<3000&&edge(three)>edge(one)*1.8)
}
// The air.
{
 const out=all.filter(q=>q.h.kind==='breath'&&(!q.h.how||q.h.how==='huff')&&q.canter),into=all.filter(q=>q.h.how==='draw');console.log('Breaths out and in:',out.length,into.length);assert.ok(into.length>out.length*.55&&into.length<=out.length*1.1)
 assert.ok(into.every(q=>!q.air&&!(q.left>=0&&q.left<.7)),'he holds it before the fence and in the air')
 // A horse that doubts puffs at once, in the middle of a breath too: only the quiet breaths wait for each other.
 for(const q of into){const was=out.filter(o=>o.at<q.at).at(-1),next=out.find(o=>o.at>q.at);if(was)assert.ok(q.at-was.at>.16,'in while it still goes out');if(next&&next.at-q.at<1&&next.h.how!=='huff')assert.ok(next.at-q.at>.13,'and out while it goes in')}
 assert.ok(db(mean(out.map(q=>q.h.level)))>db(mean(into.map(q=>q.h.level)))+2,'out is the louder one')
}
// The pull.
{
 const strained=all.filter(q=>q.h.how==='strain'),soft=strained.filter(q=>q.at>13&&q.at<17),hard=strained.filter(q=>q.pull>.5),huffs=all.filter(q=>q.h.how==='huff'&&q.pull>.5).length
 console.log('Straps that strain:',strained.length,'of them against a closed hand',hard.length,'and with a soft one',soft.length,'. Hard breaths:',huffs)
 assert.ok(hard.length>=5&&huffs>=4);assert.ok(!soft.some(q=>q.h.level>.03),'a soft hand is quiet')
 assert.ok(mean(hard.map(q=>q.h.level))>.04);assert.ok(!all.some(q=>q.h.how==='huff'&&q.at>13&&q.at<16.5&&q.pull===0&&!q.h.level),'and he forgets it')
}
// A horse that is not brave, under somebody who only holds the pace. He says that he does not want to go there, and
// there is time to hear it. Which round has such a refusal depends on the courses, so it looks for one.
{
 const mount=Object.fromEntries(Object.entries(neutral).map(([k,v])=>[k,/courage|scope|trust|bold|care/i.test(k)?0:v])) as unknown as typeof neutral;let found=0,told=0,false_=0
 for(const site of [5,1,8,2,0,3,4])for(const seed of [2,3,1]){
  if(found>1)break
  const c=visit(coursesAt(site)[0],site,0,stops[site].sand),run=new Run(core,c,0,0,0,0,undefined,{version,mount,ground:{grip:1,deep:0,seed}}),man=new Rider(c,skills.pace,seed),fx=new Impacts(),s=run.s;let from=-1,said=-1
  while(!run.finished&&s[0]<120*90){
   run.step(man.ride(s),e=>{fx.event(e,c,s);if(e.type===7&&from>=0&&s[0]-from>40){found++;assert.ok(said>=0&&said-from<=20,'he says it as soon as he thinks it');assert.ok(s[0]-said>30,'in time');console.log('A no at',(s[0]/120).toFixed(2),'was heard',((s[0]-said)/120).toFixed(2),'s before')}})
   fx.step(c,s,run.rails);const huff=fx.hits.splice(0).some(h=>h.how==='huff'&&h.level>.04)
   const no=doubtOf(s) // of the fence that is his turn, not of one that he only has in sight
   if(no>.1&&s[19]<0){if(from<0)from=s[0];if(huff&&said<0){said=s[0];told++}}else if(no<.03){from=said=-1}
  }
 }
 assert.ok(found>0,'nobody refused')
}
// A canter that dies: the drum under the hind foot goes and the third beat is not the clear one any more.
{
 const foot=(limb:number,fades:number)=>{const fx=new Impacts(),s=new Float32Array(192);s[0]=500;s[4]=5;s[6]=3;s[8]=1;s[11]=.6;s[15]=1<<limb;s[19]=-1;s[St.Left]=-1;s[St.Impulsion]=.6;s[St.Tank]=1;s[St.Fades]=fades;fx.event({tick:500,type:1,index:0,value:5,limb,plane:0,u:0,v:0},c,s);return fx.hits[0]}
 const [push,flat]=[0,1].map(f=>foot(0,f)),[clear,dead]=[0,1].map(f=>foot(3,f));assert.ok(push.beat===1&&push.deep!>.2&&!flat.deep&&flat.level<push.level*.7);assert.ok(clear.beat===3&&(clear.dull??0)<.35&&dead.dull!>.5&&dead.level<clear.level*.7)
}
