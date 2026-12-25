// Your trainer aloud. What the page can show in the saddle is asked of the lessons
// themselves, and for each of it she has something to say. And she says it as a person
// would: once, not over somebody else, and at once if it is about this stride.
import {strict as assert} from 'node:assert'
import {existsSync,readFileSync} from 'node:fs'
import {afterStop,counted,eased,heavy,heavyRound,lent,lines,noLeg,noRein,offMiddle,powerless,pulled,straightOn,wrong,type View} from '../../web/interface/lesson-words'
import {sentences} from '../../web/interface/trainer'
import {homeRide,skills,type Miss} from '../../content/exercises'
import {sayTry} from '../../web/training/words'
import {after,aloud,closing,hers,script,words} from '../../web/show/trainer/words'
import {Trainer} from '../../web/show/trainer/voice'
import {Shelf} from '../../web/show/voice/shelf'
import {dice} from '../../content/people'

// Everything the page can say.
const page=new Set<string>(),r=dice('what the page can say'),pick=<T>(l:readonly T[])=>l[Math.floor(r()*l.length)],put=(l:string|{now:string}|{stay:string})=>{const t=typeof l==='string'?l:'now' in l?l.now:l.stay;if(t)page.add(t)}
for(let i=0;i<200000;i++){
 const v:View={horse:pick(['Orion','Thalia']),legs:r()<.5,fell:r()<.2,look:pick(['Drag with the mouse to look around.','The right stick looks around.','Drag to look around.']),gait:pick([0,1,2,3]),canter:r()<.8,in:r()*6,started:r()<.8,next:pick([1,2,3,4,5,6,7,8]),last:pick([3,5,6,7]),
  strides:r()<.4?Infinity:r()*18,landed:r()*6,turn:pick([-1,0,0,1] as const),far:r()*30,fit:pick([-1,0,0,1] as const),beats:pick([0,1,2,3,5,9]),idle:r()*4,missed:r()<.1,power:r(),balance:.5+.5*r(),against:r()*.6,took:r()<.6?0:r(),gave:r()*5,
  ahead:pick([-1,0,1] as const),round:r()<.2?undefined:{leg:r()<.4?0:r(),both:r(),rein:r(),pull:r()},over:r()*2-1,rest:r()*30,both:r()<.6,turned:r()<.2}
 put(lines[Math.floor(r()*lines.length)](v))
}
for(const why of ['past','order','lost','turn','landing','balance','impulsion','behind','ahead','mouth','line','angle','slow','spread','fast','heat','deep','long','sight','trust','none'] as const)for(const way of [-1,0,1] as const)for(const side of [-.9,.9])for(const off of [undefined,.34])put(wrong({off,side} as never,why,'3','Orion',way))
put(offMiddle({side:.9,fence:'2'} as never));put(powerless());put(heavy(true));put(heavy(false));put(afterStop())
for(const way of [-1,1]){put(noLeg(way));put(straightOn(way));put(noRein(way));put(heavyRound(way,'3'));put(pulled(way))}
for(const f of [...Object.values(lent),...Object.values(eased)])put(f('Orion'))
for(const [n,m] of [[7,6],[5,6],[8,7],[6,7],[6,5]])put(counted(n,m))
for(const skill of skills){const c=homeRide(skill);for(const right of [true,false])for(const miss of ['wide','flat','short','long','left','ahead','hand','wet','rail','stop'] as Miss[])for(const value of right?[5]:[.6,5])put(sayTry(c,{side:2,right,miss,value} as never)??'')}
const silent=[...page].filter(t=>!aloud(t))
// Whoever changes a sentence on the page does not have to record one the same day. But
// she must not fall silent bit by bit.
if(silent.length)console.log('only read:',silent.join(' | '))
assert.ok(silent.length<=page.size*.05,`${silent.length} of ${page.size} sentences of the lessons are only read`)
const used=new Set([...page].flatMap(t=>aloud(t)?.key??[]));assert.ok(used.size>70,String(used.size))
// What the page no longer shows, nobody has to record.
const idle=words.filter(w=>![...used].some(k=>k.startsWith(w.on))&&!/^[*] \w+ (?:takes|jumps|does|keeps)|^You ride/.test(w.on)).map(w=>w.on);if(idle.length)console.log('never on the page:',idle.join(' | '))
for(const s of sentences)assert.ok(closing(s.id),`after the round: ${s.id}`)
for(const k of Object.keys(after))assert.ok(/^lesson[0-8]$|^fallen$/.test(k)||sentences.some(s=>s.id===k||s.id.replace(/\d+$/,'')===k),`nobody asks for ${k}`)
for(let n=0;n<lines.length;n++)assert.ok(closing('lesson'+n))

// How she talks: no signs that only an eye can read, no name, no metres.
const all=script();assert.equal(new Set(all.map(q=>q.text)).size,all.length)
for(const {text} of all){assert.ok(/^[A-Z][^!…–—{}*#\d]*[.?]$/.test(text),text);assert.ok(text.split(' ').length<22,text);assert.ok(!/\b(?:it is|that is|do not|you are|he is)\b/i.test(text),`nobody talks like this: ${text}`)}
assert.equal(aloud('Straight on. Look for 4')!.say[0],'Straight on, and look for number four.');assert.equal(aloud('6 strides, as asked.')!.say[0],'Six strides, that’s what I asked for.')
assert.ok(aloud('Let go. Orion leans on you')!.now&&!aloud('Hands still.')!.now);assert.equal(aloud('Something new.'),undefined)

// When she talks.
let t=100;const heard:string[]=[],clips=new Map<string,string>();let busy=false,mare=false,side:{pan:{value:number}}|undefined
const param=()=>({value:0,setTargetAtTime(v:number){this.value=v}}),node=()=>({connect(q:unknown){return q},disconnect(){},start(){},stop(){},buffer:undefined as unknown,onended:null,gain:param(),pan:param(),frequency:param(),Q:param()})
const a={get currentTime(){return t},state:'running',createGain:node,createBiquadFilter:node,createStereoPanner(){return side=node()},createBufferSource(){const n=node();return Object.defineProperty(n,'buffer',{set(b:string){heard.push(b)}})}} as unknown as AudioContext
const shelf={find:(_:string,[s]:readonly string[])=>{clips.set(s,s);return [{at:0,clip:{seconds:1.5,text:s}}]},read:(c:{text:string})=>({then(f:(b:string)=>void){f(c.text)}})} as never
const make=()=>{heard.length=0;return new Trainer(shelf,{a,voice:node() as never,under(){}},()=>true,()=>busy,()=>mare,()=>t)}
const show=(m:Trainer,text:string,seconds:number)=>{for(let k=0;k<seconds*20;k++){m.hear(text);t+=.05}}
let m=make();show(m,'Hands still.',6);assert.equal(heard.length,1,'once, however long it stands there')
show(m,'',4);show(m,'Hands still.',3);assert.equal(heard.length,2);show(m,'',.5);show(m,'Hands still.',1);assert.equal(heard.length,2,'not again so soon')
// The same thing in other words.
m=make();for(let k=0;k<3;k++){show(m,'{up} Canter.',2);show(m,'',9)}assert.equal(new Set(heard).size,3)
// One after the other, and what is about this stride at once.
m=make();show(m,'Look at the middle of the fence.',.5);show(m,'Through the flags.',.5);assert.equal(heard.length,1);show(m,'Through the flags.',1);assert.equal(heard.length,2)
m=make();show(m,'Look at the middle of the fence.',.5);show(m,'And let go.',.1);assert.equal(heard.length,2)
// With half a second to go she ends her sentence first.
m=make();show(m,'Look at the middle of the fence.',1);show(m,'And let go.',.3);assert.equal(heard.length,1);show(m,'And let go.',.4);assert.equal(heard.length,2)
// A sentence that has left the page while she was still speaking is not said late.
m=make();show(m,'Look at the middle of the fence.',.4);show(m,'Hands still.',.3);show(m,'',2);assert.equal(heard.length,1)
// She stands in the ring, and he rides round her while she speaks.
{let pan=-.6;heard.length=0;const w=new Trainer(shelf,{a,voice:node() as never,under(){}},()=>true,()=>false,()=>false,()=>t,()=>({pan,db:-3,cut:7000}));show(w,'Hands still.',.4);assert.equal(side!.pan.value,-.6);pan=.4;show(w,'Hands still.',.4);assert.equal(side!.pan.value,.4)}
// The others first.
m=make();busy=true;show(m,'Hands still.',1);assert.equal(heard.length,0);busy=false;show(m,'Hands still.',.2);assert.equal(heard.length,1)
// A mare is a she, whatever the page says.
assert.equal(hers('He’s heavy in his neck. Take him back, he’ll wait by himself.'),'She’s heavy in her neck. Take her back, she’ll wait by herself.');assert.ok(aloud('Thalia jumps alone.')&&aloud('Thalia does it alone.')===undefined)
m=make();mare=true;show(m,'Thalia jumps alone',.2);assert.deepEqual(heard,['See, she jumps by herself.']);mare=false

const list='public/sound/voice/index.json'
if(existsSync(list)){const s=new Shelf();s.fill(JSON.parse(readFileSync(list,'utf8')));const n=all.filter(q=>s.find('trainer',[q.text])).length;console.log(n,'of',all.length,'recorded')}
console.log('trainer ok,',page.size,'sentences on the page,',words.length,'rows,',all.length,'to record')
