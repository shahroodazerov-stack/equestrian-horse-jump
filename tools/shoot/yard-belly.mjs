// How high the belly hangs along the horse, standing and grazing, in metres: along the
// middle and 8 cm beside it. No step may stand behind the elbow (x .10 to .45).
//   node tools/shoot/yard-belly.mjs   (BASE, MUCH=1 also prints which joints hold each place)
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
const p=await browser.newPage();p.on('pageerror',e=>console.log('PAGE',e.message));p.setDefaultTimeout(110000)
await p.route('**/yard.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body><canvas></canvas>'}));await p.routeWebSocket(/./,()=>{})
await p.goto((process.env.BASE||'http://127.0.0.1:5182/')+'yard.html');console.log(await p.evaluate(async much=>(await import('/tools/shoot/yard-belly.ts')).go(much),process.env.MUCH==='1'));await browser.close()
