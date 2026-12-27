// Ratings: a higher value wins more of exactly the thing it is named after, for
// riders, for horses and for you. Your own horses are ridden in ratings-jump and ratings-hand. Run: npx tsx tests/career/ratings.test.ts
import {strict as ok} from 'node:assert'
import {dice} from '../../content/people'
import {calendar,opening,places} from '../../content/season-plan'
import {recordOf} from '../../content/horse'
import * as T from '../../content/season-ratings'
import {classes,courseOf} from '../../web/contest'
import {natureOf,natures,people,round,type Mount,type Rival,type Sheet,type Task} from '../../web/rivals'
import * as K from '../../web/career'
import {keep,lifeOf} from '../../web/yard/record'
import {moment} from '../../web/yard/life'
import * as R from '../../web/career/ratings'
import type {Round} from '../../web/career/facts'

const shows=calendar(2).filter(s=>!places[s.place].land),langs=['en'] as const
const who=(more:Partial<Rival>={}):Rival=>({id:1,n:'A',t:'BEL',b:38,s:60,q:0,k:0,g:0,f:0,h:[],w:0,m:[0,0,0],p:[],...more}),beast=(z:number,i=0):Mount=>['Beast '+i,10,z]
type Sum={rails:number,late:number,stops:number,out:number,time:number,clear:number,n:number}
// The same classes for both sides, each round with the same dice.
function ride(q:Rival,h:(i:number)=>Mount,o:{big?:boolean,way?:Task['way'],tall?:number,kind?:string}={},n=2400):Sum{
 const out:Sum={rails:0,late:0,stops:0,out:0,time:0,clear:0,n},kind=o.kind??'jumpoff',list=shows.flatMap(s=>classes(s).filter(k=>k.kind===kind&&!k.back).map(k=>({s,k})))
 for(let i=0;i<n;i++){const {s,k}=list[i%list.length],c=courseOf(s,2,k,0),falls:Record<number,number>={},r:Sheet=round(q,h(i),{course:c,tall:o.tall??k.tall,way:o.way??'allowed',big:!!o.big,grass:false,build:0},dice(7,'rating',i),falls)
  for(const [at,m] of Object.entries(falls)){out.rails+=m;if(+at>c.g.length*.6)out.late+=m}
  out.out+=+!!r[2];out.stops+=+!!r[2]||+((r[0]/4)>Object.values(falls).reduce((a,b)=>a+b,0));out.time+=c.len/r[1];out.clear+=+(!r[0]&&!r[2])}
 return out
}
const even=(z:number)=>{for(let i=0;;i++){const m=beast(z,i),d=natureOf(m);if(natures.every(k=>Math.abs(d[k]-z)<4))return m}}
// --- Riders -------------------------------------------------------------------------
{
 const h=even(60),same=()=>h,rate=(q:Rival)=>R.rider(q)
 const a=who({s:45}),b=who({s:75});ok.ok(rate(b).precision>rate(a).precision&&ride(b,same).rails<ride(a,same).rails*.8,'Precision: fewer rails')
 const slow=who({q:-8}),fast=who({q:8});ok.ok(rate(fast).speed>rate(slow).speed);const [x,y]=[slow,fast].map(q=>ride(q,same,{way:'jumpoff'}));ok.ok(y.time>x.time*1.008&&y.rails===x.rails,'Speed: faster, and nothing else')
 const soft=who({k:-9}),cold=who({k:9});ok.ok(rate(cold).nerve>rate(soft).nerve);ok.deepEqual(ride(soft,same),ride(cold,same),'Nerve: nothing in a small class');ok.ok(ride(cold,same,{big:true}).rails<ride(soft,same,{big:true}).rails*.93,'and fewer rails in a big one')
 // Three quarters: 1676 stops against 2232 on the courses of today.
 const young=who({b:21}),old=who({b:52});ok.ok(rate(old).experience>rate(young).experience);const [p,q]=[young,old].map(z=>ride(z,same,{tall:145},24000));ok.ok(q.stops<p.stops*.78,`Experience: fewer stops, ${p.stops} and ${q.stops}`)
 // Over the whole list the overall number says who wins more.
 const w=people(3).riders,top=[...w].sort((m,n)=>R.rider(n).all-R.rider(m).all),part=(l:Rival[])=>l.reduce((n,z)=>n+ride(z,()=>z.h[0],{tall:140},40).clear,0)/l.length;ok.ok(part(top.slice(0,40))>part(top.slice(-40))*3)
 for(const z of w)for(const k of T.riderKeys)ok.ok(Number.isInteger(R.rider(z)[k])&&R.rider(z)[k]>0&&R.rider(z)[k]<100)
}
// --- Horses of the list ------------------------------------------------------------------
{
 const q=who(),pool=Array.from({length:1500},(_,i)=>beast(60,i)),by=(k:T.HorseKey)=>[...pool].sort((a,b)=>natureOf(a)[k]-natureOf(b)[k]),pair=(k:T.HorseKey,o={},n=5000)=>{const l=by(k),low=l.slice(0,150),high=l.slice(-150);return [ride(q,i=>low[i%150],o,n),ride(q,i=>high[i%150],o,n)] as const}
 for(const h of pool.slice(0,200))ok.ok(Math.abs(natures.reduce((n,k)=>n+natureOf(h)[k],0)/5-60)<3,'None is better than another of its number')
 {const [a,b]=pair('power',{tall:150});ok.ok(b.rails<a.rails*.9,'Power: high fences');const [c,d]=pair('power',{tall:110});ok.ok(a.rails-b.rails>3*(c.rails-d.rails),'and it hardly matters over low ones')}
 {const [a,b]=pair('care',{tall:115});ok.ok(b.rails<a.rails*.85,'Care: fewer rails at any height')}
 {const [a,b]=pair('courage',{tall:145},9000);ok.ok(b.stops<a.stops*.8,`Courage: fewer stops, ${a.stops} and ${b.stops}`)}
 {const [a,b]=pair('stamina',{tall:140});ok.ok(b.late/b.rails<a.late/a.rails*.9,'Stamina: the last fences')}
 {const [a,b]=pair('rideability',{way:'jumpoff'});ok.ok(b.time>a.time*1.004,'Rideability: shorter turns')}
}
for(let i=0;i<200;i++){const q=R.horseOf(recordOf({id:i,name:'A',look:i%6,sex:0,age:8,scope:125+i%8*5,grade:120},5));for(const k of [...T.horseKeys,'all'] as const)ok.ok(Number.isInteger(q[k])&&q[k]>0&&q[k]<100)}
// --- You ---------------------------------------------------------------------------------------
// Rounds of somebody whose numbers are known give those numbers back.
const written=(q:Rival,n:number,seed:number,tall=110+.45*q.s):Round[]=>{
 const out:Round[]=[],r=dice(seed,'you',q.s);while(out.length<n){const s=shows[Math.floor(r()*shows.length)],list=classes(s).filter(k=>['speed','clock','jumpoff','grandprix'].includes(k.kind)&&Math.abs(k.tall-tall)<13);if(!list.length)continue
  const k=list[Math.floor(r()*list.length)],stage=k.kind==='grandprix'&&r()<.3?1:0,c=courseOf(s,2,k,stage),falls:Record<number,number>={},[f,time,gone]=round(q,even(q.s),{course:c,tall:k.tall,way:stage?'jumpoff':k.kind==='speed'||k.kind==='clock'?'clock':'allowed',big:k.kind==='grandprix',grass:false,build:0},r,falls)
  out.push({k:'round',at:52+out.length,place:s.place,level:s.level,cls:k.kind,tall:k.tall,stage,h:1,fresh:100,end:gone?2:1,faults:f,time,limit:c.limit,...(Object.keys(falls).length?{rails:Object.keys(falls).map(i=>({n:c.g[+i].num,kind:'upright' as const}))}:{}),...(gone?{stops:[{n:3,kind:'oxer' as const}]}:{})})}
 return out
}
{
 let last={precision:0,speed:0};for(const s of [30,50,70,90]){let p=0,v=0;for(let i=0;i<30;i++){const y=R.yours(written(who({s,h:[]}),30,i));p+=y.precision/30;v+=y.speed/30}
  ok.ok(Math.abs(p-s)<9,`A rider of ${s} is read as ${p.toFixed(0)}`);ok.ok(p>last.precision+8&&v>last.speed+3);last={precision:p,speed:v}}
 // It moves with the last thirty rounds and with nothing before them.
 const good=written(who({s:92}),30,1,130),bad=written(who({s:20}),30,2,130);ok.deepEqual({...R.yours([...bad,...good]),experience:0,all:0},{...R.yours(good),experience:0,all:0});ok.ok(R.yours(good).all>R.yours(bad).all+20)
 const none=R.yours([]);ok.ok(none.rounds===0&&none.precision===45&&none.experience<6)
 // A sentence for every move, true for its direction.
 let said=0;const seen=new Set<string>();for(let i=0;i<60;i++){const l=written(who({s:40+i%5*12,b:20+i%4*12}),12+i%25,i+50),n=1+i%5,m=R.moved(l,n);if(!m)continue;said++;seen.add(m.why.k);ok.notEqual(m.from,m.to)
  const w=m.why;if(w.k==='rails'||w.k==='clean')ok.equal(w.k==='clean'?l.slice(-n).filter(q=>!q.faults).length:l.slice(-n).reduce((a,q)=>a+(q.rails?.length??0),0),w.n);if(w.k==='big'||w.k==='quick'||w.k==='home'||w.k==='clean')ok.ok(m.to>m.from)
  for(const g of langs){const t=T.whyMoved(w,g);ok.ok(t.length>8&&!/undefined|NaN|!|  /.test(t),t)}}
 ok.ok(said>45&&seen.size>4,said+' '+[...seen]);ok.equal(R.moved([],1),undefined)
}
for(const g of langs)for(const k of [...T.riderKeys,...T.horseKeys])ok.ok(T.ratingName[k][g]&&T.ratingAbout[k][g].endsWith('.'))
// --- The first horse of a career, in words ---------------------------------------------------
// The yard makes them, as in web/yard/feature.ts. The six in the row do not read alike, each is told by what sets it apart, and it stays short.
for(const seed of [5,77,4021,267369068,3166013349,...Array.from({length:60},(_,i)=>i*9973+1)]){
 const y={seed,week:opening,books:[]} as unknown as K.State,at=moment(1,opening),six=Array.from({length:6},(_,look)=>{const h=K.newHorse(1,look,1,{name:'A',age:8,grade:120,scope:150});return R.horseOf(keep(y,{...h},lifeOf(y,h,at),at).record!)}),said=six.map((_,i)=>R.plainly(six,i))
 ok.ok(new Set(said.map(q=>q.most+q.least)).size>=4,'Six horses to choose from: '+said.map(q=>q.most+' '+q.least))
 for(const [i,q] of said.entries()){ok.notEqual(q.most,q.least);ok.ok(six[i][q.most]>=six.reduce((n,r)=>n+r[q.most],0)/6,'More than the others');ok.ok(six[i][q.least]<=six.reduce((n,r)=>n+r[q.least],0)/6,'Less than the others')}
}
for(const k of T.horseKeys)for(const w of ['most','least'] as const){for(const g of langs)ok.ok(T.ratingPlain[k][w][g].endsWith('.'));ok.ok(T.ratingPlain[k][w].en.split(' ').length<=7,'Read in one look: '+T.ratingPlain[k][w].en)}
console.log('Every rating wins more of the thing it is named after')
