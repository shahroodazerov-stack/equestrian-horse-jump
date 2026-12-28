// What lies round a show: every place has a world of its own, greets with one sound that is
// known from there, and keeps still while nobody in the stand dares to speak.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {trails} from '../../content/country'
import {lessons} from '../../content/lessons'
import {coursesAt,stops,visit} from '../../content/circuit'
import {acoustic} from '../../web/reflections'
import {placeOf} from '../../web/sound/place'
import {stir,burst} from '../../web/sound/ovation'
import {openness} from '../../web/impacts'
import {aroundOf,eventsOf,greeting,halls,holds,isEvent,lands,worldOf,worlds} from '../../web/sound/world'
const has=(p:string)=>Object.keys((JSON.parse(readFileSync(`public/sound/${p}.json`,'utf8')) as {takes:object}).takes).map(k=>k.replace(/-\d+$/,'')),pack=has('world'),all=new Set([...pack,...has('nature')])
for(const [id,w] of [...Object.entries(worlds),...Object.entries(halls),...Object.entries(lands)]){
 assert.ok(!w.greet||all.has(w.greet),`${id}: ${w.greet}`);for(const [b] of w.beds??[])assert.equal([...pack,...has('nature')].filter(x=>x===b).length,2,`${id}: ${b}`)
 // One event of a kind lasts up to twenty seconds. They must not follow each other all day.
 for(const [e,every,pan] of w.events??[])assert.ok(pack.includes(e)&&every>40&&Math.abs(pan)<=.8,`${id}: ${e}`)
}
const seen=new Map<string,string>()
for(const [site,stop] of stops.entries()){
 const c=visit(coursesAt(site)[0],site,0,stop.sand),w=worldOf(c);assert.ok(w,stop.city+' sounds like nowhere')
 const own=JSON.stringify(w);assert.ok(!seen.has(own),`${stop.city} sounds like ${seen.get(own)}`);seen.set(own,stop.city)
 assert.ok(c.night||stop.hall||greeting(c),stop.city);for(const l of aroundOf(c))assert.ok(l.db<=-50,`${stop.city}: ${l.bed} is louder than the people`)
 // The same five minutes in one piece and picture by picture.
 const once=eventsOf(c,0,300),bit=[...Array(3000).keys()].flatMap(k=>eventsOf(c,k/10,(k+1)/10)),key=(x:{at:number,sound:string})=>x.at.toFixed(4)+x.sound
 assert.deepEqual(bit.map(key).sort(),once.map(key).sort());assert.ok(once.length<26,stop.city+' '+once.length);assert.ok(once.every(x=>x.at>14&&x.db<=-37&&Math.abs(x.pan)<=.9))
}
for(const c of trails)assert.ok(greeting(c)&&worldOf(c),c.id)
assert.equal(worldOf(lessons[0]),undefined,'At home it is the yard')
// A hall sounds for seconds, and the one of Paris longest.
const at=(city:string)=>{const i=stops.findIndex(s=>s.city===city);return visit(coursesAt(i)[0],i,0,stops[i].sand)}
assert.ok(acoustic(at('Paris')).decay>acoustic(at('Geneva')).decay+1&&acoustic(at('New York')).decay===0)
assert.ok(greeting(at('Paris'))!.inside&&!greeting(at('Geneva'))!.inside&&isEvent('ferry')&&!isEvent('gull'))
// Clear, and only the last fence to go: nobody speaks, and no ship either.
{const c=at('Paris'),s=new Float32Array(192),last=c.g.findLastIndex(g=>g.k&&!g.alt);s[0]=9000;s[24]=last;s[30]=last-1;s[4]=6;assert.ok(holds(s,c));s[27]=8;assert.ok(!holds(s,c));s[27]=0;s[24]=1;s[30]=0;assert.ok(!holds(s,c))}
// Each fence of a clear round is answered a little louder than the one before it, and the last one breaks it all.
{
 const p=placeOf(at('Paris')),power=(l:{group:string,db:number}[])=>10*Math.log10(l.reduce((n,x)=>n+(x.group==='roar'||x.group==='clap'?10**(x.db/10):0),0)),steps=[0,.25,.5,.75,1].map(f=>power(stir(f,p,77)))
 for(const [i,v] of steps.entries())if(i)assert.ok(v>steps[i-1]+1,steps.join(' '));assert.ok(power(burst(true,p,77))>steps[4]+4);for(const f of [0,.5,1])for(const x of stir(f,p,5))assert.ok(x.at+x.long<2.4,'They still shout at the next fence')
}
console.log('world ok,',seen.size,'places,',new Set(pack).size,'sounds')
// Across the country the hooves step back between two fences and are there again in time.
{
 const step=(q:number)=>openness(q,30-q),all=Array.from({length:300},(_,i)=>step(i/10))
 assert.equal(all[0],0);assert.equal(all[150],1);assert.ok(openness(20,4)>.9&&openness(20,2)<.05&&openness(1,20)===0)
 for(let i=1;i<300;i++)assert.ok(Math.abs(all[i]-all[i-1])<.08,'It comes and goes without a jump')
}
