// The mouse and the finger in the yard, with the three-dimensional picture: the
// word at a thing, the wheel over a day, a kind of work from the row, and the
// next stallion with a finger that is drawn over the picture. Fails if one of them does nothing.
//   flock /tmp/render.lock node tools/yard/fingers.mjs mouse|finger   (BASE: a server of your own)
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const finger=process.argv[2]==='finger',base=process.env.BASE||'http://127.0.0.1:5182/',[W,H]=finger?[390,844]:[1280,720]
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const x=await browser.newContext({viewport:{width:W,height:H},...(finger?{hasTouch:true,isMobile:true}:{})}),p=await x.newPage();p.setDefaultTimeout(60000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,600));process.exitCode=1})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(()=>localStorage.setItem('athens-04',JSON.stringify({quality:1})))
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('#ui').firstElementChild.append(b)}b.click()},a)
 const press=async s=>{const b=await p.locator(s).first().boundingBox(),at=[b.x+b.width/2,b.y+b.height/2];if(finger)await p.touchscreen.tap(...at);else{await p.mouse.move(at[0]-2,at[1]);await p.mouse.move(...at);await p.mouse.click(...at)}await p.waitForTimeout(250)}
 const text=s=>p.locator(s).first().innerText(),here=()=>p.evaluate(()=>document.querySelector('.here')?.dataset.act),day=i=>text(`[data-act=week-day${i}] strong`)
 await act('career');await p.locator('#horsename').fill('Thalia');await act('c-look0');await act('c-found');await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f,s=(await import(own('/web/app/state.ts'))).app;s.disk.career.state.horses[0].sex=0;window.Y=await import(own('/web/yard/pages/yard.ts'))})
 await act('yard');await p.waitForFunction(()=>Y.peek().showing&&Y.peek().made.near&&document.querySelector('[data-hung=feed]').style.left);await p.waitForTimeout(2500)
 if(!finger){
  const b=await p.locator('[data-hung=feed]').boundingBox(),at=[b.x+b.width/2,b.y+b.height/2];await p.mouse.move(at[0]-30,at[1]-30);await p.mouse.move(...at,{steps:4});await p.waitForTimeout(200)
  assert.equal(await here(),'yard-do-feed','The row marks the word of the bucket');assert.ok(await p.locator('[data-hung=feed] b').isVisible(),'and the word stands at the bucket')
  await p.mouse.move(640,90,{steps:3});await p.waitForTimeout(200);assert.ok(!await p.locator('[data-hung=feed] b').isVisible(),'It goes with the pointer');console.log('ok the word at the bucket')
 }
 await press('[data-act=yard-week]');await p.waitForSelector('.week .weekday');const before=await day(2),number=await text('.number strong')
 await press('[data-act=week-day2]');assert.ok(await p.locator('[data-act=week-kind3]').isVisible(),'A press on a day opens what it can be');await press('[data-act=week-kind3]')
 assert.notEqual(await day(2),before);assert.notEqual(await text('.number strong'),number);console.log('ok a day by hand',before,await day(2),number,await text('.number strong'))
 if(!finger){const b=await p.locator('[data-act=week-day4]').boundingBox(),old=await day(4);await p.mouse.move(b.x+40,b.y+30);await p.mouse.wheel(0,120);await p.waitForTimeout(250);assert.notEqual(await day(4),old,'The wheel changes the work');console.log('ok the wheel')}
 await press('[data-act=week-undo]');assert.equal(await day(2),before,'Undo');await press('.week .crumb');await p.waitForSelector('.yard.box')
 await press('[data-act=yard-stud]');await p.waitForSelector('.stud h1');const first=await text('.stud h1')
 if(finger){
  const c=await x.newCDPSession(p),to=(type,X)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:X,y:330}]});await to('touchStart',300);for(const X of [250,200,150,110])await to('touchMove',X);await to('touchEnd');await p.waitForTimeout(400)
 }else await press('.stud [data-act=stud-next]')
 assert.notEqual(await text('.stud h1'),first,'The next stallion');console.log('ok the next stallion',first,await text('.stud h1'))
}finally{await browser.close()}
