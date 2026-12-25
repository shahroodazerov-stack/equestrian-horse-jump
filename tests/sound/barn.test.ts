// The yard lives by itself: work in the morning, birds of the season, an owl at night, and
// never the same quarter of a minute over and over again.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {bedsOf,birdsOf,dark,scene,soundsOf,workAt,type Day,type Where} from '../../web/sound/barn'
const has=new Set(['stand','horse','hooves','nature','world','flight'].flatMap(p=>Object.keys((JSON.parse(readFileSync(`public/sound/${p}.json`,'utf8')) as {takes:object}).takes).map(k=>k.replace(/-\d+$/,''))))
const places:Where[]=['box','show','school','yard','field'],work=new Set(['sweep','latch','bucket','hammer','tractor','road','neigh']),day=(at:number,week=24,wet=0):Day=>({at,week,wet})
for(const w of places)for(const at of [7.6,9.2,11.8,16.6,18.4,20.7,22.4,3])for(let week=0;week<52;week+=3)for(const wet of [0,.8]){
 const d=day(at,week,wet),all=soundsOf(w,d,0,240)
 for(const q of all){assert.ok(q.sound==='stamp'||has.has(q.sound),q.sound);assert.ok(q.at>=0&&q.at<240&&q.db<-25&&q.db>-65&&Math.abs(q.pan)<=1&&q.take>=0&&q.rate>.7&&q.rate<1.2,JSON.stringify(q))}
 for(const b of bedsOf(w,d))assert.ok(b.bed==='hay'||has.has(b.bed),b.bed)
 // Asked picture by picture it is the same yard, with nothing twice and nothing missing.
 const key=(l:typeof all)=>l.map(q=>q.at.toFixed(3)+q.sound).sort(),bits:typeof all=[];for(let t=0;t<240;t+=7.3)bits.push(...soundsOf(w,d,t,Math.min(240,t+7.3)));assert.deepEqual(key(bits),key(all))
 // At night nobody works, and no bird of the day sings.
 if(dark(d)){assert.ok(!all.some(q=>work.has(q.sound)||birdsOf(d).includes(q.sound as never)));assert.equal(all.some(q=>q.sound==='owl'),w!=='show'&&!wet)}
}
// Nobody waits long in the barn by day before something happens, and one minute is not the next.
for(let week=0;week<52;week++)for(const at of [7.6,11.8,17]){
 const d=day(at,week),all=soundsOf('box',d,0,300).sort((a,b)=>a.at-b.at);assert.ok(all[0].at<7,`week ${week} begins after ${all[0].at}`)
 for(let i=1;i<all.length;i++)assert.ok(all[i].at-all[i-1].at<16);assert.notEqual(workAt(0,'box',d),'none')
 assert.ok(new Set(all.map(q=>q.sound)).size>=8);for(let n=0;n<8;n++){const a=workAt(n,'box',d);assert.ok(a==='none'||a!==workAt(n+1,'box',d))}
}
// The swallows are gone in winter, and rain sends the birds into the leaves.
const count=(d:Day,s:(q:string)=>boolean)=>soundsOf('field',d,0,600).filter(q=>s(q.sound)).length
assert.ok(!birdsOf(day(10,3)).includes('swallow')&&birdsOf(day(10,28)).includes('swallow'))
assert.ok(count(day(10),q=>birdsOf(day(10)).includes(q as never))>2*count(day(10,24,.8),q=>birdsOf(day(10)).includes(q as never)))
// Through the boards the high tones stay outside, and rain on the field is not rain on tiles.
assert.ok(soundsOf('box',day(9),0,scene).every(q=>q.cut<=9000));assert.ok(bedsOf('field',day(9,24,.8)).some(b=>b.bed==='rain')&&!bedsOf('box',day(9,24,.8)).some(b=>b.bed==='rain'))
// A horse that is led past comes from one side and goes to the other, in four beats.
{
 let seen=0;for(let week=0;week<30;week++)for(let n=0;n<4;n++){const d=day(9,week);if(workAt(n,'box',d)!=='past')continue;seen++;const f=soundsOf('box',d,n*scene,n*scene+20).filter(q=>q.sound==='road').sort((a,b)=>a.at-b.at)
  assert.ok(f.length>40&&f[0].pan*f[f.length-1].pan<0&&f[22].db>f[0].db+8);for(let i=1;i<f.length;i++)assert.ok(f[i].at-f[i-1].at>.2&&f[i].at-f[i-1].at<.4)}
 assert.ok(seen>5)
}
console.log('The barn lives')
