// Does a ride in the real game leave something behind? A career is founded in
// the browser, a class is ridden, a stop is written into the running ride, the
// rider retires, and the life of the horse is read from the save after a reload.
//   npx vite --port 5372 &   CHROME=/path/to/chrome node tools/yard/live.mjs
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']}),p=await b.newPage({viewport:{width:480,height:270}}),errors=[]
p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(e.message))
const act=a=>p.locator('[data-act="'+a+'"]').first().click(),game=f=>p.evaluate(`(async()=>{const {app}=await import('/web/app/state.ts');return (${f})(app)})()`)
const life=()=>game(`app=>{const c=app.disk.career,h=c.state.horses[0];return JSON.parse(JSON.stringify({week:c.state.week,plan:h.plan,fresh:h.fresh,life:h.record?.life??null}))}`)
try{
 await p.goto(process.env.BASE||'http://localhost:5372/?graphics=gl');await act('career');await p.locator('#ridername').fill('Test Rider');await p.locator('#horsename').fill('Bright Harbour');await act('c-found')
 await p.locator('.showrow:not(.shut)').first().click();await act('c-travel');await act('c-enter');await act('c-ride')
 await p.waitForSelector('#hud');await p.waitForFunction(()=>!document.getElementById('preparing'))
 const before=await life(),kind=await game(`async app=>{const {fenceOf}=await import('/web/yard/rounds.ts'),g=app.course.g,i=g.findIndex(q=>fenceOf(app.course,q));app.run.rec.events.push({type:7,index:i,value:4,side:0,cause:0,time:1});return fenceOf(app.course,g[i])}`)
 await p.keyboard.press('Escape');await act('retire');await act('retired');const after=await life()
 console.log('Before',before.life?.trust,JSON.stringify(before.life?.memory),'after a stop at',kind,after.life?.trust,JSON.stringify(after.life?.memory),JSON.stringify(after.life?.diary.slice(-1)))
 assert.ok(after.life?.memory.some(m=>m[0]===kind&&m[1]<=-10),'The horse remembers the fence');assert.equal(after.life.diary.at(-1)[1],'stopped')
 // The week goes on, and the last one can be read.
 await game(`async app=>{const K=await import('/web/career.ts'),c=app.disk.career;while(!K.finished?.(c)&&K.skip(c)!==undefined&&c.state.visit?.next<99){if(!c.state.visit||c.state.visit.done.every(Boolean))break;const n=c.state.visit.next;K.skip(c);if(c.state.visit?.next===n)break}K.endWeek(c)}`)
 const later=await life();console.log('A week later: week',later.week,'fresh',later.fresh,'the last week',JSON.stringify(later.life?.last));assert.ok(later.life.last&&later.life.form,'The week has passed over the horse')
 assert.deepEqual(errors,[]);console.log('A ride in the game stays with the horse, and so does the week')
}finally{await b.close()}
