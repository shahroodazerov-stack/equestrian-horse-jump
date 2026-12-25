// The two at the microphone are heard on their moment or not at all. A sentence is
// cut when something happens, a jump in time silences it, and with recordings they
// say what has been recorded.
import {strict as assert} from 'node:assert'
import {readFileSync,existsSync} from 'node:fs'
import {comment,seconds,type Said,type Voice} from '../../web/show/commentary'
import {fromSingle} from '../../web/show/from-single'
import {field} from '../../web/show'
import {en} from '../../web/show/lines/en'
import {say as say_} from '../../web/show/lines/en/words'
import {read} from '../../web/show/moments'
import {keyOf,Shelf} from '../../web/show/voice/shelf'
import {Speaker} from '../../web/show/voice/speaker'
import {empty} from '../../web/sim'
import {again,klass} from './rides'

// tools/voice/keys.py names the files by the same sum.
assert.equal(keyOf('expert','Mare, so you can’t boss her about.').length,8);assert.notEqual(keyOf('expert','Clear.'),keyOf('caller','Clear.'))
const list='public/sound/voice/index.json'
if(existsSync(list)){
 const x=JSON.parse(readFileSync(list,'utf8')) as {packs:string[],list:[string,number,number,number,number][]},sizes=x.packs.map(p=>readFileSync('public/sound/voice/'+p).length)
 for(const [key,pack,at,size,h] of x.list)assert.ok(/^[0-9a-f]{8}$/.test(key)&&at+size<=sizes[pack]&&h>10&&h<1500,key)
 assert.equal(new Set(x.list.map(q=>q[0])).size,x.list.length);console.log(x.list.length,'recordings,',(sizes.reduce((a,b)=>a+b)/1e6).toFixed(1),'MB')
 // Each one is a sentence that somebody can say. One that nobody says any more is dead weight.
 const shelf=new Shelf();shelf.fill(x)
 const known=en.lines.flatMap(l=>l.text.split(' | ').map((t,i)=>[i%2?l.voice==='caller'?'expert':'caller':l.voice,t] as const)).filter(([,t])=>!t.includes('{')),have=known.filter(([v,t])=>shelf.find(v,[t])).length
 console.log('of',known.length,'sentences without a slot',have,'are recorded')
 // By how much somebody won: a result that has no recording is a result that nobody hears.
 for(let i=0;i<=300;i++)for(const key of ['up','leadBy'])for(const e of [',','.']){const t=say_(key,i/10,'gap',true,{}).replace(/^one seconds/i,'One second');assert.ok(shelf.find('caller',[t[0].toUpperCase()+t.slice(1)+e]),t+e+' is not recorded')}
}
// A desk with a clock and nothing else.
const node=()=>{const n:any={gain:{value:1,setTargetAtTime:(v:number)=>{n.faded=v},cancelScheduledValues(){},setValueAtTime(){}},connect:(x:any)=>x,disconnect(){},start(){n.on=true},stop(){n.on=false}};return n}
const made:any[]=[],ducks:number[]=[];let released=0
const a:any={currentTime:0,state:'running',createBufferSource:()=>{const n=node();made.push(n);return n},createGain:node}
const desk={a,voice:node(),under:(s:number)=>{ducks.push(s)},over:()=>{released++}}
const clip={pack:0,at:0,size:1,seconds:2},buffer={duration:2} as AudioBuffer,missing=new Set<string>()
let slow=false
const shelf={find:(_:Voice,t:readonly string[])=>t.some(x=>missing.has(x))?undefined:t.map((_,i)=>({clip,at:2*i})),read:()=>slow?new Promise<AudioBuffer>(()=>{}):Promise.resolve(buffer)}
const say=(at:number,text:string,more:Partial<Said>={}):Said=>({id:text,voice:'caller',text,at,until:at+240,group:'run',on:'clear',gate:1,...more})
const play=async(said:Said[],from:number,to:number,speaker=new Speaker(shelf,desk))=>{for(let t=from;t<to;t+=2){a.currentTime+=2/120;speaker.step(said.filter(s=>s.at<=t+1),t);await null;await null}return speaker}
{
 const said=[say(240,'One.'),say(600,'Two.')];await play(said,0,900);assert.equal(made.length,2);assert.deepEqual(ducks,[2,2])
 made.length=0;missing.add('Two.');await play(said,0,900);assert.equal(made.length,1,'what is not recorded is read');missing.clear()
 // The recording comes too late: its moment has gone.
 made.length=0;slow=true;await play([say(240,'Late.')],0,700);assert.equal(made.length,0);slow=false
 // A slow computer: a rail that is ready within half a second is still called, also
 // between two pictures, and after that it is only read. A remark may take longer.
 for(const [group,ticks,n] of [['rail',40,1],['rail',80,0],['run',80,1],['run',130,0]] as const){
  let ready=(_:AudioBuffer)=>{};made.length=0;const lazy=new Speaker({find:shelf.find,read:()=>new Promise<AudioBuffer>(f=>{ready=f})},desk),s=say(240,'Down.',{group})
  lazy.step([s],240);await null;lazy.step([s],240+ticks);ready(buffer);for(let i=0;i<9;i++)await null
  assert.equal(made.length,n,`${group} after ${ticks} ticks`)
  if(n){lazy.stop();const t=say(400,'Next.',{group});made.length=0;lazy.step([t],400);await null;lazy.stop();ready(buffer);for(let i=0;i<9;i++)await null;assert.equal(made.length,0,'nobody begins during a pause')}
 }
 // A remark lets the other one finish the last word. A rail does not.
 for(const [group,n] of [['run',1],['rail',2]] as const){
  made.length=0;const one=say(240,'And that is that.'),two=say(440,'Down.',{group}),speaker=await play([one,two],0,452);assert.equal(made.length,n,group)
  await play([one,two],452,520,speaker);assert.equal(made.length,2)
 }
}
// A sentence of three recordings: one after the other, and all of them stop at once.
{
 made.length=0;const s=say(240,'This is Thalia, a mare.',{pieces:['This is …','Thalia,','a mare.']}),speaker=await play([s],0,300);assert.equal(made.length,3);assert.ok(speaker.speaking)
 s.cut=true;s.until=310;await play([s],300,330,speaker);assert.ok(made.every(n=>!n.on));released=0
 const own=new Shelf(),key=(t:string,h:number):[string,number,number,number,number]=>[keyOf('caller',t),0,0,1,h];own.fill({packs:['a'],list:[key('This is …',60),key('Ana,',50),key('Lane.',60),key('68,',90),key('.42.',80),key('Time,',50)]})
 assert.deepEqual(own.find('caller',['This is …','Ana Lane.'])!.map(x=>+x.at.toFixed(2)),[0,.5,.9]);assert.equal(own.find('caller',['Time,','68.42.'])!.length,3);assert.equal(own.find('caller',['This is …','Thalia.']),undefined)
 assert.ok(Math.abs(own.spoken('caller',['This is …','Ana Lane.'])!-1.5)<.001)
 // Between two phrases there is a breath, longer after a full stop, and the man at the
 // loudspeakers takes the longest.
 for(const voice of ['caller','expert','ring'] as const){
  const two=new Shelf(),one=(t:string):[string,number,number,number,number]=>[keyOf(voice,t),0,0,1,100];two.fill({packs:['a'],list:['In third place,','That’s it.','Heller.'].map(one)})
  const [comma,stop]=['In third place,','That’s it.'].map(t=>two.find(voice,[t,'Heller.'])![1].at-1);assert.ok(comma>0&&stop>comma+.1&&stop<.5,`${voice}: ${comma}, ${stop}`)
 }
}
// Cut in the middle, and a jump back and forth.
{
 made.length=0;released=0;const s=say(240,'And round to the');const speaker=await play([s],0,300);assert.ok(speaker.speaking);s.cut=true;s.until=310;await play([s],300,330,speaker);assert.ok(!speaker.speaking&&released===1)
 made.length=0;const t=say(240,'Again.'),two=await play([t],0,400);assert.equal(made.length,1);await play([t],120,400,two);assert.equal(made.length,2,'a replay that goes back says it again')
 const three=await play([say(240,'Gone.')],0,260);three.step([say(240,'Gone.')],2000);assert.ok(!three.speaking)
}
// The words of a round, when only sentences without a slot are recorded: they keep
// talking, every sentence is as long as its recording, and nothing overlaps.
{
 const fixed=new Set(en.lines.flatMap(l=>l.text.split(' | ')).filter(t=>!t.includes('{'))),long=(v:Voice,[t,...more]:readonly string[])=>!more.length&&fixed.has(t)?+(seconds(t,en.pace)*(v==='caller'?.9:1.1)).toFixed(2):undefined
 let heard=0,read_=0,time=0,all=0
 for(const r of klass(1,0,8,5)){
  const m=read(again(r),empty).moments,s=fromSingle(r.c,r.horse,{name:'Robin Hale',team:'CAN',horse:'Thalia'},field(r.c,r.horse,1),'only')!,said=comment({...en,spoken:long},r.c,s,r.horse+3,m,undefined,9,8).said
  for(const [i,q] of said.entries()){
   const t=long(q.voice,q.pieces??[q.text]);if(t){heard++;time+=t;if(!q.cut)assert.equal(q.until-q.at,Math.round(t*120),q.text)}else read_++
   if(i)assert.ok(q.at>=said[i-1].until,`${q.text} over ${said[i-1].text}`)
  }
  all+=(m.at(-1)!.tick-m[0].tick)/120
 }
 console.log(heard,'heard and',read_,'only read, speech',Math.round(100*time/all)+'%');assert.ok(heard>4*read_&&time/all>.2)
}
console.log('voices ok')
