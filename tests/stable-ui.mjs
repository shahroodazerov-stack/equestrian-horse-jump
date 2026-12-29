// Dress the pair as a player would. What is tried on stays out of the save
// until it is paid for, and names travel into the briefing.
// BASE=http://127.0.0.1:5173/ node tests/stable-ui.mjs [folder for pictures]
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const out=process.argv[2],b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
 const p=await b.newPage({viewport:{width:1240,height:740}}),errors=[]
 p.setDefaultTimeout(240000);p.on('pageerror',e=>errors.push(e.message))
 // A development server must not reload the page half way.
 await p.routeWebSocket(/./,()=>{})
 const act=id=>p.locator('[data-act="'+id+'"]').first().evaluate(q=>q.click()),text=s=>p.locator(s).innerText()
 const shot=async n=>{if(out)await p.screenshot({path:out+'/'+n+'.png'})}
 const kept=()=>p.evaluate(()=>new Promise((yes,no)=>{const q=indexedDB.open('stride_athens',2);q.onerror=()=>no(q.error);q.onsuccess=()=>{const g=q.result.transaction('progress').objectStore('progress').get('now');g.onsuccess=()=>{q.result.close();yes(g.result??null)};g.onerror=()=>no(g.error)}}))
 // Keep asking, because a save is written a moment after the click.
 const saved=async(why,check)=>{for(let i=0;i<60;i++){const d=await kept();if(d&&check(d))return d;await p.waitForTimeout(100)}assert.fail('Not saved: '+why+' '+JSON.stringify((await kept())?.yard))}
 const open=async()=>{await p.goto(process.env.BASE||'http://127.0.0.1:5173/');await p.waitForSelector('body:not(.coming) .home');await act('stable');await p.waitForSelector('canvas#arena:not(.away)')}
 await open()
 // Give the yard some prize money the way a season would.
 await act('mount3');await act('fit-open-coat-horses');await act('fit-set-steel')
 await saved('coat',d=>d.yard?.horses[3].coat==='steel')
 await p.evaluate(()=>new Promise((yes,no)=>{const q=indexedDB.open('stride_athens',2);q.onsuccess=()=>{const t=q.result.transaction('progress','readwrite'),s=t.objectStore('progress'),g=s.get('now');g.onsuccess=()=>{for(const k of ['now','last'])s.put({...g.result,career:{...g.result.career,season:1,cash:300,places:{}}},k)};t.oncomplete=()=>{q.result.close();yes()};t.onerror=()=>no(t.error)}}))
 await open()
 assert.match(await text('.purse'),/300/)
 await act('mount3');assert.match(await text('.kicker'),/Steel grey/)
 await shot('horse')
 // Trying on is free and leaves no trace.
 await act('fit-tab-1');await act('fit-open-noseband-horses');await act('fit-set-drop')
 assert.match(await text('.fitting .primary'),/160/)
 await p.waitForTimeout(500);assert.equal((await kept()).yard.horses[3].noseband,undefined)
 await shot('try')
 await act('fit-return');assert.equal(await p.locator('[data-act="fit-set-flash"]').getAttribute('aria-pressed'),'true')
 // Paying once takes the money and keeps the piece for every horse.
 await act('fit-set-drop');await act('fit-buy')
 const paid=await saved('noseband',d=>d.yard?.horses[3].noseband==='drop')
 assert.equal(paid.career.cash,140);assert.deepEqual(paid.career.owned,['noseband:drop'])
 await act('mount1');await act('fit-set-drop')
 assert.equal((await saved('second noseband',d=>d.yard?.horses[1].noseband==='drop')).career.cash,140)
 // What costs more than there is cannot be bought.
 await act('fit-set-grackle');assert.equal(await p.locator('[data-act="fit-buy"]').isDisabled(),true)
 await act('back');await p.waitForSelector('body:not(.coming) .home')
 assert.equal((await kept()).yard.horses[1].noseband,'drop')
 // Names are typed on the page and read in the briefing.
 await act('stable');await act('mount0');await act('fit-tab-0');await act('fit-open-name-horses')
 await p.locator('#fit-text').fill('Morning <Frost>');await p.keyboard.press('Enter')
 await saved('name',d=>d.yard?.horses[0].name==='Morning Frost')
 assert.equal(await text('.fitting h2'),'Morning Frost')
 await act('fit-tab-2');await act('fit-open-team-riders');await act('fit-set-SWE')
 await act('fit-open-jacket-riders');await p.locator('[data-mix="0"]').evaluate(q=>{q.value='120';q.dispatchEvent(new Event('input'));q.dispatchEvent(new Event('change'))})
 await saved('jacket',d=>/^#[0-9a-f]{6}$/.test(d.yard?.riders[0].jacket))
 await shot('rider')
 await act('back');await p.waitForSelector('body:not(.coming) .home');await act('ride')
 assert.match(await text('.sheet'),/Morning Frost/);assert.match(await text('.sheet'),/SWE/)
 await act('pair');assert.equal(await p.locator('.mounts button').count(),3);await act('horse2');await act('back')
 assert.match(await text('.sheet'),/Sienna/)
 // On a phone nothing runs out of the page.
 await p.setViewportSize({width:390,height:844});await act('back');await p.waitForSelector('body:not(.coming) .home');await act('stable')
 await act('fit-tab-2');await act('fit-open-jacket-riders');await p.waitForSelector('canvas#arena:not(.away)')
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.fitting button,.fitting input')].every(q=>{const r=q.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1})))
 await p.waitForTimeout(2500);await shot('phone')
 assert.deepEqual(errors,[])
 console.log('Tried on, bought once, saved, renamed and dressed on a phone.')
}finally{await b.close()}
