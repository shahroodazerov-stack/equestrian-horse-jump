// WALKS THE REAL WINDOWS PROGRAM THROUGH THE WHOLE GAME AND TAKES DOWN EVERY SHADER IT ASKS FOR.
//   npx tsx tools/windows/shader-tour.mjs PROGRAM TAKEN [--quality=3,2,1] [--card=nvidia,amd,intel] [--only=paris,yard]
// PROGRAM is Electron for Windows, unpacked, TAKEN the folder for the texts (tools/windows/finished-shaders.mjs
// does all of it in one go). The game is the one in dist/. It runs in Wine, on the same Direct3D road as on
// a player's machine, with engine/stream/windows/recorder.cpp in the place of Microsoft's compiler.
//
// The text of a shader depends on the place, its hour, the weather, the quality, the horse, and on who made
// the graphics card, because ANGLE goes round the faults of each. It never depends on what a player does.
import {mkdirSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {chromium} from 'playwright'
import {stops,hours} from '../../content/circuit.ts'
import {trails} from '../../content/country.ts'
import {begin,end,env,start,z} from './wine.mjs'
export const cards={nvidia:[0x10de,0x2503,'NVIDIA GeForce RTX 3060'],amd:[0x1002,0x73ff,'AMD Radeon RX 6600 XT'],intel:[0x8086,0x46a6,'Intel(R) Iris(R) Xe Graphics']}
// `any` takes the machine as it is. One without a card is told that it has one, or the game asks for the simple picture.
const words=process.argv.slice(2),named=k=>words.find(w=>w.startsWith('--'+k+'='))?.split('=')[1].split(','),[program,taken]=words.filter(w=>!w.startsWith('--'))
if(!program||!taken)throw Error('npx tsx tools/windows/shader-tour.mjs PROGRAM TAKEN')
const root=resolve(import.meta.dirname,'../..'),out=resolve(taken),many=()=>readdirSync(out).filter(f=>f.endsWith('.hlsl')).length
mkdirSync(out,{recursive:true})
const only=named('only'),wants=name=>!only||only.some(o=>name.toLowerCase().replaceAll(' ','-').includes(o)),qualities=(named('quality')??['3','2','1']).map(Number),port=+(named('port')?.[0]??9410)
const pause=ms=>new Promise(go=>setTimeout(go,ms))
async function walk(card,quality){
 const home=join(tmpdir(),`shader-tour-${port}`),data=join(home,'data');rmSync(data,{recursive:true,force:true})
 await begin(home,cards[card])
 const child=start(join(program,'electron.exe'),['--no-sandbox','--disable-gpu-compositing','--remote-debugging-port='+port,z(join(root,'desktop')),'--game='+z(join(root,'dist'))],{env:{...env(home),STRIDE_DATA:z(data),SHOWJUMPER_SHADER_TAKE:z(out),WINEDLLOVERRIDES:'d3dcompiler_47=n;mscoree,mshtml='},stdio:'ignore'})
 try{
  let browser;for(let i=0;!browser&&i<60;i++){await pause(1000);browser=await chromium.connectOverCDP('http://127.0.0.1:'+port).catch(()=>undefined)}
  if(!browser)throw Error('The program did not start')
  const page=browser.contexts()[0].pages()[0]??await browser.contexts()[0].waitForEvent('page');page.setDefaultTimeout(180000)
  page.on('pageerror',e=>console.log('  page: '+e.message.slice(0,200)))
  // The first minute, as a new player gets it, asks for its own.
  const said=()=>page.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,400))
  // Over when nothing is loading and no new text has come for a while.
  const settle=async(calm=6,most=150)=>{for(let i=0,same=0,n=-1;i<most&&same<calm;i++){const now=many(),busy=/Loading/.test(await said());same=now===n&&!busy?same+1:0;n=now;await pause(700)}}
  const press=async act=>{await page.evaluate(a=>{const b=document.createElement('button');b.dataset.act=a;b.hidden=true;document.getElementById('ui').append(b);b.click();b.remove()},act);await pause(350)}
  const tell=(what,from,n)=>console.log(`${card} ${quality} ${what.padEnd(24)} ${String(many()-n).padStart(4)} new, ${many()} in all, ${((Date.now()-from)/1000).toFixed(0)} s`)
  const stop=async(name,f)=>{
   if(!wants(name))return
   const from=Date.now(),n=many()
   try{await f();await settle()}catch(e){console.log('  '+name+': '+e.message.split('\n')[0])}
   tell(name,from,n)
  }
  // Out of whatever it is, back to the first page.
  const leave=async()=>{await page.keyboard.press('Escape');await pause(400);await press('home');await pause(600)}
  if(card==='any'){await browser.contexts()[0].addInitScript(name=>{const ask=WebGL2RenderingContext.prototype.getParameter;WebGL2RenderingContext.prototype.getParameter=function(n){return n===37446?name:ask.call(this,n)}},`ANGLE (${cards.nvidia[2]} Direct3D11)`);await page.reload()}
  await page.waitForSelector('#ui',{state:'attached'});await settle()
  if(wants('first')&&quality===3){const n=many(),from=Date.now();await page.keyboard.press('KeyW');await settle();tell('first minute',from,n)}
  await page.evaluate(q=>{localStorage.setItem('last-stride-first','1');const s=JSON.parse(localStorage.getItem('athens-04')??'{}');localStorage.setItem('athens-04',JSON.stringify({...s,quality:q,mute:true}))},quality)
  await page.reload();await page.waitForSelector('.home');await settle();
  await stop('home',async()=>{})
  await stop('lesson',async()=>{await press('lesson3');await settle();await leave()})
  await stop('stable',async()=>{for(let i=0;i<6;i++){await press('circuit');await press('mount'+i);await press('stable');await settle(4)}await press('home')})
  await stop('yard',async()=>{await press('yard');await settle();for(const at of ['yard-evening','yard-night','yard-morning']){await press(at);await settle(4)}await press('home')})
  // Every place, at each of its hours, dry and wet. The horse changes from stop to stop.
  let turn=0
  for(const [site,s] of stops.entries())for(const [h] of hours(site).entries())for(const sky of [0,2,3])await stop(`${s.city} ${hours(site)[h]} ${sky}`,async()=>{
   await press('circuit');await press('city'+site);await press('mount'+turn++%6);await press('lights'+h);await press('weather'+sky);await press('enterGP');await settle(4)
   await press('before-ride');await settle();await leave()
  })
  for(const [i,t] of trails.entries())await stop('land '+(t.id??i),async()=>{await press('trails');await press('land'+i);await press('mount'+turn++%6);await press('enterLand');await settle(4);await press('before-ride');await settle();await leave()})
  await browser.close().catch(()=>{})
 }finally{child.kill();await end(home)}
}
for(const card of named('card')??Object.keys(cards))for(const quality of qualities)await walk(card,quality)
process.exit(0)
