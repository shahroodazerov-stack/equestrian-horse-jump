// WALKS THE REAL WINDOWS PROGRAM THROUGH THE WHOLE GAME AND TAKES DOWN EVERY SHADER IT ASKS FOR.
//   npx tsx tools/windows/shader-tour.mjs PROGRAM TAKEN [--quality=3,2,1] [--card=nvidia] [--only=paris,yard] [--part=2/8]
// PROGRAM is Electron for Windows, unpacked, TAKEN the folder for the texts (tools/windows/finished-shaders.mjs
// does all of it in one go). The game is the one in dist/. It runs in Wine, on the same Direct3D road as on
// a player's machine, with engine/stream/windows/recorder.cpp in the place of Microsoft's compiler.
//
// The text of a shader depends on the place, its hour, the weather, the quality and the horse, never on what a
// player does. It would depend on who made the graphics card too, because ANGLE goes round the faults of each,
// but desktop/main.mjs asks for the same way everywhere. After a new Electron: walk one ring with each --card
// into a folder of its own, and the three have to hold the same names.
import {mkdirSync,readdirSync,rmSync} from 'node:fs'
import {cpus,tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {chromium} from 'playwright'
import {stops,hours} from '../../content/circuit.ts'
import {trails} from '../../content/country.ts'
import {begin,end,env,start,z} from './wine.mjs'
// Maker and model for Wine, which must know the model, or it plays an NVIDIA without a word, and the name that the game reads.
export const cards={nvidia:[0x10de,0x1c03,'NVIDIA GeForce RTX 3060'],amd:[0x1002,0x67df,'AMD Radeon RX 6600 XT'],intel:[0x8086,0x5916,'Intel(R) Iris(R) Xe Graphics']}
// `any` takes the machine as it is, in Wine as a Windows without a card. One without a card is told that it has one, or the game asks for the simple picture.
const words=process.argv.slice(2),named=k=>words.find(w=>w.startsWith('--'+k+'='))?.split('=')[1].split(','),[program,taken]=words.filter(w=>!w.startsWith('--'))
if(!program||!taken)throw Error('npx tsx tools/windows/shader-tour.mjs PROGRAM TAKEN')
const root=resolve(import.meta.dirname,'../..'),out=resolve(taken),many=()=>readdirSync(out).filter(f=>f.endsWith('.hlsl')).length
mkdirSync(out,{recursive:true})
const only=named('only'),wants=name=>!only||only.some(o=>name.toLowerCase().replaceAll(' ','-').includes(o)),qualities=(named('quality')??['3','2','1']).map(Number),port=+(named('port')?.[0]??9410)
// `--part=2/8` takes every eighth stop, beginning with the second, so that eight machines share the walk.
const [part,parts]=(named('part')?.[0]??'1/1').split('/').map(Number);let place=0
const pause=ms=>new Promise(go=>setTimeout(go,ms))
// Stops that did not come to their end. The walk goes on, and says so when it is over.
const missed=[]
// A new player's first page asks for 255 shaders at once, and here they come from the compiler of Windows, five minutes
// of one core. No picture is shown before that, and Playwright sees nothing either. A slow machine needs all of it.
const again_=Error('No page came')
async function walk(card,quality){
 place=0
 const home=join(tmpdir(),`shader-tour-${port}`),data=join(home,'data');rmSync(data,{recursive:true,force:true})
 await begin(home,cards[card]??[0x1414,0x8c])
 const child=start(join(program,'electron.exe'),['--no-sandbox','--disable-gpu-compositing','--remote-debugging-port='+port,z(join(root,'desktop')),'--game='+z(join(root,'dist'))],{env:{...env(home),STRIDE_DATA:z(data),SHOWJUMPER_SHADER_TAKE:z(out),WINEDLLOVERRIDES:'d3dcompiler_47=n;mscoree,mshtml='},stdio:process.env.SAY?'inherit':'ignore'});child.on('exit',code=>console.log('  the program ended, '+code))
 try{
  let browser;for(let i=0;!browser&&i<60;i++){await pause(1000);browser=await chromium.connectOverCDP('http://127.0.0.1:'+port).catch(()=>undefined)}
  if(!browser)throw Error('The program did not start')
  const page=browser.contexts()[0].pages()[0]??await browser.contexts()[0].waitForEvent('page');page.setDefaultTimeout(180000)
  const heard=new Map();page.on('pageerror',e=>{const m=e.message.slice(0,200),n=(heard.get(m)??0)+1;heard.set(m,n);if(n===1)console.log('  page: '+(e.stack??m).slice(0,700));if(n===300){console.log('  page: that 300 times. Nothing is drawn any more');process.exit(1)}})
  const said=()=>page.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,400))
  // Over when nothing is loading and no new text has come for a while.
  const settle=async(calm=6,most=150)=>{for(let i=0,same=0,n=-1;i<most&&same<calm;i++){const now=many(),busy=/Loading/.test(await said());same=now===n&&!busy?same+1:0;n=now;await pause(700)}}
  const press=async act=>{await page.evaluate(a=>{const b=document.createElement('button');b.dataset.act=a;b.hidden=true;document.getElementById('ui').append(b);b.click();b.remove()},act);await pause(350)}
  const tell=(what,from,n)=>console.log(`${card} ${quality} ${what.padEnd(24)} ${String(many()-n).padStart(4)} new, ${many()} in all, ${((Date.now()-from)/1000).toFixed(0)} s`)
  const stop=async(name,f)=>{
   if(!wants(name)||place++%parts!==part-1)return
   const from=Date.now(),n=many()
   try{await f();await settle()}catch(e){missed.push(`${card} ${quality} ${name}`);console.log('  '+name+': '+e.message.split('\n')[0]+' | '+await said().catch(()=>''))}
   tell(name,from,n)
  }
  // A page that has not begun to load looks just like one that is ready, so each stop knows a word that only stands there at its end.
  const until=word=>page.waitForFunction(w=>{const t=document.body.innerText;return new RegExp(w).test(t)&&!/Loading/.test(t)&&!document.getElementById('preparing')},word,{polling:200}),inRing='\\d\\.\\d\\d m\\b|\\bFaults\\b'
  // The button to ride is there a moment before it works, so it is pressed until something happens.
  const ride=async()=>{for(let i=0;i<40&&!await page.evaluate(()=>!!document.getElementById('hud')||!!document.getElementById('preparing')||/Loading/.test(document.body.innerText));i++){await press('before-ride');await pause(700)}}
  // Out of whatever it is, back to the first page.
  const leave=async()=>{await page.keyboard.press('Escape');await pause(400);await press('home');await pause(600)}
  // Asked in the page itself. Playwright looks for an element from a room of its own, and if it comes to the program while the page
  // is loading it never gets one: three of eighteen machines waited forty minutes for a page that had long been there.
  const there=async()=>{for(const end=Date.now()+600000;Date.now()<end;await pause(1000))if(await Promise.race([page.evaluate(()=>!!document.getElementById('ui')).catch(()=>false),pause(60000)]))return true}
  if(!await there()){
   const last=await Promise.race([page.evaluate(()=>location.href+' '+document.readyState+' '+document.documentElement.outerHTML.length+' isolated '+self.crossOriginIsolated),pause(5000).then(()=>'the page does not answer')]).catch(e=>e.message.split('\n')[0])
   console.log(`  ${cpus()[0].model}, ${cpus().length} cores, ${many()} shaders so far: ${last}`);throw again_
  }
  await pause(1500)
  // The name of the card decides what Auto begins with, and Wine has a name of its own. The quality is set before anything
  // is built, so that every page is taken down in it.
  await browser.contexts()[0].addInitScript(([name,quality])=>{
   const ask=WebGL2RenderingContext.prototype.getParameter;WebGL2RenderingContext.prototype.getParameter=function(n){return n===37446?name:ask.call(this,n)}
   const s=JSON.parse(localStorage.getItem('athens-04')??'{}');localStorage.setItem('athens-04',JSON.stringify({...s,quality,mute:true}))
  },[`ANGLE (${(cards[card]??cards.nvidia)[2]} Direct3D11)`,quality])
  // Asked like the first page, for the same reason: after a reload one machine of eighteen waited here for nothing.
  const home_=async()=>{for(const end=Date.now()+180000;Date.now()<end;await pause(500))if(await Promise.race([page.evaluate(()=>!!document.querySelector('body:not(.coming) .home')).catch(()=>false),pause(60000)]))return;console.log('  the first page did not come back');throw again_}
  // The first minute, as a new player gets it, asks for its own.
  const again=async first=>{await page.evaluate(first=>{localStorage.setItem('last-stride-first',first?'0':'1')},first);await page.reload();if(first)await until('Start riding');else await home_();await settle()}
  await stop('first minute',async()=>{await again(true);await page.keyboard.press('KeyW')})
  await again(false)
  // Behind the first page more is made ready while nobody presses anything.
  await stop('home',async()=>{await settle(25)})
  await stop('lesson',async()=>{await press('lesson3');await settle();await leave()})
  await stop('stable',async()=>{for(let i=0;i<6;i++){await press('circuit');await press('mount'+i);await press('stable');await settle(4)}await press('home')})
  await stop('yard',async()=>{await press('yard');await settle();for(const at of ['yard-evening','yard-night','yard-morning']){await press(at);await settle(4)}await press('home')})
  // Every place, at each of its hours, dry and wet. The horse changes from stop to stop.
  let turn=0
  for(const [site,s] of stops.entries())for(const [h] of hours(site).entries())for(const sky of [0,2,3])await stop(`${s.city} ${hours(site)[h]} ${sky}`,async()=>{
   await press('circuit');await press('city'+site);await press('mount'+turn++%6);await press('lights'+h);await press('weather'+sky);await press('enterGP');await settle(4)
   await ride();await until(inRing);await settle();await leave()
  })
  for(const [i,t] of trails.entries())await stop('land '+(t.id??i),async()=>{await press('trails');await press('land'+i);await press('mount'+turn++%6);await press('enterLand');await settle(4);await ride();await settle();await leave()})
  // The other disciplines, two on one screen in both ways, and a round on the horse's own land.
  for(const [d,name] of ['jumping','dressage','eventing'].entries())for(const q of [0,1])await stop(`class ${name} ${q}`,async()=>{await press('comp');await press('disc'+d);await press('quick'+q);await settle(4);await ride();await settle();await leave()})
  for(const n of [0,1,2])await stop('championship '+n,async()=>{await press('comp');await press('new'+n);await settle(4);await ride();await settle();await leave()})
  for(const way of ['turns','side'])await stop('duel '+way,async()=>{await press('duel');if(way==='side')await press('duel-way');await press('duel-ride');await settle(4);if(way==='turns'){await page.keyboard.press('KeyW');await page.keyboard.press('ArrowUp')}else await ride();await settle();await leave()})
  await stop('school',async()=>{await press('train');await press('school2');await settle(4);await ride();await settle();await leave()})
  await stop('ride at home',async()=>{await press('yard');await settle(4);await press('yard-ride');await settle();await leave()})
  await browser.close().catch(()=>{})
 }finally{child.kill();await end(home)}
}
for(const card of named('card')??['nvidia'])for(const quality of qualities)for(let go=1;;go++)try{await walk(card,quality);break}catch(e){if(e!==again_||go===4)throw e;console.log('  no page, begins again')}
if(missed.length)console.log('NOT REACHED: '+missed.join(', '))
process.exit(missed.length?1:0)
