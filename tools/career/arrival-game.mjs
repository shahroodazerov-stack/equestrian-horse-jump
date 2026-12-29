// The arrival in the running game: a new career is founded, the lorry drives to the first
// show, and the pictures are taken on the way, with the photograph, the plates and the page
// that comes after it. SHOTS are seconds of the arrival, W and H the size, QUALITY as in the
// settings (3 is cinematic), REDUCED=1 for no movement, NATION decides which show is the
// nearest: FRA begins in Paris. The clock is held for each picture.
//   node tools/career/arrival-game.mjs OUT
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {basename} from 'node:path'
import {createServer} from 'vite'
import {root,start} from '../shoot/host.mjs'
import {heldByCaller,take} from '../shoot/lock.mjs'
const [out]=process.argv.slice(2),W=Number(process.env.W||640),H=Number(process.env.H||360),shots=(process.env.SHOTS||'1.7,6,10').split(',').map(Number)
mkdirSync(out,{recursive:true})
const vite=await createServer({root,logLevel:'error',cacheDir:'/tmp/vite-arrival-'+basename(root),server:{host:'127.0.0.1',port:5230,hmr:false,watch:null,fs:{allow:[root,realpathSync(root+'/node_modules')]}},optimizeDeps:{include:['three','three/addons/loaders/GLTFLoader.js','three/addons/loaders/KTX2Loader.js','three/addons/utils/BufferGeometryUtils.js','three/addons/utils/SkeletonUtils.js']}})
await vite.listen()
const base='http://127.0.0.1:'+vite.httpServer.address().port+'/',free=heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock')),browser=await start(),t0=Date.now(),say=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(1)+' s',...a)
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(900000)
 p.on('pageerror',e=>say('PAGE',e.message));p.on('console',m=>{if(m.type()==='error')say(m.text().slice(0,300))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(([quality,reduced])=>{localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality,reduced}))},[Number(process.env.QUALITY||3),process.env.REDUCED==='1'])
 const pic=async name=>{await p.screenshot({path:`${out}/${name}.jpg`,type:'jpeg',quality:92,animations:'disabled'});say(name)}
 const ask=(f,a)=>p.evaluate(async([f,a])=>{const {trial}=await import('/web/career/arrival/play.ts');return f==='state'?trial.state:trial[f](a)},[f,a])
 await p.goto(base+'?graphics=gl');await p.waitForSelector('body:not(.coming) .home',{state:'attached'})
 await ask('hold',true)
 const press=a=>p.evaluate(a=>{const b=document.createElement('button');b.dataset.act=a;document.getElementById('ui').append(b);b.click();b.remove()},a)
 await press('career');await p.waitForSelector('#horsename');await p.locator('#ridername').fill('Robin Sample');await p.locator('#horsename').fill('Paperboat')
 if(process.env.NATION){await press('c-more');await press('c-nation'+process.env.NATION)}
 await press('c-found');await p.waitForSelector('.arrival');await pic('0-photo')
 while(!(await ask('state'))?.seen)await new Promise(r=>setTimeout(r,500))
 say('the ring stands',JSON.stringify(await ask('state')))
 if((await ask('state')).still)await pic('still');else for(const t of shots){await ask('to',t);await pic('at-'+t)}
 // A key, a click (END=click) or a button of the controller (END=pad) ends it, and the page
 // of the start comes with the same ring.
 const how=process.env.END||'key'
 if(how==='click')await p.mouse.click(W/2,H/3);else if(how==='pad')await p.evaluate(()=>{const b=i=>({pressed:i===2,value:Number(i===2)}),pad={id:'pad',index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>b(i))};navigator.getGamepads=()=>[pad]});else await p.keyboard.press('Space')
 await p.waitForSelector('.arrival',{state:'detached'});await p.waitForTimeout(400);await pic('9-after')
 const built=await p.evaluate(async()=>{const {app}=await import('/web/app/state.ts'),{begin}=await import('/web/app/ride/ride.ts'),was=app.view.scene;begin();return {same:was===app.view.scene,screen:app.screen,way:!!app.view.actor.way.follow}})
 say('the ride',JSON.stringify(built));if(!built.same||built.screen!=='riding')process.exitCode=1
 await p.waitForTimeout(1500);await pic('9-ride')
}finally{await browser.close();await vite.close();await free()}
