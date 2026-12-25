// The packs in public/sound, loaded by web/sound/pack.ts in a real browser:
// every take is there, starts at its attack, ends in silence and is as loud as
// the index says. No server is needed. CHROMIUM names another browser.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {chromium} from 'playwright'
import {transformWithEsbuild} from 'vite'
const packs=['rail','hooves','crowd','stand','horse','moments','menu','nature','world','sights','flight'],file=k=>`public/sound/${k}.${k==='stand'||k==='nature'||k==='world'||k==='sights'||k==='flight'?'mp3':'flac'}`,index=Object.fromEntries(packs.map(k=>[k,JSON.parse(readFileSync(`public/sound/${k}.json`,'utf8'))]))
const weight=(...of)=>of.reduce((n,k)=>n+statSync(file(k)).size,0),bytes=weight(...packs)
assert.ok(weight('rail','hooves','crowd','stand','horse')<8e6&&weight('moments','menu')<1.5e6&&weight('nature')<4.6e6&&weight('world')<2.9e6&&weight('sights')<1.2e6&&weight('flight')<4e5)
const {code}=await transformWithEsbuild(readFileSync('web/sound/pack.ts','utf8'),'pack.ts')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/opt/pw-browsers/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage();let missing=''
 await page.route('**/*',r=>{
  const file=new URL(r.request().url()).pathname.slice(1)
  if(file==='page')return r.fulfill({contentType:'text/html',body:'<!doctype html>'})
  if(file==='pack.js')return r.fulfill({contentType:'text/javascript',body:code})
  if(file===missing||!file.startsWith('sound/'))return r.fulfill({status:404,body:''})
  return r.fulfill({body:readFileSync('public/'+file)})
 })
 await page.goto('http://sound.test/page')
 const load=names=>page.evaluate(async names=>{
  const {Packs}=await import('/pack.js'),p=new Packs();await p.load('/sound/')
  return names.map(id=>{
   const cut=id.lastIndexOf('-'),t=p.take(id.slice(0,cut),+id.slice(cut+1));if(!t)return null
   const x=t.buffer.getChannelData(0),env=new Float32Array(x.length);let top=0,sum=0,step=0
   for(let i=0;i<x.length;i++){sum+=x[i]*x[i]-(i>=44?x[i-44]*x[i-44]:0);env[i]=Math.sqrt(Math.max(0,sum)/44);top=Math.max(top,Math.abs(x[i]));if(i)step=Math.max(step,Math.abs(x[i]-x[i-1]))}
   const high=env.reduce((a,b)=>Math.max(a,b)),onset=env.findIndex(v=>v>high*.1)/t.buffer.sampleRate
   return {rate:t.buffer.sampleRate,seconds:t.buffer.duration,first:x[0],last:x.at(-1),top,step,onset,loud:t.loud,finite:x.every(Number.isFinite)}
  })
 },names)
 const loops=['stream','falls','surf','leaves','cicadas','insects','summer','rain','drum','harbour','city','nave','masts','cowbells','crickets','flock','steam','gust','herd'],nature=new Set(Object.keys({...index.nature.takes,...index.flight.takes,...index.world.takes,...index.sights.takes}).map(k=>k.slice(0,k.lastIndexOf('-'))))
 const swells=[...nature,'draw','gasp','groan','mass','rub','rollgrass','rollsand','open','hall','few','kids','far','clap','some','one','roar','ooh','bark','flag','neigh','puff','blow','snort','grunt','creak','ring','iron','brush','drag','huff','scrape','scrapesand','skid','skidsand','heave','slide','page','paper','back']
 const names=packs.flatMap(k=>Object.keys(index[k].takes)),got=await load(names),worst={}
 names.forEach((id,i)=>{
  const t=got[i],pack=index[packs.find(k=>index[k].takes[id])],group=id.slice(0,id.lastIndexOf('-'))
  assert.ok(t,'Missing '+id);assert.equal(t.rate,pack.rate)
  assert.ok(Math.abs(t.seconds-pack.takes[id].len)<2/t.rate,id);assert.ok(t.finite&&t.top>.05&&t.top<=1,id)
  // The mp3 smears a clap by a few milliseconds. The stand is always faded in.
  const edge=group==='one'?.006:.003
  // What plays round and round has no silence at its ends: they fit each other instead.
  if(loops.includes(group)){assert.ok(Math.abs(t.first-t.last)<=t.step,id+' has a seam');return}
  assert.ok(Math.abs(t.first)<edge&&Math.abs(t.last)<edge,id+' does not begin and end in silence');assert.equal(t.loud,pack.takes[id].loud)
  // A crowd swells, a breath begins softly, leather and rings stir and a rub slides. Everything else is a
  // blow and has to sound on the tick it is asked for.
  if(!swells.includes(group))assert.ok(t.onset<.004,`${id} is ${(t.onset*1000).toFixed(1)} ms late`)
  // The menus answer a hand: 30 ms from the call to the ear, the soft ones too.
  if(index.menu.takes[id])assert.ok(t.onset<.026,`${id} is ${(t.onset*1000).toFixed(1)} ms late`)
  worst[group]=Math.max(worst[group]??0,+(t.onset*1000).toFixed(1))
 })
 const count=g=>names.filter(n=>n.startsWith(g+'-')).length
 for(const g of ['rub','knock','rattle','loose','fallgrass','fallsand','clash','hopgrass','hopsand','gasp','groan'])assert.ok(count(g)>=8,'Too few of '+g)
 for(const g of ['turf','sand','wet','water','wood','road'])assert.equal(count(g),16)
 for(const [g,n] of Object.entries({open:4,hall:3,few:3,kids:2,far:2,clap:7,some:7,one:12,roar:6,ooh:8,bark:5,flag:4,neigh:3,puff:28,blow:6,snort:6,grunt:6,creak:14,ring:14,iron:6,brush:14,drag:14,huff:8,scrape:8,scrapesand:8,skid:6,skidsand:6,fallen:5,fallensand:5,swing:12,heave:8,thud:10,slide:6,press:6,page:5,paper:6,back:5}))assert.equal(count(g),n,g)
 // One pack that does not arrive leaves the others as they are.
 missing='sound/crowd.flac'
 const rest=await load(['gasp-0','knock-0','turf-0']);assert.equal(rest[0],null);assert.ok(rest[1]&&rest[2])
 console.log({takes:names.length,bytes,'latest onset in ms':worst})
}finally{await browser.close()}
