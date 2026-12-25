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
 for(const q of into){const was=out.filter(o=>o.at<q.at).at(-1),next=out.find(o=>o.at>q.at);if(was)assert.ok(q.at-was.at>.16,'in while it still goes out');if(next&&next.at-q.at<1)assert.ok(next.at-q.at>.13,'and out while it goes in')}
 assert.ok(db(mean(out.map(q=>q.h.level)))>db(mean(into.map(q=>q.h.level)))+2,'out is the louder one')
}
// The pull.
{
 const strained=all.filter(q=>q.h.how==='strain'),soft=strained.filter(q=>q.at>13&&q.at<17),hard=strained.filter(q=>q.pull>.5),huffs=all.filter(q=>q.h.how==='huff'&&q.pull>.5).length
 console.log('Straps that strain:',strained.length,'of them against a closed hand',hard.length,'and with a soft one',soft.length,'. Hard breaths:',huffs)
 assert.ok(hard.length>=5&&huffs>=4);assert.ok(!soft.some(q=>q.h.level>.03),'a soft hand is quiet')
 assert.ok(mean(hard.map(q=>q.h.level))>.04);assert.ok(!all.some(q=>q.h.how==='huff'&&q.at>13&&q.at<16.5&&q.pull===0&&!q.h.level),'and he forgets it')
}
