// The sounds of the menus one after another, through the desk of the game:
//
//   node tools/sound/touches.mjs OUT.wav
//
// Every take of every kind, and then a walk through the pages as a player does it.
// OUT.txt says what sounds when. A server on port 5181 has to run.
import {writeFileSync} from 'node:fs'
import {chromium} from 'playwright'
const [out]=process.argv.slice(2),browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/opt/pw-browsers/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage();page.on('pageerror',e=>console.error(String(e)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
 await page.goto('http://localhost:5181/blank')
 const {wav,text}=await page.evaluate(async()=>{
  const [{ArenaAudio},{defaults}]=await Promise.all(['web/audio','web/controls'].map(f=>import(`/${f}.ts`))),rate=44100
  const list=['slide','press','page','paper','back'].flatMap((k,i)=>Array.from({length:8},(_,n)=>[.5+i*5.6+n*.62,k]))
  // Down a list, press, a page of leather, on, press, paper, and back twice.
  let t=29;for(const [k,wait] of [['slide',.35],['slide',.3],['slide',.22],['slide',.5],['press',.09],['page',.9],['slide',.3],['slide',.6],['press',.09],['paper',1.2],['press',.09],['back',.7],['press',.09],['back',.8]]){list.push([t,k]);t+=wait}
  const a=new OfflineAudioContext(2,Math.ceil((t+.5)*rate),rate),audio=new ArenaAudio(),lines=[]
  await audio.build(a);audio.set(defaults);audio.amb.disconnect()
  // A context that waits for us says it is suspended, and the desk would be silent.
  Object.defineProperty(a,'state',{value:'running'})
  audio.heard=h=>lines.push(h.at.toFixed(3).padStart(8)+'  '+h.sound)
  for(const [at,k] of list)a.suspend(Math.ceil(at*rate/128)*128/rate).then(()=>{audio.touch(k);a.resume()})
  const b=await a.startRendering(),n=b.length,pcm=new DataView(new ArrayBuffer(44+n*4)),head=[0x52494646,36+n*4,0x57415645,0x666d7420,16,0x00020001,rate,rate*4,0x00100004,0x64617461,n*4]
  head.forEach((v,i)=>pcm.setUint32(i*4,v,![0,2,3,9].includes(i)))
  for(let c=0;c<2;c++){const x=b.getChannelData(c);for(let i=0;i<n;i++)pcm.setInt16(44+i*4+c*2,Math.round(Math.max(-1,Math.min(1,x[i]))*32767),true)}
  const url=await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(new Blob([pcm]))})
  return {wav:url.slice(url.indexOf(',')+1),text:lines.join('\n')+'\n'}
 })
 writeFileSync(out,Buffer.from(wav,'base64'));writeFileSync(out.replace(/\.\w+$/,'.txt'),text)
}finally{await browser.close()}
