// The Monday after a show with prints on it, one of them kept, and the pictures of the
// horse, at three sizes. The prints are files, so nothing has to be ridden for it.
//   npx tsx tools/career/photo-week.ts OUT A.jpg B.jpg C.jpg …      BASE as in photo.mjs
import {readFileSync,mkdirSync} from 'node:fs'
import {chromium} from 'playwright'
import {play} from './play'
import {weekend} from '../../web/career/monday'
import {rounds} from '../../web/career/memory'
const [out,...files]=process.argv.slice(2);mkdirSync(out,{recursive:true})
let saved='',past='',n=0
try{play({level:'fair',seed:+(process.env.SEED||4),seasons:1,on:{week(_,at){const c=at.career,w=weekend(c);if(w===undefined||rounds(at.memory,{from:w,to:w}).length<2||n++<3)return;c.state!.memory=at.memory;saved=JSON.stringify(c);past=JSON.stringify(rounds(at.memory));throw Error('enough')}}})}catch(e){if((e as Error).message!=='enough')throw e}
if(!saved)throw Error('No Monday after a show')
const pics=files.map(f=>readFileSync(f).toString('base64'))
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(300000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,600));process.exitCode=1})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(()=>{localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:1}))})
 await p.goto((process.env.BASE||'http://127.0.0.1:5411/')+'?graphics=gl');await p.waitForSelector('body:not(.coming) .home',{state:'attached'})
 const press=(a:string)=>p.evaluate(a=>{const b=document.createElement('button');b.dataset.act=a;document.getElementById('ui')!.append(b);b.click();b.remove()},a)
 await p.evaluate(`(async()=>{
  const {app}=await import('/web/app/state.ts'),S=await import('/web/career/photos/store.ts'),R=${past};window.S=S;window.app=app;await S.ready;app.disk.career=${saved};const c=app.disk.career
  const pics=${JSON.stringify(pics)},blob=t=>new Blob([Uint8Array.from(atob(t),q=>q.charCodeAt(0))],{type:'image/jpeg'}),last=R.at(-1).at,shots=[{kind:'effort',num:'4',fence:'oxer',tall:1.34,wide:1.4},{kind:'rail',num:'7B',fence:'vertical',tall:1.35,wide:0},{kind:'last',num:'12',fence:'oxer',tall:1.35,wide:1.5,last:1},{kind:'close',num:'2',fence:'vertical',tall:1.3,wide:0}]
  const add=(r,i,more={})=>S.put({id:c.state.seed+'.'+r.at+'.'+r.stage+'.'+r.day+'.'+i,of:c.state.seed,h:r.h,horse:c.state.horses.find(h=>h.id===r.h)?.name??'Gone',at:r.at,season:c.season,week:r.at%52,place:r.place,level:r.level,cls:r.cls,name:{grandprix:'Grand Prix',speed:'Speed class',jumpoff:'Jump-off class'}[r.cls]??'Class',tall:r.tall,day:r.day??3,stage:r.stage,nr:r.place.slice(0,3).toUpperCase()+' '+(4100+i*37),made:i,shot:{tick:100+i,gate:i,...shots[i%4]},...more},blob(pics[i%pics.length]))
  const here=R.filter(r=>r.at===last);here.slice(0,3).forEach((r,i)=>add(r,i));if(here.length<3)add(here[0],2)
  window.older=()=>{const h=c.state.horses[0].id;R.filter(r=>r.at<last&&r.h===h).slice(-6).forEach((r,i)=>add(r,i+1,{kept:30,pos:i*3+2,among:34}));return h}
 })()`)
 const sizes=[[1280,720],[844,390],[390,844]],pic=async(name:string)=>{for(const [w,h] of sizes){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(350);await p.screenshot({path:`${out}/${name}-${w}.png`})}console.log(name,await p.evaluate(()=>document.querySelector('.sheet')!.textContent!.replace(/\s+/g,' ').slice(0,260)))}
 await press('career');await p.waitForSelector('.prints img');await pic('monday')
 const cash=await p.evaluate('app.disk.career.cash')
 await p.click('.prints [data-act^=c-print]');await p.waitForTimeout(300);await pic('kept');console.log('paid',+cash!-(await p.evaluate('app.disk.career.cash') as number),'left',await p.evaluate('S.all(app.disk.career).length'))
 const h=await p.evaluate('older()');await press('c-horse'+h);await pic('horse');await press('c-album'+h);await p.waitForSelector('.album img');await pic('album')
 await p.click('.album .strip button');await p.waitForTimeout(200);console.log('first',await p.evaluate(()=>document.querySelector('.album .aside')!.textContent!.slice(0,120)))
 // The drawer is opened again as it is when the game starts.
 await p.reload();await p.waitForSelector('body:not(.coming) .home',{state:'attached'});console.log('after a new start',await p.evaluate(`(async()=>{const S=await import('/web/career/photos/store.ts');await S.ready;const {app}=await import('/web/app/state.ts');return S.goes([]).length+' go, '+(await new Promise(d=>{const q=indexedDB.open('last-stride-pictures',1);q.onsuccess=()=>{const a=q.result.transaction('prints').objectStore('prints').getAll();a.onsuccess=()=>d(a.result.map(k=>k.print.id+' '+k.blob.size).join(', '))}}))})()`))
}finally{await b.close()}
